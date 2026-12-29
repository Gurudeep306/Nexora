/* Instructions on the five stages, one cycle a step. Every value is worked out: register Rn holds 10·n at the start, place a of memory holds 100 + a. */
import type { Control, Input } from '../../compiler/view.ts'
import { NARROW, WIDE } from '../boards/pipeline.ts'
import { computer, type BoardPanel, type NetLesson, type PipePanel, type Tone } from '../picture.ts'
import { FIVE, parse, schedule, total, type Instr } from '../rules/pipeline.ts'
import { cells, rowName } from './draw.ts'

export interface OnBoard {
  programs: { name: string; lines: string[] }[]
  /** One instruction at a time, chosen by name, and what each stage does for it. */
  one?: boolean
}
const M = { ...FIVE, forward: true }
const MOST = 13

export const boardControls = (d: OnBoard): Control[] => [
  d.one
    ? { kind: 'choice', key: 'program', label: 'Instruction', options: d.programs.map((p): [string, string] => [p.lines.join('\n'), p.name]) }
    : { kind: 'lines', key: 'program', label: 'Your program', max: 200, tries: d.programs },
]

export interface Values { a?: number; b?: number; imm?: number; out?: number; read?: number; sent?: number; wb?: number }
/** What every instruction reads, calculates and writes, one after another. */
export function evaluate(code: Instr[]): Values[] {
  const regs: Record<string, number> = {}
  const mem: Record<number, number> = {}
  const get = (r: string) => (r === 'R0' ? 0 : (regs[r] ?? 10 * Number(r.slice(1))))
  return code.map((c) => {
    const n = Number(/(-?\d+)(?:\(R\d+\))?$/.exec(c.text.replace(/R\d+$/, ''))?.[1] ?? 0)
    const v: Values = {}
    if (c.op === 'LI') Object.assign(v, { imm: n, out: n, wb: n })
    else if (c.kind === 'load' || c.kind === 'store') {
      const base = c.kind === 'store' ? c.reads[1] : c.reads[0]
      Object.assign(v, { a: base ? get(base) : 0, imm: n })
      v.out = v.a! + n
      if (c.kind === 'load') v.read = v.wb = mem[v.out] ?? 100 + v.out
      else v.sent = mem[v.out] = get(c.reads[0])
    } else {
      v.a = get(c.reads[0])
      if (c.op === 'ADDI') v.imm = n
      else v.b = get(c.reads[1])
      const [a, b] = [v.a, v.b ?? n]
      v.out = c.kind === 'branch' ? a - b : { ADD: a + b, ADDI: a + b, SUB: a - b, AND: a & b, OR: a | b, SLT: a < b ? 1 : 0, MUL: a * b, DIV: b ? Math.trunc(a / b) : 0 }[c.op]!
      if (c.kind === 'alu') v.wb = v.out
    }
    if (c.writes && c.writes !== 'R0') regs[c.writes] = v.wb!
    return v
  })
}

/** What one stage does for one instruction, and whether it has anything to do. */
function does(c: Instr, v: Values, k: number): { busy: boolean; title: string; why: string } {
  const sign: Record<string, string> = { ADD: '+', ADDI: '+', SUB: '−', AND: 'AND', OR: 'OR', SLT: '<', MUL: '×', DIV: '/' }
  const trip = c.kind === 'load' || c.kind === 'store'
  if (k === 0) return { busy: true, title: 'IF: fetch it from memory', why: 'PC says where it stands. The word is read from memory, and PC counts on. At the end of the cycle the instruction is caught in the latch IF/ID.' }
  if (k === 1) return { busy: true, title: 'ID: decode, and read registers', why: c.op === 'LI' ? 'The control unit reads the operation. The number stands in the instruction itself, so no register is needed.' : `The control unit reads the operation. In the same cycle ${[...new Set(c.reads)].join(' and ')} ${new Set(c.reads).size > 1 ? 'are' : 'is'} read: ${c.kind === 'store' ? `${v.sent} and ${v.a}` : v.b !== undefined ? `${v.a} and ${v.b}` : v.a}. The values go into ID/EX.` }
  if (k === 2) return { busy: true, title: trip ? 'EX: work out the address' : c.kind === 'branch' ? 'EX: compare' : 'EX: calculate', why: trip ? `The ALU adds: ${v.a} + ${v.imm} = ${v.out}. That is the address. So the ALU is needed here too, although nobody asked for a sum.` : c.kind === 'branch' ? `The ALU subtracts: ${v.a} − ${v.b} = ${v.out}. ${v.out ? 'Not 0, so the two are different' : 'The result is 0, so the two are equal'}. Now it is known whether to jump.` : c.op === 'LI' ? `The ALU only passes the number ${v.out} on.` : `The ALU works on ${v.a} ${sign[c.op]} ${v.b ?? v.imm} = ${v.out}. The result is caught in EX/ME. It is not in the register yet.` }
  if (k === 3) return trip ? { busy: true, title: c.kind === 'load' ? 'ME: read the data' : 'ME: write the data', why: c.kind === 'load' ? `Memory is asked for place ${v.out} and gives ${v.read}. Only now is the value of a LOAD known, one stage later than that of an ADD.` : `${v.sent} is written at place ${v.out}. With this the STORE has done its work.` } : { busy: false, title: 'ME: nothing to do', why: `${c.op} has no data in memory. ${c.kind === 'branch' ? 'It' : `The result ${v.out}`} just moves on through this stage. It may not jump over it: the stage in front may still be busy.` }
  return c.writes ? { busy: true, title: `WB: write ${c.writes}`, why: `${v.wb} goes back into the registers, the same ones that are read in ID. From now on every instruction finds it there.` } : { busy: false, title: 'WB: nothing to do', why: `${c.op} has no result for a register. It passes through all the same, so that all instructions keep their distance.` }
}

