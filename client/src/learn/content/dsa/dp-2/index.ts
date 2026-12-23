import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'

export default assembleTopic({
  id: 'dp-2',
  title: 'Dynamic programming II',
  blurb: 'DP on two strings (LCS, edit distance), palindromes, interval DP, partition DP, stock state machines, and game DP.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3],
})
