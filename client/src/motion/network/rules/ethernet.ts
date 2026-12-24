/*
  Ethernet and switches: what a frame holds and what each box does with it, as
  plain functions without any drawing.

  Frame     SIZES, frame, mac, perSecond
  Domains   domains
  Switches  forward, send, storm, switchesNeeded, crossing
  Tree      tree, messages, tables
  VLANs     vlanSend

  Checked against a second program in Python: tests/network-ethernet.test.js.
*/

/* ----------------------------------------------------------------- frame */

/** Bytes. The first 8 and the gap take time on the wire but do not count as frame. */
export const SIZES = { preamble: 7, sfd: 1, to: 6, from: 6, type: 2, crc: 4, gap: 12, minData: 46, maxData: 1500 } as const

export interface Field {
  id: 'preamble' | 'sfd' | 'to' | 'from' | 'type' | 'data' | 'pad' | 'crc' | 'gap'
  bytes: number
  /** Part of the 64 to 1518 bytes. */
  counted: boolean
}
/** The fields in order for this much data; short data is filled up to 46 bytes. */
export function frame(data: number) {
  if (data < 0 || data > SIZES.maxData) throw new Error(`An Ethernet frame carries at most ${SIZES.maxData} bytes of data`)
  const pad = Math.max(0, SIZES.minData - data)
  const f = (id: Field['id'], bytes: number, counted = true): Field => ({ id, bytes, counted })
  const fields = [f('preamble', SIZES.preamble, false), f('sfd', SIZES.sfd, false), f('to', SIZES.to), f('from', SIZES.from), f('type', SIZES.type), f('data', data), f('pad', pad), f('crc', SIZES.crc), f('gap', SIZES.gap, false)]
  const sum = (x: Field[]) => x.reduce((n, y) => n + y.bytes, 0)
  return { fields, pad, size: sum(fields.filter((x) => x.counted)), wire: sum(fields) }
}
/** Most frames in a second at this rate (bits per second). */
export const perSecond = (rate: number, data: number) => rate / (8 * frame(data).wire)

/** An address read as a switch and a card read it. */
export function mac(address: string) {
  const bytes = address.split(/[:-]/).map((x) => parseInt(x, 16))
  if (bytes.length !== 6 || bytes.some((b) => !(b >= 0 && b <= 255))) throw new Error('A MAC address has six bytes, such as 02:00:00:00:00:0a')
  const all = bytes.every((b) => b === 255)
  return {
    bytes,
    maker: bytes.slice(0, 3),
    card: bytes.slice(3),
    /** The lowest bit of the first byte. */
    kind: all ? ('broadcast' as const) : bytes[0] & 1 ? ('group' as const) : ('one' as const),
    /** The next bit: set by hand, not by a maker. */
    local: (bytes[0] & 2) !== 0,
  }
}

/* --------------------------------------------------------------- domains */

export type Box = 'host' | 'hub' | 'switch' | 'router'
/** Joins cables into collision domains and broadcast domains. A hub joins all its cables; a switch only the broadcasts; a router nothing. */
export function domains(boxes: Record<string, Box>, cables: [string, string][]) {
  const groups = (joins: (b: Box) => boolean) => {
    const of = cables.map((_, i) => i)
    const root = (i: number): number => (of[i] === i ? i : (of[i] = root(of[i])))
    for (const [name, box] of Object.entries(boxes)) {
      if (!joins(box)) continue
      const mine = cables.flatMap((c, i) => (c.includes(name) ? [i] : []))
      mine.slice(1).forEach((i) => { of[root(i)] = root(mine[0]) })
    }
    const names = [...new Set(cables.map((_, i) => root(i)))]
    return cables.map((_, i) => names.indexOf(root(i)))
  }
  const collision = groups((b) => b === 'hub')
  const broadcast = groups((b) => b === 'hub' || b === 'switch')
  // A domain for each cable, by number.
  return { collision, broadcast, collisions: new Set(collision).size, broadcasts: new Set(broadcast).size }
}

/* -------------------------------------------------------------- switches */

/** Switches or bridges: port number → the LAN (cable) behind it. */
export interface Bridges {
  bridges: Record<string, Record<number, string>>
  /** Each host's LAN. */
  hosts: Record<string, string>
}
export type Table = Record<string, number>
/** Ports that are open, as "bridge/port". All of them when a function takes null. */
export type Open = Set<string> | null
export const ALL = '*'

/** What one switch does with one frame: it learns from the source and decides by the destination. */
export function forward(table: Table, ports: number[], inPort: number, from: string, to: string) {
  const learned = table[from] !== inPort
  table[from] = inPort
  const known = to === ALL ? undefined : table[to]
  const out = known === undefined ? ports.filter((p) => p !== inPort) : known === inPort ? [] : [known]
  return { learned, act: known === undefined ? ('flood' as const) : known === inPort ? ('drop' as const) : ('forward' as const), out }
}

