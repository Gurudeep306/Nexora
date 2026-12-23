import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-inheritance',
  title: 'Inheritance',
  blurb: 'Base and derived classes, and slicing.',
  pages,
  questions,
  algorithms,
})
