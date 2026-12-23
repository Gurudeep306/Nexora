import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'

export default assembleTopic({
  id: 'heaps',
  title: 'Heaps & priority queues',
  blurb: 'Array-backed heaps, sift up and down, build-heap in O(n), heapsort, top-k, k-way merge, and running medians.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1, ...algorithms2],
})
