import { stories } from './stories'
import { saSplitWork } from './algorithms0'
import type { Algorithm } from '../../../engine/types'
import { saBottomUp, saInversions, saMerge, saMergeSort, saMergeTree } from './algorithms1'
import { saHoare, saLomuto, saQuickSort, saQuickWorst, saQuickselect, saThreeWay } from './algorithms2'
import { saCompress, saCounting, saDecisionTree, saPairing, saRadix } from './algorithms3'

export const algorithms: Algorithm[] = [
  ...stories,
  saSplitWork,
  saMerge, saMergeSort, saMergeTree, saBottomUp, saInversions,
  saLomuto, saHoare, saQuickSort, saQuickWorst, saQuickselect, saThreeWay,
  saCounting, saRadix, saDecisionTree, saCompress, saPairing,
]
