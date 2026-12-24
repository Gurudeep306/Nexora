import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-unions',
  title: 'Unions, enums and typedef',
  blurb: 'One place for several types, named constants, and new names for types.',
  pages,
  questions,
  algorithms,
})
