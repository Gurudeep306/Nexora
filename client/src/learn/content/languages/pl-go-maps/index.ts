import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-maps',
  title: 'Maps',
  blurb: 'Lookup with ok, zero values and random order.',
  pages,
  questions,
  algorithms,
})
