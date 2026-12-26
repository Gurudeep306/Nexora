/*
  B-trees and B+ trees: search, insert, delete, step by step, and how much fits in a node. No drawing here. Its twin in Python is
  content/gate-notes/_checks/dbms/_lib_btree.py; tests/database-storage.test.js compares the two on random keys.
*/

/** A key in a node. In a B+ tree the keys above the leaves are signposts: things of their own with the id "u<value>". */
export interface K { v: number; id: string }
export interface Node { id: string; keys: K[]; kids: string[]; next?: string }
export interface Tree { root: string; nodes: Record<string, Node> }

export interface Kind {
  /** b: every key once, on any level. b+: all keys in the leaves, signposts above. */
  type: 'b' | 'b+'
  /** The most children of an inner node. It holds one key less. */
  order: number
  /** The most keys of a leaf; in a B-tree, and when left out, order − 1. */
  leaf?: number
  /** Which half gets the odd key when a node splits; left when left out. */
  more?: 'left' | 'right'
  /** The signpost of a new leaf: its first key, or the last key of the leaf before it. */
  post?: 'first' | 'last'
  /** A full leaf first tries to hand its smallest key to its left sibling. */
  lend?: boolean
  /** What takes the place of a deleted inner key of a B-tree; next when left out. */
  heir?: 'next' | 'previous'
}

export type What = 'found leaf' | 'put' | 'full' | 'split leaf' | 'split inner' | 'new root' | 'lend' | 'replace' | 'taken' | 'low' | 'borrow' | 'merge' | 'shrink'
export interface Event {
  what: What
  tree: Tree
  /** The node it happens at; for a split the new node, for a merge the node that stays. */
  at: string
  /** The key that is inserted, deleted, or that went up or across. */
  key: number
  /** The sibling that lends or is merged; the other half of a split. */
  with?: string
  /** The parts of a split, for the words. */
  parts?: [number[], number[]]
  path?: string[]
}

export const leafMax = (k: Kind) => (k.type === 'b' ? k.order - 1 : (k.leaf ?? k.order - 1))
export const innerMax = (k: Kind) => k.order - 1
export const maxOf = (k: Kind, leaf: boolean) => (leaf ? leafMax(k) : innerMax(k))
/** The fewest keys of a node that is not the root: half of the pairs in a leaf of a B+ tree, half of the children everywhere else. */
export const minOf = (k: Kind, leaf: boolean) => (leaf && k.type === 'b+' ? Math.ceil(leafMax(k) / 2) : Math.ceil(k.order / 2) - 1)

export const empty = (): Tree => ({ root: 'n0', nodes: { n0: { id: 'n0', keys: [], kids: [] } } })
export const copy = (t: Tree): Tree => structuredClone(t)
export const isLeaf = (n: Node) => !n.kids.length
export const values = (n: Node) => n.keys.map((k) => k.v)
const fresh = (t: Tree) => `n${Math.max(...Object.keys(t.nodes).map((i) => Number(i.slice(1)))) + 1}`