export interface Crossing {
  /** Steps from the sender. */
  round: number
  bridge: string
  port: number
  from: string
  to: string
  learned: boolean
  act: 'flood' | 'forward' | 'drop'
  out: number[]
}
/** One frame through the whole network. Changes `tables`. `limit` stops a frame that goes round for ever. */
export function send(net: Bridges, tables: Record<string, Table>, from: string, to: string, open: Open = null, limit = 60) {
  const ok = (b: string, p: number | string) => !open || open.has(`${b}/${p}`)
  let now: { lan: string; by: string | null }[] = [{ lan: net.hosts[from], by: null }]
  const lans = [net.hosts[from]]
  const log: Crossing[] = []
  for (let round = 1; now.length && round <= limit; round++) {
    const next: typeof now = []
    for (const { lan, by } of now)
      for (const [bridge, ports] of Object.entries(net.bridges))
        for (const p of Object.keys(ports).map(Number)) {
          if (ports[p] !== lan || bridge === by || !ok(bridge, p)) continue
          const r = forward((tables[bridge] ??= {}), Object.keys(ports).map(Number).filter((q) => ok(bridge, q)), p, from, to)
          log.push({ round, bridge, port: p, from, to, ...r })
          r.out.forEach((q) => next.push({ lan: ports[q], by: bridge }))
        }
    lans.push(...next.map((x) => x.lan))
    now = next
  }
  return { log, lans, endless: now.length > 0 }
}
/** Copies on the cables in each round after one broadcast. */
export function storm(net: Bridges, from: string, rounds: number, open: Open = null) {
  const { log } = send(net, {}, from, ALL, open, rounds)
  return Array.from({ length: rounds }, (_, i) => log.filter((x) => x.round === i + 1).reduce((n, x) => n + x.out.length, 0))
}

/** Fewest switches of `ports` ports for this many machines: each new one brings `ports` and costs two for the cable that joins it. */
export function switchesNeeded(machines: number, ports: number) {
  if (ports < 3 && machines > ports) throw new Error('A switch needs at least three ports to add room')
  return machines <= ports ? 1 : Math.ceil((machines - 2) / (ports - 2))
}

/** What a frame's four addresses are after each box on its way. A switch changes nothing; a router writes both MAC addresses again. */
export function crossing(path: { box: Box; mac: string; out?: string }[], ip: { from: string; to: string }) {
  const hops: { box: Box; from: string; to: string; ipFrom: string; ipTo: string; ttl: number }[] = []
  let ttl = 64
  let sender = path[0].out ?? path[0].mac
  for (let i = 0; i < path.length - 1; i++) {
    if (i > 0 && path[i].box === 'router') {
      ttl--
      sender = path[i].out ?? path[i].mac
    }
    const target = path.slice(i + 1).find((x) => x.box === 'router' || x.box === 'host')!
    hops.push({ box: path[i].box, from: sender, to: target.mac, ipFrom: ip.from, ipTo: ip.to, ttl })
  }
  return hops
}

/* --------------------------------------------------------- spanning tree */

export interface Tree {
  root: string
  /** LANs to cross to the root. */
  cost: Record<string, number>
  /** Each other bridge's port towards the root. */
  rootPort: Record<string, number>
  /** The bridge and port that serve each LAN. */
  serves: Record<string, { bridge: string; port: number }>
  open: Set<string>
  blocked: { bridge: string; port: number }[]
}
const less = (a: number[], b: number[]) => {
  const i = a.findIndex((x, k) => x !== b[k])
  return i >= 0 && a[i] < b[i]
}
const num = (name: string) => Number(name.replace(/\D/g, ''))

/** One round of the bridges' messages: what each believes, and which message made it change its mind. */
export interface Belief {
  root: string
  cost: number
  port: number | null
}
/** Two ways to the root cost the same. port: the bridge's own port with the lower number (GATE 2006). standard: the neighbour with the lower number, then its port, then the own port (IEEE 802.1D). */
export type Tie = 'port' | 'standard'
/** Bridges tell each LAN (root, cost, own number, port) and keep the best they hear, round by round, until nobody changes. A lower number is better. */
export function messages(net: Bridges, tie: Tie = 'port'): { beliefs: Record<string, Belief>; changed: string[] }[] {
  const names = Object.keys(net.bridges)
  let now: Record<string, Belief> = Object.fromEntries(names.map((b) => [b, { root: b, cost: 0, port: null }]))
  const rounds = [{ beliefs: now, changed: names }]
  for (let k = 0; k <= 2 * names.length; k++) {
    const next: typeof now = {}
    for (const b of names) {
      let best: { key: number[]; belief: Belief } = { key: [num(b), 0, 0, 0, 0], belief: { root: b, cost: 0, port: null } }
      for (const [p, lan] of Object.entries(net.bridges[b]))
        for (const o of names)
          for (const [q, x] of Object.entries(net.bridges[o])) {
            if (o === b || x !== lan) continue
            const key = [num(now[o].root), now[o].cost + 1, ...(tie === 'port' ? [Number(p), num(o), Number(q)] : [num(o), Number(q), Number(p)])]
            if (less(key, best.key)) best = { key, belief: { root: now[o].root, cost: now[o].cost + 1, port: Number(p) } }
          }
      next[b] = best.belief
    }
    const changed = names.filter((b) => next[b].root !== now[b].root || next[b].cost !== now[b].cost || next[b].port !== now[b].port)
    if (!changed.length) return rounds
    now = next
    rounds.push({ beliefs: now, changed })
  }
  throw new Error('The bridges never agree')
}

