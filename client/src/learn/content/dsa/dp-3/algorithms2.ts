import { trace, type Tracer } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { need, nums } from './algorithms1'

/*
 * Dynamic programming III, part 2: DP on trees (independent set, diameter,
 * rerooting) and DP on DAGs (longest path in topological order, counting
 * paths with memoised search). The node being worked out is current; the one
 * or two values it reads are compared; finished nodes settle.
 */

/** Parents of nodes 1 … n − 1, each smaller than its node, so node 0 is the root. */
function readTree(parents: unknown, lo: number, hi: number) {
  const p = nums(parents)
  const n = p.length + 1
  need(n >= lo && n <= hi, `Parents: give ${lo - 1} to ${hi - 1} numbers (the parent of node 1, node 2, …).`)
  p.forEach((x, i) => need(Number.isInteger(x) && x >= 0 && x <= i, `The parent of node ${i + 1} must be a node from 0 to ${i}.`))
  const kids: number[][] = Array.from({ length: n }, () => [])
  p.forEach((x, i) => kids[x].push(i + 1))
  need(kids.every((k) => k.length <= 3), 'Give each node at most 3 children, so the tree fits on screen.')
  return { n, par: [-1, ...p], kids }
}

/** A random tree: each new node hangs under an earlier one with room left. */
function randomParents(n: number) {
  const cnt = Array(n).fill(0) as number[]
  const out: number[] = []
  for (let i = 1; i < n; i++) {
    let p = rint(Math.max(0, i - 3), i - 1)
    while (cnt[p] >= 2) p = rint(0, i - 1)
    cnt[p]++
    out.push(p)
  }
  return out.join(' ')
}

/** Draw the tree with node labels; returns the node id for each index. */
function drawTree(t: Tracer, id: string, label: string, n: number, kids: number[][], name: (u: number) => string | number) {
  const T = t.tree(id, { label })
  const ids = Array.from({ length: n }, (_, u) => T.node(name(u)))
  T.setRoot(ids[0])
  for (let u = 0; u < n; u++) for (const c of kids[u]) T.addChild(ids[u], ids[c])
  return { T, ids }
}

function postOrder(kids: number[][]) {
  const out: number[] = []
  const go = (u: number) => {
    for (const c of kids[u]) go(c)
    out.push(u)
  }
  go(0)
  return out
}

function preOrder(kids: number[][]) {
  const out: number[] = []
  const go = (u: number) => {
    out.push(u)
    for (const c of kids[u]) go(c)
  }
  go(0)
  return out
}

/* ───────────────────────── 1. Independent set on a tree ───────────────────────── */

