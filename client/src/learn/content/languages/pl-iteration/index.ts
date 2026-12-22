import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-iteration',
  title: 'Iterating and transforming',
  blurb: 'What a for-each loop does, two lists side by side, filter, map and reduce, stopping early, and functions that pause.',
  pages,
  questions,
  algorithms,
})
