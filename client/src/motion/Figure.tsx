/*
  Nexora Motion under Ink: the Figure shell (docs/redesign/03 §G2, A9;
  research/12 §3). The one frame every figure lives in, with no card around
  it: the drawing on page paper, a hairline, the caption ("Fig. 3.2" and its
  first sentence), the controls row with the tick scrubber, and the step
  sentence underneath; the code panel beside the drawing on wide screens and
  under it on narrow ones.

  Frameless figures after Distill's template and guide (Apache-2.0 / CC-BY),
  Tufte CSS (MIT) and Ciechanowski's figure CSS (margins 2.25em / 2em, the
  global pause, the colour-word link). Controls after Red Blob Games' "little
  things" (controls below the figure, 44px touch targets) and Apple's HIG on
  motion (Next mid-move jumps to the end at once: MotionStage settles on the
  new index). Keys follow 03 §0.5 when the figure has focus.

  Only drawn under Nexora Ink (MotionPlayer chooses it with useInk()).
*/
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Lesson } from './model.ts'
import { MotionStage, usePrefersReduced } from './MotionStage.tsx'
import { Scrubber } from './Scrubber.tsx'
import { CodePanel, VarsStrip } from './CodePanel.tsx'
import { Room } from './Room.tsx'
import { dwellMs } from './grammar.ts'
import { useInView } from './inView.ts'
import { MORE_SPEEDS, SPEEDS, setFigureSpeed, setFiguresPaused, useFigureSpeed, useFiguresPaused } from './figurePrefs.ts'
import { Icon } from '@/components/icon/Icon'
import { ChevronLeft, ChevronRight, Ellipsis, Pause, Play, SkipForward } from '@/components/icon/lucide'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { useFigureNumber } from './figureNumber.ts'
import './motion.css'
import './figure.css'

export type FigureWidth = 'small' | 'medium' | 'column' | 'wide'

export interface FigureProps {
  lesson: Lesson
  /** "3.2"; from FigureNumberContext when left out. */
  number?: string
  /** The caption; the lesson's title when left out. Its first sentence is the figure's title. */
  caption?: ReactNode
  /** The step it rests on when it does not play by itself (0-based): reduced motion, Pause all figures, print. */
  start?: number
  width?: FigureWidth
  /** A row above the caption (a maker's inputs and Run). */
  inputs?: ReactNode
  /** Extra quiet actions at the right end of the controls row (Mirror Run, 03 §G11). */
  extraActions?: ReactNode
  /** Steps that get the long tick (predict stops, phases). Default: steps whose id starts with "phase:". */
  keySteps?: number[]
  /** Draws the stage for a part of the library with its own drawing (automata); MotionStage when left out. It must call onSettled when a change has finished. */
  draw?: (stage: FigureStage) => ReactNode
  /** The reader asked for this lesson: play it as soon as it arrives, even where figures do not start by themselves. */
  autoplay?: boolean
  /** The reader made this lesson's step by hand: show that step and wait there. */
  from?: number
  /** With `from`: play on from there, because more happens before the reader's next choice. */
  playOn?: boolean
  /** Start by itself when it comes on screen (inView.ts). Off for a figure opened on a chosen step. */
  playInView?: boolean
  /** Pause on each step at 1×, in ms; long enough to read the sentence when left out. */
  dwell?: number
  /** It played to its end by itself (a scene goes on with its next act). */
  onEnd?: () => void
}

export interface FigureStage {
  step: number
  speed: number
  paused: boolean
  label: string
  onSettled: () => void
  /** The reader tapped something in the drawing that belongs to a step (0-based). */
  go: (step: number) => void
}

/** Words in the title the step names: the frame's `named` items, drawn in the accent (Ciechanowski's colour words). */
function namedWords(lesson: Lesson, step: number): string[] {
  const f = lesson.frames[step]
  const out: string[] = []
  for (const p of f.pointers) if (p.tone === 'named') out.push(p.label ?? p.name)
  for (const b of Object.values(f.blocks)) if (b.tone === 'named' && b.fields[0] && !b.fields[0].ref) out.push(String(b.fields[0].value))
  return out.filter(Boolean)
}

