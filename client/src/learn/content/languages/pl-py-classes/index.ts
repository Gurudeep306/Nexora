import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-classes',
  title: 'Classes and objects',
  blurb: '__init__, self, attributes on the class and on the object.',
  pages,
  questions,
  algorithms,
})
