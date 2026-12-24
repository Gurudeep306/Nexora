import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-prototypes',
  title: 'Prototypes',
  blurb: 'The chain a property lookup walks.',
  pages,
  questions,
  algorithms,
})
