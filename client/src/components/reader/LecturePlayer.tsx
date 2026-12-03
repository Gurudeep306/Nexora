import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronsLeft, ChevronsRight, Crosshair, ListOrdered, Maximize2, Minimize2, Pause, Play, SkipBack, SkipForward, Subtitles, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { notesApi } from '@/gate/notes/api'
import { NOTES_LANGS, langInfo } from '@/gate/notes/lang'
import type { LecturePart, LectureScript, NotesLang } from '@/gate/notes/types'
import { setLectureCue } from '@/viz/lectureBus'
import { TWEEN_MS } from '@/viz/tween'
import { estimateMs, onSentence, setSpeechRate, speakAndWait, stopSpeaking, useSpeaking } from '@/voice/speak'
import { teacherPoint } from '@/voice/teacher/store'
import { useVoiceAction } from '@/voice/actions/useVoiceAction'
import './lecture.css'

/*
  The lecture (docs/lecture/DESIGN.md): a teacher explains the lesson from
  top to bottom. Each part brings its place in the lesson to the middle of
  the screen and marks it; on an animation the frame moves first, the
  teacher waits for it to land, then explains it, with the parts being
  talked about lit. Natural pauses: a breath between parts, a longer one
  between sections. Speed 0.75×–2×, subtitles, sections, resume where you
  stopped, keyboard and lock-screen controls. The voice is the best one this
  device has (voice/speak.ts).
*/

const VOICE_LANG: Record<NotesLang, string> = { en: 'en-IN', hinglish: 'en-IN', hi: 'hi-IN' }
const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const
const ON = 'data-lecture-on'
const QUOTE = 'nr-lecture-quote'
const SPEED_KEY = 'nexora:lecture:speed'
const posKey = (s: string, l: string, lang: string) => `nexora:lecture:pos:${s}/${l}/${lang}`

const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k)
    } catch {
      return null
    }
  },
  set: (k: string, v: string | null) => {
    try {
      if (v === null) localStorage.removeItem(k)
      else localStorage.setItem(k, v)
    } catch {
      /* this visit still works */
    }
  },
}
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

function targetOf(root: HTMLElement | null, at: string): HTMLElement | null {
  if (!root) return null
  const esc = CSS.escape(at)
  return root.querySelector<HTMLElement>(`[data-block-id="${esc}"]`) ?? root.querySelector<HTMLElement>(`[id="${esc}"]`) ?? root.querySelector<HTMLElement>(`[id$="-${esc}"]`)
}
const isHeading = (el: HTMLElement | null) => !!el && /^H[2-4]$/.test(el.tagName)

/* The words the teacher is reading out of the lesson, marked with the CSS Custom Highlight API (the page's markup is never touched). */
type Reg = Map<string, unknown>
const registry = (): Reg | null => (globalThis as { CSS?: { highlights?: Reg } }).CSS?.highlights ?? null
function paintQuote(el: HTMLElement | null, quote?: string) {
  const reg = registry()
  if (!reg) return
  reg.delete(QUOTE)
  if (!el || !quote) return
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const needle = quote.trim().toLowerCase()
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const i = (n.textContent ?? '').toLowerCase().indexOf(needle)
    if (i < 0) continue
    const r = document.createRange()
    r.setStart(n, i)
    r.setEnd(n, i + needle.length)
    reg.set(QUOTE, new (globalThis as unknown as { Highlight: new (...r: Range[]) => unknown }).Highlight(r))
    return
  }
}

function clearPage(root: HTMLElement | null) {
  root?.removeAttribute('data-lecture')
  root?.querySelectorAll(`[${ON}]`).forEach((el) => el.removeAttribute(ON))
  registry()?.delete(QUOTE)
  setLectureCue(null)
}

