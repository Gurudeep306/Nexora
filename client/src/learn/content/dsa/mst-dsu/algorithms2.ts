import { trace } from '../../../engine/tracer'
import type { Algorithm, GraphEdge } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { byName, needNode, parseEdges, randomEdges } from '../graph-basics/kit'
import { circle, wOf } from '../shortest-paths/kit'
import { needCount } from './kit'

/*
 * Minimum spanning trees — Kruskal, Prim (with a heap and the O(n²) table),
 * clustering by stopping Kruskal early, the largest edge on a tree path, and
 * the second-best tree by one swap.
 */

const W_HINT = 'Roads like A-B:4 (two-way, cost 4)'
const DEFAULT_G = 'A-B:4 A-C:3 B-C:2 B-D:5 C-D:7 C-E:6 D-E:1 D-F:4 E-F:8'
const randomW = () => randomEdges(rint(5, 7), rint(3, 5), { weights: [1, 9] })

function readW(text: unknown, maxNodes = 8, maxEdges = 12) {
  const g = parseEdges(String(text), { weighted: true, maxNodes, maxEdges })
  for (const e of g.edges) if (!Number.isInteger(e.w) || wOf(e) < 0 || wOf(e) > 99) throw new Error(`Give every road a whole cost from 0 to 99 (${e.from}-${e.to} has ${e.w}).`)
  return g
}

/** Edge indices sorted by cost, ties by input order. */
const sortedIdx = (E: GraphEdge[]) => E.map((_, i) => i).sort((a, b) => wOf(E[a]) - wOf(E[b]) || a - b)

/** A small union-find over node names (path compression). */
function makeDsu(nodes: string[]) {
  const p: Record<string, string> = Object.fromEntries(nodes.map((v) => [v, v]))
  const find = (x: string): string => (p[x] === x ? x : (p[x] = find(p[x])))
  const union = (a: string, b: string) => {
    a = find(a)
    b = find(b)
    if (a === b) return false
    if (byName(a, b) < 0) p[b] = a
    else p[a] = b
    return true
  }
  return { find, union }
}

/** Kruskal's tree as a set of edge indices (null if the graph is not connected). */
function kruskalSet(nodes: string[], E: GraphEdge[]) {
  const d = makeDsu(nodes)
  const pick = new Set<number>()
  for (const i of sortedIdx(E)) if (d.union(E[i].from, E[i].to)) pick.add(i)
  return pick.size === nodes.length - 1 ? pick : null
}

/** The tree path from a to b as edge indices, from a's side. */
function treePath(nodes: string[], E: GraphEdge[], tree: Set<number>, a: string, b: string): number[] {
  const adj = new Map<string, { to: string; i: number }[]>(nodes.map((v) => [v, []]))
  for (const i of tree) {
    adj.get(E[i].from)!.push({ to: E[i].to, i })
    adj.get(E[i].to)!.push({ to: E[i].from, i })
  }
  const via: Record<string, number> = {}
  const prev: Record<string, string> = {}
  const seen = new Set([a])
  const st = [a]
  while (st.length) {
    const u = st.pop()!
    for (const { to, i } of adj.get(u)!)
      if (!seen.has(to)) {
        seen.add(to)
        via[to] = i
        prev[to] = u
        st.push(to)
      }
  }
  const out: number[] = []
  for (let x = b; x !== a; x = prev[x]) out.push(via[x])
  return out.reverse()
}

const lab = (e: GraphEdge) => `${e.from}${e.to}:${wOf(e)}`

/* ───────────────────────── Kruskal ───────────────────────── */

