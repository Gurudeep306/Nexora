import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-decorators',
  title: 'Decorators',
  blurb: 'Wrapping a function in another one.',
  pages,
  questions,
  algorithms,
})
