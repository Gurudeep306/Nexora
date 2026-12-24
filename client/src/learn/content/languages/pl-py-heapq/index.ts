import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-heapq',
  title: 'heapq and bisect',
  blurb: 'A heap and binary search on plain lists.',
  pages,
  questions,
  algorithms,
})
