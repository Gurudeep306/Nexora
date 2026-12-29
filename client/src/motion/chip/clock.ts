/*
  A circuit in time. A change leaves a gate, runs along the wire, and only then
  does the next gate begin to think: so every circuit answers a little later
  than it was asked. One unit is what one gate and the wire before it take.
  Inside an opened gate the same happens on a smaller scale, within the time
  that the gate has.
*/
import { arrives, broken, type Fault } from './fault.ts'
import { begin, flat, gate, inside, loops, maker, rest, settle, type Bit, type Circuit, type Gate, type Kind, type Op } from './net.ts'

/** The part of a gate's time that the wire before it takes. */
export const WIRE = 0.6

export interface Seen { net: string; /** How much later a change is seen here. */ late: number }
export interface Scope {
  path: string
  circuit: Circuit
  /** Each net of this circuit: under which name the clock keeps it, and how much later its change enters. */
  nets: Map<string, Seen>
  /** When a change has reached the ends of a net's wires here. */
  till: Map<string, number>
  inner: Map<string, Scope>
  /** For every gate: its inputs as they arrive at its edge. */
  arrive: Map<string, Seen[]>
}
interface Unit { out: string; op: Kind; from: Seen[]; think: number }

export class Clock {
  now = 0
  readonly top: Scope
  private hist = new Map<string, [t: number, v: Bit][]>()
  private units = new Map<string, Unit[]>()
  private queue: { t: number; net?: string; v?: Bit; unit?: Unit }[] = []
  private due = new Map<string, Bit>()
  /** The moment of the last thing that happens, as far as it is known. */
  end = 0

  /** What one wire takes in this circuit, however many blocks it leads into. */
  readonly wire: number
  private delays: Partial<Record<Op, number>>
  /** One line of the circuit that stays where it is. */
  readonly fault: Fault | null
  /** What the switches ask for, also where a broken line does not follow. */
  private asked = new Map<string, Bit>()

  constructor(c: Circuit, at: Record<string, Bit>, delays: Partial<Record<Op, number>> = {}, fault: Fault | null = null, held?: Record<string, Bit>) {
    this.delays = delays
    this.fault = fault
    this.wire = WIRE * Math.min(1, ...flat(c).gates.map((g) => this.time(g.op)))
    this.top = this.board('', c, new Map([...c.ins, '0', '1'].map((n) => [n, { net: n, late: 0 }])))
    this.reset(at, held)
  }
  private time(op: Kind) { return this.delays[op as Op] ?? 1 }

  /** A wire into a block or out of one is one wire: each piece of it gets half of the time that is left. */
  private half(late: number) { return late + (this.wire - late) / 2 }
  private leaves(path: string, g: Gate, k: number): Seen {
    const c = inside(g.op, g.in.length)!
    const net = c.outs[k].from
    const by = c.gates.find((x) => x.out?.includes(net))
    return { net: maker(g, `${path}${g.id}/`, net), late: this.half(by ? this.leaves(`${path}${g.id}/`, by, by.out!.indexOf(net)).late : 0) }
  }
  /** The whole circuit, or the inside of a block: every gate in it takes its full time. */
  private board(path: string, c: Circuit, given: Map<string, Seen>): Scope {
    const nets = new Map(given)
    for (const g of c.gates) if (g.out) g.out.forEach((n, k) => nets.set(n, this.leaves(path, g, k)))
    else nets.set(g.id, { net: path + g.id, late: 0 })
    const on = new Set(c.gates.filter((g) => g.out).flatMap((g) => g.in).concat(path ? c.outs.map((o) => o.from) : []))
    const till = new Map([...nets].map(([n, { late }]) => [n, on.has(n) ? this.half(late) : this.wire]))
    const s: Scope = { path, circuit: c, nets, till, inner: new Map(), arrive: new Map() }
    for (const g of c.gates) {
      const from = g.in.map((n, i) => ({ net: String((path ? null : arrives(this.fault, g.id, i)) ?? nets.get(n)!.net), late: till.get(n)! }))
      s.arrive.set(g.id, from)
      const deep = inside(g.op, g.in.length)
      if (g.out) { s.inner.set(g.id, this.board(`${path}${g.id}/`, deep!, new Map([['0', { net: '0', late: 0 }], ['1', { net: '1', late: 0 }], ...deep!.ins.map((n, i): [string, Seen] => [n, from[i]])]))); continue }
      const due = from.map((f) => ({ net: f.net, late: this.wire }))
      const think = this.time(g.op) - this.wire
      this.add({ out: path + g.id, op: g.op, from: due, think })
      if (deep) s.inner.set(g.id, this.scope(`${path}${g.id}/`, deep, new Map(deep.ins.map((n, i) => [n, due[i]])), think / levels(deep), path + g.id))
    }
    return s
  }
  /** Inside a gate everything is faster, and its last gate writes to the net of the gate it is in. */
  private scope(path: string, c: Circuit, given: Map<string, Seen>, time: number, own: string): Scope {
    const nets = new Map(given)
    for (const g of c.gates) nets.set(g.id, { net: g.id === c.outs[0].from ? own : path + g.id, late: 0 })
    const wire = WIRE * time
    const s: Scope = { path, circuit: c, nets, till: new Map([...nets].map(([n, { late }]) => [n, late + wire])), inner: new Map(), arrive: new Map() }
    for (const g of c.gates) {
      const from = g.in.map((n) => ({ net: nets.get(n)!.net, late: s.till.get(n)! }))
      const net = nets.get(g.id)!.net
      s.arrive.set(g.id, from)
      if (net !== own) this.add({ out: net, op: g.op, from, think: time - wire })
      const deep = inside(g.op, g.in.length)
      if (deep) s.inner.set(g.id, this.scope(`${path}${g.id}/`, deep, new Map(deep.ins.map((n, i) => [n, from[i]])), (time - wire) / levels(deep), net))
    }
    return s
  }
  private add(u: Unit) {
    for (const n of new Set(u.from.map((f) => f.net))) this.units.set(n, [...(this.units.get(n) ?? []), u])
  }

