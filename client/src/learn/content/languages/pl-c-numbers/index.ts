import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-numbers',
  title: 'Maths, limits, time and random',
  blurb: 'The numeric headers: what each offers and where it ends.',
  pages,
  questions,
  algorithms,
})
