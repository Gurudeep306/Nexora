import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-classes',
  title: 'Classes and objects',
  blurb: 'Members, constructors, access and const.',
  pages,
  questions,
  algorithms,
})
