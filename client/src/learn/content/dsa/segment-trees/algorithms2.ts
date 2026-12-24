import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { ARR, combine, NUM, numsOf, opName, randomNums, SegView, text, traced, type Op } from './shared'

/* Range queries — animations, part 2: the segment tree, lazy propagation, walking down and merging nodes. */

const idx = (n: number, what: string, v: unknown) => {
  const k = Number(v)
  if (!Number.isInteger(k) || k < 0 || k >= n) throw new Error(`${what} must be an index from 0 to ${n - 1}.`)
  return k
}
const OP = { name: 'op', label: 'Combine (sum, min, max)', type: 'string' as const, default: 'sum', hint: 'sum, min or max' }
const opOf = (v: unknown): Op => {
  const s = String(v ?? 'sum').trim().toLowerCase()
  if (s === 'sum' || s === 'min' || s === 'max') return s
  throw new Error('Combine with sum, min or max.')
}

/* ───────────── 9. Build ───────────── */

export const segBuild: Algorithm = {
  id: 'seg-build',
  title: 'Build a segment tree from the bottom up',
  blurb: 'The root covers the whole array; each node splits its range in half between two children; a leaf covers one index. Building is a post-order walk: a node is filled only after both children, by combining their two values.',
  legend: { write: 'filled now', compare: 'its two children' },
  inputs: [ARR('5 3 7 9 6 4 1 2', 8), OP],
  random: () => ({ a: text(randomNums(rint(5, 8), 1, 9)), op: ['sum', 'min', 'max'][rint(0, 2)] }),
  code: {
    pseudo: `
function build(v, l, r)          // node v covers a[l … r]
  if l = r: t[v] ← a[l]; return                            // @leaf
  m ← ⌊(l + r) / 2⌋
  build(2v, l, m); build(2v + 1, m + 1, r)
  t[v] ← combine(t[2v], t[2v + 1])                         // @merge
// build(1, 0, n − 1): 2n − 1 nodes, O(n)                  // @done`,
    cpp: `
void build(int v, int l, int r) {          // node v covers a[l .. r]
    if (l == r) { t[v] = a[l]; return; }                 // @leaf
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    t[v] = t[2 * v] + t[2 * v + 1];                      // @merge
}   // build(1, 0, n - 1); size t as 4n                  // @done`,
    java: `
void build(int v, int l, int r) {          // node v covers a[l .. r]
    if (l == r) { t[v] = a[l]; return; }                 // @leaf
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    t[v] = t[2 * v] + t[2 * v + 1];                      // @merge
}   // build(1, 0, n - 1); size t as 4n                  // @done`,
    python: `
def build(v, l, r):                        # node v covers a[l .. r]
    if l == r:
        t[v] = a[l]; return                              # @leaf
    m = (l + r) // 2
    build(2 * v, l, m); build(2 * v + 1, m + 1, r)
    t[v] = t[2 * v] + t[2 * v + 1]                       # @merge
# build(1, 0, n - 1); size t as 4n                       # @done`,
    js: `
function build(v, l, r) {                  // node v covers a[l .. r]
    if (l === r) { t[v] = a[l]; return; }                // @leaf
    const m = (l + r) >> 1;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    t[v] = t[2 * v] + t[2 * v + 1];                      // @merge
}   // build(1, 0, n - 1); size t as 4n                  // @done`,
    c: `
void build(int v, int l, int r) {          /* node v covers a[l .. r] */
    if (l == r) { t[v] = a[l]; return; }                 // @leaf
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    t[v] = t[2 * v] + t[2 * v + 1];                      // @merge
}   /* build(1, 0, n - 1); size t as 4n */               // @done`,
  },
  run: ({ a, op }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const o = opOf(op)
      const S = new SegView(t, v, o, { empty: true })
      const go = (u: number) => {
        if (S.isLeaf(u)) {
          S.write(u, v[S.lo.get(u)!])
          S.clear().role(u, 'write')
          t.step('leaf', `Leaf ${S.range(u)}: it holds a[${S.lo.get(u)}] = ${v[S.lo.get(u)!]}.`, { node: u })
          return
        }
        go(2 * u)
        go(2 * u + 1)
        const x = S.val.get(2 * u)!
        const y = S.val.get(2 * u + 1)!
        S.write(u, combine(o, x, y))
        S.clear().role(2 * u, 'compare').role(2 * u + 1, 'compare').role(u, 'write')
        t.step('merge', `Node ${u} covers ${S.range(u)}: ${o === 'sum' ? `${x} + ${y}` : `${o}(${x}, ${y})`} = ${S.val.get(u)}.`, { node: u })
      }
      go(1)
      S.clear()
      t.step('done', `${2 * v.length - 1} nodes for ${v.length} values; the root holds the ${opName(o)} of everything. Each node was filled once: O(n).`)
    }),
}

/* ───────────── 10. Range query ───────────── */

