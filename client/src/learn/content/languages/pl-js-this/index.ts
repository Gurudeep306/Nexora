import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-this',
  title: 'this',
  blurb: 'What it is in each kind of call.',
  pages,
  questions,
  algorithms,
})
