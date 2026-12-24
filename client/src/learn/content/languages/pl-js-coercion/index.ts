import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-coercion',
  title: '== and ===',
  blurb: 'What gets converted, and when.',
  pages,
  questions,
  algorithms,
})
