import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { numsOf } from './algorithms2'

/*
 * Advanced data structures, part 3: persistent segment trees and treaps.
 */

/* ───────────────────────── Persistent segment tree: an update ───────────────────────── */

interface PNode {
  id: string
  lo: number
  hi: number
  sum: number
  left?: PNode
  right?: PNode
}

export const adsPersistUpdate: Algorithm = {
  id: 'ads-persist-update',
  title: 'Persistent segment tree: an update copies one path',
  blurb: 'Never change a node: copy the nodes on the path to the changed leaf, and point the copies at the old, unchanged halves. Every old version stays whole.',
  legend: { new: 'new node', compare: 'shared with the old version', found: 'new root' },
  inputs: [
    { name: 'arr', label: 'Array (4 to 8 numbers)', type: 'array', default: '5,2,7,1' },
    { name: 'updates', label: 'Updates "i x" (comma separated)', type: 'string', default: '2 4, 0 6' },
  ],
  random: () => {
    const n = rint(4, 6)
    return { arr: Array.from({ length: n }, () => rint(0, 9)).join(','), updates: `${rint(0, n - 1)} ${rint(0, 9)}, ${rint(0, n - 1)} ${rint(0, 9)}` }
  },
  code: {
    pseudo: `
function update(node, lo, hi, i, x)       // returns a NEW node
  if lo = hi: return newNode(sum = x)      // @copy
  mid ← (lo + hi) / 2
  if i ≤ mid: L ← update(left, lo, mid, i, x); R ← right    // R is shared   // @share
  else:       L ← left; R ← update(right, mid+1, hi, i, x)
  return newNode(L, R, sum = L.sum + R.sum)                 // @copy
root[v + 1] ← update(root[v], 0, n − 1, i, x)               // @root`,
    cpp: `
int update(int node, int lo, int hi, int i, long long x) {   // returns a new node
    int me = cnt++;
    if (lo == hi) { sum[me] = x; return me; }                // @copy
    int mid = (lo + hi) / 2;
    L[me] = L[node]; R[me] = R[node];                        // @share
    if (i <= mid) L[me] = update(L[node], lo, mid, i, x);
    else          R[me] = update(R[node], mid + 1, hi, i, x);
    sum[me] = sum[L[me]] + sum[R[me]];                       // @copy
    return me;
}
// root[v + 1] = update(root[v], 0, n - 1, i, x);           // @root`,
    java: `
static int update(int node, int lo, int hi, int i, long x) { // returns a new node
    int me = cnt++;
    if (lo == hi) { sum[me] = x; return me; }                // @copy
    int mid = (lo + hi) / 2;
    L[me] = L[node]; R[me] = R[node];                        // @share
    if (i <= mid) L[me] = update(L[node], lo, mid, i, x);
    else          R[me] = update(R[node], mid + 1, hi, i, x);
    sum[me] = sum[L[me]] + sum[R[me]];                       // @copy
    return me;
}
// root[v + 1] = update(root[v], 0, n - 1, i, x);           // @root`,
    python: `
def update(node, lo, hi, i, x):          # returns a new node
    if lo == hi:
        return new_node(x, 0, 0)         # @copy
    mid = (lo + hi) // 2
    l, r = L[node], R[node]              # @share
    if i <= mid:
        l = update(l, lo, mid, i, x)
    else:
        r = update(r, mid + 1, hi, i, x)
    return new_node(S[l] + S[r], l, r)   # @copy
# roots.append(update(roots[-1], 0, n - 1, i, x))   # @root`,
    js: `
function update(node, lo, hi, i, x) {    // returns a new node
  if (lo === hi) return newNode(x, 0, 0);            // @copy
  const mid = (lo + hi) >> 1;
  let l = L[node], r = R[node];                      // @share
  if (i <= mid) l = update(l, lo, mid, i, x);
  else r = update(r, mid + 1, hi, i, x);
  return newNode(S[l] + S[r], l, r);                 // @copy
}
// roots.push(update(roots.at(-1), 0, n - 1, i, x)); // @root`,
    c: `
int update(int node, int lo, int hi, int i, long long x) {   /* returns a new node */
    int me = cnt++;
    if (lo == hi) { sum[me] = x; return me; }                // @copy
    int mid = (lo + hi) / 2;
    L[me] = L[node]; R[me] = R[node];                        // @share
    if (i <= mid) L[me] = update(L[node], lo, mid, i, x);
    else          R[me] = update(R[node], mid + 1, hi, i, x);
    sum[me] = sum[L[me]] + sum[R[me]];                       // @copy
    return me;
}
/* root[v + 1] = update(root[v], 0, n - 1, i, x); */        // @root`,
  },
  run: ({ arr, updates }) =>
    trace((t) => {
      const a = numsOf(arr, 'Array', 8, 0, 99)
      const n = a.length
      if (n < 2) throw new Error('Give at least 2 numbers.')
      const ups = String(updates ?? '').split(/[,;]+/).map((s) => s.trim()).filter(Boolean).map((p) => p.split(/\s+/).map(Number))
      if (ups.length > 3) throw new Error('At most 3 updates here.')
      for (const [i, x] of ups) if (!Number.isInteger(i) || i < 0 || i >= n || !Number.isInteger(x) || x < 0 || x > 99) throw new Error(`Each update is "i x" with 0 ≤ i < ${n} and 0 ≤ x ≤ 99.`)
      const G = t.graph('P', [], [], { label: 'every node ever made (arrows point to children)', directed: true })
      let made = 0
      const label = (p: PNode) => `[${p.lo},${p.hi}] ${p.sum}`
      const mk = (lo: number, hi: number, sum: number, left?: PNode, right?: PNode): PNode => {
        const p: PNode = { id: `n${made++}`, lo, hi, sum, left, right }
        G.addNode({ id: p.id, label: label(p) })
        if (left) G.addEdge(p.id, left.id)
        if (right) G.addEdge(p.id, right.id)
        return p
      }
      const build = (lo: number, hi: number): PNode => {
        if (lo === hi) return mk(lo, hi, a[lo])
        const mid = (lo + hi) >> 1
        const l = build(lo, mid)
        const r = build(mid + 1, hi)
        return mk(lo, hi, l.sum + r.sum, l, r)
      }
      const roots = [build(0, n - 1)]
      const V = t.array('roots', ['v0'], { label: 'versions: root of each' })
      G.note(roots[0].id, 'v0')
      t.step('root', `Version 0 is an ordinary segment tree over [${a.join(', ')}]: ${made} nodes. Its root is remembered as v0.`, { versions: 1, nodes: made })
      ups.forEach(([i, x], u) => {
        const fresh: PNode[] = []
        const go = (p: PNode): PNode => {
          if (p.lo === p.hi) {
            const q = mk(p.lo, p.hi, x)
            fresh.push(q)
            G.clear()
            G.role(q.id, 'new')
            t.step('copy', `Leaf ${i}: make a new leaf holding ${x}. The old leaf (${p.sum}) is not touched; version ${u} still sees it.`, { i, x })
            return q
          }
          const mid = (p.lo + p.hi) >> 1
          const goLeft = i <= mid
          const kept = goLeft ? p.right! : p.left!
          G.clear()
          G.role(kept.id, 'compare')
          t.step('share', `At [${p.lo},${p.hi}]: index ${i} is in the ${goLeft ? 'left' : 'right'} half. The ${goLeft ? 'right' : 'left'} half [${kept.lo},${kept.hi}] does not change, so the new node will simply point to the old one.`, { i, x })
          const child = go(goLeft ? p.left! : p.right!)
          const q = goLeft ? mk(p.lo, p.hi, child.sum + kept.sum, child, kept) : mk(p.lo, p.hi, kept.sum + child.sum, kept, child)
          fresh.push(q)
          G.clear()
          G.role(q.id, 'new')
          t.step('copy', `New node for [${p.lo},${p.hi}] with sum ${q.sum}: one child is new, the other (${label(kept)}) is shared.`, { i, x })
          return q
        }
        const root = go(roots[roots.length - 1])
        roots.push(root)
        V.push(`v${roots.length - 1}`)
        G.note(root.id, `v${roots.length - 1}`)
        G.clear()
        G.role(root.id, 'found')
        V.clear().role(roots.length - 1, 'found')
        t.step('root', `Version ${roots.length - 1} (a[${i}] = ${x}) is ready: only ${fresh.length} new nodes, one per level. Its sum is ${root.sum}; version ${roots.length - 2} still says ${roots[roots.length - 2].sum}.`, { versions: roots.length, nodes: made })
      })
      G.clear()
      V.clear()
      t.step('root', `${roots.length} versions in ${made} nodes, instead of ${roots.length} × ${2 * n - 1} = ${roots.length * (2 * n - 1)} for full copies. Each update costs O(log n) time and memory.`, { versions: roots.length, nodes: made })
    }),
}

