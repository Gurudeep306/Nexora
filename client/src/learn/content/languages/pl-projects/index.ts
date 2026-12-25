import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-projects',
  title: 'Three projects',
  blurb: 'An expense tracker, a word counter and a game on a map. Each grows in six steps, and your own code goes along.',
  pages,
  questions,
  algorithms,
})
