/*
  Nexora Motion: where a graph's nodes sit when the data gives no positions
  (a traced adjacency list, an edge list, objects pointing at each other).

  A layered drawing (Sugiyama's method, through dagre, MIT): the graph is
  read outward from its first node, ranked into rows, and each row ordered to
  cross as few edges as it can. A tree or a BFS reads top to bottom; a DAG
  follows its arrows. The layout is worked out once over every node and edge
  the graph ever has in the run, so nothing jumps between steps.

  Positions are in grid units (column, row), as Structure.at expects.
*/
import dagre from '@dagrejs/dagre'

export type GraphPositions = Record<string, [number, number]>

/**
 * Edges of an undirected graph oriented away from the start: breadth first
 * from the first node (then from the first node not yet reached, for each
 * other part), so the drawing reads like the BFS it usually is.
 */
function orient(nodes: string[], edges: [string, string][]): [string, string][] {
  const adj = new Map<string, string[]>(nodes.map((n) => [n, []]))
  for (const [a, b] of edges) {
    if (a === b) continue
    adj.get(a)?.push(b)
    adj.get(b)?.push(a)
  }
  const depth = new Map<string, number>()
  const order = new Map<string, number>()
  for (const start of nodes) {
    if (depth.has(start)) continue
    depth.set(start, 0)
    order.set(start, order.size)
    const q = [start]
    while (q.length) {
      const u = q.shift()!
      for (const v of adj.get(u) ?? []) {
        if (depth.has(v)) continue
        depth.set(v, depth.get(u)! + 1)
        order.set(v, order.size)
        q.push(v)
      }
    }
  }
  const seen = new Set<string>()
  const out: [string, string][] = []
  for (const [a, b] of edges) {
    if (a === b) continue
    const [u, v] = (depth.get(a)! < depth.get(b)! || (depth.get(a) === depth.get(b) && order.get(a)! < order.get(b)!)) ? [a, b] : [b, a]
    const key = `${u}\u0000${v}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push([u, v])
  }
  return out
}

/** Layered positions for a graph, in grid units with the top-left node at 0, 0. */
export function layeredLayout(nodes: string[], edges: [string, string][], directed: boolean): GraphPositions {
  if (!nodes.length) return {}
  const g = new dagre.graphlib.Graph({ multigraph: false })
  // Units: a node is 1 wide; rows and siblings one grid step apart.
  g.setGraph({ rankdir: 'TB', nodesep: 60, ranksep: 60, marginx: 0, marginy: 0, acyclicer: 'greedy' })
  g.setDefaultEdgeLabel(() => ({}))
  for (const n of nodes) g.setNode(n, { width: 60, height: 60 })
  const es = directed ? edges.filter(([a, b]) => a !== b) : orient(nodes, edges)
  for (const [a, b] of es) if (g.hasNode(a) && g.hasNode(b)) g.setEdge(a, b)
  dagre.layout(g)
  const raw = nodes.map((n) => [n, g.node(n)] as const)
  const x0 = Math.min(...raw.map(([, p]) => p.x))
  const y0 = Math.min(...raw.map(([, p]) => p.y))
  const out: GraphPositions = {}
  for (const [n, p] of raw) out[n] = [Math.round(((p.x - x0) / 120) * 100) / 100, Math.round(((p.y - y0) / 120) * 100) / 100]
  return out
}
