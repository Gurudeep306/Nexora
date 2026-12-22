import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-maps-sets',
  title: 'Maps and sets',
  blurb: 'Finding a value by its key in one step, keeping one of each, counting, sorted keys, and what makes a good key.',
  pages,
  questions,
  algorithms,
})
