import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { disjointSets, fastDsu, kruskal, prim } from './pages1'
import { chapterTest, cheatsheet, connectivity, mstProperties } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'

export default assembleTopic({
  id: 'mst-dsu',
  title: 'MST & union-find',
  blurb: 'Union-find with path compression and union by size, Kruskal, Prim, what a minimum spanning tree knows, and connectivity problems.',
  pages: [disjointSets, fastDsu, kruskal, prim, mstProperties, connectivity, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2],
  codeQuestions,
  algorithms,
})
