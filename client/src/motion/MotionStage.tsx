/*
  Nexora Motion: the animated stage on its own. Give it the frames and the
  current index; it lays every frame out for its own width, holds one camera
  for the whole lesson (nothing jumps or clips), and plays the change from the
  last index in three beats. Any player (the Motion player, the DSA lessons,
  GATE solutions, notes figures) drops this in and keeps its own controls.
*/
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Frame } from './model.ts'
import { layoutRun, measureFrames, union, type FrameLayout } from './layout.ts'
import { picture, planBeats, routeWires, tagRect, tagSpots, wiresOf, type RoutedWire } from './choreo.ts'
import { Stage } from './Stage.tsx'
import { useInk } from '../lib/ink.ts'
import './motion.css'

export function usePrefersReduced() {
  const [r, setR] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return
    const q = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setR(q.matches)
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])
  return r
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(Math.round(el.clientWidth)))
    ro.observe(el)
    setW(Math.round(el.clientWidth))
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

export interface MotionStageProps {
  frames: Frame[]
  index: number
  /** Playback speed (1 = normal). */
  speed?: number
  /** Spoken label for the picture. */
  label: string
  /** Called with the index once the change to it has finished playing (and when new frames arrive). */
  onSettled?: (index: number) => void
  /** Largest width to use (the stage is centred). */
  maxWidth?: number
  /** Smallest width to draw at: a wide picture on a phone keeps readable text and scrolls inside its own box. */
  minWidth?: number
  className?: string
  /** A block drawn with the selection ring. */
  selected?: string | null
  /** Tapping a block picks it (views link it to the same event everywhere). */
  onPick?: (id: string) => void
  /** Change this number to play the change into the current index again ("Replay this step"). */
  replay?: number
  /** Cut to each step without playing the change (Pause all figures, 03 §G2). */
  paused?: boolean
  /** Rows and tables nobody points at give up the room for a pointer's tag (a languages lesson, whose page is one screen). */
  tight?: boolean
}

/** Is the element on screen? Changes off screen cut to their end (no animation frames spent there). */
function useOnScreen(ref: React.RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((es) => setOn(es.some((e) => e.isIntersecting)))
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return on
}

export function MotionStage({ frames, index, speed = 1, label, onSettled, maxWidth, minWidth, className, selected, onPick, replay = 0, paused = false, tight = false }: MotionStageProps) {
  const ink = useInk()
  const [wrapRef, width] = useWidth<HTMLDivElement>()
  const onScreen = useOnScreen(wrapRef)
  // Under Ink a paused or off-screen figure cuts too (03 §G2, G5); the old look keeps its behaviour.
  const reduced = usePrefersReduced() || (ink && (paused || !onScreen))
  const play = useMemo(() => ({ ink }), [ink])
  const n = frames.length
  const step = Math.max(0, Math.min(n - 1, index))
  const [from, setFrom] = useState(step)
  const [shown, setShown] = useState(step)
  const [t, setT] = useState(1)
  const raf = useRef(0)
  const settled = useRef(onSettled)
  useLayoutEffect(() => {
    settled.current = onSettled
  })

  const metrics = useMemo(() => measureFrames(frames, { tight }), [frames, tight])
  const W = Math.max(240, minWidth ?? 0, Math.min(maxWidth ?? Infinity, width) - 4)
  // Foresighted layout: every structure keeps one place for the whole run (VISUALS.md §1.3).
  const layouts = useMemo<FrameLayout[]>(() => (width ? layoutRun(frames, metrics, W, { foresight: true }) : []), [frames, metrics, W, width])
  const view = useMemo(() => {
    const rects = layouts.map((l) => l.bounds)
    frames.forEach((f, i) => {
      if (!layouts[i]) return
      for (const w of routeWires(f, wiresOf(f), layouts[i].blocks, layouts[i].clear)) {
        const xs = w.path.pts.map((p) => p[0])
        const ys = w.path.pts.map((p) => p[1])
        rects.push({ x: Math.min(...xs) - 4, y: Math.min(...ys) - 4, w: Math.max(...xs) - Math.min(...xs) + 8, h: Math.max(...ys) - Math.min(...ys) + 8 })
      }
      // Pointer tags can be wider than their block (a long name): the stage holds them whole.
      for (const t of tagSpots(f, layouts[i].blocks).values()) rects.push(tagRect(t))
    })
    return union(rects)
  }, [layouts, frames])

  // A new set of frames starts cleanly from the current index.
  const [seen, setSeen] = useState(frames)
  if (seen !== frames) {
    setSeen(frames)
    setFrom(step)
    setShown(step)
    setT(1)
  }

  useEffect(() => {
    if (step === shown) return
    cancelAnimationFrame(raf.current)
    const near = Math.abs(step - shown) === 1
    const prev = shown
    setShown(step)
    if (!near || reduced || !layouts.length) {
      setFrom(step)
      setT(1)
      settled.current?.(step)
      return
    }
    setFrom(prev)
    const ms = planBeats(frames[prev], layouts[prev], frames[step], layouts[step], play).ms / speed
    const t0 = performance.now()
    setT(0)
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      setT(k)
      if (k < 1) raf.current = requestAnimationFrame(tick)
      else settled.current?.(step)
    }
    raf.current = requestAnimationFrame(tick)
  }, [step, shown, reduced, layouts, frames, speed, play])

  // Replay: play the change from the step before into this one again.
  const replayed = useRef(replay)
  useEffect(() => {
    if (replayed.current === replay) return
    replayed.current = replay
    cancelAnimationFrame(raf.current)
    if (shown < 1 || reduced || !layouts.length) return
    const prev = shown - 1
    setFrom(prev)
    const ms = planBeats(frames[prev], layouts[prev], frames[shown], layouts[shown], play).ms / speed
    const t0 = performance.now()
    setT(0)
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      setT(k)
      if (k < 1) raf.current = requestAnimationFrame(tick)
      else settled.current?.(shown)
    }
    raf.current = requestAnimationFrame(tick)
  }, [replay, shown, reduced, layouts, frames, speed, play])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  // New frames (a new input) are at rest at once.
  useEffect(() => {
    settled.current?.(Math.max(0, Math.min(frames.length - 1, index)))
  }, [frames]) // eslint-disable-line react-hooks/exhaustive-deps

  const cache = useMemo(() => new Map<string, RoutedWire[]>(), [frames, W, from, shown, ink]) // eslint-disable-line react-hooks/exhaustive-deps
  const pic = useMemo(() => {
    if (!layouts.length || !frames[shown]) return null
    const f = Math.min(from, n - 1)
    return picture(frames[f], layouts[f], frames[shown], layouts[shown], f === shown ? 1 : t, undefined, cache, play)
  }, [layouts, frames, from, shown, t, cache, n, play])

  return (
    <div ref={wrapRef} className={`nm nm-embed${className ? ` ${className}` : ''}`} style={{ display: 'flex', justifyContent: 'center', minWidth: minWidth ? minWidth + 4 : 0 }}>
      {pic && <Stage pic={pic} view={view} label={label} selected={selected} onPick={onPick} ink={ink} />}
    </div>
  )
}
