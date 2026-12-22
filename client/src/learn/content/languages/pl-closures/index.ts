import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { binding, capture, higher, lambdas, values } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-closures',
  title: 'Functions as values',
  blurb: 'Functions handed over like numbers, written in place, and carrying their own variables along.',
  pages: [values, lambdas, capture, binding, higher],
  questions,
  algorithms,
})
