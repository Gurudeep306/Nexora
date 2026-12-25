import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { pages } from './pages'
import { codeQuestions } from './problems'
import { questions } from './questions'
import { scenes } from './scenes'
import { stories } from './stories'

export default assembleTopic({
  id: 'segment-trees',
  title: 'Segment trees, Fenwick & sparse tables',
  blurb: 'Range queries with point and range updates, lazy propagation, Fenwick trees, and sparse tables for static queries.',
  pages,
  questions,
  codeQuestions,
  algorithms: [...stories, ...scenes, ...algorithms1, ...algorithms2],
})
