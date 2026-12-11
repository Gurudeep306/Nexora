import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { protocol, generators, comprehensions } from './pages1.ts'
import { pipelines, combine } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-iteration',
  title: 'Iterating and transforming',
  blurb: 'How for-each loops really work, generators, comprehensions, lazy pipelines, and zip, enumerate and sorting by a key.',
  pages: [protocol, generators, comprehensions, pipelines, combine],
  questions,
  algorithms,
})
