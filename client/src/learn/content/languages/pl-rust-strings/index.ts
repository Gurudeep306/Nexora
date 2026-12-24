import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-strings',
  title: 'String and &str',
  blurb: 'Owned and borrowed text.',
  pages,
  questions,
  algorithms,
})
