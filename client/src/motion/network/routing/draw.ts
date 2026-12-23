/*
  What the routing pictures share: the network on the stage, calm and answer
  states, and the field where a reader types a network of their own.
*/
import type { GraphApi, Motion } from '../../record.ts'
import type { Control } from '../../compiler/view.ts'
import { readNet, type Net } from './engine.ts'

export interface NetData {
  /** Named networks: links as "A B 4", and where each router stands [column, row]. */
  nets: { name: string; lines: string[] }[]
  at?: Record<string, [number, number]>
  from?: string
  to?: string
}

export const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/** Two columns, as a phone needs: neighbours in name order go left, right, left, right. Given places win. */
function places(net: Net, at: NetData['at'] = {}): Record<string, [number, number]> {
  return Object.fromEntries(net.nodes.map((n, i) => [n, net.nodes.every((x) => at[x]) ? at[n] : [(i % 2) * 1.6 + (Math.floor(i / 2) % 2) * 0.4, Math.floor(i / 2)]]))
}
/** `plain` leaves the costs out, where they play no part. */
export function draw(m: Motion, net: Net, at?: NetData['at'], plain = false): GraphApi {
  const unit = plain || net.links.every((l) => l[2] === 1)
  return m.graph('net', places(net, at), net.links.map(([a, b, c]) => (unit ? [a, b] : [a, b, c])), { title: 'Network' })
}
/** The answer stands out: these links strong, the others faint. ('done' is the library's faint "been there", never an answer.) */
export function answer(g: GraphApi, net: Net, links: [string, string][]) {
  for (const [a, b] of net.links) g.markEdge(a, b, links.some((l) => l.includes(a) && l.includes(b)) ? 'focus' : 'muted')
}
/** Everything calm, finished colours too. */
export function rest(m: Motion, g: GraphApi, net: Net) {
  m.calm(false)
  for (const [a, b] of net.links) g.markEdge(a, b, null)
}

export const netControl = (d: NetData): Control => ({ kind: 'lines', key: 'net', label: 'Links, one per line: A B 4', tries: d.nets, max: 160 })
export function netOf(text: string, most = 6): Net {
  const net = readNet(text.split('\n'))
  if (net.nodes.length > most) throw new Error(`Use at most ${most} routers.`)
  return net
}
