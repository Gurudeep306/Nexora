import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { dfsTraversals, levelOrder, nodesAndShapes, treeRecursion } from './pages1'
import { diameter, heightDepth, lca, pathSums, views } from './pages2'
import { buildFromTraversals, chapterTest, cheatsheet, morris, serialise } from './pages3'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { scenes } from './scenes'
import { stories } from './stories'

export default assembleTopic({
  id: 'binary-trees',
  title: 'Binary trees',
  blurb: 'Representations, DFS and BFS traversals, height, diameter, views, path sums, LCA, construction from traversals, serialisation and Morris traversal.',
  pages: [
    nodesAndShapes,
    dfsTraversals,
    treeRecursion,
    levelOrder,
    heightDepth,
    diameter,
    views,
    pathSums,
    lca,
    buildFromTraversals,
    serialise,
    morris,
    cheatsheet,
    chapterTest,
  ],
  questions: [...questions1, ...questions2, ...questions3],
  codeQuestions,
  algorithms: [...stories, ...scenes, ...algorithms1, ...algorithms2, ...algorithms3],
})
