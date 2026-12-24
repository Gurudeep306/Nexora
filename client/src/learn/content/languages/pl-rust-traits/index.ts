import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-traits',
  title: 'Traits',
  blurb: 'Shared behaviour, default methods and derive.',
  pages,
  questions,
  algorithms,
})
