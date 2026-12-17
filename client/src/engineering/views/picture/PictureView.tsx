/*
  The Picture view (C5, P42): the toy machine's cells read as a grey picture
  and as colours, drawn by Nexora Motion.
*/
import { useMemo } from '../../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { pictureFrames } from './picture.ts'

export function PictureView({ events, steps, step, lang, speed = 1, replay = 0 }: ViewProps & { speed?: number; replay?: number }) {
  const t = useMemo(() => translator(lang), [lang])
  const frames = useMemo(() => pictureFrames(events, steps, t), [events, steps, t])
  return <MotionStage frames={frames} index={step} speed={speed} replay={replay} label={`${t('eng.ui.view.picture')}: ${t('eng.ui.step-of', { step: step + 1, total: steps.length })}`} />
}
