import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'

export default assembleTopic({
  id: 'queues',
  title: 'Queues & deques',
  blurb: 'FIFO, circular buffers, deques, sliding-window maximum, monotonic queues, and queue-based simulations.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4],
})
