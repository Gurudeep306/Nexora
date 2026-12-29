/*
  The whole machine: four instructions of N16 on a processor with a pipeline, a TLB, a cache, paged memory, a disk
  with DMA and a screen. `run` gives everything that happens, in order, with its time; `path` follows one address.
  Checked by a second engine, content/gate-notes/_checks/coa/_whole.py.

  Words of 16 bits, pages of 4096 words, cache blocks of 16 words. Times in ns.
*/
export const TIME = { cycle: 1, memory: 100, trap: 2_000, disk: 8_000_000, back: 2_000 }
export const PAGE = 4096
export const BLOCK = 16
export const hex = (v: number, n = 4) => v.toString(16).toUpperCase().padStart(n, '0')

export type Op = 'LOAD' | 'ADDI' | 'STORE' | 'OUT'
export interface Line { op: Op; text: string; writes?: number; reads: number[]; address?: number }
/** R5 holds 0x3000. */
export const PROGRAM: Line[] = [
  { op: 'LOAD', text: 'LOAD R1, 8(R5)', writes: 1, reads: [5], address: 0x3008 },
  { op: 'ADDI', text: 'ADDI R2, R1, 5', writes: 2, reads: [1] },
  { op: 'STORE', text: 'STORE R2, 9(R5)', reads: [2, 5], address: 0x3009 },
  { op: 'OUT', text: 'OUT R2', reads: [2] },
]
export const START = 0x0400
export const STAGES = ['F', 'D', 'X', 'M', 'W'] as const
export type Stage = (typeof STAGES)[number]

/* ------------------------------------------------ one address */

export interface Path { possible: boolean; tlb: boolean; page: boolean; cache: boolean; /** Trips to memory, and the time after the first cycle. */ memory: number; disk: number; ns: number }
/** What one address costs, for each answer to: in the TLB? in memory? in the cache? */
export function path(tlb: boolean, page: boolean, cache: boolean): Path {
  const possible = page || (!tlb && !cache)
  // The table is read again when the instruction is repeated after a page fault, and the new page is not in the cache.
  const memory = page ? (tlb ? 0 : 1) + (cache ? 0 : 1) : 3
  const disk = page ? 0 : 1
  return { possible, tlb, page, cache, memory, disk, ns: TIME.cycle + memory * TIME.memory + disk * (TIME.trap + TIME.disk + TIME.back) }
}

/* ------------------------------------------------ the pipeline */

/** Who is in which stage in each cycle, when every access hits. A value goes forward from M to X, so only a LOAD makes the next line wait. */
export function schedule(code: Line[]): (Partial<Record<Stage, number>> & { bubble?: boolean })[] {
  const out: (Partial<Record<Stage, number>> & { bubble?: boolean })[] = []
  let now: Partial<Record<Stage, number>> = { F: 0 }
  let next = 1
  while (Object.keys(now).length) {
    out.push(now)
    const { F, D, X, M } = now
    const wait = D !== undefined && X !== undefined && code[X].op === 'LOAD' && code[D].reads.includes(code[X].writes ?? -1)
    const then: Partial<Record<Stage, number>> & { bubble?: boolean } = {}
    if (M !== undefined) then.W = M
    if (X !== undefined) then.M = X
    if (wait) {
      then.D = D
      if (F !== undefined) then.F = F
      then.bubble = true
    } else {
      if (D !== undefined) then.X = D
      if (F !== undefined) then.D = F
      if (next < code.length) then.F = next++
    }
    if (!Object.keys(then).filter((k) => k !== 'bubble').length) break
    now = then
  }
  return out
}

/* ------------------------------------------------ the whole run */

export interface State {
  stages: Partial<Record<Stage, number>>
  pc: number
  r1?: number
  r2?: number
  /** page → frame, in the TLB and in the table; undefined in the table: on the disk. */
  tlb: Map<number, number>
  table: Map<number, number | undefined>
  /** Block numbers (address / 16) and whether they are newer than memory. */
  cache: Map<number, boolean>
  screen?: number
  /** Nobody, this program, the operating system or another one has the processor. */
  runs: 'program' | 'system' | 'other'
}
export type Kind = 'start' | 'tlb-miss' | 'table' | 'cache-miss' | 'block' | 'hit' | 'cycle' | 'bubble' | 'absent' | 'trap' | 'order' | 'other' | 'dma' | 'interrupt' | 'again' | 'forward' | 'write' | 'out' | 'end'
export interface Event { kind: Kind; /** Whose access it is: an instruction or data. */ of?: 'code' | 'data'; line?: number; address?: number; real?: number; takes: number; at: number; after: State }

const FREE = 5
export const DATA: Record<number, number> = { 0x3008: 30 }

