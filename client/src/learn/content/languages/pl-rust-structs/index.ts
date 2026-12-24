import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-structs',
  title: 'Structs and impl',
  blurb: 'Fields, methods and associated functions.',
  pages,
  questions,
  algorithms,
})
