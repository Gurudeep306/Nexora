import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { lines, numbers, streams } from './pages1.ts'
import { fast, printing } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-input-output',
  title: 'Reading input and printing output',
  blurb: 'Reading lines and numbers from standard input, formatted printing, and fast input for programs judged online.',
  pages: [streams, lines, numbers, printing, fast],
  questions,
  algorithms,
})
