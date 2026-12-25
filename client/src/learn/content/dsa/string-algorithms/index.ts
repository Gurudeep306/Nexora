import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { scenes } from './stories'
import { bordersPeriods, kmp, zFunction } from './pages1'
import { manacher, rollingHash } from './pages2'
import { ahoCorasick, chapterTest, cheatsheet, suffixArray } from './pages3'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { questions4 } from './questions4'

export default assembleTopic({
  id: 'string-algorithms',
  title: 'String algorithms',
  blurb: 'KMP and the prefix function, borders and periods, the Z-function, rolling hashes, Manacher, suffix arrays with LCP, and Aho–Corasick.',
  pages: [kmp, bordersPeriods, zFunction, rollingHash, manacher, suffixArray, ahoCorasick, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2, ...questions3, ...questions4],
  codeQuestions,
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3, ...scenes],
})
