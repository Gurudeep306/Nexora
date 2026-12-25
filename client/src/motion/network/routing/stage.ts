/*
  What the routing figures share: a small stage that remembers tones, tables and
  packets from step to step and writes them as panels (../picture.ts).
*/
import type { Control } from '../../compiler/view.ts'
import { net as run, type FormulaPanel, type MapPacket, type MapPanel, type NetLesson, type TablePanel, type Tone } from '../picture.ts'
import { readNet, type Net } from '../rules/routing.ts'
import { world, type Name } from '../world.ts'

export interface NetData {
  /** Named networks: links as "A B 4". */
  nets?: { name: string; lines: string[] }[]
  /** Where each router stands [column, row]. */
  at?: Record<string, [number, number]>
  /** Play in the course's own network (COURSE below) in place of `nets`. */
  world?: true
  from?: string
  to?: string
  /** An act's opening question, and what the student can do after it. */
  ask?: string
  can?: string
}

/** The routers of the course's network with a cost on each link; Web is the server's network behind R2. */
export const COURSE: Net = { nodes: ['Home', 'R1', 'R2', 'R3', 'Web'], links: [['Home', 'R1', 1], ['R1', 'R2', 5], ['R1', 'R3', 2], ['R2', 'R3', 1], ['R2', 'Web', 1]] }
const MACHINE: Record<string, Name> = { Home: 'home', R1: 'r1', R2: 'r2', R3: 'r3', Web: 'server' }

export const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
export const some = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

const key = (a: string, b: string) => (a < b ? `${a}>${b}` : `${b}>${a}`)

/** Every order of the first n things of a list. */
function* orders<T>(xs: T[], n: number, head: T[] = []): Generator<T[]> {
  if (head.length === n) yield head
  else for (const x of xs) if (!head.includes(x)) yield* orders(xs, n, [...head, x])
}
type At = [number, number]
/** Two columns, as a phone needs, in the order that crosses the fewest links and runs none behind a router; places given for every router win. */
export function places(net: Net, at: NetData['at'] = {}): Record<string, At> {
  if (net.nodes.every((n) => at[n])) return at
  const slots = Array.from({ length: 2 * Math.ceil(net.nodes.length / 2) }, (_, i): At => [i % 2, Math.floor(i / 2)])
  const put = (order: At[]) => Object.fromEntries(net.nodes.map((n, i) => [n, order[i]]))
  if (net.nodes.length > 6) return put(slots)
  const side = (p: At, q: At, r: At) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]))
  const cost = (order: At[]) => {
    const to = put(order)
    const lines = net.links.map(([a, b]) => [to[a], to[b]])
    let sum = order.reduce((c, s, i) => c + (s === slots[i] ? 0 : 1), 0)
    lines.forEach(([p, q], i) => {
      for (const r of order) if (r !== p && r !== q && side(p, q, r) === 0 && r[1] > Math.min(p[1], q[1]) && r[1] < Math.max(p[1], q[1])) sum += 200
      for (const [r, s] of lines.slice(i + 1)) if (![r, s].includes(p) && ![r, s].includes(q) && side(p, q, r) !== side(p, q, s) && side(r, s, p) !== side(r, s, q)) sum += 40
    })
    return sum
  }
  let best = slots.slice(0, net.nodes.length)
  let least = cost(best)
  for (const o of least < 40 ? [] : orders(slots, net.nodes.length)) {
    const c = cost(o)
    if (c < least) [best, least] = [o, c]
  }
  return put(best)
}

/** How much longer a link is on which packets meet. */
const AIR = 1.35

export class Stage {
  private readonly n
  private readonly net: Net
  private readonly at: Record<string, [number, number]>
  private readonly o: { plain?: boolean; part?: 'router' | 'cloud'; clouds?: boolean; close?: boolean }
  nodes: Record<string, Tone | undefined> = {}
  links: Record<string, Tone | undefined> = {}
  notes: Record<string, string | undefined> = {}
  labels: Record<string, string> = {}
  cut = new Set<string>()
  packets: MapPacket[] = []
  table?: TablePanel
  formula?: FormulaPanel

  /** `plain` leaves the costs out, where they play no part. */
  constructor(title: string, net: Net, at?: NetData['at'], o: { plain?: boolean; part?: 'router' | 'cloud'; /** Every node but the first is a cloud. */ clouds?: boolean; /** Short links: no packet moves on them. */ close?: boolean } = {}) {
    this.n = run(title)
    this.net = net
    this.at = places(net, at)
    this.o = { ...o, plain: o.plain || net.links.every((l) => l[2] === 1) }
  }

