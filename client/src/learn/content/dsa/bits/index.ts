import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { binary, masks, operators, shifts } from './lessons1'
import { chapterTest, cheatsheet, countingBits, subsets, tricks, xorTricks } from './lessons2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { stories } from './stories'

export default assembleTopic({
  id: 'bits',
  title: 'Bit manipulation',
  blurb: 'Binary and two’s complement, AND, OR, XOR and NOT, shifts, masks, XOR tricks, counting bits, subsets as bitmasks, and the bit tricks interviewers love, each seen in an animation first.',
  pages: [binary, operators, shifts, masks, xorTricks, countingBits, subsets, tricks, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2, ...questions3],
  codeQuestions,
  algorithms: [...algorithms1, ...algorithms2, ...stories],
})
