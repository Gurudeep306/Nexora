/* Bridged networks on the map, for all figures of chapter 6 that send frames through switches. */
import type { MapLink, MapNode, MapPacket, MapPanel, Tone } from '../picture.ts'
import type { Bridges } from '../rules/ethernet.ts'

export interface Plan {
  /** Switch → port → cable; host → cable. */
  net: Bridges
  /** Column and row of each switch and host; a host without a place is written under its switch. A cable with a place of its own is drawn as a LAN that many share; one without joins its two ends directly. */
  at: Record<string, [number, number]>
  /** What the switches are called: bridges on old LANs, switches else. */
  box?: 'switch' | 'bridge'
  /** The names of the hosts on a LAN with a place, in one line. */
  lans?: Record<string, string>
}
export interface Paint {
  nodes?: Record<string, Tone | undefined>
  notes?: Record<string, string | undefined>
  /** By the cable, or by "switch/port" on a LAN with a place. */
  links?: Record<string, Pick<MapLink, 'tone' | 'state'> | undefined>
  packets?: MapPacket[]
}

export const place = (p: Plan, lan: string) => p.at[lan] !== undefined
/** Everything on a cable: switches with their port, and hosts. */
export const ends = (p: Plan, lan: string): { id: string; port?: number }[] => [
  ...Object.entries(p.net.bridges).flatMap(([b, ports]) => Object.entries(ports).filter(([, l]) => l === lan).map(([q]) => ({ id: b, port: Number(q) }))),
  ...Object.keys(p.net.hosts).filter((h) => p.net.hosts[h] === lan && p.at[h]).map((h) => ({ id: h })),
]
const cables = (p: Plan) => [...new Set([...Object.values(p.net.bridges).flatMap((x) => Object.values(x)), ...Object.values(p.net.hosts)])]

export function draw(p: Plan, o: Paint = {}): MapPanel {
  const box = p.box ?? 'switch'
  const lans = cables(p)
  const shut = (id: string, q?: number) => q !== undefined && o.links?.[`${id}/${q}`]?.state === 'blocked'
  /** "1: A": who hangs on a port, where the host has no place of its own. */
  const hung = (b: string) => Object.entries(p.net.bridges[b]).flatMap(([q, lan]) => { const h = Object.keys(p.net.hosts).filter((x) => !p.at[x] && !place(p, lan) && p.net.hosts[x] === lan); return h.length ? [`${q}: ${h.join(' ')}`] : [] }).join(', ') || undefined
  const node = (id: string, part: MapNode['part'], note?: string): MapNode => ({ id, part, name: id, at: p.at[id], tone: o.nodes?.[id], note: o.notes?.[id] ?? note })
  /** A cut or closed end wins over a colour. */
  const look = (keys: string[]) => { const all = keys.flatMap((k) => o.links?.[k] ?? []); return all.find((x) => x.state) ?? all.find((x) => x.tone) }
  const links = lans.flatMap((lan): MapLink[] => {
    const on = ends(p, lan)
    if (place(p, lan)) return on.map((e) => ({ a: e.id, b: lan, ports: [e.port, undefined], shut: shut(e.id, e.port) ? 'a' : undefined, ...(o.links?.[`${e.id}/${e.port}`] ?? o.links?.[lan]) }))
    return on.length < 2 ? [] : [{ a: on[0].id, b: on[1].id, ports: [on[0].port, on[1].port], shut: shut(on[0].id, on[0].port) ? 'a' : shut(on[1].id, on[1].port) ? 'b' : undefined, ...look([lan, ...on.map((e) => `${e.id}/${e.port}`)]) }]
  })
  return {
    id: 'map',
    kind: 'map',
    nodes: [
      ...Object.keys(p.net.bridges).map((b) => node(b, box, hung(b))),
      ...Object.keys(p.net.hosts).filter((h) => p.at[h]).map((h) => node(h, 'laptop')),
      ...lans.filter((l) => place(p, l)).map((l) => node(l, 'hub', p.lans?.[l])),
    ],
    links,
    packets: o.packets,
  }
}
/** Where a frame that a machine puts on a cable is seen next. */
export const landing = (p: Plan, lan: string, by: string) => (place(p, lan) ? lan : ends(p, lan).find((e) => e.id !== by)?.id)

export function problems(p: Plan): string[] {
  const out: string[] = []
  for (const b of Object.keys(p.net.bridges)) if (!p.at[b]) out.push(`the switch ${b} has no place`)
  for (const l of cables(p)) if (!place(p, l) && ends(p, l).length > 2) out.push(`${l} joins more than two machines, so it needs a place`)
  return out
}
