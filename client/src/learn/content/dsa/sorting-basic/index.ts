import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { bubbleSort, insertionSort, selectionSort, whySort } from './pages1'
import { chapterTest, cheatsheet, comparators, stability } from './pages2'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'sorting-basic',
  title: 'Elementary sorts',
  blurb: 'Bubble, selection, insertion — invariants, stability, adaptivity, custom comparators, and when an O(n²) sort is the right one.',
  pages: [whySort, bubbleSort, selectionSort, insertionSort, stability, comparators, cheatsheet, chapterTest],
  questions,
  algorithms,
  codeQuestions,
})
