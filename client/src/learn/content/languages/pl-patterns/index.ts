import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-patterns',
  title: 'Nested loops and patterns',
  blurb: 'A loop inside a loop: rows, columns, and the rule that links them.',
  pages,
  questions,
  algorithms,
})
