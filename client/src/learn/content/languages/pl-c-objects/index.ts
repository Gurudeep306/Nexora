import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-objects',
  title: 'Object style in C',
  blurb: 'A struct, its functions, and hiding what is inside.',
  pages,
  questions,
  algorithms,
})
