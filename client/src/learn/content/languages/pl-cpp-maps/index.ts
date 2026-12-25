import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-maps',
  title: 'map, set and the unordered ones',
  blurb: 'Ordered trees and hash tables, side by side.',
  pages,
  questions,
  algorithms,
})
