import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { address, arithmetic, nullptrs } from './pages1.ts'
import { structs, constref } from './pages2.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-pointers',
  title: 'Pointers',
  blurb: 'Addresses and dereferencing, pointer arithmetic over arrays, null and dangling pointers, pointers to structs, const and references.',
  pages: [address, arithmetic, nullptrs, structs, constref],
  questions,
  algorithms,
})
