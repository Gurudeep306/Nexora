import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-text',
  title: 'Building and matching text',
  blurb: 'StringBuilder, formatting and regular expressions.',
  pages,
  questions,
  algorithms,
})
