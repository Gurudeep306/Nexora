import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'

// Being written: see docs/dsa/PLAN.md and docs/dsa/LESSON-FORMAT.md.
export default assembleTopic({
  id: 'geometry',
  title: 'Geometry',
  blurb: 'Points and vectors, cross product and orientation, segment intersection, polygon area, point in polygon, convex hull and closest pair.',
  pages: [],
  questions: [],
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3],
})
