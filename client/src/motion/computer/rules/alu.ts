/*
  The arithmetic and logic unit: what its circuits do, without any drawing. The second engine is
  content/gate-notes/_checks/coa/_alu.py; tests/computer-alu.test.js compares both.
  Bits are written lowest first: bits[0] is worth 1.
*/
export type Bit = 0 | 1

export const bitsOf = (v: number, n: number): Bit[] => Array.from({ length: n }, (_, i) => (Math.floor((((v % 2 ** n) + 2 ** n) % 2 ** n) / 2 ** i) % 2) as Bit)
export const valueOf = (b: readonly number[]): number => b.reduce<number>((s, x, i) => s + x * 2 ** i, 0)
export const signedOf = (b: readonly number[]): number => valueOf(b) - (b.at(-1) ? 2 ** b.length : 0)
/** As it is written on paper: the highest bit first. */
export const show = (b: readonly number[]): string => [...b].reverse().join('')

/** One full adder. */
export const fullAdd = (a: number, b: number, c: number): { sum: Bit; carry: Bit } => ({ sum: ((a + b + c) % 2) as Bit, carry: (a + b + c > 1 ? 1 : 0) as Bit })

/** A row of full adders. carries[0] goes in, carries[n] comes out. */
export function addRow(a: readonly number[], b: readonly number[], first = 0): { sum: Bit[]; carries: Bit[] } {
  const sum: Bit[] = []
  const carries = [first as Bit]
  a.forEach((x, i) => {
    const r = fullAdd(x, b[i], carries[i])
    sum.push(r.sum)
    carries.push(r.carry)
  })
  return { sum, carries }
}

/** Zero, carry, sign (N) and overflow (V) of a sum. */
export interface Flags { Z: Bit; C: Bit; N: Bit; V: Bit }
/** Adder and subtractor in one: `sub` turns b round and sends a 1 in as the first carry. */
export function addSub(a: readonly number[], b: readonly number[], sub: boolean): { b2: Bit[]; sum: Bit[]; carries: Bit[]; flags: Flags } {
  const n = a.length
  const b2 = b.map((x) => (sub ? 1 - x : x) as Bit)
  const { sum, carries } = addRow(a, b2, sub ? 1 : 0)
  return { b2, sum, carries, flags: { Z: sum.every((x) => !x) ? 1 : 0, C: carries[n], N: sum[n - 1], V: (carries[n] ^ carries[n - 1]) as Bit } }
}

/** One slice: AND, OR and sum are all worked out; the two choosing wires let one through. */
export const SLICE = ['AND', 'OR', 'sum', 'less'] as const
export function slice(a: number, b: number, c: number, turn: number, less: number, s: number): { b2: Bit; and: Bit; or: Bit; sum: Bit; carry: Bit; out: Bit } {
  const b2 = (b ^ turn) as Bit
  const { sum, carry } = fullAdd(a, b2, c)
  const [and, or] = [(a & b2) as Bit, (a | b2) as Bit]
  return { b2, and, or, sum, carry, out: [and, or, sum, less as Bit][s] }
}

/** What the second input of the adder can be: B, B turned round, all zeros, all ones. S = 0, 1, 2, 3. */
export const SECOND = ['B', 'B′', '0', '1'] as const
/** The arithmetic unit with three choosing bits: S picks the second input, c is the first carry. */
export function arith(a: readonly number[], b: readonly number[], s: number, c: number): { y: Bit[]; sum: Bit[]; carries: Bit[] } {
  const y = b.map((x) => (s === 0 ? x : s === 1 ? 1 - x : s === 2 ? 0 : 1) as Bit)
  return { y, ...addRow(a, y, c) }
}
/** The operation a code stands for. */
export const OPERATION = [['A + B', 'A + B + 1'], ['A − B − 1', 'A − B'], ['A', 'A + 1'], ['A − 1', 'A']] as const

/* ---------------------------------------------------------------- time */

