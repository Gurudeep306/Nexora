/*
  The whole computer at work: one instruction, move by move, and a whole program,
  one instruction a step. What happens is worked out by ../rules/n16.ts.
*/
import { view, type Input, type Views } from '../../compiler/view.ts'
import { grow, who, word } from '../cpu/meet.ts'
import { glyph, keys, pixel, press } from '../cpu/press.ts'
import { loop, trace } from '../cpu/runs.ts'
import { gap, lengths, line, link, passes, walk } from '../cpu/tools.ts'
import { NARROW, ROWS, SHOWN, WIDE } from '../boards/computer.ts'
import { computer, type BoardPanel, type Drawing, type MemoryPanel, type NetLesson, type Token, type Tone } from '../picture.ts'
import type { Panel } from '../../network/picture.ts'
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
    values: { ...memoryRows(p, s), ...registers(s), pc: String(s.pc), mar: '', mdr: '', ir: d ? p.source[d.at] ?? text(d.instr) : '', ctl: d ? d.instr.op : '', alu: d?.alu && !(d.data && !d.instr.ra) ? num(d.alu.out) : '', screen: s.out.length ? num(s.out.at(-1)!) : '' },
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

/* ------------------------------------------------- the parts, one by one */

const PARTS: [id: string, title: string, why: string][] = [
  ['memory', 'Memory keeps everything', 'A long row of numbered places. The number of a place is its address, and each place keeps one word. Instructions and data stand in it side by side.'],
  ['pc', 'PC knows where to read next', 'The program counter holds one address: that of the next instruction. Nothing else in the processor knows how far the program has come.'],
  ['mar', 'MAR asks', 'The memory address register holds the address that memory shall open. Whoever wants something from memory writes the address here first.'],
  ['mdr', 'MDR receives and sends', 'The memory data register holds the word that has just come from memory, or that is about to go there. Every word passes through it.'],
  ['ir', 'IR keeps the instruction', 'The instruction register holds the instruction that is running now. MDR is needed again soon, so the instruction needs a place of its own.'],
  ['ctl', 'The control unit gives the orders', 'It reads the operation code in IR and switches the right parts on, one step after another. It calculates nothing itself.'],
  ['regs', 'Registers hold the numbers in work', 'A handful of places inside the processor. They are reached much faster than memory, but there are only a few of them.'],
  ['alu', 'The ALU calculates', 'Two numbers go in, one comes out: a sum, a difference, a comparison. It keeps nothing, so the result must go into a register at once.'],
  ['screen', 'Devices hang on the same wires', 'Screen, keyboard and disk are reached over the buses too. To the processor they look much like memory.'],
]
/** What the reader taps to get to a part; the wires and the small parts belong to nobody. */
const TAPS: Record<string, string[]> = { memory: Array.from({ length: ROWS }, (_, i) => `m${i}`), regs: SHOWN.map((r) => `r${r}`) }

function tour(p: Program): NetLesson {
  const c = computer('The parts of the computer')
  const taps = Object.fromEntries(PARTS.flatMap(([id, title], step) => (TAPS[id] ?? [id]).map((x) => [x, { step, label: title }])))
  const d = run(p, 1)[0]
  const s = d.after
  for (const [id, title, why] of PARTS) {
    c.step(title, why, [{
      id: 'cpu', kind: 'board', wide: WIDE, narrow: NARROW, taps, tones: { [id]: 'now' },
      values: { ...memoryRows(p, s), ...registers(s), pc: String(s.pc), mar: String(d.at), mdr: p.source[d.at], ir: p.source[d.at], ctl: d.instr.op, screen: '' },
    }])
  }
  return c.done()
}

/* --------------------------------------------- PC and the length of code */

interface Counted { start: number; /** Bytes of one instruction. */ size: number }

function counter({ start, size }: { start: number; size: number }): NetLesson {
  const c = computer('PC counts on')
  const n = Math.floor(12 / size)
  const cells = (at: number): MemoryPanel['cells'] => Array.from({ length: 12 }, (_, i) => {
    const k = Math.floor(i / size)
    return { addr: String(start + i), v: k < n ? `${i % size ? '…' : `instruction ${k + 1}`}` : '', tone: k === at ? 'now' : k < at ? 'seen' : undefined }
  })
  const panel = (at: number, pc: number, tone: Tone): Panel => ({ id: 'm', kind: 'memory', cells: cells(at), pointers: [{ id: 'pc', name: 'PC', at: String(pc), tone }] })
  c.step(`PC starts at ${start}`, `Every address names one byte. An instruction of ${size * 8} bits is ${size} bytes long, so it lies over ${size} addresses. PC points to the first of them.`, [panel(-1, start, 'now')])
  for (let k = 0; k < Math.min(n, 4) - 1; k++) c.step(`Instruction ${k + 1} is fetched`, `All ${size} bytes are read, from ${start + k * size} to ${start + k * size + size - 1}. PC must not stop in the middle of an instruction, so it counts on by ${size}.`, [panel(k, start + (k + 1) * size, 'done')], { result: `${start + k * size} + ${size} = ${start + (k + 1) * size}` })
  c.step('Which values can PC have?', `Without a jump PC only visits the first byte of an instruction. After k instructions it holds ${start} + ${size}k. An address between two of them is never in PC.`, [panel(Math.min(n, 4) - 1, start + (Math.min(n, 4) - 1) * size, 'now')], { result: `PC = ${start} + ${size}·k` })
  return c.done()
}

