import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { greedy, insert, merging, whatIsAnInterval } from './pages1'
import { compress, rooms, sweep } from './pages2'
import { chapterTest, cheatsheet } from './pages3'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'intervals',
  title: 'Intervals & sweep line',
  blurb: 'Merging and inserting intervals, greedy choices by end time, meeting rooms and maximum overlap, events and the sweep line, and coordinate compression.',
  pages: [whatIsAnInterval, merging, insert, greedy, rooms, sweep, compress, cheatsheet, chapterTest],
  questions,
  algorithms,
  codeQuestions,
})
