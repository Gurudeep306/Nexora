import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'

export default assembleTopic({
  id: 'bst',
  title: 'Binary search trees',
  blurb: 'Search, insert, delete, successor, validation, k-th smallest, range queries, and balancing (AVL rotations, red-black overview).',
  pages: [],
  questions: [],
  algorithms: [...algorithms1],
})