export const segQuery: Algorithm = {
  id: 'seg-query',
  title: 'Range query: inside, outside or split',
  blurb: 'Start at the root. A node entirely outside the query contributes nothing; a node entirely inside contributes its stored value at once; a node that overlaps partly asks both children. Only O(log n) nodes are visited.',
  legend: { found: 'fully inside: used', dim: 'outside: skipped', active: 'partly inside: split' },
  inputs: [ARR('5 3 7 9 6 4 1 2', 8), NUM('l', 'From l', 1, 0, 7), NUM('r', 'to r', 6, 0, 7), OP],
  random: () => {
    const n = rint(6, 8)
    const l = rint(0, n - 3)
    return { a: text(randomNums(n, 1, 9)), l: String(l), r: String(rint(l + 1, n - 1)), op: ['sum', 'min', 'max'][rint(0, 2)] }
  },
  code: {
    pseudo: `
function query(v, l, r, ql, qr)
  if qr < l or r < ql: return identity              // @none
  if ql ≤ l and r ≤ qr: return t[v]                 // @full
  m ← ⌊(l + r) / 2⌋                                 // @split
  return combine(query(2v, l, m, ql, qr), query(2v + 1, m + 1, r, ql, qr))
// query(1, 0, n − 1, ql, qr)                       // @answer`,
    cpp: `
long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;                     // @none
    if (ql <= l && r <= qr) return t[v];                // @full
    int m = (l + r) / 2;                                // @split
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}   // query(1, 0, n - 1, ql, qr)                       // @answer`,
    java: `
long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;                     // @none
    if (ql <= l && r <= qr) return t[v];                // @full
    int m = (l + r) / 2;                                // @split
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}   // query(1, 0, n - 1, ql, qr)                       // @answer`,
    python: `
def query(v, l, r, ql, qr):
    if qr < l or r < ql: return 0                       # @none
    if ql <= l and r <= qr: return t[v]                 # @full
    m = (l + r) // 2                                    # @split
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr)
# query(1, 0, n - 1, ql, qr)                            # @answer`,
    js: `
function query(v, l, r, ql, qr) {
    if (qr < l || r < ql) return 0;                     // @none
    if (ql <= l && r <= qr) return t[v];                // @full
    const m = (l + r) >> 1;                             // @split
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}   // query(1, 0, n - 1, ql, qr)                       // @answer`,
    c: `
long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;                     // @none
    if (ql <= l && r <= qr) return t[v];                // @full
    int m = (l + r) / 2;                                // @split
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}   /* query(1, 0, n - 1, ql, qr) */                    // @answer`,
  },
  run: ({ a, l, r, op }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const o = opOf(op)
      const L = idx(v.length, 'l', l)
      const R = idx(v.length, 'r', r)
      if (L > R) throw new Error('l must not be larger than r.')
      const S = new SegView(t, v, o)
      const A = t.array('a', v, { label: 'a' })
      A.range([{ from: L, to: R, role: 'window', label: `${L}…${R}` }])
      const used: number[] = []
      const skipped: number[] = []
      const paint = (cur: number) => {
        S.clear()
        for (const u of used) S.role(u, 'found')
        for (const u of skipped) S.role(u, 'dim')
        S.role(cur, used.includes(cur) ? 'found' : skipped.includes(cur) ? 'dim' : 'active')
      }
      const parts: number[] = []
      const go = (u: number) => {
        const lo = S.lo.get(u)!
        const hi = S.hi.get(u)!
        if (R < lo || hi < L) {
          skipped.push(u)
          paint(u)
          t.step('none', `${S.label(u)} lies outside ${L}…${R}: it adds nothing, and nothing below it is visited.`, { node: u })
          return
        }
        if (L <= lo && hi <= R) {
          used.push(u)
          parts.push(S.val.get(u)!)
          paint(u)
          t.step('full', `${S.label(u)} lies inside ${L}…${R}: use its value ${S.val.get(u)} as it is, without going down.`, { node: u, parts: parts.join(', ') })
          return
        }
        paint(u)
        t.step('split', `${S.label(u)} overlaps ${L}…${R} only partly: ask both children.`, { node: u })
        go(2 * u)
        go(2 * u + 1)
      }
      go(1)
      const ans = parts.reduce((x, y) => combine(o, x, y))
      S.clear()
      for (const u of used) S.role(u, 'found')
      t.step('answer', `The ${opName(o)} of a[${L} … ${R}] is ${o === 'sum' ? parts.join(' + ') : `${o}(${parts.join(', ')})`} = ${ans}, from ${parts.length} stored node${parts.length === 1 ? '' : 's'}. At most two nodes per level are ever split, so the cost is O(log n).`, { answer: ans })
    }),
}

/* ───────────── 11. Point update ───────────── */

