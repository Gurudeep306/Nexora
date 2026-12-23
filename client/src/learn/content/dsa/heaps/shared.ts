import { rint } from '../../../algorithms/util'
import type { Role, Scalar } from '../../../engine/types'
import type { TArray, Tracer, TTree } from '../../../engine/tracer'

/*
 * Heaps: helpers shared by the chapter's animations.
 *
 * A heap is drawn twice, kept in step: as the complete binary tree it is, and
 * as the array that stores it (node k has children 2k + 1 and 2k + 2). Roles
 * are painted on the tree only, so a frame never counts the same node twice;
 * the array carries index pointers instead.
 */

export { traced } from '../binary-trees/shared'

/** Whole numbers from an array input. */
export function numsOf(raw: unknown, opts: { max?: number; min?: number; lo?: number; hi?: number; what?: string } = {}): number[] {
  const { max = 12, min = 1, lo = -99, hi = 999, what = 'values' } = opts
  const arr = (Array.isArray(raw) ? raw : String(raw ?? '').split(/[\s,]+/).filter(Boolean).map(Number)) as number[]
  if (arr.length < min) throw new Error(min === 1 ? `Type some ${what}, for example 9 5 7 2.` : `Type at least ${min} ${what}.`)
  for (const v of arr) {
    if (!Number.isInteger(v)) throw new Error(`"${v}" is not a whole number.`)
    if (v < lo || v > hi) throw new Error(`The ${what} must be between ${lo} and ${hi}.`)
  }
  if (arr.length > max) throw new Error(`At most ${max} ${what}, so the animation stays readable.`)
  return arr
}

export const ARR = (def: string, maxLen = 12, name = 'a', label = 'Values') => ({ name, label, type: 'array' as const, default: def, maxLen })
export const NUM = (name: string, label: string, def: number, min?: number, max?: number) => ({
  name,
  label,
  type: 'number' as const,
  default: String(def),
  ...(min !== undefined ? { min } : {}),
  ...(max !== undefined ? { max } : {}),
})

export const randomNums = (n: number, lo = 1, hi = 40) => Array.from({ length: n }, () => rint(lo, hi))
export const randomDistinct = (n: number, lo = 1, hi = 60) => {
  const s = new Set<number>()
  while (s.size < n) s.add(rint(lo, hi))
  return [...s]
}
export const text = (a: number[]) => a.join(' ')

/**
 * A heap on the stage. `kind` decides which end is on top: 'min' keeps the
 * smallest key at the root, 'max' the largest. Each entry has a numeric key
 * (what the heap orders by) and an optional label (what is drawn).
 */
export class HeapView {
  T: TTree
  A: TArray
  ids: string[] = []
  keys: number[] = []
  kind: 'min' | 'max'

  constructor(t: Tracer, opts: { id?: string; kind?: 'min' | 'max'; label?: string; arrayLabel?: string; noArray?: boolean } = {}) {
    const id = opts.id ?? 'heap'
    this.kind = opts.kind ?? 'min'
    this.T = t.tree(id, { binary: true, label: opts.label ?? `${this.kind}-heap as a tree` })
    this.A = opts.noArray ? (null as unknown as TArray) : t.array(`${id}-a`, [], { label: opts.arrayLabel ?? 'the same heap as an array' })
  }

  get size() {
    return this.ids.length
  }
  key(i: number) {
    return this.keys[i]
  }
  label(i: number) {
    return this.T.v(this.ids[i]) as Scalar
  }
  /** True when entry i belongs above entry j (smaller for a min-heap, larger for a max-heap). */
  above(i: number, j: number) {
    return this.kind === 'min' ? this.keys[i] < this.keys[j] : this.keys[i] > this.keys[j]
  }
  /** Append at the next free leaf (no sifting). Returns its index. */
  append(key: number, label: Scalar = key) {
    const k = this.ids.length
    const id = this.T.node(label, `[${k}]`)
    this.ids.push(id)
    this.keys.push(key)
    if (k === 0) this.T.setRoot(id)
    else this.T.setChild(this.ids[(k - 1) >> 1], (k - 1) % 2, id)
    this.A?.push(label)
    return k
  }
  /** Swap the entries at i and j (the nodes stay, their contents trade places). */
  swap(i: number, j: number) {
    const li = this.label(i)
    const lj = this.label(j)
    this.T.set(this.ids[i], lj).set(this.ids[j], li)
    ;[this.keys[i], this.keys[j]] = [this.keys[j], this.keys[i]]
    this.A?.swap(i, j)
  }
  /** Overwrite entry i. */
  put(i: number, key: number, label: Scalar = key) {
    this.T.set(this.ids[i], label)
    this.keys[i] = key
    this.A?.set(i, label)
  }
  /** Remove the last entry. */
  dropLast() {
    const id = this.ids.pop()!
    this.keys.pop()
    this.T.remove(id)
    this.A?.remove(this.ids.length)
  }
  /** Entries as [key, label] in array order. */
  entries() {
    return this.keys.map((k, i) => [k, this.label(i)] as const)
  }
  clear() {
    this.T.clear()
    this.A?.clear()
    return this
  }
  role(i: number | null | undefined, r: Role | null) {
    if (i != null && i >= 0 && i < this.ids.length) this.T.role(this.ids[i], r)
    return this
  }
  /** Light the edge from i's parent down to i. */
  edge(i: number, r: Role | null) {
    if (i > 0 && i < this.ids.length) this.T.edgeRole(this.ids[(i - 1) >> 1], this.ids[i], r)
    return this
  }
  ptr(name: string, i: number | null) {
    this.A?.ptr(name, i != null && i < this.ids.length ? i : null)
    this.T.ptr(name, i != null && i < this.ids.length ? this.ids[i] : undefined)
    return this
  }
  /** Sift entry i up without recording frames. */
  upQuiet(i: number) {
    while (i > 0 && this.above(i, (i - 1) >> 1)) {
      this.swap(i, (i - 1) >> 1)
      i = (i - 1) >> 1
    }
    return i
  }
  /** Sift entry i down without recording frames (within the first n entries). */
  downQuiet(i: number, n = this.size) {
    for (;;) {
      const l = 2 * i + 1
      const r = l + 1
      let b = i
      if (l < n && this.above(l, b)) b = l
      if (r < n && this.above(r, b)) b = r
      if (b === i) return i
      this.swap(i, b)
      i = b
    }
  }
  /** Push and sift up without frames. */
  pushQuiet(key: number, label: Scalar = key) {
    return this.upQuiet(this.append(key, label))
  }
  /** Pop the top without frames; returns [key, label]. */
  popQuiet(): [number, Scalar] {
    const top: [number, Scalar] = [this.keys[0], this.label(0)]
    const last = this.size - 1
    if (last > 0) this.swap(0, last)
    this.dropLast()
    if (this.size) this.downQuiet(0)
    return top
  }
}

/** Which child a sift-down step moves to (or -1 when the node is in place). */
export function betterChild(H: HeapView, i: number, n = H.size) {
  const l = 2 * i + 1
  const r = l + 1
  let b = i
  if (l < n && H.above(l, b)) b = l
  if (r < n && H.above(r, b)) b = r
  return b === i ? -1 : b
}
