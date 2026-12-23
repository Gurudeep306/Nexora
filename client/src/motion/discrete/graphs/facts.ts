/*
  Nexora Motion, discrete: the facts chapter 11 works out about a graph. No
  drawing here. tests/discrete-graphs.test.js compares every one of them with
  content/gate-notes/_checks/dm/graphlib.py.
*/
import { complement, degree, neighbours, readGraph, type Graph } from '../graph.ts'
import type { Pair } from '../net/net.ts'

export const LETTERS = [...'abcdefghijklmnopqrstuvwxyz']
export const choose = (n: number, k: number): number => (k < 0 || k > n ? 0 : k ? (choose(n - 1, k - 1) * n) / k : 1)
export const some = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
export const joined = (g: Graph) => {
  const on = new Set(g.edges.flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`]))
  return (a: string, b: string) => on.has(`${a}>${b}`)
}
export const degreesOf = (g: Graph) => g.names.map((v) => degree(g, v)).sort((a, b) => b - a)
export const pairsOf = (names: string[]) => names.flatMap((a, i) => names.slice(i + 1).map((b): Pair => [a, b]))
/** "a, b and c" */
export const list = (v: (string | number)[]) => (v.length < 2 ? `${v[0] ?? ''}` : `${v.slice(0, -1).join(', ')} and ${v[v.length - 1]}`)

/** One round of laying a degree sequence off: who is served, by whom, and what everybody still needs after it. */
export interface Round {
  who: number
  to: number[]
  left: number[]
  /** The first one needs more partners than there are. */
  stuck?: boolean
}
/** Lay the largest off, again and again. `left[i]` belongs to vertex i of the sequence as given. */
export function layOff(seq: number[]): { graphic: boolean; rounds: Round[] } {
  const left = [...seq]
  const open = new Set(seq.map((_, i) => i))
  const rounds: Round[] = []
  for (;;) {
    const line = [...open].sort((a, b) => left[b] - left[a] || a - b)
    if (!line.length || left[line[0]] === 0) return { graphic: true, rounds }
    const who = line[0]
    const to = line.slice(1).filter((v) => left[v] > 0).slice(0, left[who])
    if (to.length < left[who]) {
      rounds.push({ who, to, left: [...left], stuck: true })
      return { graphic: false, rounds }
    }
    to.forEach((v) => left[v]--)
    left[who] = 0
    open.delete(who)
    rounds.push({ who, to, left: [...left] })
  }
}

/** Every cycle with k vertices, once: it starts at its first name and goes on to the smaller of its two neighbours. */
export function cycles(g: Graph, k: number): string[][] {
  const near = joined(g)
  const out: string[][] = []
  const go = (path: string[]) => {
    if (path.length === k) {
      if (near(path[k - 1], path[0]) && path[1] < path[k - 1]) out.push(path)
      return
    }
    for (const v of g.names) if (v > path[0] && !path.includes(v) && near(path[path.length - 1], v)) go([...path, v])
  }
  g.names.forEach((v) => go([v]))
  return out
}

/** Every walk with k edges from p to q. */
export function walks(g: Graph, k: number, p: string, q: string): string[][] {
  let all = [[p]]
  for (let i = 0; i < k; i++) all = all.flatMap((w) => neighbours(g, w[w.length - 1]).sort().map((v) => [...w, v]))
  return all.filter((w) => w[k] === q)
}
export const adjacency = (g: Graph, directed = false) => g.names.map((a) => g.names.map((b) => g.edges.filter(([x, y]) => (x === a && y === b) || (!directed && x === b && y === a)).length))
export const times = (a: number[][], b: number[][]) => a.map((r) => b[0].map((_, j) => r.reduce((s, x, k) => s + x * b[k][j], 0)))

/** A renaming of g's vertices that carries every edge of g onto an edge of h, and back; null when there is none. */
export function sameShape(g: Graph, h: Graph): Record<string, string> | null {
  if (g.names.length !== h.names.length || g.edges.length !== h.edges.length) return null
  const [gg, hh] = [joined(g), joined(h)]
  const names = [...g.names].sort((a, b) => degree(g, b) - degree(g, a))
  const map: Record<string, string> = {}
  const go = (i: number): boolean => {
    if (i === names.length) return true
    const v = names[i]
    for (const w of h.names) {
      if (Object.values(map).includes(w) || degree(g, v) !== degree(h, w)) continue
      if (names.slice(0, i).some((u) => gg(u, v) !== hh(map[u], w))) continue
      map[v] = w
      if (go(i + 1)) return true
      delete map[v]
    }
    return false
  }
  return go(0) ? map : null
}
/** The first feature in which two graphs differ, in the order a student checks them; null when all agree. */
export function difference(g: Graph, h: Graph): { what: 'vertices' | 'edges' | 'degrees' | 'cycle'; k?: number; of: [string, string] } | null {
  if (g.names.length !== h.names.length) return { what: 'vertices', of: [`${g.names.length}`, `${h.names.length}`] }
  if (g.edges.length !== h.edges.length) return { what: 'edges', of: [`${g.edges.length}`, `${h.edges.length}`] }
  const [a, b] = [degreesOf(g).join(' '), degreesOf(h).join(' ')]
  if (a !== b) return { what: 'degrees', of: [a, b] }
  for (let k = 3; k <= g.names.length; k++) {
    const [x, y] = [cycles(g, k).length, cycles(h, k).length]
    if (x !== y) return { what: 'cycle', k, of: [`${x}`, `${y}`] }
  }
  return null
}

/** One vertex for each edge, named by its two ends; two are joined when the edges share an end. */
export function lineGraph(g: Graph): Graph {
  const names = g.edges.map(([a, b]) => [a, b].sort().join(''))
  return { names, edges: pairsOf(names).filter(([x, y]) => [...x].some((v) => y.includes(v))) }
}
/** Every graph on the given names: bit i of its number is the i-th pair. */
export const everyGraph = (names: string[]): Graph[] => {
  const all = pairsOf(names)
  return Array.from({ length: 2 ** all.length }, (_, k) => ({ names, edges: all.filter((_, i) => (k >> i) & 1) }))
}
/** The shapes among them, by number of edges, each with the number of labelled drawings that have it. */
export function shapes(names: string[]): { graph: Graph; times: number }[] {
  const out: { graph: Graph; times: number }[] = []
  for (const g of everyGraph(names)) {
    const old = out.find((s) => sameShape(s.graph, g))
    if (old) old.times++
    else out.push({ graph: g, times: 1 })
  }
  return out.sort((a, b) => a.graph.edges.length - b.graph.edges.length)
}

/** Every subset of the names, by size and then by the alphabet. */
export const subsets = (names: string[]): string[] =>
  Array.from({ length: 2 ** names.length }, (_, k) => names.filter((_, i) => (k >> i) & 1).join('')).sort((a, b) => a.length - b.length || (a < b ? -1 : 1))
export interface Rule {
  /** Joined when the two sets share exactly this many elements, … */
  share?: number
  /** … or differ in exactly this many. */
  differ?: number
}
export const common = (x: string, y: string) => [...x].filter((v) => y.includes(v)).join('')
export const linked = (r: Rule, x: string, y: string) => x !== y && (r.share !== undefined ? common(x, y).length === r.share : x.length + y.length - 2 * common(x, y).length === r.differ)
export const ruleText = (r: Rule) => (r.share === 0 ? 'the two sets have no element in common' : r.share !== undefined ? `the two sets share exactly ${some(r.share, 'element')}` : `the two sets differ in exactly ${some(r.differ!, 'element')}`)

export { complement, degree, neighbours, readGraph, type Graph }
