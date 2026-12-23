import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-lifecycle',
  title: 'Construct, copy, move, destroy',
  blurb: 'What runs when an object is made, passed, returned and dropped.',
  pages,
  questions,
  algorithms,
})