export const dp3TreeMis: Algorithm = {
  id: 'dp3-tree-mis',
  title: 'Tree DP: take the node or skip it',
  blurb: 'Pick nodes with the largest total value, never two joined by an edge. Each node returns two answers for its subtree: with it taken, and with it skipped.',
  legend: { active: 'the node being worked out', done: 'subtree finished', found: 'taken in the best answer' },
  inputs: [
    { name: 'vals', label: 'Value of node 0, 1, 2, …', type: 'array', default: '3 2 1 10 1 5 4', maxLen: 8, min: 0, max: 20 },
    { name: 'parents', label: 'Parent of node 1, 2, … (smaller than the node)', type: 'array', default: '0 0 1 1 2 2', maxLen: 7, min: 0, max: 7 },
  ],
  random: () => {
    const n = rint(5, 8)
    return { vals: Array.from({ length: n }, () => rint(1, 12)).join(' '), parents: randomParents(n) }
  },
  code: {
    pseudo: `
solve(u):
  take ← value[u]; skip ← 0
  for each child c of u
    solve(c)
    take ← take + skip[c]                 // u taken: c must be skipped
    skip ← skip + max(take[c], skip[c])   // u skipped: c is free
  store take[u], skip[u]                  // @node
answer ← max(take[root], skip[root])      // @done`,
    cpp: `
void solve(int u) {
    take[u] = val[u]; skip[u] = 0;
    for (int c : kids[u]) {
        solve(c);
        take[u] += skip[c];                     // u taken: c must be skipped
        skip[u] += max(take[c], skip[c]);       // u skipped: c is free
    }                                           // @node
}
solve(0);
int answer = max(take[0], skip[0]);             // @done`,
    java: `
void solve(int u) {
    take[u] = val[u]; skip[u] = 0;
    for (int c : kids.get(u)) {
        solve(c);
        take[u] += skip[c];                     // u taken: c must be skipped
        skip[u] += Math.max(take[c], skip[c]);  // u skipped: c is free
    }                                           // @node
}
solve(0);
int answer = Math.max(take[0], skip[0]);        // @done`,
    python: `
def solve(u):
    take[u], skip[u] = val[u], 0
    for c in kids[u]:
        solve(c)
        take[u] += skip[c]                    # u taken: c must be skipped
        skip[u] += max(take[c], skip[c])      # u skipped: c is free
    # @node
solve(0)
answer = max(take[0], skip[0])                # @done`,
    js: `
function solve(u) {
  take[u] = val[u]; skip[u] = 0;
  for (const c of kids[u]) {
    solve(c);
    take[u] += skip[c];                         // u taken: c must be skipped
    skip[u] += Math.max(take[c], skip[c]);      // u skipped: c is free
  }                                             // @node
}
solve(0);
const answer = Math.max(take[0], skip[0]);      // @done`,
    c: `
void solve(int u) {
    take[u] = val[u]; skip[u] = 0;
    for (int k = 0; k < nk[u]; k++) {
        int c = kids[u][k];
        solve(c);
        take[u] += skip[c];                     /* u taken: c must be skipped */
        skip[u] += take[c] > skip[c] ? take[c] : skip[c];   /* u skipped: c is free */
    }                                           // @node
}
solve(0);
int answer = take[0] > skip[0] ? take[0] : skip[0];   // @done`,
  },
  run: ({ vals, parents }) =>
    trace((t) => {
      const { n, kids } = readTree(parents, 2, 8)
      const v = nums(vals)
      need(v.length === n && v.every((x) => x >= 0 && x <= 20), `Give ${n} values (one per node), each 0 to 20.`)
      const { T, ids } = drawTree(t, 'tree', 'each node: its value; badge: take · skip for its subtree', n, kids, (u) => v[u])
      const take = Array(n).fill(0) as number[], skip = Array(n).fill(0) as number[]
      const done = new Set<number>()
      for (const u of postOrder(kids)) {
        take[u] = v[u]
        skip[u] = 0
        for (const c of kids[u]) {
          take[u] += skip[c]
          skip[u] += Math.max(take[c], skip[c])
        }
        T.clear()
        for (const d of done) T.role(ids[d], 'done')
        T.role(ids[u], 'active')
        T.note(ids[u], `take ${take[u]} · skip ${skip[u]}`)
        const why = kids[u].length
          ? `Take node ${u}: ${v[u]} + the children skipped (${kids[u].map((c) => skip[c]).join(' + ')}) = ${take[u]}. Skip it: each child picks its better answer (${kids[u].map((c) => Math.max(take[c], skip[c])).join(' + ')}) = ${skip[u]}.`
          : `Leaf ${u}: take it for ${v[u]}, or skip it for 0.`
        t.step('node', why, { node: u, take: take[u], skip: skip[u] })
        done.add(u)
      }
      // Walk down to mark the chosen nodes.
      const chosen: number[] = []
      const mark = (u: number, canTake: boolean) => {
        const t2 = canTake && take[u] >= skip[u]
        if (t2) chosen.push(u)
        for (const c of kids[u]) mark(c, !t2)
      }
      mark(0, true)
      T.clear()
      for (let u = 0; u < n; u++) T.role(ids[u], chosen.includes(u) ? 'found' : 'done')
      const best = Math.max(take[0], skip[0])
      t.step('done', `The root's better answer is ${best}. Walking back down, the chosen nodes are ${chosen.join(', ')}. Each node was worked out once: O(n).`, { node: 0, take: take[0], skip: skip[0] })
    }),
}

/* ───────────────────────── 2. Diameter of a tree ───────────────────────── */