export const mstKruskal: Algorithm = {
  id: 'mst-kruskal',
  title: 'Kruskal: cheapest edges first',
  blurb: 'Sort the edges by cost. Take each one unless its ends are already joined. Union-find answers "already joined?" in almost O(1).',
  legend: { active: 'the edge looked at now', compare: 'its two ends', dim: 'not in the tree', done: 'in the tree (in the sorted row)', removed: 'skipped: would close a loop' },
  inputs: [{ name: 'edges', label: 'Roads', type: 'string', default: DEFAULT_G, hint: W_HINT }],
  random: () => ({ edges: randomW() }),
  code: {
    pseudo: `
function kruskal(n, edges)
  sort edges by cost; make n groups      // @sort
  for each edge (u, v, w) in that order
    if find(u) ≠ find(v)                 // @take
      union(u, v); total += w            // @add
    else skip: it would close a loop     // @skip
  return total                           // @done`,
    cpp: `long long kruskal(int n, vector<array<int,3>> edges) {   // {w, u, v}
    sort(edges.begin(), edges.end());
    DSU d(n);                                       // @sort
    long long total = 0;
    for (auto [w, u, v] : edges) {
        if (d.find(u) != d.find(v)) {               // @take
            d.unite(u, v); total += w;              // @add
        }                                           // @skip
    }
    return total;                                   // @done
}`,
    java: `long kruskal(int n, int[][] edges) {   // {u, v, w}
    Arrays.sort(edges, (x, y) -> Integer.compare(x[2], y[2]));
    DSU d = new DSU(n);                    // @sort
    long total = 0;
    for (int[] e : edges) {
        if (d.find(e[0]) != d.find(e[1])) {   // @take
            d.union(e[0], e[1]); total += e[2];   // @add
        }                                  // @skip
    }
    return total;                          // @done
}`,
    python: `def kruskal(n, edges):          # (w, u, v)
    edges.sort()
    d = DSU(n)                     # @sort
    total = 0
    for w, u, v in edges:
        if d.find(u) != d.find(v): # @take
            d.union(u, v)
            total += w             # @add
        # else: skip it            # @skip
    return total                   # @done`,
    js: `function kruskal(n, edges) {          // [u, v, w]
  edges.sort((x, y) => x[2] - y[2]);
  const d = new DSU(n);                // @sort
  let total = 0;
  for (const [u, v, w] of edges) {
    if (d.find(u) !== d.find(v)) {     // @take
      d.union(u, v); total += w;       // @add
    }                                  // @skip
  }
  return total;                        // @done
}`,
    c: `long long kruskal(int n, int m, Edge e[]) {
    qsort(e, m, sizeof(Edge), byCost);
    makeSets(n);                           // @sort
    long long total = 0;
    for (int i = 0; i < m; i++) {
        if (find(e[i].u) != find(e[i].v)) {    // @take
            unite(e[i].u, e[i].v); total += e[i].w;   // @add
        }                                  // @skip
    }
    return total;                          // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = readW(edges)
    const order = sortedIdx(E)
    return trace((t) => {
      const G = t.graph('g', circle(nodes, 36), E, { label: 'roads' })
      const A = t.array('e', order.map((i) => lab(E[i])), { label: 'edges sorted by cost' })
      const d = makeDsu(nodes)
      const tree = new Set<number>()
      const skipped = new Set<number>()
      let total = 0
      const paint = () => {
        G.clear()
        A.clear()
        E.forEach((e, i) => G.edgeRole(e.from, e.to, tree.has(i) ? null : 'dim'))
        order.forEach((i, k) => A.role(k, tree.has(i) ? 'done' : skipped.has(i) ? 'dim' : null))
        for (const v of nodes) G.note(v, d.find(v) === v && nodes.some((x) => x !== v && d.find(x) === v) ? `group ${v}` : null)
      }
      paint()
      t.step('sort', `Sort the ${E.length} roads from cheapest to dearest. Every town starts as its own group.`, { edge: '–', total: 0 })
      for (let k = 0; k < order.length && tree.size < nodes.length - 1; k++) {
        const e = E[order[k]]
        const ru = d.find(e.from)
        const rv = d.find(e.to)
        paint()
        G.edgeRole(e.from, e.to, 'active').role(e.from, 'compare').role(e.to, 'compare')
        A.role(k, 'active')
        t.step('take', `Next cheapest: ${e.from}-${e.to} (${wOf(e)}). find(${e.from}) = ${ru}, find(${e.to}) = ${rv}.`, { edge: `${e.from}-${e.to}`, total })
        if (ru !== rv) {
          d.union(e.from, e.to)
          tree.add(order[k])
          total += wOf(e)
          paint()
          G.edgeRole(e.from, e.to, 'active').role(e.to, 'new')
          A.role(k, 'write')
          t.step('add', `Different groups, so take it: ${tree.size} of ${nodes.length - 1} edges, total ${total}. Nothing cheaper could join these two groups: every cheaper road was looked at already.`, { edge: `${e.from}-${e.to}`, total })
        } else {
          skipped.add(order[k])
          paint()
          G.edgeRole(e.from, e.to, 'removed')
          A.role(k, 'removed')
          t.step('skip', `${e.from} and ${e.to} are both in group ${ru} already: this road would close a loop. Skip it.`, { edge: `${e.from}-${e.to}`, total })
        }
      }
      paint()
      const ok = tree.size === nodes.length - 1
      t.step('done', ok ? `${nodes.length - 1} edges join all ${nodes.length} towns for a total of ${total}: a minimum spanning tree. Kruskal can stop as soon as it has n − 1 edges.` : `The roads ran out with ${nodes.length - tree.size} groups left: the graph is not connected, so there is no spanning tree, only a minimum spanning forest (total ${total}).`, { edge: '–', total })
    })
  },
}

/* ───────────────────────── Prim with a heap ───────────────────────── */

export const mstPrim: Algorithm = {
  id: 'mst-prim',
  title: 'Prim: grow one tree from a start',
  blurb: 'Keep a heap of roads leaving the tree. Pop the cheapest; if it reaches a new town, take it and push that town\'s roads.',
  legend: { active: 'the town just added', compare: 'road just pushed', dim: 'not in the tree yet', removed: 'popped but stale' },
  inputs: [
    { name: 'edges', label: 'Roads', type: 'string', default: DEFAULT_G, hint: W_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomW(), start: 'A' }),
  code: {
    pseudo: `
function prim(adj, s)
  inTree[s] ← true; push s's roads      // @start
  while heap is not empty
    (w, u, v) ← pop cheapest            // @pop
    if inTree[v]: continue              // @stale
    inTree[v] ← true; total += w        // @take
    for each road (v, x, c), x not in tree
      push (c, v, x)                    // @push
  return total                          // @done`,
    cpp: `long long prim(int n, const vector<vector<pair<int,int>>>& adj, int s) {
    vector<bool> in(n, false);
    priority_queue<array<int,2>, vector<array<int,2>>, greater<>> pq;   // {w, v}
    in[s] = true;
    for (auto [x, c] : adj[s]) pq.push({c, x});     // @start
    long long total = 0;
    while (!pq.empty()) {
        auto [w, v] = pq.top(); pq.pop();           // @pop
        if (in[v]) continue;                        // @stale
        in[v] = true; total += w;                   // @take
        for (auto [x, c] : adj[v])
            if (!in[x]) pq.push({c, x});            // @push
    }
    return total;                                   // @done
}`,
    java: `long prim(int n, List<int[]>[] adj, int s) {   // adj[v]: {x, c}
    boolean[] in = new boolean[n];
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);   // {w, v}
    in[s] = true;
    for (int[] e : adj[s]) pq.add(new int[]{e[1], e[0]});   // @start
    long total = 0;
    while (!pq.isEmpty()) {
        int[] top = pq.poll();                     // @pop
        int w = top[0], v = top[1];
        if (in[v]) continue;                       // @stale
        in[v] = true; total += w;                  // @take
        for (int[] e : adj[v])
            if (!in[e[0]]) pq.add(new int[]{e[1], e[0]});   // @push
    }
    return total;                                  // @done
}`,
    python: `def prim(n, adj, s):            # adj[v]: [(x, c)]
    in_tree = [False] * n
    in_tree[s] = True
    pq = [(c, x) for x, c in adj[s]]
    heapq.heapify(pq)              # @start
    total = 0
    while pq:
        w, v = heapq.heappop(pq)   # @pop
        if in_tree[v]:
            continue               # @stale
        in_tree[v] = True
        total += w                 # @take
        for x, c in adj[v]:
            if not in_tree[x]:
                heapq.heappush(pq, (c, x))   # @push
    return total                   # @done`,
    js: `function prim(n, adj, s) {              // adj[v]: [[x, c]]
  const inTree = new Array(n).fill(false);
  const pq = new MinHeap((a, b) => a[0] - b[0]);   // [w, v]
  inTree[s] = true;
  for (const [x, c] of adj[s]) pq.push([c, x]);  // @start
  let total = 0;
  while (pq.size) {
    const [w, v] = pq.pop();             // @pop
    if (inTree[v]) continue;             // @stale
    inTree[v] = true; total += w;        // @take
    for (const [x, c] of adj[v])
      if (!inTree[x]) pq.push([c, x]);   // @push
  }
  return total;                          // @done
}`,
    c: `long long prim(int n, int s) {   /* CSR graph: start[], to[], cost[] */
    for (int i = 0; i < n; i++) in[i] = 0;
    in[s] = 1;
    for (int k = start[s]; k < start[s + 1]; k++) heapPush(cost[k], to[k]);   // @start
    long long total = 0;
    while (heapSize > 0) {
        int w, v;
        heapPop(&w, &v);                               // @pop
        if (in[v]) continue;                           // @stale
        in[v] = 1; total += w;                         // @take
        for (int k = start[v]; k < start[v + 1]; k++)
            if (!in[to[k]]) heapPush(cost[k], to[k]);  // @push
    }
    return total;                                      // @done
}`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = readW(edges)
    const s = needNode(nodes, start)
    return trace((t) => {
      const G = t.graph('g', circle(nodes, 36), E, { label: 'roads' })
      const H = t.array('h', [], { label: 'heap: cheapest on the left (cost from→to)' })
      const heap: { w: number; u: string; v: string }[] = []
      const push = (w: number, u: string, v: string) => {
        let i = 0
        while (i < heap.length && (heap[i].w < w || (heap[i].w === w && byName(heap[i].v, v) <= 0))) i++
        heap.splice(i, 0, { w, u, v })
        H.insert(i, `${w} ${u}→${v}`)
        return i
      }
      const inTree = new Set([s])
      const used: [string, string][] = []
      let total = 0
      const paint = () => {
        G.clear()
        H.clear()
        for (const v of nodes) if (!inTree.has(v)) G.role(v, 'dim')
        for (const e of E) G.edgeRole(e.from, e.to, 'dim')
        for (const [a, b] of used) G.edgeRole(a, b, null)
      }
      const adj = (v: string) =>
        E.filter((e) => e.from === v || e.to === v)
          .map((e) => ({ x: e.from === v ? e.to : e.from, c: wOf(e) }))
          .sort((p, q) => byName(p.x, q.x))
      for (const { x, c } of adj(s)) push(c, s, x)
      paint()
      G.role(s, 'active')
      t.step('start', `The tree starts as ${s} alone. Every road out of ${s} goes into the heap: ${heap.map((h) => `${h.u}→${h.v} (${h.w})`).join(', ')}.`, { v: s, total })
      while (heap.length) {
        const top = heap.shift()!
        H.remove(0)
        paint()
        G.edgeRole(top.u, top.v, 'active').role(top.v, 'compare')
        t.step('pop', `Pop the cheapest road leaving the tree: ${top.u}→${top.v} (${top.w}).`, { v: top.v, total })
        if (inTree.has(top.v)) {
          paint()
          G.edgeRole(top.u, top.v, 'removed')
          t.step('stale', `${top.v} joined the tree after this road was pushed; the road now joins two tree towns. Throw it away.`, { v: top.v, total })
          continue
        }
        inTree.add(top.v)
        used.push([top.u, top.v])
        total += top.w
        paint()
        G.role(top.v, 'active')
        t.step('take', `${top.v} joins the tree by ${top.u}-${top.v}. It is the cheapest road crossing from the tree to the rest, so some minimum tree uses it. Total ${total}.`, { v: top.v, total })
        for (const { x, c } of adj(top.v)) {
          if (inTree.has(x)) continue
          const at = push(c, top.v, x)
          paint()
          G.role(top.v, 'active').edgeRole(top.v, x, 'compare')
          H.role(at, 'new')
          t.step('push', `Push ${top.v}→${x} (${c}) into the heap.`, { v: top.v, total })
        }
      }
      paint()
      const all = inTree.size === nodes.length
      t.step('done', all ? `All ${nodes.length} towns are in the tree; total ${total}. Each road is pushed at most twice, so Prim with a heap is O(E log E).` : `The heap is empty but ${nodes.filter((v) => !inTree.has(v)).join(', ')} never joined: the graph is not connected.`, { v: '–', total })
    })
  },
}

