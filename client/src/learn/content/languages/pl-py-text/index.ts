import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-text',
  title: 'Text, patterns and dates',
  blurb: 're, formatting and datetime.',
  pages,
  questions,
  algorithms,
})
