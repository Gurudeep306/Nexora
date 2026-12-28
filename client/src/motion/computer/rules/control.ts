/*
  The data path of N16, one step of the clock at a time, with one, two or three
  buses inside the processor; the equation of a control signal; coded fields;
  the shortest order of moves on a data path. No drawing here.
  tests/computer-control.test.js runs every machine against rules/n16.ts.

  A step is the list of its signals:
    PCout MDRout Zout RAout RBout RDout IMMout   a source drives the bus (with
                                                 three buses …A or …B behind it)
    PCin MARin MDRin IRin RDin Yin Zin OUTin     a register takes a value
    Select1 SelectY                              the first number of the ALU
    Add Sub And Or Slt Pass                      what it does (Pass: the second number)
    IncPC                                        PC counts by itself (two and three buses)
    Read Write WMFC                              memory; WMFC waits until it is ready
    PCifZ PCifNZ                                 PC takes the value only if the last result was / was not zero
    EndNZ EndZ                                   the last step if the last result was not / was zero
    End
*/
import { boot, decode, signed, word, type Op, type Program, type State } from './n16.ts'

export type Buses = 1 | 2 | 3
export type Steps = string[][]

const FETCH: Record<Buses, Steps> = {
  1: [['PCout', 'MARin', 'Read', 'Select1', 'Add', 'Zin'], ['Zout', 'PCin', 'WMFC'], ['MDRout', 'IRin']],
  2: [['PCout', 'Pass', 'MARin', 'Read', 'IncPC'], ['WMFC'], ['MDRout', 'Pass', 'IRin']],
  3: [['PCoutB', 'Pass', 'MARin', 'Read', 'IncPC'], ['WMFC'], ['MDRoutB', 'Pass', 'IRin']],
}
export const FETCHED = 3
const ALU: Partial<Record<Op, string>> = { ADD: 'Add', SUB: 'Sub', AND: 'And', OR: 'Or', SLT: 'Slt', ADDI: 'Add' }

/** All steps of one instruction, the fetch included. */
export function stepsOf(op: Op, buses: Buses = 1): Steps {
  const f = FETCH[buses]
  const second = op === 'ADDI' || op === 'LOAD' || op === 'STORE' ? 'IMMout' : 'RBout'
  const branch = op === 'BEQ' ? 'EndNZ' : 'EndZ'
  if (op === 'HALT') return [...f, ['End']]
  // One value over the bus, from the source to where it is needed.
  const copy = (from: string, to: string, more: string[] = ['End']) => [buses === 3 ? `${from}B` : from, ...(buses === 1 ? [] : ['Pass']), to, ...more]
  if (op === 'LI') return [...f, copy('IMMout', 'RDin')]
  if (op === 'JUMP') return [...f, copy('IMMout', 'PCin')]
  if (op === 'JR') return [...f, copy('RAout', 'PCin')]
  if (op === 'OUT') return [...f, copy('RAout', 'OUTin')]
  if (op === 'CALL') return [...f, copy('PCout', 'RDin', []), copy('IMMout', 'PCin')]
  if (buses === 1) {
    const sum = (does: string): Steps => [['RAout', 'Yin'], [second, 'SelectY', does, 'Zin']]
    if (op === 'LOAD') return [...f, ...sum('Add'), ['Zout', 'MARin', 'Read'], ['WMFC'], ['MDRout', 'RDin', 'End']]
    if (op === 'STORE') return [...f, ...sum('Add'), ['Zout', 'MARin'], ['RDout', 'MDRin', 'Write'], ['WMFC', 'End']]
    if (op === 'BEQ' || op === 'BNE') return [...f, ...sum('Sub'), ['PCout', 'Yin', branch], ['IMMout', 'SelectY', 'Add', 'Zin'], ['Zout', 'PCin', 'End']]
    return [...f, ...sum(ALU[op]!), ['Zout', 'RDin', 'End']]
  }
  // With two buses Y still holds the first number; with three both arrive together.
  const work = (a: string, b: string, does: string, to: string[]): Steps => (buses === 2 ? [[`${a}out`, 'Pass', 'Yin'], [b, 'SelectY', does, ...to]] : [[`${a}outA`, `${b}B`, does, ...to]])
  if (op === 'LOAD') return [...f, ...work('RA', second, 'Add', ['MARin', 'Read']), ['WMFC'], copy('MDRout', 'RDin')]
  if (op === 'STORE') return [...f, ...work('RA', second, 'Add', ['MARin']), copy('RDout', 'MDRin', ['Write']), ['WMFC', 'End']]
  if (op === 'BEQ' || op === 'BNE') {
    // The test leaves its result in the flag only.
    const test = work('RA', second, 'Sub', [])
    if (buses === 3) return [...f, ...test, ...work('PC', 'IMMout', 'Add', [op === 'BEQ' ? 'PCifZ' : 'PCifNZ', 'End'])]
    const [first, last] = work('PC', 'IMMout', 'Add', ['PCin', 'End'])
    return [...f, ...test, [...first, branch], last]
  }
  return [...f, ...work('RA', second, ALU[op]!, ['RDin', 'End'])]
}

