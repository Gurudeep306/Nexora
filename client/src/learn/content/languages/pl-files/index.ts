import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { close, lines, missing, write } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-files',
  title: 'Files and cleaning up',
  blurb: 'Opening, reading, writing and closing files, with the close still running after an error.',
  pages: [write, lines, close, missing],
  questions,
  algorithms,
})