/* ───────────────────────── Prim on a table, O(n²) ───────────────────────── */

export const mstPrimDense: Algorithm = {
  id: 'mst-prim-dense',
  title: 'Prim with a table: O(n²), no heap',
  blurb: 'key[v] is the cheapest road from the tree to v. Each round, scan for the smallest key, add it, and lower its neighbours\' keys.',
  legend: { active: 'chosen this round', write: 'key just lowered', dim: 'not in the tree yet', done: 'in the tree' },
  inputs: [
    { name: 'edges', label: 'Roads', type: 'string', default: 'A-B:2 A-C:6 A-D:5 B-C:3 B-E:7 C-D:1 C-E:4 D-E:8', hint: W_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomEdges(rint(5, 6), rint(4, 6), { weights: [1, 9] }), start: 'A' }),
  code: {
    pseudo: `
function primDense(cost, n)       // cost[u][v], ∞ if no road
  key[all] ← ∞; key[0] ← 0        // @start
  repeat n times
    u ← the town not in tree with smallest key   // @pick
    inTree[u] ← true; total += key[u]
    for every v not in tree
      if cost[u][v] < key[v]: key[v] ← cost[u][v]; from[v] ← u   // @update
  return total                    // @done`,
    cpp: `long long primDense(const vector<vector<int>>& cost, int n) {   // INF if no road
    vector<int> key(n, INF), from(n, -1);
    vector<bool> in(n, false);
    key[0] = 0;                                         // @start
    long long total = 0;
    for (int round = 0; round < n; round++) {
        int u = -1;
        for (int v = 0; v < n; v++)
            if (!in[v] && (u < 0 || key[v] < key[u])) u = v;   // @pick
        in[u] = true; total += key[u];
        for (int v = 0; v < n; v++)
            if (!in[v] && cost[u][v] < key[v]) { key[v] = cost[u][v]; from[v] = u; }   // @update
    }
    return total;                                       // @done
}`,
    java: `long primDense(int[][] cost, int n) {   // INF if no road
    int[] key = new int[n], from = new int[n];
    boolean[] in = new boolean[n];
    Arrays.fill(key, INF); Arrays.fill(from, -1);
    key[0] = 0;                                        // @start
    long total = 0;
    for (int round = 0; round < n; round++) {
        int u = -1;
        for (int v = 0; v < n; v++)
            if (!in[v] && (u < 0 || key[v] < key[u])) u = v;   // @pick
        in[u] = true; total += key[u];
        for (int v = 0; v < n; v++)
            if (!in[v] && cost[u][v] < key[v]) { key[v] = cost[u][v]; from[v] = u; }   // @update
    }
    return total;                                      // @done
}`,
    python: `def prim_dense(cost, n):         # INF if no road
    key = [INF] * n
    in_tree = [False] * n
    key[0] = 0                      # @start
    total = 0
    for _ in range(n):
        u = min((v for v in range(n) if not in_tree[v]), key=key.__getitem__)   # @pick
        in_tree[u] = True
        total += key[u]
        for v in range(n):
            if not in_tree[v] and cost[u][v] < key[v]:
                key[v] = cost[u][v]   # @update
    return total                    # @done`,
    js: `function primDense(cost, n) {          // Infinity if no road
  const key = new Array(n).fill(Infinity), inTree = new Array(n).fill(false);
  key[0] = 0;                                    // @start
  let total = 0;
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let v = 0; v < n; v++)
      if (!inTree[v] && (u < 0 || key[v] < key[u])) u = v;   // @pick
    inTree[u] = true; total += key[u];
    for (let v = 0; v < n; v++)
      if (!inTree[v] && cost[u][v] < key[v]) key[v] = cost[u][v];   // @update
  }
  return total;                                  // @done
}`,
    c: `long long primDense(int n) {   /* cost[u][v], INF if no road */
    for (int v = 0; v < n; v++) { key[v] = INF; in[v] = 0; }
    key[0] = 0;                                        // @start
    long long total = 0;
    for (int round = 0; round < n; round++) {
        int u = -1;
        for (int v = 0; v < n; v++)
            if (!in[v] && (u < 0 || key[v] < key[u])) u = v;   // @pick
        in[u] = 1; total += key[u];
        for (int v = 0; v < n; v++)
            if (!in[v] && cost[u][v] < key[v]) key[v] = cost[u][v];   // @update
    }
    return total;                                      // @done
}`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = readW(edges, 7, 14)
    const s = needNode(nodes, start)
    const cost = (u: string, v: string) => Math.min(Infinity, ...E.filter((e) => (e.from === u && e.to === v) || (e.from === v && e.to === u)).map(wOf))
    return trace((t) => {
      const G = t.graph('g', circle(nodes, 36), E, { label: 'roads' })
      const K = t.array('k', nodes.map((v) => (v === s ? `${v}:0` : `${v}:∞`)), { label: 'key[v]: cheapest road from the tree to v' })
      const key: Record<string, number> = Object.fromEntries(nodes.map((v) => [v, v === s ? 0 : Infinity]))
      const from: Record<string, string> = {}
      const inTree = new Set<string>()
      let total = 0
      const show = (v: string) => `${v}:${key[v] === Infinity ? '∞' : key[v]}`
      const paint = () => {
        G.clear()
        K.clear()
        nodes.forEach((v, i) => {
          if (inTree.has(v)) K.role(i, 'done')
          else G.role(v, 'dim')
        })
        for (const e of E) G.edgeRole(e.from, e.to, 'dim')
        for (const v of inTree) if (from[v]) G.edgeRole(from[v], v, null)
      }
      paint()
      t.step('start', `key[${s}] = 0 and every other key is ∞: nothing is joined yet. This version needs no heap, just a scan of the table each round.`, { u: '–', total })
      for (let round = 0; round < nodes.length; round++) {
        let u: string | null = null
        for (const v of nodes) if (!inTree.has(v) && (u === null || key[v] < key[u])) u = v
        if (u === null || key[u] === Infinity) break
        inTree.add(u)
        total += key[u]
        paint()
        G.role(u, 'active')
        K.role(nodes.indexOf(u), 'active')
        t.step('pick', `Scan the keys: ${u} has the smallest (${key[u]})${from[u] ? `, by road ${from[u]}-${u}` : ''}. ${u} joins the tree; total ${total}.`, { u, total })
        for (const v of nodes) {
          if (inTree.has(v)) continue
          const c = cost(u, v)
          if (c < key[v]) {
            const was = key[v]
            key[v] = c
            from[v] = u
            K.set(nodes.indexOf(v), show(v))
            paint()
            G.role(u, 'active').edgeRole(u, v, 'compare')
            K.role(nodes.indexOf(v), 'write')
            t.step('update', `Road ${u}-${v} costs ${c} < key[${v}] = ${was === Infinity ? '∞' : was}: lower key[${v}] to ${c}.`, { u, total })
          }
        }
      }
      paint()
      const all = inTree.size === nodes.length
      t.step('done', all ? `n rounds, each scanning n keys: O(n²) total, ${total}. On a dense graph (E close to n²) this beats the heap version's O(E log E).` : `The smallest key left is ∞: ${nodes.filter((v) => !inTree.has(v)).join(', ')} cannot be reached, so the graph is not connected.`, { u: '–', total })
    })
  },
}

