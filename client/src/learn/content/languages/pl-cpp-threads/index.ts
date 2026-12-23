import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-threads',
  title: 'Threads',
  blurb: 'std::thread, mutexes, atomics and data races.',
  pages,
  questions,
  algorithms,
})
