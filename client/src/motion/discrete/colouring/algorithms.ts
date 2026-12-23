/*
  Nexora Motion, discrete, chapter 14: colourings, matchings and covers of the
  small graphs a reader types (10 vertices at most). Everything is exact: where
  no fast method is known, all cases are tried. No drawing here. The Python twin
  is content/gate-notes/_checks/dm/graphlib.py; tests/discrete-colouring.test.js
  compares the two.
*/
import { neighbours, type Graph } from '../graph.ts'
import type { Pair } from '../net/net.ts'

export const joined = (g: Graph, a: string, b: string) => g.edges.some(([p, q]) => (p === a && q === b) || (p === b && q === a))
export const most = (g: Graph) => Math.max(0, ...g.names.map((v) => neighbours(g, v).length))

/** Every subset of a list, the small ones first, in the order of the list. */
export function subsets<T>(xs: T[]): T[][] {
  const out: T[][] = []
  for (let k = 0; k <= xs.length; k++) {
    const go = (from: number, set: T[]) => {
      if (set.length === k) return void out.push(set)
      for (let i = from; i < xs.length; i++) go(i + 1, [...set, xs[i]])
    }
    go(0, [])
  }
  return out
}

/** All largest sets in which every two are joined. */
export function cliques(g: Graph): string[][] {
  const all = subsets(g.names).filter((s) => s.every((a, i) => s.slice(i + 1).every((b) => joined(g, a, b))))
  const size = all[all.length - 1].length
  return all.filter((s) => s.length === size)
}
export const independent = (g: Graph, s: string[]) => !g.edges.some(([a, b]) => s.includes(a) && s.includes(b))
export const covers = (g: Graph, s: string[]) => g.edges.every(([a, b]) => s.includes(a) || s.includes(b))
/** All smallest sets that touch every edge. */
export function smallestCovers(g: Graph): string[][] {
  const all = subsets(g.names).filter((s) => covers(g, s))
  return all.filter((s) => s.length === all[0].length)
}
/** Independent sets that cannot take one more vertex, the small ones first. */
export const maximalIndependent = (g: Graph) => subsets(g.names).filter((s) => s.length && independent(g, s) && g.names.every((v) => s.includes(v) || s.some((w) => joined(g, v, w))))

export type Colours = Map<string, number>
/** The lowest colour no neighbour has. */
const lowest = (g: Graph, on: Colours, v: string) => {
  const used = new Set(neighbours(g, v).map((w) => on.get(w)))
  let k = 1
  while (used.has(k)) k++
  return k
}
export function greedy(g: Graph, order: string[]): Colours {
  const on: Colours = new Map()
  for (const v of order) on.set(v, lowest(g, on, v))
  return on
}
export const count = (on: Colours) => new Set(on.values()).size
/** A colouring with k colours, or null. */
export function colourWith(g: Graph, k: number): Colours | null {
  const on: Colours = new Map()
  const go = (i: number, used: number): boolean => {
    if (i === g.names.length) return true
    const v = g.names[i]
    for (let c = 1; c <= Math.min(k, used + 1); c++) {
      if (neighbours(g, v).some((w) => on.get(w) === c)) continue
      on.set(v, c)
      if (go(i + 1, Math.max(used, c))) return true
      on.delete(v)
    }
    return false
  }
  return go(0, 0) ? on : null
}
export function chromatic(g: Graph): number {
  let k = 1
  while (!colourWith(g, k)) k++
  return k
}
/**
 * An order that starts with a clique and in which the lowest free colour ends
 * with the fewest colours. First the natural one: next comes the vertex that
 * sees the most colours. If that wastes a colour, the classes of a best
 * colouring one after the other never do.
 */
export function goodOrder(g: Graph, first: string[]): string[] {
  const order = [...first]
  const on = greedy(g, order)
  while (order.length < g.names.length) {
    const sees = (v: string) => new Set(neighbours(g, v).flatMap((w) => on.get(w) ?? [])).size
    const v = g.names.filter((x) => !on.has(x)).sort((a, b) => sees(b) - sees(a) || neighbours(g, b).length - neighbours(g, a).length || (a < b ? -1 : 1))[0]
    on.set(v, lowest(g, on, v))
    order.push(v)
  }
  const k = chromatic(g)
  if (count(on) === k) return order
  const best = colourWith(g, k)!
  // The clique takes 1, 2, …; the other classes follow it.
  const name = new Map(first.map((v, i) => [best.get(v)!, i + 1]))
  for (let c = 1; c <= k; c++) if (!name.has(c)) name.set(c, name.size + 1)
  return [...first, ...g.names.filter((v) => !first.includes(v)).sort((a, b) => name.get(best.get(a)!)! - name.get(best.get(b)!)!)]
}

