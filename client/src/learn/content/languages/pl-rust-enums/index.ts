import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-enums',
  title: 'Enums and match',
  blurb: 'Variants that carry data, and handling every case.',
  pages,
  questions,
  algorithms,
})
