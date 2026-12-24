import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { arraysStrings, baseCase, callStack, recursionTree } from './lessons1'
import { chapterTest, cheatsheet, divideConquer, memoisation, tailCalls, toIteration } from './lessons2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { stories } from './stories'

export default assembleTopic({
  id: 'recursion',
  title: 'Recursion',
  blurb: 'The call stack, base cases and trust, recursion trees, recursion on arrays and strings, divide and conquer, tail calls, first memoisation, and turning recursion into iteration, each seen in an animation first.',
  pages: [callStack, baseCase, recursionTree, arraysStrings, divideConquer, tailCalls, memoisation, toIteration, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2, ...questions3],
  codeQuestions,
  algorithms: [...algorithms1, ...algorithms2, ...stories],
})
