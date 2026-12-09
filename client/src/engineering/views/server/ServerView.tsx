/*
  The Server view (C5): the stages a request passes through, drawn by Nexora
  Motion's pipeline. Tapping a request selects it everywhere.
*/
import { useMemo } from '../../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { blockForSeq, seqOfBlock, serverFrames } from './server.ts'

export function ServerView({ events, steps, step, selected, onSelect, lang, speed = 1, replay = 0 }: ViewProps & { speed?: number; replay?: number }) {
  const t = useMemo(() => translator(lang), [lang])
  const frames = useMemo(() => serverFrames(events, steps, t), [events, steps, t])
  const ring = useMemo(() => blockForSeq(events, selected), [events, selected])
  return (
    <MotionStage
      frames={frames}
      index={step}
      speed={speed}
      replay={replay}
      label={`${t('eng.ui.view.server')}: ${t('eng.ui.step-of', { step: step + 1, total: steps.length })}`}
      selected={ring}
      onPick={(id) => {
        const seq = seqOfBlock(id)
        if (seq !== null) onSelect(seq)
      }}
    />
  )
}