export function run(): Event[] {
  const s: State = { stages: {}, pc: START, tlb: new Map(), table: new Map([[0, 2], [3, undefined]]), cache: new Map(), runs: 'program' }
  const out: Event[] = []
  let at = 0
  const happen = (kind: Kind, takes = 0, more: Partial<Event> = {}) => {
    at += takes
    out.push({ kind, takes, at, ...more, after: { ...s, stages: { ...s.stages }, tlb: new Map(s.tlb), table: new Map(s.table), cache: new Map(s.cache) } })
  }
  /** Gives false when the page is on the disk. */
  const reach = (of: 'code' | 'data', line: number, address: number, write = false): boolean => {
    const page = Math.floor(address / PAGE)
    const about = { of, line, address }
    let frame = s.tlb.get(page)
    if (frame === undefined) {
      happen('tlb-miss', 0, about)
      frame = s.table.get(page)
      if (frame === undefined) { happen('absent', TIME.memory, about); return false }
      s.tlb.set(page, frame)
      happen('table', TIME.memory, about)
    }
    const real = frame * PAGE + (address % PAGE)
    const block = Math.floor(real / BLOCK)
    if (!s.cache.has(block)) {
      happen('cache-miss', 0, { ...about, real })
      s.cache.set(block, false)
      happen('block', TIME.memory, { ...about, real })
    } else if (write) {
      s.cache.set(block, true)
      happen('write', 0, { ...about, real })
    } else happen('hit', 0, { ...about, real })
    return true
  }
  happen('start')
  const cycles = schedule(PROGRAM)
  let from = 0
  let again = false
  for (let c = from; c < cycles.length; c++) {
    const { bubble, ...stages } = cycles[c]
    const [old, was] = [s.stages, c ? cycles[c - 1] : undefined]
    s.stages = stages
    if (stages.W !== undefined && PROGRAM[stages.W].op === 'LOAD') s.r1 = DATA[0x3008]
    if (stages.M !== undefined && PROGRAM[stages.M].op === 'ADDI') s.r2 = (s.r1 ?? 0) + 5
    if (stages.F !== undefined && stages.F !== old.F) s.pc = START + stages.F
    const loaded = stages.X !== undefined && PROGRAM[stages.X].op === 'ADDI' && stages.W !== undefined
    happen(bubble ? 'bubble' : loaded ? 'forward' : 'cycle', TIME.cycle)
    if (stages.F !== undefined && stages.F !== was?.F) reach('code', stages.F, START + stages.F)
    const m = stages.M
    if (m !== undefined && PROGRAM[m].address !== undefined && !reach('data', m, PROGRAM[m].address, PROGRAM[m].op === 'STORE')) {
      if (again) throw new Error('the page must be there now')
      s.stages = {}
      s.pc = START + m
      s.runs = 'system'
      happen('trap', 0, { line: m, address: PROGRAM[m].address })
      happen('order', TIME.trap, { address: PROGRAM[m].address })
      s.runs = 'other'
      happen('other')
      happen('dma', TIME.disk, { address: PROGRAM[m].address, real: FREE * PAGE })
      s.runs = 'system'
      happen('interrupt', 0)
      s.table.set(Math.floor(PROGRAM[m].address / PAGE), FREE)
      s.runs = 'program'
      happen('again', TIME.back, { line: m })
      // The same line once more, from its fetch.
      again = true
      from = m
      c = -1
      continue
    }
    if (m !== undefined && PROGRAM[m].op === 'OUT') { s.screen = s.r2; happen('out', 0, { line: m }) }
  }
  s.stages = {}
  happen('end')
  return out
}

/* ------------------------------------------------ an average instruction */

/** Shares from 0 to 1. `clock` in GHz, `ns` for one trip to memory. */
export interface Machine {
  clock: number
  ns: number
  /** Branches among all instructions, the share that goes wrong, and the cycles lost then. */
  branches?: number
  wrong?: number
  lost?: number
  /** Loads and stores among all instructions; loads whose value is needed by the very next line, among all instructions. */
  data: number
  used?: number
  /** The share of accesses that miss in the cache. */
  codeMiss: number
  dataMiss: number
}
export type Fix = 'none' | 'branches' | 'clock' | 'misses'
export const FIXES: Fix[] = ['none', 'branches', 'clock', 'misses']
export const improve = (m: Machine, fix: Fix): Machine =>
  fix === 'branches' ? { ...m, wrong: 0 } : fix === 'clock' ? { ...m, clock: m.clock * 2 } : fix === 'misses' ? { ...m, codeMiss: m.codeMiss / 2, dataMiss: m.dataMiss / 2 } : m

const percent = (v: number) => `${+(v * 100).toFixed(3)}%`
const whole = (v: number) => +v.toFixed(6)
/** CPI put together, one cause after the other. */
export function cost(m: Machine) {
  const trip = whole(m.ns * m.clock)
  const { branches = 0, wrong = 0, lost = 0, used = 0 } = m
  const parts = [
    { id: 'base' as const, cycles: 1, title: 'One cycle for the work itself', why: 'A full pipeline finishes one instruction in every cycle. Everything that follows is waiting.' },
    { id: 'branches' as const, cycles: whole(branches * wrong * lost), title: 'Branches that went the wrong way', why: `${percent(branches)} of the instructions are branches, ${percent(wrong)} of these go wrong, and each costs ${lost} cycles: ${whole(branches)} × ${whole(wrong)} × ${lost}.` },
    { id: 'loads' as const, cycles: whole(used), title: 'A load, and its value is needed at once', why: `This happens in ${percent(used)} of all instructions and costs one bubble, as in the run above.` },
    { id: 'code' as const, cycles: whole(m.codeMiss * trip), title: 'Instructions that are not in the cache', why: `Every instruction is fetched once, and ${percent(m.codeMiss)} of the fetches miss. A trip takes ${m.ns} ns, which is ${trip} cycles.` },
    { id: 'data' as const, cycles: whole(m.data * m.dataMiss * trip), title: 'Data that is not in the cache', why: `Only ${percent(m.data)} of the instructions touch data, and ${percent(m.dataMiss)} of these accesses miss: ${whole(m.data)} × ${whole(m.dataMiss)} × ${trip}.` },
  ]
  const cpi = whole(parts.reduce((s, p) => s + p.cycles, 0))
  return { parts, cpi, ns: whole(cpi / m.clock) }
}