/* ───────────────────────── Clustering: stop Kruskal early ───────────────────────── */

export const mstClusters: Algorithm = {
  id: 'mst-clusters',
  title: 'k clusters: stop Kruskal early',
  blurb: 'Run Kruskal until only k groups are left. The next road that would join two groups is the gap between clusters, as large as it can be.',
  legend: { active: 'edge looked at', dim: 'not used to join', removed: 'inside a cluster already', found: 'the gap between clusters' },
  inputs: [
    { name: 'edges', label: 'Distances', type: 'string', default: 'A-B:1 B-C:2 A-C:3 D-E:2 E-F:1 C-D:9 B-E:7 A-F:8', hint: W_HINT },
    { name: 'k', label: 'k (clusters)', type: 'number', default: '2', min: 1, max: 6 },
  ],
  random: () => ({ edges: randomW(), k: String(rint(2, 3)) }),
  code: {
    pseudo: `
function spacing(n, edges, k)
  sort edges by cost; groups ← n            // @start
  for each edge (u, v, w) in that order
    if find(u) = find(v): continue           // @skip
    if groups = k: return w                  // @gap
    union(u, v); groups −= 1                 // @add`,
    cpp: `int spacing(int n, vector<array<int,3>> edges, int k) {   // {w, u, v}
    sort(edges.begin(), edges.end());
    DSU d(n); int groups = n;                    // @start
    for (auto [w, u, v] : edges) {
        if (d.find(u) == d.find(v)) continue;    // @skip
        if (groups == k) return w;               // @gap
        d.unite(u, v); groups--;                 // @add
    }
    return -1;
}`,
    java: `int spacing(int n, int[][] edges, int k) {   // {u, v, w}
    Arrays.sort(edges, (x, y) -> Integer.compare(x[2], y[2]));
    DSU d = new DSU(n); int groups = n;          // @start
    for (int[] e : edges) {
        if (d.find(e[0]) == d.find(e[1])) continue;   // @skip
        if (groups == k) return e[2];            // @gap
        d.union(e[0], e[1]); groups--;           // @add
    }
    return -1;
}`,
    python: `def spacing(n, edges, k):         # (w, u, v)
    edges.sort()
    d, groups = DSU(n), n            # @start
    for w, u, v in edges:
        if d.find(u) == d.find(v):
            continue                 # @skip
        if groups == k:
            return w                 # @gap
        d.union(u, v)
        groups -= 1                  # @add
    return -1`,
    js: `function spacing(n, edges, k) {          // [u, v, w]
  edges.sort((x, y) => x[2] - y[2]);
  const d = new DSU(n); let groups = n;  // @start
  for (const [u, v, w] of edges) {
    if (d.find(u) === d.find(v)) continue;   // @skip
    if (groups === k) return w;          // @gap
    d.union(u, v); groups--;             // @add
  }
  return -1;
}`,
    c: `int spacing(int n, int m, Edge e[], int k) {
    qsort(e, m, sizeof(Edge), byCost);
    makeSets(n); int groups = n;                 // @start
    for (int i = 0; i < m; i++) {
        if (find(e[i].u) == find(e[i].v)) continue;   // @skip
        if (groups == k) return e[i].w;          // @gap
        unite(e[i].u, e[i].v); groups--;         // @add
    }
    return -1;
}`,
  },
  run: ({ edges, k }) => {
    const { nodes, edges: E } = readW(edges)
    const K = needCount(k, 1, nodes.length, 'k')
    const order = sortedIdx(E)
    return trace((t) => {
      const G = t.graph('g', circle(nodes, 36), E, { label: `distances, ${K} cluster${K === 1 ? '' : 's'} wanted` })
      const d = makeDsu(nodes)
      const tree = new Set<number>()
      const inner = new Set<number>()
      let groups = nodes.length
      const paint = () => {
        G.clear()
        E.forEach((e, i) => G.edgeRole(e.from, e.to, tree.has(i) ? null : 'dim'))
      }
      const clusters = () => {
        const by: Record<string, string[]> = {}
        for (const v of nodes) (by[d.find(v)] ??= []).push(v)
        return Object.values(by).map((g) => `{${g.join(', ')}}`).join(' ')
      }
      paint()
      t.step('start', `${nodes.length} points, each its own cluster. Join the closest pairs first, exactly like Kruskal, until ${K} cluster${K === 1 ? ' is' : 's are'} left.`, { groups, edge: '–' })
      for (const i of order) {
        const e = E[i]
        paint()
        G.edgeRole(e.from, e.to, 'active')
        if (d.find(e.from) === d.find(e.to)) {
          inner.add(i)
          paint()
          G.edgeRole(e.from, e.to, 'removed')
          t.step('skip', `${e.from}-${e.to} (${wOf(e)}) lies inside one cluster already. Skip it.`, { groups, edge: `${e.from}-${e.to}` })
          continue
        }
        if (groups === K) {
          paint()
          G.edgeRole(e.from, e.to, 'found').role(e.from, 'compare').role(e.to, 'compare')
          t.step('gap', `${K} clusters: ${clusters()}. The cheapest road between two different clusters is ${e.from}-${e.to} (${wOf(e)}): that is the spacing. Any other split into ${K} would cut some tree edge, which costs at most ${wOf(e)}, so ${wOf(e)} is the largest spacing possible.`, { groups, edge: `${e.from}-${e.to}` })
          return
        }
        d.union(e.from, e.to)
        tree.add(i)
        groups--
        paint()
        G.edgeRole(e.from, e.to, 'active').role(e.to, 'new')
        t.step('add', `${e.from}-${e.to} (${wOf(e)}) joins two clusters. ${groups} left.`, { groups, edge: `${e.from}-${e.to}` })
      }
      paint()
      t.step('skip', `No road joins two different clusters any more: the ${groups} clusters ${clusters()} are not connected to each other at all, so the spacing is unlimited.`, { groups, edge: '–' })
    })
  },
}

