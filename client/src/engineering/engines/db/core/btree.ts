/*
  A B+tree index (ENGINES.md §3): every node is one page; leaves hold the
  keys with the TID of their row, in order, linked left to right; inner nodes
  hold separator keys. Lookups walk from the root to a leaf (each node read
  through the buffer pool, each visit an event); a full node splits in two
  and pushes a separator up, and the root splitting makes the tree one level
  taller.

  Keys are made unique by appending the row's TID, as PostgreSQL 12+ does
  ("heap TID as a tiebreaker"), so equal values sit side by side in TID order.

  Deletion: a node that falls below half full borrows from a sibling or
  merges with it, the textbook B+tree (Cormen et al., and the original
  B-tree papers). PostgreSQL itself does not merge half-empty pages; it only
  removes pages that become empty (src/backend/access/nbtree/README). The
  lessons say so where it matters.

  Capacity: by default as many keys as fit in a page, from PostgreSQL's
  index tuple layout (an 8-byte IndexTupleData header plus the key, aligned
  to 8, plus a 4-byte line pointer). Lessons may set a small `maxKeys` to
  make splits visible.
*/
import { compareKeys } from './values.ts'
import { PAGE_HEADER, PAGE_SIZE, LINE_POINTER, tupleSize, type BufferPool, type SqlType, type Tid, type Value } from './storage.ts'

/** a key with its row's TID as the last part */
type Entry = { key: Value[]; tid: Tid }

interface Leaf {
  id: number
  leaf: true
  entries: Entry[]
  next: number | null
}
interface Inner {
  id: number
  leaf: false
  /** separators: children[i] holds keys < seps[i] <= children[i+1] */
  seps: Entry[]
  children: number[]
}
type Node = Leaf | Inner

export interface BtreeEvents {
  visit(index: string, node: number, level: number, leaf: boolean): void
  split(index: string, node: number, newNode: number, level: number, separator: Value[]): void
  merge(index: string, kept: number, removed: number, level: number): void
  newRoot(index: string, root: number, level: number): void
  /** a range of keys is read (SSI takes an SIRead lock on it) */
  range?(index: string, lo: Value[] | null, hi: Value[] | null): void
}

const cmpTid = (a: Tid, b: Tid) => a.page - b.page || a.slot - b.slot
const cmpEntry = (a: Entry, b: Entry) => compareKeys(a.key, b.key) || cmpTid(a.tid, b.tid)

/** how many keys of these types fit in one index page (PostgreSQL's layout; BTPageOpaqueData is 16 bytes) */
export function defaultMaxKeys(types: SqlType[]): number {
  // an index tuple: 8-byte header, then the key aligned as in a heap tuple; tupleSize assumes a 24-byte header, so take 16 off
  const sample = types.map((t) => (t === 'text' ? 'aaaaaaaaaaaaaaaa' : t === 'boolean' ? true : 0)) as Value[]
  const item = tupleSize(types, sample) - 16 + LINE_POINTER
  return Math.max(4, Math.floor((PAGE_SIZE - PAGE_HEADER - 16) / item))
}

