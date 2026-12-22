import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-strings',
  title: 'Working with strings',
  blurb: 'Searching, slicing, splitting and building text, and turning it into numbers safely.',
  pages,
  questions,
  algorithms,
})
