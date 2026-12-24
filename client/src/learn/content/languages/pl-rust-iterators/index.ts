import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-iterators',
  title: 'Iterators',
  blurb: 'Lazy chains that cost nothing extra.',
  pages,
  questions,
  algorithms,
})
