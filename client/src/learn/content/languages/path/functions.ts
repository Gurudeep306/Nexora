import type { PlUnit } from '../curriculum'

/** The path, stage 4 (docs/languages/PLAN.md §3): its stops in order. */
const stage: PlUnit = {
  id: 'functions',
  order: 4,
  title: 'Functions',
  summary: 'Naming a piece of work, calling it and getting an answer back; what the call stack does.',
  topics: [
    {
      id: 'pl-functions',
      title: 'Defining and calling functions',
      blurb: 'Parameters and arguments, return values, the call stack frame by frame, overloading and default arguments.',
    },
    {
      id: 'pl-scope',
      title: 'Scope and lifetime',
      blurb: 'Blocks, local and global names, shadowing, and how long a variable lives.',
    },
    {
      id: 'pl-passing',
      title: 'Passing values and references',
      blurb: 'Pass by value, by reference and by sharing: what each language copies when you call a function.',
    },
    {
      id: 'pl-recursion',
      title: 'Recursion',
      blurb: 'A function that calls itself, the base case, the stack drawn frame by frame, and when recursion overflows.',
    },
    {
      id: 'pl-closures',
      title: 'Lambdas and closures',
      blurb: 'Functions as values, anonymous functions, captured variables and higher-order functions.',
    },
  ],
}
export default stage
