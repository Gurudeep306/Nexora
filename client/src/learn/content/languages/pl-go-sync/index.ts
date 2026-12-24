import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-sync',
  title: 'select, sync and context',
  blurb: 'Waiting on several things, locking, and stopping in time.',
  pages,
  questions,
  algorithms,
})
