import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { callStack, define, defaultsPage, overloading, params } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-functions',
  title: 'Defining and calling functions',
  blurb: 'Parameters and arguments, return values, the call stack frame by frame, overloading and default arguments.',
  pages: [define, params, callStack, overloading, defaultsPage],
  questions,
  algorithms,
})
