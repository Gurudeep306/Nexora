import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-streams',
  title: 'Streams and Optional',
  blurb: 'Pipelines over collections, and values that may be missing.',
  pages,
  questions,
  algorithms,
})
