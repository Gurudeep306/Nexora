import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { dags, dfsOrder, kahn } from './pages1'
import { chapterTest, cheatsheet, longestPath, schedule } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'

export default assembleTopic({
  id: 'topo',
  title: 'Topological sort',
  blurb: 'DAGs, Kahn’s algorithm, DFS ordering, cycle detection, scheduling, and longest paths in DAGs.',
  pages: [dags, kahn, dfsOrder, schedule, longestPath, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2],
  codeQuestions,
  algorithms,
})
