/* Operations on a small set, as a table. −1 in the table: the result is not in the set. No React here. */
export interface Op { names: string[]; t: number[][]; /** What a result outside the set is. */ out?: (a: number, b: number) => string }
export type Body = 'triangle' | 'square' | 'brick'
/** One of these ways to give a table. */
export interface OpOf { /** 0 … n − 1 with addition mod n. */ add?: number; /** These numbers with multiplication mod `mod`; 'units' takes all that have an inverse. */ times?: number[] | 'units'; mod?: number; /** Z_a × Z_b, written as digits. */ product?: number[]; /** Rows of names, separated by spaces. */ names?: string; table?: string[]; body?: Body }

const upTo = (n: number) => Array.from({ length: n }, (_, k) => k)
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export const units = (n: number) => upTo(n).filter((k) => gcd(k, n) === 1)

/** The turns that bring a body back onto its place, as maps from place to place. The names say what the reader sees. */
export const TURNS: Record<Body, { names: string[]; about: string[]; maps: number[][] }> = {
  triangle: { names: ['e', 'r', 's', 'a', 'b', 'c'], about: ['leave it', 'a third of a turn', 'two thirds of a turn', 'turn over, place 1 stays', 'turn over, place 2 stays', 'turn over, place 3 stays'], maps: [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]] },
  square: { names: ['e', 'r', 's', 't', 'a', 'b', 'c', 'd'], about: ['leave it', 'a quarter turn', 'a half turn', 'three quarter turns', 'turn over, places 1 and 3 stay', 'turn over, places 2 and 4 stay', 'turn over, 1 and 2 change places', 'turn over, 1 and 4 change places'], maps: [[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2], [0, 3, 2, 1], [2, 1, 0, 3], [1, 0, 3, 2], [3, 2, 1, 0]] },
  brick: { names: ['e', 'a', 'b', 'c'], about: ['leave it', 'half a turn on the table', 'over the long edge', 'over the short edge'], maps: [[0, 1, 2, 3], [2, 3, 0, 1], [3, 2, 1, 0], [1, 0, 3, 2]] },
}
export function readOp(i: OpOf): Op {
  if (i.add) return { names: upTo(i.add).map(String), t: upTo(i.add).map((a) => upTo(i.add!).map((b) => (a + b) % i.add!)) }
  if (i.times) {
    const m = i.mod ?? 0
    if (!(m > 1)) throw new Error('times needs mod')
    const l = i.times === 'units' ? units(m) : i.times
    if (new Set(l).size !== l.length || l.some((x) => x < 0 || x >= m)) throw new Error('times: different numbers below mod')
    return { names: l.map(String), t: l.map((a) => l.map((b) => l.indexOf((a * b) % m))), out: (a, b) => String((l[a] * l[b]) % m) }
  }
  if (i.product) {
    const l = i.product.reduce<number[][]>((p, n) => p.flatMap((x) => upTo(n).map((k) => [...x, k])), [[]])
    const names = l.map((x) => x.join(''))
    return { names, t: l.map((a) => l.map((b) => names.indexOf(a.map((x, k) => (x + b[k]) % i.product![k]).join('')))) }
  }
  if (i.body) {
    const { names, maps } = TURNS[i.body]
    // First a, then b.
    return { names, t: maps.map((a) => maps.map((b) => maps.findIndex((m) => m.every((x, k) => x === b[a[k]])))) }
  }
  const names = (i.names ?? '').split(' ').filter(Boolean)
  const t = (i.table ?? []).map((r) => r.split(' ').map((x) => (x === '·' ? -1 : names.indexOf(x))))
  if (names.length < 2 || t.length !== names.length || t.some((r) => r.length !== names.length)) throw new Error('names, and a row of the table for each of them')
  if ((i.table ?? []).some((r) => r.split(' ').some((x) => x !== '·' && !names.includes(x)))) throw new Error('the table holds a name that is not in the set')
  return { names, t }
}

