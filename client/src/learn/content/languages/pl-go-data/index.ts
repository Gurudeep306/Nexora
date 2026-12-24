import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-data',
  title: 'io, time and JSON',
  blurb: 'Readers and writers, durations, and encoding structs.',
  pages,
  questions,
  algorithms,
})
