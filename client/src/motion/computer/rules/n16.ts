/*
  N16, the machine of the whole course: what it does, without any drawing.
  Its proof is content/gate-notes/_checks/coa/_n16.py, written apart from this
  file; tests/computer-n16.test.js runs both on random programs.

  Exports: OPS, assemble, encode, decode, text, boot, fetchStep, run, reach, word, signed.

  Words of 16 bits; an address names one word. Eight registers R0 to R7, R0 is
  always 0. Every instruction is one word:

    R  op(4) rd(3) ra(3) rb(3) 000      ADD R3, R1, R2
    I  op(4) rd(3) ra(3) imm(6)         ADDI R1, R1, 1     LOAD R1, 6(R2)
    B  op(4) ra(3) rb(3) imm(6)         BEQ R1, R2, loop   counts from the next instruction
    L  op(4) rd(3) imm(9)               LI R1, 40          CALL R7, sub
    J  op(4) imm(12)                    JUMP loop          the address itself
*/

export type Op = 'HALT' | 'ADD' | 'SUB' | 'AND' | 'OR' | 'SLT' | 'ADDI' | 'LI' | 'LOAD' | 'STORE' | 'BEQ' | 'BNE' | 'JUMP' | 'CALL' | 'JR' | 'OUT'
export type Form = 'R' | 'I' | 'M' | 'B' | 'L' | 'J' | 'S' | 'N'
/** Op code (its place in the list) and the form of its operands. M: I with an address written "6(R2)". S: one register. N: none. */
export const OPS: [Op, Form][] = [
  ['HALT', 'N'], ['ADD', 'R'], ['SUB', 'R'], ['AND', 'R'], ['OR', 'R'], ['SLT', 'R'], ['ADDI', 'I'], ['LI', 'L'],
  ['LOAD', 'M'], ['STORE', 'M'], ['BEQ', 'B'], ['BNE', 'B'], ['JUMP', 'J'], ['CALL', 'L'], ['JR', 'S'], ['OUT', 'S'],
]
const CODE = new Map(OPS.map(([op], i) => [op, i]))
const FORM = new Map(OPS)

/** STORE keeps the register it stores in `rd`, as LOAD keeps the one it fills. */
export interface Instr { op: Op; rd: number; ra: number; rb: number; imm: number }

export const word = (v: number) => ((v % 65536) + 65536) % 65536
export const signed = (v: number, bits = 16) => (v >= 2 ** (bits - 1) ? v - 2 ** bits : v)
const field = (v: number, bits: number) => ((v % 2 ** bits) + 2 ** bits) % 2 ** bits

export function encode(i: Instr): number {
  const f = FORM.get(i.op)!
  const op = CODE.get(i.op)! * 4096
  if (f === 'R') return op + i.rd * 512 + i.ra * 64 + i.rb * 8
  if (f === 'I' || f === 'M') return op + i.rd * 512 + i.ra * 64 + field(i.imm, 6)
  if (f === 'B') return op + i.ra * 512 + i.rb * 64 + field(i.imm, 6)
  if (f === 'L') return op + i.rd * 512 + field(i.imm, 9)
  if (f === 'J') return op + field(i.imm, 12)
  if (f === 'S') return op + i.ra * 64
  return op
}

export function decode(w: number): Instr {
  const [op, f] = OPS[Math.floor(w / 4096)]
  const [a, b, c] = [Math.floor(w / 512) % 8, Math.floor(w / 64) % 8, Math.floor(w / 8) % 8]
  const none = { op, rd: 0, ra: 0, rb: 0, imm: 0 }
  if (f === 'R') return { ...none, rd: a, ra: b, rb: c }
  if (f === 'I' || f === 'M') return { ...none, rd: a, ra: b, imm: signed(w % 64, 6) }
  if (f === 'B') return { ...none, ra: a, rb: b, imm: signed(w % 64, 6) }
  // A call names an address, which has no sign; LI holds a number, which has one.
  if (f === 'L') return { ...none, rd: a, imm: op === 'CALL' ? w % 512 : signed(w % 512, 9) }
  if (f === 'J') return { ...none, imm: w % 4096 }
  if (f === 'S') return { ...none, ra: b }
  return none
}

