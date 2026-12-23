/*
  Nexora Motion, discrete: a relation drawn twice, as arrows and as a matrix
  under them. Both change together: a pair is an arrow and a cell. Every view
  of chapter 4 that has pairs to look at uses it.
*/
import type { Motion } from '../../record.ts'
import type { Tone } from '../../model.ts'
import { circle } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import type { NetTone } from '../net/picture.ts'
import { has, pairsOf, type P2, type Rel, type Witness } from './rel.ts'

const CELL: Partial<Record<NetTone, Tone>> = { now: 'active', ok: 'active', on: 'active', bad: 'error', seen: 'focus' }
/** Arrows always bend a little, so that a way back never makes the first arrow jump aside. */
const BEND = 0.13

export class Both {
  readonly net: Net
  readonly names: string[]
  private readonly grid
  private ghost: P2[] = []

  constructor(m: Motion, names: string[], o: { at?: Places; blank?: boolean } = {}) {
    this.names = names
    this.net = new Net(m, o.at ?? circle(names), [], { directed: true })
    this.grid = m.grid('matrix', names.map(() => names.map(() => (o.blank ? '' : '0'))), { rowHeads: names, colHeads: names })
    this.grid.s.dense = true
  }
  private cell([a, b]: P2) {
    return [this.names.indexOf(a), this.names.indexOf(b)] as const
  }
  private join([a, b]: P2, tone?: NetTone, dash?: boolean) {
    this.net.join(a, b, { tone, dash, bend: a === b ? undefined : BEND })
  }

  put(ps: P2[], tone?: NetTone) {
    for (const p of ps) {
      if (!this.net.has(...p)) this.join(p, tone)
      this.grid.set(...this.cell(p), '1')
      this.grid.mark(...this.cell(p), 'visited')
    }
    if (tone) this.mark(ps, tone)
    return this
  }
  take(ps: P2[]) {
    for (const p of ps) {
      this.net.cut(...p)
      this.grid.set(...this.cell(p), '0')
      this.grid.mark(...this.cell(p), null)
    }
    return this
  }
  /** Exactly these pairs. */
  show(r: Rel) {
    this.take(r.names.flatMap((a) => r.names.map((b): P2 => [a, b])).filter((p) => !has(r, ...p)))
    return this.put(pairsOf(r))
  }
  mark(ps: P2[], tone: NetTone) {
    // The matrix holds one current cell; more than one are shown as looked at.
    const cell = CELL[tone] === 'active' && ps.length > 1 ? 'focus' : CELL[tone]
    for (const p of ps) {
      this.net.markEdge(...p, tone)
      if (ps.length <= 2) this.grid.mark(...this.cell(p), cell ?? null)
    }
    return this
  }
  /** Cells that hold no pair, looked at all the same. */
  look(ps: P2[], tone: Tone = 'focus') {
    for (const p of ps) this.grid.mark(...this.cell(p), tone)
    return this
  }
  /** A pair that had to be there: a dashed arrow and a red cell, gone with the next calm(). */
  miss(p: P2) {
    this.join(p, 'bad', true)
    this.grid.mark(...this.cell(p), 'error')
    this.ghost.push(p)
    return this
  }
  calm() {
    for (const p of this.ghost.splice(0)) this.net.cut(...p)
    this.net.calm(true)
    for (const a of this.names) for (const b of this.names) this.grid.mark(...this.cell([a, b]), this.net.has(a, b) ? 'visited' : null)
    return this
  }
  /** The pairs of a witness, and the one that is missing or too much. */
  witness(w: Witness) {
    this.calm()
    if (w.missing) this.mark(w.have, 'now').miss(w.missing)
    else {
      this.mark(w.have.slice(0, 1), w.have.length > 1 ? 'now' : 'bad')
      this.mark(w.have.slice(1), 'bad')
    }
    return this
  }
}