  /** Everything at rest with these inputs. `held`: what the flip-flops hold, when it is not what the circuit starts with. */
  reset(at: Record<string, Bit>, held?: Record<string, Bit>) {
    this.queue = []
    this.due.clear()
    this.hist.clear()
    const fill = (s: Scope, v: Map<string, Bit>) => {
      for (const [n, { net }] of s.nets) if (v.has(n)) this.hist.set(net, [[-1e6, v.get(n)!]])
      for (const g of s.circuit.gates) {
        const deep = s.inner.get(g.id)
        if (deep) fill(deep, settle(deep.circuit, Object.fromEntries(deep.circuit.ins.map((n, i) => [n, (s.path ? null : arrives(this.fault, g.id, i)) ?? v.get(g.in[i])!]))))
      }
    }
    this.asked = new Map(Object.entries(at))
    if (loops(this.top.circuit)) {
      const { all } = rest(this.top.circuit, at, begin(this.top.circuit, at, held))
      const lay = (s: Scope) => {
        const v = new Map([...s.nets].map(([n, { net }]) => [n, all.get(net)!]))
        for (const { net } of s.nets.values()) this.hist.set(net, [[-1e6, all.get(net)!]])
        for (const g of s.circuit.gates) {
          const deep = s.inner.get(g.id)
          if (g.out) lay(deep!)
          else if (deep) fill(deep, settle(deep.circuit, Object.fromEntries(deep.circuit.ins.map((n, i) => [n, v.get(g.in[i])!]))))
        }
      }
      lay(this.top)
      return
    }
    fill(this.top, broken(this.top.circuit, at, this.fault))
    // The last gate inside writes to the line that is broken: the line wins.
    if (this.fault && !this.fault.line.at) this.hist.set(this.fault.line.net, [[-1e6, this.fault.v]])
  }

  /** The value of a net at a moment that has passed. */
  value(net: string, t = this.now): Bit {
    const h = this.hist.get(net)!
    for (let i = h.length - 1; i > 0; i--) if (h[i][0] <= t) return h[i][1]
    return h[0][1]
  }
  see(s: Seen, t = this.now) { return this.value(s.net, t - s.late) }
  /** When it last changed, as seen there. */
  since(s: Seen, t = this.now): number {
    const h = this.hist.get(s.net)!
    for (let i = h.length - 1; i >= 0; i--) if (h[i][0] + s.late <= t) return h[i][0] + s.late
    return -1e6
  }
  /** The nets of the circuit at a place, as they are now. */
  nets(path: string): Map<string, Bit> {
    const s = path.split('/').filter(Boolean).reduce((x, id) => x.inner.get(id)!, this.top)
    return new Map([...s.nets].map(([n, { net }]) => [n, this.value(net)]))
  }
  history(net: string) { return this.hist.get(net)! }

  /** Where the switch of this input stands. */
  key(net: string): Bit { return this.asked.get(net) ?? 0 }
  set(net: string, v: Bit) {
    this.asked.set(net, v)
    if (this.value(net) !== v) this.change(this.now, net, v)
  }
  private push(e: (typeof this.queue)[number]) {
    let i = this.queue.length
    while (i && this.queue[i - 1].t > e.t + 1e-9) i--
    this.queue.splice(i, 0, e)
    this.end = Math.max(this.end, e.t)
  }
  private change(t: number, net: string, v: Bit) {
    if (this.fault && !this.fault.line.at && this.fault.line.net === net) return
    const h = this.hist.get(net)!
    if (h.at(-1)![1] === v) return
    h.push([t, v])
    // Old enough to be seen nowhere any more.
    while (h.length > 2 && h[1][0] < t - 120) h.shift()
    this.end = Math.max(this.end, t + WIRE)
    for (const unit of this.units.get(net) ?? []) for (const late of new Set(unit.from.filter((f) => f.net === net).map((f) => f.late))) this.push({ t: t + late, unit })
  }
  /** Lets time pass. */
  run(by: number) {
    const to = this.now + by
    for (let n = 0; this.queue.length && this.queue[0].t <= to + 1e-9 && n < 20000; n++) {
      const e = this.queue.shift()!
      if (e.unit) {
        const v = gate(e.unit.op, e.unit.from.map((f) => this.value(f.net, e.t - f.late + 1e-9)))
        const was = this.due.get(e.unit.out) ?? this.hist.get(e.unit.out)!.at(-1)![1]
        if (v === was) continue
        this.due.set(e.unit.out, v)
        this.push({ t: e.t + e.unit.think, net: e.unit.out, v })
      } else this.change(e.t, e.net!, e.v!)
    }
    this.now = to
  }
  /** Nothing moves any more, on no wire. */
  get still() { return !this.queue.length && this.now >= this.end }
  /** To the end at once. */
  finish() {
    for (let i = 0; i < 400 && !this.still; i++) this.run(1)
  }
}
const levels = (c: Circuit) => {
  const d = new Map<string, number>()
  for (const g of c.gates) d.set(g.id, 1 + Math.max(...g.in.map((n) => d.get(n) ?? 0)))
  return Math.max(...d.values())
}
