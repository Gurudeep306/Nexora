import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-objects',
  title: 'Objects',
  blurb: 'Properties, methods, copying and comparing.',
  pages,
  questions,
  algorithms,
})
