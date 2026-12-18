import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { division, integers } from './pages1.ts'
import { conversions, floats, operators } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-numbers',
  title: 'Numbers and arithmetic',
  blurb: 'Integer sizes and overflow, floating point and its rounding, integer division and % with negatives, precedence and conversions between number types.',
  pages: [integers, division, floats, operators, conversions],
  questions,
  algorithms,
})
