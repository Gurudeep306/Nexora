import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-grids',
  title: 'Grids and matrices',
  blurb: 'Rows and columns, how a grid sits in memory, and walking it by row or by column.',
  pages,
  questions,
  algorithms,
})
