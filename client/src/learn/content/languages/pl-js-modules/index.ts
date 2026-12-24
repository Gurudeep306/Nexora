import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-modules',
  title: 'Modules',
  blurb: 'import, export and how files find each other.',
  pages,
  questions,
  algorithms,
})
