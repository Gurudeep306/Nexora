import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-threads',
  title: 'Threads',
  blurb: 'Send, Sync, channels, Arc and Mutex.',
  pages,
  questions,
  algorithms,
})
