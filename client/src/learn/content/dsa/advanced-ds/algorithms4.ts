import { trace } from '../../../engine/tracer'
import type { Algorithm, Range } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { drawTree, levelsFor, parentsOf, rtree } from './algorithms1'
import { numsOf } from './algorithms2'
import { nth } from './algorithms3'

/*
 * Advanced data structures, part 4: the k-th ancestor, heavy-light
 * decomposition and centroid decomposition.
 */

/* ───────────────────────── k-th ancestor ───────────────────────── */

export const adsKthAncestor: Algorithm = {
  id: 'ads-kth-ancestor',
  title: 'The k-th ancestor: one jump per 1-bit of k',
  blurb: 'Write k in binary. For each 1-bit, jump by that power of two with the table. 13 = 8 + 4 + 1 is three jumps instead of thirteen steps.',
  legend: { compare: 'table entry used', found: 'the answer' },
  inputs: [
    { name: 'parents', label: 'Parents of nodes 1, 2, …', type: 'string', default: '0,1,2,3,4,5,6,7,8,9,10,11,12,13' },
    { name: 'v', label: 'Node v', type: 'number', default: '14' },
    { name: 'k', label: 'k', type: 'number', default: '11' },
  ],
  random: () => {
    const n = rint(9, 14)
    return { parents: rtree(n), v: String(n - 1), k: String(rint(1, 6)) }
  },
  code: {
    pseudo: `
function kthAncestor(v, k)
  for b ← 0 to LOG − 1                      // @bits
    if bit b of k is 1
      v ← up[b][v]                          // @jump
      if v = none: return none              // @none
  return v                                  // @done`,
    cpp: `
int kthAncestor(int v, int k) {             // -1 if v has fewer than k ancestors
    if (k > depth[v]) return -1;                              // @none
    for (int b = 0; b < LOG; b++)                             // @bits
        if (k >> b & 1) v = up[b][v];                         // @jump
    return v;                                                 // @done
}`,
    java: `
static int kthAncestor(int v, int k) {      // -1 if v has fewer than k ancestors
    if (k > depth[v]) return -1;                              // @none
    for (int b = 0; b < LOG; b++)                             // @bits
        if ((k >> b & 1) == 1) v = up[b][v];                  // @jump
    return v;                                                 // @done
}`,
    python: `
def kth_ancestor(v, k):                     # -1 if v has fewer than k ancestors
    if k > depth[v]:
        return -1                           # @none
    for b in range(LOG):                    # @bits
        if k >> b & 1:
            v = up[b][v]                    # @jump
    return v                                # @done`,
    js: `
function kthAncestor(v, k) {                // -1 if v has fewer than k ancestors
  if (k > depth[v]) return -1;                                // @none
  for (let b = 0; b < LOG; b++)                               // @bits
    if ((k >> b) & 1) v = up[b][v];                           // @jump
  return v;                                                   // @done
}`,
    c: `
int kth_ancestor(int v, int k) {            /* -1 if v has fewer than k ancestors */
    if (k > depth[v]) return -1;                              // @none
    for (int b = 0; b < LOG; b++)                             // @bits
        if (k >> b & 1) v = up[b][v];                         // @jump
    return v;                                                 // @done
}`,
  },
  run: ({ parents, v: v0, k: k0 }) =>
    trace((t) => {
      const par = parentsOf(parents, 16)
      const n = par.length
      let v = Number(v0)
      const k = Number(k0)
      if (!Number.isInteger(v) || v < 0 || v >= n) throw new Error(`v must be a node from 0 to ${n - 1}.`)
      if (!Number.isInteger(k) || k < 0 || k > 99) throw new Error('k must be a whole number from 0 to 99.')
      const { T, ids, depth } = drawTree(t, par)
      const LOG = levelsFor(Math.max(...depth, 1))
      const up: number[][] = [par.map((p, x) => (p < 0 ? x : p))]
      for (let b = 1; b < LOG; b++) up.push(up[b - 1].map((m) => up[b - 1][m]))
      const G = t.grid('up', up.map((r) => r.slice()), {
        label: 'the jump table up[b][v]',
        rowLabels: [...Array(LOG).keys()].map((b) => `${2 ** b} up`),
        colLabels: [...Array(n).keys()].map((x) => `${x}`),
      })
      T.ptr('v', ids[v])
      if (k > depth[v]) {
        t.step('none', `Node ${v} is at depth ${depth[v]}, so it has only ${depth[v]} ancestors: the ${nth(k)} does not exist.`, { v, k })
        return
      }
      t.step('bits', `k = ${k} = ${k.toString(2)} in binary${k ? ` = ${[...Array(LOG).keys()].filter((b) => (k >> b) & 1).map((b) => 2 ** b).reverse().join(' + ')}` : ''}. One table jump per 1-bit.`, { v, k })
      let left = k
      for (let b = 0; b < LOG; b++) {
        if (!((k >> b) & 1)) continue
        const to = up[b][v]
        G.clear().role(b, v, 'compare')
        left -= 2 ** b
        t.step('jump', `Bit ${b} is 1: jump ${2 ** b} up from ${v} to ${to} (up[${b}][${v}]). ${left} more to go.`, { v: to, k: left })
        v = to
        T.ptr('v', ids[v])
      }
      G.clear()
      T.clear().role(ids[v], 'found')
      t.step('done', `The ${nth(k)} ancestor is ${v}, after ${k.toString(2).split('').filter((c) => c === '1').length} jumps instead of ${k} single steps: O(log k).`, { v, k })
    }),
}

