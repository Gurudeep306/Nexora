import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-text',
  title: 'strings, strconv and fmt',
  blurb: 'Searching, converting and printing.',
  pages,
  questions,
  algorithms,
})
