import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { basics, thinking, order } from './pages1.ts'
import { tree, limits } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-recursion',
  title: 'Recursion',
  blurb: 'A function that calls itself, the base case, the stack drawn frame by frame, and when recursion overflows.',
  pages: [basics, thinking, order, tree, limits],
  questions,
  algorithms,
})
