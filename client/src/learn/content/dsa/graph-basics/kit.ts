import { parseCode } from '../../../engine/code'
import type { Algorithm, Frame, GraphEdge, Lang, Role } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Small helpers shared by the five graph chapters (graph-basics, topo,
 * shortest-paths, mst-dsu, advanced-graphs): reading a learner's edge list or
 * grid, making random ones, and showing an animation's code as a lesson's
 * code block (one source for both, so they never drift apart).
 */

export interface ParsedGraph {
  /** Node ids in order of first appearance (plus any listed alone). */
  nodes: string[]
  edges: GraphEdge[]
}

/**
 * Reads "A-B A-C B-D" (undirected or directed, by the caller's reading) or
 * "A-B:4 B-C:-2" (weighted). A token with no dash adds a lone node ("E").
 * Node names are letters or numbers, at most 3 characters.
 */
export function parseEdges(text: string, opts: { weighted?: boolean; maxNodes?: number; maxEdges?: number; selfLoops?: boolean } = {}): ParsedGraph {
  const { weighted = false, maxNodes = 12, maxEdges = 24, selfLoops = false } = opts
  const nodes: string[] = []
  const edges: GraphEdge[] = []
  const seen = new Set<string>()
  const addNode = (x: string) => {
    if (!/^[A-Za-z0-9]{1,3}$/.test(x)) throw new Error(`"${x}" is not a node name: use letters or numbers, like A or 7.`)
    if (!nodes.includes(x)) nodes.push(x)
  }
  for (const tok of String(text).trim().split(/[\s,;]+/).filter(Boolean)) {
    const m = /^([^-:]+)(?:-([^-:]+))?(?::(-?\d+))?$/.exec(tok)
    if (!m) throw new Error(`Could not read "${tok}". Write edges like A-B${weighted ? ':4' : ''}.`)
    const [, a, b, w] = m
    addNode(a.toUpperCase())
    if (!b) continue
    addNode(b.toUpperCase())
    const A = a.toUpperCase()
    const B = b.toUpperCase()
    if (A === B && !selfLoops) throw new Error(`${A}-${B} joins a node to itself; leave self-loops out here.`)
    if (weighted && w === undefined) throw new Error(`Give ${A}-${B} a weight, like ${A}-${B}:4.`)
    const key = `${A}-${B}`
    if (seen.has(key)) throw new Error(`The edge ${key} is listed twice.`)
    seen.add(key)
    edges.push(weighted ? { from: A, to: B, w: Number(w) } : { from: A, to: B })
  }
  if (!nodes.length) throw new Error('Type at least one edge, like A-B.')
  if (nodes.length > maxNodes) throw new Error(`Keep it to ${maxNodes} nodes so every step stays readable.`)
  if (edges.length > maxEdges) throw new Error(`Keep it to ${maxEdges} edges so every step stays readable.`)
  return { nodes, edges }
}

/** Neighbour lists in a fixed order (alphabetical / numeric), so every run is the same. */
export function adjacency(nodes: string[], edges: GraphEdge[], directed: boolean): Map<string, string[]> {
  const adj = new Map<string, string[]>(nodes.map((n) => [n, []]))
  for (const e of edges) {
    adj.get(e.from)!.push(e.to)
    if (!directed) adj.get(e.to)!.push(e.from)
  }
  for (const list of adj.values()) list.sort(byName)
  return adj
}

/** Weighted neighbour lists in a fixed order. */
export function wadjacency(nodes: string[], edges: GraphEdge[], directed: boolean): Map<string, { to: string; w: number }[]> {
  const adj = new Map<string, { to: string; w: number }[]>(nodes.map((n) => [n, []]))
  for (const e of edges) {
    adj.get(e.from)!.push({ to: e.to, w: Number(e.w ?? 1) })
    if (!directed) adj.get(e.to)!.push({ to: e.from, w: Number(e.w ?? 1) })
  }
  for (const list of adj.values()) list.sort((p, q) => byName(p.to, q.to))
  return adj
}

/** Numbers by value, everything else alphabetically. */
export function byName(a: string, b: string) {
  const x = Number(a)
  const y = Number(b)
  if (Number.isFinite(x) && Number.isFinite(y)) return x - y
  return a < b ? -1 : a > b ? 1 : 0
}

/** Checks that a start node exists, in a friendly way. */
export function needNode(nodes: string[], s: unknown, what = 'Start'): string {
  const id = String(s ?? '').trim().toUpperCase()
  if (!nodes.includes(id)) throw new Error(`${what} must be one of the nodes: ${nodes.join(', ')}.`)
  return id
}

const LETTERS = 'ABCDEFGHIJKL'

