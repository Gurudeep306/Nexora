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
import { CombFigure } from './CombFigure.tsx'
import { BoundsFigure } from './BoundsFigure.tsx'
import { LineFigure } from './LineFigure.tsx'
import { LayersFigure } from './LayersFigure.tsx'
import { JoinFigure } from './JoinFigure.tsx'
import { PartnersFigure } from './PartnersFigure.tsx'
import { TripleFigure } from './TripleFigure.tsx'
import { BlockFigure } from './BlockFigure.tsx'
import type { SetsSpec } from './spec.ts'
import '../logic/logic.css'
import './sets.css'

const VIEWS = { regions: RegionsFigure, boxes: BoxesFigure, choices: ChoicesFigure, twin: TwinFigure, warshall: WarshallFigure, chain: ChainFigure, cells: CellsFigure, classes: ClassesFigure, cross: CrossFigure, map: MapFigure, image: ImageFigure, funcs: FuncsFigure, diagonal: DiagonalFigure, walk: WalkFigure, domino: DominoFigure,
  comb: CombFigure, bounds: BoundsFigure, line: LineFigure, layers: LayersFigure, join: JoinFigure, partners: PartnersFigure, triple: TripleFigure, block: BlockFigure } as unknown as Record<SetsSpec['view'], ComponentType<{ spec: SetsSpec }>>
export function SetsFigure({ spec }: { spec: SetsSpec }) {
  const View = VIEWS[spec.view]
  return <View spec={spec} />
}
