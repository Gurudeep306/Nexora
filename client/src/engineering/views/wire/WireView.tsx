/*
  The Wire view (C5): the messages between the browser and the sites, drawn
  by Nexora Motion's wire. Tapping a chip selects its event everywhere.
*/
import { useMemo } from '../../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { blockForSeq, seqOfBlock, wireFrames } from './wire.ts'

export function WireView({ events, steps, step, selected, onSelect, lang, speed = 1, replay = 0 }: ViewProps & { speed?: number; replay?: number }) {
  const t = useMemo(() => translator(lang), [lang])
  const frames = useMemo(() => wireFrames(events, steps, t), [events, steps, t])
  const ring = useMemo(() => blockForSeq(events, selected, t), [events, selected, t])
  return (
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
  )
}
