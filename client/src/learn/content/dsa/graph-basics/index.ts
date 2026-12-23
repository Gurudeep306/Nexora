import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { bfs, connectedComponents, dfs, storingGraphs, whatIsAGraph } from './pages1'
import { bipartite, chapterTest, cheatsheet, cycles, gridsAsGraphs, multiSourceBfs } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'

export default assembleTopic({
  id: 'graph-basics',
  title: 'Graphs, BFS & DFS',
  blurb: 'Representations, BFS and DFS, connected components, cycle detection, bipartiteness, grids as graphs, and multi-source BFS.',
  pages: [whatIsAGraph, storingGraphs, bfs, dfs, connectedComponents, cycles, bipartite, gridsAsGraphs, multiSourceBfs, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2],
  codeQuestions,
  algorithms,
})
