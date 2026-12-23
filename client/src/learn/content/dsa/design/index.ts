import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'

export default assembleTopic({
  id: 'design',
  title: 'Design problems',
  blurb: 'Thinking in APIs: LRU and LFU caches, iterators, a hash map from scratch, rate limiters, time-based stores, feeds and leaderboards.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4],
})
