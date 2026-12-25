import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-c-text',
  title: 'Text: string.h and ctype',
  blurb: 'Copying, comparing and searching C strings, and testing characters.',
  pages,
  questions,
  algorithms,
})
