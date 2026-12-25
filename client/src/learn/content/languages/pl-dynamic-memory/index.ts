import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-dynamic-memory',
  title: 'Dynamic memory in C and C++',
  blurb: 'malloc and free, growing a block, new and delete, leaks, dangling pointers and double frees, and the tools that find them.',
  pages,
  questions,
  algorithms,
})
