import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-interfaces',
  title: 'Interfaces',
  blurb: 'Satisfied without saying so.',
  pages,
  questions,
  algorithms,
})