/* ------------------------------------------------ counting memory trips */

/** An operand: `#5` a number in the instruction, `R1` a register, `B` a word in memory, `@B` a word whose address is in memory, `A[R0]` an address plus a register. */
export interface Trip { what: string; addr: number; value: string; phase: 'fetch' | 'execute'; kind: 'read' | 'write' }
interface Trips {
  /** `ADD to, from`: both are read, `to` is written. `MOV to, from`: only `from` is read. */
  tries: string[]
  /** The address of each name. */
  names: Record<string, number>
  /** What stands in memory and in R0, R1, … */
  mem: Record<string, number>
  regs: number[]
  /** Where the instruction stands. */
  at: number
}

/** Every crossing of the bus that one instruction needs, in order. */
export function trips(d: Trips, src: string): Trip[] {
  const m = /^(ADD|MOV) (\S+), (\S+)$/.exec(src)
  if (!m) throw new Error('Write ADD or MOV with two operands, such as: ADD A[R0], @B')
  const out: Trip[] = []
  const at = (n: string) => d.names[n] ?? d.names[Object.keys(d.names)[0]]
  const names = [m[2], m[3]].map((o) => /^@?([A-Z])(\[R\d\])?$/.exec(o)?.[1])
  const values = [src, ...[m[2], m[3]].flatMap((o, i) => (names[i] ? [String(at(names[i]!))] : o.startsWith('#') ? [o.slice(1)] : []))]
  values.forEach((value, i) => out.push({ what: i ? `word ${i + 1} of the instruction` : 'the instruction', addr: d.at + i, value, phase: 'fetch', kind: 'read' }))
  const read = (addr: number, what: string) => {
    out.push({ what, addr, value: String(d.mem[addr] ?? 0), phase: 'execute', kind: 'read' })
    return d.mem[addr] ?? 0
  }
  /** The address of an operand in memory, fetching it when it is indirect; undefined for a register or a number. */
  const where = (o: string, name?: string): number | undefined => {
    if (!name) return undefined
    if (o.startsWith('@')) return read(at(name), `the address kept in ${name}`)
    const r = /\[R(\d)\]/.exec(o)
    return at(name) + (r ? d.regs[Number(r[1])] : 0)
  }
  const value = (o: string, addr?: number, what = `the operand ${o}`) => (addr !== undefined ? read(addr, what) : o.startsWith('#') ? Number(o.slice(1)) : (d.regs[Number(o[1])] ?? 0))
  const from = value(m[3], where(m[3], names[1]))
  const to = where(m[2], names[0])
  const old = m[1] === 'ADD' ? value(m[2], to) : 0
  if (to !== undefined) out.push({ what: 'the result', addr: to, value: String(old + from), phase: 'execute', kind: 'write' })
  return out
}

const LINK = (cols: number, w: number, h: number): Drawing => ({
  cols, rows: h,
  parts: [
    { id: 'cpu', shape: 'box', name: 'Processor', hue: 'register', at: [0, 0, w, h] },
    { id: 'mem', shape: 'box', name: 'Memory', hue: 'memory', at: [cols - w, 0, w, h] },
  ],
  wires: [
    { id: 'ask', pts: [[w, h * 0.28], [cols - w, h * 0.28]], arrow: 'end', bus: true },
    { id: 'word', pts: [[cols - w, h * 0.74], [w, h * 0.74]], arrow: 'end', bus: true },
    { id: 'back', pts: [[w, h * 0.74], [cols - w, h * 0.74]], arrow: 'end', bus: true },
  ],
})

