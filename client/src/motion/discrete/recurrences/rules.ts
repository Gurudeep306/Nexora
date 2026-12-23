/* Nexora Motion, discrete, chapter 10: a recurrence as the reader types it, and what it gives. The Python twin is _checks/dm/_lib10.py. */
import { add, frac, minus, neg, over, signed, times, whole, type Frac } from '../inclusion/text.ts'

/** The part of a rule that does not hold the sequence: c0 + c1·n + c2·n² + Σ k·rⁿ. */
export interface Extra {
  poly: [number, number, number]
  pow: { k: number; r: number }[]
}
export interface Rule extends Extra {
  /** aₙ = c·aₙ₋₁ + the rest. */
  c: number
  start: number
}
const TERM = /^([+-]?)(\d*)[*·]?(?:(a|n\^?2|n²|n)|(\d+)\^n)?$/
/** "3a + 2n + 1; 5": a stands for the term before; the first value comes after the semicolon. */
export function readRule(text: string, plain = false): Rule {
  const [rule, start, more] = text.replace(/−/g, '-').replace(/\s+/g, '').split(';')
  const r: Rule = { c: 0, start: 0, poly: [0, 0, 0], pow: [] }
  if (!plain && (start === undefined || more !== undefined || !/^-?\d{1,3}$/.test(start))) throw new Error('Write the rule, a semicolon and the first value, such as 3a + 2; 1.')
  r.start = plain ? 0 : Number(start)
  for (const t of rule.replace(/(?<=[^+*·^-])([+-])/g, ' $1').split(' ').filter(Boolean)) {
    // “2^n” reads as a power, “3*2^n” as three of them.
    const p = /^([+-]?)(?:(\d+)[*·])?(\d+)\^n$/.exec(t)
    const x = p ? null : TERM.exec(t)
    if (!p && (!x || t === '+' || t === '-')) throw new Error(`I cannot read “${t}”. Use terms such as 3a, 2n, n^2, 2^n and 5.`)
    if (p) {
      const [k, base] = [Number(p[2] ?? 1) * (p[1] === '-' ? -1 : 1), Number(p[3])]
      if (base < 2 || base > 9) throw new Error('Use a power with a base from 2 to 9.')
      r.pow.push({ k, r: base })
      continue
    }
    const k = Number(x![2] || 1) * (x![1] === '-' ? -1 : 1)
    if (Math.abs(k) > 99) throw new Error('Use factors up to 99.')
    if (x![3] === 'a') r.c += k
    else r.poly[x![3] ? (x![3] === 'n' ? 1 : 2) : 0] += k
  }
  if (!plain && (r.c === 0 || Math.abs(r.c) > 9)) throw new Error('The rule needs the term before it, such as 3a, with a factor from −9 to 9.')
  if (plain && r.c) throw new Error('Write the terms by n only, such as 2n + 3.')
  return r
}
export const extra = (r: Extra, n: number) => r.poly[0] + r.poly[1] * n + r.poly[2] * n * n + r.pow.reduce((s, p) => s + p.k * p.r ** n, 0)
/** The first values, from the index `from` on. */
export function values(r: Rule, count: number, from = 0): number[] {
  const a = [r.start]
  while (a.length < count) a.push(r.c * a.at(-1)! + extra(r, from + a.length))
  return a
}
const term = (k: number, t: string) => `${Math.abs(k) === 1 && t ? '' : Math.abs(k)}${t}`
/** "2n + 1", in the usual order; '0' when nothing is there. */
export function extraText(r: Extra): string {
  const all: [number, string][] = [...r.pow.map((p) => [p.k, `${Math.abs(p.k) === 1 ? '' : '·'}${p.r}ⁿ`] as [number, string]), [r.poly[2], 'n²'], [r.poly[1], 'n'], [r.poly[0], '']]
  const out = all.filter(([k]) => k)
  return out.map(([k, t], i) => (i ? (k < 0 ? ' − ' : ' + ') : k < 0 ? '−' : '') + term(k, t)).join('') || '0'
}
export const ruleText = (r: Rule, a = 'a') => {
  const e = extraText(r)
  return `${a}ₙ = ${r.c === 1 ? '' : minus(r.c)}${a}ₙ₋₁${e === '0' ? '' : e.startsWith('−') ? ` − ${e.slice(1)}` : ` + ${e}`}`
}

/** "5, -6; 1, 2": aₙ = 5aₙ₋₁ − 6aₙ₋₂ with its first two values. */
export interface Linear {
  p: number
  q: number
  s: [number, number]
}
export function readLinear(text: string): Linear {
  const [a, b, c] = text.split(';')
  if (b === undefined || c !== undefined) throw new Error('Write two factors, a semicolon and two first values, such as 5, −6; 1, 2.')
  const [x, y] = [whole(a, -20, 20), whole(b, -50, 50)]
  if (x.length !== 2 || y.length !== 2) throw new Error('Write two factors and two first values, such as 5, −6; 1, 2.')
  if (!x[1]) throw new Error('The second factor is 0, so only one term before is used.')
  return { p: x[0], q: x[1], s: [y[0], y[1]] }
}
export function linearValues({ p, q, s }: Linear, count: number): number[] {
  const a = [...s] as number[]
  while (a.length < count) a.push(p * a.at(-1)! + q * a.at(-2)!)
  return a.slice(0, count)
}
export const linearText = ({ p, q }: Linear, a = 'a') => {
  const one = (k: number, t: string) => `${Math.abs(k) === 1 ? '' : Math.abs(k)}${t}`
  return `${a}ₙ = ${p ? `${p < 0 ? '−' : ''}${one(p, `${a}ₙ₋₁`)}${q < 0 ? ' − ' : ' + '}` : q < 0 ? '−' : ''}${one(q, `${a}ₙ₋₂`)}`
}
export type Solved =
  | { kind: 'two'; r: [number, number]; w: [Frac, Frac] }
  | { kind: 'double'; r: number; w: [Frac, Frac] }
  | { kind: 'root'; r: [number, number]; w: [number, number]; d: number }