export const segUpdate: Algorithm = {
  id: 'seg-update',
  title: 'Point update: fix one leaf, then its ancestors',
  blurb: 'Changing a[i] changes exactly the nodes whose range contains i: the leaf for i and every node on the path above it. Set the leaf, then recompute each parent from its two children on the way up: log n nodes.',
  legend: { write: 'recomputed', compare: 'children used' },
  inputs: [ARR('5 3 7 9 6 4 1 2', 8), NUM('i', 'Index', 2, 0, 7), NUM('x', 'New value', 10, -99, 99), OP],
  random: () => {
    const n = rint(6, 8)
    return { a: text(randomNums(n, 1, 9)), i: String(rint(0, n - 1)), x: String(rint(1, 15)), op: ['sum', 'min', 'max'][rint(0, 2)] }
  },
  code: {
    pseudo: `
function update(v, l, r, i, x)
  if l = r: t[v] ← x; return                               // @leaf
  m ← ⌊(l + r) / 2⌋
  if i ≤ m: update(2v, l, m, i, x) else update(2v + 1, m + 1, r, i, x)
  t[v] ← combine(t[2v], t[2v + 1])                         // @up
// one root-to-leaf path: O(log n)                         // @done`,
    cpp: `
void update(int v, int l, int r, int i, long long x) {
    if (l == r) { t[v] = x; return; }                     // @leaf
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = t[2 * v] + t[2 * v + 1];                       // @up
}   // one root-to-leaf path: O(log n)                    // @done`,
    java: `
void update(int v, int l, int r, int i, long x) {
    if (l == r) { t[v] = x; return; }                     // @leaf
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = t[2 * v] + t[2 * v + 1];                       // @up
}   // one root-to-leaf path: O(log n)                    // @done`,
    python: `
def update(v, l, r, i, x):
    if l == r:
        t[v] = x; return                                  # @leaf
    m = (l + r) // 2
    if i <= m: update(2 * v, l, m, i, x)
    else: update(2 * v + 1, m + 1, r, i, x)
    t[v] = t[2 * v] + t[2 * v + 1]                        # @up
# one root-to-leaf path: O(log n)                         # @done`,
    js: `
function update(v, l, r, i, x) {
    if (l === r) { t[v] = x; return; }                    // @leaf
    const m = (l + r) >> 1;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = t[2 * v] + t[2 * v + 1];                       // @up
}   // one root-to-leaf path: O(log n)                    // @done`,
    c: `
void update(int v, int l, int r, int i, long long x) {
    if (l == r) { t[v] = x; return; }                     // @leaf
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = t[2 * v] + t[2 * v + 1];                       // @up
}   /* one root-to-leaf path: O(log n) */                 // @done`,
  },
  run: ({ a, i, x, op }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const o = opOf(op)
      const I = idx(v.length, 'The index', i)
      const X = Number(x)
      if (!Number.isInteger(X) || Math.abs(X) > 99) throw new Error('The new value must be a whole number from −99 to 99.')
      const S = new SegView(t, v, o)
      let u = S.leaf(I)
      S.write(u, X)
      S.clear().path(u).role(u, 'write')
      t.step('leaf', `a[${I}] becomes ${X}: the leaf ${S.range(u)} changes. The only other nodes that cover index ${I} are its ancestors.`, { i: I })
      let steps = 1
      while (u > 1) {
        u >>= 1
        steps++
        const p = S.val.get(2 * u)!
        const q = S.val.get(2 * u + 1)!
        S.write(u, combine(o, p, q))
        S.clear().path(u).role(2 * u, 'compare').role(2 * u + 1, 'compare').role(u, 'write')
        t.step('up', `${S.label(u)}: ${o === 'sum' ? `${p} + ${q}` : `${o}(${p}, ${q})`} = ${S.val.get(u)}.`, { node: u })
      }
      S.clear()
      t.step('done', `${steps} nodes recomputed, one per level. The other ${2 * v.length - 1 - steps} nodes do not cover index ${I} and are untouched.`, { changed: steps })
    }),
}

/* ───────────── 12–13. Lazy propagation ───────────── */

/** A sum tree with lazy "add to a range" tags. */
class LazySum {
  S: SegView
  constructor(S: SegView) {
    this.S = S
  }
  len(v: number) {
    return this.S.hi.get(v)! - this.S.lo.get(v)! + 1
  }
  apply(v: number, d: number) {
    this.S.write(v, this.S.val.get(v)! + d * this.len(v))
    if (!this.S.isLeaf(v)) this.S.setTag(v, (this.S.tag.get(v) ?? 0) + d)
  }
  push(v: number) {
    const d = this.S.tag.get(v)
    if (!d) return 0
    this.apply(2 * v, d)
    this.apply(2 * v + 1, d)
    this.S.setTag(v, 0)
    return d
  }
}