/* ───────────────────────── Heavy-light decomposition ───────────────────────── */

interface Hld {
  size: number[]
  heavy: number[]
  head: number[]
  pos: number[]
  order: number[]
}

function hldOf(par: number[], kids: number[][]): Hld {
  const n = par.length
  const size = Array(n).fill(1)
  for (let v = n - 1; v > 0; v--) size[par[v]] += size[v]
  const heavy = kids.map((ks) => (ks.length ? ks.reduce((b, c) => (size[c] > size[b] ? c : b)) : -1))
  const head = Array(n).fill(0)
  const pos = Array(n).fill(0)
  const order: number[] = []
  const walk = (v: number, h: number) => {
    head[v] = h
    pos[v] = order.length
    order.push(v)
    if (heavy[v] >= 0) walk(heavy[v], h)
    for (const c of kids[v]) if (c !== heavy[v]) walk(c, c)
  }
  walk(0, 0)
  return { size, heavy, head, pos, order }
}

export const adsHldBuild: Algorithm = {
  id: 'ads-hld-build',
  title: 'Heavy-light decomposition: chains',
  blurb: 'Each node’s heavy child is the one with the biggest subtree. Following heavy children cuts the tree into chains; numbering each chain in a row makes every chain one stretch of an array.',
  legend: { active: 'current node', compare: 'its heavy child', found: 'placed' },
  inputs: [{ name: 'parents', label: 'Parents of nodes 1, 2, …', type: 'string', default: '0,0,1,1,2,3,3,4,6,6,2,11' }],
  random: () => ({ parents: rtree(rint(9, 13)) }),
  code: {
    pseudo: `
function sizes(v)                   // children first
  size[v] ← 1 + sum of size[c]       // @size
  heavy[v] ← child with the largest size      // @heavy
function decompose(v, h)            // h = head of v's chain
  head[v] ← h; pos[v] ← next free index       // @place
  if heavy[v] exists: decompose(heavy[v], h)  // the chain goes on
  for each other child c: decompose(c, c)     // @newchain`,
    cpp: `
int dfsSize(int v) {
    size[v] = 1; heavy[v] = -1; int best = 0;
    for (int c : kids[v]) {
        size[v] += dfsSize(c);                                    // @size
        if (size[c] > best) { best = size[c]; heavy[v] = c; }     // @heavy
    }
    return size[v];
}
void decompose(int v, int h) {
    head[v] = h; pos[v] = cur++;                                  // @place
    if (heavy[v] != -1) decompose(heavy[v], h);
    for (int c : kids[v]) if (c != heavy[v]) decompose(c, c);     // @newchain
}`,
    java: `
static int dfsSize(int v) {
    size[v] = 1; heavy[v] = -1; int best = 0;
    for (int c : kids[v]) {
        size[v] += dfsSize(c);                                    // @size
        if (size[c] > best) { best = size[c]; heavy[v] = c; }     // @heavy
    }
    return size[v];
}
static void decompose(int v, int h) {
    head[v] = h; pos[v] = cur++;                                  // @place
    if (heavy[v] != -1) decompose(heavy[v], h);
    for (int c : kids[v]) if (c != heavy[v]) decompose(c, c);     // @newchain
}`,
    python: `
def dfs_size(v):
    size[v], heavy[v], best = 1, -1, 0
    for c in kids[v]:
        size[v] += dfs_size(c)                # @size
        if size[c] > best:
            best, heavy[v] = size[c], c       # @heavy
    return size[v]

def decompose(v, h):
    global cur
    head[v], pos[v] = h, cur; cur += 1        # @place
    if heavy[v] != -1:
        decompose(heavy[v], h)
    for c in kids[v]:
        if c != heavy[v]:
            decompose(c, c)                   # @newchain`,
    js: `
function dfsSize(v) {
  size[v] = 1; heavy[v] = -1; let best = 0;
  for (const c of kids[v]) {
    size[v] += dfsSize(c);                                        // @size
    if (size[c] > best) { best = size[c]; heavy[v] = c; }         // @heavy
  }
  return size[v];
}
function decompose(v, h) {
  head[v] = h; pos[v] = cur++;                                    // @place
  if (heavy[v] !== -1) decompose(heavy[v], h);
  for (const c of kids[v]) if (c !== heavy[v]) decompose(c, c);   // @newchain
}`,
    c: `
int dfs_size(int v) {
    size[v] = 1; heavy[v] = -1; int best = 0;
    for (int i = 0; i < nk[v]; i++) {
        int c = kids[v][i];
        size[v] += dfs_size(c);                                   // @size
        if (size[c] > best) { best = size[c]; heavy[v] = c; }     // @heavy
    }
    return size[v];
}
void decompose(int v, int h) {
    head[v] = h; pos[v] = cur++;                                  // @place
    if (heavy[v] != -1) decompose(heavy[v], h);
    for (int i = 0; i < nk[v]; i++)
        if (kids[v][i] != heavy[v]) decompose(kids[v][i], kids[v][i]);   // @newchain
}`,
  },
  run: ({ parents }) =>
    trace((t) => {
      const par = parentsOf(parents, 14)
      const n = par.length
      const { T, ids, kids } = drawTree(t, par)
      const h = hldOf(par, kids)
      // Sizes, children first (reverse node order works: every parent has a smaller number).
      for (let v = n - 1; v >= 0; v--) {
        T.note(ids[v], `size ${h.size[v]}`)
        T.clear().role(ids[v], 'active')
        if (kids[v].length) {
          t.step('size', `size(${v}) = 1 + ${kids[v].map((c) => h.size[c]).join(' + ')} = ${h.size[v]}.`, { v, size: h.size[v] })
        } else if (v === n - 1) {
          t.step('size', `Count subtree sizes from the leaves up. Leaves like ${v} have size 1.`, { v, size: 1 })
        }
      }
      for (let v = 0; v < n; v++) {
        if (h.heavy[v] < 0) continue
        T.clear().role(ids[v], 'active').role(ids[h.heavy[v]], 'compare')
        T.edgeRole(ids[v], ids[h.heavy[v]], 'active')
        t.step('heavy', `Node ${v}: its biggest child is ${h.heavy[v]} (size ${h.size[h.heavy[v]]}${kids[v].length > 1 ? `, others ${kids[v].filter((c) => c !== h.heavy[v]).map((c) => h.size[c]).join(', ')}` : ''}). The edge ${v}–${h.heavy[v]} is heavy.`, { v, heavy: h.heavy[v] })
      }
      const heavyEdges = () => {
        T.edgeRoles = {}
        for (let v = 0; v < n; v++) if (h.heavy[v] >= 0) T.edgeRole(ids[v], ids[h.heavy[v]], 'done')
      }
      const A = t.array('base', Array(n).fill(null), { label: 'the base array: pos → node' })
      const chains: Range[] = []
      let start = 0
      h.order.forEach((v, i) => {
        A.set(i, v)
        heavyEdges()
        T.clear()
        for (let j = 0; j < i; j++) T.role(ids[h.order[j]], 'found')
        T.role(ids[v], 'active')
        A.clear().role(i, 'found')
        const newChain = h.head[v] === v
        if (newChain && i > 0) {
          chains.push({ from: start, to: i - 1, role: 'dim', label: `chain of ${h.order[start]}` })
          start = i
        }
        A.range(chains)
        t.step(newChain ? 'newchain' : 'place', newChain ? `Node ${v} starts a new chain (it is ${v === 0 ? 'the root' : 'a light child'}). It gets position ${i}.` : `Node ${v} continues the chain of ${h.head[v]} through a heavy edge: position ${i}, right after its parent.`, { v, pos: i, head: h.head[v] })
      })
      chains.push({ from: start, to: n - 1, role: 'dim', label: `chain of ${h.order[start]}` })
      A.range(chains)
      A.clear()
      T.clear()
      heavyEdges()
      t.step('place', `${chains.length} chains, each one stretch of the array. Going down a light edge at least halves the subtree size, so any path crosses O(log n) chains.`, { chains: chains.length })
    }),
}

