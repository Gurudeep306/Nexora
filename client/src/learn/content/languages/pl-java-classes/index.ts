import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-classes',
  title: 'Classes and objects',
  blurb: 'Fields, constructors, methods, this and static.',
  pages,
  questions,
  algorithms,
})