export const dp3TreeDiameter: Algorithm = {
  id: 'dp3-tree-diameter',
  title: 'Tree DP: the longest path bends at one node',
  blurb: 'Every path has one highest node. There it joins the two deepest branches below. So each node returns its height, and uses its two tallest children.',
  legend: { active: 'the node being worked out', compare: 'its two tallest children', done: 'subtree finished', found: 'the bend of the longest path' },
  inputs: [{ name: 'parents', label: 'Parent of node 1, 2, … (smaller than the node)', type: 'array', default: '0 0 1 1 3 2 6', maxLen: 8, min: 0, max: 8 }],
  random: () => ({ parents: randomParents(rint(6, 9)) }),
  code: {
    pseudo: `
height(u):                                // edges down to the deepest leaf
  a ← 0; b ← 0                            // the two tallest branches
  for each child c of u
    h ← height(c) + 1
    keep the two largest of a, b, h
  best ← max(best, a + b)                 // the path that bends at u  @node
  return a
return best                               // @done`,
    cpp: `
int height(int u) {
    int a = 0, b = 0;                           // the two tallest branches
    for (int c : kids[u]) {
        int h = height(c) + 1;
        if (h > a) { b = a; a = h; } else if (h > b) b = h;
    }
    best = max(best, a + b);                    // the path that bends at u  @node
    return a;
}
height(0); return best;                         // @done`,
    java: `
int height(int u) {
    int a = 0, b = 0;                           // the two tallest branches
    for (int c : kids.get(u)) {
        int h = height(c) + 1;
        if (h > a) { b = a; a = h; } else if (h > b) b = h;
    }
    best = Math.max(best, a + b);               // the path that bends at u  @node
    return a;
}
height(0); return best;                         // @done`,
    python: `
def height(u):
    a = b = 0                                 # the two tallest branches
    for c in kids[u]:
        h = height(c) + 1
        if h > a: a, b = h, a
        elif h > b: b = h
    best[0] = max(best[0], a + b)             # the path that bends at u  @node
    return a
height(0); return best[0]                     # @done`,
    js: `
function height(u) {
  let a = 0, b = 0;                             // the two tallest branches
  for (const c of kids[u]) {
    const h = height(c) + 1;
    if (h > a) { b = a; a = h; } else if (h > b) b = h;
  }
  best = Math.max(best, a + b);                 // the path that bends at u  @node
  return a;
}
height(0); return best;                         // @done`,
    c: `
int height(int u) {
    int a = 0, b = 0;                           /* the two tallest branches */
    for (int k = 0; k < nk[u]; k++) {
        int h = height(kids[u][k]) + 1;
        if (h > a) { b = a; a = h; } else if (h > b) b = h;
    }
    if (a + b > best) best = a + b;             // the path that bends at u  @node
    return a;
}
height(0); return best;                         // @done`,
  },
  run: ({ parents }) =>
    trace((t) => {
      const { n, kids } = readTree(parents, 2, 9)
      const { T, ids } = drawTree(t, 'tree', 'badge: height h (edges down) and the path that bends here', n, kids, (u) => u)
      const h = Array(n).fill(0) as number[]
      let best = 0, bestAt = 0
      const done = new Set<number>()
      for (const u of postOrder(kids)) {
        const hs = kids[u].map((c) => ({ c, h: h[c] + 1 })).sort((x, y) => y.h - x.h)
        const a = hs[0]?.h ?? 0, b = hs[1]?.h ?? 0
        h[u] = a
        const better = a + b > best
        if (better) { best = a + b; bestAt = u }
        T.clear()
        for (const d of done) T.role(ids[d], 'done')
        for (const x of hs.slice(0, 2)) T.role(ids[x.c], 'compare')
        T.role(ids[u], 'active')
        T.note(ids[u], `h ${a} · bend ${a + b}`)
        const why = hs.length === 0
          ? `Leaf ${u}: height 0, and a path that bends here has length 0.`
          : hs.length === 1
            ? `Node ${u} has one branch, of length ${a}. Height ${a}; a path bending here is ${a} long.`
            : `Node ${u}: the two tallest branches are ${a} (through ${hs[0].c}) and ${b} (through ${hs[1].c}). A path bending here: ${a} + ${b} = ${a + b}.${better ? ' Longest so far.' : ` Not more than ${best}.`}`
        t.step('node', why, { node: u, height: a, best })
        done.add(u)
      }
      T.clear()
      for (let u = 0; u < n; u++) T.role(ids[u], 'done')
      T.role(ids[bestAt], 'found')
      t.step('done', `The longest path has ${best} edge${best === 1 ? '' : 's'}; it bends at node ${bestAt}. One pass over the tree: O(n).`, { node: bestAt, height: h[0], best })
    }),
}

