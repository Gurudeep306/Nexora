import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { maps, sets, counting } from './pages1.ts'
import { ordered, keys } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-maps-sets',
  title: 'Maps and sets',
  blurb: 'Hash maps and sets, ordered versions, counting and grouping, and what makes a good key.',
  pages: [maps, sets, counting, ordered, keys],
  questions,
  algorithms,
})