const LAZY_CODE = {
  pseudo: `
function add(v, l, r, ql, qr, d)
  if qr < l or r < ql: return
  if ql ≤ l and r ≤ qr
    t[v] ← t[v] + d·(r − l + 1); tag[v] ← tag[v] + d; return   // @tag
  push(v)            // hand v's tag to its children first          // @push
  add(both children)
  t[v] ← t[2v] + t[2v + 1]                                         // @pull
function push(v)
  for c in 2v, 2v + 1: t[c] += tag[v]·len(c); tag[c] += tag[v]
  tag[v] ← 0
// query is the same walk: push before going down                  // @query
// every node visited is O(log n) of them                         // @done`,
  cpp: `
void apply(int v, int len, long long d) { t[v] += d * len; tag[v] += d; }
void push(int v, int l, int m, int r) {
    if (tag[v]) { apply(2 * v, m - l + 1, tag[v]); apply(2 * v + 1, r - m, tag[v]); tag[v] = 0; }
}
void add(int v, int l, int r, int ql, int qr, long long d) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1, d); return; }   // @tag
    int m = (l + r) / 2;
    push(v, l, m, r);                                               // @push
    add(2 * v, l, m, ql, qr, d); add(2 * v + 1, m + 1, r, ql, qr, d);
    t[v] = t[2 * v] + t[2 * v + 1];                                 // @pull
}
// query: the same walk, calling push before going down            // @query
// O(log n) nodes per operation                                    // @done`,
  java: `
void apply(int v, int len, long d) { t[v] += d * len; tag[v] += d; }
void push(int v, int l, int m, int r) {
    if (tag[v] != 0) { apply(2 * v, m - l + 1, tag[v]); apply(2 * v + 1, r - m, tag[v]); tag[v] = 0; }
}
void add(int v, int l, int r, int ql, int qr, long d) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1, d); return; }   // @tag
    int m = (l + r) / 2;
    push(v, l, m, r);                                               // @push
    add(2 * v, l, m, ql, qr, d); add(2 * v + 1, m + 1, r, ql, qr, d);
    t[v] = t[2 * v] + t[2 * v + 1];                                 // @pull
}
// query: the same walk, calling push before going down            // @query
// O(log n) nodes per operation                                    // @done`,
  python: `
def apply(v, length, d):
    t[v] += d * length; tag[v] += d
def push(v, l, m, r):
    if tag[v]:
        apply(2 * v, m - l + 1, tag[v]); apply(2 * v + 1, r - m, tag[v]); tag[v] = 0
def add(v, l, r, ql, qr, d):
    if qr < l or r < ql: return
    if ql <= l and r <= qr:
        apply(v, r - l + 1, d); return                              # @tag
    m = (l + r) // 2
    push(v, l, m, r)                                                # @push
    add(2 * v, l, m, ql, qr, d); add(2 * v + 1, m + 1, r, ql, qr, d)
    t[v] = t[2 * v] + t[2 * v + 1]                                  # @pull
# query: the same walk, calling push before going down             # @query
# O(log n) nodes per operation                                     # @done`,
  js: `
const apply = (v, len, d) => { t[v] += d * len; tag[v] += d; };
const push = (v, l, m, r) => {
    if (tag[v]) { apply(2 * v, m - l + 1, tag[v]); apply(2 * v + 1, r - m, tag[v]); tag[v] = 0; }
};
function add(v, l, r, ql, qr, d) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1, d); return; }   // @tag
    const m = (l + r) >> 1;
    push(v, l, m, r);                                               // @push
    add(2 * v, l, m, ql, qr, d); add(2 * v + 1, m + 1, r, ql, qr, d);
    t[v] = t[2 * v] + t[2 * v + 1];                                 // @pull
}
// query: the same walk, calling push before going down            // @query
// O(log n) nodes per operation                                    // @done`,
  c: `
void apply(int v, int len, long long d) { t[v] += d * len; tag[v] += d; }
void push(int v, int l, int m, int r) {
    if (tag[v]) { apply(2 * v, m - l + 1, tag[v]); apply(2 * v + 1, r - m, tag[v]); tag[v] = 0; }
}
void add(int v, int l, int r, int ql, int qr, long long d) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1, d); return; }   // @tag
    int m = (l + r) / 2;
    push(v, l, m, r);                                               // @push
    add(2 * v, l, m, ql, qr, d); add(2 * v + 1, m + 1, r, ql, qr, d);
    t[v] = t[2 * v] + t[2 * v + 1];                                 // @pull
}
/* query: the same walk, calling push before going down */         // @query
/* O(log n) nodes per operation */                                 // @done`,
}

export const segLazyAdd: Algorithm = {
  id: 'seg-lazy-add',
  title: 'Range add with lazy tags',
  blurb: 'Adding d to a whole range would touch every leaf in it. Instead, stop at the nodes that lie fully inside: add d × (their length) to their sum and write "+d" on them as a tag, a promise that their children still owe d. Only O(log n) nodes change.',
  legend: { write: 'tagged: sum updated, children owe it', active: 'partly inside', compare: 'recomputed on the way back' },
  inputs: [ARR('5 3 7 9 6 4 1 2', 8), NUM('l', 'Add from l', 1, 0, 7), NUM('r', 'to r', 6, 0, 7), NUM('d', 'Add d', 2, -9, 9)],
  random: () => {
    const n = 8
    const l = rint(0, n - 3)
    return { a: text(randomNums(n, 1, 9)), l: String(l), r: String(rint(l + 1, n - 1)), d: String(rint(1, 5)) }
  },
  code: LAZY_CODE,
  run: ({ a, l, r, d }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const L = idx(v.length, 'l', l)
      const R = idx(v.length, 'r', r)
      const D = Number(d)
      if (L > R) throw new Error('l must not be larger than r.')
      if (!Number.isInteger(D) || D === 0 || Math.abs(D) > 9) throw new Error('d must be a whole number from −9 to 9, not 0.')
      const S = new SegView(t, v, 'sum', { label: 'segment tree (sums, with lazy tags)' })
      const Z = new LazySum(S)
      const A = t.array('a', v, { label: 'a' })
      A.range([{ from: L, to: R, role: 'window', label: `+${D}` }])
      const tagged: number[] = []
      const go = (u: number) => {
        const lo = S.lo.get(u)!
        const hi = S.hi.get(u)!
        if (R < lo || hi < L) return
        if (L <= lo && hi <= R) {
          const before = S.val.get(u)!
          Z.apply(u, D)
          tagged.push(u)
          S.clear()
          for (const w of tagged) S.role(w, 'write')
          t.step('tag', `${S.label(u)} is fully inside: its sum becomes ${before} + ${D}×${Z.len(u)} = ${S.val.get(u)}${S.isLeaf(u) ? '' : `, and it keeps the tag +${S.tag.get(u)} instead of visiting its ${Z.len(u)} leaves`}.`, { node: u })
          return
        }
        S.clear()
        for (const w of tagged) S.role(w, 'write')
        S.role(u, 'active')
        t.step('push', `${S.label(u)} is partly inside: go down to both children${S.tag.get(u) ? ' (handing over its tag first)' : ''}.`, { node: u })
        Z.push(u)
        go(2 * u)
        go(2 * u + 1)
        S.write(u, S.val.get(2 * u)! + S.val.get(2 * u + 1)!)
        S.clear()
        for (const w of tagged) S.role(w, 'write')
        S.role(u, 'compare')
        t.step('pull', `Back at ${S.range(u)}: its sum is recomputed from its children, ${S.val.get(2 * u)} + ${S.val.get(2 * u + 1)} = ${S.val.get(u)}.`, { node: u })
      }
      go(1)
      S.clear()
      for (const w of tagged) S.role(w, 'write')
      t.step('done', `${tagged.length} node${tagged.length === 1 ? '' : 's'} took the change for ${R - L + 1} positions. Every sum above is correct now; the leaves below a tag are stale until someone needs them.`, { tagged: tagged.length })
    }),
}

