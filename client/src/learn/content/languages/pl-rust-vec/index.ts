import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-vec',
  title: 'Vec and slices',
  blurb: 'A growable list and a borrowed view of it.',
  pages,
  questions,
  algorithms,
})
