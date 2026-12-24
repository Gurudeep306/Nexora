import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-threads',
  title: 'Threads and virtual threads',
  blurb: 'Executors, locks, races and a million cheap threads.',
  pages,
  questions,
  algorithms,
})
