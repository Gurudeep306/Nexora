import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-conditions',
  title: 'Booleans and conditions',
  blurb: 'true and false, comparison and logical operators, short-circuiting, truthiness and the bugs it hides.',
  pages,
  questions,
  algorithms,
})
