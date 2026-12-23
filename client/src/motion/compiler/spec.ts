/*
  Nexora Motion, compiler: the check the notes build runs on every
  content/gate-notes/<subject>/machines/<name>.json with "kind": "compiler".
  The rules are in check.ts.
*/
import { findView, viewProblems, type OwnStage } from './check.ts'
import { layoutRecords } from './records/layout.ts'
import { isRecords } from './records/picture.ts'
import type { Views } from './view.ts'
import { views as pipeline } from './views/pipeline.ts'
import { views as lexer } from './views/lexer.ts'
import { views as repair } from './views/repair.ts'
import { views as ll } from './views/ll.ts'
import { views as lr0 } from './views/lr0.ts'
import { views as lr } from './views/lr.ts'
import { views as attributes } from './views/attributes.ts'
import { views as code } from './views/code.ts'
import { views as runtime } from './views/runtime.ts'
import { views as scope } from './views/scope.ts'
import { views as blocks } from './views/blocks.ts'
import { views as flow } from './views/flow.ts'
import { views as registers } from './views/registers.ts'
import { views as revision } from './views/revision.ts'

/** One file per chapter; CompilerFigure.tsx loads only the one a figure needs. */
export const MODULES: Record<string, Views> = { pipeline, lexer, repair, ll, lr0, lr, attributes, code, runtime, scope, blocks, flow, registers, revision }
export const viewOf = (name: string) => findView(MODULES, name)
export { PHONE, STEPS, cutTexts, lessonProblems, widthOf } from './check.ts'

const records: OwnStage = (l, w) => (isRecords(l) ? { need: layoutRecords(l.pictures, w).need } : null)
export const compilerProblems = (v: unknown): string[] => viewProblems(v, MODULES, records)
