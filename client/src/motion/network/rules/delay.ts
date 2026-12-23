/*
  Computer Networks, chapter 1: layers, switching and delay, as plain functions.

    run, arrivals, parts      packets over a store-and-forward path, and what each one's time is made of
    onWire, bitsOnWire        where a packet lies on a link, and how many bits the link holds
    waiting                   who stands in the queue of a link
    cut, circuit              a message in packets; the same message over a circuit
    walk, visits              what every machine on a path unwraps and wraps, and how often a layer is used
    followVc                  a virtual circuit followed by its numbers
    backlog, moreThan         a queue tick by tick; the chance that too many talk at once

  Times are in ms and sizes in bits, so a rate is in bits per ms (1 Mbps = 1000). The Python twin that the lessons are proved
  with is content/gate-notes/_checks/cn/_lib_delay.py; tests/network-delay.test.js compares the two.
*/

export interface Link {
  /** Bits per ms. */
  rate: number
  /** Propagation delay in ms. */
  prop: number
}
export interface Packet {
  name: string
  bits: number
  /** When it is ready to leave its first node (0 when left out). */
  at?: number
  /** The first link it uses, and the last (the whole path when left out). */
  from?: number
  to?: number
  /** Traffic of other people. */
  stranger?: boolean
}
/** One packet on one link. */
export interface Hop {
  packet: number
  link: number
  /** Whole packet at the node, thinking done. */
  ready: number
  /** First bit leaves; last bit leaves; last bit lands. */
  start: number
  sent: number
  landed: number
}

/** Every packet over every link: a node sends a packet on only when it has all of it, in the order the packets came. */
export function run(packets: Packet[], links: Link[], proc = 0): Hop[] {
  const hops: Hop[] = []
  const landed = packets.map((p) => p.at ?? 0)
  links.forEach((l, i) => {
    let free = 0
    packets
      .map((p, k) => ({ p, k, ready: landed[k] + (i > (p.from ?? 0) ? proc : 0) }))
      .filter(({ p }) => i >= (p.from ?? 0) && i <= (p.to ?? links.length - 1))
      .sort((a, b) => a.ready - b.ready || a.k - b.k)
      .forEach(({ p, k, ready }) => {
        const start = Math.max(free, ready)
        const sent = start + p.bits / l.rate
        free = sent
        landed[k] = sent + l.prop
        hops.push({ packet: k, link: i, ready, start, sent, landed: landed[k] })
      })
  })
  return hops
}

/** When the last bit of each packet has reached the end of its way. */
export const arrivals = (packets: Packet[], hops: Hop[]) => packets.map((_, k) => Math.max(...hops.filter((h) => h.packet === k).map((h) => h.landed)))

/** The parts the arrival time of a packet is made of. They always add up to it. */
export function parts(hops: Hop[], packet: number, links: Link[], proc = 0) {
  const own = hops.filter((h) => h.packet === packet)
  const sum = (f: (h: Hop) => number) => own.reduce((s, h) => s + f(h), 0)
  return { transmission: sum((h) => h.sent - h.start), propagation: sum((h) => links[h.link].prop), waiting: sum((h) => h.start - h.ready), processing: (own.length - 1) * proc }
}

/** Where one packet is on a link at time t: the places of its first and last bit, 0 at the sender and 1 at the receiver. Null when it is not on the wire. */
export function onWire(h: Hop, prop: number, t: number): { front: number; back: number } | null {
  if (t <= h.start || t >= h.landed) return null
  const place = (left: number) => (t <= left ? 0 : prop ? Math.min(1, (t - left) / prop) : 1)
  return { front: place(h.start), back: place(h.sent) }
}

/** Bits that have left the sender of a link and have not reached the other end. */
export function bitsOnWire(hops: Hop[], link: number, links: Link[], t: number): number {
  const { rate, prop } = links[link]
  return hops
    .filter((h) => h.link === link)
    .reduce((s, h) => s + rate * Math.max(0, Math.min(t, h.sent) - Math.max(h.start, t - prop)), 0)
}

/** Packets that stand whole at a node and wait for the link, in the order they will leave. */
export const waiting = (hops: Hop[], link: number, t: number) => hops.filter((h) => h.link === link && h.ready <= t && h.start > t).map((h) => h.packet)

/** Cut `data` bytes into pieces of `payload`, each with `header` bytes; the last may be shorter. Sizes in bits. */
export function cut(data: number, payload: number, header = 0): Packet[] {
  if (!(data > 0) || !(payload > 0) || header < 0) throw new Error('Give a message and a payload of at least one byte.')
  return Array.from({ length: Math.ceil(data / payload) }, (_, i) => ({ name: `P${i + 1}`, bits: 8 * (Math.min(payload, data - i * payload) + header) }))
}

/** A circuit: set-up, one long transmission at the reserved rate, and every propagation once. */
export function circuit(bits: number, rate: number, props: number[], setup = 2 * props.reduce((a, b) => a + b, 0)) {
  const sent = setup + bits / rate
  return { setup, sent, landed: sent + props.reduce((a, b) => a + b, 0) }
}

