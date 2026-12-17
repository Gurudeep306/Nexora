/*
  The Reading view (lesson 15-03): a program read as words, grouped into a
  tree, then run a statement at a time, from jsrun's own record; drawn by
  Nexora Motion (read.ts).
*/
import { useMemo } from '../../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { readFrames } from './read.ts'

export function ReadView({ events, steps, step, lang, speed = 1, replay = 0 }: ViewProps & { speed?: number; replay?: number }) {
  const t = useMemo(() => translator(lang), [lang])
  const frames = useMemo(() => readFrames(events, steps, t), [events, steps, t])
  return <MotionStage frames={frames} index={step} speed={speed} replay={replay} label={`${t('eng.ui.view.read')}: ${t('eng.ui.step-of', { step: step + 1, total: steps.length })}`} />
}
