import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { chains, ifElse, switchMatch } from './pages1.ts'
import { clearBranches, ternary } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-if',
  title: 'if, else and switch',
  blurb: 'Branching with if and else, chains, switch and match, and the ternary operator.',
  pages: [ifElse, chains, switchMatch, ternary, clearBranches],
  questions,
  algorithms,
})
