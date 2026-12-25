import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { kSum, oppositeEnds, pairSum, sameDirection, whatAreTwoPointers } from './pages1'
import { chapterTest, cheatsheet, merging, partitioning, water } from './pages2'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'two-pointers',
  title: 'Two pointers',
  blurb: 'Opposite ends and same direction, pair sums on sorted data, 3-sum and k-sum, partitioning and the Dutch flag, merging sorted lists, and the water problems.',
  pages: [
    whatAreTwoPointers,
    oppositeEnds,
    sameDirection,
    pairSum,
    kSum,
    partitioning,
    merging,
    water,
    cheatsheet,
    chapterTest,
  ],
  questions,
  codeQuestions,
  algorithms,
})
