import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-dunder',
  title: 'Special methods',
  blurb: 'How len(x), x + y and for work on your own types.',
  pages,
  questions,
  algorithms,
})
