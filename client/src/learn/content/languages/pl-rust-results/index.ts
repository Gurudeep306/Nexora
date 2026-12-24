import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-results',
  title: 'Option, Result and ?',
  blurb: 'Missing values and errors as ordinary values.',
  pages,
  questions,
  algorithms,
})
