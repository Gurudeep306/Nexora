import type { Tracer, TTree } from '../../../engine/tracer'

/*
 * Range queries: helpers shared by the chapter's animations.
 *
 * A segment tree is drawn as the binary tree it is. Every node shows its
 * value (the sum, minimum or maximum of its range) with the range it covers
 * written under it as l–r; a lazy tag, when there is one, follows the range.
 * Node v has children 2v and 2v + 1, as in the code, so the drawing and the
 * array the code uses match node for node.
 */

export { traced } from '../binary-trees/shared'
export { ARR, NUM, numsOf, randomNums, text } from '../heaps/shared'

export type Op = 'sum' | 'min' | 'max'
export const combine = (op: Op, x: number, y: number) => (op === 'sum' ? x + y : op === 'min' ? Math.min(x, y) : Math.max(x, y))
export const opName = (op: Op) => (op === 'sum' ? 'sum' : op === 'min' ? 'minimum' : 'maximum')

/** Lowest set bit of i (i > 0). */
export const lowbit = (i: number) => i & -i

/** A segment tree on the stage, laid out like the code: node v covers [lo[v], hi[v]]. */
export class SegView {
  T: TTree
  op: Op
  n: number
  id = new Map<number, string>()
  lo = new Map<number, number>()
  hi = new Map<number, number>()
  val = new Map<number, number>()
  tag = new Map<number, number>()

  constructor(t: Tracer, a: number[], op: Op = 'sum', opts: { id?: string; label?: string; empty?: boolean } = {}) {
    this.op = op
    this.n = a.length
    this.T = t.tree(opts.id ?? 'seg', { binary: true, label: opts.label ?? `segment tree (${opName(op)} of each range)` })
    const make = (v: number, l: number, r: number): string => {
      this.lo.set(v, l)
      this.hi.set(v, r)
      const nid = this.T.node(opts.empty ? '·' : 0, this.range(v))
      this.id.set(v, nid)
      if (l < r) {
        const m = (l + r) >> 1
        this.T.setChild(nid, 0, make(2 * v, l, m))
        this.T.setChild(nid, 1, make(2 * v + 1, m + 1, r))
      }
      if (!opts.empty) this.write(v, l === r ? a[l] : combine(op, this.val.get(2 * v)!, this.val.get(2 * v + 1)!))
      return nid
    }
    this.T.setRoot(make(1, 0, a.length - 1))
  }

  range(v: number) {
    const l = this.lo.get(v)!
    const r = this.hi.get(v)!
    return l === r ? `${l}` : `${l}–${r}`
  }
  /** "Leaf 3" or "Node 0–3", for notes. */
  label(v: number) {
    return `${this.isLeaf(v) ? 'Leaf' : 'Node'} ${this.range(v)}`
  }
  isLeaf(v: number) {
    return this.lo.get(v) === this.hi.get(v)
  }
  /** Set node v's value (and keep the drawing in step). */
  write(v: number, x: number) {
    this.val.set(v, x)
    this.T.set(this.id.get(v)!, x)
    return this
  }
  /** Set or clear node v's lazy tag; it is written after the range. */
  setTag(v: number, x: number) {
    if (x) this.tag.set(v, x)
    else this.tag.delete(v)
    const tg = this.tag.get(v)
    this.T.note(this.id.get(v)!, tg ? `${this.range(v)} +${tg}` : this.range(v))
    return this
  }
  role(v: number, r: Parameters<TTree['role']>[1]) {
    this.T.role(this.id.get(v)!, r)
    return this
  }
  clear() {
    this.T.clear()
    return this
  }
  /** Light the edges from the root down to v. */
  path(v: number) {
    for (let u = v; u > 1; u >>= 1) this.T.edgeRole(this.id.get(u >> 1)!, this.id.get(u)!, 'active')
    return this
  }
  /** The node whose range is exactly [i, i]. */
  leaf(i: number) {
    let v = 1
    while (!this.isLeaf(v)) v = i <= ((this.lo.get(v)! + this.hi.get(v)!) >> 1) ? 2 * v : 2 * v + 1
    return v
  }
}

/** A small array whose values suit a sum, min or max animation. */
export const SEG_LIMIT = { max: 8, lo: -99, hi: 99 }
