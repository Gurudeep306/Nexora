import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-generics',
  title: 'Generics',
  blurb: 'One function for many types.',
  pages,
  questions,
  algorithms,
})
