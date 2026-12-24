import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-gc',
  title: 'Escape analysis and garbage collection',
  blurb: 'What goes on the heap, and how it is freed.',
  pages,
  questions,
  algorithms,
})