/* -------------------------------------------------------------- the layers */

export type Machine = 'host' | 'switch' | 'router'
export const LAYERS = ['application', 'transport', 'network', 'data link', 'physical'] as const
export type Layer = (typeof LAYERS)[number]
export const UNIT: Record<Layer, string> = { application: 'message', transport: 'segment', network: 'packet', 'data link': 'frame', physical: 'bits' }
/** The highest layer each kind of machine opens. */
const TOP: Record<Machine, number> = { host: 0, router: 2, switch: 3 }

export interface Visit {
  node: number
  layer: Layer
  way: 'up' | 'down'
  /** Headers on the unit when the layer has done its work, outermost first. */
  headers: Layer[]
  /** The addresses on the frame, once it has one: node names. */
  frame?: { from: string; to: string }
}

/** Walk one message along a path; hosts at both ends. A switch passes a frame on as it is, a router writes a new one. */
export function walk(path: { name: string; kind: Machine }[]): Visit[] {
  if (path.length < 2 || path[0].kind !== 'host' || path.at(-1)!.kind !== 'host' || path.slice(1, -1).some((p) => p.kind === 'host')) throw new Error('A path starts and ends at a host, with switches and routers between them.')
  const out: Visit[] = []
  let headers: Layer[] = []
  let frame: Visit['frame']
  const visit = (node: number, i: number, way: Visit['way']) => out.push({ node, layer: LAYERS[i], way, headers: [...headers], ...(frame ? { frame } : {}) })
  path.forEach((m, n) => {
    const last = n === path.length - 1
    if (n > 0)
      for (let i = 4; i >= (last ? 0 : TOP[m.kind]); i--) {
        // A switch reads the frame header and leaves it on; a router reads the IP header and leaves it on.
        const keeps = i === TOP[m.kind] && !last
        if (headers[0] === LAYERS[i] && !keeps) {
          headers = headers.slice(1)
          if (i === 3) frame = undefined
        }
        visit(n, i, 'up')
      }
    if (!last)
      for (let i = n === 0 ? 0 : TOP[m.kind]; i <= 4; i++) {
        if (i >= 1 && i <= 3 && headers[0] !== LAYERS[i]) {
          headers = [LAYERS[i], ...headers]
          if (i === 3) frame = { from: m.name, to: path.slice(n + 1).find((p) => p.kind !== 'switch')!.name }
        }
        visit(n, i, 'down')
      }
  })
  return out
}

/** How often the packet is handed to a layer: a router's data link layer takes it in and sends it out, its network layer handles it once. */
export function visits(v: Visit[], layer: Layer): number {
  const own = v.filter((x) => x.layer === layer)
  return layer === 'network' ? new Set(own.map((x) => x.node)).size : own.length
}

/* -------------------------------------------------------- virtual circuits */

/** One row of a switch: what comes in on this port with this number goes out there with that number. */
export interface Row {
  inPort: number
  inVc: number
  outPort: number
  outVc: number
}
export interface VcSwitch {
  name: string
  rows: Row[]
  /** Where each port leads: another switch and its port, or a host by name. */
  ports: Record<number, { to: string; port?: number }>
}
/** Follow a packet by its numbers. Throws a plain sentence when a table has no row for it. */
export function followVc(switches: VcSwitch[], first: string, port: number, vc: number) {
  const steps: { at: string; row: Row; to: string }[] = []
  let [name, p, n] = [first, port, vc]
  for (let i = 0; i <= switches.reduce((s, x) => s + x.rows.length, 0); i++) {
    const s = switches.find((x) => x.name === name)
    if (!s) return { steps, host: name, vc: n }
    const row = s.rows.find((r) => r.inPort === p && r.inVc === n)
    if (!row) throw new Error(`${name} has no row for number ${n} on port ${p}, so the packet is dropped.`)
    const next = s.ports[row.outPort]
    if (!next) throw new Error(`Port ${row.outPort} of ${name} leads nowhere.`)
    steps.push({ at: name, row, to: next.to })
    ;[name, p, n] = [next.to, next.port ?? 0, row.outVc]
  }
  throw new Error('The rows send the packet round in a circle.')
}

/* --------------------------------------------------------- sharing a link */

/** What waits after each tick: what waited, plus arrivals, minus what the link sends, never below zero. */
export function backlog(arrive: number[], out: number) {
  let q = 0
  return arrive.map((a) => {
    const sent = Math.min(q + a, out)
    q = q + a - sent
    return { arrive: a, sent, left: q }
  })
}

/** The chance that more than `places` of `users` talk at once, when each talks a share p of the time on its own. */
export function moreThan(places: number, users: number, p: number): number {
  let [term, sum] = [(1 - p) ** users, 0]
  for (let k = 0; k <= users; k++) {
    if (k > places) sum += term
    term = p === 1 ? (k === users - 1 ? 1 : 0) : (term * (users - k) * p) / ((k + 1) * (1 - p))
  }
  return sum
}