/* ───────────────────────── 3. Rerooting: sum of distances ───────────────────────── */

export const dp3Reroot: Algorithm = {
  id: 'dp3-reroot',
  title: 'Rerooting: every node as the root in O(n)',
  blurb: 'Sum of distances from each node to all others. Pass 1 (up) finds the answer for the root. Pass 2 (down) moves the root one edge at a time: size[c] nodes get 1 closer, n − size[c] get 1 farther.',
  legend: { active: 'the node being worked out', compare: 'the node its answer comes from', done: 'finished in this pass' },
  inputs: [{ name: 'parents', label: 'Parent of node 1, 2, … (smaller than the node)', type: 'array', default: '0 0 2 2 1', maxLen: 7, min: 0, max: 7 }],
  random: () => ({ parents: randomParents(rint(5, 7)) }),
  code: {
    pseudo: `
up(u):                                    // pass 1, children first
  size[u] ← 1; down[u] ← 0
  for each child c: up(c)
    size[u] += size[c]
    down[u] += down[c] + size[c]          // every node below c is one edge farther  @size
ans[root] ← down[root]                    // @root
across(u):                                // pass 2, parents first
  for each child c
    ans[c] ← ans[u] − size[c] + (n − size[c])   // @move
    across(c)
return ans                                // @done`,
    cpp: `
void up(int u) {
    sz[u] = 1; down[u] = 0;
    for (int c : kids[u]) {
        up(c);
        sz[u] += sz[c];
        down[u] += down[c] + sz[c];             // @size
    }
}
void across(int u) {
    for (int c : kids[u]) {
        ans[c] = ans[u] - sz[c] + (n - sz[c]);  // @move
        across(c);
    }
}
up(0); ans[0] = down[0];                        // @root
across(0);                                      // @done`,
    java: `
void up(int u) {
    sz[u] = 1; down[u] = 0;
    for (int c : kids.get(u)) {
        up(c);
        sz[u] += sz[c];
        down[u] += down[c] + sz[c];             // @size
    }
}
void across(int u) {
    for (int c : kids.get(u)) {
        ans[c] = ans[u] - sz[c] + (n - sz[c]);  // @move
        across(c);
    }
}
up(0); ans[0] = down[0];                        // @root
across(0);                                      // @done`,
    python: `
def up(u):
    sz[u], down[u] = 1, 0
    for c in kids[u]:
        up(c)
        sz[u] += sz[c]
        down[u] += down[c] + sz[c]            # @size
def across(u):
    for c in kids[u]:
        ans[c] = ans[u] - sz[c] + (n - sz[c]) # @move
        across(c)
up(0); ans[0] = down[0]                       # @root
across(0)                                     # @done`,
    js: `
function up(u) {
  sz[u] = 1; down[u] = 0;
  for (const c of kids[u]) {
    up(c);
    sz[u] += sz[c];
    down[u] += down[c] + sz[c];                 // @size
  }
}
function across(u) {
  for (const c of kids[u]) {
    ans[c] = ans[u] - sz[c] + (n - sz[c]);      // @move
    across(c);
  }
}
up(0); ans[0] = down[0];                        // @root
across(0);                                      // @done`,
    c: `
void up(int u) {
    sz[u] = 1; down[u] = 0;
    for (int k = 0; k < nk[u]; k++) {
        int c = kids[u][k];
        up(c);
        sz[u] += sz[c];
        down[u] += down[c] + sz[c];             // @size
    }
}
void across(int u) {
    for (int k = 0; k < nk[u]; k++) {
        int c = kids[u][k];
        ans[c] = ans[u] - sz[c] + (n - sz[c]);  // @move
        across(c);
    }
}
up(0); ans[0] = down[0];                        // @root
across(0);                                      // @done`,
  },
  run: ({ parents }) =>
    trace((t) => {
      const { n, par, kids } = readTree(parents, 2, 8)
      const { T, ids } = drawTree(t, 'tree', 'pass 1 badge: size · down;  pass 2 badge: ans = sum of distances', n, kids, (u) => u)
      const sz = Array(n).fill(1) as number[], down = Array(n).fill(0) as number[], ans = Array(n).fill(0) as number[]
      const done = new Set<number>()
      for (const u of postOrder(kids)) {
        for (const c of kids[u]) { sz[u] += sz[c]; down[u] += down[c] + sz[c] }
        T.clear()
        for (const d of done) T.role(ids[d], 'done')
        T.role(ids[u], 'active')
        T.note(ids[u], `size ${sz[u]} · down ${down[u]}`)
        const why = kids[u].length
          ? `Node ${u}: size 1 + ${kids[u].map((c) => sz[c]).join(' + ')} = ${sz[u]}. Distances to nodes below: each child's sum plus one edge per node under it: ${kids[u].map((c) => `(${down[c]} + ${sz[c]})`).join(' + ')} = ${down[u]}.`
          : `Leaf ${u}: size 1, no nodes below, so down = 0.`
        t.step('size', why, { node: u, size: sz[u], ans: '-' })
        done.add(u)
      }
      ans[0] = down[0]
      done.clear()
      T.clear()
      T.role(ids[0], 'active')
      for (let u = 0; u < n; u++) T.note(ids[u], u === 0 ? `ans ${ans[0]}` : null)
      t.step('root', `For the root every other node is below it, so ans[0] = down[0] = ${ans[0]}. Now move the root down one edge at a time.`, { node: 0, size: n, ans: ans[0] })
      done.add(0)
      for (const c of preOrder(kids)) {
        if (c === 0) continue
        const u = par[c]
        ans[c] = ans[u] - sz[c] + (n - sz[c])
        T.clear()
        for (const d of done) T.role(ids[d], 'done')
        T.role(ids[u], 'compare')
        T.role(ids[c], 'active')
        T.note(ids[c], `ans ${ans[c]}`)
        t.step('move', `Root moves from ${u} to ${c}: ${sz[c] === 1 ? `node ${c} itself gets` : `the ${sz[c]} nodes in ${c}'s subtree get`} 1 closer, the other ${n - sz[c]} ${n - sz[c] === 1 ? 'gets' : 'get'} 1 farther. ${ans[u]} − ${sz[c]} + ${n - sz[c]} = ${ans[c]}.`, { node: c, size: sz[c], ans: ans[c] })
        done.add(c)
      }
      T.clear()
      for (let u = 0; u < n; u++) T.role(ids[u], 'done')
      t.step('done', `Every node's sum of distances in two passes: O(n), instead of a search from each node, O(n²). Answers: ${ans.join(', ')}.`, { node: '-', size: n, ans: '-' })
    }),
}

/* ───────────────────────── DAG helpers ───────────────────────── */

type Dag = { names: string[]; edges: { from: string; to: string; w: number }[] }

/** Edges written "A>B:3 B>C:2 …" (weights optional). */
function readDag(text: unknown, weighted: boolean): Dag {
  const parts = String(text ?? '').trim().split(/[\s,]+/).filter(Boolean)
  need(parts.length >= 2 && parts.length <= 12, 'Give 2 to 12 edges like A>B' + (weighted ? ':3' : '') + '.')
  const edges = parts.map((p) => {
    const m = /^([A-Z])>([A-Z])(?::(\d{1,2}))?$/.exec(p)
    need(!!m, `"${p}" is not an edge like A>B${weighted ? ':3' : ''} (capital letters).`)
    need(m![1] !== m![2], `${p}: an edge must join two different nodes.`)
    return { from: m![1], to: m![2], w: weighted ? Number(m![3] ?? 1) : 1 }
  })
  const names = [...new Set(edges.flatMap((e) => [e.from, e.to]))].sort()
  need(names.length <= 8, 'Use at most 8 nodes.')
  return { names, edges }
}

/** Kahn's order; throws on a cycle. */
function topo(d: Dag) {
  const indeg = new Map(d.names.map((x) => [x, 0]))
  for (const e of d.edges) indeg.set(e.to, indeg.get(e.to)! + 1)
  const q = d.names.filter((x) => indeg.get(x) === 0)
  const out: string[] = []
  while (q.length) {
    const u = q.shift()!
    out.push(u)
    for (const e of d.edges) if (e.from === u) { indeg.set(e.to, indeg.get(e.to)! - 1); if (indeg.get(e.to) === 0) q.push(e.to) }
  }
  need(out.length === d.names.length, 'The edges make a cycle, so this is not a DAG.')
  return out
}

/** Columns by longest distance from a source, rows spread inside a column. */
function layout(d: Dag, order: string[]) {
  const layer = new Map(d.names.map((x) => [x, 0]))
  for (const u of order) for (const e of d.edges) if (e.from === u) layer.set(e.to, Math.max(layer.get(e.to)!, layer.get(u)! + 1))
  const L = Math.max(...layer.values())
  const cols = new Map<number, string[]>()
  for (const x of d.names) cols.set(layer.get(x)!, [...(cols.get(layer.get(x)!) ?? []), x])
  return d.names.map((x) => {
    const col = cols.get(layer.get(x)!)!
    const k = col.indexOf(x)
    return { id: x, label: x, x: L === 0 ? 50 : 8 + (84 * layer.get(x)!) / L, y: col.length === 1 ? 50 : 15 + (70 * k) / (col.length - 1) }
  })
}

function randomDag(weighted: boolean) {
  const n = rint(5, 7)
  const names = 'ABCDEFG'.slice(0, n).split('')
  const out: string[] = []
  const seen = new Set<string>()
  for (let i = 1; i < n; i++) {
    const j = rint(0, i - 1)
    seen.add(`${j}-${i}`)
    out.push(`${names[j]}>${names[i]}${weighted ? `:${rint(1, 9)}` : ''}`)
  }
  for (let k = 0; k < rint(2, 3); k++) {
    const i = rint(0, n - 2), j = rint(i + 1, n - 1)
    if (seen.has(`${i}-${j}`)) continue
    seen.add(`${i}-${j}`)
    out.push(`${names[i]}>${names[j]}${weighted ? `:${rint(1, 9)}` : ''}`)
  }
  return out.join(' ')
}

/* ───────────────────────── 4. Longest path in a DAG ───────────────────────── */

export const dp3DagLongest: Algorithm = {
  id: 'dp3-dag-longest',
  title: 'DAG DP: longest path in topological order',
  blurb: 'In a DAG, a topological order puts every edge forward. Visit nodes in that order and push each best value along its outgoing edges: when you reach a node, all its incoming edges are done.',
  legend: { active: 'the node whose edges are pushed', compare: 'the node the edge reaches', done: 'value final' },
  inputs: [{ name: 'edges', label: 'Edges A>B:weight', type: 'string', default: 'A>B:3 A>C:2 B>D:4 C>D:6 C>E:1 D>F:2 E>F:5' }],
  random: () => ({ edges: randomDag(true) }),
  code: {
    pseudo: `
order ← topological order                 // @start
best[v] ← 0 for every v                   // a path may start anywhere
for u in order
  for each edge u → v of weight w
    best[v] ← max(best[v], best[u] + w)   // @push
return max of best                        // @done`,
    cpp: `
vector<int> order = topoOrder();                // @start
vector<long long> best(n, 0);                   // a path may start anywhere
for (int u : order)
    for (auto [v, w] : adj[u])
        best[v] = max(best[v], best[u] + w);    // @push
return *max_element(best.begin(), best.end());  // @done`,
    java: `
int[] order = topoOrder();                      // @start
long[] best = new long[n];                      // a path may start anywhere
for (int u : order)
    for (int[] e : adj.get(u))
        best[e[0]] = Math.max(best[e[0]], best[u] + e[1]);   // @push
return Arrays.stream(best).max().getAsLong();   // @done`,
    python: `
order = topo_order()                          # @start
best = [0] * n                                # a path may start anywhere
for u in order:
    for v, w in adj[u]:
        best[v] = max(best[v], best[u] + w)   # @push
return max(best)                              # @done`,
    js: `
const order = topoOrder();                      // @start
const best = new Array(n).fill(0);              // a path may start anywhere
for (const u of order)
  for (const [v, w] of adj[u])
    best[v] = Math.max(best[v], best[u] + w);   // @push
return Math.max(...best);                       // @done`,
    c: `
topo_order(order);                              // @start
for (int v = 0; v < n; v++) best[v] = 0;        /* a path may start anywhere */
for (int k = 0; k < n; k++) {
    int u = order[k];
    for (int e = head[u]; e != -1; e = nxt[e])
        if (best[u] + w[e] > best[to[e]]) best[to[e]] = best[u] + w[e];   // @push
}
long long ans = 0;
for (int v = 0; v < n; v++) if (best[v] > ans) ans = best[v];
return ans;                                     // @done`,
  },
  run: ({ edges }) =>
    trace((t) => {
      const d = readDag(edges, true)
      const order = topo(d)
      const G = t.graph('g', layout(d, order), d.edges.map((e) => ({ from: e.from, to: e.to, w: e.w })), { label: 'badge: best = longest path ending here', directed: true })
      const best = new Map(d.names.map((x) => [x, 0]))
      for (const x of d.names) G.note(x, '0')
      t.step('start', `Topological order: ${order.join(' → ')}. Every edge points forward in it. Start with best = 0 everywhere: a path can start at any node.`, { node: '-', best: '-' })
      const done = new Set<string>()
      for (const u of order) {
        done.add(u)
        for (const e of d.edges.filter((e) => e.from === u)) {
          const cand = best.get(u)! + e.w
          const old = best.get(e.to)!
          if (cand > old) { best.set(e.to, cand); G.note(e.to, String(cand)) }
          G.clear()
          for (const x of done) G.role(x, 'done')
          G.role(u, 'active').role(e.to, 'compare')
          G.edgeRole(u, e.to, 'compare')
          t.step('push', `${u} → ${e.to} (weight ${e.w}): ${best.get(u)} + ${e.w} = ${cand}${cand > old ? ` beats ${old}, so best[${e.to}] = ${cand}.` : `, not more than ${old}. Keep it.`}`, { node: u, best: best.get(u)! })
        }
        if (!d.edges.some((e) => e.from === u)) {
          G.clear()
          for (const x of done) G.role(x, 'done')
          G.role(u, 'active')
          t.step('push', `${u} has no outgoing edges. Its value ${best.get(u)} is final.`, { node: u, best: best.get(u)! })
        }
      }
      const top = d.names.reduce((a, b) => (best.get(b)! > best.get(a)! ? b : a))
      G.clear()
      for (const x of d.names) G.role(x, 'done')
      G.role(top, 'active')
      t.step('done', `The longest path ends at ${top} with length ${best.get(top)}. Each edge was pushed once: O(V + E). (In a graph with cycles this problem is NP-hard.)`, { node: top, best: best.get(top)! })
    }),
}

/* ───────────────────────── 5. Counting paths with memoised search ───────────────────────── */

export const dp3DagCount: Algorithm = {
  id: 'dp3-dag-count',
  title: 'DAG DP: count paths with memo',
  blurb: 'ways(u) = number of paths from u to the target = the sum of ways over u\'s outgoing edges. A DAG has no cycles, so the recursion always ends, and memo makes each node one call.',
  legend: { active: 'the call being finished', compare: 'a memo hit', done: 'ways known' },
  inputs: [
    { name: 'edges', label: 'Edges A>B', type: 'string', default: 'A>B A>C B>D C>D B>E D>E D>F E>F' },
    { name: 'target', label: 'Target node', type: 'string', default: 'F' },
  ],
  random: () => {
    const e = randomDag(false)
    const names = [...new Set(e.split(' ').flatMap((p) => p.split('>')))].sort()
    return { edges: e, target: names[names.length - 1] }
  },
  code: {
    pseudo: `
ways(u):
  if u = target: return 1
  if memo[u] known: return memo[u]        // @hit
  total ← 0
  for each edge u → v: total ← total + ways(v)
  memo[u] ← total; return total           // @finish
return ways(source)                       // @done`,
    cpp: `
long long ways(int u) {
    if (u == target) return 1;
    if (memo[u] != -1) return memo[u];          // @hit
    long long total = 0;
    for (int v : adj[u]) total += ways(v);
    return memo[u] = total;                     // @finish
}
return ways(source);                            // @done`,
    java: `
long ways(int u) {
    if (u == target) return 1;
    if (memo[u] != -1) return memo[u];          // @hit
    long total = 0;
    for (int v : adj.get(u)) total += ways(v);
    return memo[u] = total;                     // @finish
}
return ways(source);                            // @done`,
    python: `
def ways(u):
    if u == target: return 1
    if u in memo: return memo[u]              # @hit
    total = sum(ways(v) for v in adj[u])
    memo[u] = total; return total             # @finish
return ways(source)                           # @done`,
    js: `
function ways(u) {
  if (u === target) return 1;
  if (memo.has(u)) return memo.get(u);          // @hit
  let total = 0;
  for (const v of adj[u]) total += ways(v);
  memo.set(u, total); return total;             // @finish
}
return ways(source);                            // @done`,
    c: `
long long ways(int u) {
    if (u == target) return 1;
    if (memo[u] != -1) return memo[u];          // @hit
    long long total = 0;
    for (int e = head[u]; e != -1; e = nxt[e]) total += ways(to[e]);
    return memo[u] = total;                     // @finish
}
return ways(source);                            // @done`,
  },
  run: ({ edges, target }) =>
    trace((t) => {
      const d = readDag(edges, false)
      const order = topo(d)
      const tg = String(target ?? '').trim().toUpperCase()
      need(d.names.includes(tg), `The target must be one of ${d.names.join(', ')}.`)
      const src = order[0]
      const G = t.graph('g', layout(d, order), d.edges.map((e) => ({ from: e.from, to: e.to })), { label: `badge: ways = paths from here to ${tg}`, directed: true })
      const memo = new Map<string, number>([[tg, 1]])
      G.note(tg, '1')
      const done = new Set<string>([tg])
      const paint = () => { G.clear(); for (const x of done) G.role(x, 'done') }
      const go = (u: string, from: string | null): number => {
        if (memo.has(u)) {
          if (from) {
            paint()
            G.role(from, 'active').role(u, 'compare')
            t.step('hit', `${from} asks ${u}: ${u === tg ? 'it is the target, 1 path' : `already known, ways = ${memo.get(u)}. No second search`}.`, { call: u, ways: memo.get(u)! })
          }
          return memo.get(u)!
        }
        let total = 0
        const outs = d.edges.filter((e) => e.from === u).map((e) => e.to)
        const parts: number[] = []
        for (const v of outs) { const w = go(v, u); parts.push(w); total += w }
        memo.set(u, total)
        done.add(u)
        G.note(u, String(total))
        paint()
        G.role(u, 'active')
        t.step('finish', outs.length ? `ways(${u}) = ${outs.map((v, i) => `${v} (${parts[i]})`).join(' + ')} = ${total}.` : `${u} has no way out and is not ${tg}: ways = 0.`, { call: u, ways: total })
        return total
      }
      const ans = go(src, null)
      paint()
      G.role(src, 'active')
      t.step('done', `${ans} path${ans === 1 ? '' : 's'} from ${src} to ${tg}. Each node was solved once and each edge looked at once: O(V + E).`, { call: src, ways: ans })
    }),
}

export const algorithms2 = [dp3TreeMis, dp3TreeDiameter, dp3Reroot, dp3DagLongest, dp3DagCount]
