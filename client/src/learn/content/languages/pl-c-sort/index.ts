import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-sort',
  title: 'Sorting and searching',
  blurb: 'qsort, bsearch and the function pointers they take.',
  pages,
  questions,
  algorithms,
})
