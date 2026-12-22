import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-if',
  title: 'if, else and switch',
  blurb: 'Branching with if and else, chains, switch and match, and the ternary operator.',
  pages,
  questions,
  algorithms,
})
