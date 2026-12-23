/*
  Nexora Motion, discrete: the figure a Discrete Mathematics lesson shows
  (docs/ui/discrete-figures.md). The shell is compiler/ViewFigure.tsx; here are
  the drawings this subject adds. Only the chapter's own views are loaded.
*/
import { use } from 'react'
import type { Views } from '../compiler/view.ts'
import { ViewFigure, type OwnDraw } from '../compiler/ViewFigure.tsx'
import type { FigureStage } from '../Figure.tsx'
import { MotionStage } from '../MotionStage.tsx'
import type { Lesson } from '../model.ts'
import { NetBoard, NetStage } from './net/NetStage.tsx'
import { isNet } from './net/picture.ts'
import type { DiscreteSpec } from './spec.ts'
import { isVenn } from './venn/venn.ts'
import { VennStage } from './venn/VennStage.tsx'
import './discrete.css'

const FILES = import.meta.glob<{ views: Views }>('./views/*.ts')
const loaded = new Map<string, Promise<{ views: Views }>>()
function load(file: string) {
  if (!loaded.has(file)) loaded.set(file, FILES[`./views/${file}.ts`]())
  return loaded.get(file)!
}
const nothing = () => {}

function Own({ lesson, stage }: { lesson: Lesson; stage: FigureStage }) {
  // The recorder's own structures, when there are any, stand under the drawing; the drawing says when the step has settled.
  const under = lesson.frames.some((f) => f.structures.length)
  return (
    <div className="dm-stage">
      {isNet(lesson) ? <NetStage nets={lesson.nets} stage={stage} /> : isVenn(lesson) ? <VennStage venns={lesson.venns} stage={stage} /> : null}
      {under && <MotionStage frames={lesson.frames} index={stage.step} speed={stage.speed} label={stage.label} paused={stage.paused} onSettled={nothing} />}
    </div>
  )
}
const draw: OwnDraw = (lesson) => (isNet(lesson) || isVenn(lesson) ? (s) => <Own lesson={lesson} stage={s} /> : undefined)

export function DiscreteFigure({ spec }: { spec: DiscreteSpec }) {
  const [file, name] = spec.view.split('/')
  const view = use(load(file)).views[name]
  return (
    <div className="am cp dm nm">
      <ViewFigure spec={spec} view={view} draw={draw} board={NetBoard} />
    </div>
  )
}
