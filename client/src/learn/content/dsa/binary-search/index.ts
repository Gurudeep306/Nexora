import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { bounds, halving, invariant, rotated } from './pages1'
import { answer, matrix, real, twoArrays } from './pages2'
import { chapterTest, cheatsheet } from './pages3'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'binary-search',
  title: 'Binary search',
  blurb: 'Halving sorted arrays, lower and upper bounds, the invariant template, rotated arrays, search on the answer, real values, matrices and two sorted arrays.',
  pages: [halving, bounds, invariant, rotated, answer, real, matrix, twoArrays, cheatsheet, chapterTest],
  questions,
  algorithms,
  codeQuestions,
})
