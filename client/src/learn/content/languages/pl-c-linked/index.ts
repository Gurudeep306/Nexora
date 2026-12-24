import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-linked',
  title: 'Records that point to records',
  blurb: 'Linked lists and trees built from structs and pointers.',
  pages,
  questions,
  algorithms,
})
