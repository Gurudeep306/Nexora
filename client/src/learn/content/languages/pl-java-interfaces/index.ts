import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-interfaces',
  title: 'Interfaces and abstract classes',
  blurb: 'Promises a class makes, and sharing part of an answer.',
  pages,
  questions,
  algorithms,
})
