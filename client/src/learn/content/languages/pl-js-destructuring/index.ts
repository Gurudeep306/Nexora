import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-destructuring',
  title: 'Spread, rest and destructuring',
  blurb: 'Taking values apart and putting them together.',
  pages,
  questions,
  algorithms,
})