export interface Forced {
  first: string[]
  /** Each vertex that has one colour left, and the neighbours that take the others. */
  moves: { v: string; colour: number; from: string[] }[]
  /** The vertex that has none left. */
  clash: { v: string; from: string[] }
}
/** With k colours, is a clash forced without one free choice? The shortest such chain, or null. */
export function forced(g: Graph, k: number): Forced | null {
  let best: Forced | null = null
  for (const first of cliques(g)) {
    if (first.length > k) return { first: first.slice(0, k), moves: [], clash: { v: first[k], from: first.slice(0, k) } }
    if (first.length < k) continue
    const on: Colours = new Map(first.map((v, i) => [v, i + 1]))
    const moves: Forced['moves'] = []
    for (;;) {
      const see = g.names.filter((v) => !on.has(v)).map((v) => {
        const from: string[] = []
        for (const w of neighbours(g, v)) if (on.has(w) && !from.some((x) => on.get(x) === on.get(w))) from.push(w)
        return { v, from }
      })
      const clash = see.find((x) => x.from.length === k)
      if (clash) {
        // Only the moves the clash rests on are told.
        const need = new Set(clash.from)
        for (const x of [...moves].reverse()) if (need.has(x.v)) x.from.forEach((w) => need.add(w))
        const kept = moves.filter((x) => need.has(x.v))
        if (!best || kept.length < best.moves.length) best = { first, moves: kept, clash }
        break
      }
      const next = see.find((x) => x.from.length === k - 1)
      if (!next) break
      const colour = Array.from({ length: k }, (_, i) => i + 1).find((c) => !next.from.some((w) => on.get(w) === c))!
      on.set(next.v, colour)
      moves.push({ v: next.v, colour, from: next.from })
    }
  }
  return best
}

/** Layers from the first vertex of every component, and the edge inside a layer that closes an odd cycle. */
export interface Layers {
  /** One list of layers for each component. */
  parts: string[][][]
  parent: Map<string, string>
  depth: Map<string, number>
  /** The odd cycle, its vertices in order; null when two colours are enough. */
  odd: string[] | null
}
export function layers(g: Graph, start = g.names[0]): Layers {
  const depth = new Map<string, number>()
  const parent = new Map<string, string>()
  const parts: string[][][] = []
  for (const s of [start, ...g.names]) {
    if (depth.has(s)) continue
    depth.set(s, 0)
    const part = [[s]]
    for (let k = 0; part[k]?.length; k++) {
      const next: string[] = []
      for (const v of part[k])
        for (const w of neighbours(g, v).sort())
          if (!depth.has(w)) {
            depth.set(w, k + 1)
            parent.set(w, v)
            next.push(w)
          }
      if (next.length) part.push(next)
    }
    parts.push(part)
  }
  let odd: string[] | null = null
  for (const [a, b] of g.edges) {
    if (depth.get(a) !== depth.get(b)) continue
    const [p, q] = [[a], [b]]
    while (p[p.length - 1] !== q[q.length - 1]) {
      p.push(parent.get(p[p.length - 1])!)
      q.push(parent.get(q[q.length - 1])!)
    }
    const cycle = [...p, ...q.reverse().slice(1)]
    if (!odd || cycle.length < odd.length) odd = cycle
  }
  return { parts, parent, depth, odd }
}

/** The fewest colours for the edges, as the edges of each colour. */
export function edgeColours(g: Graph): Pair[][] {
  const deg = new Map(g.names.map((v) => [v, neighbours(g, v).length]))
  const es = [...g.edges].sort((a, b) => deg.get(b[0])! + deg.get(b[1])! - deg.get(a[0])! - deg.get(a[1])!)
  for (let k = most(g); ; k++) {
    // Too many edges for k matchings: no need to try.
    if (k * Math.floor(g.names.length / 2) < es.length) continue
    const at = new Map(g.names.map((v) => [v, new Set<number>()]))
    const got: number[] = []
    const go = (left: number[], used: number): boolean => {
      if (!left.length) return true
      // The edge with the fewest free colours comes next.
      const free = (i: number) => Array.from({ length: Math.min(k, used + 1) }, (_, c) => c).filter((c) => !at.get(es[i][0])!.has(c) && !at.get(es[i][1])!.has(c))
      let [pick, fs] = [left[0], free(left[0])]
      for (const i of left) {
        const f = free(i)
        if (f.length < fs.length) [pick, fs] = [i, f]
      }
      for (const c of fs) {
        got[pick] = c
        es[pick].slice(0, 2).forEach((v) => at.get(v!)!.add(c))
        if (go(left.filter((i) => i !== pick), Math.max(used, c + 1))) return true
        es[pick].slice(0, 2).forEach((v) => at.get(v!)!.delete(c))
      }
      return false
    }
    if (go(es.map((_, i) => i), 0)) return Array.from({ length: k }, (_, c) => es.filter((_, i) => got[i] === c).map(([a, b]): Pair => (a < b ? [a, b] : [b, a])).sort())
  }
}

