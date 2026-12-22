import type { PlUnit } from '../curriculum'

/** The path, stage 1 (docs/languages/PLAN.md §3): its stops in order. */
const stage: PlUnit = {
  id: 'start',
  order: 1,
  title: 'Start',
  summary: 'Your first program, and how code becomes something a computer runs.',
  topics: [
    {
      id: 'pl-first-program',
      title: 'Your first program',
      blurb: 'How source code runs (compiled, interpreted, a virtual machine), main, printing, comments, statements and the errors you will see first.',
    },
  ],
}
export default stage
