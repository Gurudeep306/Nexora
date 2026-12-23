import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'

// Placeholder until this topic is written — see client/src/learn/AUTHORING.md.
export default assembleTopic({
  id: 'dp-3',
  title: 'Dynamic programming III',
  blurb: 'Bitmask DP, digit DP, DP on trees and DAGs, and optimisations: monotonic queue, divide and conquer, and convex hull trick.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4],
})