/** Every matching, the empty one first, then by size. */
export function matchings(g: Graph): Pair[][] {
  const out: Pair[][] = []
  const go = (i: number, m: Pair[]) => {
    if (i === g.edges.length) return void out.push(m)
    go(i + 1, m)
    const [a, b] = g.edges[i]
    if (!m.some((e) => e.includes(a) || e.includes(b))) go(i + 1, [...m, g.edges[i]])
  }
  go(0, [])
  return out.sort((a, b) => a.length - b.length)
}
export const partner = (m: Pair[], v: string) => m.flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : []))[0]
/** The shortest path that starts and ends free and takes every second edge from the matching; null when the matching is a largest one. */
export function augmenting(g: Graph, m: Pair[]): string[] | null {
  const free = g.names.filter((v) => !partner(m, v))
  let ways = free.map((v) => [v])
  while (ways.length) {
    const next: string[][] = []
    for (const p of ways)
      for (const w of neighbours(g, p[p.length - 1])) {
        if (p.includes(w)) continue
        const mate = partner(m, w)
        if (!mate) return [...p, w]
        if (!p.includes(mate)) next.push([...p, w, mate])
      }
    ways = next
  }
  return null
}
export const flip = (m: Pair[], path: string[]): Pair[] => {
  const on = (i: number): Pair => [path[i], path[i + 1]]
  return [...m.filter((e) => !path.includes(e[0])), ...Array.from({ length: path.length / 2 }, (_, i) => on(2 * i))]
}
/** Edges taken in the order they were typed, each one that still fits. */
export const fitting = (g: Graph): Pair[] => g.edges.reduce<Pair[]>((m, e) => (m.some((x) => x.includes(e[0]) || x.includes(e[1])) ? m : [...m, e]), [])
export function largestMatching(g: Graph, from: Pair[] = []): Pair[] {
  for (let m = from; ; ) {
    const p = augmenting(g, m)
    if (!p) return m
    m = flip(m, p)
  }
}

/** What is left without the vertices of `s`, in pieces. */
export function pieces(g: Graph, s: string[]): string[][] {
  const left = new Set(g.names.filter((v) => !s.includes(v)))
  const out: string[][] = []
  for (const v of g.names) {
    if (!left.delete(v)) continue
    const part = [v]
    for (const x of part) for (const w of neighbours(g, x)) if (left.delete(w)) part.push(w)
    out.push(part.sort())
  }
  return out
}
/** The set whose removal leaves the most odd pieces beyond its own size: it shows why no larger matching exists. */
export function tooManyPieces(g: Graph): { out: string[]; odd: string[][]; short: number } {
  let best = { out: [] as string[], odd: [] as string[][], short: -1 }
  for (const s of subsets(g.names)) {
    const odd = pieces(g, s).filter((p) => p.length % 2)
    if (odd.length - s.length > best.short) best = { out: s, odd, short: odd.length - s.length }
  }
  return best
}
/** The vertices of `left` in turn; each takes a partner, along a flipped path if it must. The first that cannot shows a group with too few neighbours. */
export function serve(g: Graph, left: string[]): { rounds: { v: string; path: string[]; m: Pair[] }[]; stuck: { group: string[]; near: string[] } | null } {
  let m: Pair[] = []
  const rounds: { v: string; path: string[]; m: Pair[] }[] = []
  for (const v of left) {
    let ways = [[v]]
    let path: string[] | null = null
    const seen = new Set([v])
    const near = new Set<string>()
    while (ways.length && !path) {
      const next: string[][] = []
      for (const p of ways)
        for (const w of neighbours(g, p[p.length - 1])) {
          if (path || near.has(w)) continue
          near.add(w)
          const mate = partner(m, w)
          if (!mate) path = [...p, w]
          else {
            seen.add(mate)
            next.push([...p, w, mate])
          }
        }
      ways = next
    }
    if (!path) return { rounds, stuck: { group: [...seen].sort(), near: [...near].sort() } }
    m = flip(m, path)
    rounds.push({ v, path, m })
  }
  return { rounds, stuck: null }
}

/** In how many ways k colours fit, all cases tried. */
export function waysToColour(g: Graph, k: number): number {
  const on: Colours = new Map()
  const go = (i: number): number => {
    if (i === g.names.length) return 1
    let sum = 0
    for (let c = 1; c <= k; c++) {
      if (neighbours(g, g.names[i]).some((w) => on.get(w) === c)) continue
      on.set(g.names[i], c)
      sum += go(i + 1)
      on.delete(g.names[i])
    }
    return sum
  }
  return go(0)
}
/** An order in which the earlier neighbours of every vertex are all joined to one another, or null (a cycle without a chord has none). */
export function simpleOrder(g: Graph): string[] | null {
  const left = [...g.names]
  const out: string[] = []
  while (left.length) {
    const i = left.findLastIndex((v) => {
      const w = neighbours(g, v).filter((x) => left.includes(x))
      return w.every((a, k) => w.slice(k + 1).every((b) => joined(g, a, b)))
    })
    if (i < 0) return null
    out.unshift(...left.splice(i, 1))
  }
  return out
}
