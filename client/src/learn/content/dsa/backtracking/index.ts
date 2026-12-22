import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'

// Being written — see client/src/learn/AUTHORING.md.
export default assembleTopic({
  id: 'backtracking',
  title: 'Backtracking',
  blurb: 'Subsets, permutations, combinations, N-queens, Sudoku, word search, and pruning the search tree.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3],
})
