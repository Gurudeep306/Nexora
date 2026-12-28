/* Running a program by hand: a table with one line for each instruction, and a loop with one line for each pass. */
import { view } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { computer, type Tone } from '../picture.ts'
import { assemble, run, signed, type Done, type Program } from '../rules/n16.ts'

const ROOM = 13
const num = (v: number) => String(signed(v))
/** The registers that a run writes, in order; R0 never counts. */
export const written = (ds: Done[]) => [...new Set(ds.flatMap((d) => (d.reg?.n ? [d.reg.n] : [])))].sort((a, b) => a - b)

const listing = (p: Program, mem: Record<number, number>, at: number | undefined, tone: Tone, data?: number): Panel => ({
  id: 'm', kind: 'memory',
  cells: p.words.map((w, a) => ({ addr: String(a), v: mem[a] === w ? p.source[a] : num(mem[a] ?? 0), tone: a === data ? 'done' : a === at ? tone : undefined })),
  pointers: at === undefined ? [] : [{ id: 'pc', name: 'PC', at: String(at), tone }],
})

function why(d: Done): string {
  const { op, rd, ra, rb, imm } = d.instr
  if (op === 'LI') return `The number ${imm} stands in the instruction itself.`
  if (op === 'LOAD') return ra ? `R${ra} + ${imm} is ${d.data!.addr}, so the word at ${d.data!.addr} goes into R${rd}.` : `The word at ${d.data!.addr} goes into R${rd}.`
  if (op === 'STORE') return `A copy of R${rd} is written at ${d.data!.addr}. The register keeps it.`
  if (op === 'BEQ' || op === 'BNE') return `R${ra} is ${num(d.alu!.a)} and R${rb} is ${num(d.alu!.b)}. ${d.taken ? `So it jumps to ${d.pc}.` : 'No jump: PC goes on to the next line.'} No register changes.`
  if (op === 'JUMP' || op === 'CALL' || op === 'JR') return `PC gets the address ${d.pc}.`
  if (op === 'OUT') return `The screen gets a copy of R${ra}.`
  if (op === 'HALT') return 'The clock stops. What stands in the last line is the result.'
  const sign = { add: '+', sub: '−', and: 'AND', or: 'OR', slt: '<' }[d.alu!.does]
  return `${num(d.alu!.a)} ${sign} ${num(d.alu!.b)} ${d.alu!.does === 'slt' ? (d.alu!.out ? 'is true, so 1' : 'is false, so 0') : `= ${num(d.alu!.out)}`} goes into R${rd}. ${rd === ra || rd === rb ? 'The old value is used first, then replaced.' : ''}`.trim()
}

export const trace = view<{ programs: { name: string; lines: string[] }[] }>({
  controls: (d) => [{ kind: 'lines', key: 'program', label: 'Your program', max: 300, tries: d.programs }],
  make: (d, input) => {
    const p = assemble(input.program ?? d.programs[0].lines.join('\n'))
    const ds = run(p, 200)
    if (!ds.at(-1)!.after.halted) throw new Error('This program never reaches HALT: after 200 instructions it is still running.')
    if (ds.length > ROOM) throw new Error(`This run has ${ds.length} instructions; the table has room for ${ROOM}.`)
    const regs = written(ds)
    if (regs.length > 4) throw new Error('This table has room for four registers.')
    const c = computer('A run written down')
    ds.forEach((x, i) => {
      const rows = ds.map((y, k) => ({
        id: `i${k}`,
        cells: k > i ? ['', ...regs.map(() => '')] : [p.source[y.at] ?? 'HALT', ...regs.map((r) => (y.reg?.n === r ? num(y.reg.value) : '·'))],
        tone: k === i ? ('now' as const) : undefined,
      }))
      const done = x.reg?.n ? `R${x.reg.n} = ${num(x.reg.value)}` : x.shown !== undefined ? `The screen shows ${num(x.shown)}` : x.data ? `Box ${x.data.addr} = ${num(x.data.value)}` : x.instr.op === 'HALT' ? 'Stop' : x.pc === x.next ? 'No jump' : `Jump to ${x.pc}`
      c.step(done, why(x), [listing(p, x.after.mem, x.at, 'now', x.data?.addr), { id: 't', kind: 'table', cols: ['after', ...regs.map((r) => `R${r}`)], rows, beside: true }], i === ds.length - 1 ? { result: x.after.out.length ? `Shown: ${x.after.out.map(num).join(', ')}` : regs.map((r) => `R${r} = ${num(x.after.regs[r])}`).join(', ') } : {})
    })
    return c.done()
  },
})

