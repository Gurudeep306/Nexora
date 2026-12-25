import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-inheritance',
  title: 'Inheritance, super and the MRO',
  blurb: 'The order Python searches classes in, walked step by step.',
  pages,
  questions,
  algorithms,
})
