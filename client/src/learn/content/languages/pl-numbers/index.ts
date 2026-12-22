import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-numbers',
  title: 'Numbers and arithmetic',
  blurb: 'Integer sizes and overflow, floating point and its rounding, integer division and % with negatives, precedence and conversions between number types.',
  pages,
  questions,
  algorithms,
})
