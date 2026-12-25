import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'
import { algorithms5 } from './algorithms5'
import { divisibility, divisorFunctions, fastPower, gcdLcm, modularArithmetic, modularInverse, primes } from './lessons1'
import { chapterTest, cheatsheet, counting, inclusionExclusion, pascalBinomial, pigeonhole, probability } from './lessons2'
import { codeQuestions1 } from './problems1'
import { codeQuestions2 } from './problems2'
import { codeQuestions3 } from './problems3'
import { codeQuestions4 } from './problems4'
import { codeQuestions5 } from './problems5'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { questions4 } from './questions4'
import { questions5 } from './questions5'
import { stories } from './stories'

export default assembleTopic({
  id: 'math',
  title: 'Math for DSA',
  blurb: 'Divisibility, GCD and LCM, primes and sieves, factorisation, modular arithmetic, fast power, modular inverses, counting and binomials, Pascal’s triangle, inclusion–exclusion, the pigeonhole principle and expected value.',
  pages: [
    divisibility,
    gcdLcm,
    primes,
    divisorFunctions,
    modularArithmetic,
    fastPower,
    modularInverse,
    counting,
    pascalBinomial,
    inclusionExclusion,
    pigeonhole,
    probability,
    cheatsheet,
    chapterTest,
  ],
  questions: [...questions1, ...questions2, ...questions3, ...questions4, ...questions5],
  codeQuestions: [...codeQuestions1, ...codeQuestions2, ...codeQuestions3, ...codeQuestions4, ...codeQuestions5],
  algorithms: [...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4, ...algorithms5, ...stories],
})
