import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-smart-pointers',
  title: 'Box, Rc and RefCell',
  blurb: 'Heap values, shared ownership, and changing what is shared.',
  pages,
  questions,
  algorithms,
})
