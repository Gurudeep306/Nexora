/*
  The small assembly languages that exam questions bring along, each with its own
  names: this runs them as they are printed. The first operand gets the result.
  The course's own machine is N16 (n16.ts). No drawing here.
  The second engine is content/gate-notes/_checks/coa/_isa.py.
*/
export interface Line { text: string; op: string; args: string[] }
export interface Code { lines: Line[]; labels: Record<string, number> }
export interface Change { place: string; value: number }
export interface Ran {
  line: number
  /** What it changed: a register, `M[2000]`, or `carry`. */
  changes: Change[]
  reads: number
  writes: number
  /** Set for a jump. */
  taken?: boolean
  /** Two numbers that were compared. */
  compared?: [number, number]
  regs: Record<string, number>
  mem: Record<number, number>
  carry: number
}

const NEEDS: Record<string, number> = { MOV: 2, ADD: 2, SUB: 2, MUL: 2, AND: 2, OR: 2, XOR: 2, CMP: 2, INC: 1, DEC: 1, SHL: 1, SHR: 1, RRC: 1, RLC: 1, JMP: 1, JZ: 1, JNZ: 1, BNZ: 1, JC: 1, HALT: 0, NOP: 0 }
const REG = /^(R\d|[A-DX])$/

export function read(src: string): Code {
  const labels: Record<string, number> = {}
  const lines: Line[] = []
  for (const raw of src.split('\n')) {
    let text = raw.replace(/;.*/, '').trim()
    const m = /^([A-Za-z]\w*)\s*:\s*/.exec(text)
    if (m) {
      labels[m[1].toUpperCase()] = lines.length
      text = text.slice(m[0].length)
    }
    if (!text) continue
    const [, op, rest] = /^(\S+)\s*(.*)$/.exec(text)!
    const args = rest ? rest.split(',').map((a) => a.trim().toUpperCase()) : []
    const need = NEEDS[op.toUpperCase()]
    if (need === undefined) throw new Error(`There is no instruction “${op}” here.`)
    if (args.length !== need) throw new Error(`${op.toUpperCase()} needs ${need} operand${need === 1 ? '' : 's'}: ${text}`)
    lines.push({ text: `${m ? `${m[1]}: ` : ''}${text}`, op: op.toUpperCase(), args })
  }
  if (!lines.length) throw new Error('Write at least one instruction.')
  return { lines, labels }
}

export interface Setup { regs: Record<string, number>; mem?: Record<number, number>; bits?: number; carry?: number }

/** Runs until HALT, the end of the program or `most` instructions. */
export function runToy(code: Code, s: Setup, most = 400): Ran[] {
  const regs = { ...s.regs }
  const mem: Record<number, number> = { ...s.mem }
  const whole = 2 ** (s.bits ?? 16)
  const fit = (v: number) => ((v % whole) + whole) % whole
  let [carry, zero, at] = [s.carry ?? 0, false, 0]
  const out: Ran[] = []
  while (at >= 0 && at < code.lines.length && out.length < most) {
    const { op, args, text } = code.lines[at]
    const r: Ran = { line: at, changes: [], reads: 0, writes: 0, regs: {}, mem: {}, carry }
    const change = (place: string, value: number) => void r.changes.push({ place, value })
    const known = (n: string) => {
      if (!REG.test(n)) throw new Error(`“${n}” is no register or number: ${text}`)
      return (regs[n] ??= 0)
    }
    /** The address an operand names, moving its register for (R)+ and -(R); undefined for a register or a constant. */
    const where = (o: string): number | undefined => {
      let m = /^(-?\d+)?\((\w+)\)(\+?)$/.exec(o)
      if (m && /^\d+$/.test(m[2])) return Number(m[2])
      if (m) {
        const v = known(m[2])
        if (m[3]) change(m[2], (regs[m[2]] = fit(v + 1)))
        return fit(v + Number(m[1] || 0))
      }
      m = /^-\((\w+)\)$/.exec(o)
      if (!m) return undefined
      change(m[1], (regs[m[1]] = fit(known(m[1]) - 1)))
      return regs[m[1]]
    }
    const get = (o: string, addr = where(o)) => {
      if (addr !== undefined) {
        r.reads++
        return mem[addr] ?? 0
      }
      return /^#?-?\d+$/.test(o) ? fit(Number(o.replace('#', ''))) : known(o)
    }
    const set = (o: string, v: number, addr?: number) => {
      const value = fit(v)
      if (addr !== undefined) {
        mem[addr] = value
        r.writes++
        change(`M[${addr}]`, value)
      } else {
        known(o)
        change(o, (regs[o] = value))
      }
      zero = value === 0
      return value
    }
    const jump = (yes: boolean) => {
      r.taken = yes
      const to = code.labels[args[0]]
      if (to === undefined) throw new Error(`There is no line called “${args[0]}”.`)
      return yes ? to : at + 1
    }
    const bit = (v: number) => {
      carry = v
      change('carry', v)
    }
    let next = at + 1
    if (op === 'MOV') {
      const v = get(args[1])
      const z = zero
      set(args[0], v, where(args[0]))
      zero = z
    } else if (['ADD', 'SUB', 'MUL', 'AND', 'OR', 'XOR'].includes(op)) {
      const b = get(args[1])
      const to = where(args[0])
      const a = get(args[0], to)
      set(args[0], op === 'ADD' ? a + b : op === 'SUB' ? a - b : op === 'MUL' ? a * b : op === 'AND' ? a & b : op === 'OR' ? a | b : a ^ b, to)
    } else if (op === 'INC' || op === 'DEC') {
      const to = where(args[0])
      set(args[0], get(args[0], to) + (op === 'INC' ? 1 : -1), to)
    } else if (op === 'CMP') {
      const [a, b] = [get(args[0]), get(args[1])]
      r.compared = [a, b]
      zero = a === b
      carry = a < b ? 1 : 0
    } else if (op === 'SHR') set(args[0], Math.floor(known(args[0]) / 2))
    else if (op === 'SHL') set(args[0], known(args[0]) * 2)
    else if (op === 'RRC') {
      const v = known(args[0])
      const c = carry
      set(args[0], Math.floor(v / 2) + c * (whole / 2))
      bit(v % 2)
    } else if (op === 'RLC') {
      const v = known(args[0]) * 2 + carry
      set(args[0], v)
      bit(v >= whole ? 1 : 0)
    } else if (op === 'JMP') next = jump(true)
    else if (op === 'JZ') next = jump(zero)
    else if (op === 'JNZ' || op === 'BNZ') next = jump(!zero)
    else if (op === 'JC') next = jump(carry === 1)
    else if (op === 'HALT') next = -1
    out.push({ ...r, regs: { ...regs }, mem: { ...mem }, carry })
    at = next
  }
  return out
}
