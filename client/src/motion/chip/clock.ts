/*
  A circuit in time. A change leaves a gate, runs along the wire, and only then
  does the next gate begin to think: so every circuit answers a little later
  than it was asked. One unit is what one gate and the wire before it take.
  Inside an opened gate the same happens on a smaller scale, within the time
  that the gate has.
*/
import { gate, inside, settle, type Bit, type Circuit, type Op } from './net.ts'

/** The part of a gate's time that the wire before it takes. */
export const WIRE = 0.6

interface Seen { net: string; /** How much later a change is seen here. */ late: number }
export interface Scope {
  path: string
  circuit: Circuit
  /** Each net of this circuit: under which name the clock keeps it, and how much later its change enters. */
  nets: Map<string, Seen>
  /** How long a change runs along a wire here. */
  wire: number
  inner: Map<string, Scope>
  /** For every gate: its inputs as they arrive at its edge. */
  arrive: Map<string, Seen[]>
}
interface Unit { out: string; op: Op; from: Seen[]; think: number }

export class Clock {
  now = 0
  readonly top: Scope
  private hist = new Map<string, [t: number, v: Bit][]>()
  private units = new Map<string, Unit[]>()
  private queue: { t: number; net?: string; v?: Bit; unit?: Unit }[] = []
  private due = new Map<string, Bit>()
  /** The moment of the last thing that happens, as far as it is known. */
  end = 0

  constructor(c: Circuit, at: Record<string, Bit>, delays: Partial<Record<Op, number>> = {}) {
    this.top = this.scope('', c, new Map([...c.ins, '0', '1'].map((n) => [n, { net: n, late: 0 }])), (op) => delays[op] ?? 1)
    this.reset(at)
  }

  private scope(path: string, c: Circuit, given: Map<string, Seen>, time: (op: Op) => number, own?: string): Scope {
    const nets = new Map(given)
    // The last gate inside writes to the net of the gate it is in.
    for (const g of c.gates) nets.set(g.id, { net: g.id === c.outs[0].from && own ? own : path + g.id, late: 0 })
    const wire = WIRE * Math.min(1, ...c.gates.map((g) => time(g.op)))
    const s: Scope = { path, circuit: c, nets, wire, inner: new Map(), arrive: new Map() }
    for (const g of c.gates) {
      const from = g.in.map((n) => { const { net, late } = nets.get(n)!; return { net, late: late + wire } })
      const think = time(g.op) - wire
      const net = nets.get(g.id)!.net
      s.arrive.set(g.id, from)
      if (net !== own) this.add({ out: net, op: g.op, from, think })
      const deep = inside(g.op, g.in.length)
      if (!deep) continue
      const steps = levels(deep)
      s.inner.set(g.id, this.scope(`${path}${g.id}/`, deep, new Map(deep.ins.map((n, i) => [n, from[i]])), () => think / steps, net))
    }
    return s
  }
  private add(u: Unit) {
    for (const n of new Set(u.from.map((f) => f.net))) this.units.set(n, [...(this.units.get(n) ?? []), u])
  }

  /** Everything at rest with these inputs. */
  reset(at: Record<string, Bit>) {
    this.queue = []
    this.due.clear()
    this.hist.clear()
    const fill = (s: Scope, v: Map<string, Bit>) => {
      for (const [n, { net }] of s.nets) if (v.has(n)) this.hist.set(net, [[-1e6, v.get(n)!]])
      for (const g of s.circuit.gates) {
        const deep = s.inner.get(g.id)
        if (deep) fill(deep, settle(deep.circuit, Object.fromEntries(deep.circuit.ins.map((n, i) => [n, v.get(g.in[i])!]))))
      }
    }
    fill(this.top, settle(this.top.circuit, at))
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
  history(net: string) { return this.hist.get(net)! }

  set(net: string, v: Bit) {
    if (this.value(net) !== v) this.change(this.now, net, v)
  }
  private push(e: (typeof this.queue)[number]) {
    let i = this.queue.length
    while (i && this.queue[i - 1].t > e.t + 1e-9) i--
    this.queue.splice(i, 0, e)
    this.end = Math.max(this.end, e.t)
  }
  private change(t: number, net: string, v: Bit) {
    const h = this.hist.get(net)!
    if (h.at(-1)![1] === v) return
    h.push([t, v])
    // Old enough to be seen nowhere any more.
    while (h.length > 2 && h[1][0] < t - 60) h.shift()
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
