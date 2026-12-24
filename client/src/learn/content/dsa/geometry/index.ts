import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'
import { scenes } from './stories'
import { orientation, segments, vectors } from './pages1'
import { chapterTest, cheatsheet, hull, pairs, polygons } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'

export default assembleTopic({
  id: 'geometry',
  title: 'Geometry',
  blurb: 'Points and vectors, cross product and orientation, segment intersection, polygon area, point in polygon, convex hull and closest pair.',
  pages: [vectors, orientation, segments, polygons, hull, pairs, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2, ...questions3],
  codeQuestions,
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4, ...scenes],
})
