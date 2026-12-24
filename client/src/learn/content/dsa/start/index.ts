import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { dryRuns, howThisCourseWorks, pseudocode, readingAProblem, whatIsAnAlgorithm } from './pages1'
import { chapterTest, cheatsheet, firstJudgedProblem, howToPractise, loopsAndPatterns, toolkit } from './pages2'
import { codeQuestions } from './problems'
import { questions } from './questions'
import { stories } from './stories'

export default assembleTopic({
  id: 'start',
  title: 'Start here',
  blurb: 'What an algorithm is, dry runs, pseudocode, reading a problem, your first judged problem, the toolkit in your language, patterns, and how to practise.',
  pages: [
    howThisCourseWorks,
    whatIsAnAlgorithm,
    dryRuns,
    pseudocode,
    readingAProblem,
    firstJudgedProblem,
    toolkit,
    loopsAndPatterns,
    howToPractise,
    cheatsheet,
    chapterTest,
  ],
  questions,
  codeQuestions,
  algorithms: [...algorithms1, ...algorithms2, ...stories],
})
