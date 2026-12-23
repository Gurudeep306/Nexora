import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-operators',
  title: 'Operator overloading',
  blurb: 'Giving your types +, ==, << and [].',
  pages,
  questions,
  algorithms,
})