/* ------------------------------------------------------ a loop, pass by pass */

const LOOPS = {
  top: (n: number) => [`LI R1, ${n}`, 'LI R2, 0', 'loop: BEQ R1, R0, end', 'ADDI R2, R2, 3', 'ADDI R1, R1, -1', 'JUMP loop', 'end: OUT R2', 'HALT'],
  bottom: (n: number) => [`LI R1, ${n}`, 'LI R2, 0', 'loop: ADDI R2, R2, 3', 'ADDI R1, R1, -1', 'BNE R1, R0, loop', 'OUT R2', 'HALT'],
}
/** How often the test and the body run, and all instructions together. */
export function counted(where: 'top' | 'bottom', n: number, most = 400000): { tests: number; bodies: number; all: number; shown: number } {
  const p = assemble(LOOPS[where](n).join('\n'))
  const ds = run(p, most)
  return { tests: ds.filter((d) => d.instr.op === 'BEQ' || d.instr.op === 'BNE').length, bodies: ds.filter((d) => d.instr.op === 'ADDI' && d.instr.rd === 2).length, all: ds.length, shown: ds.at(-1)!.after.out[0] }
}

export const loop = view<{ n: number; where: 'top' | 'bottom'; max?: number }>({
  controls: (d) => [
    { kind: 'number', key: 'n', label: 'start R1 at', min: 0, max: d.max ?? 6, value: d.n },
    { kind: 'choice', key: 'where', label: 'the test stands', options: [['top', 'at the top'], ['bottom', 'at the bottom']], value: d.where },
  ],
  make: (d, input) => {
    const n = Number(input.n ?? d.n)
    const where = (input.where ?? d.where) as 'top' | 'bottom'
    const p = assemble(LOOPS[where](n).join('\n'))
    const c = computer('How often does it run?')
    const wild = where === 'bottom' && n === 0
    const ds = run(p, wild ? 12 : 200)
    const tests = ds.filter((x) => x.instr.op === 'BEQ' || x.instr.op === 'BNE')
    const at = tests[0].at
    const table = (k: number): Panel => ({
      id: 't', kind: 'table', beside: true, cols: ['test', 'R1', 'R2', 'body so far'],
      rows: Array.from({ length: wild ? 3 : tests.length }, (_, j) => {
        const x = tests[j]
        const bodies = x && ds.slice(0, ds.indexOf(x)).filter((y) => y.instr.op === 'ADDI' && y.instr.rd === 2).length
        return { id: `r${j}`, cells: j < k ? [String(j + 1), num(x.after.regs[1]), num(x.after.regs[2]), String(bodies)] : ['', '', '', ''], tone: j === k - 1 ? ('now' as const) : undefined }
      }),
    })
    const code = (a: number, tone: Tone) => listing(p, Object.fromEntries(p.words.map((w, i) => [i, w])), a, tone)
    c.step(`R1 = ${n}, R2 = 0`, `${where === 'top' ? 'The test stands before the body: first ask, then work.' : 'The test stands behind the body: first work, then ask.'} We write one line each time PC reaches the test at address ${at}.`, [code(0, 'now'), table(0)])
    if (wild) {
      tests.slice(0, 3).forEach((x, j) => c.step(`Test ${j + 1}: R1 is ${num(x.after.regs[1])}`, j ? 'It moves further and further away from 0.' : 'The body ran before anybody asked, and took 1 away from 0. Now R1 is not 0, so it jumps back.', [code(at, 'bad'), table(j + 1)], j === 2 ? { result: 'It stops only after 65536 passes, when 16 bits have gone once round' } : {}))
      return c.done()
    }
    tests.forEach((x, j) => {
      const last = j === tests.length - 1
      const k = counted(where, n)
      c.step(last ? `Test ${j + 1}: R1 is 0, the loop ends` : `Test ${j + 1}: R1 is ${num(x.after.regs[1])}, once more`, last ? (where === 'top' ? 'This test finds nothing left to do. The body does not run again, but the test itself has run once more.' : 'The body has already run this time. Test and body ran equally often.') : where === 'top' ? 'R1 is not 0, so there is no jump. The body adds 3 to R2 and takes 1 from R1.' : 'R1 is not 0, so it jumps back, and the body runs again.', [code(at, last ? 'done' : 'now'), table(j + 1)], last ? { result: `tests ${k.tests}, body ${k.bodies}, all instructions ${k.all}` } : {})
    })
    return c.done()
  },
})
