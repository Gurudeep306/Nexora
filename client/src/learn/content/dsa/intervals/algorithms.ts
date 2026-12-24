import { stories } from './stories'
import { ivRelations } from './algorithms0'
import type { Algorithm } from '../../../engine/types'
import { ivCovered, ivInsert, ivIntersect, ivMerge } from './algorithms1'
import { ivArrows, ivDiff, ivErase, ivRooms, ivSweep } from './algorithms2'
import { ivCompress, ivStab, ivUnion } from './algorithms3'

export const algorithms: Algorithm[] = [...stories, ivRelations, ivMerge, ivCovered, ivInsert, ivIntersect, ivErase, ivArrows, ivRooms, ivSweep, ivDiff, ivStab, ivCompress, ivUnion]
