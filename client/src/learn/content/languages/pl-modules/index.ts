import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-modules',
  title: 'Modules and packages',
  blurb: 'Split a program into files, decide what each one shows, and join them again.',
  pages,
  questions,
  algorithms,
})
