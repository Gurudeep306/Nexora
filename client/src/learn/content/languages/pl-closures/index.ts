import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { values, lambdas, capture } from './pages1.ts'
import { binding, higher } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-closures',
  title: 'Lambdas and closures',
  blurb: 'Functions as values, anonymous functions, captured variables and higher-order functions.',
  pages: [values, lambdas, capture, binding, higher],
  questions,
  algorithms,
})
