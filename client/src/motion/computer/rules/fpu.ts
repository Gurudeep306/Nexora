/*
  The floating-point unit and the fast multiplier: what the hardware does, without any drawing. The second engine is
  content/gate-notes/_checks/coa/_fpu.py; tests/computer-fpu.test.js compares both.

  The small format of the lesson: 1 sign, 4 bits of exponent with bias 7, 3 bits of fraction.
  A number inside the unit is (sign, e, m): m has four bits, 8 to 15, and stands for m / 8 × 2^e.
*/
import { aheadTimes } from './alu.ts'

export const BIAS = 7
export interface Float { s: 0 | 1; e: number; m: number }
export const valueOfFloat = (f: Float) => (f.s ? -1 : 1) * (f.m / 8) * 2 ** f.e

/** What the eight bits mean, highest first. */
export function read(bits: string): { kind: 'normal' | 'small' | 'infinite' | 'none'; s: 0 | 1; E: number; f: number; value: number } {
  const [s, E, f] = [Number(bits[0]) as 0 | 1, parseInt(bits.slice(1, 5), 2), parseInt(bits.slice(5), 2)]
  const sign = s ? -1 : 1
  if (E === 15) return { kind: f ? 'none' : 'infinite', s, E, f, value: f ? NaN : sign * Infinity }
  if (E === 0) return { kind: 'small', s, E, f, value: sign * (f / 8) * 2 ** (1 - BIAS) }
  return { kind: 'normal', s, E, f, value: sign * (1 + f / 8) * 2 ** (E - BIAS) }
}

/** The number, if the format holds it exactly with an exponent of −6 to 7. */
export function toFloat(v: number): Float {
  const s = v < 0 ? 1 : 0
  const e = Math.floor(Math.log2(Math.abs(v)))
  const m = (Math.abs(v) / 2 ** e) * 8
  if (!Number.isInteger(m) || e < 1 - BIAS || e > BIAS) throw new Error(`${v} does not fit into the small format.`)
  return { s, e, m }
}

/** To the nearest four bits; exactly between two, the even one. `low` bits hang below the last place. */
export function round(x: number, low: number): { m: number; rest: number; up: boolean; tie: boolean } {
  const unit = 2 ** low
  const [q, rest] = [Math.floor(x / unit), x % unit]
  const up = rest > unit / 2 || (rest === unit / 2 && q % 2 === 1)
  return { m: q + Number(up), rest, up, tie: rest === unit / 2 }
}

export interface Sum {
  big: Float
  small: Float
  swapped: boolean
  /** Places the smaller one is moved. */
  shift: number
  /** Four bits and G, R, S behind them. */
  aligned: number
  subtract: boolean
  /** Before it is brought back to the form 1.xxx, in the same seven places (and one more in front). */
  raw: number
  /** Places to the right (1) or to the left (below zero) until it is. */
  move: number
  normal: number
  rounded: ReturnType<typeof round>
  /** null: the sum is 0. */
  out: Float | null
}
export function add(a: Float, b: Float): Sum {
  const swapped = b.e > a.e || (b.e === a.e && b.m > a.m)
  const [big, small] = swapped ? [b, a] : [a, b]
  const shift = big.e - small.e
  // Everything that falls out behind S leaves a 1 in it.
  const sticky = (x: number, by: number) => Math.floor(x / 2 ** by) | Number(x % 2 ** by !== 0)
  const aligned = sticky(small.m * 8, shift)
  const subtract = a.s !== b.s
  const raw = big.m * 8 + (subtract ? -aligned : aligned)
  let [move, normal] = [0, raw]
  if (raw >= 128) [move, normal] = [1, sticky(raw, 1)]
  while (normal && normal < 64) [move, normal] = [move - 1, normal * 2]
  const rounded = round(normal, 3)
  const over = rounded.m === 16
  return { big, small, swapped, shift, aligned, subtract, raw, move, normal, rounded, out: raw ? { s: big.s, e: big.e + move + Number(over), m: over ? 8 : rounded.m } : null }
}

export interface Product { e: number; product: number; move: 0 | 1; rounded: ReturnType<typeof round>; out: Float }
/** The significands are multiplied as whole numbers: eight bits, two of them before the point. */
export function times(a: Float, b: Float): Product {
  const product = a.m * b.m
  const move = product >= 128 ? 1 : 0
  const rounded = round(product, 3 + move)
  const over = rounded.m === 16
  return { e: a.e + b.e, product, move, rounded, out: { s: (a.s ^ b.s) as 0 | 1, e: a.e + b.e + move + Number(over), m: over ? 8 : rounded.m } }
}

/* ------------------------------------------------- many rows at once */

/** Three numbers become two with the same sum: no carry goes from place to place. */
export const save = (a: number, b: number, c: number) => ({ sum: a ^ b ^ c, carry: ((a & b) | (a & c) | (b & c)) * 2 })

export interface Line { id: string; v: number; /** The places it can fill. */ from: number; to: number }
/** The rows of a product, and after each level of carry-save adders, until two are left. */
export function tree(m: number, q: number, n: number): { lines: Line[]; groups: number[][] }[] {
  let lines: Line[] = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, v: Math.floor(q / 2 ** i) % 2 ? m * 2 ** i : 0, from: i, to: i + n - 1 }))
  const all: { lines: Line[]; groups: number[][] }[] = []
  for (let level = 1; lines.length > 2; level++) {
    const next: Line[] = []
    const groups: number[][] = []
    for (let i = 0; i < lines.length; i += 3) {
      const g = lines.slice(i, i + 3)
      if (g.length < 3) { next.push(...g); continue }
      groups.push([i, i + 1, i + 2])
      const [from, to] = [Math.min(...g.map((l) => l.from)), Math.max(...g.map((l) => l.to))]
      const { sum, carry } = save(g[0].v, g[1].v, g[2].v)
      next.push({ id: `s${level}.${i}`, v: sum, from, to }, { id: `c${level}.${i}`, v: carry, from: from + 1, to: Math.min(to + 1, 2 * n - 1) })
    }
    all.push({ lines, groups })
    lines = next
  }
  return [...all, { lines, groups: [] }]
}

/** How many rows are left after each level. */
export function levels(rows: number): number[] {
  const all = [rows]
  while (all.at(-1)! > 2) all.push(2 * Math.floor(all.at(-1)! / 3) + (all.at(-1)! % 3))
  return all
}

/** Gates one after another for a product of n bits: a full adder counts 2, the last adder looks ahead in groups of 4. */
export function productTimes(n: number): { one: number; array: number; tree: number; add: number } {
  const last = (w: number) => Math.max(...aheadTimes(w, 4).sum)
  const add = last(2 * n)
  return { one: n * last(n), array: 1 + 2 * (n - 2) + add, tree: 1 + 2 * (levels(n).length - 1) + add, add }
}

/** Guesses for 1 / y (y from 1 to 2), each r × (2 − y r) of the one before, and how many bits of it are right. */
export function guesses(y: number, bits: number, steps: number): { r: number; right: number }[] {
  // The table knows y only by its first `bits` bits, and takes the middle of what that can mean.
  const near = (Math.floor(y * 2 ** bits) + 0.5) / 2 ** bits
  let r = Math.round((1 / near) * 2 ** bits) / 2 ** bits
  return Array.from({ length: steps + 1 }, (_, i) => {
    if (i) r *= 2 - y * r
    const off = Math.abs(1 - y * r)
    return { r, right: off < 2 ** -50 ? 50 : Math.floor(-Math.log2(off)) }
  })
}
