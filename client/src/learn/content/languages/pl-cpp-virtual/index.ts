import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-virtual',
  title: 'Virtual calls and the vtable',
  blurb: 'How a call finds the right function while the program runs.',
  pages,
  questions,
  algorithms,
})
