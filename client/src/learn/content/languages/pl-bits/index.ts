import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-bits',
  title: 'Bits and bitwise operators',
  blurb: 'Numbers as rows of bits: and, or, xor, not, shifts, and the masks built from them.',
  pages,
  questions,
  algorithms,
})
