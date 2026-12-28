/*
  The whole computer at work: one instruction, move by move, and a whole program,
  one instruction a step. What happens is worked out by ../rules/n16.ts.
*/
import { view, type Input, type Views } from '../../compiler/view.ts'
import { NARROW, ROWS, SHOWN, WIDE } from '../boards/computer.ts'
import { computer, type BoardPanel, type NetLesson, type Token, type Tone } from '../picture.ts'
import { assemble, run, signed, text, type Done, type Program, type State } from '../rules/n16.ts'

interface Named { name: string; lines: string[] }
interface Data {
  programs: Named[]
  /** Which instruction of the run to watch first; the first one when left out. */
  watch?: number
  /** Only the fetch, or only what comes after it. */
  part?: 'fetch' | 'rest'
}
const MOST = 13

/** The first words of memory as they stand on the board. Code is shown as it was written. */
export function memoryRows(p: Program, s: State): Record<string, string> {
  return Object.fromEntries(Array.from({ length: ROWS }, (_, a) => {
    const v = s.mem[a] ?? 0
    return [`m${a}`, a < p.words.length ? (v === p.words[a] && p.code[a] ? p.source[a] : String(signed(v))) : v ? String(signed(v)) : '0']
  }))
}
const registers = (s: State) => Object.fromEntries(SHOWN.map((r) => [`r${r}`, String(signed(s.regs[r]))]))

function load(src: string): { p: Program; ds: Done[] } {
  const p = assemble(src)
  const ds = run(p, 200)
  if (!ds.at(-1)!.after.halted) throw new Error('This program never reaches HALT: after 200 instructions it is still running.')
  return { p, ds }
}
/** Everything this picture can show: the first words, and R1 to R4. */
function fits(ds: Done[]) {
  for (const d of ds) {
    if (d.at >= ROWS) throw new Error(`The program runs past address ${ROWS - 1}, the last one in this picture.`)
    if (d.data && d.data.addr >= ROWS) throw new Error(`The program uses address ${d.data.addr}; this picture shows 0 to ${ROWS - 1}.`)
    if (d.reg && d.reg.n > 4) throw new Error('This picture shows the registers R1 to R4 only.')
  }
}

const programs = (d: Data) => ({ kind: 'lines' as const, key: 'program', label: 'Your program', max: 400, tries: d.programs })
const num = (v: number) => String(signed(v))