/** Which child a search takes. Equal keys go right in a B+ tree, unless its signposts are the last keys of the leaves. */
export const turn = (k: Kind, n: Node, v: number) => n.keys.filter((x) => (k.post === 'last' ? x.v < v : x.v <= v)).length
/** The nodes from the root down. A B-tree may stop early. */
export function search(t: Tree, k: Kind, v: number): { path: string[]; found: boolean } {
  const path: string[] = []
  let n = t.nodes[t.root]
  for (;;) {
    path.push(n.id)
    const here = n.keys.some((x) => x.v === v)
    if (isLeaf(n) || (k.type === 'b' && here)) return { path, found: here }
    n = t.nodes[n.kids[turn(k, n, v)]]
  }
}
/** All leaves that a range query reads, after the way down to the first one. */
export function range(t: Tree, k: Kind, lo: number, hi: number) {
  const { path } = search(t, k, lo)
  const leaves = [path.at(-1)!]
  for (let n = t.nodes[leaves[0]]; n.next && !n.keys.some((x) => x.v > hi); n = t.nodes[n.next]) leaves.push(n.next)
  const found = leaves.flatMap((l) => values(t.nodes[l])).filter((v) => v >= lo && v <= hi)
  return { path, leaves, found, reads: path.length + leaves.length - 1 }
}
export const parentOf = (t: Tree, id: string) => Object.values(t.nodes).find((n) => n.kids.includes(id))
export function height(t: Tree): number {
  let h = 1
  for (let n = t.nodes[t.root]; !isLeaf(n); n = t.nodes[n.kids[0]]) h++
  return h
}
/** The nodes level by level, each as its keys. */
export function levels(t: Tree): number[][][] {
  const out: number[][][] = []
  for (let row = [t.root]; row.length; row = row.flatMap((i) => t.nodes[i].kids)) out.push(row.map((i) => values(t.nodes[i])))
  return out
}

export function insert(start: Tree, k: Kind, v: number): Event[] {
  const t = copy(start)
  const out: Event[] = []
  const say = (e: Omit<Event, 'tree'>) => out.push({ ...e, tree: copy(t) })
  const { path, found } = search(t, k, v)
  if (found) throw new Error(`${v} is in the tree already.`)
  let n = t.nodes[path.at(-1)!]
  say({ what: 'found leaf', at: n.id, key: v, path })
  n.keys.splice(n.keys.filter((x) => x.v < v).length, 0, { v, id: String(v) })
  if (n.keys.length <= leafMax(k)) {
    say({ what: 'put', at: n.id, key: v })
    return out
  }
  say({ what: 'full', at: n.id, key: v })
  if (k.lend) {
    const p = parentOf(t, n.id)
    const i = p?.kids.indexOf(n.id) ?? 0
    const left = p && i > 0 ? t.nodes[p.kids[i - 1]] : undefined
    if (p && left && left.keys.length < leafMax(k)) {
      const moved = n.keys.shift()!
      left.keys.push(moved)
      p.keys[i - 1] = { v: n.keys[0].v, id: `u${n.keys[0].v}` }
      say({ what: 'lend', at: n.id, key: moved.v, with: left.id })
      return out
    }
  }
  while (n.keys.length > maxOf(k, isLeaf(n))) {
    const leaf = isLeaf(n)
    const stays = leaf && k.type === 'b+'
    // What is left after one key went up is shared; in a B+ leaf no key goes away.
    const rest = stays ? n.keys.length : n.keys.length - 1
    const l = k.more === 'right' ? Math.floor(rest / 2) : Math.ceil(rest / 2)
    const other: Node = { id: fresh(t), keys: n.keys.splice(stays ? l : l + 1), kids: n.kids.splice(leaf ? 0 : l + 1) }
    const up = stays ? (k.post === 'last' ? n.keys.at(-1)! : other.keys[0]) : n.keys.pop()!
    const parts: [number[], number[]] = [values(n), values(other)]
    if (stays) {
      other.next = n.next
      n.next = other.id
    }
    t.nodes[other.id] = other
    const post: K = stays ? { v: up.v, id: `u${up.v}` } : up
    const p = parentOf(t, n.id)
    if (p) {
      const i = p.kids.indexOf(n.id)
      p.keys.splice(i, 0, post)
      p.kids.splice(i + 1, 0, other.id)
      say({ what: leaf ? 'split leaf' : 'split inner', at: n.id, key: up.v, with: other.id, parts })
      n = p
    } else {
      const root: Node = { id: fresh(t), keys: [post], kids: [n.id, other.id] }
      t.nodes[root.id] = root
      t.root = root.id
      say({ what: 'new root', at: root.id, key: up.v, with: leaf ? 'leaf' : 'inner', parts })
      n = root
    }
  }
  return out
}

