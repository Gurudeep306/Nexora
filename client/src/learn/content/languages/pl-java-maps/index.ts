import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-maps',
  title: 'Maps and sets',
  blurb: 'HashMap, TreeMap and their sets; equals and hashCode.',
  pages,
  questions,
  algorithms,
})
