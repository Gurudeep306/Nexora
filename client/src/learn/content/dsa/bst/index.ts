import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { bstRule, deletePage, searchInsert, successor, validate } from './pages1'
import { avl, buildBst, chapterTest, cheatsheet, kthRange, orderedSets, redBlack } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { scenes } from './scenes'
import { stories } from './stories'

export default assembleTopic({
  id: 'bst',
  title: 'Binary search trees',
  blurb: 'Search, insert, delete, successor, validation, k-th smallest, range queries, and balancing (AVL rotations, red-black overview).',
  pages: [
    bstRule,
    searchInsert,
    deletePage,
    successor,
    validate,
    kthRange,
    buildBst,
    avl,
    redBlack,
    orderedSets,
    cheatsheet,
    chapterTest,
  ],
  questions: [...questions1, ...questions2],
  codeQuestions,
  algorithms: [...stories, ...scenes, ...algorithms1, ...algorithms2],
})
