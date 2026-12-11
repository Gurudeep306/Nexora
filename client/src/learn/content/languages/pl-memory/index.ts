import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { stack, heap, objects } from './pages1.ts'
import { cleanup, depth } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-memory',
  title: 'Stack and heap',
  blurb: 'What lives on the stack and what on the heap, values against objects, how each language frees memory, and how deep calls can go.',
  pages: [stack, heap, objects, cleanup, depth],
  questions,
  algorithms,
})
