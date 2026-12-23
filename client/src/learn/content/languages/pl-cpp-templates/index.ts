import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-cpp-templates',
  title: 'Templates',
  blurb: 'Code the compiler writes for each type.',
  pages,
  questions,
  algorithms,
})
