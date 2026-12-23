import type { TArray } from '../../../engine/tracer'
import type { GraphEdge, GraphNode } from '../../../engine/types'
import { byName } from '../graph-basics/kit'

/*
 * Helpers shared by the shortest-path animations: a priority queue drawn as a
 * row kept in pop order, distance badges, and a Dijkstra used to state the
 * true answer in a closing note.
 */

export const INF = Number.POSITIVE_INFINITY

/** "∞" for unreachable, the number otherwise. */
export const show = (d: number | undefined) => (d === undefined || d === INF ? '∞' : String(d))

/**
 * A min-heap as the learner should picture it: the entry popped next sits on
 * the left. Ties break by node name, so every run is the same.
 */
export class HeapRow {
  items: { k: number; v: string }[] = []
  private A: TArray
  constructor(A: TArray) {
    this.A = A
  }
  private label(x: { k: number; v: string }) {
    return `${x.v}:${x.k}`
  }
  push(k: number, v: string) {
    let i = 0
    while (i < this.items.length && (this.items[i].k < k || (this.items[i].k === k && byName(this.items[i].v, v) <= 0))) i++
    this.items.splice(i, 0, { k, v })
    this.A.insert(i, this.label({ k, v }))
    return i
  }
  pop() {
    const top = this.items.shift()!
    this.A.remove(0)
    return top
  }
  get size() {
    return this.items.length
  }
}

/** Plain Dijkstra on a weighted adjacency map (non-negative weights). */
export function dijkstraMap(nodes: string[], adj: Map<string, { to: string; w: number }[]>, srcs: string[]): Record<string, number> {
  const d: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, INF]))
  const done = new Set<string>()
  for (const s of srcs) d[s] = 0
  for (;;) {
    let u: string | null = null
    for (const n of nodes) if (!done.has(n) && d[n] < INF && (u === null || d[n] < d[u])) u = n
    if (u === null) break
    done.add(u)
    for (const { to, w } of adj.get(u)!) if (d[u] + w < d[to]) d[to] = d[u] + w
  }
  return d
}

/** Places nodes on a circle (0–100 box), in the given order. */
export function circle(ids: string[], r = 38): GraphNode[] {
  return ids.map((id, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / ids.length
    return { id, x: Math.round(50 + r * Math.cos(a)), y: Math.round(50 + r * Math.sin(a)) }
  })
}

/** The weight of an edge as a number (edges typed without a weight count 1). */
export const wOf = (e: GraphEdge) => Number(e.w ?? 1)
