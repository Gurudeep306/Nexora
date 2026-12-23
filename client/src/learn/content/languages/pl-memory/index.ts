import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { cleanup, depth, heap, objects, stack } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-memory',
  title: 'Stack and heap',
  blurb: 'What lives on the stack and what on the heap, sharing against copying, how each language frees memory, and how deep calls can go.',
  pages: [stack, heap, objects, cleanup, depth],
  questions,
  algorithms,
})
