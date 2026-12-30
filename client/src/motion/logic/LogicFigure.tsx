/* Discrete Mathematics, logic: one figure for each view (docs/ui/logic-figures.md). */
import type { ComponentType } from 'react'
import { ArgueFigure } from './ArgueFigure.tsx'
import { CubeFigure } from './CubeFigure.tsx'
import { FalsifyFigure } from './FalsifyFigure.tsx'
import { KitFigure } from './KitFigure.tsx'
import { ResolveFigure } from './ResolveFigure.tsx'
import { SameFigure } from './SameFigure.tsx'
import type { LogicSpec } from './spec.ts'
import { TreeFigure } from './TreeFigure.tsx'
import './logic.css'

const VIEWS = { tree: TreeFigure, falsify: FalsifyFigure, same: SameFigure, argue: ArgueFigure, cube: CubeFigure, kit: KitFigure, resolve: ResolveFigure } as unknown as Record<LogicSpec['view'], ComponentType<{ spec: LogicSpec }>>
export function LogicFigure({ spec }: { spec: LogicSpec }) {
  const View = VIEWS[spec.view]
  return <View spec={spec} />
}