  node(name: string, tone: Tone) { this.nodes[name] = tone; return this }
  link(a: string, b: string, tone: Tone) { this.links[key(a, b)] = tone; return this }
  break(a: string, b: string) { this.cut.add(key(a, b)); return this }
  relabel(a: string, b: string, cost: number) { this.labels[key(a, b)] = String(cost); return this }
  /** Machines, links and table cells back to plain; packets leave. */
  calm() {
    this.nodes = {}
    this.links = {}
    this.packets = []
    for (const r of this.table?.rows ?? []) { delete r.tone; delete r.tones }
    return this
  }
  /** The answer: these links settled, the others no longer part of it. */
  only(links: [string, string][]) {
    for (const [a, b] of this.net.links) this.link(a, b, links.some((l) => key(...l) === key(a, b)) ? 'done' : 'gone')
    return this
  }

  tabulate(id: string, title: string, cols: string[], rows: [id: string, ...cells: string[]][]) {
    this.table = { id, kind: 'table', title, cols, beside: true, rows: rows.map(([r, ...cells]) => ({ id: r, cells })) }
    return this
  }
  row(id: string) { return this.table!.rows.find((r) => r.id === id)! }
  /** Write a cell; true when it changed, and then it is lit. */
  write(id: string, col: number, value: string, tone: Tone = 'now') {
    const r = this.row(id)
    if (r.cells[col] === value) return false
    r.cells[col] = value
    this.tone(id, col, tone)
    return true
  }
  tone(id: string, col: number, tone: Tone) {
    const r = this.row(id)
    r.tones = r.cells.map((_, i) => (i === col ? tone : r.tones?.[i]))
    return this
  }
  tex(...lines: string[]) {
    this.formula = { id: 'sum', kind: 'formula', lines: lines.map((tex, i) => ({ id: `l${i}`, tex })) }
    return this
  }
  /** The last line of the formula comes out of this part of the map: "l.X.V.label", "n.A.note". */
  outOf(part: string) {
    this.formula!.lines.at(-1)!.from = `net.${part}`
    return this
  }

  private map(): MapPanel {
    const link = (a: string, b: string, c: number) => ({
      label: this.o.plain || this.cut.has(key(a, b)) ? undefined : (this.labels[key(a, b)] ?? String(c)),
      tone: this.links[key(a, b)],
      state: this.cut.has(key(a, b)) ? ('cut' as const) : undefined,
    })
    if (this.net.nodes === COURSE.nodes) {
      const id = (n: string) => MACHINE[n]
      const by = <T>(r: Record<string, T>) => Object.fromEntries(Object.entries(r).map(([n, v]) => [id(n), v]))
      const packets = this.packets.map((p) => ({ ...p, at: typeof p.at === 'string' ? id(p.at) : ([id(p.at[0]), id(p.at[1]), p.at[2]] as [string, string, number]), via: p.via?.map(id) }))
      const map = world({ only: this.net.nodes.map(id), packets, tones: by(this.nodes) as never, notes: by(this.notes) as never, links: Object.fromEntries(this.net.links.map(([a, b, c]) => [`${id(a)}>${id(b)}`, link(a, b, c)])) })
      return { ...map, nodes: map.nodes.map((n) => ({ ...n, at: [n.at[0] * AIR, n.at[1]] })) }
    }
    return {
      id: 'net', kind: 'map', packets: this.packets,
      nodes: this.net.nodes.map((n, i) => ({ id: n, part: this.o.part ?? (this.o.clouds && i ? 'cloud' : 'router'), name: n, at: [this.at[n][0], this.at[n][1] * (this.o.close ? 1 : AIR)], tone: this.nodes[n], note: this.notes[n] })),
      links: this.net.links.map(([a, b, c]) => ({ a, b, ...link(a, b, c) })),
    }
  }
  step(title: string, why: string, result?: string) {
    this.n.step(title, why, [this.map(), ...(this.table ? [this.table] : []), ...(this.formula ? [this.formula] : [])], { result })
    return this
  }
  done(d: NetData = {}): NetLesson {
    const l = this.n.done()
    if (d.ask) l.frames[0].note.title = d.ask
    if (d.can) l.frames.at(-1)!.note.text += ` ${d.can}`
    return l
  }
}

/** The network a figure plays on: the course's own, or the one the reader has. */
export const netControls = (d: NetData): Control[] => (d.world || !d.nets ? [] : [{ kind: 'lines', key: 'net', label: 'Links, one per line: A B 4', tries: d.nets, max: 160 }])
export function netOf(d: NetData, text: string | undefined, most = 6): { net: Net; from: string; to: string } {
  const net = d.world ? COURSE : readNet((text ?? d.nets![0].lines.join('\n')).split('\n'))
  if (net.nodes.length > most) throw new Error(`Use at most ${most} routers.`)
  const has = (n?: string) => n !== undefined && net.nodes.includes(n)
  return { net, from: has(d.from) ? d.from! : net.nodes[0], to: has(d.to) ? d.to! : net.nodes.at(-1)! }
}
