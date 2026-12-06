/*
  Nexora Viz player: steps a scene frame by frame.

    animate  play / pause, step back / forward, scrub, keyboard
             (← → step, Space play/pause, Home / End), captions announced
    static   the last frame with every caption listed — used for
             mode="static", prefers-reduced-motion, and printing

  The text alternative (every caption, in order) is always available.
*/
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Icon } from '@/components/icon/Icon'
import { cn } from '@/lib/utils'
import type { VizSpec } from './schema'
import { buildFrames } from './frames'
import { TWEEN_MS, interpolateFrames } from './tween'
import { useVizLayout } from './useVizLayout'
import { VizScene } from './VizScene'
import { useSketcher } from './sketch'
import { useLectureCue } from './lectureBus'
import { SPEEDS, speedLabel, useVizSpeed } from './speed'
import './viz.css'

const STEP_MS = 2400

/** Captions read as prose: a spaced " -> " becomes a real arrow ("node->next" stays code). */
const prose = (t: string) => t.replace(/ -> /g, ' → ').replace(/ <- /g, ' ← ')

function useMedia(query: string) {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setOn(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [query])
  return on
}

export interface VizPlayerProps {
  spec: VizSpec
  mode?: 'animate' | 'static'
  /** Optional caption from the lesson (shown under the figure). */
  caption?: string
  cleanLines: boolean
  onCleanLines: (on: boolean) => void
}