/* ───────────────────────── Largest edge on a tree path ───────────────────────── */

export const mstPathMax: Algorithm = {
  id: 'mst-path-max',
  title: 'The steepest road on the tree path',
  blurb: 'The minimum spanning tree also gives the gentlest route between any two towns: its largest edge is as small as possible. Walk the tree and carry the largest edge so far.',
  legend: { dim: 'not in the tree', active: 'just reached', window: 'the path so far', found: 'the answer' },
  inputs: [
    { name: 'edges', label: 'Roads (cost = steepness)', type: 'string', default: DEFAULT_G, hint: W_HINT },
    { name: 'a', label: 'From', type: 'string', default: 'A' },
    { name: 'b', label: 'To', type: 'string', default: 'F' },
  ],
  random: () => ({ edges: randomW(), a: 'A', b: 'E' }),
  code: {
    pseudo: `
tree ← kruskal(edges)                      // @mst
function pathMax(a, b)
  mx[a] ← 0; stack ← [a]
  while stack is not empty
    u ← pop
    for each tree edge (u, v, w), v unseen
      mx[v] ← max(mx[u], w); push v        // @visit
  return mx[b]                             // @found`,
    cpp: `auto tree = kruskal(n, edges);                  // @mst
int pathMax(int a, int b) {
    vector<int> mx(n + 1, -1);
    mx[a] = 0;
    vector<int> st = {a};
    while (!st.empty()) {
        int u = st.back(); st.pop_back();
        for (auto [v, w] : tree[u])
            if (mx[v] < 0) { mx[v] = max(mx[u], w); st.push_back(v); }   // @visit
    }
    return mx[b];                                // @found
}`,
    java: `List<int[]>[] tree = kruskal(n, edges);         // @mst
int pathMax(int a, int b) {
    int[] mx = new int[n + 1];
    Arrays.fill(mx, -1);
    mx[a] = 0;
    ArrayDeque<Integer> st = new ArrayDeque<>(List.of(a));
    while (!st.isEmpty()) {
        int u = st.pop();
        for (int[] e : tree[u])
            if (mx[e[0]] < 0) { mx[e[0]] = Math.max(mx[u], e[1]); st.push(e[0]); }   // @visit
    }
    return mx[b];                                // @found
}`,
    python: `tree = kruskal(n, edges)          # @mst

def path_max(a, b):
    mx = [-1] * (n + 1)
    mx[a] = 0
    st = [a]
    while st:
        u = st.pop()
        for v, w in tree[u]:
            if mx[v] < 0:
                mx[v] = max(mx[u], w)
                st.append(v)         # @visit
    return mx[b]                     # @found`,
    js: `const tree = kruskal(n, edges);          // @mst
function pathMax(a, b) {
  const mx = new Array(n + 1).fill(-1);
  mx[a] = 0;
  const st = [a];
  while (st.length) {
    const u = st.pop();
    for (const [v, w] of tree[u])
      if (mx[v] < 0) { mx[v] = Math.max(mx[u], w); st.push(v); }   // @visit
  }
  return mx[b];                          // @found
}`,
    c: `kruskal(n, m, e);   /* fills the tree as CSR: start[], to[], wt[] */   // @mst
int pathMax(int a, int b) {
    int top = 0;
    for (int i = 0; i <= n; i++) mx[i] = -1;
    mx[a] = 0; st[top++] = a;
    while (top > 0) {
        int u = st[--top];
        for (int k = start[u]; k < start[u + 1]; k++)
            if (mx[to[k]] < 0) { mx[to[k]] = mx[u] > wt[k] ? mx[u] : wt[k]; st[top++] = to[k]; }   // @visit
    }
    return mx[b];                                // @found
}`,
  },
  run: ({ edges, a, b }) => {
    const { nodes, edges: E } = readW(edges)
    const A = needNode(nodes, a, 'From')
    const B = needNode(nodes, b, 'To')
    if (A === B) throw new Error('Pick two different towns.')
    const tree = kruskalSet(nodes, E)
    if (!tree) throw new Error('These roads do not connect every town; add roads so the graph is connected.')
    return trace((t) => {
      const G = t.graph('g', circle(nodes, 36), E, { label: 'the minimum spanning tree' })
      const paint = () => {
        G.clear()
        E.forEach((e, i) => G.edgeRole(e.from, e.to, tree.has(i) ? null : 'dim'))
      }
      paint()
      t.step('mst', `Build the minimum spanning tree first (dark edges). Claim: between any two towns, the tree path has the smallest possible largest edge.`, { u: '–', 'mx[v]': '–' })
      const mx: Record<string, number> = { [A]: 0 }
      const prev: Record<string, string> = {}
      const st = [A]
      G.note(A, 'max 0')
      while (st.length) {
        const u = st.pop()!
        const next = [...tree].map((i) => E[i]).filter((e) => e.from === u || e.to === u)
          .map((e) => ({ v: e.from === u ? e.to : e.from, w: wOf(e) }))
          .sort((p, q) => byName(p.v, q.v))
        for (const { v, w } of next) {
          if (mx[v] !== undefined) continue
          mx[v] = Math.max(mx[u], w)
          prev[v] = u
          st.push(v)
          G.note(v, `max ${mx[v]}`)
          paint()
          for (let x = u; x !== A; x = prev[x]) G.edgeRole(prev[x], x, 'window')
          G.edgeRole(u, v, 'active').role(v, 'active')
          t.step('visit', `Reach ${v} from ${u} by a road of ${w}: the largest edge from ${A} to ${v} is max(${mx[u]}, ${w}) = ${mx[v]}.`, { u, 'mx[v]': mx[v] })
          if (v === B) {
            paint()
            const path: string[] = [B]
            for (let x = B; x !== A; x = prev[x]) {
              G.edgeRole(prev[x], x, 'window')
              path.push(prev[x])
            }
            G.role(B, 'found').role(A, 'compare')
            t.step('found', `The tree path ${path.reverse().join('–')} has largest edge ${mx[B]}. No route from ${A} to ${B} avoids a road of at least ${mx[B]}: cutting that tree edge splits the towns in two, and it was the cheapest road across.`, { u: B, 'mx[v]': mx[B] })
            return
          }
        }
      }
    })
  },
}

