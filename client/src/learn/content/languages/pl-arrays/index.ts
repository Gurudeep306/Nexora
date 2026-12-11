import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { fixed, bounds, lists } from './pages1.ts'
import { growth, grid } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-arrays',
  title: 'Arrays and lists',
  blurb: 'Fixed arrays and growable lists (vector, ArrayList, list, slice, Vec), indexing, bounds and how they grow.',
  pages: [fixed, bounds, lists, growth, grid],
  questions,
  algorithms,
})
