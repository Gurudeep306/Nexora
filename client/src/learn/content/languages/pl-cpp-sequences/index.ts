import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-sequences',
  title: 'vector, deque, list and array',
  blurb: 'The sequence containers and what each operation costs.',
  pages,
  questions,
  algorithms,
})
