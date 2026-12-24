import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-files',
  title: 'Files with stdio',
  blurb: 'fopen, fgets, fprintf, and checking every call.',
  pages,
  questions,
  algorithms,
})
