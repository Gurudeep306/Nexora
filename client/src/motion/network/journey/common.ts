/*
  What all acts of the finale share: one real run of the network (rules/journey.ts), read by frame, and small panel makers.
  The acts never type an address, a size or a number that this run knows.
*/
import type { FormulaPanel, MapPacket, Panel, Seg, Tone } from '../picture.ts'
import { journey, type Machine, type Sent } from '../rules/journey.ts'
import type { Name } from '../world.ts'

export const RUN = journey(3000)
/** The frames of one packet, link by link. The trips are numbered from 1, in the order they leave. */
export const trip = (n: number): Sent[] => RUN.filter((s) => s.trip === n)
export const TRIP = { discover: 1, offer: 2, request: 3, ack: 4, arpAsk: 5, arpSay: 6, query: 7, answer: 8, syn: 9, synAck: 10, open: 11, get: 12, page: 13, done: 16, fin: 17, finToo: 18, last: 19 } as const
export const FRAME = { header: 14, check: 4 }

const PLACE: Record<Machine, Name> = { laptop: 'laptop', home: 'home', R1: 'r1', R2: 'r2', resolver: 'resolver', server: 'server' }
/** The machines a packet passes on the course's map, the switch included. */
export function route(n: number): Name[] {
  const hops = trip(n)
  const out: Name[] = [PLACE[hops[0].from]]
  for (const h of hops) {
    const to = h.to === 'everyone' ? (h.from === 'laptop' ? 'home' : 'laptop') : PLACE[h.to]
    if ((out.at(-1) === 'laptop' && to === 'home') || (out.at(-1) === 'home' && to === 'laptop')) out.push('switch')
    out.push(to)
  }
  return out
}
export const travels = (id: string, way: Name[], name: string, tone: Tone = 'now'): MapPacket => ({ id, at: way.at(-1)!, via: way.slice(0, -1), name, tone })

export const table = (id: string, cols: string[], rows: { cells: string[]; tone?: Tone; tones?: (Tone | undefined)[] }[], o: { beside?: boolean; title?: string } = {}): Panel => ({ id, kind: 'table', cols, rows: rows.map((r, i) => ({ id: `r${i}`, ...r })), ...o })
export const formula = (lines: FormulaPanel['lines'] | string, beside = false): Panel => ({ id: 'f', kind: 'formula', beside, lines: typeof lines === 'string' ? [{ id: 'a', tex: lines }] : lines })
/** Rows as they come: the last one is this step's. */
export const upTo = (rows: string[][], k: number) => rows.slice(0, k + 1).map((cells, i) => ({ cells, tone: i === k ? ('now' as const) : undefined }))

/** The frame of the request, as nested headers with their real sizes. */
export function segs(sent: Sent, app: string, k: number, tone: Partial<Record<'eth' | 'ip' | 'tcp' | 'app', Tone>> = {}): Seg[] {
  const ip = sent.open.ip!
  const upper = ip.proto === 'TCP' ? ip.length - 20 - ip.data : 8
  return [
    ...(k > 2 ? [{ id: 'eth', layer: 'link' as const, name: 'Ethernet', note: `${FRAME.header} + ${FRAME.check} B`, size: 3, tone: tone.eth }] : []),
    ...(k > 1 ? [{ id: 'ip', layer: 'network' as const, name: 'IP', note: '20 B', size: 3, tone: tone.ip }] : []),
    ...(k > 0 ? [{ id: 'tcp', layer: 'transport' as const, name: ip.proto, note: `${upper} B`, size: 3, tone: tone.tcp }] : []),
    { id: 'app', layer: 'app' as const, name: app, note: `${ip.data} B`, size: 4, tone: tone.app },
  ]
}
