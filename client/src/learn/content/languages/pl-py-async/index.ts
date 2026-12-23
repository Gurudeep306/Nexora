import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-async',
  title: 'asyncio, threads and the GIL',
  blurb: 'Three ways to do things at once, and when each helps.',
  pages,
  questions,
  algorithms,
})