/** The tree the messages lead to: root ports, the bridge that serves each LAN, and the ports that stay closed. */
export function tree(net: Bridges, tie: Tie = 'port'): Tree {
  const { beliefs } = messages(net, tie).at(-1)!
  const names = Object.keys(net.bridges)
  const cost = Object.fromEntries(names.map((b) => [b, beliefs[b].cost]))
  const rootPort = Object.fromEntries(names.filter((b) => beliefs[b].port !== null).map((b) => [b, beliefs[b].port!]))
  const all = names.flatMap((bridge) => Object.entries(net.bridges[bridge]).map(([p, lan]) => ({ bridge, port: Number(p), lan })))
  const serves: Tree['serves'] = {}
  for (const x of all) {
    const o = serves[x.lan]
    if (!o || less([cost[x.bridge], num(x.bridge), x.port], [cost[o.bridge], num(o.bridge), o.port])) serves[x.lan] = { bridge: x.bridge, port: x.port }
  }
  const isOpen = (x: { bridge: string; port: number; lan: string }) => rootPort[x.bridge] === x.port || (serves[x.lan].bridge === x.bridge && serves[x.lan].port === x.port)
  return {
    root: beliefs[names[0]].root,
    cost,
    rootPort,
    serves,
    open: new Set(all.filter(isOpen).map((x) => `${x.bridge}/${x.port}`)),
    blocked: all.filter((x) => !isOpen(x)).map(({ bridge, port }) => ({ bridge, port })),
  }
}

/** The tables after everybody has been heard: behind which open port each host is. */
export function tables(net: Bridges, open: Open): Record<string, Table> {
  const out: Record<string, Table> = Object.fromEntries(Object.keys(net.bridges).map((b) => [b, {}]))
  for (const h of Object.keys(net.hosts)) send(net, out, h, ALL, open)
  return out
}

/* ------------------------------------------------------------------ VLANs */

/** Switches in a row, each joined to the next by a trunk; a host hangs on one switch, and its port belongs to one VLAN. */
export interface Vlans {
  switches: string[]
  hosts: Record<string, { on: string; vlan: number }>
}
export interface VlanStep {
  at: string
  vlan: number
  /** It came over a trunk, with a tag. */
  tagged: boolean
  act: 'flood' | 'forward' | 'drop'
  /** Host ports: no tag. */
  hosts: string[]
  /** Neighbour switches: over the trunk, with the tag. */
  trunks: string[]
}
/** One frame through switches with VLANs. `tables[switch]` maps "vlan/host" to the host or switch behind the port, and learns. */
export function vlanSend(net: Vlans, tables: Record<string, Record<string, string>>, from: string, to: string): VlanStep[] {
  const { vlan, on } = net.hosts[from]
  const log: VlanStep[] = []
  let now = [{ at: on, by: from }]
  while (now.length) {
    const next: typeof now = []
    for (const { at, by } of now) {
      const table = (tables[at] ??= {})
      table[`${vlan}/${from}`] = by
      const i = net.switches.indexOf(at)
      const near = [net.switches[i - 1], net.switches[i + 1]].filter((s) => s !== undefined)
      const mine = Object.keys(net.hosts).filter((h) => net.hosts[h].on === at && net.hosts[h].vlan === vlan)
      const known = to === ALL ? undefined : table[`${vlan}/${to}`]
      const out = known === undefined ? [...mine, ...near].filter((x) => x !== by) : known === by ? [] : [known]
      const trunks = out.filter((x) => near.includes(x))
      log.push({ at, vlan, tagged: net.switches.includes(by), act: known === undefined ? 'flood' : known === by ? 'drop' : 'forward', hosts: out.filter((x) => !near.includes(x)), trunks })
      next.push(...trunks.map((s) => ({ at: s, by: at })))
    }
    now = next
  }
  return log
}
