import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-collections',
  title: 'deque, Counter and defaultdict',
  blurb: "The collections module's three workhorses.",
  pages,
  questions,
  algorithms,
})
