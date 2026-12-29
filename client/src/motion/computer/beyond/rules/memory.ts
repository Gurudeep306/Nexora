/*
  Computer Organisation, beyond: a plane of magnetic cores (1953 to the 1970s), and how the caches of several cores
  agree on one line of memory (MESI). No drawing here.
*/

/* --------------------------------------------------------------- cores */

export interface CoreRead {
  value: 0 | 1
  /** The rings that feel half the current: the rest of the row and the column. They do not flip. */
  half: [row: number, col: number][]
  /** Reading drives the ring to 0. Only a ring that held 1 flips, and that pulse is the answer. */
  flipped: boolean
  /** The plane right after the read, before the value is written back. */
  after: (0 | 1)[][]
}
/** Half the current on one row wire, half on one column wire: only the ring where they cross feels enough to flip. */
export function readCore(plane: (0 | 1)[][], row: number, col: number): CoreRead {
  const value = plane[row]?.[col]
  if (value === undefined) throw new Error('There is no ring at that place.')
  const half: [number, number][] = []
  plane.forEach((r, i) => r.forEach((_, j) => (i === row) !== (j === col) && half.push([i, j])))
  return { value, half, flipped: value === 1, after: plane.map((r, i) => r.map((v, j) => (i === row && j === col ? 0 : v))) }
}

/* ---------------------------------------------------------------- MESI */

/** Modified: only here, and memory is old. Exclusive: only here, as in memory. Shared: perhaps in others too. Invalid: not here. */
export type State = 'M' | 'E' | 'S' | 'I'
export interface Shared {
  states: State[]
  /** The value in each cache; meaningless where the state is I. */
  values: number[]
  memory: number
}
export interface Event {
  core: number
  /** Left out for a read. */
  write?: number
}
export interface Told {
  after: Shared
  value: number
  /** What was said on the shared wires. Nothing at all for a hit that needs nobody. */
  bus: ('read' | 'read to own' | 'invalidate' | 'write back')[]
  from: 'own cache' | 'other cache' | 'memory'
}
export const fresh = (cores: number, memory = 0): Shared => ({ states: Array<State>(cores).fill('I'), values: Array<number>(cores).fill(0), memory })

export function access(now: Shared, e: Event): Told {
  const s: Shared = { states: [...now.states], values: [...now.values], memory: now.memory }
  const { core, write } = e
  const mine = s.states[core]
  if (mine === undefined) throw new Error('There is no such core.')
  const bus: Told['bus'] = []
  let from: Told['from'] = 'own cache'
  if (mine === 'I') {
    bus.push(write === undefined ? 'read' : 'read to own')
    const owner = s.states.indexOf('M')
    const holder = s.states.findIndex((x) => x !== 'I')
    if (owner >= 0) {
      s.memory = s.values[owner]
      bus.push('write back')
    }
    from = holder >= 0 ? 'other cache' : 'memory'
    s.values[core] = s.memory
    s.states[core] = holder >= 0 ? 'S' : 'E'
    if (holder >= 0) s.states = s.states.map((x) => (x === 'I' ? 'I' : 'S'))
  }
  if (write !== undefined) {
    if (mine === 'S') bus.push('invalidate')
    s.states = s.states.map((_, i) => (i === core ? 'M' : 'I'))
    s.values[core] = write
  }
  return { after: s, value: s.values[core], bus, from }
}
