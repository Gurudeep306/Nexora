import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-generics',
  title: 'Generics',
  blurb: 'Type parameters, bounds, wildcards and erasure.',
  pages,
  questions,
  algorithms,
})