export const segLazyQuery: Algorithm = {
  id: 'seg-lazy-query',
  title: 'Query through lazy tags: push before going down',
  blurb: 'A tag means "my children still owe d". Before a query walks below a tagged node, it pushes the tag down one level: each child gets d × its length added to its sum and the tag added to its own. Then the children are correct, and the walk continues as usual.',
  legend: { write: 'just received a tag', found: 'used in the answer', active: 'partly inside' },
  inputs: [ARR('5 3 7 9 6 4 1 2', 8), NUM('ul', 'Earlier: add from', 0, 0, 7), NUM('ur', 'to', 3, 0, 7), NUM('d', 'the value', 2, -9, 9), NUM('ql', 'Now ask the sum from', 2, 0, 7), NUM('qr', 'to', 5, 0, 7)],
  random: () => ({ a: text(randomNums(8, 1, 9)), ul: '0', ur: String(rint(3, 7)), d: String(rint(1, 5)), ql: String(rint(1, 3)), qr: String(rint(4, 6)) }),
  code: LAZY_CODE,
  run: ({ a, ul, ur, d, ql, qr }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const n = v.length
      const UL = idx(n, 'The add start', ul)
      const UR = idx(n, 'The add end', ur)
      const D = Number(d)
      const L = idx(n, 'The query start', ql)
      const R = idx(n, 'The query end', qr)
      if (UL > UR || L > R) throw new Error('Each range needs start ≤ end.')
      if (!Number.isInteger(D) || Math.abs(D) > 9) throw new Error('The value must be a whole number from −9 to 9.')
      const S = new SegView(t, v, 'sum', { label: 'segment tree (sums, with lazy tags)' })
      const Z = new LazySum(S)
      const add = (u: number) => {
        const lo = S.lo.get(u)!
        const hi = S.hi.get(u)!
        if (UR < lo || hi < UL) return
        if (UL <= lo && hi <= UR) return Z.apply(u, D)
        Z.push(u)
        add(2 * u)
        add(2 * u + 1)
        S.write(u, S.val.get(2 * u)! + S.val.get(2 * u + 1)!)
      }
      add(1)
      const A = t.array('a', v.map((x, k) => (k >= UL && k <= UR ? x + D : x)), { label: 'a (after the earlier add)' })
      A.range([{ from: L, to: R, role: 'window', label: 'query' }])
      const parts: number[] = []
      const used: number[] = []
      const go = (u: number) => {
        const lo = S.lo.get(u)!
        const hi = S.hi.get(u)!
        if (R < lo || hi < L) return
        if (L <= lo && hi <= R) {
          parts.push(S.val.get(u)!)
          used.push(u)
          S.clear()
          for (const w of used) S.role(w, 'found')
          t.step('query', `${S.label(u)} is inside the query: its sum ${S.val.get(u)} is correct: every tag above it has been pushed. Use it.`, { parts: parts.join(' + ') })
          return
        }
        const tg = S.tag.get(u)
        if (tg) {
          Z.push(u)
          S.clear()
          for (const w of used) S.role(w, 'found')
          S.role(2 * u, 'write').role(2 * u + 1, 'write')
          t.step('push', `${S.label(u)} carries +${tg} and the query must go below it: push it. Children ${S.range(2 * u)} and ${S.range(2 * u + 1)} now hold ${S.val.get(2 * u)} and ${S.val.get(2 * u + 1)}.`, { node: u })
        } else {
          S.clear()
          for (const w of used) S.role(w, 'found')
          S.role(u, 'active')
          t.step('push', `${S.label(u)} is partly inside and has no tag: just go down.`, { node: u })
        }
        go(2 * u)
        go(2 * u + 1)
      }
      go(1)
      const ans = parts.reduce((x, y) => x + y, 0)
      S.clear()
      for (const w of used) S.role(w, 'found')
      t.step('done', `The sum of a[${L} … ${R}] is ${parts.join(' + ')} = ${ans}. Tags were pushed only where the walk went, so the query is still O(log n).`, { answer: ans })
    }),
}

