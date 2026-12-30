/* Discrete Mathematics, sets: one figure for each view (docs/ui/sets-figures.md). */
import type { ComponentType } from 'react'
import { BoxesFigure } from './BoxesFigure.tsx'
import { ChoicesFigure } from './ChoicesFigure.tsx'
import { TwinFigure } from './TwinFigure.tsx'
import { WarshallFigure } from './WarshallFigure.tsx'
import { ChainFigure } from './ChainFigure.tsx'
import { CellsFigure } from './CellsFigure.tsx'
import { ClassesFigure } from './ClassesFigure.tsx'
import { CrossFigure } from './CrossFigure.tsx'
import { MapFigure } from './MapFigure.tsx'
import { ImageFigure } from './ImageFigure.tsx'
import { FuncsFigure } from './FuncsFigure.tsx'
import { DiagonalFigure } from './DiagonalFigure.tsx'
import { WalkFigure } from './WalkFigure.tsx'
import { DominoFigure } from './DominoFigure.tsx'
import { RegionsFigure } from './RegionsFigure.tsx'
import type { SetsSpec } from './spec.ts'
import '../logic/logic.css'
import './sets.css'

const VIEWS = { regions: RegionsFigure, boxes: BoxesFigure, choices: ChoicesFigure, twin: TwinFigure, warshall: WarshallFigure, chain: ChainFigure, cells: CellsFigure, classes: ClassesFigure, cross: CrossFigure, map: MapFigure, image: ImageFigure, funcs: FuncsFigure, diagonal: DiagonalFigure, walk: WalkFigure, domino: DominoFigure } as unknown as Record<SetsSpec['view'], ComponentType<{ spec: SetsSpec }>>
export function SetsFigure({ spec }: { spec: SetsSpec }) {
  const View = VIEWS[spec.view]
  return <View spec={spec} />
}
