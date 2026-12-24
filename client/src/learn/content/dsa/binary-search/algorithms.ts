import { stories } from './stories'
import { bsPageByPage } from './algorithms0'
import type { Algorithm } from '../../../engine/types'
import { bsClassic, bsCount, bsFirstBad, bsGuess, bsLower, bsUpper } from './algorithms1'
import { bsCows, bsPeak, bsRotatedMin, bsRotatedSearch, bsShip, bsSqrt } from './algorithms2'
import { bsGallop, bsKthMatrix, bsMatrixFlat, bsMedianTwo, bsReal, bsStaircase } from './algorithms3'

export const algorithms: Algorithm[] = [
  ...stories,
  bsPageByPage,
  bsGuess,
  bsClassic,
  bsLower,
  bsUpper,
  bsCount,
  bsFirstBad,
  bsRotatedMin,
  bsRotatedSearch,
  bsPeak,
  bsSqrt,
  bsShip,
  bsCows,
  bsReal,
  bsMatrixFlat,
  bsStaircase,
  bsKthMatrix,
  bsGallop,
  bsMedianTwo,
]
