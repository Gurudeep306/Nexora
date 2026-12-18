import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { forEach, forLoops, whileLoops } from './pages1.ts'
import { breakContinue, invariants } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-loops',
  title: 'Loops',
  blurb: 'while, do-while, counted for loops, for-each over a collection, break and continue, and loop invariants.',
  pages: [whileLoops, forLoops, forEach, breakContinue, invariants],
  questions,
  algorithms,
})
