/*
  Nexora Motion: a lesson playing by itself, round and round, with its step
  title under the stage. For figures that sit beside other content (the
  Today page, sign-in, the private-mode page): it plays only while on screen,
  holds while hovered or focused, and stays on its first step under reduced
  motion. Give it one lesson, or several to take turns.
*/
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lesson, LessonMaker } from './model.ts'
import { MotionStage, usePrefersReduced } from './MotionStage.tsx'

const defaults = (m: LessonMaker) => Object.fromEntries((m.inputs ?? []).map((i) => [i.key, i.value]))

export interface LessonLoopProps {
  /** One lesson, or several that take turns. */
  makers: LessonMaker[]
  /** Show the step's title under the stage. */
  caption?: boolean
  /** Largest stage width in px. */
  maxWidth?: number
  className?: string
  readMs?: number
  lastMs?: number
}

export function LessonLoop({ makers, caption = true, maxWidth = 640, className, readMs = 1400, lastMs = 2800 }: LessonLoopProps) {
  const lessons = useMemo<Lesson[]>(() => makers.map((m) => m.make(defaults(m))), [makers])
  const still = usePrefersReduced()
  const [k, setK] = useState(0)
  const [step, setStep] = useState(0)
  const [settled, setSettled] = useState(-1)
  const [held, setHeld] = useState(false)
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const lesson = lessons[k % lessons.length]
  const n = lesson.frames.length

  useEffect(() => {
    const el = box.current
    if (!el || typeof IntersectionObserver === 'undefined') return setSeen(true)
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!seen || held || still || settled !== step) return
    const last = step >= n - 1
    const id = window.setTimeout(
      () => {
        if (!last) return setStep((s) => s + 1)
        setK((x) => (x + 1) % lessons.length)
        setStep(0)
        setSettled(-1)
      },
      last ? lastMs : readMs,
    )
    return () => window.clearTimeout(id)
  }, [seen, held, still, settled, step, n, lessons.length, readMs, lastMs])

  const note = lesson.frames[step].note
  return (
    <div ref={box} className={className} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
      <MotionStage key={lesson.id} frames={lesson.frames} index={step} maxWidth={maxWidth} label={`${lesson.title}: ${note.title}`} onSettled={setSettled} />
      {caption && (
        <p className="nm-loop-caption" aria-live="off">
          <span>{lesson.title}</span> {note.title}
        </p>
      )}
    </div>
  )
}

export default LessonLoop