export function LectureButton({ subject, lesson, title, available, article }: { subject: string; lesson: string; title: string; available: NotesLang[]; article: RefObject<HTMLElement | null> }) {
  const [open, setOpen] = useState(false)
  useVoiceAction(
    available.length
      ? { id: 'reader.lecture', title: 'Play the lecture', group: 'Lesson', say: { en: ['play the lecture', 'start the lecture', 'explain this lesson', 'lecture chalao', 'lecture shuru karo', 'yeh lesson samjhao'], hi: ['लेक्चर चलाओ', 'यह लेसन समझाओ'] }, risk: 'safe', when: () => !open, run: () => setOpen(true) }
      : null,
  )
  if (!available.length) return null
  return (
    <>
      <button type="button" className="nr-lecture-btn" onClick={() => setOpen(true)} aria-label="Lecture: the teacher explains this lesson" title="Lecture: the teacher explains this lesson">
        <Play className="size-3.5" aria-hidden="true" />
        Lecture
      </button>
      {/* On the page itself: the lesson column is animated, and a fixed bar inside it would move with it. */}
      {open && createPortal(<LecturePlayer subject={subject} lesson={lesson} title={title} available={available} article={article} onClose={() => setOpen(false)} />, document.body)}
    </>
  )
}

function LecturePlayer({ subject, lesson, title, available, article, onClose }: { subject: string; lesson: string; title: string; available: NotesLang[]; article: RefObject<HTMLElement | null>; onClose: () => void }) {
  const [lang, setLang] = useState<NotesLang>(available[0])
  const [script, setScript] = useState<LectureScript | null>(null)
  const [failed, setFailed] = useState(false)
  const [at, setAt] = useState(0)
  const [resumed, setResumed] = useState<number | null>(null)
  const [playing, setPlaying] = useState(true)
  const [subs, setSubs] = useState(true)
  const [said, setSaid] = useState('')
  const [speed, setSpeed] = useState<number>(() => {
    const v = Number(store.get(SPEED_KEY))
    return (SPEEDS as readonly number[]).includes(v) ? v : 1
  })
  const [menu, setMenu] = useState<'sections' | null>(null)
  const [mini, setMini] = useState(false)
  const [follow, setFollow] = useState(true)
  const speaking = useSpeaking()
  const run = useRef(0)
  const followRef = useRef(true)
  useEffect(() => {
    followRef.current = follow
  }, [follow])

  // The script; it starts where you stopped last time, else at the part you are reading.
  useEffect(() => {
    let live = true
    notesApi
      .lecture(subject, lesson, lang)
      .then((s) => {
        if (!live) return
        const saved = Number(store.get(posKey(subject, lesson, lang)))
        let start = 0
        if (saved > 0 && saved < s.parts.length - 1) {
          start = saved
          setResumed(saved)
        } else {
          const root = article.current
          const i = s.parts.findIndex((p) => {
            const el = targetOf(root, p.at)
            return el && el.getBoundingClientRect().bottom > 80
          })
          if (i > 0 && window.scrollY > 200) start = i
        }
        setAt(start)
        setScript(s)
      })
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [subject, lesson, lang, article])

  useEffect(() => onSentence((s) => setSaid(s?.text ?? '')), [])
  useEffect(() => {
    setSpeechRate(speed)
    store.set(SPEED_KEY, String(speed))
  }, [speed])
  useEffect(() => () => setSpeechRate(null), [])

  const parts: LecturePart[] = useMemo(() => script?.parts ?? [], [script])
  const part = parts[at]

  // Sections: the parts that start at a main heading, named as the page names them.
  const sections = useMemo(() => {
    const root = article.current
    const out: { i: number; title: string }[] = []
    parts.forEach((p, i) => {
      const el = targetOf(root, p.at)
      if (el?.tagName === 'H2' && !out.some((o) => o.title === el.textContent)) out.push({ i, title: (el.textContent ?? '').trim() })
    })
    return out
  }, [parts, article])
  const sectionAt = sections.reduce((cur, s, k) => (s.i <= at ? k : cur), -1)

  // Stop following the moment the reader scrolls by hand; "Follow" brings it back.
  useEffect(() => {
    const off = () => playing && setFollow(false)
    window.addEventListener('wheel', off, { passive: true })
    window.addEventListener('touchmove', off, { passive: true })
    return () => {
      window.removeEventListener('wheel', off)
      window.removeEventListener('touchmove', off)
    }
  }, [playing])

  // The bar's height, for the page (room below the lesson, the floating buttons above it) and for centring.
  const bar = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = bar.current
    if (!el) return
    const root = document.documentElement
    const ro = new ResizeObserver(() => root.style.setProperty('--lec-h', `${Math.round(el.offsetHeight)}px`))
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty('--lec-h')
    }
  }, [])

  // Bring a place into the space between the top bar and the lecture bar: centred if it fits, else from its top.
  const bring = useCallback((el: HTMLElement | null) => {
    if (!el) return
    const top = 72
    const room = window.innerHeight - top - (bar.current?.offsetHeight ?? 0) - 24
    const r = el.getBoundingClientRect()
    const y = window.scrollY + r.top - top - (r.height < room ? (room - r.height) / 2 : 8)
    window.scrollTo({ top: Math.max(0, y), behavior: reduced() ? 'auto' : 'smooth' })
  }, [])

  // Play part `at`, then the next, until paused or done.
  useEffect(() => {
    if (!script || !playing || !part) return
    const my = ++run.current
    const alive = () => my === run.current
    const root = article.current
    const prev = parts[at - 1]
    void (async () => {
      root?.setAttribute('data-lecture', '')
      root?.querySelectorAll(`[${ON}]`).forEach((n) => n.removeAttribute(ON))
      const el = targetOf(root, part.at)
      el?.setAttribute(ON, '')
      const moved = !prev || prev.at !== part.at
      if (followRef.current && moved) bring(el)
      // The teacher (when shown) turns to what is being explained.
      if (el && moved) {
        const r = el.getBoundingClientRect()
        teacherPoint({ x: r.left + Math.min(r.width / 2, 240), y: Math.max(80, Math.min(window.innerHeight - 200, r.top + 40)) })
      }
      paintQuote(el, part.quote)
      // A pause before speaking: longer at a new section, and on an animation long enough for the frame to land.
      const stepChange = part.step !== undefined && part.step !== (prev?.at === part.at ? prev.step : undefined)
      const cue = part.step !== undefined || part.spot ? { blockId: part.at, step: part.step ?? lastStepFor(parts, at), spot: part.spot } : null
      setLectureCue(cue)
      const breath = at === 0 ? 300 : isHeading(el) && el?.tagName === 'H2' ? 1100 : moved ? 650 : 350
      await sleep((Math.max(breath, stepChange && !reduced() ? TWEEN_MS + 250 : 0) + (moved && followRef.current ? 250 : 0)) / speed)
      if (!alive()) return
      const started = Date.now()
      const done = await speakAndWait(part.speak ?? part.say, VOICE_LANG[lang])
      if (!alive() || !done) return
      // With the sound off (or a voice that ends at once) the subtitles still need reading time.
      await sleep(Math.max(0, (estimateMs(part.say) * 0.6) / speed - (Date.now() - started)))
      if (!alive()) return
      store.set(posKey(subject, lesson, lang), String(at + 1))
      if (at + 1 < parts.length) setAt(at + 1)
      else {
        setPlaying(false)
        store.set(posKey(subject, lesson, lang), null)
      }
    })()
  }, [script, playing, at, part, parts, lang, article, speed, bring, subject, lesson])

  const halt = () => {
    run.current++
    stopSpeaking()
  }
  const go = useCallback(
    (i: number) => {
      run.current++
      stopSpeaking()
      setResumed(null)
      setFollow(true)
      setAt(Math.max(0, Math.min(parts.length - 1, i)))
      setPlaying(true)
    },
    [parts.length],
  )
  const toggle = useCallback(() => {
    run.current++
    stopSpeaking()
    setPlaying((p) => !p)
  }, [])
  const close = useCallback(() => {
    run.current++
    stopSpeaking()
    clearPage(article.current)
    onClose()
  }, [article, onClose])
  useEffect(
    () => () => {
      run.current++
      stopSpeaking()
      clearPage(article.current)
    },
    [article],
  )
  const changeSpeed = useCallback((v: number) => {
    run.current++
    stopSpeaking()
    setSpeed(v)
  }, [])
  const stepSpeed = useCallback(
    (d: 1 | -1) => {
      const k = SPEEDS.indexOf(speed as (typeof SPEEDS)[number])
      changeSpeed(SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, k + d))])
    },
    [speed, changeSpeed],
  )

  // Keys: Space / K play-pause, ← → parts, Shift+← → sections, , . speed, C subtitles, F follow, Esc close.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable="true"], .cm-editor')) return
      const k = e.key
      const sec = (d: 1 | -1) => {
        const target = d > 0 ? sections[sectionAt + 1] : sections[Math.max(0, at > (sections[sectionAt]?.i ?? 0) ? sectionAt : sectionAt - 1)]
        if (target) go(target.i)
      }
      if (k === ' ' || k === 'k') toggle()
      else if (k === 'ArrowRight') {
        if (e.shiftKey) sec(1)
        else go(at + 1)
      } else if (k === 'ArrowLeft') {
        if (e.shiftKey) sec(-1)
        else go(at - 1)
      }
      else if (k === '.' || k === '>') stepSpeed(1)
      else if (k === ',' || k === '<') stepSpeed(-1)
      else if (k === 'c') setSubs((s) => !s)
      else if (k === 'f') {
        setFollow(true)
        bring(targetOf(article.current, parts[at]?.at ?? ''))
      } else if (k === 'Escape') {
        if (menu) setMenu(null)
        else close()
      } else return
      e.preventDefault()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [toggle, go, at, stepSpeed, close, menu, sections, sectionAt, bring, article, parts])

  // Lock screen and headphone buttons (Media Session).
  useEffect(() => {
    const ms = navigator.mediaSession
    if (!ms) return
    try {
      ms.metadata = new MediaMetadata({ title, artist: 'NexoraGuru lecture', album: langInfo(lang).label })
      ms.setActionHandler('play', () => setPlaying(true))
      ms.setActionHandler('pause', () => {
        run.current++
        stopSpeaking()
        setPlaying(false)
      })
      ms.setActionHandler('nexttrack', () => go(at + 1))
      ms.setActionHandler('previoustrack', () => go(at - 1))
    } catch {
      /* not every browser has every action */
    }
    return () => {
      try {
        for (const a of ['play', 'pause', 'nexttrack', 'previoustrack'] as const) ms.setActionHandler(a, null)
      } catch {
        /* ignore */
      }
    }
  }, [title, lang, go, at])

  const info = langInfo(lang)
  // The sentence being said when the voice says the subtitle's own words; else the whole part.
  const sub = part ? (!part.speak && said && part.say.includes(said) ? said : part.say) : ''
  // What was just said stays above, faded, like a teleprompter.
  const [lines, setLines] = useState<[string, string]>(['', ''])
  if (sub !== lines[1]) setLines([lines[1], sub])
  const left = parts.slice(at).reduce((ms, p) => ms + estimateMs(p.say) / speed + 700 / speed, 0)
  const minutes = Math.max(1, Math.round(left / 60000))
  const segs = segmentsOf(sections, parts.length)
  const here = sections[sectionAt]
  const prevSection = () => {
    const t = sections[Math.max(0, at > (sections[sectionAt]?.i ?? 0) ? sectionAt : sectionAt - 1)]
    if (t) go(t.i)
  }
  const nextSection = () => {
    const t = sections[sectionAt + 1]
    if (t) go(t.i)
  }
  const ringC = 2 * Math.PI * 19
  const pct = parts.length ? ((at + 1) / parts.length) * 100 : 0

  if (mini)
    return (
      <section ref={bar} className="lec lec-mini" role="region" aria-label="Lecture (small)">
        <button type="button" className="lec-ring" onClick={toggle} disabled={!script} aria-label={playing ? 'Pause the lecture' : 'Play the lecture'}>
          <svg viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r="19" className="lec-ring-bg" />
            <circle cx="22" cy="22" r="19" className="lec-ring-fg" strokeDasharray={ringC} strokeDashoffset={ringC * (1 - pct / 100)} />
          </svg>
          {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
        </button>
        <span className="lec-mini-text">
          <span className="lec-eyebrow">
            Lecture <Wave on={speaking.on} />
          </span>
          <span className="lec-mini-title">{here?.title ?? title}</span>
        </span>
        <button type="button" className="lec-icon" onClick={() => setMini(false)} aria-label="Show the full player" title="Show the full player">
          <Maximize2 className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="lec-icon" onClick={close} aria-label="Close the lecture" title="Close (Esc)">
          <X className="size-4" aria-hidden="true" />
        </button>
      </section>
    )

  return (
    <section ref={bar} className="lec" role="region" aria-label="Lecture">
      <header className="lec-head">
        <span className="lec-eyebrow">
          Lecture · {info.label}
          <Wave on={speaking.on} />
          {speaking.on && speaking.name && <span className="lec-voice">{speaking.name}</span>}
        </span>
        <span className="lec-gap" />
        {script && <span className="lec-time">{minutes} min left</span>}
        {!follow && (
          <button
            type="button"
            className="lec-chip"
            onClick={() => {
              setFollow(true)
              bring(targetOf(article.current, part?.at ?? ''))
            }}
            title="Follow the teacher (F)"
          >
            <Crosshair className="size-3.5" aria-hidden="true" /> Follow
          </button>
        )}
        <button type="button" className="lec-icon" onClick={() => setMini(true)} aria-label="Make the player small" title="Make it small">
          <Minimize2 className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="lec-icon" onClick={close} aria-label="Close the lecture" title="Close (Esc)">
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      <p className="lec-section">
        {failed ? 'Could not load the lecture.' : !script ? 'Loading the lecture…' : here ? (
          <>
            <span className="lec-section-n">{sectionAt + 1}</span>
            {here.title}
          </>
        ) : (
          title
        )}
      </p>

      {menu === 'sections' && (
        <div className="lec-menu" role="menu" aria-label="Sections">
          {sections.map((s, k) => (
            <button key={s.i} type="button" role="menuitem" className={cn('lec-menu-opt', k === sectionAt && 'is-on')} onClick={() => (setMenu(null), go(s.i))}>
              <span className="lec-menu-n">{k + 1}</span>
              <span className="min-w-0 flex-1">{s.title}</span>
              {k < sectionAt && <Check className="size-3.5 text-text-muted" aria-label="heard" />}
            </button>
          ))}
        </div>
      )}

      {resumed !== null && at === resumed && (
        <p className="lec-note">
          Carrying on from where you stopped.{' '}
          <button type="button" onClick={() => go(0)}>
            Start over
          </button>
        </p>
      )}

      {subs && part && (
        <div className="lec-prompter" lang={info.htmlLang}>
          {lines[0] && lines[0] !== lines[1] && <p className="lec-was">{lines[0]}</p>}
          <p className="lec-now" key={lines[1]}>
            {lines[1]}
          </p>
        </div>
      )}

      <div className="lec-scrub" role="group" aria-label="Chapters">
        {segs.map((g) => {
          const fill = at >= g.end ? 1 : at < g.start ? 0 : (at - g.start + 1) / (g.end - g.start)
          return (
            <button
              key={g.start}
              type="button"
              className={cn('lec-seg', at >= g.start && at < g.end && 'is-here')}
              style={{ flexGrow: g.end - g.start }}
              title={g.title}
              aria-label={`Go to ${g.title}`}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                go(g.start + Math.floor(((e.clientX - r.left) / r.width) * (g.end - g.start)))
              }}
            >
              <span style={{ transform: `scaleX(${fill})` }} />
            </button>
          )
        })}
      </div>

      <div className="lec-controls">
        <div className="lec-speeds" role="radiogroup" aria-label="Speed">
          {SPEEDS.map((v) => (
            <button key={v} type="button" role="radio" aria-checked={v === speed} className={cn('lec-speed', v === speed && 'is-on')} onClick={() => changeSpeed(v)} title="Speed (, and .)">
              {v}×
            </button>
          ))}
        </div>
        <div className="lec-transport">
          <button type="button" className="lec-icon" onClick={prevSection} disabled={!script || at === 0} aria-label="Previous section" title="Previous section (Shift + ←)">
            <ChevronsLeft className="size-4" aria-hidden="true" />
          </button>
          <button type="button" className="lec-icon" onClick={() => go(at - 1)} disabled={!script || at === 0} aria-label="Previous part" title="Previous part (←)">
            <SkipBack className="size-4" aria-hidden="true" />
          </button>
          <button type="button" className="lec-play" onClick={toggle} disabled={!script} aria-label={playing ? 'Pause the lecture' : 'Play the lecture'} title={playing ? 'Pause (Space)' : 'Play (Space)'}>
            {playing ? <Pause className="size-5" aria-hidden="true" /> : <Play className="size-5" aria-hidden="true" />}
          </button>
          <button type="button" className="lec-icon" onClick={() => go(at + 1)} disabled={!script || at >= parts.length - 1} aria-label="Next part" title="Next part (→)">
            <SkipForward className="size-4" aria-hidden="true" />
          </button>
          <button type="button" className="lec-icon" onClick={nextSection} disabled={!script || sectionAt >= sections.length - 1} aria-label="Next section" title="Next section (Shift + →)">
            <ChevronsRight className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="lec-tools">
          {available.length > 1 && (
            <span className="lec-langs" role="group" aria-label="Lecture language">
              {NOTES_LANGS.filter((l) => available.includes(l.id)).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  lang={l.htmlLang}
                  className={cn('lec-lang', l.id === lang && 'is-on')}
                  aria-pressed={l.id === lang}
                  onClick={() => {
                    if (l.id === lang) return
                    halt()
                    setScript(null)
                    setFailed(false)
                    setResumed(null)
                    setLang(l.id)
                  }}
                >
                  {l.short}
                </button>
              ))}
            </span>
          )}
          {sections.length > 1 && (
            <button type="button" className={cn('lec-icon', menu === 'sections' && 'is-on')} onClick={() => setMenu((m) => (m === 'sections' ? null : 'sections'))} aria-expanded={menu === 'sections'} aria-label="Sections" title="Sections">
              <ListOrdered className="size-4" aria-hidden="true" />
            </button>
          )}
          <button type="button" className={cn('lec-icon', subs && 'is-on')} onClick={() => setSubs((s) => !s)} aria-pressed={subs} aria-label="Subtitles" title="Subtitles (C)">
            <Subtitles className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}

/** A small live sign that the voice is speaking (still when it is quiet, and for reduced motion). */
function Wave({ on }: { on: boolean }) {
  return (
    <span className={cn('lec-wave', on && 'is-on')} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  )
}

/** The scrubber's chapters: the opening (before the first section) and each section, by their parts. */
function segmentsOf(sections: { i: number; title: string }[], n: number) {
  const out: { start: number; end: number; title: string }[] = []
  if (!n) return out
  if (!sections.length || sections[0].i > 0) out.push({ start: 0, end: sections[0]?.i ?? n, title: 'Opening' })
  sections.forEach((s, k) => out.push({ start: s.i, end: sections[k + 1]?.i ?? n, title: s.title }))
  return out
}

/** A part on an animation without its own step stays on the frame the last one showed. */
function lastStepFor(parts: LecturePart[], i: number): number {
  for (let k = i; k >= 0; k--) if (parts[k].at === parts[i].at && parts[k].step !== undefined) return parts[k].step!
  return 0
}
