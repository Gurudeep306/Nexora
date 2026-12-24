import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-embedding',
  title: 'Embedding',
  blurb: 'Building types from types, without inheritance.',
  pages,
  questions,
  algorithms,
})
