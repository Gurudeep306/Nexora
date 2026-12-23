/*
  Nexora Motion, compiler: the figure a lesson shows (docs/ui/compiler-figures.md).
  The shell is ViewFigure.tsx. Only the chapter's own views are loaded.
*/
import { lazy, Suspense, use } from 'react'
import { isRecords } from './records/picture.ts'
import type { CompilerSpec, Views } from './view.ts'
import { ViewFigure, type OwnDraw } from './ViewFigure.tsx'

const FILES = import.meta.glob<{ views: Views }>('./views/*.ts')
const loaded = new Map<string, Promise<{ views: Views }>>()
function load(file: string) {
  if (!loaded.has(file)) loaded.set(file, FILES[`./views/${file}.ts`]())
  return loaded.get(file)!
}

// Only the figures of chapters 9 and 10 draw activation records.
const RecordStage = lazy(() => import('./records/RecordStage.tsx').then((m) => ({ default: m.RecordStage })))

const draw: OwnDraw = (lesson) =>
  isRecords(lesson)
    ? (s) => (
        <Suspense fallback={<div className="am-stage" style={{ minHeight: 160 }} />}>
          <RecordStage pictures={lesson.pictures} stage={s} />
        </Suspense>
      )
    : undefined

export function CompilerFigure({ spec }: { spec: CompilerSpec }) {
  const [file, name] = spec.view.split('/')
  const view = use(load(file)).views[name]
  return (
    <div className="am cp nm">
      <ViewFigure spec={spec} view={view} draw={draw} />
    </div>
  )
}
