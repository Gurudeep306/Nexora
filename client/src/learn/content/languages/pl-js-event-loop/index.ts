import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-event-loop',
  title: 'The event loop',
  blurb: 'One thread, two queues, and the order things run in.',
  pages,
  questions,
  algorithms,
})
