import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'

export default assembleTopic({
  id: 'dp-1',
  title: 'Dynamic programming I',
  blurb: 'From recursion to DP, states and transitions, memo or table, 1D DP, grid paths, the knapsack family, and the longest increasing subsequence.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3],
})