/** A random connected-ish undirected graph on n lettered nodes, as edge text. */
export function randomEdges(n: number, extra: number, opts: { directed?: boolean; dag?: boolean; weights?: [number, number]; connected?: boolean } = {}): string {
  const { directed = false, dag = false, weights, connected = true } = opts
  const ids = LETTERS.slice(0, n).split('')
  const keys = new Set<string>()
  const out: string[] = []
  const put = (a: number, b: number) => {
    if (a === b) return
    if (dag && a > b) [a, b] = [b, a]
    const k = directed || dag ? `${a}-${b}` : `${Math.min(a, b)}-${Math.max(a, b)}`
    const back = `${b}-${a}`
    if (keys.has(k) || (directed && !dag && keys.has(back) && Math.random() < 0.7)) return
    keys.add(k)
    out.push(`${ids[a]}-${ids[b]}${weights ? `:${rint(weights[0], weights[1])}` : ''}`)
  }
  if (connected) for (let i = 1; i < n; i++) put(rint(0, i - 1), i)
  for (let k = 0; k < extra; k++) put(rint(0, n - 1), rint(0, n - 1))
  return out.join(' ')
}

/** Reads a grid typed as rows separated by spaces or slashes: "11000 11010 00011". */
export function parseGrid(text: string, opts: { chars?: string; maxR?: number; maxC?: number } = {}): string[][] {
  const { chars = '01', maxR = 8, maxC = 10 } = opts
  const rows = String(text).trim().split(/[\s/,;]+/).filter(Boolean)
  if (!rows.length) throw new Error('Type the grid as rows separated by spaces, like 110 011.')
  const C = rows[0].length
  if (rows.some((r) => r.length !== C)) throw new Error('Every row must have the same length.')
  if (rows.length > maxR || C > maxC) throw new Error(`Keep the grid within ${maxR} rows and ${maxC} columns.`)
  for (const r of rows) for (const ch of r) if (!chars.includes(ch)) throw new Error(`Use only these characters in the grid: ${chars.split('').join(' ')}.`)
  return rows.map((r) => r.split(''))
}

/** A random grid of the given characters, as text. */
export function randomGrid(R: number, C: number, pick: () => string): string {
  return Array.from({ length: R }, () => Array.from({ length: C }, pick).join('')).join(' ')
}

/** An animation's code as a lesson code block: the same programs, without the step markers. */
export function codeOf(a: Algorithm, langs: Lang[] = ['cpp', 'java', 'python', 'js', 'c']): Partial<Record<Lang, string>> {
  const out: Partial<Record<Lang, string>> = {}
  for (const l of langs) {
    const src = a.code[l]
    if (src) out[l] = parseCode(src).lines.join('\n')
  }
  return out
}

/*
 * The Ink figure grammar allows, per frame, one current item (active, swap,
 * write, new), two compared (compare, window) and one fault (pivot, removed)
 * — see client/src/motion/grammar.ts. Graph searches naturally light many
 * nodes at once (a popped node and all its fresh neighbours, a whole DFS
 * path), so every graph animation passes its frames through `tame`:
 *   • the one current item is the first `active` (else swap, write, new);
 *   • the other current items and the windows become compared, in this order:
 *     real compares, demoted current items, then the deepest windows;
 *   • whatever does not fit settles as found (a demoted pivot too), and a
 *     second removed item fades to dim.
 * Edge roles are lines, not blocks, so they keep their colours.
 */
type Slot = { s: number; k: string; r: Role }
const CURRENT: Role[] = ['active', 'swap', 'write', 'new']

export function tame(frames: Frame[]): Frame[] {
  return frames.map((f) => {
    const structures = f.structures.map((s) => ('roles' in s && s.roles ? { ...s, roles: { ...(s.roles as Record<string, Role>) } } : s))
    const slots: Slot[] = []
    structures.forEach((s, i) => {
      const roles = (s as { roles?: Record<string, Role> }).roles
      if (roles) for (const [k, r] of Object.entries(roles)) slots.push({ s: i, k, r })
    })
    const set = (x: Slot, r: Role) => {
      ;((structures[x.s] as { roles: Record<string, Role> }).roles)[x.k] = r
    }
    const cur = slots.filter((x) => CURRENT.includes(x.r)).sort((a, b) => CURRENT.indexOf(a.r) - CURRENT.indexOf(b.r))
    const keep = cur[0]
    const extraCur = cur.slice(1)
    const compared = [
      ...slots.filter((x) => x.r === 'compare'),
      ...extraCur,
      ...slots.filter((x) => x.r === 'window').reverse(),
    ]
    compared.forEach((x, i) => {
      if (i < 2) set(x, x.r === 'window' ? 'window' : 'compare')
      else set(x, 'found')
    })
    if (keep) set(keep, keep.r)
    const faults = [...slots.filter((x) => x.r === 'pivot'), ...slots.filter((x) => x.r === 'removed')]
    faults.slice(1).forEach((x) => set(x, x.r === 'pivot' ? 'found' : 'dim'))
    return { ...f, structures }
  })
}
