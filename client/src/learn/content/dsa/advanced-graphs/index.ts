import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { bridgesPage, euler, scc, sccUses } from './pages1'
import { chapterTest, cheatsheet, matching, maxFlow, minCut } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'

export default assembleTopic({
  id: 'advanced-graphs',
  title: 'Advanced graphs',
  blurb: 'Strongly connected components and 2-SAT, bridges and articulation points, Euler paths, bipartite matching, maximum flow and minimum cut.',
  pages: [scc, sccUses, bridgesPage, euler, matching, maxFlow, minCut, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2],
  codeQuestions,
  algorithms,
})
