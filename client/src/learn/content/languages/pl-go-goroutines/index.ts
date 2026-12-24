import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-goroutines',
  title: 'Goroutines',
  blurb: 'Cheap threads the runtime schedules.',
  pages,
  questions,
  algorithms,
})
