import type { TGrid, TTree } from '../../../engine/tracer'
import type { Role } from '../../../engine/types'
import { byName } from '../graph-basics/kit'

/*
 * Helpers shared by the union-find and MST animations: a union-find drawn as
 * a forest (each group a tree, its root on top) with the parent row under
 * it (a one-row grid, so its columns are labelled by node, not from 0), rebuilt the same way after every change so a re-parenting animates as
 * motion and every run is the same.
 */

export class Forest {
  readonly labels: string[]
  parent: Record<string, string> = {}
  size: Record<string, number> = {}
  /** A number per node shown under it (sizes, parities, offsets), or nothing. */
  badge: Record<string, string> = {}
  private T: TTree
  private P: TGrid | null
  private id: Record<string, string> = {}
  constructor(T: TTree, labels: string[], P: TGrid | null = null) {
    this.T = T
    this.P = P
    this.labels = labels
    for (const x of labels) {
      this.parent[x] = x
      this.size[x] = 1
      this.id[x] = T.node(x)
    }
    this.rebuild()
  }
  root(x: string) {
    while (this.parent[x] !== x) x = this.parent[x]
    return x
  }
  /** The path from x up to its root, x first. */
  path(x: string) {
    const out = [x]
    while (this.parent[x] !== x) {
      x = this.parent[x]
      out.push(x)
    }
    return out
  }
  depth(x: string) {
    return this.path(x).length - 1
  }
  height() {
    return Math.max(0, ...this.labels.map((x) => this.depth(x)))
  }
  groups() {
    return this.labels.filter((x) => this.parent[x] === x).length
  }
  members(r: string) {
    return this.labels.filter((x) => this.root(x) === r)
  }
  /** Hangs x under p (x should be a root, or be re-pointed by compression). */
  link(x: string, p: string) {
    this.parent[x] = p
    this.rebuild()
  }
  /** Draws the forest again from the parent map: roots in label order, children in label order. */
  rebuild() {
    const T = this.T
    for (const x of this.labels) T.nodes.get(this.id[x])!.children = []
    T.roots = this.labels.filter((x) => this.parent[x] === x).map((x) => this.id[x])
    const kids = [...this.labels].sort(byName)
    for (const x of kids) if (this.parent[x] !== x) T.addChild(this.id[this.parent[x]], this.id[x])
    for (const x of this.labels) T.note(this.id[x], this.badge[x] ?? null)
    if (this.P) this.labels.forEach((x, i) => this.P!.set(0, i, this.parent[x]))
  }
  setBadge(x: string, text: string | null) {
    if (text == null) delete this.badge[x]
    else this.badge[x] = text
    this.T.note(this.id[x], text)
  }
  clear() {
    this.T.clear()
    this.P?.clear()
  }
  role(x: string, r: Role | null) {
    this.T.role(this.id[x], r)
    return this
  }
  /** Colours the link from x up to its parent. */
  up(x: string, r: Role | null) {
    if (this.parent[x] !== x) this.T.edgeRole(this.id[this.parent[x]], this.id[x], r)
    return this
  }
  /** Colours x's cell in the parent array. */
  cell(x: string, r: Role | null) {
    this.P?.role(0, this.labels.indexOf(x), r)
    return this
  }
}

/** The parent row drawn under a forest: one cell per node, labelled by the node. */
export const parentRow = (labels: string[]) => [[...labels]] as string[][]

/** Reads "1-2 3-4 2-4" (pairs to join) over nodes 1…n, in order. */
export function parsePairs(text: string, n: number, max = 12): [string, string][] {
  const out: [string, string][] = []
  for (const tok of String(text).trim().split(/[\s,;]+/).filter(Boolean)) {
    const m = /^(\d+)-(\d+)$/.exec(tok)
    if (!m) throw new Error(`Could not read "${tok}". Write pairs like 1-2.`)
    const a = Number(m[1])
    const b = Number(m[2])
    if (a < 1 || a > n || b < 1 || b > n) throw new Error(`${tok}: nodes go from 1 to ${n}.`)
    out.push([String(a), String(b)])
  }
  if (!out.length) throw new Error('Type at least one pair, like 1-2.')
  if (out.length > max) throw new Error(`Keep it to ${max} pairs so every step stays readable.`)
  return out
}

/** n as a whole number within [lo, hi], with a friendly message. */
export function needCount(v: unknown, lo: number, hi: number, what = 'n'): number {
  const n = Number(v)
  if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(`${what} must be a whole number from ${lo} to ${hi}.`)
  return n
}

/** "1, 2, …, n" as strings. */
export const upTo = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1))

/** Random pairs over 1…n. */
export function randomPairs(n: number, k: number): string {
  const out: string[] = []
  for (let i = 0; i < k; i++) {
    const a = 1 + Math.floor(Math.random() * n)
    let b = 1 + Math.floor(Math.random() * n)
    if (b === a) b = (a % n) + 1
    out.push(`${a}-${b}`)
  }
  return out.join(' ')
}
