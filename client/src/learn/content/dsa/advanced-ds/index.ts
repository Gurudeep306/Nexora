import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'
import { scenes } from './stories'
import { binaryLifting, mo, sqrtDecomposition } from './pages1'
import { persistentSegmentTree, treap } from './pages2'
import { centroid, chapterTest, cheatsheet, heavyLight } from './pages3'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { questions4 } from './questions4'

export default assembleTopic({
  id: 'advanced-ds',
  title: 'Advanced data structures',
  blurb: 'Binary lifting and LCA, square-root blocks, Mo’s algorithm, persistent segment trees, treaps, heavy-light and centroid decomposition.',
  pages: [binaryLifting, sqrtDecomposition, mo, persistentSegmentTree, treap, heavyLight, centroid, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2, ...questions3, ...questions4],
  codeQuestions,
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4, ...scenes],
})
