import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { SPEEDS, nudgeVizSpeed, useVizSpeed } from '@/viz/speed'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, ChevronLeft, ChevronRight, History, Maximize2, Minimize2, Pause, Play, RotateCcw, SkipBack, SkipForward, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import './player-ink.css'
import type { PlLang } from '../content/languages/langs'
import { tokenize } from './code'
import type { Frame, Lang, Role, Structure } from './types'
import { CallsView, OutputView, VarsView } from './views/Side'
import { ROLE_LABEL, rolesIn } from './views/stage'
import { MotionStage } from '@/motion/MotionStage'
import { useInView } from '@/motion/inView'
import { ROLE_TONE, onStageOf, traceFrames } from '@/motion/adapt/trace'
import { registerScene, touchScene } from '@/voice/scene/active'
import type { WhatIf } from '@/voice/scene/parse'
import { normalize, sameWord } from '@/voice/actions/match'
import { EVENTS } from '@/voice/scene/parse'
import { ALIASES } from '@/voice/scene/resolve'
import { Inline } from '../md'

/*
 * The trace player. The DSA chapters (VizPlayer: an
 * algorithm run on the learner's input) and the Solve page's dry run (the
 * student's own program run on a sample) both hand it recorded frames, so
 * every animation looks and behaves the same: the stage, the narrated step,
 * the legend, the code with its current line, the variables / call stack /
 * output beside it, play / pause / step / scrub / speed, the step log, marks
 * on the timeline, keyboard keys and full screen.
 *
 * Under Nexora Ink the same player takes the figure grammar (03-learn §G2):
 * the drawing on the page with no card, a hairline, the title as a caption,
 * quiet controls and the step sentence (vzi-* classes, player-ink.css). The
 * old look keeps its classes.
 */


/**
 * The step's line worked out (the expression lens, after Thonny): the code,
 * the same with values filled in, then the result. A condition's result is
 * coloured by what it decides.
 */
function LensRow({ lens }: { lens: NonNullable<Frame['lens']> }) {
  const last = lens.parts[lens.parts.length - 1]
  const verdict = lens.kind === 'cond' ? (/^(true|True)$/.test(last) ? 'yes' : /^(false|False)$/.test(last) ? 'no' : null) : null
  return (
    <div className="viz-lens" role="group" aria-label={`Worked out: ${lens.parts.join(', then ')}`}>
      <span className="viz-lens-kind">{lens.kind === 'cond' ? 'Test' : lens.kind === 'return' ? 'Returns' : 'Works out'}</span>
      {lens.parts.map((p, i) => (
        <span key={i} className="contents">
          {i > 0 && (
            <span className="viz-lens-arrow" aria-hidden="true">
              →
            </span>
          )}
          <code className="viz-lens-part" data-last={i === lens.parts.length - 1 || undefined} data-verdict={i === lens.parts.length - 1 && verdict ? verdict : undefined}>
            {p}
          </code>
        </span>
      ))}
    </div>
  )
}

/** A panel beside the code: variables, output or the call stack (the stage is drawn by Nexora Motion). */
export function SideView({ s }: { s: Structure }) {
  if (s.kind === 'vars') return <VarsView s={s} />
  if (s.kind === 'output') return <OutputView s={s} />
  if (s.kind === 'calls') return <CallsView s={s} />
  return null
}

/**
 * Code with its current lines lit. `hot` holds 0-based line indexes; the
 * first one is followed by a sliding bar and kept in view (the panel
 * scrolls, never the page).
 */
