import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-protocols',
  title: 'ABCs and protocols',
  blurb: 'Saying what an object must be able to do.',
  pages,
  questions,
  algorithms,
})
