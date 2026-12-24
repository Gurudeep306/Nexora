import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-sorting',
  title: 'Sorting and searching',
  blurb: 'Your own order, stable sorts, binary search.',
  pages,
  questions,
  algorithms,
})