/* ───────────────────────── Second-best tree: one swap ───────────────────────── */

export const mstSwap: Algorithm = {
  id: 'mst-swap',
  title: 'The second-best tree is one swap away',
  blurb: 'Add a road that is not in the tree: it closes exactly one loop. Remove the largest tree edge on that loop (strictly smaller than the new road), and you get the cheapest tree that uses it.',
  legend: { dim: 'not in the tree', active: 'road added', window: 'the loop it closes', removed: 'tree edge swapped out', found: 'best swap so far' },
  inputs: [{ name: 'edges', label: 'Roads', type: 'string', default: 'A-B:1 B-C:2 C-D:3 A-D:4 B-D:3 A-C:5', hint: W_HINT }],
  random: () => ({ edges: randomEdges(rint(4, 5), rint(2, 3), { weights: [1, 6] }) }),
  code: {
    pseudo: `
tree ← kruskal(edges); W ← its cost        // @mst
best ← none
for each road e = (u, v, w) not in the tree
  m ← largest tree edge on path u…v with m < w   // @try
  if m exists and W − m + w < best
    best ← W − m + w                       // @best
return best                                // @done`,
    cpp: `long long W = kruskal(n, edges, inTree);          // @mst
long long best = -1;
for (int i = 0; i < m; i++) if (!inTree[i]) {
    auto [u, v, w] = edges[i];
    int mx = largestBelow(u, v, w);   // on the tree path, < w   // @try
    if (mx >= 0 && (best < 0 || W - mx + w < best))
        best = W - mx + w;                         // @best
}
return best;                                       // @done`,
    java: `long W = kruskal(n, edges, inTree);               // @mst
long best = -1;
for (int i = 0; i < m; i++) if (!inTree[i]) {
    int u = edges[i][0], v = edges[i][1], w = edges[i][2];
    int mx = largestBelow(u, v, w);   // on the tree path, < w   // @try
    if (mx >= 0 && (best < 0 || W - mx + w < best))
        best = W - mx + w;                         // @best
}
return best;                                       // @done`,
    python: `W = kruskal(n, edges, in_tree)      # @mst
best = -1
for i, (u, v, w) in enumerate(edges):
    if in_tree[i]:
        continue
    mx = largest_below(u, v, w)    # on the tree path, < w   # @try
    if mx >= 0 and (best < 0 or W - mx + w < best):
        best = W - mx + w          # @best
return best                        # @done`,
    js: `const W = kruskal(n, edges, inTree);            // @mst
let best = -1;
edges.forEach(([u, v, w], i) => {
  if (inTree[i]) return;
  const mx = largestBelow(u, v, w);   // on the tree path, < w   // @try
  if (mx >= 0 && (best < 0 || W - mx + w < best))
    best = W - mx + w;                         // @best
});
return best;                                   // @done`,
    c: `long long W = kruskal(n, m, e, inTree);           // @mst
long long best = -1;
for (int i = 0; i < m; i++) if (!inTree[i]) {
    int mx = largestBelow(e[i].u, e[i].v, e[i].w);   /* on the tree path, < w */   // @try
    if (mx >= 0 && (best < 0 || W - mx + e[i].w < best))
        best = W - mx + e[i].w;                    // @best
}
return best;                                       // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = readW(edges, 7, 10)
    const tree = kruskalSet(nodes, E)
    if (!tree) throw new Error('These roads do not connect every town; add roads so the graph is connected.')
    const W = [...tree].reduce((s, i) => s + wOf(E[i]), 0)
    return trace((t) => {
      const G = t.graph('g', circle(nodes, 36), E, { label: `minimum tree, cost ${W}` })
      let best = -1
      let bestEdge = -1
      const paint = () => {
        G.clear()
        E.forEach((e, i) => G.edgeRole(e.from, e.to, tree.has(i) ? null : 'dim'))
      }
      paint()
      t.step('mst', `Kruskal gives the best tree, cost ${W}. Every other spanning tree differs from it; the second best differs by just one swap.`, { W, best: '–' })
      E.forEach((e, i) => {
        if (tree.has(i) || e.from === e.to) return
        const path = treePath(nodes, E, tree, e.from, e.to)
        const below = path.filter((j) => wOf(E[j]) < wOf(e))
        const out = below.length ? below.reduce((x, y) => (wOf(E[y]) > wOf(E[x]) ? y : x)) : -1
        paint()
        for (const j of path) G.edgeRole(E[j].from, E[j].to, 'window')
        G.edgeRole(e.from, e.to, 'active')
        if (out >= 0) G.edgeRole(E[out].from, E[out].to, 'removed')
        const cand = out >= 0 ? W - wOf(E[out]) + wOf(e) : -1
        const big = Math.max(...path.map((j) => wOf(E[j])))
        t.step('try', out < 0
          ? `Add ${e.from}-${e.to} (${wOf(e)}): every edge on its loop costs at least ${wOf(e)}, so any swap gives cost ${W} again, not a strictly larger tree. No candidate.`
          : `Add ${e.from}-${e.to} (${wOf(e)}): it closes the loop shown. ${big === wOf(e) ? `Its largest edge ties at ${big}, which would give ${W} again, so take the largest below ${wOf(e)}: ` : 'Remove its largest edge, '}${E[out].from}-${E[out].to} (${wOf(E[out])}). New cost ${W} − ${wOf(E[out])} + ${wOf(e)} = ${cand}.`,
          { W, best: best < 0 ? '–' : best })
        if (cand >= 0 && (best < 0 || cand < best)) {
          best = cand
          bestEdge = i
          paint()
          G.edgeRole(e.from, e.to, 'found')
          G.edgeRole(E[out].from, E[out].to, 'removed')
          t.step('best', `${cand} is the best so far.`, { W, best })
        }
      })
      paint()
      if (bestEdge >= 0) G.edgeRole(E[bestEdge].from, E[bestEdge].to, 'found')
      t.step('done', best < 0 ? `No swap gives a strictly larger cost: every spanning tree costs ${W}. There is no second-best tree.` : `The second-best tree costs ${best}. Trying every road this way is O(E · V) here; with binary lifting for the path maximum it is O(E log V).`, { W, best: best < 0 ? '–' : best })
    })
  },
}

export const algorithms2: Algorithm[] = [mstKruskal, mstPrim, mstPrimDense, mstClusters, mstPathMax, mstSwap]
