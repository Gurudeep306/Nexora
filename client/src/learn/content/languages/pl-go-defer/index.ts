import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-defer',
  title: 'defer, panic and recover',
  blurb: 'Work that runs on the way out.',
  pages,
  questions,
  algorithms,
})
