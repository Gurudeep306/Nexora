import type { Algorithm } from '../../../engine/types'
import { sbBubble, sbBubblePass, sbDupes, sbInversions, sbIsSorted, sbSelectK, sbSelection } from './algorithms1'
import { sbAdaptive, sbComparator, sbInsertion, sbLargest, sbStable, sbTwoKeys, sbUnstable } from './algorithms2'

export const algorithms: Algorithm[] = [sbDupes, sbIsSorted, sbBubblePass, sbBubble, sbInversions, sbSelection, sbSelectK, sbInsertion, sbAdaptive, sbUnstable, sbStable, sbTwoKeys, sbComparator, sbLargest]
