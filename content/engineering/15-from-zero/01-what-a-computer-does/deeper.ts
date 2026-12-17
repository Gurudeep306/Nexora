/*
  Run checks of lesson 15-01's Go deeper problems (LESSON-SPEC.md §3): each
  gets the learner's answer and says whether it holds. p2's answer is a toy
  machine program, one cell per line ("load 13", or a plain number such as
  "9"), read and run by the toy machine itself (engines/machine), the same
  engine the lesson's stage plays.
*/
import { runProgram } from '../../../../client/src/engineering/engines/machine/core/engine.ts'
import { readProgram } from '../../../../client/src/engineering/engines/machine/core/machine.ts'

/** p2: a program that shows 1, 2, 3 … 9 in that order and then stops by itself (not by the step limit). */
export async function countUp(answer: unknown): Promise<boolean> {
  if (typeof answer !== 'string') return false
  let cells: number[]
  try {
    cells = readProgram(answer)
  } catch {
    return false
  }
  if (!cells.length) return false
  const run = await runProgram(cells)
  return run.reason === 'stop' && run.shown.join(',') === '1,2,3,4,5,6,7,8,9'
}