export function CodeLines({ lines, hot, off, lang, layoutKey, label = 'Code', room, plain }: { lines: string[]; hot: Set<number>; /** Lines this step skips. */ off?: Set<number>; lang: Lang | PlLang; layoutKey: string; label?: string; /** Keep room for this many lines. */ room?: number; /** Steps in everyday words: they wrap, in the interface face, with nothing coloured. */ plain?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const first = Math.min(...[...hot])
  useEffect(() => {
    const el = box.current
    if (!el || !Number.isFinite(first)) return
    const row = el.querySelector<HTMLElement>(`[data-line="${first}"]`)
    if (!row) return
    el.scrollTo({ top: Math.max(0, row.offsetTop - el.clientHeight / 3), behavior: 'smooth' })
  }, [first, lang])
  return (
    <div ref={box} tabIndex={0} role="group" aria-label={label} data-plain={plain || undefined} className={cn('viz-code relative max-h-[360px] overflow-auto rounded-xl py-2 leading-[1.75]', plain ? 'text-sm' : 'font-mono text-[12.5px]')} style={room ? { minHeight: `min(360px, calc(${room} * 1lh + 1rem))` } : undefined}>
      {lines.map((line, i) => (
        <div key={i} data-line={i} className={cn('viz-code-line relative flex pr-3', hot.has(i) && 'viz-code-hot', hot.size > 0 && !hot.has(i) && 'viz-code-cold', off?.has(i) && 'viz-code-off')}>
          {off?.has(i) && <span className="sr-only">Skipped: </span>}
          {hot.has(i) &&
            (i === first ? (
              <motion.span layoutId={`hl-${layoutKey}`} className="viz-code-bar absolute inset-y-0 left-0 w-full" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
            ) : (
              <span className="viz-code-bar absolute inset-y-0 left-0 w-full" />
            ))}
          <span className="viz-code-no relative w-9 shrink-0 pr-3 text-right select-none">{hot.has(i) ? '▸' : i + 1}</span>
          {plain ? (
            <span className="relative min-w-0 flex-1 font-sans" style={{ paddingInlineStart: `${line.search(/\S|$/) / 4}em` }}>{line.trim()}</span>
          ) : (
            <span className="relative whitespace-pre">
              {tokenize(line, lang).map((t, k) => (
                <span key={k} className={t.k ? `tok-${t.k}` : undefined}>
                  {t.t}
                </span>
              ))}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

/** The steps so far as a readable log; click one to jump there. */
function TraceLog({ frames, idx, onPick }: { frames: Frame[]; idx: number; onPick: (i: number) => void }) {
  const box = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(`[data-i="${idx}"]`)
    if (el && box.current) box.current.scrollTo({ top: el.offsetTop - box.current.clientHeight + el.clientHeight + 8, behavior: 'smooth' })
  }, [idx])
  return (
    <ol ref={box} className="viz-log max-h-[220px] space-y-0.5 overflow-auto rounded-xl p-1.5">
      {frames.slice(0, idx + 1).map((f, i) => (
        <li key={i} data-i={i}>
          <button
            type="button"
            onClick={() => onPick(i)}
            aria-current={i === idx ? 'step' : undefined}
            className="vzi-log-item"
          >
            <span className="vzi-log-no">{i + 1}</span>
            <span>{f.note}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

function Ctl({ label, onClick, icon, disabled }: { label: string; onClick: () => void; icon: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} disabled={disabled} className="viz-icon-btn !size-8 disabled:opacity-35">
      {icon}
    </button>
  )
}

/** A moment worth finding again on the timeline. */
export interface TimelineMark {
  at: number
  kind: 'call' | 'ret' | 'error' | 'output' | 'event'
  label: string
}

export interface FramePlayerProps {
  /** Stable id (layout animations). */
  id: string
  title: string
  blurb?: ReactNode
  frames: Frame[]
  /** A plain sentence, or a full error view (the dry run's compiler message). */
  error?: React.ReactNode
  /** Shown under the title: an input form, a sample picker… */
  header?: ReactNode
  /** The code panel for the current frame. */
  code: (frame: Frame | undefined) => ReactNode
  /** Above the code panel (language tabs). */
  codeTabs?: ReactNode
  /** Words for the roles, where the generic ones would mislead. */
  legend?: Partial<Record<Role, string>>
  /** Changing it starts again from the first step. */
  resetKey?: unknown
  /** Scroll-sync: a position 0–1 through the steps, set by the text beside the figure (null: off). */
  syncTo?: number | null
  /** Play by itself once in view (the chapters); off for the dry run. */
  autoplay?: boolean
  marks?: TimelineMark[]
  /** Under the stage: a banner such as "showing the first 3000 steps". */
  footnote?: ReactNode
  /** Full-width panel under the controls (Mirror Run). */
  /** An element, never a bare number: a condition such as `list.length && …` would print its 0 or its count. */
  after?: ReactElement
  /** No head: the figure's own caption names it (the languages course, where the animation is the first thing on the page). */
  compact?: boolean
  className?: string
  /** Scene Voice "what if…": re-run on a changed input (VizPlayer supplies it). */
  onWhatIf?: (input: WhatIf) => { say: string } | { error: string }
  /** The question the animation stops for was answered. */
  onAnswer?: (right: boolean) => void
  /**
   * Pause and predict: on each of these frames the player stops and shows the
   * question under the stage; playing goes on once `resume` is called (a right
   * answer, or Skip). Stepping by hand is never blocked.
   */
  stops?: { frame: number; render: (resume: () => void) => ReactNode }[]
}

const GUESS_STOP = new Set(['the', 'a', 'an', 'is', 'it', 'will', 'to', 'of', 'and', 'then', 'so', 'now', 'next', 'hoga', 'hogi', 'ho', 'ga', 'ki', 'ka', 'ke', 'se', 'aur', 'phir', 'woh', 'yeh', 'i', 'think', 'we', 'karenge', 'karega', 'karegi', 'jayega', 'jayegi', 'wala', 'wali', 'with', 'at', 'in', 'on'])

/**
 * How close a spoken guess is to what the next step actually does (0–1):
 * the share of the student's meaningful words found in the step, counting
 * the step's event words ("cmp" → compare, check…) and name aliases (mid ↔ middle).
 */
function guessScore(guess: string, frame: Frame): number {
  const said = [...new Set(normalize(guess).split(' ').filter((w) => w && !GUESS_STOP.has(w)))]
  if (!said.length) return 0
  const truth = new Set(normalize(`${frame.step} ${frame.note}`).split(' ').filter((w) => w && !GUESS_STOP.has(w)))
  for (const words of Object.values(EVENTS)) if (words.some((w) => truth.has(w) || frame.step.toLowerCase() === w)) words.forEach((w) => truth.add(w))
  for (const w of [...truth]) for (const alt of ALIASES[w] ?? []) truth.add(alt)
  let hit = 0
  for (const w of said) if (truth.has(w) || [...truth].some((t) => sameWord(t, w))) hit++
  return hit / said.length
}

export function FramePlayer({ id, title, blurb, frames, error, header, code, codeTabs, legend, resetKey, syncTo, autoplay = true, marks, footnote, after, compact, className, onWhatIf, onAnswer, stops }: FramePlayerProps) {
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  // One speed shared with every lesson animation (viz/speed.ts).
  const [speed, setSpeed] = useVizSpeed()
  const [focus, setFocus] = useState(false)
  const [log, setLog] = useState(false)
  // The stage plays each change in beats; autoplay waits until it settles.
  const [settledAt, setSettledAt] = useState(-1)
  const motionFrames = useMemo(() => traceFrames(frames), [frames])
  // Scene Voice: predict mode stops before each step and asks for a guess.
  const [predict, setPredict] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [voiceHit, setVoiceHit] = useState(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  // Figures play by themselves whenever they come on screen (motion/inView.ts),
  // from the start again if they had finished, and hold still while focused by
  // keyboard, scrolled away, under reduced motion, or once the reader takes the
  // controls. Hovering never holds one: the pointer usually rests on the figure
  // as the page scrolls.
  const still = useReducedMotion()
  const [hold, setHold] = useState(false)
  // A question recorded in the trace (Tracer.ask): the player stops once before that step.
  const [asking, setAsking] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)
  const [asked, setAsked] = useState(false)
  const [touched, setTouched] = useState(!autoplay)

  // A new input or a new run starts from the first step (adjusted during
  // render, not in an effect).
  // Pause and predict: the questions already answered or skipped (by frame).
  const [cleared, setCleared] = useState<ReadonlySet<number>>(() => new Set())
  const [seenKey, setSeenKey] = useState(resetKey)
  if (resetKey !== seenKey) {
    setSeenKey(resetKey)
    setCleared(new Set())
    setIdx(0)
    setPlaying(false)
    setTouched(true)
    setAsking(false)
    setAsked(false)
    setPicked(null)
  }

  const last = frames.length - 1
  const at = Math.max(0, Math.min(idx, last))
  const frame = frames[at]
  // The question on this frame, until it is answered or skipped.
  const pending = stops?.find((a) => a.frame === at && !cleared.has(a.frame))
  const resume = (f: number) => () => {
    setCleared((c) => new Set(c).add(f))
    setTouched(true)
    setPlaying(true)
  }
  const { seen: inView, on: onScreen } = useInView(stageRef)
  const running = playing && onScreen && at < last && !asking && !(hold && !touched) && !pending
  const askAt = useMemo(() => frames.findIndex((f) => f.ask), [frames])
  const ask = askAt > 0 ? frames[askAt].ask! : null
  const due = !!ask && !asked && at + 1 === askAt
  // The verdict stays on screen with the step it is about.
  const verdict = ask && picked !== null && at === askAt ? (picked === ask.answer ? 'right' : 'wrong') : null

  useEffect(() => {
    if (still || touched) return
    if (inView) setIdx((i) => (i >= last ? 0 : i))
    setPlaying(inView)
  }, [inView, still, touched, last])

  // Scroll-sync: the paragraph in the middle of the screen picks the step.
  const [seen, setSeen] = useState<number | null | undefined>(syncTo)
  if (syncTo !== seen) {
    setSeen(syncTo)
    if (syncTo != null && last >= 0) {
      setPlaying(false)
      setIdx(Math.round(Math.max(0, Math.min(1, syncTo)) * last))
    }
  }

  useEffect(() => {
    if (!running || waiting || settledAt !== at) return
    const t = window.setTimeout(() => {
      if (due) setAsking(true)
      else if (predict) {
        setPlaying(false)
        setWaiting(true)
      } else setIdx((i) => Math.min(i + 1, last))
    }, (verdict ? 3200 : 700) / speed)
    return () => window.clearTimeout(t)
  }, [running, at, last, speed, predict, waiting, settledAt, due, verdict])

  useEffect(() => {
    if (!focus) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFocus(false)
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [focus])


  const go = (i: number) => {
    setTouched(true)
    setWaiting(false)
    setAsking(false)
    setIdx(Math.max(0, Math.min(last, i)))
    setPlaying(false)
  }
  /** One step on: a question that is due comes first; asked again, it shows what happens without an answer. */
  const forward = () => {
    if (due && !asking) {
      setTouched(true)
      setPlaying(false)
      setAsking(true)
    } else {
      if (asking) setAsked(true)
      go(at + 1)
    }
  }
  const answer = (i: number) => {
    setPicked(i)
    if (ask) onAnswer?.(i === ask.answer)
    setAsked(true)
    setAsking(false)
    setTouched(true)
    setIdx(askAt)
    // The options leave the page; the keyboard stays with the animation.
    rootRef.current?.focus({ preventScroll: true })
  }
  const reveal = () => {
    setWaiting(false)
    setIdx((i) => Math.min(i + 1, last))
  }

  // Scene Voice: the mic can drive this player (voice/scene/active.ts).
  const live = useRef({ frames, at, last, waiting, onWhatIf, title, asking, ask, answer })
  useLayoutEffect(() => {
    live.current = { frames, at, last, waiting, onWhatIf, title, asking, ask, answer }
  })
  useEffect(() => {
    const flash = () => setVoiceHit((n) => n + 1)
    return registerScene({
      id,
      title,
      el: () => rootRef.current,
      frames: () => live.current.frames,
      at: () => live.current.at,
      go: (i) => {
        flash()
        go(i)
      },
      play: () => {
        flash()
        setTouched(true)
        setHold(false)
        if (live.current.at >= live.current.last) setIdx(0)
        setPlaying(true)
      },
      pause: () => {
        flash()
        setTouched(true)
        setPlaying(false)
      },
      replay: () => {
        flash()
        setTouched(true)
        setHold(false)
        setWaiting(false)
        setIdx(0)
        setPlaying(true)
      },
      speed: (to) => {
        flash()
        nudgeVizSpeed(to)
      },
      whatIf: (input) => {
        const fn = live.current.onWhatIf
        if (!fn) return { error: 'This animation doesn’t take an input to change.' }
        flash()
        return fn(input)
      },
      predict: (on) => {
        flash()
        setPredict(on)
        setWaiting(false)
      },
      awaitingGuess: () => live.current.waiting || live.current.asking,
      guess: (text) => {
        const { frames: fs, at: i } = live.current
        if (live.current.asking && live.current.ask) {
          const { options, answer: right } = live.current.ask
          const said = ` ${normalize(text)} `
          const pick = options.findIndex((o) => said.includes(` ${normalize(o)} `))
          if (pick < 0) return `Say one of these: ${options.join(', ')}.`
          live.current.answer(pick)
          return `${pick === right ? 'Yes!' : `Not quite: ${options[right]}.`} ${fs[i + 1]?.note ?? ''}`
        }
        const next = fs[i + 1]
        if (!next) return 'That was the last step.'
        const good = guessScore(text, next) >= 0.34
        setWaiting(false)
        setIdx(i + 1)
        return good ? `Yes! ${next.note}` : `Not quite — here’s what happens: ${next.note}`
      },
    })
    // go/setters are stable for this player's life; handle reads live state via the ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  const toggle = () => {
    setTouched(true)
    setHold(false)
    if (asking) {
      setAsking(false)
      setAsked(true)
      setIdx(askAt)
      setPlaying(true)
      return
    }
    if (at >= last) {
      setIdx(0)
      setPlaying(true)
    } else setPlaying(!(playing && at < last))
  }
  // Jump to the next / previous mark (calls, errors, output).
  const nextMark = (dir: 1 | -1) => {
    const list = (marks ?? []).map((m) => m.at).sort((a, b) => a - b)
    const target = dir > 0 ? list.find((m) => m > at) : [...list].reverse().find((m) => m < at)
    if (target !== undefined) go(target)
  }

  const onKey = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName
    // Space on a button presses that button.
    if (e.key === ' ' && tag === 'BUTTON') return
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault()
      toggle()
    } else if (e.key === 'ArrowRight' || e.key === 'l') {
      e.preventDefault()
      forward()
    } else if (e.key === 'ArrowLeft' || e.key === 'j') {
      e.preventDefault()
      go(at - 1)
    } else if (e.key === ']') nextMark(1)
    else if (e.key === '[') nextMark(-1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(last)
    else if (e.key === 'f') setFocus((f) => !f)
  }

  const onStage = frame?.structures.filter(onStageOf) ?? []
  const side = frame?.structures.filter((s) => !onStageOf(s) && !(s.kind === 'vars' && s.onStage)) ?? []
  // Call stack first, then variables, then output.
  side.sort((a, b) => ['calls', 'vars', 'output'].indexOf(a.kind) - ['calls', 'vars', 'output'].indexOf(b.kind))
  const roles = frame ? rolesIn(frame.structures) : []
  const pct = last > 0 ? (at / last) * 100 : 0

  const controls = (
    <div className="viz-controls relative border-t border-border px-3 py-2.5 sm:px-4">
      <div className="viz-progress absolute inset-x-0 top-0 h-[2px]">
        <motion.div className="h-full bg-accent-brand" initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 300, damping: 34 }} />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex items-center gap-0.5">
          <Ctl label="Restart (Home)" onClick={() => go(0)} icon={<SkipBack />} />
          <Ctl label="Previous step (←)" onClick={() => go(at - 1)} icon={<ChevronLeft />} disabled={at <= 0} />
          <button type="button" onClick={toggle} className="viz-play mx-1 flex size-10 cursor-pointer items-center justify-center rounded-full" aria-label={running ? 'Pause' : 'Play'} title={running ? 'Pause (Space)' : 'Play (Space)'}>
            {running ? <Pause className="size-4" /> : at >= last && last > 0 ? <RotateCcw className="size-4" /> : <Play className="size-4 translate-x-px" />}
          </button>
          <Ctl label="Next step (→)" onClick={forward} icon={<ChevronRight />} disabled={at >= last} />
          {!compact && <Ctl label="Last step (End)" onClick={() => go(last)} icon={<SkipForward />} />}
          {compact && <Ctl label={focus ? 'Exit full screen (Esc)' : 'Full screen (F)'} onClick={() => setFocus((f) => !f)} icon={focus ? <Minimize2 /> : <Maximize2 />} />}
        </div>
        <div className={cn('relative flex-1', compact ? 'vzi-scrub-box min-w-[64px]' : 'min-w-[120px]')}>
          {marks && last > 0 && (
            <div className="viz-marks pointer-events-none absolute inset-x-0 -top-1.5 h-1.5" aria-hidden="true">
              {marks.slice(0, 200).map((m, i) => (
                <span key={i} className={cn('viz-mark absolute top-0 h-1.5 w-[2px] rounded-full', `viz-mark-${m.kind}`)} style={{ left: `${(m.at / last) * 100}%` }} title={m.label} />
              ))}
            </div>
          )}
          <input type="range" min={0} max={Math.max(0, last)} value={at} onChange={(e) => go(Number(e.target.value))} className="viz-scrub w-full" aria-label="Step" style={{ ['--pct' as string]: `${pct}%` }} />
        </div>
        <span className="viz-count vzi-count">
          {compact ? <><span className="sr-only">Step </span><span className="vzi-at" style={{ minInlineSize: `${String(frames.length).length}ch` }}>{frames.length ? at + 1 : 0}</span><span aria-hidden="true"> / </span><span className="sr-only"> of </span>{frames.length}</> : <>Step {frames.length ? at + 1 : 0} of {frames.length}</>}
        </span>
        {compact ? (
          <button type="button" className="vzi-speed" onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])} aria-label={`Speed ${speed}×. Change it`} title="Speed">
            {speed}×
          </button>
        ) : (
          <div className="viz-tabs flex items-center gap-0.5 rounded-lg p-0.5" role="group" aria-label="Speed">
            {SPEEDS.map((s) => (
              <button key={s} type="button" onClick={() => setSpeed(s)} aria-pressed={speed === s} className="vzi-speed">
                {s}×
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  const body = (
    <div
      ref={rootRef}
      tabIndex={0}
      onKeyDown={onKey}
      onPointerDown={() => touchScene(id)}
      onFocusCapture={() => touchScene(id)}
      onFocus={(e) => e.currentTarget.matches(':focus-visible, :has(:focus-visible)') && setHold(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setHold(false)}
      className={cn('viz-player vzi outline-none', focus && 'viz-focus', className)}
      data-compact={compact || undefined}
      data-voice-hit={voiceHit % 2 ? 'a' : voiceHit ? 'b' : undefined}
      aria-label={`Animation: ${title}`}
    >
      {!compact && <div className="viz-head border-b border-border px-4 pt-3 pb-3">
        <div className="flex items-start gap-3">
          {/* No icon tile and no eyebrow: the title reads as the figure's caption. */}
          <div className="min-w-0 flex-1">
            <p className="vzi-title">{title}</p>
            {blurb && <div className="viz-blurb vzi-blurb">{blurb}</div>}
          </div>
          <button type="button" onClick={() => setFocus((f) => !f)} className="viz-icon-btn" aria-label={focus ? 'Exit full screen' : 'Full screen'} title={focus ? 'Exit full screen (Esc)' : 'Full screen (F)'}>
            {focus ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        {header}
      </div>}

      <div className={cn('grid gap-0', focus ? 'xl:grid-cols-[minmax(0,1.55fr)_minmax(360px,1fr)]' : 'lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]')}>
        <div className="flex min-w-0 flex-col border-border lg:border-r">
          {/* Wide animations scale to fit, so the stage is a named group the keyboard can reach (a group, not a landmark: a lesson may show the same animation twice). */}
          <div ref={stageRef} tabIndex={0} role="group" aria-label={`Animation: ${title}`} className={cn('viz-stage flex flex-1 flex-col justify-center px-3 py-5 sm:px-4 sm:py-7', focus ? 'min-h-[48vh]' : compact ? 'vzi-fit' : 'min-h-[190px] sm:min-h-[250px]')}>
            {error ? (
              typeof error === 'string' ? <p className="text-center text-[13px] text-state-error">{error}</p> : error
            ) : onStage.length ? (
              <MotionStage frames={motionFrames} index={at} speed={speed} label={`${title}. Step ${at + 1} of ${frames.length}: ${frame?.note ?? ''}`} onSettled={(i) => setSettledAt(i)} tight={compact} />
            ) : frame ? (
              <p className="vzi-quiet">Nothing made yet on this step.</p>
            ) : null}
          </div>
          {frame && (
            <div className="viz-note border-t border-border px-4 py-3" data-asks={ask ? '' : undefined}>
              <div className="vzi-say" inert={asking || undefined} data-off={asking || undefined}>
                {verdict && ask && (
                  <p className="vzi-verdict" data-tone={verdict} role="status">
                    {verdict === 'right' ? <Check /> : <X />}
                    <span>
                      {verdict === 'right' ? 'Yes.' : <>Not quite. It is: <Inline text={ask.options[ask.answer]} />.</>} {ask.why && <span className="vzi-why"><Inline text={ask.why} /></span>}
                    </span>
                  </p>
                )}
                {frame.lens && <LensRow lens={frame.lens} key={`lens-${at}`} />}
                <div className="flex gap-3">
                  <span className="viz-step-chip mt-0.5 shrink-0 font-mono">{at + 1}</span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p key={at} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }} className="vzi-note-text">
                      {frame.note}
                    </motion.p>
                  </AnimatePresence>
                </div>
                {roles.length > 0 && !verdict && (
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 pl-10">
                    {roles.map((r) => (
                      <span key={r} className="vzi-legend">
                        <span className="nm-swatch" data-tone={r === 'window' ? 'visited' : ROLE_TONE[r]} /> {legend?.[r] ?? ROLE_LABEL[r]}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {/* The question lies in the step's own space, which is always tall enough for it, so nothing moves when it is asked. */}
              {ask && (
                <div className="vzi-ask" inert={!asking || undefined} data-off={!asking || undefined}>
                  <p className="vzi-ask-q" id={`${id}-ask`} aria-live="polite">
                    <Inline text={ask.q} />
                  </p>
                  <div className="vzi-ask-options" role="group" aria-labelledby={`${id}-ask`}>
                    {ask.options.map((o, i) => (
                      <button key={o} type="button" className="vzi-btn" onClick={() => answer(i)}>
                        <Inline text={o} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {pending && frame && (
            <div className="viz-ask border-t border-border px-4 py-3" role="group" aria-label="Predict the next step">
              <p className="vzi-predict-q">Paused. Predict before you go on.</p>
              {pending.render(resume(pending.frame))}
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="vzi-btn vzi-btn-quiet" onClick={resume(pending.frame)}>
                  Skip and keep playing
                </button>
              </div>
            </div>
          )}
          {waiting && frame && at < last && (
            <div className="viz-predict border-t border-border px-4 py-3" role="status">
              <p className="vzi-predict-q">What happens next? Say your guess — or tap to see.</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="vzi-btn" onClick={reveal}>Show next step</button>
                <button type="button" className="vzi-btn vzi-btn-quiet" onClick={() => { setPredict(false); reveal() }}>Stop asking</button>
              </div>
            </div>
          )}
          {footnote && <div className="viz-footnote vzi-foot">{footnote}</div>}
          {/* In a lesson the buttons sit under the sentence, beside the code, so picture, sentence and buttons share one screen. */}
          {compact && controls}
        </div>

        <div className="viz-side flex min-w-0 flex-col gap-3 p-3">
          <div className={cn('flex items-center gap-2', compact && 'hidden')}>
            <div className="min-w-0 flex-1">{codeTabs}</div>
            <button type="button" onClick={() => setLog((v) => !v)} className={cn('viz-icon-btn', log && 'viz-icon-btn-on')} aria-pressed={log} aria-label="Step log" title="Step log">
              <History />
            </button>
          </div>
          {code(frame)}
          {side.map((s) => (
            <SideView key={s.id} s={s} />
          ))}
          {log && frames.length > 0 && (
            <div>
              <p className="viz-label !text-left">Step log</p>
              <TraceLog frames={frames} idx={at} onPick={go} />
            </div>
          )}
        </div>
      </div>

      {!compact && controls}
      {after && <div className="viz-after border-t border-border px-3 py-3 sm:px-4">{after}</div>}
    </div>
  )

  if (!focus) return body
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${title}, full screen`} className="viz-overlay fixed inset-0 z-[80] overflow-y-auto p-2 sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && setFocus(false)}>
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-[1500px]" data-player={id}>
        {body}
      </motion.div>
    </div>,
    document.body,
  )
}
