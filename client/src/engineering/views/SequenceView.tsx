/*
  The sequence view (P44; FEATURES.md B19, C5): the run's objects across the
  top and every object made, method called and call returned as a message,
  written step by step (Nexora Motion's wire); with threads, a lane per
  thread above it shows which one ran at each step (13-07), and the call
  that lost an update is drawn in the error colour and said in words.
  Tapping a message selects its event on every view of the stage.
*/
import { useEffect, useMemo, useRef } from '../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import { translator } from '../i18n/index.ts'
import type { EngineEvent } from '../contracts.ts'
import type { Translator } from '../i18n/t.ts'
import type { ViewProps, StepRange } from './run.ts'
import { seqChip, seqOfChip, sequenceFrames, sequenceMessages } from './design/sequence.ts'
import { stepList as designSteps } from './design/scene.ts'
import './views.css'
import './design/design.css'

/** The sequence view's step list (CONTRACTS.md C5): the same sentences as the code design view's. */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return designSteps(events, steps, step, t)
}

export function SequenceView({ events, steps, step, selected, onSelect, lang, speed = 1, replay = 0 }: ViewProps & { speed?: number; replay?: number }) {
  const t = useMemo(() => translator(lang), [lang])
  const { frames } = useMemo(() => sequenceFrames(events, steps, t), [events, steps, t])
  const ring = useMemo(() => {
    if (selected === undefined) return null
    const { msgs } = sequenceMessages(events, t)
    const own = msgs.find((x) => x.seq === selected) ?? [...msgs].reverse().find((x) => x.seq < selected)
    return own ? seqChip(own.seq) : null
  }, [events, selected, t])
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    // bring the step's newest message into view at the bottom of the box (it scrolls, never the page)
    const id = requestAnimationFrame(() => {
      if (el.scrollHeight <= el.clientHeight) return
      const lit = [...el.querySelectorAll('.nm-block[data-tone="active"], .nm-block[data-tone="error"]')].pop()
      if (!lit) return
      const r = lit.getBoundingClientRect()
      const b = el.getBoundingClientRect()
      el.scrollTo({ top: Math.max(0, el.scrollTop + r.bottom - b.top - el.clientHeight + 24), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    })
    return () => cancelAnimationFrame(id)
  }, [step, frames])
  return (
    <div ref={box} className="ev-scroll" tabIndex={0} role="group" aria-label={t('eng.ui.view.sequence')}>
      <MotionStage
        frames={frames}
        index={Math.max(0, Math.min(frames.length - 1, step))}
        speed={speed}
        replay={replay}
        label={`${t('eng.ui.view.sequence')}: ${t('eng.ui.step-of', { step: step + 1, total: steps.length })}`}
        selected={ring}
        onPick={(id) => {
          const seq = seqOfChip(id)
          if (seq !== null) onSelect(seq)
        }}
      />
    </div>
  )
}