/** What stands in the machine between two steps. '' : nobody has put anything there. */
export interface Path extends State {
  mar: number
  mdr: number
  ir: number
  y: number
  z: number
  zero: boolean
  /** Memory is still at work on this. */
  busy?: 'read' | 'write'
  halted: boolean
}
export const power = (p: Program): Path => ({ ...boot(p), mar: 0, mdr: 0, ir: 0, y: 0, z: 0, zero: false })

export interface Move { from: string; to: string; value: number }
export interface Ran {
  on: string[]
  /** What each bus carried. One bus: 'bus'. Two: 'A' and 'C'. Three: 'A', 'B', 'C'. */
  carried: Record<string, number>
  /** The register that drove it, or 'ALU'. */
  driver: Record<string, string>
  alu?: { a: number; b: number; does: string; out: number }
  /** Register ← source, as it is written in a list. */
  moves: string[]
  sinks: string[]
  after: Path
  end: boolean
}

const OUT = /^(PC|MDR|Z|RA|RB|RD|IMM)out([AB]?)$/
const IN = /^(PC|MAR|MDR|IR|RD|Y|Z|OUT)in$/
const DOES = new Set(['Add', 'Sub', 'And', 'Or', 'Slt', 'Pass'])
const SIGN: Record<string, string> = { Add: '+', Sub: '−', And: 'AND', Or: 'OR', Slt: '<' }
/** "a and b", for messages. */
const list = (a: string[]) => a.join(' and ')

/** One step of the clock. Throws a sentence when the signals cannot work together. */
export function tick(s: Path, on: string[], buses: Buses = 1): Ran {
  const i = decode(s.ir)
  const holds: Record<string, () => number> = {
    PC: () => s.pc, MDR: () => s.mdr, Z: () => s.z, RA: () => s.regs[i.ra], RB: () => s.regs[i.rb], RD: () => s.regs[i.rd], IMM: () => word(i.imm),
  }
  const names: Record<string, string> = { RA: `R${i.ra}`, RB: `R${i.rb}`, RD: `R${i.rd}`, IMM: `${i.imm < 0 ? `−${-i.imm}` : i.imm}` }
  const name = (r: string) => names[r] ?? r
  const outs = on.flatMap((x) => { const m = OUT.exec(x); return m ? [{ r: m[1], bus: buses === 3 ? m[2] || 'B' : buses === 2 ? 'A' : 'bus' }] : [] })
  const carried: Record<string, number> = {}
  const driver: Record<string, string> = {}
  for (const o of outs) {
    if (driver[o.bus]) throw new Error(`${name(driver[o.bus])} and ${name(o.r)} are on the ${o.bus === 'bus' ? 'bus' : `bus ${o.bus}`} at the same time. A bus carries one value in a step.`)
    if (o.r === 'MDR' && s.busy === 'read') throw new Error('MDR is read before memory has answered. A step with WMFC has to come first.')
    carried[o.bus] = holds[o.r]()
    driver[o.bus] = o.r
  }
  const does = on.filter((x) => DOES.has(x))
  if (does.length > 1) throw new Error(`The ALU cannot do ${list(does)} in one step.`)
  let alu: Ran['alu']
  let said = ''
  if (does[0]) {
    const at = buses === 3 ? 'B' : buses === 2 ? 'A' : 'bus'
    if (!driver[at]) throw new Error('The ALU gets no second number: nothing is on the bus.')
    const b = carried[at]
    let a = 0
    let first = ''
    if (does[0] !== 'Pass') {
      if (on.includes('Select1')) [a, first] = [1, '1']
      else if (on.includes('SelectY')) [a, first] = [s.y, 'Y']
      else if (buses === 3 && driver.A) [a, first] = [carried.A, name(driver.A)]
      else throw new Error('The ALU gets no first number: nothing chooses Y or 1.')
    }
    const out = { Add: word(a + b), Sub: word(a - b), And: a & b, Or: a | b, Slt: Number(signed(a) < signed(b)), Pass: b }[does[0] as 'Add']
    alu = { a, b, does: does[0], out }
    said = does[0] === 'Pass' ? name(driver[at]) : first === '1' ? `${name(driver[at])} + 1` : `${first} ${SIGN[does[0]]} ${name(driver[at])}`
    if (buses > 1) [carried.C, driver.C] = [out, 'ALU']
  }
  const after: Path = { ...s, regs: [...s.regs], mem: { ...s.mem }, out: [...s.out] }
  const moves: string[] = []
  const sinks: string[] = []
  const main = buses === 1 ? 'bus' : 'C'
  for (const x of on) {
    const r = (x === 'PCifZ' && s.zero) || (x === 'PCifNZ' && !s.zero) ? 'PC' : IN.exec(x)?.[1]
    if (!r) continue
    const fromAlu = r === 'Z' && buses === 1
    if (fromAlu ? !alu : driver[main] === undefined) throw new Error(fromAlu ? 'Z waits for the ALU, but the ALU does nothing.' : `${r === 'RD' ? name('RD') : r} takes a value, but nothing is on the bus.`)
    const v = fromAlu ? alu!.out : carried[main]
    sinks.push(r)
    moves.push(`${r === 'RD' ? name('RD') : r === 'OUT' ? 'Screen' : r} ← ${buses === 1 && !fromAlu ? name(driver.bus) : said}`)
    if (r === 'PC') after.pc = v
    if (r === 'MAR') after.mar = v
    if (r === 'MDR') after.mdr = v
    if (r === 'IR') after.ir = v
    if (r === 'Y') after.y = v
    if (r === 'Z') after.z = v
    if (r === 'OUT') after.out.push(v)
    if (r === 'RD' && i.rd) after.regs[i.rd] = v
  }
  if (alu && alu.does !== 'Pass') after.zero = alu.out === 0
  if (on.includes('IncPC')) {
    after.pc = word(s.pc + 1)
    moves.push('PC ← PC + 1')
  }
  if (on.includes('Read')) after.busy = 'read'
  if (on.includes('Write')) after.busy = 'write'
  if (on.includes('WMFC')) {
    if (!s.busy) throw new Error('WMFC waits for memory, but nobody has asked memory for anything.')
    if (s.busy === 'read') {
      after.mdr = s.mem[s.mar] ?? 0
      moves.push('MDR ← M[MAR]')
    } else {
      after.mem[s.mar] = s.mdr
      moves.push('M[MAR] ← MDR')
    }
    after.busy = undefined
  }
  const leaves = (on.includes('EndNZ') && !s.zero) || (on.includes('EndZ') && s.zero)
  const end = on.includes('End') || leaves
  if (end && i.op === 'HALT') {
    after.halted = true
    after.pc = word(after.pc)
  }
  return { on, carried, driver, alu, moves, sinks, after, end }
}

