import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { solvingRoutine, patternRecognition, talking } from './pages1'
import { testing, complexityTalk, mixedSets } from './pages2'
import { timedMocks, cheatsheet, chapterTest } from './pages3'
import { questions } from './questions'
import { codeQuestions } from './problems'

export default assembleTopic({
  id: 'interview',
  title: 'Interview playbook',
  blurb: 'A solving routine, pattern recognition across the whole course, talking while you code, testing, talking about cost, mixed problem sets and timed mocks.',
  pages: [solvingRoutine, patternRecognition, talking, testing, complexityTalk, mixedSets, timedMocks, cheatsheet, chapterTest],
  questions,
  codeQuestions,
  algorithms,
})
