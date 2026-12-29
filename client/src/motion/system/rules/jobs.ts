/* The reader's own processes: one line each, "P1 0 5" or "P1 0 3,2,1 2". Read here, run by the scheduler the notes were checked with. */
import { checkInput, type Algo, type Options, type ProcIn } from '../../../gate/notes/labs/schedLogic.ts'

export const MOST = 6
/** Name, arrival, CPU time (or CPU,I/O,CPU…), and where it counts a priority. */
export function readJobs(text: string, prio = false, most = MOST): ProcIn[] {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  if (!lines.length) throw new Error('Write one line for each process: its name, when it arrives, how long it needs.')
  if (lines.length > most) throw new Error(`This picture has room for ${most} processes.`)
  return lines.map((l) => {
    const [name, at, bursts, priority, ...rest] = l.replace(/\s*,\s*/g, ',').split(/\s+/)
    if (bursts === undefined || rest.length || (prio ? priority === undefined : priority !== undefined)) throw new Error(`“${l}”: write the name, the arrival${prio ? ', the CPU time and the priority, like P1 0 5 2' : ' and the CPU time, like P1 0 5'}.`)
    const nums = [at, ...bursts.split(','), priority ?? '0']
    if (nums.some((n) => !/^\d{1,2}$/.test(n))) throw new Error(`“${l}”: use whole numbers up to 99.`)
    if (name.length > 3) throw new Error(`“${name}” is too long for a card; use up to 3 letters.`)
    return { name, arrival: Number(at), bursts: bursts.split(',').map(Number), priority: Number(priority ?? 0) }
  })
}

/** Refuses, in one sentence, what the scheduler or the picture cannot take. */
export function check(procs: ProcIn[], algo: Algo, opt: Options, span = 60): void {
  const [wrong] = checkInput(procs, algo, opt)
  if (wrong) throw new Error(wrong)
  const time = Math.max(...procs.map((p) => p.arrival)) + procs.reduce((a, p) => a + p.bursts.reduce((x, y) => x + y, 0), 0)
  if (time > span) throw new Error(`Together they need up to ${time} units of time; the picture has room for ${span}.`)
}
