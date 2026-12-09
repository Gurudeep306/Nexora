/*
  The Wire view (C5): the messages between the browser and the sites, drawn
  by Nexora Motion's wire. Tapping a chip selects its event everywhere.
  A long run is taller than the screen: the picture keeps its full height
  (every message keeps its place) inside a box that scrolls, and the box
  follows the current step's messages.
*/
import { useEffect, useMemo, useRef } from '../../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { blockForSeq, seqOfBlock, wireFrames } from './wire.ts'

export function WireView({ events, steps, step, selected, onSelect, lang, speed = 1, replay = 0 }: ViewProps & { speed?: number; replay?: number }) {
  const t = useMemo(() => translator(lang), [lang])
  const frames = useMemo(() => wireFrames(events, steps, t), [events, steps, t])
  const ring = useMemo(() => blockForSeq(events, selected, t), [events, selected, t])
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    // Once the step is drawn, bring its newest message into view at the bottom (the box scrolls, never the page).
    const id = requestAnimationFrame(() => {
      if (el.scrollHeight <= el.clientHeight) return
      // The step's newest message: the last one lit (requests are accent, answers keep their outcome).
      const lit = [...el.querySelectorAll('.nm-block[data-tone="active"], .nm-block[data-tone="done"], .nm-block[data-tone="error"], .nm-block[data-tone="warn"]')].pop()
      if (!lit) return
      const r = lit.getBoundingClientRect()
      const b = el.getBoundingClientRect()
      const top = el.scrollTop + r.bottom - b.top - el.clientHeight + 24
      el.scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    })
    return () => cancelAnimationFrame(id)
  }, [step, frames])
  return (
    // The box can scroll, so it takes focus (Page Up/Down, Space) and says what it holds.
    <div ref={box} className="ev-scroll" tabIndex={0} role="group" aria-label={t('eng.ui.view.wire')}>
      <MotionStage
        frames={frames}
        index={step}
        speed={speed}
        replay={replay}
        label={`${t('eng.ui.view.wire')}: ${t('eng.ui.step-of', { step: step + 1, total: steps.length })}`}
        selected={ring}
        onPick={(id) => {
          const seq = seqOfBlock(id)
          if (seq !== null) onSelect(seq)
        }}
      />
    </div>
  )
}
