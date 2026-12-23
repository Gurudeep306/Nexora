import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Advanced data structures, part 1: binary lifting (the jump table and LCA).
 */

/** A rooted tree given as the parent of nodes 1, 2, … (node 0 is the root). */
export function parentsOf(raw: unknown, max = 14): number[] {
  const parts = String(raw ?? '').split(/[\s,]+/).filter(Boolean)
  if (!parts.length) throw new Error('Give the parent of node 1, node 2, … (node 0 is the root).')
  if (parts.length + 1 > max) throw new Error(`At most ${max} nodes here, so every step stays visible.`)
  const par = [-1]
  parts.forEach((p, i) => {
    const x = Number(p)
    if (!Number.isInteger(x) || x < 0 || x > i) throw new Error(`The parent of node ${i + 1} must be a node from 0 to ${i} (an earlier node).`)
    par.push(x)
  })
  return par
}

/** A random tree as a parent list (each node hangs under an earlier one). */
export const rtree = (n: number) => Array.from({ length: n - 1 }, (_, i) => rint(Math.max(0, i - 3), i)).join(',')

/** Draw the tree; returns the node ids by number, the depths and the children lists. */
export function drawTree(t: { tree: (id: string, o?: { label?: string }) => any }, par: number[], label = 'the tree') {
  const T = t.tree('tree', { label })
  const ids = par.map((_, v) => T.node(v))
  T.setRoot(ids[0])
  const kids: number[][] = par.map(() => [])
  par.forEach((p, v) => {
    if (p >= 0) {
      T.addChild(ids[p], ids[v])
      kids[p].push(v)
    }
  })
  const depth = par.map(() => 0)
  for (let v = 1; v < par.length; v++) depth[v] = depth[par[v]] + 1
  return { T, ids, kids, depth }
}

/** Rows of the jump table needed so that 2^(LOG−1) ≥ the deepest depth. */
export const levelsFor = (maxDepth: number) => Math.max(1, Math.floor(Math.log2(Math.max(1, maxDepth))) + 1)

/* ───────────────────────── The jump table ───────────────────────── */

export const adsLiftTable: Algorithm = {
  id: 'ads-lift-table',
  title: 'Binary lifting: the jump table',
  blurb: 'up[k][v] is the ancestor 2ᵏ steps above v. Each row is built from the row above it: two jumps of 2ᵏ⁻¹ make one jump of 2ᵏ.',
  legend: { write: 'being filled', compare: 'the two half-jumps', found: 'filled' },
  inputs: [{ name: 'parents', label: 'Parents of nodes 1, 2, …', type: 'string', default: '0,0,1,1,2,3,3,6,6' }],
  random: () => ({ parents: rtree(rint(7, 11)) }),
  code: {
    pseudo: `
function build(parent, n)
  for v ← 0 to n − 1: up[0][v] ← parent[v]   // @init
  for k ← 1 to LOG − 1
    for v ← 0 to n − 1
      mid ← up[k − 1][v]                     // 2^(k−1) steps up
      up[k][v] ← up[k − 1][mid]              // @fill
  // every jump of 2^k is two jumps of 2^(k−1)   // @done`,
    cpp: `
void build(const vector<int>& parent) {          // parent[root] = root
    int n = parent.size();
    up.assign(LOG, vector<int>(n));
    for (int v = 0; v < n; v++) up[0][v] = parent[v];              // @init
    for (int k = 1; k < LOG; k++)
        for (int v = 0; v < n; v++) up[k][v] = up[k - 1][up[k - 1][v]];  // @fill
}                                                                   // @done`,
    java: `
static void build(int[] parent) {                // parent[root] = root
    int n = parent.length;
    up = new int[LOG][n];
    for (int v = 0; v < n; v++) up[0][v] = parent[v];              // @init
    for (int k = 1; k < LOG; k++)
        for (int v = 0; v < n; v++) up[k][v] = up[k - 1][up[k - 1][v]];  // @fill
}                                                                   // @done`,
    python: `
def build(parent):                       # parent[root] = root
    n = len(parent)
    up = [parent[:]]                     # @init
    for k in range(1, LOG):
        prev = up[-1]
        up.append([prev[prev[v]] for v in range(n)])   # @fill
    return up                            # @done`,
    js: `
function build(parent) {                 // parent[root] = root
  const up = [parent.slice()];           // @init
  for (let k = 1; k < LOG; k++) {
    const prev = up[k - 1];
    up.push(prev.map((mid) => prev[mid]));   // @fill
  }
  return up;                             // @done
}`,
    c: `
void build(const int* parent, int n) {   /* parent[root] = root */
    for (int v = 0; v < n; v++) up[0][v] = parent[v];              // @init
    for (int k = 1; k < LOG; k++)
        for (int v = 0; v < n; v++) up[k][v] = up[k - 1][up[k - 1][v]];  // @fill
}                                                                   // @done`,
  },
  run: ({ parents }) =>
    trace((t) => {
      const par = parentsOf(parents, 12)
      const n = par.length
      const { T, ids, depth } = drawTree(t, par)
      const LOG = levelsFor(Math.max(...depth))
      const up: number[][] = [par.map((p, v) => (p < 0 ? v : p))]
      const rows: (number | null)[][] = [up[0].slice(), ...Array.from({ length: LOG - 1 }, () => Array(n).fill(null))]
      const G = t.grid('up', rows, {
        label: 'up[k][v]: the node 2ᵏ steps above v (the root points to itself)',
        rowLabels: [...Array(LOG).keys()].map((k) => `k=${k} (${2 ** k} up)`),
        colLabels: [...Array(n).keys()].map((v) => `v=${v}`),
      })
      for (let v = 0; v < n; v++) G.role(0, v, 'found')
      t.step('init', `Row 0 is just the parent of each node: one step up. The deepest node is at depth ${Math.max(...depth)}, so ${LOG} row${LOG > 1 ? 's' : ''} (jumps of 1${LOG > 1 ? `…${2 ** (LOG - 1)}` : ''}) are enough.`, { LOG })
      for (let k = 1; k < LOG; k++) {
        up.push(Array(n).fill(0))
        for (let v = 0; v < n; v++) {
          const mid = up[k - 1][v]
          const to = up[k - 1][mid]
          up[k][v] = to
          G.rows[k][v] = to
          G.clear()
          for (let kk = 0; kk < k; kk++) for (let x = 0; x < n; x++) G.role(kk, x, 'found')
          for (let x = 0; x < v; x++) G.role(k, x, 'found')
          G.role(k - 1, v, 'compare').role(k - 1, mid, 'compare').role(k, v, 'write')
          T.ptr('v', ids[v]).ptr('mid', mid !== v ? ids[mid] : null).ptr('to', to !== mid ? ids[to] : null)
          t.step(
            'fill',
            `up[${k}][${v}]: ${2 ** (k - 1)} up from ${v} is ${mid}, and ${2 ** (k - 1)} more up from ${mid} is ${to}. So ${2 ** k} up from ${v} is ${to}${to === 0 && depth[v] < 2 ** k ? ' (it would pass the root, so it stops there)' : ''}.`,
            { k, v, mid, to },
          )
        }
      }
      G.clear()
      for (let k = 0; k < LOG; k++) for (let v = 0; v < n; v++) G.role(k, v, 'found')
      T.ptr('v', null).ptr('mid', null).ptr('to', null)
      t.step('done', `The table has ${LOG} × ${n} entries, each found in O(1) from the row above: O(n log n) time and memory.`, { LOG })
    }),
}

