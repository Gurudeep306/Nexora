import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-pointers',
  title: 'Pointers',
  blurb: 'Addresses, dereferencing, pointer arithmetic, null, and pointers to arrays and structs.',
  pages,
  questions,
  algorithms,
})