/** As the assembler reads it. A branch shows its distance: +2. */
export function text(i: Instr): string {
  const f = FORM.get(i.op)!
  const { rd, ra, rb, imm } = i
  if (f === 'R') return `${i.op} R${rd}, R${ra}, R${rb}`
  if (f === 'I') return `${i.op} R${rd}, R${ra}, ${imm}`
  if (f === 'M') return ra ? `${i.op} R${rd}, ${imm}(R${ra})` : `${i.op} R${rd}, ${imm}`
  if (f === 'B') return `${i.op} R${ra}, R${rb}, ${imm >= 0 ? '+' : ''}${imm}`
  if (f === 'L') return `${i.op} R${rd}, ${imm}`
  if (f === 'J') return `${i.op} ${imm}`
  if (f === 'S') return `${i.op} R${ra}`
  return i.op
}

export interface Program {
  /** One word each, from address 0. */
  words: number[]
  /** What stands at each address, as written: the instruction, or the number. */
  source: string[]
  /** true where the word was written as an instruction. */
  code: boolean[]
  labels: Record<string, number>
}

export const LONGEST = 64

/** Turns a program into words. Throws a sentence for the reader when it cannot. A line: `label: OP a, b, c ; remark`, or a number, which is data. */
export function assemble(src: string): Program {
  const lines = src.split('\n').map((l, i) => ({ n: i + 1, t: l.replace(/[;#].*$/, '').trim() }))
  const labels: Record<string, number> = {}
  const items: { n: number; t: string }[] = []
  for (const { n, t } of lines) {
    let rest = t
    for (let m = /^([A-Za-z_]\w*)\s*:\s*/.exec(rest); m; m = /^([A-Za-z_]\w*)\s*:\s*/.exec(rest)) {
      if (Object.hasOwn(labels, m[1])) throw new Error(`Line ${n}: the name “${m[1]}” is used twice.`)
      if (/^R\d+$/i.test(m[1])) throw new Error(`Line ${n}: “${m[1]}” is a register, so it cannot be a name.`)
      labels[m[1]] = items.length
      rest = rest.slice(m[0].length)
    }
    if (rest) items.push({ n, t: rest })
  }
  if (!items.length) throw new Error('Write at least one instruction.')
  if (items.length > LONGEST) throw new Error(`The program has ${items.length} words; this machine shows at most ${LONGEST}.`)
  const program: Program = { words: [], source: [], code: [], labels }
  items.forEach(({ n, t }, at) => {
    const fail = (why: string): never => { throw new Error(`Line ${n}: ${why}`) }
    if (/^-?\d+$/.test(t)) {
      const v = Number(t)
      if (v < -32768 || v > 65535) fail(`${t} does not fit in 16 bits.`)
      program.words.push(word(v))
      program.source.push(t)
      program.code.push(false)
      return
    }
    const m = /^([A-Za-z]+)\s*(.*)$/.exec(t) ?? fail(`“${t}” is not an instruction.`)
    const op = m[1].toUpperCase() as Op
    const f = FORM.get(op) ?? fail(`there is no instruction “${m[1]}”. N16 knows ${OPS.map((o) => o[0]).join(', ')}.`)
    const args = m[2] ? m[2].split(',').map((a) => a.trim()) : []
    const want = { R: 3, I: 3, M: 2, B: 3, L: 2, J: 1, S: 1, N: 0 }[f]
    if (args.length !== want) fail(`${op} needs ${want === 0 ? 'nothing after it' : `${want} operand${want > 1 ? 's' : ''}, separated by commas`}.`)
    const reg = (a: string) => (/^R[0-7]$/i.test(a) ? Number(a[1]) : fail(`“${a}” is not a register; there are R0 to R7.`))
    const num = (a: string) => (/^[+-]?\d+$/.test(a) ? Number(a) : Object.hasOwn(labels, a) ? labels[a] : fail(`there is no name “${a}” in the program.`))
    const fit = (v: number, lo: number, hi: number, what: string) => (v >= lo && v <= hi ? v : fail(`${what} ${v} does not fit; the instruction has room for ${lo} to ${hi}.`))
    const i: Instr = { op, rd: 0, ra: 0, rb: 0, imm: 0 }
    if (f === 'R') Object.assign(i, { rd: reg(args[0]), ra: reg(args[1]), rb: reg(args[2]) })
    else if (f === 'I') Object.assign(i, { rd: reg(args[0]), ra: reg(args[1]), imm: fit(num(args[2]), -32, 31, 'the number') })
    else if (f === 'M') {
      const p = /^(.*?)\s*\(\s*(R[0-7])\s*\)$/i.exec(args[1])
      Object.assign(i, { rd: reg(args[0]), ra: p ? reg(p[2]) : 0, imm: fit(p && !p[1] ? 0 : num(p ? p[1] : args[1]), -32, 31, 'the address') })
    } else if (f === 'B') {
      const to = args[2]
      const far = /^[+-]?\d+$/.test(to) ? Number(to) : num(to) - (at + 1)
      Object.assign(i, { ra: reg(args[0]), rb: reg(args[1]), imm: fit(far, -32, 31, 'the distance') })
    } else if (f === 'L') Object.assign(i, { rd: reg(args[0]), imm: op === 'CALL' ? fit(num(args[1]), 0, 511, 'the address') : fit(num(args[1]), -256, 255, 'the number') })
    else if (f === 'J') i.imm = fit(num(args[0]), 0, 4095, 'the address')
    else if (f === 'S') i.ra = reg(args[0])
    program.words.push(encode(i))
    program.source.push(text(i))
    program.code.push(true)
  })
  return program
}

export interface State {
  pc: number
  regs: number[]
  /** 65536 words; what is not here is 0. */
  mem: Record<number, number>
  out: number[]
  halted: boolean
}
export const boot = (p: Program): State => ({ pc: 0, regs: Array(8).fill(0), mem: Object.fromEntries(p.words.map((w, a) => [a, w])), out: [], halted: false })

/** What one instruction did, in the order the machine does it. */
export interface Done {
  /** Its address. */
  at: number
  instr: Instr
  /** The two numbers the ALU got, what it was told to do, and its result. */
  alu?: { a: number; b: number; does: 'add' | 'sub' | 'and' | 'or' | 'slt'; out: number }
  /** Data in memory: read or written. */
  data?: { kind: 'read' | 'write'; addr: number; value: number }
  /** A register that got a new value. */
  reg?: { n: number; value: number }
  /** What was shown on the screen. */
  shown?: number
  /** PC after the fetch, and at the end. They differ when it jumped. */
  next: number
  pc: number
  /** For BEQ and BNE: did it jump? */
  taken?: boolean
  after: State
}

/** Runs one instruction. */
export function fetchStep(s: State): Done {
  const at = s.pc
  const instr = decode(s.mem[at] ?? 0)
  const { op, rd, ra, rb, imm } = instr
  const next = word(at + 1)
  const after: State = { pc: next, regs: [...s.regs], mem: { ...s.mem }, out: [...s.out], halted: false }
  const done: Done = { at, instr, next, pc: next, after }
  const [a, b] = [s.regs[ra], s.regs[rb]]
  const put = (n: number, v: number) => {
    done.reg = { n, value: n ? v : 0 }
    if (n) after.regs[n] = v
  }
  const alu = (x: number, y: number, does: NonNullable<Done['alu']>['does']) => {
    const out = does === 'add' ? word(x + y) : does === 'sub' ? word(x - y) : does === 'slt' ? Number(signed(x) < signed(y)) : does === 'and' ? x & y : x | y
    done.alu = { a: x, b: y, does, out }
    return out
  }
  if (op === 'HALT') {
    after.halted = true
    // It stays where it is: nothing is fetched after it.
  } else if (op === 'ADD' || op === 'SUB' || op === 'AND' || op === 'OR' || op === 'SLT') put(rd, alu(a, b, op.toLowerCase() as 'add'))
  else if (op === 'ADDI') put(rd, alu(a, word(imm), 'add'))
  else if (op === 'LI') put(rd, word(imm))
  else if (op === 'LOAD') {
    const addr = alu(a, word(imm), 'add')
    done.data = { kind: 'read', addr, value: s.mem[addr] ?? 0 }
    put(rd, done.data.value)
  } else if (op === 'STORE') {
    const addr = alu(a, word(imm), 'add')
    done.data = { kind: 'write', addr, value: s.regs[rd] }
    after.mem[addr] = s.regs[rd]
  } else if (op === 'BEQ' || op === 'BNE') {
    const zero = alu(a, b, 'sub') === 0
    done.taken = op === 'BEQ' ? zero : !zero
    if (done.taken) done.pc = word(next + imm)
  } else if (op === 'JUMP') done.pc = imm
  else if (op === 'CALL') {
    put(rd, next)
    done.pc = imm
  } else if (op === 'JR') done.pc = a
  else if (op === 'OUT') {
    done.shown = a
    after.out.push(a)
  }
  after.pc = done.pc
  return done
}

/** Runs until HALT, or `most` instructions. */
export function run(p: Program, most = 500): Done[] {
  const out: Done[] = []
  let s = boot(p)
  while (!s.halted && out.length < most) {
    const d = fetchStep(s)
    out.push(d)
    s = d.after
  }
  return out
}

/** The addresses a run touches as data, in order of address. */
export const reach = (ds: Done[]) => [...new Set(ds.flatMap((d) => (d.data ? [d.data.addr] : [])))].sort((a, b) => a - b)