export function VizPlayer({ spec, mode = 'animate', caption, cleanLines, onCleanLines }: VizPlayerProps) {
  const figRef = useRef<HTMLElement>(null)
  const layout = useVizLayout(spec, figRef)
  const frames = useMemo(() => buildFrames(spec, layout), [spec, layout])
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const printing = useMedia('print')
  const isStatic = mode === 'static' || reduced || printing
  const last = frames.length - 1
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  // The shared lesson-animation speed (viz/speed.ts): steps and their glide scale with it.
  const [speed, setSpeed] = useVizSpeed()
  // Plays by itself whenever it comes into view (from the start again if it had
  // finished) and pauses off-screen; holds while focused by keyboard. Hovering
  // never holds it: the pointer usually rests over the figure as the page scrolls.
  // Once the reader takes the controls, only the controls move it.
  const [hold, setHold] = useState(false)
  const [touched, setTouched] = useState(false)
  // Full screen: the browser's own where it exists, else a cover over the page
  // (iPhone Safari allows element full screen only for video).
  const [expanded, setExpanded] = useState(false)
  const [cover, setCover] = useState(false)
  useEffect(() => {
    const sync = () => setExpanded(document.fullscreenElement === figRef.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  useEffect(() => {
    if (!cover) return
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setCover(false)
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [cover])
  const toggleFull = useCallback(() => {
    const el = figRef.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else if (cover) setCover(false)
    else if (document.fullscreenEnabled && el.requestFullscreen) void el.requestFullscreen().catch(() => setCover(true))
    else setCover(true)
  }, [cover])
  const sketch = useSketcher(!cleanLines)
  const uid = useId()
  // A lecture playing on the page may hold this animation on a frame (lectureBus).
  const cue = useLectureCue()
  const [blockId, setBlockId] = useState<string | null>(null)
  useEffect(() => setBlockId(figRef.current?.closest('[data-block-id]')?.getAttribute('data-block-id') ?? null), [])
  const cued = cue && blockId && cue.blockId === blockId ? cue : null
  const cuedStep = cued ? Math.max(0, Math.min(cued.step, last)) : null
  useEffect(() => {
    if (cuedStep === null) return
    // The lecture has the controls now; afterwards the reader carries on from here.
    setPlaying(false)
    setTouched(true)
    setI(cuedStep)
  }, [cuedStep])
  const frame = frames[cuedStep ?? (isStatic ? last : i)]!
  const motion = (frame.index > 0 ? spec.steps[frame.index - 1]?.motion : undefined) ?? spec.motion
  const tweenMs = Math.round(Math.min(1200, Math.max(160, (motion?.duration ?? TWEEN_MS) / speed)))
  const explanation = (frame.index > 0 ? spec.steps[frame.index - 1]?.explain : spec.explain) ?? spec.explain
  const motionStyle = {
    '--viz-motion-ms': `${tweenMs}ms`,
    '--viz-motion-ease': motion?.ease === 'smooth' ? 'cubic-bezier(0.65, 0, 0.35, 1)' : motion?.ease === 'snappy' ? 'cubic-bezier(0.16, 1, 0.3, 1)' : 'var(--ease-standard)',
  } as CSSProperties

  // The frame actually drawn. When the step changes (and motion is allowed),
  // it glides from the previous frame to the target over TWEEN_MS via rAF;
  // arrows re-snap on every tick, so edges follow their vertices. Static /
  // reduced-motion / print show the target frame directly.
  const [shown, setShown] = useState(frame)
  const shownRef = useRef(frame)
  const rafRef = useRef(0)
  useEffect(() => {
    cancelAnimationFrame(rafRef.current)
    const from = shownRef.current
    if (isStatic || from === frame) {
      // No motion (static / reduced motion / print) or nothing to animate:
      // land on the target frame on the next animation frame.
      rafRef.current = requestAnimationFrame(() => {
        shownRef.current = frame
        setShown(frame)
      })
      return () => cancelAnimationFrame(rafRef.current)
    }
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / tweenMs)
      const f = interpolateFrames(from, frame, t, motion)
      shownRef.current = f
      setShown(f)
      if (t < 1) rafRef.current = requestAnimationFrame(tick)
      else {
        shownRef.current = frame
        setShown(frame)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new speed applies from the next step
  }, [frame, isStatic])

  // Playing stops by itself on the last frame.
  const running = playing && i < last && !isStatic && !(hold && !touched)
  useEffect(() => {
    const el = figRef.current
    if (!el || isStatic || touched || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([e]) => {
        const inView = e.isIntersecting && e.intersectionRatio >= 0.35
        if (inView) setI((n) => (n >= last ? 0 : n))
        setPlaying(inView)
      },
      { threshold: [0, 0.35, 0.7] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [isStatic, touched, last])
  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => setI((n) => Math.min(last, n + 1)), STEP_MS / speed)
    return () => window.clearTimeout(t)
  }, [running, i, last, speed])

  const go = useCallback(
    (n: number) => {
      setTouched(true)
      setPlaying(false)
      setI(Math.max(0, Math.min(last, n)))
    },
    [last],
  )
  const toggle = () => {
    setTouched(true)
    setHold(false)
    if (i >= last) {
      setI(0)
      setPlaying(true)
    } else setPlaying(!(playing && i < last))
  }

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (isStatic) return
    const target = e.target as HTMLElement
    if (target.tagName === 'INPUT') return // the scrubber handles its own arrows
    if (e.key === 'ArrowRight') go(i + 1)
    else if (e.key === 'ArrowLeft') go(i - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(last)
    else if (e.key === ' ' && target.tagName !== 'BUTTON') toggle()
    else if (e.key === 'f' || e.key === 'F') toggleFull()
    else return
    e.preventDefault()
  }

  return (
    <figure
      ref={figRef}
      className={cn('nxv', isStatic && 'nxv--static', explanation && 'nxv--explained', (expanded || cover) && 'nxv--full', cover && 'nxv--cover')}
      style={motionStyle}
      data-layout={layout}
      aria-roledescription={isStatic ? undefined : 'step-by-step diagram'}
      aria-label={spec.title}
      onKeyDown={onKey}
      onFocus={(e) => e.currentTarget.matches(':focus-visible, :has(:focus-visible)') && setHold(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setHold(false)}
    >
      <div className="nxv-body">
        <div className="nxv-stage">
          <VizScene spec={spec} layout={layout} frames={frames} frame={cued?.spot?.length ? { ...shown, changed: cued.spot } : shown} sketch={sketch} titleId={`${uid}-t`} descId={`${uid}-d`} />
        </div>
        {explanation && (
          <aside className="nxv-explain" aria-label="Explanation of this frame" key={frame.index}>
            <span className="nxv-explain-kicker">Understand this frame</span>
            <h3>{explanation.heading}</h3>
            <p>{prose(explanation.what)}</p>
            {explanation.why && (
              <div className="nxv-explain-block">
                <strong>Why this happens</strong>
                <p>{prose(explanation.why)}</p>
              </div>
            )}
            {explanation.key && (
              <div className="nxv-explain-key">
                <span>Key idea</span>
                <p>{prose(explanation.key)}</p>
              </div>
            )}
          </aside>
        )}
      </div>

      {!isStatic && (
        <div className="nxv-deck">
          <p className="nxv-caption" aria-live="polite">
            <span className="nxv-step" aria-hidden="true">
              {i === 0 ? 'Start' : `${String(i).padStart(2, '0')} / ${String(last).padStart(2, '0')}`}
            </span>
            <span className="sr-only">{i === 0 ? 'Start. ' : `Step ${i} of ${last}. `}</span>
            <span className="nxv-caption-text">{prose(frame.caption)}</span>
          </p>
          <div className="nxv-transport" role="group" aria-label="Diagram controls">
            <button type="button" className="nxv-key" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous step" title="Previous step (←)">
              <Icon name="skip-back" className="size-4" />
            </button>
            <button type="button" className="nxv-key nxv-key--play" onClick={toggle} aria-label={running ? 'Pause' : i >= last ? 'Replay' : 'Play'} title={running ? 'Pause (Space)' : i >= last ? 'Replay' : 'Play (Space)'}>
              <Icon name={running ? 'pause' : i >= last ? 'refresh' : 'play'} className="size-4" />
            </button>
            <button type="button" className="nxv-key" onClick={() => go(i + 1)} disabled={i >= last} aria-label="Next step" title="Next step (→)">
              <Icon name="skip-forward" className="size-4" />
            </button>
            {last <= 24 ? (
              <div className="nxv-ticks" role="group" aria-label="Go to a step">
                {frames.map((f) => (
                  <button
                    key={f.index}
                    type="button"
                    className={cn('nxv-tick', f.index <= i && 'is-past', f.index === i && 'is-now')}
                    onClick={() => go(f.index)}
                    aria-label={f.index === 0 ? 'Start' : `Step ${f.index} of ${last}`}
                    aria-current={f.index === i ? 'step' : undefined}
                  >
                    <span aria-hidden="true" />
                  </button>
                ))}
              </div>
            ) : (
              <input
                type="range"
                className="nxv-scrub"
                min={0}
                max={last}
                step={1}
                value={i}
                onChange={(e) => go(Number(e.target.value))}
                aria-label="Scrub through the steps"
                aria-valuetext={i === 0 ? 'Start' : `Step ${i} of ${last}`}
              />
            )}
            <div className="nxv-speed" role="group" aria-label="Speed">
              {SPEEDS.map((sp) => (
                <button key={sp} type="button" className="nxv-speed-opt" aria-pressed={speed === sp} onClick={() => setSpeed(sp)} title={`Play at ${speedLabel(sp)}`}>
                  {speedLabel(sp)}
                </button>
              ))}
            </div>
            <CleanToggle on={cleanLines} onChange={onCleanLines} />
            <button
              type="button"
              className="nxv-key nxv-key--full"
              onClick={toggleFull}
              aria-pressed={expanded || cover}
              aria-label={expanded || cover ? 'Leave full screen' : 'Full screen'}
              title={expanded || cover ? 'Leave full screen (F or Esc)' : 'Full screen (F)'}
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {expanded || cover ? <path d="M7 3v4H3M13 3v4h4M7 17v-4H3M13 17v-4h4" /> : <path d="M3 7V3h4M17 7V3h-4M3 13v4h4M17 13v4h-4" />}
              </svg>
            </button>
          </div>
        </div>
      )}

      {isStatic && (
        <ol className="nxv-captions" aria-label="What the diagram shows">
          {frames.map((f) => (
            <li key={f.index}>{prose(f.caption)}</li>
          ))}
        </ol>
      )}

      {(caption || !isStatic) && (
        <figcaption className="nxv-figcaption">
          {caption && <span>{caption}</span>}
          {!isStatic && (
            <details className="nxv-alt">
              <summary>Read it as text</summary>
              <ol>
                {frames.map((f) => (
                  <li key={f.index}>{prose(f.caption)}</li>
                ))}
              </ol>
            </details>
          )}
        </figcaption>
      )}
      {isStatic && !printing && (
        <div className="nxv-controls nxv-controls--static">
          <CleanToggle on={cleanLines} onChange={onCleanLines} />
        </div>
      )}
    </figure>
  )
}

function CleanToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  // Hand-drawn strokes or clean ones: a quiet two-way switch.
  return (
    <button type="button" className="nxv-style" aria-pressed={on} onClick={() => onChange(!on)} title={on ? 'Show hand-drawn lines' : 'Show clean lines'}>
      <span className={cn('nxv-style-opt', !on && 'is-on')}>Sketch</span>
      <span className={cn('nxv-style-opt', on && 'is-on')}>Clean</span>
      <span className="sr-only">{on ? 'Clean lines on' : 'Clean lines off'}</span>
    </button>
  )
}

export default VizPlayer
