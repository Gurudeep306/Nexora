import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-channels',
  title: 'Channels',
  blurb: 'Values handed from one goroutine to another.',
  pages,
  questions,
  algorithms,
})
