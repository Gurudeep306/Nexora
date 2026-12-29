/*
  Addressing modes: from the fields of an instruction to the operand, one move
  after another. Also what becomes of an address when the program is moved, and
  the distance of a branch. No drawing here.
  The second engine is content/gate-notes/_checks/coa/_isa.py.
*/
export type Mode = 'immediate' | 'direct' | 'indirect' | 'register' | 'register-indirect' | 'displacement' | 'base-index' | 'relative' | 'auto-increment' | 'auto-decrement'

export interface Operand {
  mode: Mode
  /** The number in the instruction: a constant, an address, a distance. */
  a?: number
  reg?: string
  index?: string
  /** Bytes of one item: what an index is multiplied by, and what auto-increment adds; 1 when left out. */
  size?: number
}
export interface Place {
  regs: Record<string, number>
  mem: Record<number, number>
  /** Where the next instruction stands: PC while this one runs. */
  pc: number
}
export type Move =
  | { do: 'take'; value: number }
  | { do: 'register'; reg: string; value: number }
  | { do: 'add'; parts: { from: string; value: number; times?: number }[]; value: number }
  | { do: 'address'; from: 'field' | 'register'; value: number }
  | { do: 'read'; at: number; value: number; what: 'address' | 'operand' }
  | { do: 'change'; reg: string; by: number; value: number }
export interface Found {
  moves: Move[]
  /** The effective address; none when the operand is not in memory. */
  ea?: number
  value: number
  trips: number
  regs: Record<string, number>
}

export function find(o: Operand, m: Place): Found {
  const regs = { ...m.regs }
  const moves: Move[] = []
  const size = o.size ?? 1
  const reg = (r = o.reg!) => {
    const v = r === 'PC' ? m.pc : regs[r]
    if (v === undefined) throw new Error(`There is no register ${r} in this picture.`)
    return v
  }
  const read = (at: number, what: 'address' | 'operand') => {
    const value = m.mem[at]
    if (value === undefined) throw new Error(`The picture does not show address ${at}.`)
    moves.push({ do: 'read', at, value, what })
    return value
  }
  const sum = (parts: { from: string; value: number; times?: number }[]) => {
    const value = parts.reduce((s, p) => s + p.value * (p.times ?? 1), 0)
    moves.push({ do: 'add', parts, value })
    return value
  }
  const change = (r: string, by: number) => {
    regs[r] += by
    moves.push({ do: 'change', reg: r, by, value: regs[r] })
  }
  const done = (value: number, ea?: number): Found => ({ moves, ea, value, regs, trips: moves.filter((x) => x.do === 'read').length })
  const at = (ea: number, from?: 'field' | 'register') => {
    if (from) moves.push({ do: 'address', from, value: ea })
    return done(read(ea, 'operand'), ea)
  }
  switch (o.mode) {
    case 'immediate':
      moves.push({ do: 'take', value: o.a! })
      return done(o.a!)
    case 'register':
      moves.push({ do: 'register', reg: o.reg!, value: reg() })
      return done(reg())
    case 'direct':
      return at(o.a!, 'field')
    case 'indirect':
      moves.push({ do: 'address', from: 'field', value: o.a! })
      return at(read(o.a!, 'address'))
    case 'register-indirect':
      return at(reg(), 'register')
    case 'displacement':
    case 'relative': {
      const r = o.mode === 'relative' ? 'PC' : o.reg!
      return at(sum([{ from: r, value: reg(r) }, { from: 'field', value: o.a! }]))
    }
    case 'base-index':
      return at(sum([{ from: o.reg!, value: reg() }, { from: o.index!, value: reg(o.index), times: size }]))
    case 'auto-increment': {
      const f = at(reg(), 'register')
      change(o.reg!, size)
      return { ...f, regs }
    }
    case 'auto-decrement':
      change(o.reg!, -size)
      return at(regs[o.reg!], 'register')
  }
}

export type Names = 'absolute' | 'relative' | 'base' | 'indirect'
/** A program of words is loaded at `start`, then moved by `by`. Where does the instruction at `at` now lead? Its own target went along. */
export function moved(how: Names, start: number, at: number, target: number, by: number, newBase = false) {
  const field = how === 'relative' ? target - (at + 1) : how === 'base' ? target : start + target
  const pc = start + by + at + 1
  const leads = how === 'relative' ? pc + field : how === 'base' ? (newBase ? start + by : start) + field : field
  return { field, leads, wanted: start + by + target, right: leads === start + by + target }
}

/** What a PC-relative branch must carry. Both are numbers of instructions; `size` is the length of one in addresses. */
export const offset = (branch: number, target: number, size: number) => (target - (branch + 1)) * size

/** The bytes of a number in the order in which they stand in memory. */
export function bytesOf(value: number, bytes: number, order: 'big' | 'little'): number[] {
  const big = Array.from({ length: bytes }, (_, i) => Math.floor(value / 256 ** (bytes - 1 - i)) % 256)
  return order === 'big' ? big : big.reverse()
}
export const numberOf = (bytes: number[], order: 'big' | 'little') => (order === 'big' ? bytes : [...bytes].reverse()).reduce((v, b) => v * 256 + b, 0)

/** The mask of a bit test, and what it does on a register of `bits` bits. */
export type Mask = 'one' | 'ones' | 'pos' | 'low'
export function maskOf(how: Mask, pos: number, bits: number): number {
  const all = 2 ** bits - 1
  return how === 'one' ? 2 ** pos : how === 'ones' ? Math.floor(all / 2 ** pos) : how === 'pos' ? pos & all : 15 & all
}
