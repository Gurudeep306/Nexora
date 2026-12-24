import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'
import { algorithms5 } from './algorithms5'
import { brackets, expressions, lifo, monotonicStack } from './pages1'
import { chapterTest, cheatsheet, histogram, minStack, ngeVariants, stackSimulations } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { scenes } from './scenes'
import { stories } from './stories'

export default assembleTopic({
  id: 'stacks',
  title: 'Stacks',
  blurb: 'LIFO, balanced brackets, expressions, monotonic stacks, next greater element, histograms, min-stacks and stack simulations.',
  pages: [lifo, brackets, expressions, monotonicStack, ngeVariants, histogram, minStack, stackSimulations, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2, ...questions3],
  codeQuestions,
  algorithms: [...stories, ...scenes, ...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4, ...algorithms5],
})
