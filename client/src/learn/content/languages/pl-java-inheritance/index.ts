import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-inheritance',
  title: 'Inheritance',
  blurb: 'extends, super, overriding and dynamic dispatch.',
  pages,
  questions,
  algorithms,
})
