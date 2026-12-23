import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-typing',
  title: 'Type hints',
  blurb: 'Writing types and checking them before the program runs.',
  pages,
  questions,
  algorithms,
})