/** When each carry and each sum of a ripple adder is right. `x`: an XOR gate, `g`: an AND or an OR gate. */
export function rippleTimes(n: number, x: number, g: number): { carry: number[]; sum: number[] } {
  // Every slice makes its a XOR b at the start; the carry then needs an AND and an OR in each slice.
  const carry = [0]
  const sum: number[] = []
  for (let i = 0; i < n; i++) {
    sum.push(Math.max(x, carry[i]) + x)
    carry.push(Math.max(x, carry[i]) + 2 * g)
  }
  return { carry, sum }
}
/** Groups of `k` slices that look ahead, the carry going from group to group. All gates take 1. */
export function aheadTimes(n: number, k: number): { carry: number[]; sum: number[] } {
  const groups = Math.ceil(n / k)
  const carry = Array.from({ length: groups + 1 }, (_, j) => (j ? 1 + 2 * j : 0))
  // The carries inside a group come two gates after the carry into it; the lowest group starts from g and p, at 1.
  const sum = Array.from({ length: n }, (_, i) => {
    const j = Math.floor(i / k)
    return (i === 0 ? 1 : i % k ? Math.max(1, carry[j]) + 2 : carry[j]) + 1
  })
  return { carry, sum }
}
/** Generate and propagate, and every carry straight from them. */
export function lookAhead(a: readonly number[], b: readonly number[], first: number): { g: Bit[]; p: Bit[]; carries: Bit[] } {
  const g = a.map((x, i) => (x & b[i]) as Bit)
  const p = a.map((x, i) => (x ^ b[i]) as Bit)
  const carries = [first as Bit]
  for (let i = 1; i <= a.length; i++) {
    let c = first === 1 && p.slice(0, i).every(Boolean)
    for (let j = 0; j < i; j++) c ||= g[j] === 1 && p.slice(j + 1, i).every(Boolean)
    carries.push(c ? 1 : 0)
  }
  return { g, p, carries }
}

/* --------------------------------------------------------------- shift */

export type ShiftKind = 'left' | 'right' | 'arith' | 'rotate'
/** Rows of multiplexers: by 1, by 2, by 4, … Each row moves the word or lets it pass. `from`: where each bit came from; −1 is filled in. */
export function shiftRows(word: readonly number[], by: number, kind: ShiftKind): { by: number; on: boolean; bits: Bit[]; from: number[] }[] {
  const n = word.length
  let bits = [...word] as Bit[]
  const rows = []
  for (let k = 1; k < n; k *= 2) {
    const on = Math.floor(by / k) % 2 === 1
    const from = Array.from({ length: n }, (_, i) => {
      if (!on) return i
      const j = kind === 'left' ? i - k : i + k
      return kind === 'rotate' ? j % n : j < 0 || j >= n ? -1 : j
    })
    const fill = kind === 'arith' ? bits[n - 1] : 0
    bits = from.map((j) => (j < 0 ? fill : bits[j]) as Bit)
    rows.push({ by: k, on, bits, from })
  }
  return rows
}

/* ------------------------------------------------- multiply and divide */

export interface MulStep { bit: Bit; added: boolean; before: { c: Bit; a: Bit[]; q: Bit[] }; sum: { c: Bit; a: Bit[]; q: Bit[] }; after: { c: Bit; a: Bit[]; q: Bit[] } }
/** Unsigned, n cycles: look at the lowest bit of Q, add M or not, shift C, A and Q one place to the right. */
export function multiply(m: number, q0: number, n: number): MulStep[] {
  const M = bitsOf(m, n)
  let [c, a, q] = [0 as Bit, bitsOf(0, n), bitsOf(q0, n)]
  return Array.from({ length: n }, () => {
    const before = { c, a, q }
    const bit = q[0]
    if (bit) {
      const r = addRow(a, M)
      ;[a, c] = [r.sum, r.carries[n]]
    }
    const sum = { c, a, q }
    const all = [...q, ...a, c].slice(1)
    ;[q, a, c] = [all.slice(0, n), all.slice(n, 2 * n), 0]
    return { bit, added: bit === 1, before, sum, after: { c, a, q } }
  })
}

export interface DivStep { shifted: { a: number; q: Bit[] }; tried: number; op: '+' | '−'; bit: Bit; restored: boolean; after: { a: number; q: Bit[] } }
/** Unsigned, n cycles. `restore`: a remainder below 0 is repaired at once; else the next cycle adds instead of subtracting. */
export function divide(x: number, d: number, n: number, restore: boolean): { steps: DivStep[]; q: number; r: number; last: boolean } {
  let a = 0
  let q = bitsOf(x, n)
  const steps: DivStep[] = []
  for (let i = 0; i < n; i++) {
    a = 2 * a + q[n - 1]
    q = [0 as Bit, ...q.slice(0, n - 1)]
    const shifted = { a, q }
    const op = !restore && steps.length && steps.at(-1)!.after.a < 0 ? '+' : '−'
    const tried = op === '−' ? a - d : a + d
    const bit = (tried >= 0 ? 1 : 0) as Bit
    const restored = restore && !bit
    if (!restored) a = tried
    q = [bit, ...q.slice(1)]
    steps.push({ shifted, tried, op, bit, restored, after: { a, q } })
  }
  // Without repairing, a remainder that ends below 0 needs one addition more.
  const last = a < 0
  return { steps, q: valueOf(q), r: last ? a + d : a, last }
}
