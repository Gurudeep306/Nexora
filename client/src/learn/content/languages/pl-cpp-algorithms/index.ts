import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-algorithms',
  title: 'Algorithms',
  blurb: 'sort, binary search, erase and remove, and writing the comparison.',
  pages,
  questions,
  algorithms,
})
