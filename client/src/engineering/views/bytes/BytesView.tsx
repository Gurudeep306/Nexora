/*
  The Bytes view (C5, P42): text and numbers as the bytes a computer keeps,
  drawn by Nexora Motion.
*/
import { useMemo } from '../../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { bytesFrames } from './bytes.ts'

export function BytesView({ events, steps, step, lang, speed = 1, replay = 0 }: ViewProps & { speed?: number; replay?: number }) {
  const t = useMemo(() => translator(lang), [lang])
  const frames = useMemo(() => bytesFrames(events, steps, t), [events, steps, t])
  return <MotionStage frames={frames} index={step} speed={speed} replay={replay} label={`${t('eng.ui.view.bytes')}: ${t('eng.ui.step-of', { step: step + 1, total: steps.length })}`} />
}
