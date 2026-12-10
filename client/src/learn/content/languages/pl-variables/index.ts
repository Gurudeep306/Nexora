import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { declare, idea } from './pages1.ts'
import { constants, names, types } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-variables',
  title: 'Variables, values and types',
  blurb: 'A variable is a named box in memory: declaring, assigning and reassigning, static and dynamic typing, type inference, constants and naming rules.',
  pages: [idea, declare, types, constants, names],
  questions,
  algorithms,
})