/** 1st, 2nd, 3rd, 4th … */
export const nth = (k: number) => `${k}${k % 100 >= 11 && k % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] ?? 'th'}`

/* ───────────────────────── Persistent segment tree: k-th smallest ───────────────────────── */

export const adsPersistKth: Algorithm = {
  id: 'ads-persist-kth',
  title: 'k-th smallest in a range with two versions',
  blurb: 'Version i counts, per value range, the values among the first i elements. Version r + 1 minus version l counts only a[l..r]: walk both trees together to the k-th smallest.',
  legend: { compare: 'the two versions’ nodes', found: 'answer' },
  inputs: [
    { name: 'arr', label: 'Array (values 1 to 8)', type: 'array', default: '5,1,7,3,8,2,6,4' },
    { name: 'l', label: 'l', type: 'number', default: '2' },
    { name: 'r', label: 'r', type: 'number', default: '6' },
    { name: 'k', label: 'k', type: 'number', default: '3' },
  ],
  random: () => {
    const n = 8
    const l = rint(0, 4)
    const r = rint(l + 1, n - 1)
    return { arr: Array.from({ length: n }, () => rint(1, 8)).join(','), l: String(l), r: String(r), k: String(rint(1, r - l + 1)) }
  },
  code: {
    pseudo: `
// root[i] counts a[0..i−1] by value; values are 1..V
function kth(u, v, lo, hi, k)     // u = root[l], v = root[r + 1]
  if lo = hi: return lo                         // @found
  mid ← (lo + hi) / 2
  c ← cnt[left(v)] − cnt[left(u)]               // @count
  if k ≤ c: return kth(left(u), left(v), lo, mid, k)        // @left
  else:     return kth(right(u), right(v), mid + 1, hi, k − c)  // @right`,
    cpp: `
int kth(int u, int v, int lo, int hi, int k) {   // u = root[l], v = root[r + 1]
    if (lo == hi) return lo;                                  // @found
    int mid = (lo + hi) / 2;
    int c = cnt[L[v]] - cnt[L[u]];                            // @count
    if (k <= c) return kth(L[u], L[v], lo, mid, k);           // @left
    return kth(R[u], R[v], mid + 1, hi, k - c);               // @right
}`,
    java: `
static int kth(int u, int v, int lo, int hi, int k) {   // u = root[l], v = root[r + 1]
    if (lo == hi) return lo;                                  // @found
    int mid = (lo + hi) / 2;
    int c = cnt[L[v]] - cnt[L[u]];                            // @count
    if (k <= c) return kth(L[u], L[v], lo, mid, k);           // @left
    return kth(R[u], R[v], mid + 1, hi, k - c);               // @right
}`,
    python: `
def kth(u, v, lo, hi, k):          # u = root[l], v = root[r + 1]
    if lo == hi:
        return lo                  # @found
    mid = (lo + hi) // 2
    c = C[L[v]] - C[L[u]]          # @count
    if k <= c:
        return kth(L[u], L[v], lo, mid, k)          # @left
    return kth(R[u], R[v], mid + 1, hi, k - c)      # @right`,
    js: `
function kth(u, v, lo, hi, k) {    // u = root[l], v = root[r + 1]
  if (lo === hi) return lo;                               // @found
  const mid = (lo + hi) >> 1;
  const c = C[L[v]] - C[L[u]];                            // @count
  if (k <= c) return kth(L[u], L[v], lo, mid, k);         // @left
  return kth(R[u], R[v], mid + 1, hi, k - c);             // @right
}`,
    c: `
int kth(int u, int v, int lo, int hi, int k) {   /* u = root[l], v = root[r + 1] */
    if (lo == hi) return lo;                                  // @found
    int mid = (lo + hi) / 2;
    int c = cnt[L[v]] - cnt[L[u]];                            // @count
    if (k <= c) return kth(L[u], L[v], lo, mid, k);           // @left
    return kth(R[u], R[v], mid + 1, hi, k - c);               // @right
}`,
  },
  run: ({ arr, l: l0, r: r0, k: k0 }) =>
    trace((t) => {
      const a = numsOf(arr, 'Array', 10, 1, 8)
      const n = a.length
      const l = Number(l0)
      const r = Number(r0)
      let k = Number(k0)
      if (!Number.isInteger(l) || !Number.isInteger(r) || l < 0 || r >= n || l > r) throw new Error(`Need 0 ≤ l ≤ r ≤ ${n - 1}.`)
      if (!Number.isInteger(k) || k < 1 || k > r - l + 1) throw new Error(`k must be from 1 to ${r - l + 1}, the length of the range.`)
      const V = 8
      const count = (upto: number, lo: number, hi: number) => a.slice(0, upto).filter((x) => x >= lo && x <= hi).length
      const A = t.array('a', a.slice(), { label: 'a' })
      A.range([{ from: l, to: r, role: 'dim', label: `a[${l}..${r}]` }])
      const draw = (name: string, upto: number, label: string) => {
        const T = t.tree(name, { label, binary: true })
        const ids = new Map<string, string>()
        const make = (lo: number, hi: number): string => {
          const id = T.node(count(upto, lo, hi), `${lo === hi ? lo : `${lo}–${hi}`}`)
          ids.set(`${lo},${hi}`, id)
          if (lo < hi) {
            const mid = (lo + hi) >> 1
            T.setChild(id, 0, make(lo, mid))
            T.setChild(id, 1, make(mid + 1, hi))
          }
          return id
        }
        T.setRoot(make(1, V))
        return { T, ids }
      }
      const old = draw('old', l, `version ${l}: counts among a[0..${l - 1}]${l === 0 ? ' (empty)' : ''}`)
      const now = draw('now', r + 1, `version ${r + 1}: counts among a[0..${r}]`)
      t.step('count', `Each node counts how many values in its value range (written under it) appeared so far. Version ${r + 1} minus version ${l} counts only a[${l}..${r}]. Find its ${nth(k)} smallest.`, { l, r, k })
      let lo = 1
      let hi = V
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        const cNow = count(r + 1, lo, mid)
        const cOld = count(l, lo, mid)
        const c = cNow - cOld
        old.T.clear()
        now.T.clear()
        old.T.role(old.ids.get(`${lo},${mid}`)!, 'compare')
        now.T.role(now.ids.get(`${lo},${mid}`)!, 'compare')
        t.step('count', `Values ${lo}–${mid} inside a[${l}..${r}]: ${cNow} − ${cOld} = ${c}. We want the ${nth(k)} smallest.`, { lo, hi, k, c })
        if (k <= c) {
          hi = mid
          t.step('left', `${k} ≤ ${c}: the answer is among the values ${lo}–${mid}. Go left in both trees.`, { lo, hi, k })
        } else {
          k -= c
          lo = mid + 1
          t.step('right', `${k + c} > ${c}: skip those ${c} values and go right, now looking for the ${nth(k)} among ${lo}–${hi}.`, { lo, hi, k })
        }
      }
      old.T.clear()
      now.T.clear()
      now.T.role(now.ids.get(`${lo},${lo}`)!, 'found')
      const sorted = a.slice(l, r + 1).sort((x, y) => x - y)
      t.step('found', `The ${nth(Number(k0))} smallest of a[${l}..${r}] is ${lo} (sorted: ${sorted.join(', ')}). O(log V) steps, and no sorting of the range.`, { answer: lo })
    }),
}

