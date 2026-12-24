import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-arrays',
  title: 'Array methods',
  blurb: 'map, filter, reduce, sort, slice, splice and which ones change the array.',
  pages,
  questions,
  algorithms,
})
