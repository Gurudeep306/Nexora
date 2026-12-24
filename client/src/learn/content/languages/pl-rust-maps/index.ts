import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-maps',
  title: 'HashMap and BTreeMap',
  blurb: 'Counting and grouping with the entry API.',
  pages,
  questions,
  algorithms,
})
