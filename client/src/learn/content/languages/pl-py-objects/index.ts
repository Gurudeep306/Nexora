import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-objects',
  title: 'The object model',
  blurb: 'Everything is an object: names, identity, reference counts and garbage collection.',
  pages,
  questions,
  algorithms,
})
