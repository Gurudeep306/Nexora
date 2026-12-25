import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { builders, characters, frequency, palindromes } from './lessons1'
import { chapterTest, cheatsheet, classic, comparing, parsing } from './lessons2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { stories } from './stories'

export default assembleTopic({
  id: 'strings',
  title: 'Strings',
  blurb: 'Characters and encodings, immutability and builders, palindromes, frequency counting and anagrams, parsing, comparing and sorting, and the classic string problems, each seen in an animation first.',
  pages: [characters, builders, palindromes, frequency, parsing, comparing, classic, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2, ...questions3],
  codeQuestions,
  algorithms: [...algorithms, ...stories],
})