/** One instruction as a list of moves on the board. */
export function moves(p: Program, ds: Done[], n: number, part?: Data['part']): NetLesson {
  const d = ds[n]
  const before: State = n ? ds[n - 1].after : { ...d.after, pc: 0, regs: Array(8).fill(0), mem: Object.fromEntries(p.words.map((w, a) => [a, w])), out: [], halted: false }
  const c = computer(text(d.instr))
  let values: Record<string, string> = { ...memoryRows(p, before), ...registers(before), pc: String(before.pc), mar: '', mdr: '', ir: '', ctl: '', alu: '', screen: before.out.length ? num(before.out.at(-1)!) : '' }
  const { op, ra, rb, rd, imm } = d.instr
  const name = p.code[d.at] ? p.source[d.at] : text(d.instr)
  const show = (title: string, why: string, change: Record<string, string>, tones: Record<string, Tone>, tokens: Token[] = [], result?: string) => {
    values = { ...values, ...change }
    const board: BoardPanel = { id: 'cpu', kind: 'board', wide: WIDE, narrow: NARROW, values, tones, tokens }
    c.step(title, why, [board], { result })
  }
  const token = (what: string, ...via: string[]): Token[] => [{ id: 'v', name: what, via }]
  const row = (a: number) => `m${a}`

  if (part !== 'rest') {
    show('Where is the next instruction?', `The program counter PC holds ${d.at}. That is an address, the number of a place in memory. It goes into MAR, the register that talks to the address bus.`, { mar: String(d.at) }, { pc: 'seen', mar: 'now', 'pc-mar': 'now' }, token(String(d.at), 'pc-mar'))
    show(`Ask memory for word ${d.at}`, 'The address goes out on the address bus, and the control unit sends “read”. Memory opens exactly one of its places.', {}, { mar: 'seen', address: 'now', command: 'seen', ctl: 'seen', [row(d.at)]: 'now' }, token(String(d.at), 'address'))
    show('The word comes back', `Memory puts what stands at ${d.at} on the data bus. It arrives in MDR, the register that talks to the data bus.`, { mdr: name }, { [row(d.at)]: 'seen', data: 'now', mdr: 'now' }, token(name, 'data'))
    show('Keep it, and count on', `The word moves on into the instruction register IR, so MDR is free again. In the meantime PC becomes ${d.next}: the next instruction stands right behind this one.`, { ir: name, pc: String(d.next) }, { mdr: 'seen', ir: 'now', 'mdr-ir': 'now', 'pc-inc': 'seen', 'inc-pc': 'seen', inc: 'seen', pc: 'done' }, token(name, 'mdr-ir'), `Fetch is over. PC = ${d.next}`)
  } else values = { ...values, mar: String(d.at), mdr: name, ir: name, pc: String(d.next) }
  if (part === 'fetch') return c.done()

  const does = { HALT: 'stop the clock', ADD: 'add two registers', SUB: 'subtract two registers', AND: 'AND two registers', OR: 'OR two registers', SLT: 'compare two registers', ADDI: 'add a number to a register', LI: 'put a number into a register', LOAD: 'copy a word from memory', STORE: 'copy a register to memory', BEQ: 'jump if two registers are equal', BNE: 'jump if two registers differ', JUMP: 'go on somewhere else', CALL: 'jump, and remember the way back', JR: 'jump to the address in a register', OUT: 'show a register on the screen' }[op]
  show('What does it say?', `The control unit reads the first bits of IR, the operation code. They mean ${op}: ${does}. From now on it switches the right parts on, one after another.`, { ctl: op }, { ir: 'seen', 'ir-ctl': 'now', ctl: 'now' }, token(op, 'ir-ctl'))

  const lit = (...rs: number[]) => Object.fromEntries(rs.filter((r) => SHOWN.includes(r)).map((r) => [`r${r}`, 'seen' as Tone]))
  const back = (value: number) => {
    const r = `r${rd}`
    show(`Put the result into R${rd}`, `The result goes back into a register, where the next instruction can use it. What R${rd} held before is gone.`, rd ? { [r]: num(value) } : {}, { alu: 'seen', 'alu-regs': 'now', regs: 'seen', ...(rd ? { [r]: 'now' as Tone } : {}) }, token(num(value), 'alu-regs'), `R${rd} = ${num(rd ? value : 0)}`)
  }
  if (d.alu && ['ADD', 'SUB', 'AND', 'OR', 'SLT'].includes(op)) {
    const sign = { add: '+', sub: '−', and: 'AND', or: 'OR', slt: '<' }[d.alu.does]
    show(`R${ra} and R${rb} go to the ALU`, `Copies of both registers travel to the ALU, the part that calculates. The registers keep what they hold.`, { alu: '' }, { ...lit(ra, rb), 'regs-alu-a': 'now', 'regs-alu-b': 'now', alu: 'now' }, [{ id: 'a', name: num(d.alu.a), via: ['regs-alu-a'] }, { id: 'b', name: num(d.alu.b), via: ['regs-alu-b'] }])
    show(`${num(d.alu.a)} ${sign} ${num(d.alu.b)}`, 'The control unit has told the ALU what to do. Its circuits give the answer as soon as both numbers have arrived.', { alu: num(d.alu.out) }, { ctl: 'seen', alu: 'now' }, [], `${num(d.alu.a)} ${sign} ${num(d.alu.b)} = ${num(d.alu.out)}`)
    back(d.alu.out)
  } else if (op === 'ADDI') {
    show(`R${ra} goes to the ALU, ${imm} comes with it`, `The number ${imm} is written inside the instruction itself, so no second trip to memory is needed.`, { alu: num(d.alu!.out) }, { ...lit(ra), 'regs-alu-a': 'now', alu: 'now' }, [{ id: 'a', name: num(d.alu!.a), via: ['regs-alu-a'] }], `${num(d.alu!.a)} + ${imm} = ${num(d.alu!.out)}`)
    back(d.alu!.out)
  } else if (op === 'LI') {
    show(`${imm} goes into R${rd}`, 'The number is a part of the instruction, and the instruction is already here. Nothing has to be fetched.', rd ? { [`r${rd}`]: String(imm) } : {}, { ir: 'seen', ...(rd ? { [`r${rd}`]: 'now' as Tone } : {}), regs: 'seen' }, [], `R${rd} = ${rd ? imm : 0}`)
  } else if (d.data) {
    const { addr, value, kind } = d.data
    show(`The address is ${addr}`, ra ? `R${ra} holds ${num(d.alu!.a)} and the instruction says ${imm}. Their sum ${addr} is the place we need, so it goes into MAR.` : `The address stands inside the instruction. It goes from IR into MAR. This is the second trip to memory, this time for data.`, { mar: String(addr), ...(ra ? { alu: String(addr) } : {}) }, { ir: 'seen', 'ir-mar': 'now', mar: 'now', ...lit(ra), ...(ra ? { alu: 'seen' as Tone } : {}) }, token(String(addr), 'ir-mar'))
    if (kind === 'read') {
      show(`Read word ${addr}`, `The same way as before: the address goes out, “read” goes out, and the word comes back into MDR. This time it is a number, not an instruction.`, { mdr: num(value) }, { mar: 'seen', address: 'seen', command: 'seen', [row(addr)]: 'seen', data: 'now', mdr: 'now' }, token(num(value), 'data'))
      show(`It goes into R${rd}`, `Because the instruction said LOAD, the control unit sends MDR to the registers and not to IR.`, rd ? { [`r${rd}`]: num(value) } : {}, { mdr: 'seen', 'mdr-regs': 'now', regs: 'seen', ...(rd ? { [`r${rd}`]: 'now' as Tone } : {}) }, token(num(value), 'mdr-regs'), `R${rd} = ${num(rd ? value : 0)}`)
    } else {
      show(`R${rd} goes into MDR`, `To write, the word must stand ready on the data bus. So a copy of R${rd} goes into MDR first.`, { mdr: num(value) }, { ...lit(rd), 'mdr-regs': 'now', mdr: 'now' }, token(num(value), '-mdr-regs'))
      show(`Write it at ${addr}`, 'The address, the word and the command “write” go out together. What stood there before is overwritten.', { [row(addr)]: num(value) }, { mar: 'seen', address: 'seen', command: 'seen', mdr: 'seen', data: 'now', [row(addr)]: 'now' }, token(num(value), '-data'), `Memory[${addr}] = ${num(value)}`)
    }
  } else if (op === 'BEQ' || op === 'BNE') {
    show(`Is R${ra} equal to R${rb}?`, 'The ALU subtracts one from the other. If the result is 0, they are equal. Nothing is stored: only the answer yes or no counts.', { alu: num(d.alu!.out) }, { ...lit(ra, rb), 'regs-alu-a': 'now', 'regs-alu-b': 'now', alu: 'now' }, [{ id: 'a', name: num(d.alu!.a), via: ['regs-alu-a'] }, { id: 'b', name: num(d.alu!.b), via: ['regs-alu-b'] }], `${num(d.alu!.a)} − ${num(d.alu!.b)} = ${num(d.alu!.out)}`)
    if (d.taken) show(`Yes, jump: PC becomes ${d.pc}`, `PC had already counted on to ${d.next}. The distance ${imm >= 0 ? `+${imm}` : imm} is added to that, not to the address of the jump itself.`, { pc: String(d.pc) }, { ir: 'seen', 'ir-pc': 'now', pc: 'now' }, token(String(d.pc), 'ir-pc'), `${d.next} ${imm < 0 ? '−' : '+'} ${Math.abs(imm)} = ${d.pc}`)
    else show('No jump: go on', `PC already holds ${d.next}, the next address. So there is nothing left to do.`, {}, { pc: 'now' }, [], `PC = ${d.pc}`)
  } else if (op === 'JUMP' || op === 'CALL' || op === 'JR') {
    if (op === 'CALL') show(`Remember the way back in R${rd}`, `PC already points behind this instruction. That address is kept, so that the program can come back.`, rd < 5 && rd ? { [`r${rd}`]: String(d.next) } : {}, { pc: 'seen', regs: 'now' }, [], `R${rd} = ${d.next}`)
    show(`PC becomes ${d.pc}`, 'A jump is nothing more than this: another address is written into PC. The next fetch simply starts there.', { pc: String(d.pc) }, { ir: 'seen', 'ir-pc': 'now', pc: 'now' }, token(String(d.pc), 'ir-pc'), `PC = ${d.pc}`)
  } else if (op === 'OUT') {
    show(`R${ra} goes to the screen`, 'A device hangs on the same data bus as the memory. The control unit tells the screen, not the memory, to take the word.', { mdr: num(d.shown!), screen: num(d.shown!) }, { ...lit(ra), 'mdr-regs': 'seen', mdr: 'seen', 'data-screen': 'now', screen: 'now' }, token(num(d.shown!), 'data-screen'), `The screen shows ${num(d.shown!)}`)
  } else show('Stop', 'The control unit stops the clock. Without a tick nothing moves, and every register keeps its value.', {}, { ctl: 'now' }, [], 'The program is over')
  return c.done()
}

