import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-borrowing',
  title: 'Borrowing',
  blurb: "Many readers or one writer, and the borrow checker's messages.",
  pages,
  questions,
  algorithms,
})