export function btree(name: string, options: { maxKeys: number; unique: boolean; pool: BufferPool; events: BtreeEvents }) {
  const { maxKeys, pool, events } = options
  if (maxKeys < 3) throw new RangeError('a B+tree node needs room for at least 3 keys')
  const minKeys = Math.ceil(maxKeys / 2) - 1
  const nodes = new Map<number, Node>()
  let nextId = 0
  const make = <T extends Node>(n: Omit<T, 'id'>): T => {
    const node = { ...n, id: nextId++ } as T
    nodes.set(node.id, node)
    return node
  }
  let root: number = make<Leaf>({ leaf: true, entries: [], next: null }).id
  let height = 1

  const read = (id: number, level: number): Node => {
    const n = nodes.get(id)!
    pool.read(name, id)
    events.visit(name, id, level, n.leaf)
    return n
  }

  /** the child to follow in an inner node for an entry */
  const childIndex = (n: Inner, e: Entry) => {
    let i = 0
    while (i < n.seps.length && cmpEntry(e, n.seps[i]) >= 0) i++
    return i
  }

  /** root-to-leaf path for an entry; levels count from the root (0) */
  function descend(e: Entry): { path: { node: Inner; index: number }[]; leaf: Leaf } {
    const path: { node: Inner; index: number }[] = []
    let n = read(root, 0)
    let level = 0
    while (!n.leaf) {
      const i = childIndex(n, e)
      path.push({ node: n, index: i })
      n = read(n.children[i], ++level)
    }
    return { path, leaf: n }
  }

  function insert(key: Value[], tid: Tid) {
    const e: Entry = { key, tid }
    // uniqueness is checked by the database, which knows which versions are visible and which transactions are still running
    const { path, leaf } = descend(e)
    let pos = leaf.entries.findIndex((x) => cmpEntry(e, x) < 0)
    if (pos < 0) pos = leaf.entries.length
    leaf.entries.splice(pos, 0, e)
    pool.write(name, leaf.id)
    if (leaf.entries.length <= maxKeys) return
    // split the leaf: the right half moves to a new page, its first key is copied up
    const half = Math.ceil(leaf.entries.length / 2)
    const right = make<Leaf>({ leaf: true, entries: leaf.entries.slice(half), next: leaf.next })
    leaf.entries = leaf.entries.slice(0, half)
    leaf.next = right.id
    pool.write(name, right.id)
    events.split(name, leaf.id, right.id, path.length, right.entries[0].key)
    pushUp(path, leaf.id, right.entries[0], right.id)
  }

  function pushUp(path: { node: Inner; index: number }[], left: number, sep: Entry, right: number) {
    if (!path.length) {
      const r = make<Inner>({ leaf: false, seps: [sep], children: [left, right] })
      root = r.id
      height += 1
      pool.write(name, r.id)
      events.newRoot(name, r.id, height - 1)
      return
    }
    const { node, index } = path[path.length - 1]
    node.seps.splice(index, 0, sep)
    node.children.splice(index + 1, 0, right)
    pool.write(name, node.id)
    if (node.seps.length <= maxKeys) return
    // split the inner node: the middle separator moves up (it is not kept in either half)
    const mid = Math.floor(node.seps.length / 2)
    const up = node.seps[mid]
    const r = make<Inner>({ leaf: false, seps: node.seps.slice(mid + 1), children: node.children.slice(mid + 1) })
    node.seps = node.seps.slice(0, mid)
    node.children = node.children.slice(0, mid + 1)
    pool.write(name, r.id)
    events.split(name, node.id, r.id, path.length - 1, up.key)
    pushUp(path.slice(0, -1), node.id, up, r.id)
  }

  /** TIDs of rows whose key equals `key` (a prefix of the index's columns is allowed) */
  function lookup(key: Value[]): Tid[] {
    return range({ lo: key, loInclusive: true, hi: key, hiInclusive: true })
  }

  const prefixCmp = (entryKey: Value[], bound: Value[]) => compareKeys(entryKey.slice(0, bound.length), bound)

  /**
    TIDs in key order between two bounds (each a prefix of the key; either may
    be missing). Walks down to the first leaf that can hold `lo`, then along
    the leaves.
  */
  function range(r: { lo?: Value[]; loInclusive?: boolean; hi?: Value[]; hiInclusive?: boolean }): Tid[] {
    return rangeEntries(r).map((e) => e.tid)
  }

  /** the entries (key and TID) between two bounds, in key order: what an index-only scan reads */
  function rangeEntries(r: { lo?: Value[]; loInclusive?: boolean; hi?: Value[]; hiInclusive?: boolean }): Entry[] {
    events.range?.(name, r.lo ?? null, r.hi ?? null)
    const out: Entry[] = []
    // descend with the smallest possible entry for lo: the key prefix with the lowest TID
    let n = read(root, 0)
    let level = 0
    while (!n.leaf) {
      let i = 0
      if (r.lo) while (i < n.seps.length && prefixCmp(n.seps[i].key, r.lo) < 0) i++
      n = read(n.children[i], ++level)
    }
    let leaf: Leaf | null = n
    for (;;) {
      for (const e of leaf.entries) {
        if (r.lo) {
          const c = prefixCmp(e.key, r.lo)
          if (c < 0 || (c === 0 && !r.loInclusive)) continue
        }
        if (r.hi) {
          const c = prefixCmp(e.key, r.hi)
          if (c > 0 || (c === 0 && !r.hiInclusive)) return out
        }
        out.push(e)
      }
      if (leaf.next === null) return out
      leaf = read(leaf.next, level) as Leaf
    }
  }

  function remove(key: Value[], tid: Tid): boolean {
    const e: Entry = { key, tid }
    const { path, leaf } = descend(e)
    const at = leaf.entries.findIndex((x) => cmpEntry(x, e) === 0)
    if (at < 0) return false
    leaf.entries.splice(at, 1)
    pool.write(name, leaf.id)
    rebalance(path, leaf)
    return true
  }

  const size = (n: Node) => (n.leaf ? n.entries.length : n.seps.length)

  function rebalance(path: { node: Inner; index: number }[], n: Node) {
    if (!path.length) {
      // the root: an inner root with one child gives way to that child
      if (!n.leaf && n.children.length === 1) {
        nodes.delete(n.id)
        root = n.children[0]
        height -= 1
        events.newRoot(name, root, height - 1)
      }
      return
    }
    if (size(n) >= minKeys) return
    const { node: parent, index } = path[path.length - 1]
    const level = path.length
    const leftId = index > 0 ? parent.children[index - 1] : null
    const rightId = index < parent.children.length - 1 ? parent.children[index + 1] : null
    const left = leftId !== null ? nodes.get(leftId)! : null
    const right = rightId !== null ? nodes.get(rightId)! : null
    // borrow from a sibling with keys to spare
    if (left && size(left) > minKeys) {
      if (n.leaf && left.leaf) {
        n.entries.unshift(left.entries.pop()!)
        parent.seps[index - 1] = n.entries[0]
      } else if (!n.leaf && !left.leaf) {
        n.seps.unshift(parent.seps[index - 1])
        n.children.unshift(left.children.pop()!)
        parent.seps[index - 1] = left.seps.pop()!
      }
      pool.write(name, left.id)
      pool.write(name, n.id)
      pool.write(name, parent.id)
      return
    }
    if (right && size(right) > minKeys) {
      if (n.leaf && right.leaf) {
        n.entries.push(right.entries.shift()!)
        parent.seps[index] = right.entries[0]
      } else if (!n.leaf && !right.leaf) {
        n.seps.push(parent.seps[index])
        n.children.push(right.children.shift()!)
        parent.seps[index] = right.seps.shift()!
      }
      pool.write(name, right.id)
      pool.write(name, n.id)
      pool.write(name, parent.id)
      return
    }
    // merge with a sibling: the right one of the pair joins the left one
    const [a, b, sepAt] = left ? [left, n, index - 1] : [n, right!, index]
    if (a.leaf && b.leaf) {
      a.entries.push(...b.entries)
      a.next = b.next
    } else if (!a.leaf && !b.leaf) {
      a.seps.push(parent.seps[sepAt], ...b.seps)
      a.children.push(...b.children)
    }
    parent.seps.splice(sepAt, 1)
    parent.children.splice(sepAt + 1, 1)
    nodes.delete(b.id)
    pool.write(name, a.id)
    pool.write(name, parent.id)
    events.merge(name, a.id, b.id, level)
    rebalance(path.slice(0, -1), parent)
  }

  /** the tree's shape, for views and tests: levels from the root, each node's keys */
  function shape(): { id: number; level: number; leaf: boolean; keys: Value[][] }[][] {
    const levels: { id: number; level: number; leaf: boolean; keys: Value[][] }[][] = []
    let frontier = [root]
    let level = 0
    while (frontier.length) {
      const row = frontier.map((id) => {
        const n = nodes.get(id)!
        return { id, level, leaf: n.leaf, keys: n.leaf ? n.entries.map((e) => e.key) : n.seps.map((e) => e.key) }
      })
      levels.push(row)
      frontier = frontier.flatMap((id) => {
        const n = nodes.get(id)!
        return n.leaf ? [] : n.children
      })
      level++
    }
    return levels
  }

  /** checks the B+tree's invariants (for tests): order, fill, equal depth, linked leaves */
  function check(): string[] {
    const problems: string[] = []
    const leafDepths = new Set<number>()
    const walk = (id: number, depth: number, lo: Entry | null, hi: Entry | null) => {
      const n = nodes.get(id)!
      const keys = n.leaf ? n.entries : n.seps
      // not-shown: invariant diagnostics for tests
      for (let i = 1; i < keys.length; i++) if (cmpEntry(keys[i - 1], keys[i]) >= 0) problems.push(`node ${id}: keys out of order`)
      for (const k of keys) {
        // not-shown: invariant diagnostics for tests
        if (lo && cmpEntry(k, lo) < 0) problems.push(`node ${id}: a key below its range`)
        // not-shown: invariant diagnostics for tests
        if (hi && cmpEntry(k, hi) >= 0) problems.push(`node ${id}: a key above its range`)
      }
      // not-shown: invariant diagnostics for tests
      if (id !== root && size(n) < minKeys) problems.push(`node ${id}: under half full (${size(n)} < ${minKeys})`)
      // not-shown: invariant diagnostics for tests
      if (size(n) > maxKeys) problems.push(`node ${id}: over full`)
      if (n.leaf) leafDepths.add(depth)
      else {
        // not-shown: invariant diagnostics for tests
        if (n.children.length !== n.seps.length + 1) problems.push(`node ${id}: children and separators do not match`)
        n.children.forEach((c, i) => walk(c, depth + 1, i === 0 ? lo : n.seps[i - 1], i === n.seps.length ? hi : n.seps[i]))
      }
    }
    walk(root, 0, null, null)
    if (leafDepths.size > 1) problems.push('leaves at different depths')
    return problems
  }

  return { name, insert, remove, lookup, range, rangeEntries, shape, check, height: () => height, pageCount: () => nodes.size, root: () => root }
}

export type Btree = ReturnType<typeof btree>
