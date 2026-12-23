import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { copies, enums, lists, record } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-structs',
  title: 'Records and enums',
  blurb: 'Grouping fields into one value, copying or sharing it, lists of records, and naming a fixed set of choices.',
  pages: [record, copies, lists, enums],
  questions,
  algorithms,
})
