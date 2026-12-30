/* Rules for numbers, written by the reader: "a + 2b", "max(a, b)". And powers modulo n. No React and no eval here. */
import { gcd, units } from './group.ts'

export type Rule = (a: number, b: number) => number
/** Reads + − · ^, brackets, |x|, max and min, and a number in front of a letter ("2b", "ab"). */
export function readRule(text: string): Rule {
  const s = text.toLowerCase().replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '')
  let i = 0
  const fail = (): never => { throw new Error('Write a rule in a and b, like a + 2b or max(a, b).') }
  const eat = (c: string) => (s.startsWith(c, i) ? ((i += c.length), true) : false)
  const need = (c: string) => { if (!eat(c)) fail() }
  const sum = (): Rule => {
    let l = product()
    for (;;) { const m = l; if (eat('+')) { const r = product(); l = (a, b) => m(a, b) + r(a, b) } else if (eat('-')) { const r = product(); l = (a, b) => m(a, b) - r(a, b) } else return l }
  }
  const starts = () => /^(\d|[ab(|]|m(ax|in)\()/.test(s.slice(i)) && !(s[i] === '|' && open)
  let open = false
  const product = (): Rule => {
    let l = signed()
    for (;;) { const m = l; if (eat('*') || starts()) { const r = signed(); l = (a, b) => m(a, b) * r(a, b) } else return l }
  }
  const signed = (): Rule => { if (eat('-')) { const r = signed(); return (a, b) => -r(a, b) } return power() }
  const power = (): Rule => { const l = atom(); if (!eat('^')) return l; const r = power(); return (a, b) => l(a, b) ** r(a, b) }
  const atom = (): Rule => {
    const n = /^\d+/.exec(s.slice(i))
    if (n) { i += n[0].length; const v = +n[0]; return () => v }
    for (const f of ['max', 'min'] as const) if (eat(`${f}(`)) { const x = sum(); need(','); const y = sum(); need(')'); return (a, b) => Math[f](x(a, b), y(a, b)) }
    if (eat('a')) return (a) => a
    if (eat('b')) return (_, b) => b
    if (eat('(')) { const x = sum(); need(')'); return x }
    if (eat('|')) { open = true; const x = sum(); need('|'); open = false; return (a, b) => Math.abs(x(a, b)) }
    return fail()
  }
  if (!s) fail()
  const r = sum()
  if (i < s.length) fail()
  return (a, b) => r(a, b) + 0
}
/** Numbers that the search tries, the small ones first. */
export const field = (from: number) => Array.from({ length: 7 - from }, (_, k) => from + k).sort((x, y) => Math.abs(x) - Math.abs(y) || y - x)
const same = (x: number, y: number) => x === y || (Number.isNaN(x) && Number.isNaN(y))
export const outside = (f: Rule, from: number) => { const l = field(from); for (const a of l) for (const b of l) { const x = f(a, b); if (!Number.isInteger(x) || x < (from < 0 ? -Infinity : from)) return [a, b] } return null }
export const badTriple = (f: Rule, from: number) => { const l = field(from); for (const a of l) for (const b of l) for (const c of l) if (!same(f(f(a, b), c), f(a, f(b, c)))) return [a, b, c]; return null }
export const badPair = (f: Rule, from: number) => { const l = field(from); for (const a of l) for (const b of l) if (!same(f(a, b), f(b, a))) return [a, b]; return null }
export const neutral = (f: Rule, from: number) => { const l = field(from); const far = from < 0 ? [...l, -40, 40] : [...l, 40]; return l.find((e) => far.every((a) => f(e, a) === a && f(a, e) === a)) ?? null }
/** A triple for which f does not spread over g: a f (b g c) against (a f b) g (a f c), and the same from the right. */
export const badSpread = (f: Rule, g: Rule, from: number) => { const l = field(from); for (const a of l) for (const b of l) for (const c of l) if (!same(f(a, g(b, c)), g(f(a, b), f(a, c))) || !same(f(g(b, c), a), g(f(b, a), f(c, a)))) return [a, b, c]; return null }

/* ── Powers ── */
export interface PowerWork { base: number; /** φ(n) when base and n share no factor. */ phi: number | null; rest: number; squares: { e: number; value: number; used: boolean }[]; value: number }
export function power(a: number, k: number, n: number): PowerWork {
  const base = ((a % n) + n) % n
  const phi = gcd(base, n) === 1 ? units(n).length : null
  const rest = phi ? k % phi : k
  const squares: PowerWork['squares'] = []
  let value = 1 % n
  for (let e = 1, s = base; e <= rest; e *= 2, s = (s * s) % n) { const used = Math.floor(rest / e) % 2 === 1; if (used) value = (value * s) % n; squares.push({ e, value: s, used }) }
  return { base, phi, rest, squares, value }
}
/** Reads "13^99 mod 17". */
export function readPower(text: string): [number, number, number] {
  const m = /^\s*(\d{1,6})\s*\^\s*(\d{1,9})\s*mod\s*(\d{1,3})\s*$/i.exec(text)
  if (!m || +m[3] < 2 || +m[2] < 1) throw new Error('Write it like 13^99 mod 17, with a modulus from 2 to 999.')
  return [+m[1], +m[2], +m[3]]
}
/** The smallest k > 0 with a^k = 1 mod n, if there is one. */
export function orderMod(a: number, n: number): number | null { if (gcd(a, n) !== 1) return null; let [k, x] = [1, a % n]; while (x !== 1 % n) { x = (x * a) % n; k++ } return k }
