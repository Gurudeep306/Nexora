/*
  The scenes of lesson 15-01 (LESSON-SPEC.md §3, lesson/scene.ts). Each plays
  the toy machine (engines/machine, a Model): `machine` is what the 16 cells
  hold at the start (an instruction written as words is turned into its
  number), `actions` are the machine's own steps, and `at` the step a
  prediction asks about. No words here: every label is in en.md.
*/
import type { MachineAction } from '../../../../client/src/engineering/engines/machine/core/engine.ts'

const step: MachineAction = { type: 'step' }
const steps = (n: number): MachineAction[] => Array.from({ length: n }, () => step)
const run: MachineAction = { type: 'run' }

/** The first program: take cell 6, add cell 7, put the result in cell 8, show it, stop. */
const sum = ['load 6', 'add 7', 'store 8', 'print', 'stop', 0, 2, 3]
/** The same program with cell 4 changed from stop to "go to cell 0". */
const forever = ['load 6', 'add 7', 'store 8', 'print', 'jump 0', 0, 2, 3]
/** Counts down from cell 9's number to 1; `put` is cell 3, where the broken version stores the new number in the wrong cell. */
const countDown = (put: string) => ['load 9', 'print', 'subtract 10', put, 'ifzero 6', 'jump 0', 'stop', 0, 0, 3, 1]

export const sumSteps = { views: ['machine', 'bytes'], parts: [], machine: sum, actions: steps(5) }
export const sumAgainAsk = { views: ['machine', 'bytes'], parts: [], machine: sum, actions: [...steps(5), { type: 'set', cell: 7, value: 10 }, { type: 'reset' }, run], at: 7 }
export const sumAgain = { views: ['machine', 'bytes'], parts: [], machine: sum, actions: [...steps(5), { type: 'set', cell: 7, value: 10 }, { type: 'reset' }, run] }
export const sumBytes = { views: ['bytes', 'machine'], parts: [], machine: sum, actions: steps(5) }
export const foreverAsk = { views: ['machine', 'bytes'], parts: [], machine: forever, actions: [...steps(5), run], at: 4 }
export const foreverAll = { views: ['machine', 'bytes'], parts: [], machine: forever, actions: [...steps(5), run] }
export const countBroken = { views: ['machine', 'bytes'], parts: [], machine: countDown('store 8'), actions: [...steps(6), run] }
export const countFixed = { views: ['machine', 'bytes'], parts: [], machine: countDown('store 9'), actions: [...steps(6), run] }