function countTrips(d: Trips, src: string): NetLesson {
  const all = trips(d, src)
  const c = computer(src)
  const addrs = [...new Set([...all.map((t) => t.addr), ...Object.values(d.names)])].sort((a, b) => a - b)
  const now: Record<number, string> = Object.fromEntries(Object.entries(d.mem).map(([a, v]) => [a, String(v)]))
  for (const t of all) if (t.phase === 'fetch') now[t.addr] = t.value
  const nameAt = new Map(Object.entries(d.names).map(([n, a]) => [a, n]))
  const panels = (n: number): Panel[] => {
    const t = all[n - 1]
    return [
      { id: 'link', kind: 'board', wide: LINK(56, 15, 7), narrow: LINK(23.6, 8, 7), values: { cpu: n ? `trip ${n}` : '', mem: '' }, hide: [t?.kind === 'write' ? 'word' : 'back'], tones: t ? { [t.kind === 'read' ? 'word' : 'back']: 'now', ask: 'seen' } : {}, tokens: t ? [{ id: 'v', name: t.value, via: [t.kind === 'read' ? 'word' : 'back'] }] : [] },
      { id: 'm', kind: 'memory', cells: addrs.map((a) => ({ addr: nameAt.has(a) ? `${nameAt.get(a)} ${a}` : String(a), v: now[a] ?? '0', tone: t?.addr === a ? 'now' : all.slice(0, n).some((x) => x.addr === a) ? 'seen' : undefined })) },
    ]
  }
  const words = all.filter((t) => t.phase === 'fetch').length
  const regs = [...new Set(src.match(/R\d/g) ?? [])].map((r) => `${r} holds ${d.regs[Number(r[1])]}`).join(', ')
  c.step(src, `The instruction is ${words} word${words > 1 ? 's' : ''} long. ${regs ? `${regs}. ` : ''}Every crossing between processor and memory is one trip, and we count them.`, panels(0))
  all.forEach((t, i) => {
    now[t.addr] = t.value
    const rest = all.filter((x) => x.phase === 'execute').indexOf(t)
    const why = t.phase === 'fetch' ? (i ? 'The instruction does not fit into one word. This one carries what stands behind the operation: an address or a number.' : 'The first word says what to do, and how to find both operands.')
      : t.kind === 'write' ? 'The destination is in memory, so the result has to travel back. This trip is easy to forget.'
      : t.what.startsWith('the address') ? 'Indirect means: the name leads to an address, not yet to the operand. So one more trip is needed.' : 'Now the address is known, and the operand itself can be read. Adding a register to an address needs no trip.'
    c.step(`${t.kind === 'read' ? 'Read' : 'Write'} ${t.what}`, why, panels(i + 1), { result: `${i + 1} trip${i ? 's' : ''}: ${Math.min(i + 1, words)} to fetch${rest >= 0 ? `, ${rest + 1} to execute` : ''}` })
  })
  return c.done()
}

export const views: Views = {
  /** The computer grows part by part, each because something was missing. */
  grow,
  /** A task: which part does each job? */
  who,
  /** One word as a number, with a sign, and as an instruction. */
  word,
  /** A run written down: one line of a table for each instruction. */
  trace,
  /** A loop with its test at the top or at the bottom, one line for each test. */
  loop,
  /** One instruction of a program, move by move; the reader chooses which, or writes a program. */
  cycle: view<Data>({
    controls: (d) => [programs(d), { kind: 'number', key: 'n', label: 'Watch instruction', min: 1, max: 12, value: d.watch ?? 1 }],
    make: (d, input: Input) => {
      const { p, ds } = load(input.program)
      fits(ds)
      return moves(p, ds, Math.min(ds.length, Number(input.n)) - 1, d.part)
    },
  }),
  /** One line of C, the instructions it becomes and their words. */
  line,
  /** The two passes of an assembler; with lines of different length; two files, linker and loader. */
  passes,
  lengths,
  link,
  /** A program with missing operands: it is run with what the reader puts in. A pointer over an array of 4-byte numbers. */
  gap,
  walk,
  /** One key press: the wires under the keys, the whole way, a letter as eight bytes, the address of a dot. */
  keys,
  press,
  glyph,
  pixel,
  /** The run of a whole program, one instruction a step. */
  program: view<Data>({
    controls: (d) => [programs(d)],
    make: (_, input) => {
      const { p, ds } = load(input.program)
      fits(ds)
      return story(p, ds)
    },
  }),
  /** Every part of the computer in turn; a tap on a part goes to it. */
  parts: view<{ lines: string[] }>({ make: (d) => tour(assemble(d.lines.join('\n'))) }),
  /** PC over instructions of several bytes. */
  counter: view<Counted>({
    controls: (d) => [
      { kind: 'number', key: 'start', label: 'Start address', min: 0, max: 996, value: d.start, step: 4 },
      { kind: 'choice', key: 'size', label: 'One instruction', options: [['2', '16 bits'], ['3', '24 bits'], ['4', '32 bits']], value: String(d.size) },
    ],
    make: (_, input) => counter({ start: Number(input.start), size: Number(input.size) }),
  }),
  /** One instruction with any operands; each step is one trip to memory. */
  trips: view<Trips>({
    controls: (d) => [{ kind: 'choice', key: 'line', label: 'Instruction', options: d.tries.map((t): [string, string] => [t, t]) }],
    make: (d, input) => countTrips(d, input.line),
  }),
}
