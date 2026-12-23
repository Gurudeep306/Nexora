import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-stl',
  title: 'The STL in one picture',
  blurb: 'Containers, iterators and algorithms, and how the three fit together.',
  pages,
  questions,
  algorithms,
})
