/* Discrete Mathematics, graphs: one figure for each view (docs/ui/graph-figures.md). */
import type { ComponentType } from 'react'
import { ColourFigure } from './ColourFigure.tsx'
import { ComplementFigure } from './ComplementFigure.tsx'
import { CutFigure } from './CutFigure.tsx'
import { DegreesFigure } from './DegreesFigure.tsx'
import { HavelFigure } from './HavelFigure.tsx'
import { IsoFigure } from './IsoFigure.tsx'
import { MatchFigure } from './MatchFigure.tsx'
import { MatrixFigure } from './MatrixFigure.tsx'
import { PlaneFigure } from './PlaneFigure.tsx'
import { PruferFigure } from './PruferFigure.tsx'
import { RuleFigure } from './RuleFigure.tsx'
import { SetFigure } from './SetFigure.tsx'
import { SolidFigure } from './SolidFigure.tsx'
import { SpanFigure } from './SpanFigure.tsx'
import { SplitFigure } from './SplitFigure.tsx'
import { WalkFigure } from './WalkFigure.tsx'
import type { GraphSpec } from './spec.ts'
import '../logic/logic.css'
import '../sets/sets.css'
import './graphs.css'

const VIEWS = { degrees: DegreesFigure, havel: HavelFigure, matrix: MatrixFigure, rule: RuleFigure, iso: IsoFigure, complement: ComplementFigure, cut: CutFigure, split: SplitFigure, span: SpanFigure, prufer: PruferFigure, walk: WalkFigure, plane: PlaneFigure, solid: SolidFigure, colour: ColourFigure, match: MatchFigure, set: SetFigure } as unknown as Record<GraphSpec['view'], ComponentType<{ spec: GraphSpec }>>
export function GraphFigure({ spec }: { spec: GraphSpec }) {
  const View = VIEWS[spec.view]
  return <View spec={spec} />
}
