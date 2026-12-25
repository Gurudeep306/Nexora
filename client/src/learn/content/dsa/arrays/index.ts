import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { dynamicArrays, insertDelete, reverseRotate, searching, traversal, whatIsAnArray } from './lessons1'
import { chapterTest, cheatsheet, indexAsHash, kadane, majorityVote, twoD } from './lessons2'
import { codeQuestions } from './problems'
import { questions as questions1 } from './questions'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { questions4 } from './questions4'
import { questions5 } from './questions5'
import { questions6 } from './questions6'
import { stories } from './stories'

export default assembleTopic({
  id: 'arrays',
  title: 'Arrays',
  blurb: 'What an array is in memory, traversal, insert and delete, linear search, reverse and rotate, dynamic arrays, in-place tricks, Kadane, majority vote and matrices, each seen in an animation first.',
  pages: [whatIsAnArray, traversal, insertDelete, searching, reverseRotate, dynamicArrays, indexAsHash, kadane, majorityVote, twoD, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2, ...questions3, ...questions4, ...questions5, ...questions6],
  codeQuestions,
  algorithms: [...algorithms, ...stories],
})
