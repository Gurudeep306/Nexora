import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-promises',
  title: 'Promises, async and await',
  blurb: 'Work that finishes later, written in order.',
  pages,
  questions,
  algorithms,
})
