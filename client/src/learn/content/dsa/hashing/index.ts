import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { chaining, hashFunctions, loadFactor, openAddressing, setsMaps, whatIsHashing } from './pages1'
import { chapterTest, cheatsheet, frequency, grouping, pitfalls, twoSum } from './pages2'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'hashing',
  title: 'Hashing',
  blurb: 'Hash functions, chaining and open addressing, load factor and rehashing, sets and maps, frequency counting, two sum, grouping by key, and the pitfalls that break hash tables.',
  pages: [
    whatIsHashing,
    hashFunctions,
    chaining,
    openAddressing,
    loadFactor,
    setsMaps,
    frequency,
    twoSum,
    grouping,
    pitfalls,
    cheatsheet,
    chapterTest,
  ],
  questions,
  codeQuestions,
  algorithms,
})
