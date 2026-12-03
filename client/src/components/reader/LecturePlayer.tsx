import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Crosshair, Gauge, ListOrdered, Pause, Play, SkipBack, SkipForward, Subtitles, X } from 'lucide-react'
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
  const [menu, setMenu] = useState<'speed' | 'sections' | null>(null)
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
  const pct = parts.length ? ((at + 1) / parts.length) * 100 : 0
  // The sentence being said when the voice says the subtitle's own words; else the whole part.
  const sub = part ? (!part.speak && said && part.say.includes(said) ? said : part.say) : ''
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    go(Math.round(((e.clientX - r.left) / r.width) * (parts.length - 1)))
  }

  return (
    <section ref={bar} className="lec-bar" role="region" aria-label="Lecture">
      {menu === 'sections' && (
        <div className="lec-menu lec-sections" role="menu" aria-label="Sections">
          {sections.map((s, k) => (
            <button key={s.i} type="button" role="menuitem" className={cn('lec-menu-opt', k === sectionAt && 'is-on')} onClick={() => (setMenu(null), go(s.i))}>
              <span className="lec-menu-n">{k + 1}</span>
              {s.title}
            </button>
          ))}
        </div>
      )}
      {menu === 'speed' && (
        <div className="lec-menu lec-speeds" role="menu" aria-label="Speed">
          {SPEEDS.map((v) => (
            <button key={v} type="button" role="menuitemradio" aria-checked={v === speed} className={cn('lec-menu-opt', v === speed && 'is-on')} onClick={() => (setMenu(null), changeSpeed(v))}>
              {v === 1 ? 'Normal' : `${v}×`}
            </button>
          ))}
        </div>
      )}
      {resumed !== null && at === resumed && (
        <p className="lec-note">
          Carrying on from part {resumed + 1}.{' '}
          <button type="button" onClick={() => go(0)}>
            Start over
          </button>
        </p>
      )}
      {subs && part && (
        <p className="lec-subs" lang={info.htmlLang}>
          {sub}
        </p>
      )}
      <div className="lec-track" onClick={seek} role="presentation">
        <span className="lec-fill" style={{ width: `${pct}%` }} />
        {parts.length > 1 &&
          sections.map((s) => <span key={s.i} className="lec-tick" style={{ left: `${(s.i / (parts.length - 1)) * 100}%` }} title={s.title} />)}
      </div>
      <div className="lec-row">
        <button type="button" className="lec-btn" onClick={() => go(at - 1)} disabled={!script || at === 0} aria-label="Previous part" title="Previous part (←)">
          <SkipBack className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="lec-btn lec-main" onClick={toggle} disabled={!script} aria-label={playing ? 'Pause the lecture' : 'Play the lecture'} title={playing ? 'Pause (Space)' : 'Play (Space)'}>
          {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
        </button>
        <button type="button" className="lec-btn" onClick={() => go(at + 1)} disabled={!script || at >= parts.length - 1} aria-label="Next part" title="Next part (→)">
          <SkipForward className="size-4" aria-hidden="true" />
        </button>
        <span className="lec-where">
          {failed ? 'Could not load the lecture.' : !script ? 'Loading the lecture…' : sections[sectionAt] ? `${sections[sectionAt].title}` : `Part ${at + 1} of ${parts.length}`}
          {speaking.on && speaking.name && <span className="lec-voice"> · {speaking.name}</span>}
        </span>
        <span className="lec-gap" />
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
                {l.label}
              </button>
            ))}
          </span>
        )}
        {sections.length > 1 && (
          <button type="button" className={cn('lec-btn', menu === 'sections' && 'is-on')} onClick={() => setMenu((m) => (m === 'sections' ? null : 'sections'))} aria-expanded={menu === 'sections'} aria-label="Sections" title="Sections (Shift + ← →)">
            <ListOrdered className="size-4" aria-hidden="true" />
          </button>
        )}
        <button type="button" className={cn('lec-btn lec-speed', menu === 'speed' && 'is-on')} onClick={() => setMenu((m) => (m === 'speed' ? null : 'speed'))} aria-expanded={menu === 'speed'} aria-label={`Speed ${speed}×`} title="Speed (, and .)">
          <Gauge className="size-4" aria-hidden="true" />
          <span>{speed}×</span>
        </button>
        <button type="button" className={cn('lec-btn', subs && 'is-on')} onClick={() => setSubs((s) => !s)} aria-pressed={subs} aria-label="Subtitles" title="Subtitles (C)">
          <Subtitles className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="lec-btn" onClick={close} aria-label="Close the lecture" title="Close (Esc)">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}

/** A part on an animation without its own step stays on the frame the last one showed. */
function lastStepFor(parts: LecturePart[], i: number): number {
  for (let k = i; k >= 0; k--) if (parts[k].at === parts[i].at && parts[k].step !== undefined) return parts[k].step!
  return 0
}
