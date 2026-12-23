import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-files',
  title: 'Files, JSON and CSV',
  blurb: 'pathlib, json and csv.',
  pages,
  questions,
  algorithms,
})
