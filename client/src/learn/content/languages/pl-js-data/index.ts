import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-js-data',
  title: 'JSON, dates and regular expressions',
  blurb: 'The data formats every page handles.',
  pages,
  questions,
  algorithms,
})
