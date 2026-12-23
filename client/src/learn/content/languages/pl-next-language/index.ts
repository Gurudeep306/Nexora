import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-next-language',
  title: 'Your next language',
  blurb: 'A program you know changes language, piece by piece: what stays, what gets a new name, and what is a trap.',
  pages,
  questions,
  algorithms,
})
