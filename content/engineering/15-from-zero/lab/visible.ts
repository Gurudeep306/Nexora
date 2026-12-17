/*
  The lab's visible tests: run in the browser while the learner works, for
  fast feedback. They never decide a pass (RISKS.md R46): the hidden tests on
  the server do. A toy machine program is plain text, so each test reads the
  learner's file and runs it on the toy machine itself.
*/
import { runProgram } from '../../../../client/src/engineering/engines/machine/core/engine.ts'
import { readProgram } from '../../../../client/src/engineering/engines/machine/core/machine.ts'

type Call = (module: string, exportName: string, args: unknown[]) => Promise<unknown>

/** Whether the program in `file`, with these cells set, shows exactly `want` once and stops by itself. */
async function shows(files: Readonly<Record<string, string>>, file: string, inputs: Record<number, number>, want: number): Promise<boolean> {
  let cells: number[]
  try {
    cells = readProgram(files[file] ?? '')
  } catch {
    return false
  }
  const run = await runProgram(cells, inputs)
  return run.reason === 'stop' && run.shown.length === 1 && run.shown[0] === want
}

export async function sumOfTen(_call: Call, files: Readonly<Record<string, string>>): Promise<boolean> {
  return shows(files, 'sum.txt', { 14: 10 }, 55)
}

export async function threeTimesFour(_call: Call, files: Readonly<Record<string, string>>): Promise<boolean> {
  return shows(files, 'multiply.txt', { 14: 3, 15: 4 }, 12)
}