/* ───────────── 14. Walking down the tree ───────────── */

export const segWalk: Algorithm = {
  id: 'seg-walk',
  title: 'Walk down: the first prefix that reaches k',
  blurb: 'Find the smallest i with a[0] + … + a[i] ≥ k (values are not negative). At each node, look at the left child\'s sum: if it already reaches k, the answer is on the left; otherwise subtract it from k and go right. One path, O(log n), with no binary search around queries.',
  legend: { active: 'here', compare: 'left child checked', found: 'answer' },
  inputs: [ARR('5 3 7 9 6 4 1 2', 8, 'a', 'Values (0 or more)'), NUM('k', 'Target k', 20, 1, 999)],
  random: () => {
    const v = randomNums(8, 0, 9)
    return { a: text(v), k: String(rint(1, Math.max(1, v.reduce((x, y) => x + y, 0)))) }
  },
  code: {
    pseudo: `
function firstReach(k)          // smallest i with a[0] + … + a[i] ≥ k
  if t[1] < k: return −1
  v ← 1
  while v is not a leaf
    if t[2v] ≥ k: v ← 2v                          // @left
    else: k ← k − t[2v]; v ← 2v + 1               // @right
  return the index of leaf v                      // @found`,
    cpp: `
int firstReach(long long k) {   // smallest i with a[0] + ... + a[i] >= k
    if (t[1] < k) return -1;
    int v = 1, l = 0, r = n - 1;
    while (l < r) {
        int m = (l + r) / 2;
        if (t[2 * v] >= k) { v = 2 * v; r = m; }                       // @left
        else { k -= t[2 * v]; v = 2 * v + 1; l = m + 1; }             // @right
    }
    return l;                                                          // @found
}`,
    java: `
int firstReach(long k) {        // smallest i with a[0] + ... + a[i] >= k
    if (t[1] < k) return -1;
    int v = 1, l = 0, r = n - 1;
    while (l < r) {
        int m = (l + r) / 2;
        if (t[2 * v] >= k) { v = 2 * v; r = m; }                       // @left
        else { k -= t[2 * v]; v = 2 * v + 1; l = m + 1; }             // @right
    }
    return l;                                                          // @found
}`,
    python: `
def first_reach(k):             # smallest i with a[0] + ... + a[i] >= k
    if t[1] < k: return -1
    v, l, r = 1, 0, n - 1
    while l < r:
        m = (l + r) // 2
        if t[2 * v] >= k:
            v, r = 2 * v, m                                            # @left
        else:
            k -= t[2 * v]; v, l = 2 * v + 1, m + 1                     # @right
    return l                                                           # @found`,
    js: `
function firstReach(k) {        // smallest i with a[0] + ... + a[i] >= k
    if (t[1] < k) return -1;
    let v = 1, l = 0, r = n - 1;
    while (l < r) {
        const m = (l + r) >> 1;
        if (t[2 * v] >= k) { v = 2 * v; r = m; }                       // @left
        else { k -= t[2 * v]; v = 2 * v + 1; l = m + 1; }             // @right
    }
    return l;                                                          // @found
}`,
    c: `
int firstReach(long long k) {   /* smallest i with a[0] + ... + a[i] >= k */
    if (t[1] < k) return -1;
    int v = 1, l = 0, r = n - 1;
    while (l < r) {
        int m = (l + r) / 2;
        if (t[2 * v] >= k) { v = 2 * v; r = m; }                       // @left
        else { k -= t[2 * v]; v = 2 * v + 1; l = m + 1; }             // @right
    }
    return l;                                                          // @found
}`,
  },
  run: ({ a, k }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: 0, hi: 99, what: 'values (0 or more)' })
      let K = Number(k)
      if (!Number.isInteger(K) || K < 1) throw new Error('k must be a whole number of at least 1.')
      const total = v.reduce((x, y) => x + y, 0)
      if (K > total) throw new Error(`The whole array sums to ${total}, so k must be at most ${total}.`)
      const S = new SegView(t, v, 'sum')
      const A = t.array('a', v, { label: 'a' })
      let u = 1
      let skipped = 0
      while (!S.isLeaf(u)) {
        const ls = S.val.get(2 * u)!
        S.clear().path(u).role(u, 'active').role(2 * u, 'compare')
        if (ls >= K) {
          t.step('left', `At ${S.range(u)}, still need ${K}. The left half ${S.range(2 * u)} sums to ${ls} ≥ ${K}: the answer is inside it. Go left.`, { need: K })
          u = 2 * u
        } else {
          t.step('right', `At ${S.range(u)}, still need ${K}. The left half ${S.range(2 * u)} sums to only ${ls}: take all of it, so ${K} − ${ls} = ${K - ls} is still needed from the right half.`, { need: K - ls })
          K -= ls
          skipped += ls
          u = 2 * u + 1
        }
      }
      const i = S.lo.get(u)!
      S.clear().path(u).role(u, 'found')
      A.range([{ from: 0, to: i, role: 'window', label: `sum ${skipped + v[i]}` }])
      t.step('found', `Index ${i}: a[0] + … + a[${i}] = ${skipped + v[i]} reaches k, and the prefix before it (${skipped}) does not. One root-to-leaf walk: O(log n).`, { answer: i })
    }),
}

