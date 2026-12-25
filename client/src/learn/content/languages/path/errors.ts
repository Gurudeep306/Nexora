import type { PlUnit } from '../curriculum'

/** The path, stage 7 (docs/languages/PLAN.md §3): its stops in order. */
const stage: PlUnit = {
  id: 'errors',
  order: 7,
  title: 'When things go wrong',
  summary: 'Reading errors, finding bugs, and programs that cope with failure.',
  topics: [
    {
      id: 'pl-debugging',
      title: 'Reading errors and debugging',
      blurb: 'Taking an error message apart, breakpoints, and finding the line that is wrong.',
    },
    {
      id: 'pl-errors',
      title: 'Exceptions and error values',
      blurb: 'try and catch, error returns, Result and Option, and when to use each.',
    },
    {
      id: 'pl-files',
      title: 'Files and cleaning up',
      blurb: 'Opening, reading, writing and closing files, with the close still running after an error.',
    },
  ],
}
export default stage
