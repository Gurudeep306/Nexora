/* Nexora Motion, discrete, chapter 14: what its views share. */
import type { Control } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle, readGraph, type Graph } from '../graph.ts'
import { Net, type Pair, type Places } from '../net/net.ts'
import type { NetColour } from '../net/picture.ts'
import type { Colours } from './algorithms.ts'

/** A graph a figure offers, with its own drawing if the circle does not show it best. */
export interface Drawn {
  name: string
  graph: string
  at?: Places
}
export const graphControl = (tries: Drawn[]): Control => ({ kind: 'lines', key: 'g', label: 'Your own edges: two letters for each, such as ab bc ca', tries: tries.map((t) => ({ name: t.name, lines: [t.graph] })), max: 80 })
/** Named rows of text (a map, a matrix), one line each in the reader's editor. */
export const rowsControl = (tries: Rows[], label: string): Control => ({ kind: 'lines', key: 'g', label, tries, max: 80 })
export interface Rows {
  name: string
  lines: string[]
}
/** The typed graph and its places: those of the file for its own graphs, a circle for the reader's. */
export function drawn(tries: Omit<Drawn, 'name'>[], text: string, most = 8): { g: Graph; at: Places } {
  const g = readGraph(text, { most })
  return { g, at: tries.find((t) => t.graph === text)?.at ?? circle(g.names) }
}
export const start = (id: string, title: string, at: Places, edges: Pair[]) => {
  const m = motion({ id: `colouring-${id}`, eyebrow: 'Colouring and matching', title })
  return { m, n: new Net(m, at, edges) }
}
/** Another graph on the same stage. */
export function replace(n: Net, at: Places, edges: Pair[]) {
  n.nodes.clear()
  n.edges.clear()
  n.groups = []
  for (const [v, p] of Object.entries(at)) n.add(v, p)
  for (const [a, b] of edges) n.join(a, b)
  return n
}
export const paint = (n: Net, on: Colours) => {
  for (const [v, k] of on) n.colour(v, (k > 6 ? 6 : k) as NetColour).tag(v, k)
  return n
}
export const bare = (n: Net) => {
  for (const v of n.nodes.keys()) n.colour(v, null).tag(v, null)
  return n.calm(true)
}

/** "a", "a and b", "a, b and c". */
export const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
export const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
export const names = (es: Pair[]) => es.map(([a, b]) => (a < b ? a + b : b + a)).sort().join(', ')
export const letters = (n: number, from = 0) => Array.from({ length: n }, (_, i) => String.fromCharCode(97 + from + i))
export const loop = (v: string[]): Pair[] => v.map((a, i) => [a, v[(i + 1) % v.length]])
export const every = (v: string[]): Pair[] => v.flatMap((a, i) => v.slice(i + 1).map((b): Pair => [a, b]))
/** A path in two rows, so that nine dots fit on a phone. */
export const zigzag = (v: string[], step = 0.42, tall = 0.5): Places => Object.fromEntries(v.map((a, i) => [a, [Math.round(i * step * 100) / 100, i % 2 ? tall : 0]]))
/** The same drawing with its middle at (0, 0), so that one graph can turn into another on the spot. */
export function centred(at: Places): Places {
  const mid = [0, 1].map((k) => {
    const all = Object.values(at).map((p) => p[k])
    return (Math.min(...all) + Math.max(...all)) / 2
  })
  return Object.fromEntries(Object.entries(at).map(([v, [x, y]]) => [v, [Math.round((x - mid[0]) * 1000) / 1000, Math.round((y - mid[1]) * 1000) / 1000]]))
}
