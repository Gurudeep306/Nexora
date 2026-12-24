import type { PlUnit } from '../curriculum'

/** The path, stage 8 (docs/languages/PLAN.md §3): its stops in order. */
const stage: PlUnit = {
  id: 'programs',
  order: 8,
  title: 'Real programs',
  summary: 'Splitting code across files, testing it, and building something whole.',
  topics: [
    {
      id: 'pl-modules',
      title: 'Modules and packages',
      blurb: 'Headers, packages, imports and modules, and how a project is laid out.',
    },
    {
      id: 'pl-testing',
      title: 'Testing your code',
      blurb: "Unit tests in each language's standard tool, assertions and test-driven habits.",
    },
    {
      id: 'pl-projects',
      title: 'Three projects',
      blurb: 'An expense tracker, a word counter and a text game, each built in judged steps.',
    },
    {
      id: 'pl-next-language',
      title: 'Your next language',
      blurb: 'A whole program changes language piece by piece: what stays, what is renamed, what is a trap.',
    },
  ],
}
export default stage
