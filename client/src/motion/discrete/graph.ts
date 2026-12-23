/*
  Nexora Motion, discrete: what the graph chapters share. Places for the usual
  drawings, the graph a reader types, and the plain facts about it. Keep an
  algorithm only one chapter needs in that chapter's own folder. The Python twin
  is content/gate-notes/_checks/dm/graphlib.py; tests/discrete-figures.test.js
  compares the two.
*/
import type { Pair, Places } from './net/net.ts'

const r2 = (n: number) => Math.round(n * 1000) / 1000

/** Dots round a circle, the first one on top, clockwise. */
export const circle = (names: string[], r = names.length < 4 ? 0.8 : names.length / 5, [x, y]: [number, number] = [0, 0]): Places =>
  Object.fromEntries(names.map((n, i) => [n, [r2(x + r * Math.sin((2 * Math.PI * i) / names.length)), r2(y - r * Math.cos((2 * Math.PI * i) / names.length))]]))
/** A wheel: the hub in the middle of the circle. */
export const wheel = (hub: string, rim: string[], r?: number): Places => ({ [hub]: [0, 0], ...circle(rim, r) })
/** Two columns (a function, a bipartite graph): the arrows run across. */
export const columns = (left: string[], right: string[], gap = 1.7): Places => {
  const tall = Math.max(left.length, right.length)
  const col = (names: string[], x: number) => names.map((n, i) => [n, [x, i * 0.55 + ((tall - names.length) * 0.55) / 2]] as const)
  return Object.fromEntries([...col(left, 0), ...col(right, gap)]) as Places
}
export const row = (names: string[], y = 0, step = 0.7): Places => Object.fromEntries(names.map((n, i) => [n, [i * step, y]]))
export const lattice = (rows: string[][], step = 0.75): Places => Object.fromEntries(rows.flatMap((r, y) => r.map((n, x) => [n, [x * step, y * step]])))
/** Five dots outside, five inside. */
export const petersen = (outer: string[], inner: string[]): Places => ({ ...circle(outer, 1.45), ...circle(inner, 0.72) })
/** The cube: one square inside the other, so no edges cross. */
export const cube = (outer: string[], inner: string[]): Places => {
  const sq = (n: string[], s: number) => n.map((v, i) => [v, [[-s, -s], [s, -s], [s, s], [-s, s]][i]] as const)
  return Object.fromEntries([...sq(outer, 1.2), ...sq(inner, 0.5)]) as Places
}

/**
 * An order drawn upwards: `covers` are [below, above]. A dot stands one level
 * over the highest one under it; inside a level the dots are sorted by where
 * their neighbours stand.
 */
export function levels(names: string[], covers: Pair[], step: [number, number] = [0.95, 0.8]): Places {
  const under = (n: string) => covers.filter(([, b]) => b === n).map(([a]) => a)
  const over = (n: string) => covers.filter(([a]) => a === n).map(([, b]) => b)
  const level: Record<string, number> = {}
  const up = (n: string): number => (level[n] ??= Math.max(-1, ...under(n).map(up)) + 1)
  names.forEach(up)
  const rows: string[][] = []
  names.forEach((n) => (rows[level[n]] ??= []).push(n))
  const x: Record<string, number> = {}
  const spread = (r: string[]) => r.forEach((n, i) => (x[n] = i - (r.length - 1) / 2))
  rows.forEach(spread)
  for (let k = 0; k < 6; k++)
    for (const r of k % 2 ? [...rows].reverse() : rows) {
      const want = new Map(r.map((n) => [n, (k % 2 ? over(n) : under(n)).map((v) => x[v])] as const))
      const mean = (n: string) => {
        const v = want.get(n)!
        return v.length ? v.reduce((a, b) => a + b, 0) / v.length : x[n]
      }
      r.sort((a, b) => mean(a) - mean(b))
      spread(r)
    }
  // An edge over two levels may run through a dot between them: that dot steps aside.
  for (const r of rows)
    for (const n of r)
      for (const [a, b] of covers) {
        if (level[a] >= level[n] || level[b] <= level[n]) continue
        const t = (level[n] - level[a]) / (level[b] - level[a])
        if (Math.abs(x[a] + (x[b] - x[a]) * t - x[n]) < 0.35) x[n] += x[n] > 0 ? 0.4 : -0.4
      }
  return Object.fromEntries(names.map((n) => [n, [r2(x[n] * step[0]), r2(-level[n] * step[1])]]))
}

export interface Graph {
  names: string[]
  edges: Pair[]
}
/**
 * The graph a reader types: `ab bc cd` or `a-b, b-c`, and a name alone for a
 * dot without edges. `loops` and `multi` allow what a simple graph has not.
 */
export function readGraph(text: string, o: { most?: number; loops?: boolean; multi?: boolean; directed?: boolean } = {}): Graph {
  const most = o.most ?? 8
  const names: string[] = []
  const edges: Pair[] = []
  const seen = new Set<string>()
  const say = (n: string) => names.includes(n) || names.push(n)
  for (const w of text.trim().split(/[\s,;]+/).filter(Boolean)) {
    const p = w.includes('-') || w.includes('>') ? w.split(/->|[->]/) : [...w]
    if (p.length > 2 || p.some((x) => !/^[A-Za-z0-9]{1,2}$/.test(x))) throw new Error(`“${w}” is not an edge. Write two letters for each edge, such as ab.`)
    p.forEach(say)
    if (p.length < 2) continue
    if (p[0] === p[1] && !o.loops) throw new Error(`${w} joins ${p[0]} to itself; this figure has no loops.`)
    const key = o.directed ? p.join('>') : [...p].sort().join('>')
    if (seen.has(key) && !o.multi) throw new Error(`The edge ${w} is there twice.`)
    seen.add(key)
    edges.push([p[0], p[1]])
  }
  if (!names.length) throw new Error('Write at least one edge, such as ab.')
  if (names.length > most) throw new Error(`Use at most ${most} vertices.`)
  names.sort()
  return { names, edges }
}

export const neighbours = (g: Graph, v: string) => g.edges.flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : []))
/** A loop counts twice. */
export const degree = (g: Graph, v: string) => g.edges.reduce((n, [a, b]) => n + Number(a === v) + Number(b === v), 0)
export function components(g: Graph): string[][] {
  const left = new Set(g.names)
  const out: string[][] = []
  for (const s of g.names) {
    if (!left.delete(s)) continue
    const part = [s]
    for (const v of part) for (const w of neighbours(g, v)) if (left.delete(w)) part.push(w)
    out.push(part.sort())
  }
  return out
}
export const complement = (g: Graph): Graph => {
  const on = new Set(g.edges.flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`]))
  return { names: g.names, edges: g.names.flatMap((a, i) => g.names.slice(i + 1).flatMap((b): Pair[] => (on.has(`${a}>${b}`) ? [] : [[a, b]]))) }
}