export function remove(start: Tree, k: Kind, v: number): Event[] {
  const t = copy(start)
  const out: Event[] = []
  const say = (e: Omit<Event, 'tree'>) => out.push({ ...e, tree: copy(t) })
  const { path, found } = search(t, k, v)
  if (!found) throw new Error(`${v} is not in the tree.`)
  let n = t.nodes[path.at(-1)!]
  say({ what: 'found leaf', at: n.id, key: v, path })
  if (!isLeaf(n)) {
    // An inner key of a B-tree: its neighbour in sorted order, which stands in a leaf, takes its place.
    const i = n.keys.findIndex((x) => x.v === v)
    const before = k.heir === 'previous'
    let leaf = t.nodes[n.kids[before ? i : i + 1]]
    while (!isLeaf(leaf)) leaf = t.nodes[leaf.kids[before ? leaf.kids.length - 1 : 0]]
    const heir = before ? leaf.keys.pop()! : leaf.keys.shift()!
    n.keys[i] = heir
    say({ what: 'replace', at: n.id, key: heir.v, with: leaf.id })
    n = leaf
  } else {
    n.keys = n.keys.filter((x) => x.v !== v)
    say({ what: 'taken', at: n.id, key: v })
  }
  while (n.id !== t.root && n.keys.length < minOf(k, isLeaf(n))) {
    say({ what: 'low', at: n.id, key: v })
    const leaf = isLeaf(n)
    const plus = leaf && k.type === 'b+'
    const p = parentOf(t, n.id)!
    const i = p.kids.indexOf(n.id)
    const [left, right] = [t.nodes[p.kids[i - 1]], t.nodes[p.kids[i + 1]]]
    const can = (s?: Node) => s && s.keys.length > minOf(k, leaf)
    if (can(left) || can(right)) {
      const fromLeft = can(left)
      const s = fromLeft ? left : right
      const at = fromLeft ? i - 1 : i
      const moved = fromLeft ? s.keys.pop()! : s.keys.shift()!
      if (plus) {
        if (fromLeft) n.keys.unshift(moved)
        else n.keys.push(moved)
        const [a, b] = fromLeft ? [s, n] : [n, s]
        const sign = k.post === 'last' ? a.keys.at(-1)!.v : b.keys[0].v
        p.keys[at] = { v: sign, id: `u${sign}` }
      } else {
        // Round through the parent: its key comes down, the lent key goes up.
        const down = p.keys[at]
        p.keys[at] = moved
        if (fromLeft) {
          n.keys.unshift(down)
          if (s.kids.length) n.kids.unshift(s.kids.pop()!)
        } else {
          n.keys.push(down)
          if (s.kids.length) n.kids.push(s.kids.shift()!)
        }
      }
      say({ what: 'borrow', at: n.id, key: moved.v, with: s.id })
      return out
    }
    const [a, b] = left ? [left, n] : [n, right]
    const at = p.kids.indexOf(a.id)
    const [down] = p.keys.splice(at, 1)
    p.kids.splice(at + 1, 1)
    a.keys.push(...(plus ? [] : [down]), ...b.keys)
    a.kids.push(...b.kids)
    if (plus) a.next = b.next
    delete t.nodes[b.id]
    say({ what: 'merge', at: a.id, key: down.v, with: b.id })
    n = p
    if (n.id === t.root && !n.keys.length) {
      t.root = a.id
      delete t.nodes[n.id]
      say({ what: 'shrink', at: a.id, key: down.v })
      break
    }
  }
  return out
}

