import { assembleTopic } from '../../assemble'
import { algorithmsIntro } from './algorithms-intro'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { lcs, editDistance, palindromes, intervalDp } from './pages1'
import { partitionDp, stockStateMachine, gameDp, cheatsheet, chapterTest } from './pages2'
import { questions } from './questions'
import { codeQuestions } from './problems'

export default assembleTopic({
  id: 'dp-2',
  title: 'Dynamic programming II',
  blurb: 'DP on two strings (LCS, edit distance), palindromes, interval DP, partition DP, stock state machines, and game DP.',
  pages: [lcs, editDistance, palindromes, intervalDp, partitionDp, stockStateMachine, gameDp, cheatsheet, chapterTest],
  questions,
  codeQuestions,
  algorithms: [...algorithmsIntro, ...algorithms1, ...algorithms2, ...algorithms3],
})
