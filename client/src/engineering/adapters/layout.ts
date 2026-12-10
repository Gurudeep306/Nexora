/*
  Adapter: graph layout for the system view (elkjs 0.12.2, EPL-2.0, used
  unmodified; docs/engineering/TECH.md §4 and §6 item 1, spike S7). ELK's
  `layered` algorithm with orthogonal lines and model-order cycle breaking,
  so parts keep the order a request meets them. ELK is large (about 350 KB
  compressed), so it is fetched only when a system view first needs a
  layout, and in the browser it runs in its own Web Worker; in Node (tests,
  scripts) it runs in place.
*/

export interface LayoutNode {
  id: string
  width: number
  height: number
}
export interface LayoutEdge {
  id: string
  from: string
  to: string
}
export interface LayoutInput {
  nodes: LayoutNode[]
  edges: LayoutEdge[]
}
/** Each node's top-left corner. */
export type LayoutResult = Record<string, { x: number; y: number }>

/** The options chosen in spike S7 (TECH.md §6 item 1). */
export const LAYERED_OPTIONS: Readonly<Record<string, string>> = {
  'elk.algorithm': 'layered',
  'elk.direction': 'RIGHT',
  'elk.edgeRouting': 'ORTHOGONAL',
  'elk.layered.cycleBreaking.strategy': 'MODEL_ORDER',
  'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',
  'elk.spacing.nodeNode': '40',
  'elk.layered.spacing.nodeNodeBetweenLayers': '60',
}

/** The graph in ELK's shape (plain data, so it can cross to the worker). */
export function elkGraph(g: LayoutInput, options: Readonly<Record<string, string>> = {}) {
  return {
    id: 'root',
    layoutOptions: { ...LAYERED_OPTIONS, ...options },
    children: g.nodes.map((n) => ({ id: n.id, width: n.width, height: n.height })),
    edges: g.edges.map((e) => ({ id: e.id, sources: [e.from], targets: [e.to] })),
  }
}

interface ElkLike {
  layout(graph: ReturnType<typeof elkGraph>): Promise<{ children?: { id: string; x?: number; y?: number }[] }>
}

let elk: Promise<ElkLike> | null = null

function loadElk(): Promise<ElkLike> {
  if (!elk) {
    elk = (async () => {
      if (typeof Worker !== 'undefined' && typeof window !== 'undefined') {
        const [api, worker] = await Promise.all([import('elkjs/lib/elk-api.js'), import('elkjs/lib/elk-worker.min.js?url')])
        const ELK = (api as unknown as { default: new (o: { workerUrl: string }) => ElkLike }).default
        return new ELK({ workerUrl: worker.default })
      }
      // Node: the bundled build runs in place (kept out of the browser bundle).
      const spec = 'elkjs/lib/elk.bundled.js'
      const mod = (await import(/* @vite-ignore */ spec)) as { default: new () => ElkLike }
      return new mod.default()
    })()
    elk.catch(() => {
      elk = null
    })
  }
  return elk
}

/** Lay out a graph left to right (requests flow that way); `options` overrides some of them (the class diagram flows down). */
export async function layered(g: LayoutInput, options: Readonly<Record<string, string>> = {}): Promise<LayoutResult> {
  if (!g.nodes.length) return {}
  const out = await (await loadElk()).layout(elkGraph(g, options))
  const res: LayoutResult = {}
  for (const c of out.children ?? []) res[c.id] = { x: c.x ?? 0, y: c.y ?? 0 }
  return res
}
