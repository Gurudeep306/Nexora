import { useMemo } from 'react'
import { Figure } from '../Figure.tsx'
import { asLesson, type StringsFrame } from './frames.ts'
import { StringsStage } from './StringsStage.tsx'

/** The frames in the Figure shell. `built`: at rest it shows the finished picture; otherwise the start of a run. */
export function Shown({ spec, frames, built = false, autoplay = false }: { spec: { title: string; hint?: string }; frames: StringsFrame[]; built?: boolean; autoplay?: boolean }) {
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec.title, frames])
  return (
    <Figure
      lesson={lesson}
      caption={spec.hint ?? ''}
      width="wide"
      start={built ? frames.length - 1 : 0}
      autoplay={autoplay}
      draw={(s) => <StringsStage frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />}
    />
  )
}