/* ───────────── 15. First element at least x ───────────── */

export const segFirstGe: Algorithm = {
  id: 'seg-first-ge',
  title: 'Find the first value ≥ x with a max tree',
  blurb: 'With the maximum of each range stored, a whole subtree can be skipped when its maximum is below x: nothing inside can qualify. Search left before right, and the first leaf reached is the leftmost answer.',
  legend: { dim: 'max < x: skipped whole', active: 'searching', found: 'answer' },
  inputs: [ARR('2 5 1 4 9 3 8 6', 8), NUM('x', 'At least x', 7, -99, 99)],
  random: () => {
    const v = randomNums(8, 1, 20)
    return { a: text(v), x: String(rint(1, 20)) }
  },
  code: {
    pseudo: `
function firstAtLeast(v, x)      // t holds range maximums
  if t[v] < x: return −1                               // @skip
  if v is a leaf: return its index                     // @found
  i ← firstAtLeast(2v, x)                              // @down
  if i ≠ −1: return i
  return firstAtLeast(2v + 1, x)`,
    cpp: `
int firstAtLeast(int v, int l, int r, int x) {   // t holds range maximums
    if (t[v] < x) return -1;                            // @skip
    if (l == r) return l;                               // @found
    int m = (l + r) / 2;                                // @down
    int i = firstAtLeast(2 * v, l, m, x);
    return i != -1 ? i : firstAtLeast(2 * v + 1, m + 1, r, x);
}`,
    java: `
int firstAtLeast(int v, int l, int r, int x) {   // t holds range maximums
    if (t[v] < x) return -1;                            // @skip
    if (l == r) return l;                               // @found
    int m = (l + r) / 2;                                // @down
    int i = firstAtLeast(2 * v, l, m, x);
    return i != -1 ? i : firstAtLeast(2 * v + 1, m + 1, r, x);
}`,
    python: `
def first_at_least(v, l, r, x):  # t holds range maximums
    if t[v] < x: return -1                              # @skip
    if l == r: return l                                 # @found
    m = (l + r) // 2                                    # @down
    i = first_at_least(2 * v, l, m, x)
    return i if i != -1 else first_at_least(2 * v + 1, m + 1, r, x)`,
    js: `
function firstAtLeast(v, l, r, x) {   // t holds range maximums
    if (t[v] < x) return -1;                            // @skip
    if (l === r) return l;                              // @found
    const m = (l + r) >> 1;                             // @down
    const i = firstAtLeast(2 * v, l, m, x);
    return i !== -1 ? i : firstAtLeast(2 * v + 1, m + 1, r, x);
}`,
    c: `
int firstAtLeast(int v, int l, int r, int x) {   /* t holds range maximums */
    if (t[v] < x) return -1;                            // @skip
    if (l == r) return l;                               // @found
    int m = (l + r) / 2;                                // @down
    int i = firstAtLeast(2 * v, l, m, x);
    return i != -1 ? i : firstAtLeast(2 * v + 1, m + 1, r, x);
}`,
  },
  run: ({ a, x }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const X = Number(x)
      if (!Number.isInteger(X)) throw new Error('x must be a whole number.')
      const S = new SegView(t, v, 'max')
      const A = t.array('a', v, { label: 'a' })
      const skipped: number[] = []
      const paint = (u: number, r: 'active' | 'dim' | 'found') => {
        S.clear()
        for (const w of skipped) S.role(w, 'dim')
        S.path(u).role(u, r)
      }
      const go = (u: number): number => {
        if (S.val.get(u)! < X) {
          skipped.push(u)
          paint(u, 'dim')
          t.step('skip', `${S.label(u)} has maximum ${S.val.get(u)} < ${X}: no value in it qualifies. Skip all ${S.hi.get(u)! - S.lo.get(u)! + 1} of them at once.`, { node: u })
          return -1
        }
        if (S.isLeaf(u)) {
          paint(u, 'found')
          A.clear().role(S.lo.get(u)!, 'found')
          t.step('found', `Leaf ${S.range(u)} holds ${S.val.get(u)} ≥ ${X}. Every leaf to its left was ruled out, so index ${S.lo.get(u)} is the first.`, { answer: S.lo.get(u)! })
          return S.lo.get(u)!
        }
        paint(u, 'active')
        t.step('down', `${S.label(u)} has maximum ${S.val.get(u)} ≥ ${X}: something inside qualifies. Try the left half first.`, { node: u })
        const i = go(2 * u)
        return i !== -1 ? i : go(2 * u + 1)
      }
      const ans = go(1)
      if (ans === -1) {
        S.clear()
        t.step('found', `The root's maximum is below ${X}: no value qualifies, the answer is −1.`, { answer: -1 })
      }
    }),
}

/* ───────────── 16. Merging richer nodes ───────────── */

type Info = { sum: number; pre: number; suf: number; best: number }
const leafInfo = (x: number): Info => ({ sum: x, pre: x, suf: x, best: x })
const merge = (L: Info, R: Info): Info => ({
  sum: L.sum + R.sum,
  pre: Math.max(L.pre, L.sum + R.pre),
  suf: Math.max(R.suf, R.sum + L.suf),
  best: Math.max(L.best, R.best, L.suf + R.pre),
})

