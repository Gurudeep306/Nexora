import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { bigO, growthClasses, loops, whyMeasure } from './lessons1'
import { amortized, cases, chapterTest, cheatsheet, estimatingRuntime, recurrences, space } from './lessons2'
import { codeQuestions } from './problems'
import { questions } from './questions'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { questions4 } from './questions4'
import { questions5 } from './questions5'
import { questions6 } from './questions6'
import { stories } from './stories'

export default assembleTopic({
  id: 'complexity',
  title: 'Complexity & Big-O',
  blurb: 'Counting steps, the race of growth rates, Big-O, Ω and Θ, loops and logarithms, reading constraints, best and worst cases, space, amortised cost and recurrences, each seen in an animation first.',
  pages: [whyMeasure, growthClasses, bigO, loops, estimatingRuntime, cases, space, amortized, recurrences, cheatsheet, chapterTest],
  questions: [...questions, ...questions2, ...questions3, ...questions4, ...questions5, ...questions6],
  codeQuestions,
  algorithms: [...algorithms, ...stories],
})
