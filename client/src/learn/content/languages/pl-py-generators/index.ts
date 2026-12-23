import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-generators',
  title: 'Generators',
  blurb: 'Functions that pause: yield, and values made on demand.',
  pages,
  questions,
  algorithms,
})