export const adsHldQuery: Algorithm = {
  id: 'ads-hld-query',
  title: 'Heavy-light decomposition: a path query',
  blurb: 'To sum the values on the path u–v, repeatedly take the node whose chain head is deeper, add its whole stretch of the chain in one range query, and jump above the chain.',
  legend: { compare: 'u and v', found: 'already added' },
  inputs: [
    { name: 'parents', label: 'Parents of nodes 1, 2, …', type: 'string', default: '0,0,1,1,2,3,3,4,6,6,2,11' },
    { name: 'vals', label: 'Value of each node', type: 'array', default: '4,2,7,1,3,5,8,2,6,1,9,3,2' },
    { name: 'u', label: 'u', type: 'number', default: '9' },
    { name: 'v', label: 'v', type: 'number', default: '12' },
  ],
  random: () => {
    const n = rint(9, 13)
    return { parents: rtree(n), vals: Array.from({ length: n }, () => rint(1, 9)).join(','), u: String(rint(1, n - 1)), v: String(rint(1, n - 1)) }
  },
  code: {
    pseudo: `
function pathSum(u, v)
  s ← 0
  while head[u] ≠ head[v]
    if depth[head[u]] < depth[head[v]]: swap u, v     // @pick
    s += rangeSum(pos[head[u]], pos[u])               // @chain
    u ← parent[head[u]]
  if depth[u] > depth[v]: swap u, v
  s += rangeSum(pos[u], pos[v])                       // @last
  return s                                            // @done`,
    cpp: `
long long pathSum(int u, int v) {
    long long s = 0;
    while (head[u] != head[v]) {
        if (depth[head[u]] < depth[head[v]]) swap(u, v);         // @pick
        s += seg.query(pos[head[u]], pos[u]);                    // @chain
        u = parent[head[u]];
    }
    if (depth[u] > depth[v]) swap(u, v);
    s += seg.query(pos[u], pos[v]);                              // @last
    return s;                                                    // @done
}`,
    java: `
static long pathSum(int u, int v) {
    long s = 0;
    while (head[u] != head[v]) {
        if (depth[head[u]] < depth[head[v]]) { int t = u; u = v; v = t; }   // @pick
        s += seg.query(pos[head[u]], pos[u]);                    // @chain
        u = parent[head[u]];
    }
    if (depth[u] > depth[v]) { int t = u; u = v; v = t; }
    s += seg.query(pos[u], pos[v]);                              // @last
    return s;                                                    // @done
}`,
    python: `
def path_sum(u, v):
    s = 0
    while head[u] != head[v]:
        if depth[head[u]] < depth[head[v]]:
            u, v = v, u                                 # @pick
        s += seg.query(pos[head[u]], pos[u])            # @chain
        u = parent[head[u]]
    if depth[u] > depth[v]:
        u, v = v, u
    s += seg.query(pos[u], pos[v])                      # @last
    return s                                            # @done`,
    js: `
function pathSum(u, v) {
  let s = 0;
  while (head[u] !== head[v]) {
    if (depth[head[u]] < depth[head[v]]) [u, v] = [v, u];        // @pick
    s += seg.query(pos[head[u]], pos[u]);                        // @chain
    u = parent[head[u]];
  }
  if (depth[u] > depth[v]) [u, v] = [v, u];
  s += seg.query(pos[u], pos[v]);                                // @last
  return s;                                                      // @done
}`,
    c: `
long long path_sum(int u, int v) {
    long long s = 0;
    while (head[u] != head[v]) {
        if (depth[head[u]] < depth[head[v]]) { int t = u; u = v; v = t; }   // @pick
        s += seg_query(pos[head[u]], pos[u]);                    // @chain
        u = parent[head[u]];
    }
    if (depth[u] > depth[v]) { int t = u; u = v; v = t; }
    s += seg_query(pos[u], pos[v]);                              // @last
    return s;                                                    // @done
}`,
  },
  run: ({ parents, vals, u: u0, v: v0 }) =>
    trace((t) => {
      const par = parentsOf(parents, 14)
      const n = par.length
      const val = numsOf(vals, 'Values', 14, 0, 99)
      if (val.length !== n) throw new Error(`Give exactly one value per node (${n} values).`)
      let u = Number(u0)
      let v = Number(v0)
      for (const [x, name] of [[u, 'u'], [v, 'v']] as const)
        if (!Number.isInteger(x) || x < 0 || x >= n) throw new Error(`${name} must be a node from 0 to ${n - 1}.`)
      const { T, ids, kids, depth } = drawTree(t, par)
      ids.forEach((id, x) => T.note(id, `val ${val[x]}`))
      const h = hldOf(par, kids)
      for (let x = 0; x < n; x++) if (h.heavy[x] >= 0) T.edgeRole(ids[x], ids[h.heavy[x]], 'done')
      const A = t.array('base', h.order.map((x) => val[x]), { label: 'values in base-array order (pos 0, 1, …)' })
      const added: Range[] = []
      const show = () => {
        A.range(added)
        T.ptr('u', ids[u]).ptr('v', ids[v])
      }
      show()
      let s = 0
      t.step('pick', `Sum the values on the path ${u}–${v}. Heavy edges are drawn quietly; each chain is one stretch of the array below.`, { u, v, sum: s })
      while (h.head[u] !== h.head[v]) {
        if (depth[h.head[u]] < depth[h.head[v]]) [u, v] = [v, u]
        show()
        T.clear().role(ids[u], 'compare').role(ids[v], 'compare')
        t.step('pick', `Chains differ (head ${h.head[u]} and head ${h.head[v]}). Node ${u}’s chain head ${h.head[u]} is deeper, so move ${u}.`, { u, v, sum: s })
        const lo = h.pos[h.head[u]]
        const hi = h.pos[u]
        const part = h.order.slice(lo, hi + 1).reduce((x, y) => x + val[y], 0)
        s += part
        added.push({ from: lo, to: hi, role: 'found', label: `+${part}` })
        for (let p = lo; p <= hi; p++) T.role(ids[h.order[p]], 'found')
        A.range(added)
        t.step('chain', `Add positions ${lo}..${hi} (nodes ${h.order.slice(lo, hi + 1).join(', ')}) in one range query: +${part}, sum ${s}. Then jump above the chain to ${par[h.head[u]]}.`, { u, v, sum: s })
        u = par[h.head[u]]
      }
      if (depth[u] > depth[v]) [u, v] = [v, u]
      show()
      const lo = h.pos[u]
      const hi = h.pos[v]
      const part = h.order.slice(lo, hi + 1).reduce((x, y) => x + val[y], 0)
      s += part
      added.push({ from: lo, to: hi, role: 'found', label: `+${part}` })
      T.clear()
      for (const r of added) for (let p = r.from; p <= r.to; p++) T.role(ids[h.order[p]], 'found')
      A.range(added)
      t.step('last', `${u} and ${v} are on one chain now: add positions ${lo}..${hi} (+${part}). Sum ${s}.`, { u, v, sum: s })
      T.ptr('u', null).ptr('v', null)
      t.step('done', `The path sum is ${s}, from ${added.length} range queries. O(log n) chains, each an O(log n) segment-tree query: O(log² n).`, { sum: s })
    }),
}

