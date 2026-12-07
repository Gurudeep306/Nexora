/*
  The landing page's window: real lessons from the animation library
  (client/src/motion), played one after another. Each plays through its
  steps, holds on its last one, then hands over to the next subject, round
  and round. The tabs show which is playing (a thin bar fills as it goes)
  and jump straight to one.

  It only plays while on screen, holds still while the pointer or focus is
  on it, and under reduced motion waits for the buttons. Nothing here moves
  with the pointer.
*/
import { useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Lesson, LessonMaker } from '@/motion/model'
import { MotionStage } from '@/motion/MotionStage'
import { binarySearch, bfs, listInsert } from '@/motion/lessons'
import { halfAdder, lcs, roundRobin } from '@/motion/lessons-subjects'
import { Icon } from '@/components/icon/Icon'
import { cn } from '@/lib/utils'

const SHOW: { maker: LessonMaker; name: string; subject: string }[] = [
  { maker: binarySearch, name: 'Binary search', subject: 'Algorithms' },
  { maker: roundRobin, name: 'Round robin', subject: 'Operating systems' },
  { maker: listInsert, name: 'Linked lists', subject: 'Data structures' },
  { maker: bfs, name: 'BFS', subject: 'Graph theory' },
  { maker: halfAdder, name: 'Half adder', subject: 'Digital logic' },
  { maker: lcs, name: 'LCS', subject: 'Dynamic programming' },
]

const defaults = (m: LessonMaker) => Object.fromEntries((m.inputs ?? []).map((i) => [i.key, i.value]))
/** Reading time after a step settles; the last step holds longer before the next lesson. */
const READ_MS = 1500
const LAST_MS = 3200

export function Showcase() {
  const lessons = useMemo<Lesson[]>(() => SHOW.map((s) => s.maker.make(defaults(s.maker))), [])
  const still = useReducedMotion()
  const [k, setK] = useState(0)
  const [step, setStep] = useState(0)
  const [settled, setSettled] = useState(-1)
  const [held, setHeld] = useState(false)
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const lesson = lessons[k]
  const n = lesson.frames.length

  // Plays only while on screen.
  useEffect(() => {
    const el = box.current
    if (!el || typeof IntersectionObserver === 'undefined') return setSeen(true)
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const playing = seen && !held && !still
  useEffect(() => {
    if (!playing || settled !== step) return
    const last = step >= n - 1
    const id = window.setTimeout(
      () => {
        if (last) {
          setK((x) => (x + 1) % lessons.length)
          setStep(0)
          setSettled(-1)
        } else setStep((s) => s + 1)
      },
      last ? LAST_MS : READ_MS,
    )
    return () => window.clearTimeout(id)
  }, [playing, settled, step, n, lessons.length])

  const pick = (i: number) => {
    setK(i)
    setStep(0)
    setSettled(-1)
  }
  const go = (d: number) => setStep((s) => Math.max(0, Math.min(n - 1, s + d)))
  const note = lesson.frames[step].note

  return (
    <div ref={box} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setHeld(false)}>
      <div className="lh-tabs" role="tablist" aria-label="Choose a lesson">
        {SHOW.map((s, i) => (
          <button key={s.maker.id} type="button" role="tab" id={`lh-tab-${s.maker.id}`} aria-selected={k === i} aria-controls="lh-panel" className="lh-tab" onClick={() => pick(i)}>
            <span className="block text-[13.5px] font-medium" title={s.maker.title}>{s.name}</span>
            <span className="block text-[12px] text-text-muted">{s.subject}</span>
            <span className="lh-tab-meter" aria-hidden="true">
              <span style={{ transform: `scaleX(${k === i ? (step + 1) / n : 0})` }} />
            </span>
          </button>
        ))}
      </div>
      <div id="lh-panel" role="tabpanel" aria-labelledby={`lh-tab-${SHOW[k].maker.id}`} className="mt-6 text-left md:mt-8">
        <div className="lh-show">
          <MotionStage key={lesson.id} frames={lesson.frames} index={step} maxWidth={860} label={`${lesson.title}. Step ${step + 1} of ${n}: ${note.title}`} onSettled={setSettled} />
          <div className="lh-show-text" aria-live="polite">
            <p className="text-[12px] font-medium text-accent-brand">{lesson.eyebrow}</p>
            <h3 className="mt-1 text-[17px] leading-snug font-semibold text-text-primary">{note.title}</h3>
            {note.text && <p className="mt-1.5 text-[14px] leading-relaxed text-text-secondary">{note.text}</p>}
            {note.result && <p className="lh-show-result">{note.result}</p>}
          </div>
        </div>
        <div className="mt-5 flex items-center gap-2">
          <button type="button" className="ed-icon-btn" onClick={() => go(-1)} disabled={step === 0} aria-label="Previous step">
            <Icon name="play" className="size-4 rotate-180" aria-hidden />
          </button>
          <button type="button" className="ed-icon-btn" onClick={() => go(1)} disabled={step >= n - 1} aria-label="Next step">
            <Icon name="play" className="size-4" aria-hidden />
          </button>
          <div className="ml-2 flex flex-1 gap-1" aria-hidden="true">
            {lesson.frames.map((_, i) => (
              <span key={i} className={cn('lp-step h-0.5 flex-1', i <= step && 'is-on')} />
            ))}
          </div>
          <span className="ed-caption ed-muted ml-3 tabular-nums">
            Step {step + 1} of {n}
          </span>
        </div>
      </div>
    </div>
  )
}

export default Showcase
