import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'

// Being written — see client/src/learn/AUTHORING.md.
export default assembleTopic({
  id: 'backtracking',
  title: 'Backtracking',
  blurb: 'Subsets, permutations, combinations, N-queens, Sudoku, word search, and pruning the search tree.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1],
})
