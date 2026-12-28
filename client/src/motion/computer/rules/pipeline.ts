/*
  What a pipeline does, without any drawing: when each instruction is in each
  stage, who depends on whom, clocks, shared units, reservation tables and
  branch prediction. A second engine in Python (_checks/coa/_pipeline.py) works
  tick by tick; tests/computer-pipeline.test.js compares both.
*/

export type Kind = 'alu' | 'load' | 'store' | 'branch'
export interface Instr {
  /** As it was written. */
  text: string
  op: string
  kind: Kind
  /** The register it writes, and those it reads, in the order of the text. */
  writes?: string
  reads: string[]
  /** Cycles in a stage, where it is not 1. */
  cycles: Record<string, number>
}

export interface Machine {
  stages: string[]
  /** Where registers are read, where results are made (a load makes its own in `mem`), and where they are written. */
  read: string
  work: string
  mem: string
  write: string
  /** A result goes straight to the stage `work` of a later instruction. */
  forward: boolean
  /** A register is written in the first half of a cycle and can be read in the second half. */
  split: boolean
  /** The next instruction is fetched only after this stage of a branch. */
  decide?: string
  /** One memory for instructions and data: no fetch while a LOAD or STORE uses it. */
  oneMemory: boolean
  /** Whoever has finished a stage waits beside it; without them it blocks the stage. */
  buffers: boolean
}
export const FIVE: Machine = { stages: ['IF', 'ID', 'EX', 'ME', 'WB'], read: 'ID', work: 'EX', mem: 'ME', write: 'WB', forward: false, split: true, oneMemory: false, buffers: false }

export interface Row {
  start: Record<string, number>
  end: Record<string, number>
  /** Why it could not enter a stage at once, by the stage it waited for. */
  why: Record<string, { cause: 'value' | 'stage' | 'memory' | 'branch'; from: number; reg?: string }>
}

/** The last instruction before `i` that writes `reg`. */
export const producer = (code: Instr[], i: number, reg: string) => {
  for (let j = i - 1; j >= 0; j--) if (code[j].writes === reg) return j
  return -1
}

/** The first and the last cycle of every instruction in every stage. Instructions stay in order. */
export function schedule(code: Instr[], m: Machine): Row[] {
  const rows: Row[] = []
  const last = m.stages.length - 1
  code.forEach((c, i) => {
    const row: Row = { start: {}, end: {}, why: {} }
    const before = rows[i - 1]
    m.stages.forEach((s, k) => {
      // The earliest cycle: right after the stage before, or in the first cycle of all.
      const free = k ? row.end[m.stages[k - 1]] + 1 : before ? before.start[s] + 1 : 1
      let at = free
      const wait = (until: number, cause: Row['why'][string]['cause'], from: number, reg?: string) => {
        if (until <= at) return
        at = until
        row.why[s] = { cause, from, reg }
      }
      if (before) wait(m.buffers || k === last ? before.end[s] + 1 : before.start[m.stages[k + 1]], 'stage', i - 1)
      for (const reg of c.reads) {
        const j = producer(code, i, reg)
        if (j < 0) continue
        const p = rows[j]
        if (m.forward) {
          if (s === m.work) wait(p.end[code[j].kind === 'load' && m.stages.includes(m.mem) ? m.mem : m.work] + 1, 'value', j, reg)
        } else if (s === m.read) wait(m.split ? p.start[m.write] : p.end[m.write] + 1, 'value', j, reg)
      }
      if (!k) {
        if (m.decide) code.slice(0, i).forEach((b, j) => b.kind === 'branch' && wait(rows[j].end[m.decide!] + 1, 'branch', j))
        if (m.oneMemory) {
          const busy = rows.map((r, j) => ({ j, from: r.start[m.mem], to: m.buffers ? r.end[m.mem] : r.start[m.stages[m.stages.indexOf(m.mem) + 1]] - 1 })).filter((b) => ['load', 'store'].includes(code[b.j].kind))
          for (let hit = busy.find((b) => at >= b.from && at <= b.to); hit; hit = busy.find((b) => at >= b.from && at <= b.to)) wait(hit.to + 1, 'memory', hit.j)
        }
      }
      row.start[s] = at
      row.end[s] = at + (c.cycles[s] ?? 1) - 1
    })
    rows.push(row)
  })
  return rows
}
export const total = (rows: Row[]) => Math.max(...rows.flatMap((r) => Object.values(r.end)))

/* ------------------------------------------------------------- programs */

const THREE = ['ADD', 'SUB', 'AND', 'OR', 'SLT', 'MUL', 'DIV']
const HELP = 'Write one instruction a line, such as: ADD R1, R2, R3 or LOAD R1, 4(R2)'

