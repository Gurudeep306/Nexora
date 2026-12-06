import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Captions, Check, Crosshair, Ellipsis, Gauge, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { notesApi } from '@/gate/notes/api'
import { NOTES_LANGS, langInfo } from '@/gate/notes/lang'
import type { LecturePart, LectureScript, NotesLang } from '@/gate/notes/types'
import { setLectureCue } from '@/viz/lectureBus'
import { TWEEN_MS } from '@/viz/tween'
import { KOKORO_MB, estimateMs, loadKokoro, naturalVoices, onSentence, prepareSpeech, setSpeechRate, speakAndWait, stopSpeaking, useSpeaking } from '@/voice/speak'
import { getVoicePrefs, setVoicePrefs } from '@/voice/prefs'
import { teacherPoint } from '@/voice/teacher/store'
import { useVoiceAction } from '@/voice/actions/useVoiceAction'
import { clearInk, loadInk, markPlace, markQuote, markSaid } from './ink'
import './lecture.css'

/*
  The lecture (docs/lecture/DESIGN.md): a teacher explains the lesson from
  top to bottom. Each part brings its place in the lesson to the middle of
  the screen and marks it; on an animation the frame moves first, the
  teacher waits for it to land, then explains it, with the parts being
  talked about lit. Natural pauses: a breath between parts, a longer one
  between sections. Speed 0.75×–2×, sections, resume where you stopped,
  keyboard and lock-screen controls. Nothing is written over the lesson: the
  teacher's ink on the page shows what is being said (captions are a choice,
  off unless asked for). The voice is the most natural one available
  (voice/speak.ts), and each part's voice is made before it is needed.
*/

const VOICE_LANG: Record<NotesLang, string> = { en: 'en-IN', hinglish: 'en-IN', hi: 'hi-IN' }
const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const
const ON = 'data-lecture-on'
const SPEED_KEY = 'nexora:lecture:speed'
const CAPS_KEY = 'nexora:lecture:captions'
const OFFER_KEY = 'nexora:teacher:voice-offer'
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

