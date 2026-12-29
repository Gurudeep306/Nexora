/*
  The small language of the live computer, and what the machine does with it. The learner writes

      a = 25            while i < 5 {        if a > b {        print(a)
      c = a + b - 3         i = i + 1            ...
                        }                    } else { ... }

  It becomes a program for N16 (../rules/n16.ts), the machine of the whole course, which runs it for real. Every
  variable lives in main memory, as an unoptimising compiler does it, so each line reads, calculates and writes.
  Exports: compile, moments. No drawing here.
*/
import { assemble, run, text, word, type Done, type Program } from '../rules/n16.ts'

export class CodeError extends Error {
  line: number
  constructor(line: number, why: string) { super(`Line ${line}: ${why}`); this.line = line }
}

export interface Compiled {
  program: Program
  /** For every address: the line of the source it belongs to, counted from 1; 0 for data and the start. */
  line: number[]
  /** Address of every variable and stored number, by name. */
  home: Record<string, number>
  /** The name of what stands at an address. */
  name: Record<number, string>
}

const NAME = /^[A-Za-z_]\w*$/
const COMPARE = /^(.*?)(<=|>=|==|!=|<|>)(.*)$/
const WORDS = new Set(['while', 'if', 'else', 'print', 'int', 'let', 'var'])

/** Turns the learner's lines into a program, or throws a CodeError that says what is wrong and where. */
export function compile(src: string): Compiled {
  const code: { asm: string; line: number }[] = []
  const vars: string[] = []
  const big: number[] = []
  const made = new Set<string>()
  const open: { kind: 'while' | 'if' | 'else'; top: string; end: string; line: number }[] = []
  let labels = 0
  let pending: string[] = []
  const put = (line: number, asm: string) => { code.push({ asm: [...pending, asm].join(' '), line }); pending = [] }
  const mark = (label: string) => pending.push(`${label}:`)

  const lines = src.split('\n').flatMap((raw, i) => {
    const t = raw.replace(/(\/\/|#).*$/, '')
    // "}" and "{" may share a line with other words; each piece is read alone.
    return t.replace(/([{}])/g, ';$1;').split(';').map((s) => ({ t: s.trim(), line: i + 1 })).filter((s) => s.t)
  })
  const load = (term: string, reg: string, line: number) => {
    if (/^\d+$/.test(term)) {
      const v = Number(term)
      if (v > 32767) throw new CodeError(line, `${term} is too large. This machine counts to 32767.`)
      if (v < 256) return put(line, `LI ${reg}, ${v}`)
      if (!big.includes(v)) big.push(v)
      return put(line, `LOAD ${reg}, k_${v}`)
    }
    if (!NAME.test(term) || WORDS.has(term)) throw new CodeError(line, term ? `“${term}” is not a name or a number.` : 'something is missing here.')
    if (!made.has(term)) throw new CodeError(line, `“${term}” has no value yet. Give it one first, for example ${term} = 5.`)
    put(line, `LOAD ${reg}, v_${term}`)
  }
  /** The value of a sum in R1. */
  const value = (expr: string, line: number) => {
    if (/[*/%]/.test(expr)) throw new CodeError(line, 'this machine can add and subtract, but not multiply or divide. Try a loop that adds.')
    const parts = expr.replace(/\s+/g, '').replace(/^-/, '0-').match(/[+-]|[^+-]+/g)
    if (!parts) throw new CodeError(line, 'something is missing here.')
    load(parts[0], 'R1', line)
    for (let i = 1; i < parts.length; i += 2) {
      load(parts[i + 1] ?? '', 'R2', line)
      put(line, `${parts[i] === '+' ? 'ADD' : 'SUB'} R1, R1, R2`)
    }
  }
  /** Goes on when the condition holds, and to `no` when it does not. */
  const test = (cond: string, no: string, line: number) => {
    const m = COMPARE.exec(cond.trim().replace(/^\((.*)\)$/, '$1'))
    if (!m) throw new CodeError(line, 'a condition compares two values, for example i < 5.')
    const [, a, op, b] = m
    value(op === '>' || op === '<=' ? b : a, line)
    put(line, 'ADD R3, R1, R0')
    value(op === '>' || op === '<=' ? a : b, line)
    if (op === '==') put(line, `BNE R3, R1, ${no}`)
    else if (op === '!=') put(line, `BEQ R3, R1, ${no}`)
    else {
      put(line, 'SLT R3, R3, R1')
      put(line, `${op === '<' || op === '>' ? 'BEQ' : 'BNE'} R3, R0, ${no}`)
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const { t, line } = lines[i]
    const block = /^(while|if)\b(.*)$/.exec(t)
    if (block) {
      if (lines[i + 1]?.t !== '{') throw new CodeError(line, `“${block[1]}” needs { after its condition, and } at its end.`)
      const [top, end] = [`t${labels}`, `e${labels++}`]
      mark(top)
      test(block[2], end, line)
      open.push({ kind: block[1] as 'while' | 'if', top, end, line })
      i++
    } else if (t === '}') {
      const b = open.pop()
      if (!b) throw new CodeError(line, 'this } closes nothing.')
      if (b.kind === 'while') put(line, `JUMP ${b.top}`)
      if (b.kind === 'if' && lines[i + 1]?.t === 'else' && lines[i + 2]?.t === '{') {
        const end = `e${labels++}`
        put(line, `JUMP ${end}`)
        mark(b.end)
        open.push({ kind: 'else', top: '', end, line })
        i += 2
      } else mark(b.end)
    } else if (/^print\b/.test(t)) {
      const m = /^print\s*\((.+)\)$/.exec(t)
      if (!m) throw new CodeError(line, 'write it like this: print(a)')
      value(m[1], line)
      put(line, 'OUT R1')
    } else {
      const m = /^(?:(?:int|let|var)\s+)?([^=]+)=(?!=)(.+)$/.exec(t)
      const name = m?.[1].trim() ?? ''
      if (!m || !NAME.test(name) || WORDS.has(name)) throw new CodeError(line, t === '{' ? 'this { belongs to nothing.' : `this machine does not know “${t}”. Try a = 5, print(a), while or if.`)
      value(m[2], line)
      made.add(name)
      if (!vars.includes(name)) vars.push(name)
      put(line, `STORE R1, v_${name}`)
    }
  }
  if (open.length) throw new CodeError(open[open.length - 1].line, 'the { of this line is never closed with }.')
  if (!code.length) throw new CodeError(1, 'write something first, for example a = 5.')
  const last = lines[lines.length - 1].line
  put(last, 'HALT')
  if (vars.length + big.length > 24) throw new CodeError(last, 'that is more variables than this small machine shows. Use fewer names.')
  const asm = ['JUMP main', ...vars.map((v) => `v_${v}: 0`), ...big.map((v) => `k_${v}: ${v}`), ...code.map((c, i) => `${i ? '' : 'main: '}${c.asm}`)]
  let program: Program
  try { program = assemble(asm.join('\n')) } catch (e) {
    throw new CodeError(last, /at most|fit/.test(String(e)) ? 'this program is too long for the small machine. Make it a little shorter.' : String((e as Error).message))
  }
  const data = 1 + vars.length + big.length
  const home = Object.fromEntries([...vars.map((v, i) => [v, 1 + i]), ...big.map((v, i) => [String(v), 1 + vars.length + i])])
  return { program, line: [...Array(data).fill(0), ...code.map((c) => c.line)], home, name: Object.fromEntries(Object.entries(home).map(([n, a]) => [a, n])) }
}

/* ------------------------------------------------------------ the run */

export type Phase = 'start' | 'fetch' | 'decode' | 'read' | 'calculate' | 'memory' | 'write' | 'show' | 'end'

/** One thing the machine does; the drawing shows one of these at a time. */
export interface Moment {
  phase: Phase
  /** Which instruction of the run, or -1 before the first. */
  step: number
  /** The line of the learner's code, from 1; 0 for none. */
  line: number
  /** The instruction as text. */
  instr: string
  /** Fetched or read from main memory, because the cache does not hold it yet. */
  far: boolean
  /** The numbers in the adder now, or those it had last. */
  sum: { a: number; b: number; sub: boolean; out: number }
  /** What moves: the number, and the variable it belongs to. */
  value?: number
  name?: string
  /** Everything on the screen so far, and every variable. */
  out: number[]
  vars: Record<string, number>
  says: string
}

/** Words that travel together from main memory into the cache. */
export const BLOCK = 8
export const LONGEST_RUN = 400
const show = (v: number) => (v > 32767 ? v - 65536 : v)

/** The run of a program, moment by moment. `endless` when it was stopped because it did not end. */
export function moments(c: Compiled): { list: Moment[]; endless: boolean } {
  const ds: Done[] = run(c.program, LONGEST_RUN)
  const list: Moment[] = []
  const [codeHere, dataHere] = [new Set<number>(), new Set<number>()]
  let sum: Moment['sum'] = { a: 0, b: 0, sub: false, out: 0 }
  let vars: Record<string, number> = {}
  let out: number[] = []
  const nameOf = (addr: number) => (/^\d/.test(c.name[addr] ?? '') ? undefined : c.name[addr])
  list.push({ phase: 'start', step: -1, line: 0, instr: '', far: true, sum, out, vars, says: 'Your program is turned into numbers and copied from storage into main memory.' })
  ds.forEach((d, step) => {
    // The jump over the data at the start belongs to no line of the learner's code.
    if (step === 0 && d.instr.op === 'JUMP') return
    const line = c.line[d.at]
    const instr = d.data ? `${d.instr.op} R${d.instr.rd}, ${c.name[d.data.addr] ?? d.data.addr}` : text(d.instr)
    const { op, rd, ra, rb } = d.instr
    const add = (phase: Phase, says: string, more: Partial<Moment> = {}) => list.push({ phase, step, line, instr, far: false, sum, out, vars, says, ...more })
    const b = Math.floor(d.at / BLOCK)
    const far = !codeHere.has(b)
    codeHere.add(b)
    add('fetch', far ? `The next instruction is not in the cache yet, so it comes from main memory, with its neighbours.` : `The next instruction comes from the instruction cache.`, { far, value: c.program.words[d.at] })
    if (op === 'HALT') { add('end', 'The program is finished. The processor waits for the next one.'); return }
    add('decode', `The decoder finds out what it means: ${instr}.`)
    const regs = op === 'LI' || op === 'JUMP' ? [] : op === 'STORE' ? [rd] : op === 'LOAD' ? [] : op === 'OUT' ? [ra] : [ra, rb].filter((r, i) => i === 0 || r)
    const before = step ? ds[step - 1].after.regs : Array(8).fill(0)
    if (regs.length) add('read', regs.length > 1 ? `Registers R${regs[0]} and R${regs[1]} give ${show(before[regs[0]])} and ${show(before[regs[1]])}.` : `Register R${regs[0]} gives ${show(before[regs[0]])}.`, { value: show(before[regs[0]]) })
    if (d.alu) {
      const sub = d.alu.does === 'sub' || d.alu.does === 'slt'
      const raw = sub ? word(d.alu.a - d.alu.b) : d.alu.out
      sum = { a: d.alu.a, b: d.alu.b, sub, out: raw }
      const [x, y, z] = [show(d.alu.a), show(d.alu.b), show(raw)]
      add('calculate', d.data ? `The adder works out the address: ${x} + ${y} = ${z}.`
        : d.alu.does === 'slt' ? `It takes ${y} from ${x}. The result is ${z < 0 ? 'below zero, so yes: it is smaller' : 'not below zero, so no: it is not smaller'}.`
          : op === 'BEQ' || op === 'BNE' ? `It compares by taking ${y} from ${x}: ${z}. ${d.taken ? 'The program jumps.' : 'The program goes straight on.'}`
            : `The adder works: ${x} ${sub ? '−' : '+'} ${y} = ${z}.`, { sum, value: z })
    }
    if (d.data) {
      const block = Math.floor(d.data.addr / BLOCK)
      const miss = !dataHere.has(block)
      dataHere.add(block)
      const [name, value] = [nameOf(d.data.addr), show(d.data.value)]
      const what = name ? `${name}` : 'the number'
      if (d.data.kind === 'write' && name) vars = { ...vars, [name]: value }
      add('memory', d.data.kind === 'read' ? (miss ? `${name ?? 'The number'} is not in the cache: ${value} comes all the way from main memory.` : `The data cache has ${what}: ${value}.`)
        : miss ? `${what} gets the value ${value}. Its place is fetched from main memory first, then changed in the cache.` : `${what} gets the value ${value}, written into the data cache.`, { far: miss, value, name, vars })
    }
    if (op === 'OUT') {
      out = [...out, show(d.shown!)]
      add('show', `${show(d.shown!)} goes to the screen.`, { value: show(d.shown!), out })
    } else if (d.reg && rd) add('write', `Register R${rd} keeps the result: ${show(d.reg.value)}.`, { value: show(d.reg.value) })
  })
  return { list, endless: !ds[ds.length - 1].after.halted }
}

/** The columns of the 64-bit adder for the numbers in it: 16 are used by this machine, and to subtract, b goes in upside down with a carry of 1. */
export interface Column { a: 0 | 1; b: 0 | 1; carry: 0 | 1; sum: 0 | 1; out: 0 | 1 }
export function columnsOf(s: Moment['sum']): Column[] {
  let carry: 0 | 1 = s.sub ? 1 : 0
  return Array.from({ length: 64 }, (_, i) => {
    if (i > 15) return { a: 0, b: 0, carry: 0, sum: 0, out: 0 }
    const a = ((s.a >> i) & 1) as 0 | 1
    const b = (((s.b >> i) & 1) ^ (s.sub ? 1 : 0)) as 0 | 1
    const n = a + b + carry
    const col: Column = { a, b, carry, sum: (n & 1) as 0 | 1, out: (n > 1 ? 1 : 0) as 0 | 1 }
    carry = col.out
    return col
  })
}

export const EXAMPLES: { name: string; code: string }[] = [
  { name: 'Add two numbers', code: 'a = 25\nb = 17\nc = a + b\nprint(c)' },
  { name: 'Count up', code: 'i = 1\nwhile i <= 5 {\n  print(i)\n  i = i + 1\n}' },
  { name: 'Multiply by adding', code: 'x = 6\ny = 7\nsum = 0\nwhile y > 0 {\n  sum = sum + x\n  y = y - 1\n}\nprint(sum)' },
  { name: 'The larger one', code: 'a = 48\nb = 91\nif a > b {\n  print(a)\n} else {\n  print(b)\n}' },
]