/** Reads the instructions of N16, and MUL, DIV and BRANCH of past questions. `cycles`: "MUL" to its cycles in the stage `unit`. */
export function parse(source: string, cycles: Record<string, number> = {}, unit = 'EX'): Instr[] {
  const out: Instr[] = []
  for (const raw of source.split('\n')) {
    const text = raw.replace(/^\s*\w+:/, '').trim().replace(/\s+/g, ' ').toUpperCase()
    if (!text) continue
    const op = text.split(' ')[0]
    const rest = text.slice(op.length).trim()
    const regs = rest.match(/\bR\d{1,2}\b/g) ?? []
    const three = THREE.includes(op) && /^R\d+, ?R\d+, ?R\d+$/.test(rest)
    const one = (op === 'ADDI' && /^R\d+, ?R\d+, ?-?\d+$/.test(rest)) || (op === 'LI' && /^R\d+, ?-?\d+$/.test(rest))
    const trip = ['LOAD', 'STORE'].includes(op) && /^R\d+, ?(-?\w+)?(\(R\d+\))?$/.test(rest) && !/, ?$/.test(rest)
    const branch = (['BEQ', 'BNE'].includes(op) && /^R\d+, ?R\d+, ?-?\w+$/.test(rest)) || (op === 'BRANCH' && regs.length < 2)
    if (!three && !one && !trip && !branch) throw new Error(`“${raw.trim().slice(0, 30)}” cannot be read. ${HELP}.`)
    const kind: Kind = op === 'LOAD' ? 'load' : op === 'STORE' ? 'store' : branch ? 'branch' : 'alu'
    const makes = kind === 'alu' || kind === 'load'
    out.push({ text: text.replace(/, ?/g, ', '), op, kind, writes: makes ? regs[0] : undefined, reads: makes ? regs.slice(1) : regs, cycles: cycles[op] ? { [unit]: cycles[op] } : {} })
  }
  if (!out.length) throw new Error(`There is no instruction yet. ${HELP}.`)
  return out
}

/** Rows of cycles for each stage, without any registers. */
export const plain = (rows: { name: string; cycles: number[] }[], stages: string[]): Instr[] =>
  rows.map((r) => ({ text: r.name, op: r.name, kind: 'alu', reads: [], cycles: Object.fromEntries(stages.map((s, k) => [s, r.cycles[k]])) }))

export interface Dependence { kind: 'RAW' | 'WAR' | 'WAW'; from: number; to: number; reg: string }
/** RAW from the last writer to its readers; WAR and WAW to the next writer. Instructions from 0. */
export function dependences(code: Instr[]): Dependence[] {
  const out: Dependence[] = []
  code.forEach((c, j) => {
    for (const reg of new Set(c.reads)) {
      const i = producer(code, j, reg)
      if (i >= 0) out.push({ kind: 'RAW', from: i, to: j, reg })
    }
    if (!c.writes) return
    for (let i = j - 1; i >= 0; i--) {
      if (code[i].reads.includes(c.writes)) out.push({ kind: 'WAR', from: i, to: j, reg: c.writes })
      if (code[i].writes === c.writes) {
        out.push({ kind: 'WAW', from: i, to: j, reg: c.writes })
        break
      }
    }
  })
  return out
}

/** Gives every result a register of its own (P1, P2, …); readers follow their producer. */
export function rename(code: Instr[]): Instr[] {
  const now: Record<string, string> = {}
  let n = 0
  return code.map((c) => {
    const reads = c.reads.map((r) => now[r] ?? r)
    const writes = c.writes && `P${++n}`
    if (c.writes) now[c.writes] = writes!
    let k = 0
    const names = c.writes ? [writes!, ...reads] : reads
    return { ...c, reads, writes, text: c.text.replace(/\bR\d+\b/g, () => names[k++]) }
  })
}

/** May instruction `k` run after everything up to `branch`? The first thing that stands against it, or null. */
export function blocks(code: Instr[], k: number, branch: number): { at: number; reg?: string; how: 'needs' | 'overwrites' | 'feeds' | 'memory' } | null {
  const me = code[k]
  for (let at = k + 1; at <= branch; at++) {
    const c = code[at]
    if (me.writes && c.reads.includes(me.writes)) return { at, reg: me.writes, how: 'needs' }
    if (me.writes && c.writes === me.writes) return { at, reg: me.writes, how: 'overwrites' }
    if (c.writes && me.reads.includes(c.writes)) return { at, reg: c.writes, how: 'feeds' }
    const both = [me.kind, c.kind]
    if (both.includes('store') && both.every((x) => x === 'load' || x === 'store')) return { at, how: 'memory' }
  }
  return null
}