function clearPage(root: HTMLElement | null) {
  root?.removeAttribute('data-lecture')
  root?.querySelectorAll(`[${ON}]`).forEach((el) => el.removeAttribute(ON))
  clearInk()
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
  const [playing, setPlaying] = useState(true)
  const [subs, setSubs] = useState(() => store.get(CAPS_KEY) === '1')
  const [said, setSaid] = useState('')
  const [speed, setSpeed] = useState<number>(() => {
    const v = Number(store.get(SPEED_KEY))
    return (SPEEDS as readonly number[]).includes(v) ? v : 1
  })
  const [menu, setMenu] = useState<'speed' | 'more' | null>(null)
  const [follow, setFollow] = useState(true)
  const speaking = useSpeaking()
  const run = useRef(0)
  const followRef = useRef(true)
  useEffect(() => {
    followRef.current = follow
  }, [follow])
  // While the player is on screen the page makes room for it (lecture.css,
  // body.has-lec). A class, not body:has(.lec): that selector made every change
  // on the page restyle the whole document, and long lessons stuttered.
  useEffect(() => {
    document.body.classList.add('has-lec')
    return () => document.body.classList.remove('has-lec')
  }, [])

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

  // The place being explained and the words already marked there, for the ink as each sentence starts.
  const placeRef = useRef<HTMLElement | null>(null)
  const inked = useRef(new Set<Element>())
  const speedRef = useRef(speed)
  useEffect(() => {
    speedRef.current = speed
  }, [speed])
  useEffect(
    () =>
      onSentence((s) => {
        setSaid(s?.text ?? '')
        if (s?.text && placeRef.current) markSaid(placeRef.current, s.text, inked.current, speedRef.current)
      }),
    [],
  )
  useEffect(() => {
    void loadInk()
    return () => clearInk(true)
  }, [])
  useEffect(() => {
    setSpeechRate(speed)
    store.set(SPEED_KEY, String(speed))
  }, [speed])
  useEffect(() => () => setSpeechRate(null), [])
  useEffect(() => store.set(CAPS_KEY, subs ? '1' : null), [subs])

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
    const caps = document.querySelector<HTMLElement>('.lec-captions')?.offsetHeight ?? 0
    const room = window.innerHeight - top - (bar.current?.offsetHeight ?? 0) - caps - 40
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
      placeRef.current = el
      if (moved) {
        clearInk()
        inked.current = new Set()
      }
      // A pause before speaking: longer at a new section, and on an animation long enough for the frame to land.
      const stepChange = part.step !== undefined && part.step !== (prev?.at === part.at ? prev.step : undefined)
      const cue = part.step !== undefined || part.spot ? { blockId: part.at, step: part.step ?? lastStepFor(parts, at), spot: part.spot } : null
      setLectureCue(cue)
      // The voice for this part is made during the pause, so it starts on time.
      void prepareSpeech(part.speak ?? part.say, VOICE_LANG[lang])
      const breath = at === 0 ? 300 : isHeading(el) && el?.tagName === 'H2' ? 1100 : moved ? 650 : 350
      await sleep((Math.max(breath, stepChange && !reduced() ? TWEEN_MS + 250 : 0) + (moved && followRef.current ? 250 : 0)) / speed)
      if (!alive()) return
      // The pen first, as a teacher marks the place and then speaks.
      if (el) {
        await loadInk()
        if (!alive()) return
        if (moved) markPlace(el, speed)
        if (part.quote) markQuote(el, part.quote, speed)
        if (moved || part.quote) await sleep(380 / speed)
        if (!alive()) return
      }
      const started = Date.now()
      const next = parts[at + 1]
      // The next part's voice is made while this one is heard.
      const ahead = next ? window.setTimeout(() => alive() && void prepareSpeech(next.speak ?? next.say, VOICE_LANG[lang]), 1500) : 0
      const done = await speakAndWait(part.speak ?? part.say, VOICE_LANG[lang])
      window.clearTimeout(ahead)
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
  const segs = segmentsOf(sections, parts.length)
  const ringC = 2 * Math.PI * 21
  const pct = parts.length ? ((at + 1) / parts.length) * 100 : 0
  const pop = (m: typeof menu) => setMenu((cur) => (cur === m ? null : m))
  const langs = NOTES_LANGS.filter((l) => available.includes(l.id))
  const pickLang = (id: NotesLang) => {
    setMenu(null)
    if (id === lang) return
    halt()
    setScript(null)
    setFailed(false)
    setLang(id)
  }

  return (
    <>
      {subs && part && (
        <div className="lec-captions" lang={info.htmlLang} aria-hidden="true">
          <p key={sub}>{sub}</p>
        </div>
      )}
      <section ref={bar} className="lec" role="region" aria-label="Lecture">
        <VoiceOffer lang={VOICE_LANG[lang]} />
        {menu && (
          <div className="lec-pop" role="menu" aria-label={menu === 'speed' ? 'Speed' : 'Lecture options'}>
            {menu === 'speed' ? (
              <div className="lec-speeds">
                {SPEEDS.map((v) => (
                  <button key={v} type="button" role="menuitemradio" aria-checked={v === speed} className={cn('lec-opt', v === speed && 'is-on')} onClick={() => (setMenu(null), changeSpeed(v))}>
                    {v}×
                  </button>
                ))}
              </div>
            ) : (
              <>
                {sections.length > 1 && (
                  <div className="lec-group" role="group" aria-label="Sections">
                    {sections.map((s, k) => (
                      <button key={s.i} type="button" role="menuitem" className={cn('lec-opt lec-opt-wide', k === sectionAt && 'is-on')} onClick={() => (setMenu(null), go(s.i))}>
                        <span className="lec-opt-n">{k + 1}</span>
                        <span className="min-w-0 flex-1">{s.title}</span>
                        {k < sectionAt && <Check className="size-3.5 opacity-60" aria-label="heard" />}
                      </button>
                    ))}
                  </div>
                )}
                <div className="lec-foot">
                  {langs.length > 1 && (
                    <span className="lec-langs" role="group" aria-label="Language">
                      {langs.map((l) => (
                        <button key={l.id} type="button" role="menuitemradio" aria-checked={l.id === lang} lang={l.htmlLang} className={cn('lec-opt', l.id === lang && 'is-on')} onClick={() => pickLang(l.id)}>
                          {l.label}
                        </button>
                      ))}
                    </span>
                  )}
                  <button type="button" role="menuitemcheckbox" aria-checked={subs} className={cn('lec-opt', subs && 'is-on')} onClick={() => setSubs((v) => !v)}>
                    <Captions className="size-3.5 self-center" aria-hidden="true" />
                    Captions
                  </button>
                </div>
              </>
            )}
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
        <div className="lec-row">
          <button type="button" className="lec-icon" onClick={() => go(at - 1)} disabled={!script || at === 0} aria-label="Previous part" title="Previous part (←, Shift + ← for the section)">
            <SkipBack className="size-[15px]" aria-hidden="true" />
          </button>
          <button type="button" className={cn('lec-play', speaking.on && 'is-talking')} onClick={toggle} disabled={!script} aria-label={playing ? 'Pause the lecture' : 'Play the lecture'} title={playing ? 'Pause (Space)' : 'Play (Space)'}>
            <svg viewBox="0 0 48 48" className="lec-ring" aria-hidden="true">
              <circle cx="24" cy="24" r="21" className="lec-ring-bg" />
              <circle cx="24" cy="24" r="21" className="lec-ring-fg" strokeDasharray={ringC} strokeDashoffset={ringC * (1 - pct / 100)} />
            </svg>
            {failed ? <X className="size-4" aria-hidden="true" /> : playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4 translate-x-px" aria-hidden="true" />}
          </button>
          <button type="button" className="lec-icon" onClick={() => go(at + 1)} disabled={!script || at >= parts.length - 1} aria-label="Next part" title="Next part (→, Shift + → for the section)">
            <SkipForward className="size-[15px]" aria-hidden="true" />
          </button>
          <span className="lec-sep" aria-hidden="true" />
          <button type="button" className={cn('lec-icon', menu === 'speed' && 'is-on')} onClick={() => pop('speed')} aria-expanded={menu === 'speed'} aria-label={`Speed ${speed}×`} title={`Speed ${speed}× (, and .)`}>
            <Gauge className="size-[15px]" aria-hidden="true" />
            {speed !== 1 && <span className="lec-badge" aria-hidden="true" />}
          </button>
          {!follow && (
            <button
              type="button"
              className="lec-icon is-on"
              onClick={() => {
                setFollow(true)
                bring(targetOf(article.current, part?.at ?? ''))
              }}
              aria-label="Follow the teacher"
              title="Follow the teacher (F)"
            >
              <Crosshair className="size-[15px]" aria-hidden="true" />
            </button>
          )}
          <button type="button" className={cn('lec-icon', menu === 'more' && 'is-on')} onClick={() => pop('more')} aria-expanded={menu === 'more'} aria-label="Sections, language and captions" title="Sections, language and captions">
            <Ellipsis className="size-[15px]" aria-hidden="true" />
          </button>
          <button type="button" className="lec-icon" onClick={close} aria-label="Close the lecture" title="Close (Esc)">
            <X className="size-[15px]" aria-hidden="true" />
          </button>
        </div>
      </section>
    </>
  )
}

/*
  A natural voice, asked for once (the same question as the teacher's, voice/teacher/VoiceOffer.tsx):
  without the voice server the device's own voice is used, which can sound robotic; Kokoro runs
  on the device after a one-time download, so it is offered, never fetched silently.
*/
function VoiceOffer({ lang }: { lang: string }) {
  const [show, setShow] = useState(false)
  const [phase, setPhase] = useState<{ k: 'ask' | 'loading' | 'failed'; p: number }>({ k: 'ask', p: 0 })
  useEffect(() => {
    const p = getVoicePrefs()
    if (store.get(OFFER_KEY) === '1' || p.kokoro || p.engine === 'device' || lang !== 'en-IN') return
    let live = true
    void naturalVoices().then((v) => live && !v.available && setShow(true))
    return () => {
      live = false
    }
  }, [lang])
  if (!show) return null
  const yes = async () => {
    setPhase({ k: 'loading', p: 0 })
    try {
      await loadKokoro((p) => setPhase({ k: 'loading', p }))
      setVoicePrefs({ kokoro: true, engine: 'kokoro' })
      setShow(false)
    } catch {
      setPhase({ k: 'failed', p: 0 })
    }
  }
  return (
    <div className="lec-offer" role="region" aria-label="A natural voice">
      {phase.k === 'loading' ? (
        <>
          <p className="m-0" role="status">
            Getting the natural voice… {Math.round(phase.p * 100)}%
          </p>
          <span className="lec-offer-bar" aria-hidden="true">
            <span style={{ transform: `scaleX(${phase.p})` }} />
          </span>
        </>
      ) : (
        <>
          <p className="m-0">{phase.k === 'failed' ? 'That didn’t work on this device. Try again, or keep the device voice.' : `A natural voice for the lecture: free, on your device, a one-time ${KOKORO_MB} MB download.`}</p>
          <span className="lec-offer-act">
            <button type="button" className="is-main" onClick={() => void yes()}>
              {phase.k === 'failed' ? 'Try again' : 'Use it'}
            </button>
            <button
              type="button"
              onClick={() => {
                store.set(OFFER_KEY, '1')
                setShow(false)
              }}
            >
              Not now
            </button>
          </span>
        </>
      )}
    </div>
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
