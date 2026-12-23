import type { GraphEdge } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { adjacency, byName, parseEdges } from '../graph-basics/kit'

/*
 * Helpers shared by the advanced-graphs animations: reading arrows and roads,
 * random graphs with a few strongly connected groups, and a reference SCC
 * labelling used to state true answers in closing notes.
 */

export const ARROW_HINT = 'Arrows like A-B (A points to B)'
export const ROAD_HINT = 'Two-way roads like A-B'

const LETTERS = 'ABCDEFGHIJKL'

/** A directed graph, neighbours in name order. */
export function readArrows(text: unknown, maxNodes = 9, maxEdges = 16) {
  const g = parseEdges(String(text), { maxNodes, maxEdges })
  return { ...g, adj: adjacency(g.nodes, g.edges, true) }
}

/** An undirected graph, neighbours in name order (no edge listed both ways). */
export function readRoads(text: unknown, maxNodes = 9, maxEdges = 14) {
  const g = parseEdges(String(text), { maxNodes, maxEdges })
  const seen = new Set<string>()
  for (const e of g.edges) {
    const k = [e.from, e.to].sort(byName).join('-')
    if (seen.has(k)) throw new Error(`The road ${e.from}-${e.to} is listed twice (roads go both ways).`)
    seen.add(k)
  }
  return { ...g, adj: adjacency(g.nodes, g.edges, false) }
}

/** Arrows reversed. */
export const reversed = (E: GraphEdge[]): GraphEdge[] => E.map((e) => ({ ...e, from: e.to, to: e.from }))

/**
 * Random arrows on 6–8 lettered nodes made of 2–3 loops (each a strongly
 * connected group) with a few arrows between groups, all pointing "forward",
 * plus maybe one chord inside a group.
 */
export function randomScc(): string {
  const n = rint(6, 8)
  const ids = LETTERS.slice(0, n).split('')
  const k = rint(2, 3)
  const cuts = new Set<number>()
  while (cuts.size < k - 1) cuts.add(rint(1, n - 1))
  const bounds = [0, ...[...cuts].sort((a, b) => a - b), n]
  const groups = bounds.slice(1).map((b, i) => ids.slice(bounds[i], b))
  const keys = new Set<string>()
  const out: string[] = []
  const put = (a: string, b: string) => {
    if (a === b || keys.has(`${a}-${b}`) || keys.has(`${b}-${a}`)) return
    keys.add(`${a}-${b}`)
    out.push(`${a}-${b}`)
  }
  for (const g of groups) if (g.length > 1) for (let i = 0; i < g.length; i++) put(g[i], g[(i + 1) % g.length])
  for (let i = 0; i + 1 < groups.length; i++) {
    const a = groups[i][rint(0, groups[i].length - 1)]
    const b = groups[i + 1][rint(0, groups[i + 1].length - 1)]
    put(a, b)
  }
  for (let r = rint(0, 2); r > 0; r--) {
    const i = rint(0, groups.length - 2)
    const j = rint(i + 1, groups.length - 1)
    put(groups[i][rint(0, groups[i].length - 1)], groups[j][rint(0, groups[j].length - 1)])
  }
  return out.join(' ')
}

/** Random two-way roads on 6–8 nodes: a few loops joined by single roads (so there are bridges and cut points). */
export function randomBridgy(): string {
  const n = rint(6, 8)
  const ids = LETTERS.slice(0, n).split('')
  const keys = new Set<string>()
  const out: string[] = []
  const put = (a: string, b: string) => {
    const k = [a, b].sort().join('-')
    if (a === b || keys.has(k)) return
    keys.add(k)
    out.push(`${a}-${b}`)
  }
  for (let i = 1; i < n; i++) put(ids[rint(Math.max(0, i - 2), i - 1)], ids[i])
  for (let r = rint(1, 3); r > 0; r--) {
    const a = rint(0, n - 3)
    put(ids[a], ids[a + 2])
  }
  return out.join(' ')
}

/** Strongly connected groups by a reference Tarjan: comp[v] = group number (0, 1, … in the order groups close). */
export function sccOf(nodes: string[], adj: Map<string, string[]>): Record<string, number> {
  const disc: Record<string, number> = {}
  const low: Record<string, number> = {}
  const comp: Record<string, number> = {}
  const st: string[] = []
  const on = new Set<string>()
  let time = 0
  let c = 0
  const dfs = (u: string) => {
    disc[u] = low[u] = time++
    st.push(u)
    on.add(u)
    for (const v of adj.get(u)!) {
      if (disc[v] === undefined) {
        dfs(v)
        low[u] = Math.min(low[u], low[v])
      } else if (on.has(v)) low[u] = Math.min(low[u], disc[v])
    }
    if (low[u] === disc[u]) {
      for (;;) {
        const x = st.pop()!
        on.delete(x)
        comp[x] = c
        if (x === u) break
      }
      c++
    }
  }
  for (const v of [...nodes].sort(byName)) if (disc[v] === undefined) dfs(v)
  return comp
}
