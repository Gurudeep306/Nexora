import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { inversions, mergeSort, pivots, quickSort, whyFasterSorts } from './pages1'
import { countingSort, lowerBound, quickselect, radixSort } from './pages2'
import { chapterTest, cheatsheet, sortingTool } from './pages3'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'sorting-advanced',
  title: 'Merge, quick and counting sort',
  blurb: 'Divide and conquer, merging, partitioning schemes, quickselect, counting and radix sort, inversions, and the Ω(n log n) lower bound.',
  pages: [whyFasterSorts, mergeSort, inversions, quickSort, pivots, quickselect, countingSort, radixSort, lowerBound, sortingTool, cheatsheet, chapterTest],
  questions,
  algorithms,
  codeQuestions,
})
