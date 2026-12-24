import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-collections',
  title: 'The collections family tree',
  blurb: 'Collection, List, Set, Queue and Map, and which class to pick.',
  pages,
  questions,
  algorithms,
})
