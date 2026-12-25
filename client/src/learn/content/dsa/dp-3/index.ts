import { assembleTopic } from '../../assemble'
import { algorithmsIntro } from './algorithms-intro'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'
import { bitmaskDp, subsetDp, digitDp, treeDp, rerooting } from './pages1'
import { dagDp, monotonicQueueDp, divideConquerDp, convexHullTrick, cheatsheet, chapterTest } from './pages2'
import { questions } from './questions'
import { codeQuestions } from './problems'

export default assembleTopic({
  id: 'dp-3',
  title: 'Dynamic programming III',
  blurb: 'Bitmask DP, digit DP, DP on trees and DAGs, and optimisations: monotonic queue, divide and conquer, and convex hull trick.',
  pages: [bitmaskDp, subsetDp, digitDp, treeDp, rerooting, dagDp, monotonicQueueDp, divideConquerDp, convexHullTrick, cheatsheet, chapterTest],
  questions,
  codeQuestions,
  algorithms: [...algorithmsIntro, ...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4],
})