/** What stands in the latch behind stage k while the instruction has just finished it. */
const carried = (c: Instr, v: Values, k: number): string => [c.op, c.kind === 'store' ? `${v.sent} ${v.a}` : v.b !== undefined ? `${v.a} ${v.b}` : String(v.a ?? v.imm), String(v.out), String(v.wb ?? '')][k]

export function onBoard(d: OnBoard, input: Input): NetLesson {
  const code = parse(input.program)
  const rows = schedule(code, M)
  const cycles = total(rows)
  const vals = evaluate(code)
  if (code.length > 6 || cycles > MOST) throw new Error('This picture has room for 6 instructions and 13 cycles.')
  if (code.some((x) => ['MUL', 'DIV'].includes(x.op))) throw new Error('This processor has no MUL and no DIV. Try ADD, SUB, AND, OR, ADDI, LI, LOAD, STORE or BEQ.')
  if (Math.max(...vals.flatMap((v) => Object.values(v) as number[]).map(Math.abs)) > 9999) throw new Error('A value is too long for this picture. Use smaller numbers.')
  const c = computer(d.one ? code[0].text : 'Five stages at work')
  const inStage = (k: number, t: number) => rows.findIndex((r) => r.start[M.stages[k]] <= t && t < (k < 4 ? r.start[M.stages[k + 1]] : r.end.WB + 1))
  for (let t = 1; t <= cycles; t++) {
    const values: Record<string, string> = {}
    const tones: Record<string, Tone> = {}
    M.stages.forEach((_, k) => {
      const i = inStage(k, t)
      if (i >= 0) {
        values[`s${k}`] = d.one ? code[i].op : `I${i + 1} ${code[i].op}`
        const busy = does(code[i], vals[i], k).busy
        if (d.one) tones[`s${k}`] = busy ? 'now' : 'gone'
        else if (!busy) tones[`s${k}`] = 'gone'
      }
      // The latch in front of a stage holds what the stage works on.
      if (k && i >= 0) values[`v${k - 1}`] = carried(code[i], vals[i], k - 1)
    })
    const back = inStage(4, t)
    if (back >= 0 && code[back].writes) tones.back = d.one ? 'seen' : 'done'
    const board: BoardPanel = { id: 'cpu', kind: 'board', wide: WIDE, narrow: NARROW, values, tones, tokens: back >= 0 && code[back].writes ? [{ id: `w${back}`, name: String(vals[back].wb), via: ['back'], tone: d.one ? 'now' : 'done' }] : [] }
    const pipe: PipePanel = { id: 'p', kind: 'pipe', cycles, now: t, rows: code.map((x, i) => ({ id: `i${i}`, name: d.one ? x.text : rowName(x, i), cells: cells(rows[i], M, { cycles, upto: t, lit: d.one }) })) }
    if (d.one) {
      const w = does(code[0], vals[0], t - 1)
      c.step(w.title, w.why, [board, pipe], { result: `Cycle ${t} of ${cycles}` })
      continue
    }
    const here = M.stages.map((s, k) => ({ s, k, i: inStage(k, t) })).filter((x) => x.i >= 0)
    const enters = here.find((x) => x.k === 0 && rows[x.i].start.IF === t)
    const leaves = here.find((x) => x.k === 4)
    const waiting = rows.findIndex((r) => M.stages.slice(1).some((s, k) => r.end[M.stages[k]] < t && t < r.start[s]))
    const why = [
      enters ? `I${enters.i + 1} is fetched.` : waiting >= 0 ? '' : 'Nothing new comes in.',
      waiting >= 0 ? `I${waiting + 1} has to stand still: a value it needs is not ready. More about that later.` : '',
      leaves ? (code[leaves.i].writes ? `I${leaves.i + 1} writes ${code[leaves.i].writes} = ${vals[leaves.i].wb} and is finished.` : `I${leaves.i + 1} has nothing to write and leaves.`) : here.length > 1 ? 'Everybody else has moved on by one stage at the tick of the clock.' : 'The other four stages are still empty.',
    ].filter(Boolean).join(' ')
    c.step(here.length === 5 ? 'All five stages are at work' : `Cycle ${t}: ${here.length} ${here.length === 1 ? 'stage' : 'stages'} in use`, why, [board, pipe], { result: `${rows.filter((r) => r.end.WB <= t).length} finished after ${t} ${t === 1 ? 'cycle' : 'cycles'}` })
  }
  return c.done()
}
