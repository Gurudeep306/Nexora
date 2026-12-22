import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-input-output',
  title: 'Reading input and printing output',
  blurb: 'Reading lines and numbers from standard input, formatted printing, and fast input for programs judged online.',
  pages,
  questions,
  algorithms,
})