/* --------------------------------------------------------------- clocks */

export const clockOf = (delays: number[], latch = 0) => Math.max(...delays) + latch
export const timeFor = (n: number, delays: number[], latch = 0) => (delays.length + n - 1) * clockOf(delays, latch)

/* ------------------------------------------- units and reservation tables */

export interface Job { id: string; unit: string; from: number; to: number }
/** Jobs of several steps, one unit of each kind a step. Each step takes the unit that is free first. */
export function assign(jobs: number, steps: { kind: string; time: number; units: number }[]): Job[] {
  const free = steps.map((s) => Array<number>(s.units).fill(0))
  const ready = Array<number>(jobs).fill(0)
  const out: Job[] = []
  steps.forEach((s, k) => {
    for (const j of ready.map((_, i) => i).sort((a, b) => ready[a] - ready[b] || a - b)) {
      const u = free[k].indexOf(Math.min(...free[k]))
      const from = Math.max(ready[j], free[k][u])
      out.push({ id: String(j + 1), unit: `${s.kind}${s.units > 1 ? u + 1 : ''}`, from, to: from + s.time })
      free[k][u] = ready[j] = from + s.time
    }
  })
  return out
}

/** Gaps between two starts at which some row would be asked twice. Times from 1. */
export const forbidden = (table: number[][]): number[] => [...new Set(table.flatMap((row) => row.flatMap((a) => row.filter((b) => b > a).map((b) => b - a))))].sort((a, b) => a - b)

/** `path`: "state.gap" for every step of the rhythm. */
export interface Greedy { gaps: number[]; mean: number; path: string[] }
/** The state diagram: a state is the set of gaps that are forbidden now, written as a collision vector. */
export function states(table: number[][]) {
  const f = forbidden(table)
  const m = f.at(-1) ?? 0
  const name = (s: number[]) => Array.from({ length: m }, (_, i) => (s.includes(m - i) ? '1' : '0')).join('')
  const next = (s: number[], g: number) => [...new Set([...s.filter((x) => x > g).map((x) => x - g), ...f])].sort((a, b) => a - b)
  const all: { name: string; bad: number[]; to: { gap: number; name: string }[] }[] = []
  const visit = (s: number[]) => {
    if (all.some((x) => x.name === name(s))) return
    const me = { name: name(s), bad: s, to: [] as { gap: number; name: string }[] }
    all.push(me)
    for (let g = 1; g <= m + 1; g++) if (!s.includes(g)) {
      const t = next(s, g)
      me.to.push({ gap: g, name: name(t) })
      visit(t)
    }
  }
  visit(f)
  let best: Greedy = { gaps: [m + 1], mean: m + 1, path: [`${all[0].name}.${m + 1}`] }
  const walk = (path: string[], gaps: number[]) => {
    for (const e of all.find((x) => x.name === path.at(-1))!.to) {
      const k = path.indexOf(e.name)
      if (k < 0) walk([...path, e.name], [...gaps, e.gap])
      else {
        const c = [...gaps.slice(k), e.gap]
        const mean = c.reduce((a, b) => a + b, 0) / c.length
        if (mean < best.mean - 1e-9 || (Math.abs(mean - best.mean) < 1e-9 && c.length < best.gaps.length)) best = { gaps: c, mean, path: c.map((g, i) => `${path[k + i]}.${g}`) }
      }
    }
  }
  walk([all[0].name], [])
  return { forbidden: f, all, best }
}

/* ------------------------------------------------------------- branches */

/** A counter of `bits` bits for each branch: the upper half says “taken”. `start` is its first value. */
export function predict(outcomes: string, bits: 1 | 2, start: number) {
  const max = 2 ** bits - 1
  let s = start
  return [...outcomes].map((o) => {
    const was = s
    const guess = s > max / 2 ? 'T' : 'N'
    s = o === 'T' ? Math.min(max, s + 1) : Math.max(0, s - 1)
    return { was, guess, outcome: o, right: guess === o, now: s }
  })
}

/** Earliest cycles when each pair (producer kind, user kind) has its own latency: so many cycles stand between them. */
export function latencies(code: Instr[], gap: (from: Kind, to: Kind) => number) {
  const at: number[] = []
  const why: { from: number; reg: string }[] = []
  code.forEach((c, i) => {
    let t = i ? at[i - 1] + 1 : 1
    for (const reg of c.reads) {
      const j = producer(code, i, reg)
      if (j < 0) continue
      const need = at[j] + 1 + gap(code[j].kind, c.kind)
      if (need > t) [t, why[i]] = [need, { from: j, reg }]
    }
    at.push(t)
  })
  return { at, why }
}
