/* Partial orders on 0 … n − 1: the Hasse diagram and its places, bounds, chains, lines, and what makes a lattice. */
import { broken, close, empty, type Pair, type Rel } from './relation.ts'

export interface Order { names: string[]; /** leq[a][b]: a comes before b, or is b. */ leq: Rel }
/** How a file writes an order: numbers under "divides", sets under "is a subset of", or points with "a<b". */
export interface OrderOf { numbers?: number[]; sets?: string[]; points?: string[]; up?: string[]; /** Place of each point: across, up. */ at?: [number, number][] }
export function readOrder(i: OrderOf): Order {
  const make = <T>(l: T[], name: (x: T) => string, le: (a: T, b: T) => boolean): Order => {
    if (new Set(l).size !== l.length) throw new Error('the same thing stands there twice')
    return { names: l.map(name), leq: l.map((a) => l.map((b) => le(a, b))) }
  }
  if (i.numbers) {
    if (i.numbers.some((x) => !Number.isInteger(x) || x < 1 || x > 999)) throw new Error('whole numbers from 1 to 999')
    return make(i.numbers, String, (a, b) => b % a === 0)
  }
  if (i.sets) return make(i.sets.map((s) => [...s].sort().join('')), (s) => (s ? `{${[...s].join(',')}}` : '∅'), (a, b) => [...a].every((c) => b.includes(c)))
  const names = i.points ?? []
  const m = empty(names.length)
  names.forEach((_, k) => { m[k][k] = true })
  for (const t of i.up ?? []) {
    const [a, b] = t.split('<').map((x) => names.indexOf(x))
    if (!(a >= 0 && b >= 0)) throw new Error(`"${t}" names a point that is not there`)
    m[a][b] = true
  }
  const leq = close(m, 'transitive')
  if (broken(leq, 'antisymmetric')) throw new Error('two points stand before each other')
  return { names, leq }
}
const all = (o: Order) => o.names.map((_, k) => k)
export const less = (o: Order, a: number, b: number) => a !== b && o.leq[a][b]
/** The points strictly between two. */
export const between = (o: Order, a: number, b: number) => all(o).filter((c) => less(o, a, c) && less(o, c, b))
export const strict = (o: Order): Pair[] => all(o).flatMap((a) => all(o).flatMap((b) => (less(o, a, b) ? [[a, b] as Pair] : [])))
export const covers = (o: Order) => strict(o).filter(([a, b]) => !between(o, a, b).length)
/** Length of the longest chain that ends here, from 0. */
export function heights(o: Order): number[] {
  const h: number[] = []
  const of = (b: number): number => (h[b] ??= Math.max(-1, ...all(o).filter((a) => less(o, a, b)).map(of)) + 1)
  all(o).forEach(of)
  return h
}

/* ── Places for the drawing: greater is higher, few crossings, no line through a point. ── */
const orders = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((x, k) => orders([...l.slice(0, k), ...l.slice(k + 1)]).map((r) => [x, ...r])))
const cross = (a: number[], b: number[], c: number[], d: number[]) => { const s = (p: number[], q: number[], r: number[]) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0 }
export const through = (p: number[], a: number[], b: number[]) => { const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy); return t > 0.02 && t < 0.98 && Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy) < 0.27 }
export function places(o: Order, at?: [number, number][]): [number, number][] {
  if (at) return at
  const h = heights(o)
  const lines = covers(o)
  const p: [number, number][] = h.map((y) => [0, y])
  const rows = Array.from({ length: Math.max(...h) + 1 }, (_, y) => all(o).filter((k) => h[k] === y))
  const put = (row: number[], shift: number) => row.forEach((k, i) => { p[k][0] = i - (row.length - 1) / 2 + shift })
  const cost = () => {
    let c = 0
    lines.forEach(([a, b], i) => {
      c += Math.abs(p[a][0] - p[b][0]) + 0.02 * Math.abs(p[a][0])
      for (let k = 0; k < p.length; k++) if (k !== a && k !== b && through(p[k], p[a], p[b])) c += 60
      for (let j = 0; j < i; j++) if (cross(p[a], p[b], p[lines[j][0]], p[lines[j][1]])) c += 4
    })
    return c
  }
  rows.forEach((r) => put(r, 0))
  for (let round = 0; round < 3; round++) for (const [y, row] of rows.entries()) {
    let best = { c: Infinity, row, s: 0 }
    for (const r of orders(row)) for (const s of [0, 0.5, -0.5]) { put(r, s); const c = cost() + (s ? 0.3 : 0); if (c < best.c - 1e-9) best = { c, row: r, s } }
    rows[y] = best.row
    put(best.row, best.s)
  }
  return p
}

/* ── Bounds ── */
export const minimal = (o: Order, s: number[]) => s.filter((x) => !s.some((y) => less(o, y, x)))
export const maximal = (o: Order, s: number[]) => s.filter((x) => !s.some((y) => less(o, x, y)))
export const least = (o: Order, s: number[]) => s.find((x) => s.every((y) => o.leq[x][y])) ?? null
export const greatest = (o: Order, s: number[]) => s.find((x) => s.every((y) => o.leq[y][x])) ?? null
export const upper = (o: Order, s: number[]) => all(o).filter((u) => s.every((x) => o.leq[x][u]))
export const lower = (o: Order, s: number[]) => all(o).filter((d) => s.every((x) => o.leq[d][x]))
export const lub = (o: Order, s: number[]) => least(o, upper(o, s))
export const glb = (o: Order, s: number[]) => greatest(o, lower(o, s))

