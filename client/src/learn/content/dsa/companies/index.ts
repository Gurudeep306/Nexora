import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { serviceTests, serviceArraysStrings, productOa } from './pages1'
import { onsiteRounds, revisionPlan, fullMocks, cheatsheet, chapterTest } from './pages2'
import { questions } from './questions'
import { codeQuestions } from './problems'

export default assembleTopic({
  id: 'companies',
  title: 'Company rounds',
  blurb: 'Service-based online tests, product-based online assessments, onsite-style rounds, a 30-day revision plan, and full mock tests.',
  pages: [serviceTests, serviceArraysStrings, productOa, onsiteRounds, revisionPlan, fullMocks, cheatsheet, chapterTest],
  questions,
  codeQuestions,
  algorithms,
})
