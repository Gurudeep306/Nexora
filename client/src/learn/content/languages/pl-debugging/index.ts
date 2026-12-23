import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { halve, look, message, repeat, tests } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-debugging',
  title: 'Reading errors and debugging',
  blurb: 'One way to find any mistake: read the message, make it happen again, guess, look, fix, and run every test.',
  pages: [message, repeat, look, halve, tests],
  questions,
  algorithms,
})
