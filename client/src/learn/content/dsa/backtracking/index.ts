import { assembleTopic } from '../../assemble'
import { algorithmsIntro } from './algorithms-intro'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { chooseExplore, combinations, permutations, subsets } from './pages1'
import { chapterTest, cheatsheet, gridsAndStrings, nQueens, pruning, sudoku } from './pages2'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'backtracking',
  title: 'Backtracking',
  blurb: 'Choose, explore, un-choose: subsets, permutations, combinations and target sums, N-queens, Sudoku, word search, and pruning the search tree.',
  pages: [chooseExplore, subsets, permutations, combinations, nQueens, sudoku, gridsAndStrings, pruning, cheatsheet, chapterTest],
  questions,
  codeQuestions,
  algorithms: [...algorithmsIntro, ...algorithms1, ...algorithms2, ...algorithms3],
})
