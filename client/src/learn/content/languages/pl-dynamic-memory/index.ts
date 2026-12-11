import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { malloc, grow, objects } from './pages1.ts'
import { bugs, tools } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-dynamic-memory',
  title: 'Dynamic memory in C and C++',
  blurb: 'malloc and free, growing a block, new and delete, leaks, dangling pointers and double frees, and the tools that find them.',
  pages: [malloc, grow, objects, bugs, tools],
  questions,
  algorithms,
})
