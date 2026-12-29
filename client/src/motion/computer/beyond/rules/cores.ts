/*
  Large and small cores: who does which task, how long it takes and what it costs. The two speeds and powers are the
  size measured on Apple's M1 family (docs/gate/coa/BEYOND.md, `ecore`): two small cores do about the work of a large
  one for about a fifth of the power. A core with nothing to do sleeps and costs nothing here.
*/
export type Kind = 'large' | 'small'
export const KINDS: Record<Kind, { speed: number; watt: number }> = { large: { speed: 1, watt: 1 }, small: { speed: 0.5, watt: 0.1 } }
export interface Task { id: string; name: string; /** Seconds on a large core. */ work: number; /** Somebody looks at the screen and waits. */ waited: boolean }
export const TASKS: Task[] = [
  { id: 'open', name: 'Open a photo', work: 2, waited: true },
  { id: 'mail', name: 'Fetch mail', work: 1, waited: false },
  { id: 'edit', name: 'Sharpen it', work: 4, waited: true },
  { id: 'save', name: 'Back up files', work: 6, waited: false },
  { id: 'find', name: 'Index for search', work: 4, waited: false },
]
export interface Run { task: Task; kind: Kind; core: number; from: number; to: number; joule: number }

/** Four cores of each kind; tasks start at once while there is a free core of their kind, in the order of the list. */
export function assign(tasks: Task[], kindOf: (t: Task) => Kind, cores = 4): Run[] {
  const free: Record<Kind, number[]> = { large: Array(cores).fill(0), small: Array(cores).fill(0) }
  return tasks.map((task) => {
    const kind = kindOf(task)
    const core = free[kind].indexOf(Math.min(...free[kind]))
    const from = free[kind][core]
    const to = from + task.work / KINDS[kind].speed
    free[kind][core] = to
    return { task, kind, core, from, to, joule: (to - from) * KINDS[kind].watt }
  })
}
export const PLANS = {
  large: { name: 'All on large cores', kindOf: (): Kind => 'large' },
  small: { name: 'All on small cores', kindOf: (): Kind => 'small' },
  mixed: { name: 'Large for you, small for the rest', kindOf: (t: Task): Kind => (t.waited ? 'large' : 'small') },
}
/** How long the person waits, when everything is done, and the energy. */
export const sums = (runs: Run[]) => ({ wait: Math.max(0, ...runs.filter((r) => r.task.waited).map((r) => r.to)), end: Math.max(...runs.map((r) => r.to)), joule: runs.reduce((n, r) => n + r.joule, 0) })
/** Energy used up to second t. */
export const spent = (runs: Run[], t: number) => runs.reduce((n, r) => n + Math.max(0, Math.min(t, r.to) - r.from) * KINDS[r.kind].watt, 0)