/** Roots of r² = pr + q and the weights the first two values give. Halves and other fractions as roots are refused. */
export function solve({ p, q, s }: Linear): Solved {
  const d = p * p + 4 * q
  if (d < 0) throw new Error(`r² = ${minus(p)}r${signed(q)} has no real root, so the values swing. GATE does not ask for these.`)
  const e = Math.sqrt(d)
  if (!Number.isInteger(e)) {
    const r: [number, number] = [(p + e) / 2, (p - e) / 2]
    const w0 = (s[1] - s[0] * r[1]) / (r[0] - r[1])
    return { kind: 'root', r, w: [w0, s[0] - w0], d }
  }
  // p and √d are both odd or both even, so the roots are whole numbers.
  const r: [number, number] = [(p + e) / 2, (p - e) / 2]
  if (e === 0) return { kind: 'double', r: r[0], w: [frac(s[0]), add(over(frac(s[1]), frac(r[0])), frac(-s[0]))] }
  const w = over(frac(s[1] - s[0] * r[1]), frac(r[0] - r[1]))
  return { kind: 'two', r, w: [w, add(frac(s[0]), neg(w))] }
}
export const base = (r: number) => (r < 0 ? `(−${-r})ⁿ` : r === 1 ? '1' : `${r}ⁿ`)
/** "2·3ⁿ − 5ⁿ" from weights and shapes; weights of 0 are left out. */
export function mix(parts: [Frac, string][]): string {
  const out = parts.filter(([w]) => w[0])
  const one = ([p, q]: Frac, t: string) => {
    const k = q === 1 ? String(Math.abs(p)) : `(${Math.abs(p)}/${q})`
    return t === '1' || t === '' ? k.replace(/[()]/g, '') : k === '1' ? t : `${k}·${t}`
  }
  return out.map(([w, t], i) => (i ? (w[0] < 0 ? ' − ' : ' + ') : w[0] < 0 ? '−' : '') + one(w, t)).join('') || '0'
}
/** The formula in words the figure can print. */
export function formula(x: Solved): string {
  if (x.kind === 'two') return mix([[x.w[0], base(x.r[0])], [x.w[1], base(x.r[1])]])
  if (x.kind === 'double') return x.w[1][0] ? (x.r === 1 ? mix([[x.w[1], 'n'], [x.w[0], '1']]) : `(${mix([[x.w[1], 'n'], [x.w[0], '1']])})·${base(x.r)}`) : mix([[x.w[0], base(x.r)]])
  const f = (n: number) => minus(Number(n.toFixed(3)))
  return `${f(x.w[0])}·${f(x.r[0])}ⁿ ${x.w[1] < 0 ? '−' : '+'} ${f(Math.abs(x.w[1]))}·(${f(x.r[1])})ⁿ`
}
export function at(x: Solved, n: number): number {
  if (x.kind === 'two') return (x.w[0][0] / x.w[0][1]) * x.r[0] ** n + (x.w[1][0] / x.w[1][1]) * x.r[1] ** n
  if (x.kind === 'double') return (x.w[0][0] / x.w[0][1] + (x.w[1][0] / x.w[1][1]) * n) * x.r ** n
  return x.w[0] * x.r[0] ** n + x.w[1] * x.r[1] ** n
}

/** A first-order rule split into its free part W·cⁿ and a part of the shape of the right side. */
export interface Forced {
  W: Frac
  /** p(n) = (A + Bn), or k·n·rⁿ and the like; `n` says it was multiplied by n. */
  parts: { coef: Frac; shape: string; f: (n: number) => number }[]
  bumped: boolean
}
export function force(r: Rule): Forced {
  if (r.poly[2]) throw new Error('Use a right side with n, a number or powers; no n² here.')
  const parts: Forced['parts'] = []
  let bumped = false
  const [c0, c1] = r.poly
  const c = frac(r.c)
  const one = add(frac(1), neg(c))
  if (c0 || c1) {
    if (r.c === 1) {
      // aₙ − aₙ₋₁ = c0 + c1·n adds up to c0·n + c1·n(n + 1)/2.
      bumped = true
      const [B, C] = [add(frac(c0), frac(c1, 2)), frac(c1, 2)]
      if (C[0]) parts.push({ coef: C, shape: 'n²', f: (n) => n * n })
      if (B[0]) parts.push({ coef: B, shape: 'n', f: (n) => n })
    } else {
      const B = over(frac(c1), one)
      const A = over(add(frac(c0), neg(times(c, B))), one)
      if (B[0]) parts.push({ coef: B, shape: 'n', f: (n) => n })
      if (A[0]) parts.push({ coef: A, shape: '', f: () => 1 })
    }
  }
  for (const { k, r: b } of r.pow) {
    if (b === r.c) {
      bumped = true
      parts.push({ coef: frac(k), shape: `n·${b}ⁿ`, f: (n) => n * b ** n })
    } else parts.push({ coef: over(frac(k * b), frac(b - r.c)), shape: `${b}ⁿ`, f: (n) => b ** n })
  }
  const at0 = parts.reduce((s, p) => add(s, times(p.coef, frac(p.f(0)))), frac(0))
  return { W: add(frac(r.start), neg(at0)), parts, bumped }
}
export const forcedText = (r: Rule, f: Forced) => mix([[f.W, base(r.c)], ...f.parts.map((p): [Frac, string] => [p.coef, p.shape])])
