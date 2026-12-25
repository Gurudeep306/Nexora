import { assembleTopic } from '../../assemble.ts'
import { algorithms } from './algorithms.ts'
import { blocksPage, globalsPage, lifetimePage, lookupPage, shadowingPage } from './pages.ts'
import { questions } from './questions.ts'

export default assembleTopic({
  id: 'pl-scope',
  title: 'Scope and lifetime',
  blurb: 'Where a name can be used, names shared by a whole program, two variables with one name, and how long a value lives.',
  pages: [blocksPage, globalsPage, shadowingPage, lifetimePage, lookupPage],
  questions,
  algorithms,
})
