import type { PlUnit } from '../curriculum'

/** The path, stage 3 (docs/languages/PLAN.md §3): its stops in order. */
const stage: PlUnit = {
  id: 'decide',
  order: 3,
  title: 'Decide and repeat',
  summary: 'Conditions, branches and loops: the shapes every algorithm is built from.',
  topics: [
    {
      id: 'pl-conditions',
      title: 'Booleans and conditions',
      blurb: 'true and false, comparison and logical operators, short-circuiting, truthiness and the bugs it hides.',
    },
    {
      id: 'pl-if',
      title: 'if, else and switch',
      blurb: 'Branching with if and else, chains, switch and match, and the ternary operator.',
    },
    {
      id: 'pl-loops',
      title: 'Loops',
      blurb: 'while, do-while, counted for loops, for-each over a collection, break and continue, and loop invariants.',
    },
    {
      id: 'pl-patterns',
      title: 'Nested loops and patterns',
      blurb: 'A loop inside a loop: rows, columns, and the rule that links them.',
    },
  ],
}
export default stage
