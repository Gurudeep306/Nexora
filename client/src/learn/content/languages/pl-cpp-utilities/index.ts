import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-utilities',
  title: 'pair, tuple, optional and ranges',
  blurb: 'The small tools modern C++ code leans on.',
  pages,
  questions,
  algorithms,
})
