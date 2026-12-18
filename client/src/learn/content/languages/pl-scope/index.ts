import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { blocks, globals, shadowing } from './pages1.ts'
import { lifetime, lookup } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-scope',
  title: 'Scope and lifetime',
  blurb: 'Blocks, local and global names, shadowing, and how long a variable lives.',
  pages: [blocks, globals, shadowing, lifetime, lookup],
  questions,
  algorithms,
})