/* ───────────────────────── LCA by binary lifting ───────────────────────── */

export const adsLca: Algorithm = {
  id: 'ads-lca',
  title: 'Lowest common ancestor by binary lifting',
  blurb: 'Lift the deeper node to the same depth, then jump both up by the largest power of two that keeps them apart.',
  legend: { compare: 'the two jump targets', found: 'the answer' },
  inputs: [
    { name: 'parents', label: 'Parents of nodes 1, 2, …', type: 'string', default: '0,0,1,1,2,3,3,6,6,4,10,11' },
    { name: 'u', label: 'u', type: 'number', default: '9' },
    { name: 'v', label: 'v', type: 'number', default: '12' },
  ],
  random: () => {
    const n = rint(8, 12)
    return { parents: rtree(n), u: String(rint(1, n - 1)), v: String(rint(1, n - 1)) }
  },
  code: {
    pseudo: `
function lca(u, v)
  if depth[u] < depth[v]: swap u, v
  diff ← depth[u] − depth[v]                 // @depth
  for k ← 0 to LOG − 1
    if bit k of diff is 1: u ← up[k][u]      // @lift
  if u = v: return u                         // @same
  for k ← LOG − 1 down to 0
    if up[k][u] ≠ up[k][v]                   // @try
      u ← up[k][u]; v ← up[k][v]             // @jump
    // else the jump would reach a common ancestor   // @skip
  return up[0][u]                            // @done`,
    cpp: `
int lca(int u, int v) {
    if (depth[u] < depth[v]) swap(u, v);
    int diff = depth[u] - depth[v];                       // @depth
    for (int k = 0; k < LOG; k++)
        if (diff >> k & 1) u = up[k][u];                  // @lift
    if (u == v) return u;                                 // @same
    for (int k = LOG - 1; k >= 0; k--)
        if (up[k][u] != up[k][v]) {                       // @try
            u = up[k][u]; v = up[k][v];                   // @jump
        }                                                 // @skip
    return up[0][u];                                      // @done
}`,
    java: `
static int lca(int u, int v) {
    if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
    int diff = depth[u] - depth[v];                       // @depth
    for (int k = 0; k < LOG; k++)
        if ((diff >> k & 1) == 1) u = up[k][u];           // @lift
    if (u == v) return u;                                 // @same
    for (int k = LOG - 1; k >= 0; k--)
        if (up[k][u] != up[k][v]) {                       // @try
            u = up[k][u]; v = up[k][v];                   // @jump
        }                                                 // @skip
    return up[0][u];                                      // @done
}`,
    python: `
def lca(u, v):
    if depth[u] < depth[v]:
        u, v = v, u
    diff = depth[u] - depth[v]                 # @depth
    for k in range(LOG):
        if diff >> k & 1:
            u = up[k][u]                       # @lift
    if u == v:
        return u                               # @same
    for k in range(LOG - 1, -1, -1):
        if up[k][u] != up[k][v]:               # @try
            u, v = up[k][u], up[k][v]          # @jump
        # else: skip, it would overshoot      # @skip
    return up[0][u]                            # @done`,
    js: `
function lca(u, v) {
  if (depth[u] < depth[v]) [u, v] = [v, u];
  const diff = depth[u] - depth[v];            // @depth
  for (let k = 0; k < LOG; k++)
    if ((diff >> k) & 1) u = up[k][u];         // @lift
  if (u === v) return u;                       // @same
  for (let k = LOG - 1; k >= 0; k--)
    if (up[k][u] !== up[k][v]) {               // @try
      u = up[k][u]; v = up[k][v];              // @jump
    }                                          // @skip
  return up[0][u];                             // @done
}`,
    c: `
int lca(int u, int v) {
    if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
    int diff = depth[u] - depth[v];                       // @depth
    for (int k = 0; k < LOG; k++)
        if (diff >> k & 1) u = up[k][u];                  // @lift
    if (u == v) return u;                                 // @same
    for (int k = LOG - 1; k >= 0; k--)
        if (up[k][u] != up[k][v]) {                       // @try
            u = up[k][u]; v = up[k][v];                   // @jump
        }                                                 // @skip
    return up[0][u];                                      // @done
}`,
  },
  run: ({ parents, u: u0, v: v0 }) =>
    trace((t) => {
      const par = parentsOf(parents, 14)
      const n = par.length
      let u = Number(u0)
      let v = Number(v0)
      for (const [x, name] of [[u, 'u'], [v, 'v']] as const)
        if (!Number.isInteger(x) || x < 0 || x >= n) throw new Error(`${name} must be a node from 0 to ${n - 1}.`)
      const { T, ids, depth } = drawTree(t, par)
      ids.forEach((id, x) => T.note(id, `d${depth[x]}`))
      const LOG = levelsFor(Math.max(...depth))
      const up: number[][] = [par.map((p, x) => (p < 0 ? x : p))]
      for (let k = 1; k < LOG; k++) up.push(up[k - 1].map((m) => up[k - 1][m]))
      const G = t.grid('up', up.map((r) => r.slice()), {
        label: 'the jump table up[k][v]',
        rowLabels: [...Array(LOG).keys()].map((k) => `${2 ** k} up`),
        colLabels: [...Array(n).keys()].map((x) => `${x}`),
      })
      const at = () => {
        T.ptr('u', ids[u]).ptr('v', u === v ? null : ids[v])
      }
      if (depth[u] < depth[v]) [u, v] = [v, u]
      const diff = depth[u] - depth[v]
      at()
      t.step('depth', `Node ${u} is at depth ${depth[u]} and node ${v} at depth ${depth[v]}. First lift ${u} up by ${diff} = ${diff ? diff.toString(2) : '0'} in binary, one power of two per 1-bit.`, { u, v, diff })
      for (let k = 0; k < LOG; k++) {
        if (!((diff >> k) & 1)) continue
        const to = up[k][u]
        G.clear().role(k, u, 'compare')
        t.step('lift', `Bit ${k} of ${diff} is 1: jump ${2 ** k} up from ${u} to ${to} (up[${k}][${u}]).`, { u, v, k })
        u = to
        at()
      }
      G.clear()
      if (u === v) {
        T.clear().role(ids[u], 'found')
        t.step('same', `Now both are at node ${u}: the deeper node was a descendant of the other, so the LCA is ${u}.`, { u, v, lca: u })
        return
      }
      t.step('same', `Same depth ${depth[u]}, different nodes (${u} and ${v}). Now jump both together, biggest jumps first.`, { u, v })
      for (let k = LOG - 1; k >= 0; k--) {
        const a = up[k][u]
        const b = up[k][v]
        G.clear().role(k, u, 'compare').role(k, v, 'compare')
        if (a !== b) {
          t.step('try', `Jump ${2 ** k}: ${u} would go to ${a} and ${v} to ${b}. Different nodes, so the LCA is still above them: take the jump.`, { u, v, k })
          u = a
          v = b
          at()
          t.step('jump', `Both jumped ${2 ** k} up: now u = ${u}, v = ${v}.`, { u, v, k })
        } else {
          t.step('skip', `Jump ${2 ** k}: both would land on ${a}, a common ancestor, maybe too high. Do not jump.`, { u, v, k })
        }
      }
      const ans = up[0][u]
      G.clear()
      T.clear().role(ids[ans], 'found')
      t.step('done', `u = ${u} and v = ${v} are now just below the meeting point: their parent ${ans} is the LCA. O(log n) jumps.`, { u, v, lca: ans })
    }),
}

export const algorithms1 = [adsLiftTable, adsLca]
