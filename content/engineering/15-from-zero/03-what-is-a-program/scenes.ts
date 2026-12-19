/*
  The scenes of lesson 15-03 (LESSON-SPEC.md §3, lesson/scene.ts). Four
  scenes play a five-line JavaScript program in jsrun (Live): read as words,
  grouped into a tree, then run a statement at a time (`program`,
  views/time/story.ts). One plays the same sum compiled by hand into the toy
  machine's cells (engines/machine, a Model). No words here: every label is
  in en.md.
*/
import type { MachineAction } from '../../../../client/src/engineering/engines/machine/core/engine.ts'

const lines = (...l: string[]) => `${l.join('\n')}\n`

/** The lesson's program: a function, a value, and a call that works something out first. */
// not-shown: a program's source code, shown as code (it is never translated)
export const PROGRAM = lines('function show(amount) {', "  console.log('You pay ' + amount)", '}', 'let price = 40', 'show(price + 2)')
/** Line 4 uses a name that was never given a value (a mistake found only when line 4 runs). */
// not-shown: a program's source code, shown as code (it is never translated)
export const TYPO = lines("console.log('Hello')", 'let price = 40', 'let tax = 2', 'let total = price + taks', 'console.log(total)')
/** Line 4 is missing its + (a mistake in the grammar, found while reading). */
// not-shown: a program's source code, shown as code (it is never translated)
export const NO_OPERATOR = lines("console.log('Hello')", 'let price = 40', 'let tax = 2', 'let total = price tax', 'console.log(total)')
/** The program with the bracket that closes line 2's call left out. */
// not-shown: a program's source code, shown as code (it is never translated)
export const BRACKET = lines('function show(amount) {', "  console.log('You pay ' + amount", '}', 'let price = 40', 'show(price + 2)')
/** price + 2 by hand on the toy machine: price (40) in cell 13, 2 in cell 14. */
const SUM = ['load 13', 'add 14', 'print', 'stop', 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 2, 0]
const step: MachineAction = { type: 'step' }

export const program = { views: ['read', 'code'], parts: [], program: PROGRAM }
/** stops before line 5 starts: what does it work out first? */
export const programAsk = { views: ['read', 'code'], parts: [], program: PROGRAM, at: 4 }
export const compiled = { views: ['machine'], parts: [], machine: SUM, actions: [step, step, step, step] }
/** stops before line 4 runs */
export const typoAsk = { views: ['read', 'code'], parts: [], program: TYPO, at: 6 }
export const typo = { views: ['read', 'code'], parts: [], program: TYPO }
export const bracket = { views: ['read', 'code'], parts: [], program: BRACKET }
export const noOperator = { views: ['read', 'code'], parts: [], program: NO_OPERATOR }