/* ───────────────────────── Centroid decomposition ───────────────────────── */

export const adsCentroid: Algorithm = {
  id: 'ads-centroid',
  title: 'Centroid decomposition',
  blurb: 'A centroid is a node whose removal leaves pieces of at most half the size. Remove it, then decompose each piece the same way. The centroids form a tree of depth O(log n).',
  legend: { active: 'checking', found: 'centroid', dim: 'already removed' },
  inputs: [{ name: 'parents', label: 'Parents of nodes 1, 2, …', type: 'string', default: '0,1,2,3,4,5,3,7,0,9' }],
  random: () => ({ parents: rtree(rint(9, 12)) }),
  code: {
    pseudo: `
function decompose(component, parentCentroid)
  compute subtree sizes inside the component        // @sizes
  c ← a node whose pieces all have size ≤ |component| / 2   // @centroid
  link c under parentCentroid in the centroid tree   // @link
  remove c
  for each remaining piece: decompose(piece, c)`,
    cpp: `
int calcSize(int v, int p) {
    sz[v] = 1;
    for (int c : adj[v]) if (c != p && !removed[c]) sz[v] += calcSize(c, v);
    return sz[v];                                                    // @sizes
}
int findCentroid(int v, int p, int total) {
    for (int c : adj[v])
        if (c != p && !removed[c] && sz[c] > total / 2) return findCentroid(c, v, total);
    return v;                                                        // @centroid
}
void decompose(int v, int parentC) {
    int c = findCentroid(v, -1, calcSize(v, -1));
    cpar[c] = parentC; removed[c] = true;                            // @link
    for (int x : adj[c]) if (!removed[x]) decompose(x, c);
}`,
    java: `
static int calcSize(int v, int p) {
    sz[v] = 1;
    for (int c : adj[v]) if (c != p && !removed[c]) sz[v] += calcSize(c, v);
    return sz[v];                                                    // @sizes
}
static int findCentroid(int v, int p, int total) {
    for (int c : adj[v])
        if (c != p && !removed[c] && sz[c] > total / 2) return findCentroid(c, v, total);
    return v;                                                        // @centroid
}
static void decompose(int v, int parentC) {
    int c = findCentroid(v, -1, calcSize(v, -1));
    cpar[c] = parentC; removed[c] = true;                            // @link
    for (int x : adj[c]) if (!removed[x]) decompose(x, c);
}`,
    python: `
def calc_size(v, p):
    sz[v] = 1
    for c in adj[v]:
        if c != p and not removed[c]:
            sz[v] += calc_size(c, v)
    return sz[v]                                          # @sizes

def find_centroid(v, p, total):
    for c in adj[v]:
        if c != p and not removed[c] and sz[c] > total // 2:
            return find_centroid(c, v, total)
    return v                                              # @centroid

def decompose(v, parent_c):
    c = find_centroid(v, -1, calc_size(v, -1))
    cpar[c] = parent_c; removed[c] = True                 # @link
    for x in adj[c]:
        if not removed[x]:
            decompose(x, c)`,
    js: `
function calcSize(v, p) {
  sz[v] = 1;
  for (const c of adj[v]) if (c !== p && !removed[c]) sz[v] += calcSize(c, v);
  return sz[v];                                                      // @sizes
}
function findCentroid(v, p, total) {
  for (const c of adj[v])
    if (c !== p && !removed[c] && sz[c] > total / 2) return findCentroid(c, v, total);
  return v;                                                          // @centroid
}
function decompose(v, parentC) {
  const c = findCentroid(v, -1, calcSize(v, -1));
  cpar[c] = parentC; removed[c] = true;                              // @link
  for (const x of adj[c]) if (!removed[x]) decompose(x, c);
}`,
    c: `
int calc_size(int v, int p) {
    sz[v] = 1;
    for (int i = 0; i < deg[v]; i++) { int c = adj[v][i]; if (c != p && !removed[c]) sz[v] += calc_size(c, v); }
    return sz[v];                                                    // @sizes
}
int find_centroid(int v, int p, int total) {
    for (int i = 0; i < deg[v]; i++) {
        int c = adj[v][i];
        if (c != p && !removed[c] && sz[c] > total / 2) return find_centroid(c, v, total);
    }
    return v;                                                        // @centroid
}
void decompose(int v, int parent_c) {
    int c = find_centroid(v, -1, calc_size(v, -1));
    cpar[c] = parent_c; removed[c] = 1;                              // @link
    for (int i = 0; i < deg[c]; i++) if (!removed[adj[c][i]]) decompose(adj[c][i], c);
}`,
  },
  run: ({ parents }) =>
    trace((t) => {
      const par = parentsOf(parents, 14)
      const n = par.length
      const { T, ids } = drawTree(t, par, 'the tree')
      const adj: number[][] = par.map(() => [])
      par.forEach((p, v) => {
        if (p >= 0) {
          adj[p].push(v)
          adj[v].push(p)
        }
      })
      const C = t.tree('ctree', { label: 'the centroid tree' })
      const cid = new Map<number, string>()
      const removed = Array(n).fill(false)
      const sz = Array(n).fill(0)
      const calc = (v: number, p: number): number => {
        sz[v] = 1
        for (const c of adj[v]) if (c !== p && !removed[c]) sz[v] += calc(c, v)
        return sz[v]
      }
      const paintRemoved = () => {
        T.clear()
        for (let x = 0; x < n; x++) if (removed[x]) T.role(ids[x], 'dim')
      }
      let depthMax = 0
      const decompose = (start: number, parentC: number, level: number) => {
        const total = calc(start, -1)
        const comp: number[] = []
        const collect = (v: number, p: number) => {
          comp.push(v)
          for (const c of adj[v]) if (c !== p && !removed[c]) collect(c, v)
        }
        collect(start, -1)
        paintRemoved()
        for (const x of comp) T.note(ids[x], `${sz[x]}`)
        if (total > 1) t.step('sizes', `A piece of ${total} node${total > 1 ? 's' : ''} (${comp.join(', ')}). Count subtree sizes inside it, rooted at ${start}.`, { piece: total })
        let v = start
        let p = -1
        for (;;) {
          const big = adj[v].find((c) => c !== p && !removed[c] && sz[c] > total / 2)
          if (big === undefined) break
          paintRemoved()
          T.role(ids[v], 'active')
          t.step('centroid', `At ${v}: the part under ${big} has ${sz[big]} > ${total}/2 nodes, so the centroid is that way. Step to ${big}.`, { piece: total })
          p = v
          v = big
        }
        removed[v] = true
        depthMax = Math.max(depthMax, level)
        const id = C.node(v)
        cid.set(v, id)
        if (parentC < 0) C.setRoot(id)
        else C.addChild(cid.get(parentC)!, id)
        for (const x of comp) T.note(ids[x], null)
        paintRemoved()
        T.role(ids[v], 'found')
        C.clear().role(id, 'found')
        const half = Math.floor(total / 2)
        const where = parentC < 0 ? 'as the root' : `under ${parentC}`
        t.step(
          'link',
          total === 1
            ? `${v} is alone in its piece, so it is its own centroid: it goes into the centroid tree ${where}.`
            : `${v} is a centroid: every piece left after removing it has at most ${half} node${half === 1 ? '' : 's'}. It goes into the centroid tree ${where}; then each piece is decomposed alone.`,
          { centroid: v, level },
        )
        for (const x of adj[v]) if (!removed[x]) decompose(x, v, level + 1)
      }
      decompose(0, -1, 0)
      paintRemoved()
      C.clear()
      t.step('link', `Every node was a centroid once. Each level at least halves the piece size, so the centroid tree has depth ${depthMax} ≤ log₂ ${n}, and building it costs O(n log n).`, { depth: depthMax })
    }),
}

export const algorithms4 = [adsKthAncestor, adsHldBuild, adsHldQuery, adsCentroid]
