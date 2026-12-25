import { assembleTopic } from '../../assemble'
import { algorithms } from './algorithms'
import { fixedWindow, variableWindow, windowMap, whatIsASlidingWindow } from './pages1'
import { chapterTest, cheatsheet, countingWindows, matchWindow, windowMaximum } from './pages2'
import { codeQuestions } from './problems'
import { questions } from './questions'

export default assembleTopic({
  id: 'sliding-window',
  title: 'Sliding window',
  blurb: 'Fixed windows, grow-and-shrink windows, windows with a hash map, anagram and minimum-window matching, counting subarrays (at most k, exactly k) and the window maximum with a monotonic deque.',
  pages: [
    whatIsASlidingWindow,
    fixedWindow,
    variableWindow,
    windowMap,
    matchWindow,
    countingWindows,
    windowMaximum,
    cheatsheet,
    chapterTest,
  ],
  questions,
  algorithms,
  codeQuestions,
})
