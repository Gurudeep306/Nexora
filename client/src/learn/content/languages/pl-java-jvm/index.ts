import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-java-jvm',
  title: 'The JVM and garbage collection',
  blurb: 'Bytecode, the JIT compiler, and how unused objects are found.',
  pages,
  questions,
  algorithms,
})