/** One whole instruction. The steps after the fetch follow from what the fetch has brought. */
export function instruction(s: Path, buses: Buses = 1): Ran[] {
  const out: Ran[] = []
  let now = s
  for (let k = 0; ; k++) {
    const steps = k < FETCHED ? FETCH[buses] : stepsOf(decode(now.ir).op, buses)
    const r = tick(now, steps[k], buses)
    out.push(r)
    now = r.after
    if (r.end) return out
  }
}

/* ------------------------------------------------- equations of signals */

export type Table = Record<string, string[][]>
export interface Term { step: number; who: string[]; all: boolean }
/** Where a signal is on: one term for each step, with the instructions that want it there. */
export function equation(table: Table, signal: string): Term[] {
  const names = Object.keys(table)
  const n = Math.max(...names.map((i) => table[i].length))
  return Array.from({ length: n }, (_, k) => {
    const who = names.filter((i) => table[i][k]?.includes(signal))
    return { step: k + 1, who, all: who.length === names.length }
  }).filter((t) => t.who.length)
}
export const written = (terms: Term[]) => terms.map((t) => (t.all ? `T${t.step}` : t.who.length > 1 ? `T${t.step}·(${t.who.join(' + ')})` : `T${t.step}·${t.who[0]}`)).join(' + ') || '0'
/** Gates with the inputs they need: an OR of instructions, an AND for each term, one OR for all. */
export const gatesOf = (terms: Term[]) => ({ and: terms.filter((t) => !t.all).length, or: terms.filter((t) => !t.all && t.who.length > 1).length + Number(terms.length > 1) })

/* -------------------------------------------------------- coded fields */

export const bits = (n: number) => { let b = 0; while (2 ** b < n) b++; return b }
/** Bits of a field that can name each of n signals, and "none of them" when that is needed. */
export const field = (n: number, none: boolean) => bits(n + Number(none))

/* ------------------------------------------- the shortest order of moves */

export interface Job { id: string; name: string; /** What it occupies while it runs. */ uses: string[]; after?: string[]; len?: number }
/** Starts each job as early as it can, in the order of the list. Cycles count from 1. */
export function schedule(jobs: Job[]): { id: string; at: number; end: number }[] {
  const taken = new Set<string>()
  const done: Record<string, number> = {}
  return jobs.map((j) => {
    const len = j.len ?? 1
    let at = Math.max(1, ...(j.after ?? []).map((a) => done[a] + 1))
    const free = (t: number) => Array.from({ length: len }, (_, k) => k).every((k) => j.uses.every((u) => !taken.has(`${u}@${t + k}`)))
    while (!free(at)) at++
    for (let k = 0; k < len; k++) for (const u of j.uses) taken.add(`${u}@${at + k}`)
    done[j.id] = at + len - 1
    return { id: j.id, at, end: at + len - 1 }
  })
}