/* ───────────────────────── Treap: insert with rotations ───────────────────────── */

interface TNode {
  key: number
  pri: number
  id: string
  l: TNode | null
  r: TNode | null
}

/** "key:priority" pairs. */
function pairsKP(raw: unknown, max: number): [number, number][] {
  const parts = String(raw ?? '').split(/[\s,]+/).filter(Boolean)
  if (!parts.length || parts.length > max) throw new Error(`Give 1 to ${max} items "key:priority".`)
  const seen = new Set<number>()
  return parts.map((p) => {
    const [k, q] = p.split(':').map(Number)
    if (!Number.isInteger(k) || !Number.isInteger(q) || k < 0 || k > 99 || q < 0 || q > 99) throw new Error(`"${p}": use key:priority with whole numbers 0–99.`)
    if (seen.has(k)) throw new Error(`Key ${k} appears twice; keys must differ.`)
    seen.add(k)
    return [k, q]
  })
}

export const adsTreapInsert: Algorithm = {
  id: 'ads-treap-insert',
  title: 'Treap: insert, then rotate up',
  blurb: 'Keys keep the binary-search-tree order; random priorities keep the heap order (a parent’s priority is larger). Insert as a leaf, then rotate it up while its priority beats its parent’s.',
  legend: { new: 'just inserted', compare: 'its parent', found: 'settled' },
  inputs: [{ name: 'items', label: 'Insert "key:priority" in order', type: 'string', default: '50:40, 30:70, 70:20, 20:10, 40:90, 60:55' }],
  random: () => {
    const keys = [...new Set(Array.from({ length: 7 }, () => rint(1, 99)))].slice(0, 6)
    return { items: keys.map((k) => `${k}:${rint(1, 99)}`).join(', ') }
  },
  code: {
    pseudo: `
function insert(node, key, pri)
  if node = null: return newNode(key, pri)        // @leaf
  if key < node.key
    node.left ← insert(node.left, key, pri)
    if node.left.pri > node.pri: node ← rotateRight(node)   // @rotate
  else
    node.right ← insert(node.right, key, pri)
    if node.right.pri > node.pri: node ← rotateLeft(node)   // @rotate
  return node                                       // @ok`,
    cpp: `
Node* insert(Node* t, int key, int pri) {
    if (!t) return new Node(key, pri);                       // @leaf
    if (key < t->key) {
        t->l = insert(t->l, key, pri);
        if (t->l->pri > t->pri) t = rotateRight(t);          // @rotate
    } else {
        t->r = insert(t->r, key, pri);
        if (t->r->pri > t->pri) t = rotateLeft(t);           // @rotate
    }
    return t;                                                // @ok
}`,
    java: `
static Node insert(Node t, int key, int pri) {
    if (t == null) return new Node(key, pri);                // @leaf
    if (key < t.key) {
        t.l = insert(t.l, key, pri);
        if (t.l.pri > t.pri) t = rotateRight(t);             // @rotate
    } else {
        t.r = insert(t.r, key, pri);
        if (t.r.pri > t.pri) t = rotateLeft(t);              // @rotate
    }
    return t;                                                // @ok
}`,
    python: `
def insert(t, key, pri):
    if t is None:
        return Node(key, pri)                  # @leaf
    if key < t.key:
        t.l = insert(t.l, key, pri)
        if t.l.pri > t.pri:
            t = rotate_right(t)                # @rotate
    else:
        t.r = insert(t.r, key, pri)
        if t.r.pri > t.pri:
            t = rotate_left(t)                 # @rotate
    return t                                   # @ok`,
    js: `
function insert(t, key, pri) {
  if (!t) return { key, pri, l: null, r: null };          // @leaf
  if (key < t.key) {
    t.l = insert(t.l, key, pri);
    if (t.l.pri > t.pri) t = rotateRight(t);              // @rotate
  } else {
    t.r = insert(t.r, key, pri);
    if (t.r.pri > t.pri) t = rotateLeft(t);               // @rotate
  }
  return t;                                               // @ok
}`,
    c: `
Node* insert(Node* t, int key, int pri) {
    if (!t) return new_node(key, pri);                       // @leaf
    if (key < t->key) {
        t->l = insert(t->l, key, pri);
        if (t->l->pri > t->pri) t = rotate_right(t);         // @rotate
    } else {
        t->r = insert(t->r, key, pri);
        if (t->r->pri > t->pri) t = rotate_left(t);          // @rotate
    }
    return t;                                                // @ok
}`,
  },
  run: ({ items }) =>
    trace((t) => {
      const list = pairsKP(items, 8)
      const T = t.tree('treap', { label: 'treap (key, and priority under it)', binary: true })
      let root: TNode | null = null
      const sync = () => {
        const put = (x: TNode | null) => {
          if (!x) return
          T.setChild(x.id, 0, x.l?.id ?? null)
          T.setChild(x.id, 1, x.r?.id ?? null)
          put(x.l)
          put(x.r)
        }
        T.setRoot(root?.id ?? null)
        put(root)
      }
      for (const [key, pri] of list) {
        const me: TNode = { key, pri, id: T.node(key, `p${pri}`), l: null, r: null }
        // Plain BST insert, remembering the path.
        const path: TNode[] = []
        if (!root) root = me
        else {
          let cur: TNode = root
          for (;;) {
            path.push(cur)
            if (key < cur.key) {
              if (!cur.l) {
                cur.l = me
                break
              }
              cur = cur.l
            } else {
              if (!cur.r) {
                cur.r = me
                break
              }
              cur = cur.r
            }
          }
        }
        sync()
        T.clear().role(me.id, 'new')
        t.step('leaf', `Insert key ${key} with priority ${pri}: walk down by key like any BST and hang it as a leaf.`, { key, pri })
        // Rotate up while the heap order is broken.
        while (path.length) {
          const p = path.pop()!
          if (me.pri <= p.pri) {
            T.clear().role(me.id, 'new').role(p.id, 'compare')
            t.step('ok', `Parent ${p.key} has priority ${p.pri} ≥ ${pri}: the heap order holds, stop.`, { key, pri })
            break
          }
          const g = path.length ? path[path.length - 1] : null
          const dir = p.l === me ? 'right' : 'left'
          if (p.l === me) {
            p.l = me.r
            me.r = p
          } else {
            p.r = me.l
            me.l = p
          }
          if (!g) root = me
          else if (g.l === p) g.l = me
          else g.r = me
          sync()
          T.clear().role(me.id, 'new').role(p.id, 'compare')
          t.step('rotate', `Priority ${pri} > ${p.pri} of its parent ${p.key}: rotate ${dir}. ${key} moves up, ${p.key} moves down, and the key order is unchanged.`, { key, pri })
        }
        if (!path.length && root === me) {
          T.clear().role(me.id, 'found')
          t.step('ok', `Key ${key} is now the root: it has the largest priority so far.`, { key, pri })
        }
      }
      T.clear()
      const height = (x: TNode | null): number => (x ? 1 + Math.max(height(x.l), height(x.r)) : 0)
      t.step('ok', `${list.length} keys, height ${height(root)}. With random priorities the shape is that of a random BST: expected height O(log n).`, { height: height(root) })
    }),
}

