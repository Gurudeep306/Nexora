import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-queues',
  title: 'ArrayDeque and PriorityQueue',
  blurb: 'Stacks, queues and always taking the smallest.',
  pages,
  questions,
  algorithms,
})
