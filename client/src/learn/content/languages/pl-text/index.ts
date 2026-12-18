import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { chars, literals, unicode } from './pages1.ts'
import { changing, joining } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-text',
  title: 'Characters and strings',
  blurb: 'Characters and their codes, Unicode and UTF-8, string literals and escapes, joining and formatting, and why strings are immutable in most languages.',
  pages: [chars, unicode, literals, joining, changing],
  questions,
  algorithms,
})