/** A tree after a list of inserts, and how often a node split on the way. */
export function build(keys: number[], k: Kind) {
  let tree = empty()
  const splits = { leaf: 0, inner: 0 }
  for (const v of keys) {
    const es = insert(tree, k, v)
    for (const e of es) {
      if (e.what === 'split leaf' || (e.what === 'new root' && e.with === 'leaf')) splits.leaf++
      if (e.what === 'split inner' || (e.what === 'new root' && e.with === 'inner')) splits.inner++
    }
    tree = es.at(-1)!.tree
  }
  return { tree, splits }
}
/** A tree written by hand: [keys, child, child, …], leaves as [keys]. Its ids are given level by level, leaves are linked. */
export type Drawn = [number[], ...Drawn[]]
export function drawn(d: Drawn, k: Kind): Tree {
  const nodes: Record<string, Node> = {}
  let count = 0
  const queue: [Drawn, string][] = [[d, `n${count++}`]]
  let last: Node | undefined
  while (queue.length) {
    const [[keys, ...kids], id] = queue.shift()!
    const n: Node = { id, keys: keys.map((v) => ({ v, id: k.type === 'b+' && kids.length ? `u${v}` : String(v) })), kids: kids.map((c) => { const i = `n${count++}`; queue.push([c, i]); return i }) }
    nodes[id] = n
    if (k.type === 'b+' && !kids.length) {
      if (last) last.next = id
      last = n
    }
  }
  return { root: 'n0', nodes }
}
/** What breaks the rules of the tree; [] when it is sound. */
export function flaws(t: Tree, k: Kind): string[] {
  const out: string[] = []
  const depth = new Set<number>()
  const go = (id: string, lo: number, hi: number, d: number) => {
    const n = t.nodes[id]
    const vs = values(n)
    const leaf = isLeaf(n)
    if (vs.some((v, i) => i && vs[i - 1] >= v)) out.push(`${id}: not sorted`)
    const low = (v: number) => (k.type === 'b' || k.post === 'last' ? v > lo : v >= lo)
    const high = (v: number) => (k.post === 'last' ? v <= hi : v < hi)
    if (!vs.every((v) => low(v) && high(v))) out.push(`${id}: a key outside its range`)
    if (vs.length > maxOf(k, leaf)) out.push(`${id}: too full`)
    if (id !== t.root && vs.length < minOf(k, leaf)) out.push(`${id}: too empty`)
    if (leaf) depth.add(d)
    else {
      if (n.kids.length !== vs.length + 1) out.push(`${id}: ${n.kids.length} children for ${vs.length} keys`)
      n.kids.forEach((c, i) => go(c, i ? vs[i - 1] : lo, vs[i] ?? hi, d + 1))
    }
  }
  go(t.root, -Infinity, Infinity, 1)
  if (depth.size > 1) out.push('leaves on different levels')
  return out
}

/* ------------------------------------------------------------ what fits */

export interface Sizes { block: number; key: number; /** A block pointer. */ ptr: number; /** A record pointer. */ rec: number }
/** The most children p of an inner node: p pointers and p − 1 keys. */
export const innerOrder = (s: Sizes) => Math.floor((s.block + s.key) / (s.key + s.ptr))
/** The most (key, record pointer) pairs of a leaf, beside one pointer to the next leaf. */
export const leafOrder = (s: Sizes) => Math.floor((s.block - s.ptr) / (s.key + s.rec))
/** The most children p of a B-tree node: each of its p − 1 keys has a record pointer too. */
export const btreeOrder = (s: Sizes) => Math.floor((s.block + s.key + s.rec) / (s.key + s.rec + s.ptr))

/** Nodes on each level, the leaves first, when every node is as full as given. */
export function levelsFor(records: number, leaf: number, fan: number): number[] {
  const out = [Math.ceil(records / leaf)]
  while (out.at(-1)! > 1) out.push(Math.ceil(out.at(-1)! / fan))
  return out
}
/** Nodes and keys on each level of the thinnest and the fattest B-tree of this order, the root first. */
export function bounds(order: number, high: number) {
  const least = Math.ceil(order / 2)
  return Array.from({ length: high }, (_, i) => {
    const thin = i ? 2 * least ** (i - 1) : 1
    const fat = order ** i
    return { level: i + 1, thin, thinKeys: i ? thin * (least - 1) : 1, fat, fatKeys: fat * (order - 1) }
  })
}
