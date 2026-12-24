import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-sorting',
  title: 'Comparable and Comparator',
  blurb: 'A natural order, and any other order.',
  pages,
  questions,
  algorithms,
})