/* ── Lines: total orders that keep the order ── */
export const ready = (o: Order, done: number[]) => all(o).filter((x) => !done.includes(x) && all(o).every((y) => !less(o, y, x) || done.includes(y)))
export function waysFrom(o: Order, done: number[]): number {
  const n = o.names.length
  const memo = new Map<number, number>()
  const of = (mask: number): number => {
    if (mask === 2 ** n - 1) return 1
    const hit = memo.get(mask)
    if (hit !== undefined) return hit
    const w = ready(o, all(o).filter((k) => mask & (1 << k))).reduce((s, x) => s + of(mask | (1 << x)), 0)
    memo.set(mask, w)
    return w
  }
  return of(done.reduce((m, k) => m | (1 << k), 0))
}
/** The k-th line, from 0. */
export function nthLine(o: Order, k: number): number[] {
  const out: number[] = []
  while (out.length < o.names.length) for (const x of ready(o, out)) { const w = waysFrom(o, [...out, x]); if (k < w) { out.push(x); break } k -= w }
  return out
}

/* ── Chains and antichains ── */
export function longestChain(o: Order): number[] {
  const h = heights(o)
  const out = [h.indexOf(Math.max(...h))]
  while (h[out[0]]) out.unshift(all(o).find((a) => less(o, a, out[0]) && h[a] === h[out[0]] - 1)!)
  return out
}
/** Fewest chains that hold everything: each point hands over to at most one greater one (a matching). */
export function fewestChains(o: Order): number[][] {
  const [next, prev] = [Array<number>(o.names.length).fill(-1), Array<number>(o.names.length).fill(-1)]
  const give = (a: number, tried: Set<number>): boolean => {
    for (const b of all(o)) if (less(o, a, b) && !tried.has(b)) { tried.add(b); if (prev[b] < 0 || give(prev[b], tried)) { next[a] = b; prev[b] = a; return true } }
    return false
  }
  all(o).forEach((a) => give(a, new Set()))
  return all(o).filter((a) => prev[a] < 0).map((a) => { const c = [a]; while (next[c[c.length - 1]] >= 0) c.push(next[c[c.length - 1]]); return c })
}
export function largestAntichain(o: Order): number[] {
  let best: number[] = []
  const go = (k: number, s: number[]) => {
    if (s.length > best.length) best = s
    for (let x = k; x < o.names.length; x++) if (s.every((y) => !o.leq[x][y] && !o.leq[y][x])) go(x + 1, [...s, x])
  }
  go(0, [])
  return best
}

/* ── Lattices ── */
export type Side = 'join' | 'meet'
export const meetOf = (o: Order, side: Side, a: number, b: number) => (side === 'join' ? lub : glb)(o, [a, b])
/** The bounds of a pair on one side, and the nearest of them. One nearest is the answer; two or none, and there is no answer. */
export function near(o: Order, side: Side, a: number, b: number) {
  const bounds = (side === 'join' ? upper : lower)(o, [a, b])
  return { bounds, nearest: (side === 'join' ? minimal : maximal)(o, bounds) }
}
export function gaps(o: Order): { a: number; b: number; side: Side }[] {
  return all(o).flatMap((a) => all(o).slice(a + 1).flatMap((b) => (['join', 'meet'] as Side[]).filter((s) => meetOf(o, s, a, b) === null).map((side) => ({ a, b, side }))))
}
export const isLattice = (o: Order) => !gaps(o).length
/** Both sides of x ∨ (y ∧ z) = (x ∨ y) ∧ (x ∨ z), in a lattice. */
export function sides(o: Order, x: number, y: number, z: number) {
  const [J, M] = [(a: number, b: number) => lub(o, [a, b])!, (a: number, b: number) => glb(o, [a, b])!]
  const [yz, xy, xz] = [M(y, z), J(x, y), J(x, z)]
  return { yz, left: J(x, yz), xy, xz, right: M(xy, xz) }
}
export const spoilers = (o: Order): [number, number, number][] => all(o).flatMap((x) => all(o).flatMap((y) => all(o).filter((z) => { const s = sides(o, x, y, z); return s.left !== s.right }).map((z) => [x, y, z] as [number, number, number])))
export const complements = (o: Order, x: number) => all(o).filter((y) => lub(o, [x, y]) === greatest(o, all(o)) && glb(o, [x, y]) === least(o, all(o)))

/* ── Boxes of steps: the divisors of p^a q^b r^c, or any product of chains ── */
export const inBlock = (tops: number[]) => tops.reduce<number[][]>((l, t) => l.flatMap((p) => Array.from({ length: t + 1 }, (_, k) => [...p, k])), [[]])
export const over = (p: number[], q: number[]) => p.map((x, k) => Math.max(x, q[k]))
export const under = (p: number[], q: number[]) => p.map((x, k) => Math.min(x, q[k]))