export const segMerge: Algorithm = {
  id: 'seg-merge',
  title: 'Merge richer nodes: the best subarray sum',
  blurb: 'A node can store more than one number. To answer "largest sum of a subarray in l…r", store four: the total, the best prefix, the best suffix and the best subarray. Two halves merge in O(1): the best crosses the middle as left suffix + right prefix, or lies in one half.',
  legend: { write: 'merged now', compare: 'its two halves' },
  inputs: [ARR('2 -3 4 -1 2 1 -5 3', 8)],
  random: () => ({ a: text(Array.from({ length: rint(6, 8) }, () => rint(-6, 6))) }),
  code: {
    pseudo: `
leaf(x) = (sum x, pre x, suf x, best x)                      // @leaf
merge(L, R)
  sum  ← L.sum + R.sum
  pre  ← max(L.pre, L.sum + R.pre)
  suf  ← max(R.suf, R.sum + L.suf)
  best ← max(L.best, R.best, L.suf + R.pre)                  // @merge
// the root's best is the answer for the whole array         // @answer`,
    cpp: `
struct Info { long long sum, pre, suf, best; };
Info leaf(long long x) { return {x, x, x, x}; }                // @leaf
Info merge(const Info& L, const Info& R) {
    return { L.sum + R.sum, max(L.pre, L.sum + R.pre), max(R.suf, R.sum + L.suf),
             max({L.best, R.best, L.suf + R.pre}) };           // @merge
}   // the root's best is the answer for the whole array      // @answer`,
    java: `
record Info(long sum, long pre, long suf, long best) {}
Info leaf(long x) { return new Info(x, x, x, x); }             // @leaf
Info merge(Info L, Info R) {
    return new Info(L.sum() + R.sum(), Math.max(L.pre(), L.sum() + R.pre()), Math.max(R.suf(), R.sum() + L.suf()),
                    Math.max(Math.max(L.best(), R.best()), L.suf() + R.pre()));   // @merge
}   // the root's best is the answer for the whole array      // @answer`,
    python: `
def leaf(x): return (x, x, x, x)            # sum, pre, suf, best   # @leaf
def merge(L, R):
    return (L[0] + R[0], max(L[1], L[0] + R[1]), max(R[2], R[0] + L[2]),
            max(L[3], R[3], L[2] + R[1]))                            # @merge
# the root's best is the answer for the whole array                 # @answer`,
    js: `
const leaf = (x) => ({ sum: x, pre: x, suf: x, best: x });          // @leaf
const merge = (L, R) => ({
    sum: L.sum + R.sum, pre: Math.max(L.pre, L.sum + R.pre), suf: Math.max(R.suf, R.sum + L.suf),
    best: Math.max(L.best, R.best, L.suf + R.pre),                  // @merge
});   // the root's best is the answer for the whole array          // @answer`,
    c: `
typedef struct { long long sum, pre, suf, best; } Info;
static long long mx(long long a, long long b) { return a > b ? a : b; }
Info leaf(long long x) { Info i = {x, x, x, x}; return i; }          // @leaf
Info merge(Info L, Info R) {
    Info i = { L.sum + R.sum, mx(L.pre, L.sum + R.pre), mx(R.suf, R.sum + L.suf),
               mx(mx(L.best, R.best), L.suf + R.pre) };              // @merge
    return i;
}   /* the root's best is the answer for the whole array */         // @answer`,
  },
  run: ({ a }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const S = new SegView(t, v, 'sum', { empty: true, label: 'segment tree (best subarray sum of each range)' })
      const info = new Map<number, Info>()
      const show = (u: number) => {
        const f = info.get(u)!
        return { sum: f.sum, pre: f.pre, suf: f.suf, best: f.best }
      }
      const go = (u: number) => {
        if (S.isLeaf(u)) {
          const x = v[S.lo.get(u)!]
          info.set(u, leafInfo(x))
          S.write(u, x)
          S.clear().role(u, 'write')
          t.step('leaf', `Leaf ${S.range(u)}: one value, ${x}. Its total, best prefix, best suffix and best subarray are all ${x}.`, show(u))
          return
        }
        go(2 * u)
        go(2 * u + 1)
        const L = info.get(2 * u)!
        const R = info.get(2 * u + 1)!
        const f = merge(L, R)
        info.set(u, f)
        S.write(u, f.best)
        S.clear().role(2 * u, 'compare').role(2 * u + 1, 'compare').role(u, 'write')
        const cross = L.suf + R.pre
        t.step('merge', `${S.label(u)}: best = max(left ${L.best}, right ${R.best}, crossing ${L.suf} + ${R.pre} = ${cross}) = ${f.best}${f.best === cross && cross > Math.max(L.best, R.best) ? ' (the crossing one)' : ''}.`, show(u))
      }
      go(1)
      S.clear().role(1, 'found')
      t.step('answer', `The best subarray sum of the whole array is ${info.get(1)!.best}. Because merge is O(1), the same tree answers it for any range l…r and survives point updates, both in O(log n).`, show(1))
    }),
}

export const algorithms2 = [segBuild, segQuery, segUpdate, segLazyAdd, segLazyQuery, segWalk, segFirstGe, segMerge]
