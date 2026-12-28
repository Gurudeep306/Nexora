/*
  The bits of an instruction: how wide a field must be, what is left for the rest,
  how opcodes grow, and how much memory instructions take. No drawing here.
  The second engine is content/gate-notes/_checks/coa/_isa.py.
*/

/** The fewest bits that give n things a code of their own. */
export function bitsFor(n: number): number {
  let b = 0
  while (2 ** b < n) b++
  return b
}

/** One kind of instruction in a format whose opcodes may grow: bits its operands take, and how many instructions of it there are. */
export interface Kind { operands: number; used: number }
export interface Level extends Kind {
  /** Bits of its opcode. */
  opcode: number
  /** Codes of this length that are still open when this kind takes its share. */
  open: number
  /** What is left of them for the next kind. */
  left: number
  /** Where its codes begin and end, counted in codes of the longest opcode. */
  from: number
  to: number
}

/** Shares the codes of one format out, the kind with the most operand bits first. Throws when they are not enough. */
export function expand(width: number, kinds: Kind[]): Level[] {
  const last = width - kinds.at(-1)!.operands
  let [left, opcode, from] = [1, 0, 0]
  return kinds.map((k, i) => {
    const op = width - k.operands
    if (op < opcode) throw new Error('Begin with the kind that has the most operand bits.')
    const open = left * 2 ** (op - opcode)
    if (k.used > open) throw new Error(`Only ${open} codes of ${op} bits are open for kind ${i + 1}, but it needs ${k.used}.`)
    const to = from + k.used * 2 ** (last - op)
    const level = { ...k, opcode: op, open, left: open - k.used, from, to }
    ;[left, opcode, from] = [level.left, op, to]
    return level
  })
}

/** The shortest instruction that holds all kinds: once with one opcode length for all, once with opcodes that grow. */
export function lengths(kinds: Kind[]): { fixed: number; opcode: number; growing: number } {
  const opcode = bitsFor(kinds.reduce((a, k) => a + k.used, 0))
  return { opcode, fixed: opcode + Math.max(...kinds.map((k) => k.operands)), growing: bitsFor(kinds.reduce((a, k) => a + k.used * 2 ** k.operands, 0)) }
}

/** Bits that one instruction takes in memory when it may only begin at a multiple of `unit` bits. */
export const stored = (bits: number, unit: number) => Math.ceil(bits / unit) * unit
