import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-itertools',
  title: 'itertools and functools',
  blurb: 'Lazy building blocks, caching and partial functions.',
  pages,
  questions,
  algorithms,
})
