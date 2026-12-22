import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-variables',
  title: 'Variables, values and types',
  blurb: 'A variable is a named box in memory: declaring, assigning and reassigning, static and dynamic typing, type inference, constants and naming rules.',
  pages,
  questions,
  algorithms,
})
