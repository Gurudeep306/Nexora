import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { anatomy, runs } from './pages1.ts'
import { errors, layout, printing } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-first-program',
  title: 'Your first program',
  blurb: 'How source code runs (compiled, interpreted, a virtual machine), main, printing, comments, statements and the errors you will see first.',
  pages: [runs, anatomy, printing, layout, errors],
  questions,
  algorithms,
})