/* ── The laws, each with the evidence ── */
const all = (t: number[][]) => t.map((_, k) => k)
export function outside(t: number[][]): [number, number] | null { for (const a of all(t)) for (const b of all(t)) if (t[a][b] < 0) return [a, b]; return null }
export function unfair(t: number[][]): [number, number] | null { for (const a of all(t)) for (const b of all(t)) if (t[a][b] !== t[b][a]) return [a, b]; return null }
/** The triples for which the two ways to bracket differ. Needs a closed table. */
export function spoilt(t: number[][]): [number, number, number][] { return all(t).flatMap((a) => all(t).flatMap((b) => all(t).filter((c) => t[t[a][b]][c] !== t[a][t[b][c]]).map((c) => [a, b, c] as [number, number, number]))) }
export const leftOnes = (t: number[][]) => all(t).filter((e) => all(t).every((a) => t[e][a] === a))
export const rightOnes = (t: number[][]) => all(t).filter((e) => all(t).every((a) => t[a][e] === a))
export const one = (t: number[][]): number | null => leftOnes(t).find((e) => rightOnes(t).includes(e)) ?? null
export function inverse(t: number[][], a: number): number | null { const e = one(t); return e === null ? null : (all(t).find((b) => t[a][b] === e && t[b][a] === e) ?? null) }
export const STEPS = ['not closed', 'a set with an operation', 'a semigroup', 'a monoid', 'a group', 'an abelian group'] as const
export function rung(t: number[][]): number {
  if (outside(t)) return 0
  if (spoilt(t).length) return 1
  if (one(t) === null) return 2
  if (all(t).some((a) => inverse(t, a) === null)) return 3
  return unfair(t) ? 4 : 5
}

/* ── Inside a group ── */
export function powers(t: number[][], a: number): number[] { const e = one(t)!; const l = [e]; for (let x = a; x !== e; x = t[x][a]) l.push(x); return l }
/** The smallest subgroup that holds all of `s`. In a finite group closing under the operation is enough. */
export function generated(t: number[][], s: number[]): number[] {
  const got = [one(t)!]
  for (let i = 0; i < got.length; i++) for (const x of s) { const y = t[got[i]][x]; if (!got.includes(y)) got.push(y) }
  return got.sort((a, b) => a - b)
}
export const coset = (t: number[][], h: number[], a: number, side: 'left' | 'right') => h.map((x) => (side === 'left' ? t[a][x] : t[x][a]))
/** Representatives of all cosets, the first is the subgroup itself. */
export function cosets(t: number[][], h: number[], side: 'left' | 'right'): number[] {
  const seen = new Set<number>()
  return all(t).sort((a, b) => Number(b === one(t)) - Number(a === one(t))).filter((a) => { if (seen.has(a)) return false; coset(t, h, a, side).forEach((x) => seen.add(x)); return true })
}
export const isNormal = (t: number[][], h: number[]) => all(t).every((a) => coset(t, h, a, 'left').every((x) => coset(t, h, a, 'right').includes(x)))
export function subgroups(t: number[][]): number[][] {
  const found = new Map<string, number[]>()
  const go = (h: number[]) => { const k = h.join(); if (found.has(k)) return; found.set(k, h); for (const x of all(t)) if (!h.includes(x)) go(generated(t, [...h, x])) }
  go(generated(t, []))
  return [...found.values()].sort((a, b) => a.length - b.length || a[0] - b[0])
}

/* ── Filling the table of a group: no element twice in a row or a column ── */
export const free = (t: number[][], a: number, b: number) => all(t).filter((x) => !t[a].includes(x) && !t.some((r) => r[b] === x))
export interface Forced { a: number; b: number; x: number; why: 'cell' | 'row' | 'column' }
export function forced(t: number[][]): Forced | null {
  const open = all(t).flatMap((a) => all(t).filter((b) => t[a][b] < 0).map((b) => ({ a, b, can: free(t, a, b) })))
  for (const { a, b, can } of open) if (can.length === 1) return { a, b, x: can[0], why: 'cell' }
  for (const { a, b, can } of open) for (const x of can) {
    if (open.filter((o) => o.a === a && o.can.includes(x)).length === 1) return { a, b, x, why: 'row' }
    if (open.filter((o) => o.b === b && o.can.includes(x)).length === 1) return { a, b, x, why: 'column' }
  }
  return null
}
/** An empty cell for which nothing is left. */
export function stuck(t: number[][]): [number, number] | null { for (const a of all(t)) for (const b of all(t)) if (t[a][b] < 0 && !free(t, a, b).length) return [a, b]; return null }
