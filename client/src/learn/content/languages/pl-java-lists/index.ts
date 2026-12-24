import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-lists',
  title: 'ArrayList and LinkedList',
  blurb: 'Two lists with the same methods and different costs.',
  pages,
  questions,
  algorithms,
})
