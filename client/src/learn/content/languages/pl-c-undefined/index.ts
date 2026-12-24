import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-undefined',
  title: 'Undefined behaviour',
  blurb: 'What the standard leaves open, what compilers do with it, and the tools that catch it.',
  pages,
  questions,
  algorithms,
})
