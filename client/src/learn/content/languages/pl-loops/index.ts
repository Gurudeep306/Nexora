import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-loops',
  title: 'Loops',
  blurb: 'Do it again, and know when to stop: while, for, for-each, break and continue.',
  pages,
  questions,
  algorithms,
})
