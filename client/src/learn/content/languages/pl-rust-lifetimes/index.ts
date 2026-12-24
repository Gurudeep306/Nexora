import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-lifetimes',
  title: 'Lifetimes',
  blurb: 'How long a reference may live, and when to write it down.',
  pages,
  questions,
  algorithms,
})
