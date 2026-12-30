/* Lists of infinite sets, and rows of dominoes that stand for induction. */
import { sup } from './choices.ts'

export const flipped = (rows: string[]) => rows.map((r, i) => (r[i] === '1' ? '0' : '1')).join('')

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export type Walk = 'pairs' | 'fractions' | 'power'
/** Which cells the walk stops at, in its order; a and b count from 0. Fractions are (a + 1)/(b + 1). */
export function walk(kind: Walk, size: number): { a: number; b: number; skip?: boolean }[] {
  const cells = Array.from({ length: size * size }, (_, i) => ({ a: Math.floor(i / size), b: i % size }))
  if (kind === 'power') return cells.sort((x, y) => powerNumber(x.a, x.b) - powerNumber(y.a, y.b))
  return cells.sort((x, y) => x.a + x.b - y.a - y.b || x.b - y.b).map((c) => (kind === 'fractions' && gcd(c.a + 1, c.b + 1) > 1 ? { ...c, skip: true } : c))
}
/** The number that the diagonal walk gives to (a, b), from 0. */
export const pairNumber = (a: number, b: number) => ((a + b) * (a + b + 1)) / 2 + b
export const powerNumber = (a: number, b: number) => (2 * a + 1) * 2 ** b - 1

/** A claim for each number, and the step that carries it on: from k to k + by, which is proved for k ≥ from. */
export interface Claim { says: (n: number) => string; true: (n: number) => boolean; by: number; from: number; first: number; count: number }
const post = (n: number) => { for (let b = 0; b * 5 <= n; b++) if ((n - 5 * b) % 3 === 0) return [(n - 5 * b) / 3, b]; return null }
export const CLAIMS: Record<string, Claim> = {
  power: { says: (n) => `2${sup(n)} > ${n}²: ${2 ** n} against ${n * n}`, true: (n) => 2 ** n > n * n, by: 1, from: 3, first: 1, count: 8 },
  odd: { says: (n) => `the first ${n} odd ${n === 1 ? 'number adds' : 'numbers add'} up to ${n}² = ${n * n}`, true: (n) => Array.from({ length: n }, (_, i) => 2 * i + 1).reduce((a, b) => a + b) === n * n, by: 1, from: 1, first: 1, count: 8 },
  horses: { says: (n) => `any ${n} horses have the same colour`, true: (n) => n === 1, by: 1, from: 2, first: 1, count: 8 },
  stamps: { says: (n) => { const p = post(n); return p ? `${n} rupees from stamps of 3 and 5: ${n} = ${p[0]} · 3 + ${p[1]} · 5` : `${n} rupees cannot be made from stamps of 3 and 5` }, true: (n) => !!post(n), by: 3, from: 3, first: 7, count: 8 },
}
/** Which numbers fall when these are pushed. A number that is false cannot be pushed. */
export function fall(c: Claim, pushed: number[]): number[] {
  const down = new Set(pushed.filter((n) => c.true(n)))
  for (let n = c.first; n < c.first + c.count; n++) if (n - c.by >= c.from && down.has(n - c.by)) down.add(n)
  return [...down].sort((a, b) => a - b)
}
