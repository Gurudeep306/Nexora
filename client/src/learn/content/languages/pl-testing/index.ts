import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-testing',
  title: 'Testing your code',
  blurb: 'Tests that guard a program while it changes: which ones to write, when, and with which tool.',
  pages,
  questions,
  algorithms,
})
