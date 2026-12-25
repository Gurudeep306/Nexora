import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { pages } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-py-dataclasses',
  title: 'Properties and dataclasses',
  blurb: 'Less writing for classes that hold data.',
  pages,
  questions,
  algorithms,
})
