/*
  The Machine view (C5, P42): the toy machine's memory and processor, drawn
  by Nexora Motion. Tapping a cell selects the event that last touched it in
  this step, everywhere.
*/
import { useMemo } from '../../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { blockForSeq, machineFrames, seqOfBlock } from './machine.ts'

export function MachineView({ events, steps, step, selected, onSelect, lang, speed = 1, replay = 0 }: ViewProps & { speed?: number; replay?: number }) {
  const t = useMemo(() => translator(lang), [lang])
  const { frames, ids } = useMemo(() => machineFrames(events, steps, t), [events, steps, t])
  const ring = useMemo(() => blockForSeq(events, selected, ids), [events, selected, ids])
  return (
    <MotionStage
      frames={frames}
      index={step}
      speed={speed}
      replay={replay}
      label={`${t('eng.ui.view.machine')}: ${t('eng.ui.step-of', { step: step + 1, total: steps.length })}`}
      selected={ring}
      onPick={(id) => {
        const seq = seqOfBlock(events, steps, step, id, ids)
        if (seq !== null) onSelect(seq)
      }}
    />
  )
}
