import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-rust-dyn',
  title: 'Trait objects',
  blurb: 'Choosing the method while the program runs.',
  pages,
  questions,
  algorithms,
})
