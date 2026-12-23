import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-maps',
  title: 'Map, Set and WeakMap',
  blurb: 'Keyed collections beyond plain objects.',
  pages,
  questions,
  algorithms,
})
