import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-structs',
  title: 'Struct layout and padding',
  blurb: 'How fields sit in memory, and why a struct can be bigger than its parts.',
  pages,
  questions,
  algorithms,
})
