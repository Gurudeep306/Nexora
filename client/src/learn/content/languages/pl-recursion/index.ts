import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { basics, limits, order, thinking, tree } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-recursion',
  title: 'Recursion',
  blurb: 'A function that hands a smaller problem to itself, the calls that wait on the stack, and when a loop is better.',
  pages: [basics, thinking, order, tree, limits],
  questions,
  algorithms,
})
