import { assembleTopic } from '../../assemble'
import { algorithmsIntro } from './algorithms-intro'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { recursionToDp, statesTransitions, memoVsTable, oneDDp } from './pages1'
import { gridPaths, knapsack01, coins, lis, cheatsheet, chapterTest } from './pages2'
import { questions } from './questions'
import { codeQuestions } from './problems'

export default assembleTopic({
  id: 'dp-1',
  title: 'Dynamic programming I',
  blurb: 'From recursion to DP, states and transitions, memo or table, 1D DP, grid paths, the knapsack family, and the longest increasing subsequence.',
  pages: [recursionToDp, statesTransitions, memoVsTable, oneDDp, gridPaths, knapsack01, coins, lis, cheatsheet, chapterTest],
  questions,
  codeQuestions,
  algorithms: [...algorithmsIntro, ...algorithms1, ...algorithms2, ...algorithms3],
})
