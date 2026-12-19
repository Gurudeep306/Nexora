/*
  Run checks of lesson 15-02's Go deeper problems (LESSON-SPEC.md §3): each
  gets the learner's answer and says whether it holds. p2's answer is a toy
  machine program, read and run by the toy machine itself (engines/machine),
  the same engine the lesson's stage plays.
*/
import { runProgram } from '../../../../client/src/engineering/engines/machine/core/engine.ts'
import { readProgram } from '../../../../client/src/engineering/engines/machine/core/machine.ts'

/** The whole numbers in an answer, in order: "224, 164, 134" or "224 164 134". */
const numbers = (answer: unknown): number[] | null => {
  if (typeof answer !== 'string') return null
  const parts = answer.trim().split(/[\s,]+/).filter(Boolean)
  if (!parts.length || parts.some((p) => !/^\d+$/.test(p))) return null
  return parts.map(Number)
}

/** p1: the three bytes UTF-8 writes for आ (U+0906), in order. */
export function aaBytes(answer: unknown): boolean {
  return numbers(answer)?.join(' ') === '224 164 134'
}

/** p2: a program that shows 72 and then 105 (the bytes of "Hi") and stops by itself. */
export async function showHi(answer: unknown): Promise<boolean> {
  if (typeof answer !== 'string') return false
  let cells: number[]
  try {
    cells = readProgram(answer)
  } catch {
    return false
  }
  if (!cells.length) return false
  const run = await runProgram(cells)
  return run.reason === 'stop' && run.shown.join(',') === '72,105'
}

/** p3: the largest number UTF-8 may write (U+10FFFF, 1,114,111), as a number or as U+10FFFF. */
export function largestPoint(answer: unknown): boolean {
  if (typeof answer === 'number') return answer === 0x10ffff
  if (typeof answer !== 'string') return false
  const a = answer.trim().toLowerCase().replace(/[\s,_]/g, '')
  if (/^(u\+|0x)?10ffff$/.test(a)) return true
  return /^\d+$/.test(a) && Number(a) === 0x10ffff
}
