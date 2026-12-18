import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { values, references, sharing } from './pages1.ts'
import { readonly, strings } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-passing',
  title: 'Passing values and references',
  blurb: 'Pass by value, by reference and by sharing: what each language copies when you call a function.',
  pages: [values, references, sharing, readonly, strings],
  questions,
  algorithms,
})
