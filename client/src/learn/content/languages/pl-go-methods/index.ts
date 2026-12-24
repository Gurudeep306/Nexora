import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-methods',
  title: 'Methods',
  blurb: 'Functions on a type; value and pointer receivers.',
  pages,
  questions,
  algorithms,
})
