import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-raii',
  title: 'RAII and smart pointers',
  blurb: 'Objects that clean up after themselves: unique_ptr, shared_ptr and the rule of zero.',
  pages,
  questions,
  algorithms,
})
