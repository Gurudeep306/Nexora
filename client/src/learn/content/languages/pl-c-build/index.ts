import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-build',
  title: 'Preprocessor, headers and make',
  blurb: 'From many files to one program: include, define, object files and make.',
  pages,
  questions,
  algorithms,
})
