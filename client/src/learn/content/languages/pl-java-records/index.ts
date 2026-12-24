import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-records',
  title: 'Records, enums and sealed types',
  blurb: 'Data classes in a line, fixed choices, and closed families.',
  pages,
  questions,
  algorithms,
})
