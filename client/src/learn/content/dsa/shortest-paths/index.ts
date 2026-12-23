import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { bellmanFord, bfsDistances, dijkstra, zeroOneBfs } from './pages1'
import { chapterTest, cheatsheet, dagPaths, floydWarshall, stateGraphs } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'

export default assembleTopic({
  id: 'shortest-paths',
  title: 'Shortest paths',
  blurb: 'Dijkstra, Bellman-Ford, 0-1 BFS, Floyd–Warshall, shortest paths in DAGs, and negative cycles.',
  pages: [bfsDistances, dijkstra, zeroOneBfs, bellmanFord, floydWarshall, dagPaths, stateGraphs, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2],
  codeQuestions,
  algorithms,
})