function Sentence({ text, named }: { text: string; named: string[] }) {
  if (!named.length) return <>{text}</>
  const esc = named.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const parts = text.split(new RegExp(`(?<![\\w])(${esc.join('|')})(?![\\w])`))
  // Only the first mention takes the accent.
  const first = parts.findIndex((p) => named.includes(p))
  return (
    <>
      {parts.map((p, i) => {
        if (i === first) {
          return (
            <b key={i} className="fig-named">
              {p}
            </b>
          )
        }
        return p
      })}
    </>
  )
}

export function Figure({ lesson, number: given, caption, start = 0, width = 'column', inputs, extraActions, keySteps, draw, autoplay = false, from, playOn = false, playInView = true, dwell, onEnd }: FigureProps) {
  const number = useFigureNumber(given)
  const n = lesson.frames.length
  const reduced = usePrefersReduced()
  const pausedAll = useFiguresPaused()
  const speed = useFigureSpeed()
  const ref = useRef<HTMLElement>(null)
  const drawing = useRef<HTMLDivElement>(null)

  // Deep link: ?fig=3.2&step=14 opens paused at that step and scrolls the figure into view (03 §G2).
  const linked = useMemo(() => {
    if (typeof location === 'undefined' || !number) return null
    const q = new URLSearchParams(location.search)
    if (q.get('fig') !== number) return null
    const s = Number(q.get('step'))
    return Number.isFinite(s) && s >= 1 ? Math.min(n - 1, s - 1) : 0
  }, [number, n])
  // It plays by itself when it comes on screen, from its first step, unless the reader said otherwise.
  const auto = playInView && linked === null && n > 1 && !reduced && !pausedAll
  const [at, setStep] = useState(() => (auto ? 0 : Math.min(linked ?? start, n - 1)))
  // A new lesson can be shorter than the step on screen: this render still has to read a real frame.
  const step = Math.min(at, n - 1)
  const [playing, setPlaying] = useState(false)
  const [played, setPlayed] = useState(false)
  const [settled, setSettled] = useState(true)
  const [hidden, setHidden] = useState(false)
  const [byHand, setByHand] = useState(false)
  // Once the reader uses the controls, only the controls move it (until a new lesson arrives).
  const [touched, setTouched] = useState(false)
  const [away, setAway] = useState(false)
  const { seen: inView, on: onScreen } = useInView(drawing)

  useEffect(() => {
    if (linked !== null) ref.current?.scrollIntoView({ block: 'center' })
  }, [linked])

  // A rebuilt lesson (new inputs) starts again from its first step.
  const [seen, setSeen] = useState(lesson)
  if (seen !== lesson) {
    const byTap = from !== undefined
    setSeen(lesson)
    setStep(byTap ? Math.min(from, n - 1) : autoplay || auto ? 0 : Math.min(start, n - 1))
    setPlaying(byTap ? playOn && from < n - 1 : (autoplay || auto) && n > 1)
    setSettled(!byTap)
    setTouched(byTap)
    if (autoplay || auto) setByHand(false)
  }

  const go = useCallback(
    (to: number, hand = true) => {
      const t = Math.max(0, Math.min(n - 1, to))
      setByHand(hand)
      if (hand) {
        setPlaying(false)
        setTouched(true)
      }
      setStep((s) => {
        if (t !== s) setSettled(false)
        return t
      })
    },
    [n],
  )

  // Comes on screen: play, from the start again if it had finished.
  const lastStep = useRef(false)
  useEffect(() => {
    lastStep.current = step >= n - 1
  }, [step, n])
  useEffect(() => {
    if (!inView || !auto || touched) return
    if (lastStep.current) go(0, false)
    setPlayed(true)
    setPlaying(true)
  }, [inView, auto, touched, go])

  // Waits while off screen and while the tab is hidden (03 §G2); a printed page shows the resting step.
  useEffect(() => {
    const vis = () => setAway(document.hidden)
    const print = () => !touched && setStep(Math.min(linked ?? start, n - 1))
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('beforeprint', print)
    return () => {
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('beforeprint', print)
    }
  }, [touched, linked, start, n])
  const settle = useCallback(() => setSettled(true), [])
  const live = playing && onScreen && !away && !pausedAll && !reduced

  const frame = lesson.frames[step]
  const note = frame.note
  const sentence = [note.text && !/[.!?:…]$/.test(note.title) ? `${note.title}.` : note.title, note.text].filter(Boolean).join(' ').trim()

  // Autoplay: a dwell long enough to read the sentence (research/12 §2.8).
  useEffect(() => {
    if (!live || !settled) return
    const id = window.setTimeout(
      () => {
        if (step < n - 1) return go(step + 1, false)
        setPlaying(false)
        onEnd?.()
      },
      step >= n - 1 && !onEnd ? 0 : dwell ? dwell / speed : dwellMs(sentence, speed),
    )
    return () => window.clearTimeout(id)
  }, [live, settled, step, n, go, speed, sentence, dwell, onEnd])

  const play = () => {
    setPlayed(true)
    setTouched(true)
    if (playing) return setPlaying(false)
    if (step >= n - 1) go(0, false)
    setByHand(false)
    setPlaying(true)
  }

  const fullScreen = () => {
    const el = ref.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen?.()
  }

  const copyLink = () => {
    if (!number) return
    const u = new URL(location.href)
    u.searchParams.set('fig', number)
    u.searchParams.set('step', String(step + 1))
    void navigator.clipboard?.writeText(u.toString())
  }

  // Keys when the figure has focus (03 §0.5).
  const onKey = (e: React.KeyboardEvent) => {
    const t = e.target as HTMLElement
    if (t.closest('input, select, textarea, [role="slider"], [role="menu"]')) return
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key
    if (k === 'ArrowRight' || k === '.') go(step + 1)
    else if (k === 'ArrowLeft' || k === ',') go(step - 1)
    else if (k === ' ') play()
    else if (k === 'Home') go(0)
    else if (k === 'End') go(n - 1)
    else if (k === 'PageUp') go(step + 5)
    else if (k === 'PageDown') go(step - 5)
    else if (/^[0-9]$/.test(k)) go(Math.round((Number(k) / 10) * (n - 1)))
    else if (k === 'f' || k === 'F') fullScreen()
    else if (k === 'Escape') {
      setPlaying(false)
      setTouched(true)
      ref.current?.blur()
    } else return
    e.preventDefault()
  }

  // Swipe to step on touch screens, only after a clear sideways move (Red Blob Games, "Draggable").
  const swipe = useRef<{ x: number; y: number; id: number; on: boolean } | null>(null)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch') return
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const s = swipe.current
    if (!s || s.id !== e.pointerId) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (!s.on && Math.abs(dy) > Math.abs(dx)) {
      swipe.current = null // a vertical scroll: let the page have it
      return
    }
    if (!s.on && Math.abs(dx) > 10) {
      s.on = true
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s?.on) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 40) go(step + (dx < 0 ? 1 : -1))
  }

  const keys = useMemo(() => keySteps ?? lesson.frames.flatMap((f, i) => (f.note.id?.startsWith('phase:') ? [i] : [])), [keySteps, lesson])
  const named = namedWords(lesson, step)
  const accentTaken = named.length > 0
  const prev = step > 0 ? lesson.frames[step - 1] : undefined
  // The step with the longest row of variables: it holds the height, so the row never pushes the drawing down.
  const mostVars = useMemo(() => {
    const size = (v: Record<string, string | number>) => Object.entries(v).reduce((a, [k, x]) => a + k.length + String(x).length + 3, 0)
    return lesson.frames.reduce((a, f) => (size(f.vars) > size(a) ? f.vars : a), lesson.frames[0]?.vars ?? {})
  }, [lesson])
  const hasVars = Object.keys(mostVars).length > 0
  const valueText = `Step ${step + 1} of ${n}: ${note.title}`
  const title = caption ?? lesson.title
  // The step sentence keeps room for the longest one, so a figure playing by itself never moves the page under it.
  const room = useMemo(() => {
    const all = lesson.frames.map((f, i) => [`Step ${i + 1} ·`, f.note.title, f.note.text, f.note.result].filter(Boolean).join(' '))
    return all.reduce((a, b) => (b.length > a.length ? b : a), '')
  }, [lesson])

  return (
    <figure
      ref={ref}
      className="nm fig"
      data-width={width}
      data-code={lesson.code ? '' : undefined}
      tabIndex={0}
      aria-keyshortcuts="ArrowLeft ArrowRight Space Home End PageUp PageDown F"
      aria-label={typeof title === 'string' ? `${number ? `Figure ${number}. ` : ''}${title}` : undefined}
      onKeyDown={onKey}
    >
      {inputs}
      <div className="fig-body">
        <div ref={drawing} className="fig-draw" hidden={hidden} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => (swipe.current = null)}>
          {hasVars && (
            <Room fill most={<VarsStrip vars={mostVars} />}>
              <VarsStrip vars={frame.vars} before={byHand || playing ? prev?.vars : undefined} />
            </Room>
          )}
          {draw ? (
            draw({ step, speed, paused: pausedAll || !onScreen, label: sentence || valueText, onSettled: settle, go })
          ) : (
            <MotionStage frames={lesson.frames} index={step} speed={speed} label={sentence || valueText} paused={pausedAll} onSettled={settle} />
          )}
        </div>
        {lesson.code && !hidden && (
          <CodePanel lang={lesson.code.lang} lines={lesson.code.lines} line={note.line} ran={prev?.note.line} numbers={/\bline \d/i.test(sentence)} accentTaken={accentTaken} />
        )}
      </div>
      <figcaption className="fig-caption">
        <p className="fig-title">
          {number && <span className="fig-num">Fig. {number}</span>}
          <span className="fig-cap-text">{title}</span>
          {lesson.legend && <span className="fig-legend"> {lesson.legend}</span>}
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger className="fig-btn fig-more" aria-label="Figure options">
            <Icon icon={Ellipsis} size={20} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setHidden((h) => !h)}>{hidden ? 'Show figure' : 'Hide figure'}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFiguresPaused(!pausedAll)}>{pausedAll ? 'Play figures again' : 'Pause all figures'}</DropdownMenuItem>
            {number && <DropdownMenuItem onClick={copyLink}>Copy link to this step</DropdownMenuItem>}
            <DropdownMenuItem onClick={fullScreen}>Full screen</DropdownMenuItem>
            <DropdownMenuSeparator />
            {[...SPEEDS, ...MORE_SPEEDS]
              .sort((a, b) => a - b)
              .map((s) => (
                <DropdownMenuItem key={s} onClick={() => setFigureSpeed(s)} aria-checked={speed === s} role="menuitemradio">
                  Speed {s}×
                </DropdownMenuItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </figcaption>
      <div className="fig-controls">
        <button type="button" className="fig-btn" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step">
          <Icon icon={ChevronLeft} size={20} />
        </button>
        <button type="button" className="fig-btn" data-first={!played || undefined} onClick={play} aria-label={playing ? 'Pause' : step >= n - 1 ? 'Play again' : 'Play'}>
          <Icon icon={playing ? Pause : Play} size={20} />
        </button>
        <button type="button" className="fig-btn" onClick={() => go(step + 1)} disabled={step >= n - 1} aria-label="Next step">
          <Icon icon={ChevronRight} size={20} />
        </button>
        <button type="button" className="fig-btn fig-last" onClick={() => go(n - 1)} disabled={step >= n - 1} aria-label="Last step">
          <Icon icon={SkipForward} size={20} />
        </button>
        <Scrubber step={step} count={n} onStep={(s) => go(s)} keySteps={keys} valueText={valueText} />
        <span className="fig-count" aria-hidden="true">
          {step + 1} / {n}
        </span>
        <div className="fig-speed" role="radiogroup" aria-label="Speed">
          {SPEEDS.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={speed === s} className="fig-speed-item" onClick={() => setFigureSpeed(s)}>
              {s}×
            </button>
          ))}
        </div>
        {extraActions}
      </div>
      <p className="fig-step" data-room={room} aria-live={byHand ? 'polite' : 'off'}>
        <span>
        <span className="fig-step-n">Step {step + 1} ·</span> <Sentence text={note.text && !/[.!?:…]$/.test(note.title) ? `${note.title}.` : note.title} named={named} />
        {note.text && (
          <>
            {' '}
            <span className="fig-step-more">
              <Sentence text={note.text} named={named} />
            </span>
          </>
        )}
        {note.result && <span className="fig-step-result"> {note.result}</span>}
        </span>
      </p>
    </figure>
  )
}
