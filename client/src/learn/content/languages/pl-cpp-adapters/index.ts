import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-adapters',
  title: 'stack, queue and priority_queue',
  blurb: 'Three containers built on others.',
  pages,
  questions,
  algorithms,
})
