/* Discrete Mathematics, operations, groups and rings: one figure for each view (docs/ui/group-figures.md). */
import type { ComponentType } from 'react'
import { CosetsFigure } from './CosetsFigure.tsx'
import { LatinFigure } from './LatinFigure.tsx'
import { PowerFigure } from './PowerFigure.tsx'
import { RingFigure } from './RingFigure.tsx'
import { RuleFigure } from './RuleFigure.tsx'
import { SolidFigure } from './SolidFigure.tsx'
import { TableFigure } from './TableFigure.tsx'
import { WheelFigure } from './WheelFigure.tsx'
import type { GroupSpec } from './spec.ts'
import '../logic/logic.css'
import '../sets/sets.css'
import './groups.css'

const VIEWS = { table: TableFigure, rule: RuleFigure, solid: SolidFigure, latin: LatinFigure, wheel: WheelFigure, cosets: CosetsFigure, power: PowerFigure, ring: RingFigure } as unknown as Record<GroupSpec['view'], ComponentType<{ spec: GroupSpec }>>
export function GroupFigure({ spec }: { spec: GroupSpec }) {
  const View = VIEWS[spec.view]
  return <View spec={spec} />
}
