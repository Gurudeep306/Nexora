import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { buildHeap, heapRule, heapsort, priorityQueues, sift } from './pages1'
import { chapterTest, cheatsheet, kWayMerge, runningMedian, scheduling, topK } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { scenes } from './scenes'
import { stories } from './stories'

export default assembleTopic({
  id: 'heaps',
  title: 'Heaps & priority queues',
  blurb: 'Array-backed heaps, sift up and down, build-heap in O(n), heapsort, top-k, k-way merge, and running medians.',
  pages: [
    heapRule,
    sift,
    buildHeap,
    heapsort,
    priorityQueues,
    topK,
    kWayMerge,
    runningMedian,
    scheduling,
    cheatsheet,
    chapterTest,
  ],
  questions: [...questions1, ...questions2],
  codeQuestions,
  algorithms: [...stories, ...scenes, ...algorithms1, ...algorithms2],
})
