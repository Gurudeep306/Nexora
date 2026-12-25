import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { attempt, quiet, refuse, way } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-errors',
  title: 'Exceptions and error values',
  blurb: 'What to do when a call can’t do its job: catch it, hand it on, refuse bad input, and never hide it.',
  pages: [attempt, way, refuse, quiet],
  questions,
  algorithms,
})
