import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-ownership',
  title: 'Ownership',
  blurb: 'One owner per value, moves, and drop.',
  pages,
  questions,
  algorithms,
})
