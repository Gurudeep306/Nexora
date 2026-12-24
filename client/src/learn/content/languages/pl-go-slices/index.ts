import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-go-slices',
  title: 'Slices',
  blurb: 'A view on an array: length, capacity, append and sharing.',
  pages,
  questions,
  algorithms,
})
