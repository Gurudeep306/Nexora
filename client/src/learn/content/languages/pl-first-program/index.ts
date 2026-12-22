import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-first-program',
  title: 'Your first program',
  blurb: 'How source code runs (compiled, interpreted, a virtual machine), main, printing, comments, statements and the errors you will see first.',
  pages,
  questions,
  algorithms,
})