/* ───────────────────────── Treap: split and merge ───────────────────────── */

export const adsTreapSplit: Algorithm = {
  id: 'ads-treap-split',
  title: 'Treap: split by a key, then merge back',
  blurb: 'split(t, k) cuts a treap into keys < k and keys ≥ k by walking one path. merge(A, B) joins two treaps whose keys do not overlap, choosing the root with the larger priority.',
  legend: { active: 'current node', found: 'goes to the left part (< k)', dim: 'goes to the right part (≥ k)' },
  inputs: [
    { name: 'items', label: 'Treap "key:priority"', type: 'string', default: '50:90, 30:70, 70:60, 20:40, 40:50, 60:30, 80:20' },
    { name: 'k', label: 'Split at key k', type: 'number', default: '45' },
  ],
  random: () => {
    const keys = [...new Set(Array.from({ length: 8 }, () => rint(1, 99)))].slice(0, 7)
    return { items: keys.map((k) => `${k}:${rint(1, 99)}`).join(', '), k: String(rint(1, 99)) }
  },
  code: {
    pseudo: `
function split(t, k)              // → (keys < k, keys ≥ k)
  if t = null: return (null, null)
  if t.key < k
    (a, b) ← split(t.right, k); t.right ← a       // @left
    return (t, b)
  else
    (a, b) ← split(t.left, k); t.left ← b         // @right
    return (a, t)
function merge(A, B)              // every key of A < every key of B
  if A = null or B = null: return the other one
  if A.pri > B.pri: A.right ← merge(A.right, B); return A    // @merge
  else:             B.left ← merge(A, B.left);   return B    // @merge`,
    cpp: `
void split(Node* t, int k, Node*& a, Node*& b) {   // a: keys < k, b: keys >= k
    if (!t) { a = b = nullptr; return; }
    if (t->key < k) { split(t->r, k, t->r, b); a = t; }        // @left
    else            { split(t->l, k, a, t->l); b = t; }        // @right
}
Node* merge(Node* a, Node* b) {
    if (!a || !b) return a ? a : b;
    if (a->pri > b->pri) { a->r = merge(a->r, b); return a; }  // @merge
    b->l = merge(a, b->l); return b;                           // @merge
}`,
    java: `
static Node[] split(Node t, int k) {             // [keys < k, keys >= k]
    if (t == null) return new Node[]{null, null};
    if (t.key < k) { Node[] p = split(t.r, k); t.r = p[0]; return new Node[]{t, p[1]}; }   // @left
    Node[] p = split(t.l, k); t.l = p[1]; return new Node[]{p[0], t};                     // @right
}
static Node merge(Node a, Node b) {
    if (a == null || b == null) return a != null ? a : b;
    if (a.pri > b.pri) { a.r = merge(a.r, b); return a; }      // @merge
    b.l = merge(a, b.l); return b;                             // @merge
}`,
    python: `
def split(t, k):                  # (keys < k, keys >= k)
    if t is None:
        return None, None
    if t.key < k:
        t.r, b = split(t.r, k)    # @left
        return t, b
    a, t.l = split(t.l, k)        # @right
    return a, t

def merge(a, b):
    if a is None or b is None:
        return a or b
    if a.pri > b.pri:
        a.r = merge(a.r, b); return a     # @merge
    b.l = merge(a, b.l); return b         # @merge`,
    js: `
function split(t, k) {            // [keys < k, keys >= k]
  if (!t) return [null, null];
  if (t.key < k) { const [a, b] = split(t.r, k); t.r = a; return [t, b]; }   // @left
  const [a, b] = split(t.l, k); t.l = b; return [a, t];                     // @right
}
function merge(a, b) {
  if (!a || !b) return a || b;
  if (a.pri > b.pri) { a.r = merge(a.r, b); return a; }    // @merge
  b.l = merge(a, b.l); return b;                           // @merge
}`,
    c: `
void split(Node* t, int k, Node** a, Node** b) {   /* a: keys < k, b: keys >= k */
    if (!t) { *a = *b = NULL; return; }
    if (t->key < k) { split(t->r, k, &t->r, b); *a = t; }      // @left
    else            { split(t->l, k, a, &t->l); *b = t; }      // @right
}
Node* merge(Node* a, Node* b) {
    if (!a || !b) return a ? a : b;
    if (a->pri > b->pri) { a->r = merge(a->r, b); return a; }  // @merge
    b->l = merge(a, b->l); return b;                           // @merge
}`,
  },
  run: ({ items, k: k0 }) =>
    trace((t) => {
      const list = pairsKP(items, 9)
      const k = Number(k0)
      if (!Number.isInteger(k)) throw new Error('k must be a whole number.')
      const T = t.tree('treap', { label: 'the treap (priority under each key)', binary: true })
      const nodes = new Map<number, TNode>()
      // Build by inserting in priority order (largest first): a valid treap with these priorities.
      let root: TNode | null = null
      for (const [key, pri] of [...list].sort((x, y) => y[1] - x[1])) {
        const me: TNode = { key, pri, id: T.node(key, `p${pri}`), l: null, r: null }
        nodes.set(key, me)
        if (!root) root = me
        else {
          let cur = root
          for (;;) {
            if (key < cur.key) {
              if (!cur.l) {
                cur.l = me
                break
              }
              cur = cur.l
            } else {
              if (!cur.r) {
                cur.r = me
                break
              }
              cur = cur.r
            }
          }
        }
      }
      const sync = (roots: (TNode | null)[]) => {
        const put = (x: TNode | null) => {
          if (!x) return
          T.setChild(x.id, 0, x.l?.id ?? null)
          T.setChild(x.id, 1, x.r?.id ?? null)
          put(x.l)
          put(x.r)
        }
        T.roots = []
        for (const r of roots) if (r) {
          T.addRoot(r.id)
          put(r)
        }
      }
      sync([root])
      t.step('left', `A treap with ${list.length} keys. Split it at k = ${k}: keys < ${k} to the left part, keys ≥ ${k} to the right part.`, { k })
      const leftSide = new Set<string>()
      const rightSide = new Set<string>()
      const paint = (cur?: TNode) => {
        T.clear()
        for (const id of leftSide) T.role(id, 'found')
        for (const id of rightSide) T.role(id, 'dim')
        if (cur) T.role(cur.id, 'active')
      }
      const mark = (x: TNode | null, set: Set<string>) => {
        if (!x) return
        set.add(x.id)
        mark(x.l, set)
        mark(x.r, set)
      }
      const split = (x: TNode | null): [TNode | null, TNode | null] => {
        if (!x) return [null, null]
        if (x.key < k) {
          leftSide.add(x.id)
          mark(x.l, leftSide)
          paint(x)
          t.step('left', `${x.key} < ${k}: ${x.key} and its whole left subtree go to the left part. Only its right subtree still needs splitting.`, { k, key: x.key })
          const [a, b] = split(x.r)
          x.r = a
          return [x, b]
        }
        rightSide.add(x.id)
        mark(x.r, rightSide)
        paint(x)
        t.step('right', `${x.key} ≥ ${k}: ${x.key} and its whole right subtree go to the right part. Only its left subtree still needs splitting.`, { k, key: x.key })
        const [a, b] = split(x.l)
        x.l = b
        return [a, x]
      }
      const [A, B] = split(root)
      sync([A, B])
      paint()
      t.step('right', `Split done after one walk down a single path: O(height) = O(log n) expected. Left part: keys < ${k}; right part: keys ≥ ${k}. Both are valid treaps.`, { k })
      const merge = (x: TNode | null, y: TNode | null): TNode | null => {
        if (!x || !y) return x ?? y
        if (x.pri > y.pri) {
          T.clear().role(x.id, 'active')
          t.step('merge', `merge: ${x.key} (p${x.pri}) beats ${y.key} (p${y.pri}), so ${x.key} stays on top; merge its right subtree with the rest.`, { key: x.key })
          x.r = merge(x.r, y)
          return x
        }
        T.clear().role(y.id, 'active')
        t.step('merge', `merge: ${y.key} (p${y.pri}) beats ${x.key} (p${x.pri}), so ${y.key} stays on top; merge the rest into its left subtree.`, { key: y.key })
        y.l = merge(x, y.l)
        return y
      }
      root = merge(A, B)
      sync([root])
      T.clear()
      leftSide.clear()
      rightSide.clear()
      t.step('merge', `Merged back into one treap: the same shape as before. Insert, delete, and range operations are all built from split and merge.`, { k })
    }),
}

export const algorithms3 = [adsPersistUpdate, adsPersistKth, adsTreapInsert, adsTreapSplit]
