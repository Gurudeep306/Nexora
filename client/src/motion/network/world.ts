/*
  Nexora Motion, network: the one network of the course. Every scene plays in it
  or in a part of it, so a student always knows the place, and the last chapter
  can run through all of them. Addresses are those reserved for examples (RFC
  5737); MAC addresses are locally administered. The same values are in
  content/gate-notes/_checks/cn/_libjourney.py (tests/network-world.test.js).
*/
import type { MapLink, MapNode, MapPacket, MapPanel, Tone } from './picture.ts'

export interface Port {
  mac: string
  ip: string
  /** Length of the network prefix. */
  bits: number
}
interface Machine extends Omit<MapNode, 'tone' | 'note'> {
  /** Its interfaces, by the machine or LAN at the other end. */
  ports: Record<string, Port>
}

const m = (id: string, part: MapNode['part'], name: string, at: [number, number], ports: Record<string, Port> = {}): Machine => ({ id, part, name, at, ports })
const p = (mac: string, ip: string, bits: number): Port => ({ mac: `02:00:00:00:${mac}`, ip, bits })

export const SITE = 'www.example.com'

export const MACHINES = {
  laptop: m('laptop', 'laptop', 'Laptop', [0, 0], { lan: p('00:0a', '192.168.1.10', 24) }),
  phone: m('phone', 'phone', 'Phone', [0, 1], { lan: p('00:0b', '192.168.1.11', 24) }),
  printer: m('printer', 'host', 'Printer', [0, 2], { lan: p('00:0c', '192.168.1.12', 24) }),
  switch: m('switch', 'switch', 'Switch', [1, 1]),
  home: m('home', 'router', 'Home router', [2, 1], { lan: p('01:01', '192.168.1.1', 24), wan: p('01:02', '203.0.113.5', 25) }),
  r1: m('r1', 'router', 'R1', [3, 1], { home: p('02:01', '203.0.113.1', 25), resolver: p('02:02', '203.0.113.129', 25), r2: p('02:03', '192.0.2.1', 30), r3: p('02:04', '192.0.2.5', 30) }),
  resolver: m('resolver', 'dns', 'DNS resolver', [3, 0], { lan: p('00:53', '203.0.113.153', 25) }),
  r3: m('r3', 'router', 'R3', [4, 2], { r1: p('04:01', '192.0.2.6', 30), r2: p('04:02', '192.0.2.9', 30) }),
  r2: m('r2', 'router', 'R2', [5, 1], { r1: p('03:01', '192.0.2.2', 30), lan: p('03:02', '198.51.100.1', 24), r3: p('03:03', '192.0.2.10', 30) }),
  server: m('server', 'server', 'Web server', [6, 1], { lan: p('00:80', '198.51.100.80', 24) }),
} satisfies Record<string, Machine>
export type Name = keyof typeof MACHINES

/** Rates and distances for scenes that need them; a scene may use its own numbers and then says so. */
export const LINKS: { a: Name; b: Name; mbps: number; ms: number; mtu: number }[] = [
  { a: 'laptop', b: 'switch', mbps: 10, ms: 0, mtu: 1500 },
  { a: 'phone', b: 'switch', mbps: 10, ms: 0, mtu: 1500 },
  { a: 'printer', b: 'switch', mbps: 10, ms: 0, mtu: 1500 },
  { a: 'switch', b: 'home', mbps: 10, ms: 0, mtu: 1500 },
  { a: 'home', b: 'r1', mbps: 10, ms: 1, mtu: 1500 },
  { a: 'r1', b: 'resolver', mbps: 10, ms: 1, mtu: 1500 },
  { a: 'r1', b: 'r2', mbps: 2, ms: 10, mtu: 1500 },
  { a: 'r1', b: 'r3', mbps: 10, ms: 4, mtu: 1500 },
  { a: 'r3', b: 'r2', mbps: 10, ms: 4, mtu: 1500 },
  { a: 'r2', b: 'server', mbps: 10, ms: 2, mtu: 1500 },
]

/** The way a page request takes. */
export const TO_SERVER: Name[] = ['laptop', 'switch', 'home', 'r1', 'r2', 'server']
export const TO_RESOLVER: Name[] = ['laptop', 'switch', 'home', 'r1', 'resolver']

export interface WorldOptions {
  title?: string
  /** Only these machines and the links between them. Empty columns and rows close up. */
  only?: Name[]
  packets?: MapPacket[]
  focus?: Name[]
  tones?: Partial<Record<Name, Tone>>
  notes?: Partial<Record<Name, string>>
  /** By "a>b" in either order: "r1>r2". */
  links?: Record<string, Partial<Omit<MapLink, 'a' | 'b'>>>
}

/** The map of the course's network, or of a part of it, as a panel. */
export function world(o: WorldOptions = {}): MapPanel {
  const names = o.only ?? (Object.keys(MACHINES) as Name[])
  const close = (k: 0 | 1) => [...new Set(names.map((n) => MACHINES[n].at[k]))].sort((a, b) => a - b)
  const [cols, rows] = [close(0), close(1)]
  return {
    kind: 'map',
    id: 'world',
    title: o.title,
    nodes: names.map((n) => {
      const { id, part, name, at } = MACHINES[n] as Machine
      return { id, part, name, at: [cols.indexOf(at[0]), rows.indexOf(at[1])], note: o.notes?.[n], tone: o.tones?.[n] }
    }),
    links: LINKS.filter((l) => names.includes(l.a) && names.includes(l.b)).map(({ a, b }) => ({ a, b, ...(o.links?.[`${a}>${b}`] ?? o.links?.[`${b}>${a}`]) })),
    packets: o.packets,
    focus: o.focus,
  }
}