/** A whole program, one instruction a step. */
function story(p: Program, ds: Done[]): NetLesson {
  const c = computer('A program runs')
  const start: State = { pc: 0, regs: Array(8).fill(0), mem: Object.fromEntries(p.words.map((w, a) => [a, w])), out: [], halted: false }
  const board = (s: State, d: Done | null, tones: Record<string, Tone>): BoardPanel => ({
    id: 'cpu', kind: 'board', wide: WIDE, narrow: NARROW, tones,
    values: { ...memoryRows(p, s), ...registers(s), pc: String(s.pc), mar: '', mdr: '', ir: d ? p.source[d.at] ?? text(d.instr) : '', ctl: d ? d.instr.op : '', alu: d?.alu ? num(d.alu.out) : '', screen: s.out.length ? num(s.out.at(-1)!) : '' },
  })
  c.step('The program stands in memory', 'Instructions and numbers stand in the same memory, one word after another. PC holds 0, so the machine begins at address 0.', [board(start, null, { pc: 'now', m0: 'seen' })])
  for (const d of ds.slice(0, MOST)) {
    const { op, rd, ra, rb, imm } = d.instr
    const s = d.after
    const tones: Record<string, Tone> = { [`m${d.at}`]: 'seen', ir: 'seen' }
    let title = '', why = ''
    if (d.reg && d.reg.n) tones[`r${d.reg.n}`] = 'now'
    if (op === 'LOAD') [title, why, tones[`m${d.data!.addr}`]] = [`R${rd} gets the word at ${d.data!.addr}`, `Fetched from ${d.at}: ${p.source[d.at]}. It needs a second trip to memory, for the number ${num(d.data!.value)}.`, 'done']
    else if (op === 'STORE') [title, why, tones[`m${d.data!.addr}`]] = [`${num(d.data!.value)} is written at ${d.data!.addr}`, `Fetched from ${d.at}: ${p.source[d.at]}. The result leaves the processor and stays in memory.`, 'now']
    else if (op === 'BEQ' || op === 'BNE') [title, why, tones.pc] = [d.taken ? `Jump to ${d.pc}` : 'No jump, go on', `Fetched from ${d.at}: ${p.source[d.at]}. R${ra} is ${num(d.alu!.a)} and R${rb} is ${num(d.alu!.b)}, so PC is ${d.pc} now.`, 'now']
    else if (op === 'JUMP' || op === 'CALL' || op === 'JR') [title, why, tones.pc] = [`Jump to ${d.pc}`, `Fetched from ${d.at}: ${p.source[d.at]}. PC gets a new address.`, 'now']
    else if (op === 'OUT') [title, why, tones.screen] = [`The screen shows ${num(d.shown!)}`, `Fetched from ${d.at}: ${p.source[d.at]}.`, 'now']
    else if (op === 'HALT') [title, why, tones.ctl] = ['Stop', `Fetched from ${d.at}: HALT. The control unit stops the clock.`, 'now']
    else if (op === 'LI') [title, why] = [`R${rd} = ${imm}`, `Fetched from ${d.at}: ${p.source[d.at]}. The number stands in the instruction itself.`]
    else [title, why] = [`R${rd} = ${num(d.reg!.value)}`, `Fetched from ${d.at}: ${p.source[d.at]}. The ALU works on ${num(d.alu!.a)} and ${num(d.alu!.b)}, and the result goes into R${rd}.`]
    c.step(title, why, [board(s, d, tones)], { result: `PC is ${d.pc}` })
  }
  return c.done()
}

export const views: Views = {
  /** One instruction of a program, move by move; the reader chooses which, or writes a program. */
  cycle: view<Data>({
    controls: (d) => [programs(d), { kind: 'number', key: 'n', label: 'Watch instruction', min: 1, max: 12, value: d.watch ?? 1 }],
    make: (d, input: Input) => {
      const { p, ds } = load(input.program)
      fits(ds)
      return moves(p, ds, Math.min(ds.length, Number(input.n)) - 1, d.part)
    },
  }),
  /** The run of a whole program, one instruction a step. */
  program: view<Data>({
    controls: (d) => [programs(d)],
    make: (_, input) => {
      const { p, ds } = load(input.program)
      fits(ds)
      return story(p, ds)
    },
  }),
}
