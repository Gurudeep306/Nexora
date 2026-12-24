import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-exceptions',
  title: 'Checked and unchecked exceptions',
  blurb: 'What the compiler makes you handle, and why.',
  pages,
  questions,
  algorithms,
})
