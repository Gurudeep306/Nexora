import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { search, slice, split } from './pages1.ts'
import { build, parse } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-strings',
  title: 'Working with strings',
  blurb: 'Searching, slicing, splitting and building strings efficiently in each language, and turning text into numbers safely.',
  pages: [search, slice, split, build, parse],
  questions,
  algorithms,
})
