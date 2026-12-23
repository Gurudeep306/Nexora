import { trace } from '../../../engine/tracer'
import type { Algorithm, GraphEdge, GraphNode } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { byName, needNode, parseEdges, parseGrid, randomEdges, wadjacency } from '../graph-basics/kit'
import { randomDag } from '../topo/algorithms1'
import { HeapRow, INF, show } from './kit'

/*
 * Shortest paths — part 3: all pairs (Floyd–Warshall, reachability), DAGs
 * (cheapest routes and their count), state graphs (a coupon, keys and doors)
 * and a minimax path on a grid.
 */

const DIRS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]

/* ───────────────────────── Floyd–Warshall ───────────────────────── */

export const spFloyd: Algorithm = {
  id: 'sp-floyd',
  title: 'Floyd–Warshall',
  blurb: 'Allow one more town as a middle stop at a time. After town k, every pair knows its best route through towns 1 … k.',
  legend: { active: 'the middle town k', compare: 'the two halves', new: 'improved through k' },
  inputs: [{ name: 'edges', label: 'Roads', type: 'string', default: 'A-B:5 A-C:9 B-C:3 C-D:2 B-D:8', hint: 'Roads like A-B:4 (two-way)' }],
  random: () => ({ edges: randomEdges(rint(4, 5), rint(1, 2), { weights: [1, 9] }) }),
  code: {
    pseudo: `
function floydWarshall(n, d)
  d[i][j] ← road length, 0 on the diagonal, ∞ if none   // @init
  for k from 1 to n                      // @k
    for i from 1 to n
      for j from 1 to n
        if d[i][k] + d[k][j] < d[i][j]
          d[i][j] ← d[i][k] + d[k][j]    // @improve
  return d                               // @done`,
    cpp: `void floydWarshall(int n, vector<vector<long long>>& d) {
    /* d[i][j]: road length, 0 on the diagonal, INF if none */   // @init
    for (int k = 0; k < n; k++)                   // @k
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j])
                    d[i][j] = d[i][k] + d[k][j];  // @improve
}                                                 // @done`,
    java: `void floydWarshall(int n, long[][] d) {
    // d[i][j]: road length, 0 on the diagonal, INF if none   // @init
    for (int k = 0; k < n; k++)                   // @k
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j])
                    d[i][j] = d[i][k] + d[k][j];  // @improve
}                                                 // @done`,
    python: `def floyd_warshall(n, d):
    # d[i][j]: road length, 0 on the diagonal, INF if none   # @init
    for k in range(n):               # @k
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]   # @improve
    return d                         # @done`,
    js: `function floydWarshall(n, d) {
  // d[i][j]: road length, 0 on the diagonal, Infinity if none   // @init
  for (let k = 0; k < n; k++)         // @k
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (d[i][k] + d[k][j] < d[i][j])
          d[i][j] = d[i][k] + d[k][j];   // @improve
  return d;                           // @done
}`,
    c: `void floydWarshall(int n, long long d[][300]) {
    /* d[i][j]: road length, 0 on the diagonal, INF if none */   // @init
    for (int k = 0; k < n; k++)                   // @k
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j])
                    d[i][j] = d[i][k] + d[k][j];  // @improve
}                                                 // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 5, maxEdges: 9 })
    for (const e of E) if (Number(e.w) < 0) throw new Error('Use lengths of 0 or more here.')
    const ns = [...nodes].sort(byName)
    const n = ns.length
    const d: number[][] = ns.map((a) => ns.map((b) => (a === b ? 0 : INF)))
    for (const e of E) {
      const i = ns.indexOf(e.from)
      const j = ns.indexOf(e.to)
      d[i][j] = d[j][i] = Math.min(d[i][j], Number(e.w))
    }
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'roads' })
      const M = t.grid('d', d.map((row) => row.map(show)), { label: 'd[i][j]', rowLabels: ns, colLabels: ns })
      t.step('init', 'Start with the roads themselves: a direct road, 0 from a town to itself, ∞ otherwise. No middle stops are allowed yet.', { k: '–', improved: 0 })
      let total = 0
      for (let k = 0; k < n; k++) {
        G.clear().role(ns[k], 'active')
        M.clear()
        for (let x = 0; x < n; x++) {
          M.role(k, x, 'window')
          M.role(x, k, 'window')
        }
        t.step('k', `Now ${ns[k]} may be a middle stop. Every pair (i, j) asks: is "i → ${ns[k]}" plus "${ns[k]} → j" shorter? Both halves are in row and column ${ns[k]}.`, { k: ns[k], improved: total })
        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++) {
            if (i === j || d[i][k] === INF || d[k][j] === INF || d[i][k] + d[k][j] >= d[i][j]) continue
            const old = show(d[i][j])
            d[i][j] = d[i][k] + d[k][j]
            M.set(i, j, String(d[i][j]))
            total++
            G.clear().role(ns[k], 'active').role(ns[i], 'compare').role(ns[j], 'compare')
            M.clear().role(i, k, 'compare').role(k, j, 'compare').role(i, j, 'new')
            t.step('improve', `${ns[i]}→${ns[j]}: ${d[i][k]} (to ${ns[k]}) + ${d[k][j]} (from ${ns[k]}) = ${d[i][j]}, better than ${old}.`, { k: ns[k], improved: total })
          }
      }
      G.clear()
      M.clear()
      t.step('done', `Every pair is final after all ${n} towns were allowed: ${n}³ = ${n ** 3} checks in three loops. Questions are now one lookup each.`, { k: '–', improved: total })
    })
  },
}

/* ───────────────────────── Who can reach whom ───────────────────────── */

export const spClosure: Algorithm = {
  id: 'sp-closure',
  title: 'Reachability with Floyd–Warshall',
  blurb: 'The same three loops with "or" and "and": if i reaches k and k reaches j, then i reaches j.',
  legend: { active: 'the middle node k', compare: 'i reaches k, k reaches j', new: 'newly reachable' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: 'A-B B-C D-A C-E', hint: 'Arrows like A-B (from A to B)' }],
  random: () => ({ edges: randomEdges(rint(4, 5), rint(0, 2), { directed: true }) }),
  code: {
    pseudo: `
function closure(n, arrows)
  r[i][i] ← 1; r[u][v] ← 1 for each arrow   // @init
  for k from 1 to n                      // @k
    for i from 1 to n
      if r[i][k]
        for j from 1 to n
          if r[k][j]: r[i][j] ← 1        // @add
  return r                               // @done`,
    cpp: `void closure(int n, vector<vector<int>>& r) {
    /* r[i][i] = 1, r[u][v] = 1 for each arrow */ // @init
    for (int k = 0; k < n; k++)                   // @k
        for (int i = 0; i < n; i++)
            if (r[i][k])
                for (int j = 0; j < n; j++)
                    if (r[k][j]) r[i][j] = 1;     // @add
}                                                 // @done`,
    java: `void closure(int n, boolean[][] r) {
    // r[i][i] = true, r[u][v] = true for each arrow   // @init
    for (int k = 0; k < n; k++)                   // @k
        for (int i = 0; i < n; i++)
            if (r[i][k])
                for (int j = 0; j < n; j++)
                    if (r[k][j]) r[i][j] = true;  // @add
}                                                 // @done`,
    python: `def closure(n, r):
    # r[i][i] = 1, r[u][v] = 1 for each arrow   # @init
    for k in range(n):               # @k
        for i in range(n):
            if r[i][k]:
                for j in range(n):
                    if r[k][j]:
                        r[i][j] = 1  # @add
    return r                         # @done`,
    js: `function closure(n, r) {
  // r[i][i] = 1, r[u][v] = 1 for each arrow   // @init
  for (let k = 0; k < n; k++)         // @k
    for (let i = 0; i < n; i++)
      if (r[i][k])
        for (let j = 0; j < n; j++)
          if (r[k][j]) r[i][j] = 1;   // @add
  return r;                           // @done
}`,
    c: `void closure(int n, char r[][200]) {
    /* r[i][i] = 1, r[u][v] = 1 for each arrow */ // @init
    for (int k = 0; k < n; k++)                   // @k
        for (int i = 0; i < n; i++)
            if (r[i][k])
                for (int j = 0; j < n; j++)
                    if (r[k][j]) r[i][j] = 1;     // @add
}                                                 // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { maxNodes: 6, maxEdges: 12 })
    const ns = [...nodes].sort(byName)
    const n = ns.length
    const r: number[][] = ns.map((a) => ns.map((b) => (a === b ? 1 : 0)))
    for (const e of E) r[ns.indexOf(e.from)][ns.indexOf(e.to)] = 1
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'arrows', directed: true })
      const M = t.grid('r', r.map((row) => [...row]), { label: 'reaches? (row → column)', rowLabels: ns, colLabels: ns })
      t.step('init', 'Every node reaches itself, and each arrow is a 1. The rest still says 0.', { k: '–', added: 0 })
      let added = 0
      for (let k = 0; k < n; k++) {
        G.clear().role(ns[k], 'active')
        M.clear()
        for (let x = 0; x < n; x++) {
          M.role(k, x, 'window')
          M.role(x, k, 'window')
        }
        t.step('k', `Middle node ${ns[k]}: whoever reaches ${ns[k]} (column ${ns[k]}) now reaches everything ${ns[k]} reaches (row ${ns[k]}).`, { k: ns[k], added })
        for (let i = 0; i < n; i++) {
          if (!r[i][k]) continue
          for (let j = 0; j < n; j++) {
            if (!r[k][j] || r[i][j]) continue
            r[i][j] = 1
            added++
            M.set(i, j, 1)
            G.clear().role(ns[k], 'active').role(ns[i], 'compare').role(ns[j], 'compare')
            M.clear().role(i, k, 'compare').role(k, j, 'compare').role(i, j, 'new')
            t.step('add', `${ns[i]} reaches ${ns[k]} and ${ns[k]} reaches ${ns[j]}, so ${ns[i]} reaches ${ns[j]}.`, { k: ns[k], added })
          }
        }
      }
      G.clear()
      M.clear()
      t.step('done', `The table is complete: ${added} pair${added === 1 ? '' : 's'} were added through middle nodes. A BFS from every node gives the same table in O(V · (V + E)).`, { k: '–', added })
    })
  },
}

/* ───────────────────────── Cheapest routes in a DAG ───────────────────────── */

export const spDag: Algorithm = {
  id: 'sp-dag',
  title: 'Cheapest routes in a DAG, and how many',
  blurb: 'In topological order every arrow into a node is relaxed before the node is used. Negative weights are fine, and counting ties costs nothing extra.',
  legend: { active: 'node being processed', new: 'better price', found: 'a tie: counts add up', compare: 'dearer: ignored', done: 'final' },
  inputs: [
    { name: 'edges', label: 'Weighted arrows (no cycle)', type: 'string', default: 'S-A:1 S-B:3 A-B:2 A-C:4 B-C:-1 B-D:5 C-D:1', hint: 'Like A-B:4 C-D:-2' },
    { name: 'start', label: 'Start', type: 'string', default: 'S' },
  ],
  random: () => {
    const text = randomDag(rint(5, 6), rint(2, 4))
    return { edges: text.split(' ').map((e) => `${e}:${rint(-2, 5)}`).join(' '), start: 'A' }
  },
  code: {
    pseudo: `
function dagCount(n, adj, s)
  order ← topological order (Kahn)
  dist[all] ← ∞; dist[s] ← 0; cnt[s] ← 1   // @order
  for each u in order                    // @visit
    if dist[u] = ∞: continue
    for each (v, w) in adj[u]
      if dist[u] + w < dist[v]
        dist[v] ← dist[u] + w; cnt[v] ← cnt[u]   // @better
      else if dist[u] + w = dist[v]
        cnt[v] ← cnt[v] + cnt[u]         // @tie
      else: nothing                      // @worse
  return dist, cnt                       // @done`,
    cpp: `void dagCount(int n, const vector<vector<pair<int,int>>>& adj, int s, vector<long long>& dist, vector<long long>& cnt) {
    vector<int> order = kahn(n, adj);
    dist.assign(n, LLONG_MAX); cnt.assign(n, 0);
    dist[s] = 0; cnt[s] = 1;                      // @order
    for (int u : order) {                         // @visit
        if (dist[u] == LLONG_MAX) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w; cnt[v] = cnt[u];   // @better
            } else if (dist[u] + w == dist[v]) {
                cnt[v] = (cnt[v] + cnt[u]) % MOD; // @tie
            }                                     // @worse
        }
    }
}                                                 // @done`,
    java: `void dagCount(int n, List<List<int[]>> adj, int s, long[] dist, long[] cnt) {
    List<Integer> order = kahn(n, adj);
    Arrays.fill(dist, Long.MAX_VALUE);
    dist[s] = 0; cnt[s] = 1;                      // @order
    for (int u : order) {                         // @visit
        if (dist[u] == Long.MAX_VALUE) continue;
        for (int[] e : adj.get(u)) {
            int v = e[0];
            if (dist[u] + e[1] < dist[v]) {
                dist[v] = dist[u] + e[1]; cnt[v] = cnt[u];   // @better
            } else if (dist[u] + e[1] == dist[v]) {
                cnt[v] = (cnt[v] + cnt[u]) % MOD; // @tie
            }                                     // @worse
        }
    }
}                                                 // @done`,
    python: `def dag_count(n, adj, s):
    order = kahn(n, adj)
    dist, cnt = [INF] * n, [0] * n
    dist[s], cnt[s] = 0, 1           # @order
    for u in order:                  # @visit
        if dist[u] == INF:
            continue
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v], cnt[v] = dist[u] + w, cnt[u]   # @better
            elif dist[u] + w == dist[v]:
                cnt[v] = (cnt[v] + cnt[u]) % MOD   # @tie
            # a dearer route adds nothing   # @worse
    return dist, cnt                 # @done`,
    js: `function dagCount(n, adj, s) {
  const order = kahn(n, adj);
  const dist = new Array(n).fill(Infinity), cnt = new Array(n).fill(0);
  dist[s] = 0; cnt[s] = 1;            // @order
  for (const u of order) {            // @visit
    if (dist[u] === Infinity) continue;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w; cnt[v] = cnt[u];   // @better
      } else if (dist[u] + w === dist[v]) {
        cnt[v] = (cnt[v] + cnt[u]) % MOD;   // @tie
      }                               // @worse
    }
  }
  return [dist, cnt];                 // @done
}`,
    c: `/* order: a topological order from Kahn's algorithm */
void dagCount(int n, const int *start, const int *to, const long long *wt, const int *order, int s, long long *dist, long long *cnt) {
    for (int i = 0; i < n; i++) { dist[i] = LLONG_MAX; cnt[i] = 0; }
    dist[s] = 0; cnt[s] = 1;                      // @order
    for (int i = 0; i < n; i++) {
        int u = order[i];                         // @visit
        if (dist[u] == LLONG_MAX) continue;
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            if (dist[u] + wt[k] < dist[v]) {
                dist[v] = dist[u] + wt[k]; cnt[v] = cnt[u];   // @better
            } else if (dist[u] + wt[k] == dist[v]) {
                cnt[v] = (cnt[v] + cnt[u]) % MOD; // @tie
            }                                     // @worse
        }
    }
}                                                 // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true })
    const s = needNode(nodes, start)
    const adj = wadjacency(nodes, E, true)
    const indeg: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
    for (const e of E) indeg[e.to]++
    const order: string[] = nodes.filter((n) => indeg[n] === 0).sort(byName)
    for (let i = 0; i < order.length; i++)
      for (const { to } of adj.get(order[i])!) if (--indeg[to] === 0) order.push(to)
    if (order.length < nodes.length) throw new Error('These arrows have a cycle. This method needs a DAG.')
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'price ×number of cheapest routes', directed: true })
      const O = t.array('order', order, { label: 'topological order' })
      const dist: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, INF]))
      const cnt: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      const badge = (n: string) => (dist[n] === INF ? '∞' : `${dist[n]} ×${cnt[n]}`)
      const done = new Set<string>()
      const paint = (i: number) => {
        G.clear()
        for (const x of done) G.role(x, 'done')
        O.clear().role(i, 'active')
      }
      dist[s] = 0
      cnt[s] = 1
      for (const n of nodes) G.note(n, badge(n))
      t.step('order', `Topological order: ${order.join(' ')}. ${s} costs 0 with 1 route. No heap is needed, and negative arrows are fine.`, { u: '–', 'cnt[u]': '–' })
      order.forEach((u, i) => {
        done.add(u)
        paint(i)
        G.role(u, 'active')
        if (dist[u] === INF) {
          G.role(u, 'dim')
          t.step('visit', `${u} can't be reached from ${s}, so its arrows offer nothing.`, { u, 'cnt[u]': 0 })
          return
        }
        t.step('visit', `${u} is final: ${badge(u)}. Every arrow into it came from earlier in the order.`, { u, 'cnt[u]': cnt[u] })
        for (const { to: v, w } of adj.get(u)!) {
          const cand = dist[u] + w
          paint(i)
          G.role(u, 'active').edgeRole(u, v, 'active')
          if (cand < dist[v]) {
            const old = show(dist[v])
            dist[v] = cand
            cnt[v] = cnt[u]
            G.note(v, badge(v)).role(v, 'new')
            t.step('better', `${u}→${v} (${w}): ${cand} beats ${old}. ${v} takes ${u}'s count, ${cnt[u]}.`, { u, 'cnt[u]': cnt[u] })
          } else if (cand === dist[v]) {
            cnt[v] += cnt[u]
            G.note(v, badge(v)).role(v, 'found')
            t.step('tie', `${u}→${v} (${w}): ${cand} ties ${v}'s best. Add ${u}'s ${cnt[u]}: ${v} has ${cnt[v]} routes.`, { u, 'cnt[u]': cnt[u] })
          } else {
            G.role(v, 'compare')
            t.step('worse', `${u}→${v} (${w}): ${cand} is dearer than ${dist[v]}. Nothing changes.`, { u, 'cnt[u]': cnt[u] })
          }
        }
      })
      G.clear()
      O.clear()
      for (const x of nodes) G.role(x, dist[x] === INF ? 'dim' : 'done')
      t.step('done', `Done in one pass, O(V + E): ${nodes.map((n) => `${n} ${badge(n)}`).join(', ')}.`, { u: '–', 'cnt[u]': '–' })
    })
  },
}

/* ───────────────────────── A state graph: one coupon ───────────────────────── */

export const spCoupon: Algorithm = {
  id: 'sp-coupon',
  title: 'One half-price coupon: a state graph',
  blurb: 'Copy every city twice: coupon still held (top row) and coupon used (bottom row). Each flight becomes up to three arrows. Then it is just Dijkstra.',
  legend: { active: 'state popped', compare: 'arrow being relaxed', done: 'final', found: 'a destination state' },
  inputs: [
    { name: 'edges', label: 'One-way flights', type: 'string', default: 'A-B:4 B-D:6 A-C:2 C-D:12 B-C:1', hint: 'Like A-B:4 (from A to B, price 4)' },
    { name: 'start', label: 'From', type: 'string', default: 'A' },
    { name: 'target', label: 'To', type: 'string', default: 'D' },
  ],
  random: () => ({ edges: randomEdges(4, rint(1, 2), { dag: true, weights: [2, 12] }), start: 'A', target: 'D' }),
  code: {
    pseudo: `
function coupon(n, adj, s, t)
  d[v][k] ← ∞ for k in {0, 1}; d[s][0] ← 0   // @init
  while heap is not empty
    (c, u, k) ← pop smallest             // @pop
    if c > d[u][k]: continue             // @stale
    for each (v, w) in adj[u]
      relax (v, k) with c + w            // @full
      if k = 0: relax (v, 1) with c + ⌊w/2⌋   // @half
  return min(d[t][0], d[t][1])           // @done`,
    cpp: `long long coupon(int n, const vector<vector<pair<int,int>>>& adj, int s, int t) {
    vector<array<long long, 2>> d(n, {LLONG_MAX, LLONG_MAX});
    priority_queue<tuple<long long,int,int>, vector<tuple<long long,int,int>>, greater<>> pq;
    auto relax = [&](int v, int k, long long c) { if (c < d[v][k]) { d[v][k] = c; pq.push({c, v, k}); } };
    relax(s, 0, 0);                               // @init
    while (!pq.empty()) {
        auto [c, u, k] = pq.top(); pq.pop();      // @pop
        if (c > d[u][k]) continue;                // @stale
        for (auto [v, w] : adj[u]) {
            relax(v, k, c + w);                   // @full
            if (k == 0) relax(v, 1, c + w / 2);   // @half
        }
    }
    return min(d[t][0], d[t][1]);                 // @done
}`,
    java: `long coupon(int n, List<List<int[]>> adj, int s, int t) {
    long[][] d = new long[n][2];
    for (long[] row : d) Arrays.fill(row, Long.MAX_VALUE);
    PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
    d[s][0] = 0; pq.add(new long[] {0, s, 0});    // @init
    while (!pq.isEmpty()) {
        long[] top = pq.poll();
        long c = top[0]; int u = (int) top[1], k = (int) top[2];   // @pop
        if (c > d[u][k]) continue;                // @stale
        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            if (c + w < d[v][k]) { d[v][k] = c + w; pq.add(new long[] {c + w, v, k}); }   // @full
            if (k == 0 && c + w / 2 < d[v][1]) { d[v][1] = c + w / 2; pq.add(new long[] {c + w / 2, v, 1}); }   // @half
        }
    }
    return Math.min(d[t][0], d[t][1]);            // @done
}`,
    python: `def coupon(n, adj, s, t):
    d = [[INF, INF] for _ in range(n)]
    d[s][0] = 0
    pq = [(0, s, 0)]                 # @init
    while pq:
        c, u, k = heapq.heappop(pq)  # @pop
        if c > d[u][k]:
            continue                 # @stale
        for v, w in adj[u]:
            if c + w < d[v][k]:
                d[v][k] = c + w
                heapq.heappush(pq, (c + w, v, k))   # @full
            if k == 0 and c + w // 2 < d[v][1]:
                d[v][1] = c + w // 2
                heapq.heappush(pq, (c + w // 2, v, 1))   # @half
    return min(d[t])                 # @done`,
    js: `function coupon(n, adj, s, t) {
  const d = Array.from({ length: n }, () => [Infinity, Infinity]);
  const pq = new MinHeap();           // entries [c, u, k], smallest c first
  d[s][0] = 0; pq.push([0, s, 0]);    // @init
  while (pq.size) {
    const [c, u, k] = pq.pop();       // @pop
    if (c > d[u][k]) continue;        // @stale
    for (const [v, w] of adj[u]) {
      if (c + w < d[v][k]) { d[v][k] = c + w; pq.push([c + w, v, k]); }   // @full
      const h = c + Math.floor(w / 2);
      if (k === 0 && h < d[v][1]) { d[v][1] = h; pq.push([h, v, 1]); }   // @half
    }
  }
  return Math.min(d[t][0], d[t][1]);  // @done
}`,
    c: `/* state 2 * city + used; hpush / hpop: a min-heap of (cost, state) */
long long coupon(int n, const int *start, const int *to, const long long *wt, int s, int t, long long *d) {
    for (int i = 0; i < 2 * n; i++) d[i] = LLONG_MAX;
    d[2 * s] = 0; hpush(0, 2 * s);                // @init
    while (hsize() > 0) {
        long long c; int st;
        hpop(&c, &st);                            // @pop
        if (c > d[st]) continue;                  // @stale
        int u = st / 2, k = st % 2;
        for (int e = start[u]; e < start[u + 1]; e++) {
            int v = to[e];
            if (c + wt[e] < d[2 * v + k]) { d[2 * v + k] = c + wt[e]; hpush(d[2 * v + k], 2 * v + k); }   // @full
            if (k == 0 && c + wt[e] / 2 < d[2 * v + 1]) { d[2 * v + 1] = c + wt[e] / 2; hpush(d[2 * v + 1], 2 * v + 1); }   // @half
        }
    }
    return d[2 * t] < d[2 * t + 1] ? d[2 * t] : d[2 * t + 1];   // @done
}`,
  },
  run: ({ edges, start, target }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 5, maxEdges: 7 })
    for (const e of E) if (Number(e.w) < 1) throw new Error('Use prices of 1 or more.')
    const s = needNode(nodes, start, 'From')
    const tg = needNode(nodes, target, 'To')
    const adj = wadjacency(nodes, E, true)
    // lay the cities out left to right by fewest flights from s, then by name
    const hop: Record<string, number> = { [s]: 0 }
    const q = [s]
    for (let h = 0; h < q.length; h++) for (const { to } of adj.get(q[h])!) if (hop[to] === undefined) { hop[to] = hop[q[h]] + 1; q.push(to) }
    const cols = [...nodes].sort((a, b) => (hop[a] ?? 99) - (hop[b] ?? 99) || byName(a, b))
    const X = (n: string) => Math.round(10 + (80 * cols.indexOf(n)) / Math.max(1, cols.length - 1))
    const id = (n: string, k: number) => `${n}${k}`
    const states: GraphNode[] = []
    for (const k of [0, 1]) for (const n of cols) states.push({ id: id(n, k), label: `${n}${k ? '′' : ''}`, x: X(n), y: k ? 78 : 22 })
    const arrows: GraphEdge[] = []
    for (const e of E) {
      const w = Number(e.w)
      arrows.push({ from: id(e.from, 0), to: id(e.to, 0), w })
      arrows.push({ from: id(e.from, 1), to: id(e.to, 1), w })
      arrows.push({ from: id(e.from, 0), to: id(e.to, 1), w: Math.floor(w / 2) })
    }
    return trace((t) => {
      const G = t.graph('g', states, arrows, { label: 'top: coupon held · bottom (′): coupon used', directed: true })
      const H = new HeapRow(t.array('heap', [], { label: 'heap (next to pop on the left)' }))
      const d: Record<string, number> = Object.fromEntries(states.map((x) => [x.id, INF]))
      const done = new Set<string>()
      const name = (st: string) => `${st.slice(0, -1)}${st.endsWith('1') ? '′' : ''}`
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, 'done')
        G.role(id(tg, 0), done.has(id(tg, 0)) ? 'done' : 'found').role(id(tg, 1), done.has(id(tg, 1)) ? 'done' : 'found')
      }
      for (const x of states) G.note(x.id, '∞')
      d[id(s, 0)] = 0
      G.note(id(s, 0), '0')
      H.push(0, name(id(s, 0)))
      const pending: string[] = [id(s, 0)]
      paint()
      t.step('init', `Start at ${s} with the coupon (top row), price 0. A flight u→v of price w gives three arrows: u→v (w), u′→v′ (w), and u→v′ (⌊w/2⌋, spending the coupon).`, { state: '–', price: '–' })
      while (H.size) {
        const top = H.pop()
        const st = pending.splice(pending.findIndex((x) => name(x) === top.v), 1)[0]
        paint()
        if (top.k > d[st]) {
          G.role(st, 'dim')
          t.step('stale', `${top.v}:${top.k} is stale (${top.v} is final at ${d[st]}). Skip it.`, { state: top.v, price: top.k })
          continue
        }
        done.add(st)
        paint()
        G.role(st, 'active')
        t.step('pop', `${top.v} is final at ${top.k}${st.endsWith('1') ? ' (coupon already spent)' : ' (coupon still held)'}.`, { state: top.v, price: top.k })
        const u = st.slice(0, -1)
        const k = Number(st.slice(-1))
        for (const { to: v, w } of adj.get(u)!) {
          const tries: [string, number, 'full' | 'half'][] = [[id(v, k), top.k + w, 'full']]
          if (k === 0) tries.push([id(v, 1), top.k + Math.floor(w / 2), 'half'])
          for (const [to, c, kind] of tries) {
            if (done.has(to)) continue
            paint()
            G.role(st, 'active').edgeRole(st, to, 'active').role(to, 'compare')
            const better = c < d[to]
            const old = show(d[to])
            if (better) {
              d[to] = c
              G.note(to, String(c))
              H.push(c, name(to))
              pending.push(to)
            }
            const what = kind === 'full' ? `${name(st)}→${name(to)} at full price ${w}` : `${name(st)}→${name(to)} spending the coupon: ⌊${w}/2⌋ = ${Math.floor(w / 2)}`
            t.step(kind, `${what}: ${top.k} + ${kind === 'full' ? w : Math.floor(w / 2)} = ${c}${better ? `, better than ${old}.` : `, not better than ${old}.`}`, { state: top.v, price: top.k })
          }
        }
      }
      paint()
      const best = Math.min(d[id(tg, 0)], d[id(tg, 1)])
      t.step('done', best === INF ? `${tg} can't be reached.` : `Cheapest to ${tg}: ${show(d[id(tg, 0)])} without the coupon, ${show(d[id(tg, 1)])} with it, so ${best}. Adding one bit to the state turned a tricky rule into a plain shortest path.`, { state: '–', price: best === INF ? '∞' : best })
    })
  },
}

/* ───────────────────────── Keys and doors ───────────────────────── */

export const spKeys: Algorithm = {
  id: 'sp-keys',
  title: 'Keys and doors: BFS over (cell, keys held)',
  blurb: 'With different keys in your pocket the same cell is a different situation. BFS over pairs (cell, key set); each key set is its own copy of the maze.',
  legend: { active: 'state taken from the queue', new: 'key picked up', removed: 'locked door', done: 'visited with these keys', found: 'all keys' },
  inputs: [{ name: 'grid', label: 'Maze', type: 'string', default: '@.a#b .#.#. ..A..', hint: 'Rows separated by spaces: @ start, . open, # wall, a b keys, A B their doors' }],
  random: () => ({ grid: ['@.a#b .#.#. ..A..', 'a.#b @.#A ..B.', '@..a .##. b.A.'][rint(0, 2)] }),
  code: {
    pseudo: `
function collectKeys(grid, start)
  full ← all key bits; seen ← {(start, 0)}; queue ← [(start, 0, 0)]   // @start
  while queue is not empty
    (cell, keys, d) ← pop front          // @pop
    if keys = full: return d             // @found
    for each open neighbour v of cell
      if v is a door without its key: skip   // @door
      k2 ← keys plus v's key, if any     // @key
      if (v, k2) not in seen: add it; push (v, k2, d + 1)
  return −1                              // @none`,
    cpp: `int collectKeys(const vector<string>& g, int start, int keyCount) {
    int R = g.size(), C = g[0].size(), full = (1 << keyCount) - 1;
    vector<int> dist(R * C * 64, -1);             // state = cell * 64 + keys
    queue<int> q;
    dist[start * 64] = 0; q.push(start * 64);     // @start
    int dy[] = {-1, 0, 1, 0}, dx[] = {0, 1, 0, -1};
    while (!q.empty()) {
        int s = q.front(); q.pop();               // @pop
        int cell = s / 64, keys = s % 64;
        if (keys == full) return dist[s];         // @found
        for (int k = 0; k < 4; k++) {
            int y = cell / C + dy[k], x = cell % C + dx[k];
            if (y < 0 || y >= R || x < 0 || x >= C || g[y][x] == '#') continue;
            char ch = g[y][x];
            if (isupper(ch) && !(keys >> (ch - 'A') & 1)) continue;   // @door
            int k2 = islower(ch) ? keys | 1 << (ch - 'a') : keys;   // @key
            int t = (y * C + x) * 64 + k2;
            if (dist[t] < 0) { dist[t] = dist[s] + 1; q.push(t); }
        }
    }
    return -1;                                    // @none
}`,
    java: `int collectKeys(char[][] g, int start, int keyCount) {
    int R = g.length, C = g[0].length, full = (1 << keyCount) - 1;
    int[] dist = new int[R * C * 64];             // state = cell * 64 + keys
    Arrays.fill(dist, -1);
    ArrayDeque<Integer> q = new ArrayDeque<>();
    dist[start * 64] = 0; q.add(start * 64);      // @start
    int[] dy = {-1, 0, 1, 0}, dx = {0, 1, 0, -1};
    while (!q.isEmpty()) {
        int s = q.poll();                         // @pop
        int cell = s / 64, keys = s % 64;
        if (keys == full) return dist[s];         // @found
        for (int k = 0; k < 4; k++) {
            int y = cell / C + dy[k], x = cell % C + dx[k];
            if (y < 0 || y >= R || x < 0 || x >= C || g[y][x] == '#') continue;
            char ch = g[y][x];
            if (Character.isUpperCase(ch) && (keys >> (ch - 'A') & 1) == 0) continue;   // @door
            int k2 = Character.isLowerCase(ch) ? keys | 1 << (ch - 'a') : keys;   // @key
            int t = (y * C + x) * 64 + k2;
            if (dist[t] < 0) { dist[t] = dist[s] + 1; q.add(t); }
        }
    }
    return -1;                                    // @none
}`,
    python: `def collect_keys(g, start, key_count):
    R, C, full = len(g), len(g[0]), (1 << key_count) - 1
    seen = {(start, 0)}
    q = deque([(start, 0, 0)])       # @start
    while q:
        (y, x), keys, d = q.popleft()   # @pop
        if keys == full:
            return d                 # @found
        for ny, nx in ((y - 1, x), (y, x + 1), (y + 1, x), (y, x - 1)):
            if not (0 <= ny < R and 0 <= nx < C) or g[ny][nx] == '#':
                continue
            ch = g[ny][nx]
            if ch.isupper() and not keys >> (ord(ch) - 65) & 1:
                continue             # @door
            k2 = keys | (1 << (ord(ch) - 97)) if ch.islower() else keys   # @key
            if ((ny, nx), k2) not in seen:
                seen.add(((ny, nx), k2))
                q.append(((ny, nx), k2, d + 1))
    return -1                        # @none`,
    js: `function collectKeys(g, start, keyCount) {
  const R = g.length, C = g[0].length, full = (1 << keyCount) - 1;
  const dist = new Int32Array(R * C * 64).fill(-1);   // state = cell * 64 + keys
  dist[start * 64] = 0;
  const q = [start * 64];             // @start
  const dy = [-1, 0, 1, 0], dx = [0, 1, 0, -1];
  for (let h = 0; h < q.length; h++) {
    const s = q[h], cell = s >> 6, keys = s & 63;   // @pop
    if (keys === full) return dist[s];   // @found
    for (let k = 0; k < 4; k++) {
      const y = Math.floor(cell / C) + dy[k], x = (cell % C) + dx[k];
      if (y < 0 || y >= R || x < 0 || x >= C || g[y][x] === '#') continue;
      const ch = g[y][x];
      if (ch >= 'A' && ch <= 'Z' && !((keys >> (ch.charCodeAt(0) - 65)) & 1)) continue;   // @door
      const k2 = ch >= 'a' && ch <= 'z' ? keys | (1 << (ch.charCodeAt(0) - 97)) : keys;   // @key
      const t = (y * C + x) * 64 + k2;
      if (dist[t] < 0) { dist[t] = dist[s] + 1; q.push(t); }
    }
  }
  return -1;                          // @none
}`,
    c: `int collectKeys(int R, int C, char g[][32], int start, int keyCount, int *dist, int *q) {
    int full = (1 << keyCount) - 1, h = 0, t = 0;
    for (int i = 0; i < R * C * 64; i++) dist[i] = -1;   /* state = cell * 64 + keys */
    dist[start * 64] = 0; q[t++] = start * 64;    // @start
    int dy[] = {-1, 0, 1, 0}, dx[] = {0, 1, 0, -1};
    while (h < t) {
        int s = q[h++], cell = s / 64, keys = s % 64;   // @pop
        if (keys == full) return dist[s];         // @found
        for (int k = 0; k < 4; k++) {
            int y = cell / C + dy[k], x = cell % C + dx[k];
            if (y < 0 || y >= R || x < 0 || x >= C || g[y][x] == '#') continue;
            char ch = g[y][x];
            if (ch >= 'A' && ch <= 'Z' && !(keys >> (ch - 'A') & 1)) continue;   // @door
            int k2 = ch >= 'a' && ch <= 'z' ? keys | 1 << (ch - 'a') : keys;   // @key
            int st = (y * C + x) * 64 + k2;
            if (dist[st] < 0) { dist[st] = dist[s] + 1; q[t++] = st; }
        }
    }
    return -1;                                    // @none
}`,
  },
  run: ({ grid }) => {
    const g = parseGrid(String(grid), { chars: '.#@abcAB'.replace('c', ''), maxR: 5, maxC: 7 })
    const R = g.length
    const C = g[0].length
    const at: [number, number][] = []
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === '@') at.push([r, c])
    if (at.length !== 1) throw new Error('Put exactly one @ (the start) in the maze.')
    const keys = [...new Set(g.flat().filter((ch) => /[ab]/.test(ch)))].sort()
    if (!keys.length) throw new Error('Put at least one key (a or b) in the maze.')
    for (const ch of g.flat()) if (/[AB]/.test(ch) && !keys.includes(ch.toLowerCase())) throw new Error(`Door ${ch} has no key ${ch.toLowerCase()} in the maze.`)
    const full = keys.reduce((m, ch) => m | (1 << (ch.charCodeAt(0) - 97)), 0)
    const held = (mask: number) => keys.filter((ch) => mask >> (ch.charCodeAt(0) - 97) & 1).join('') || 'none'
    return trace((t) => {
      const T = t.grid('g', g.map((row) => row.map((x) => x)), { label: 'maze (marked: visited with the keys held now)' })
      const seen = new Map<number, Set<string>>()
      const visit = (mask: number, r: number, c: number) => {
        if (!seen.has(mask)) seen.set(mask, new Set())
        const s = seen.get(mask)!
        if (s.has(`${r},${c}`)) return false
        s.add(`${r},${c}`)
        return true
      }
      const paint = (mask: number) => {
        T.clear()
        for (const k of seen.get(mask) ?? []) {
          const [r, c] = k.split(',').map(Number)
          T.role(r, c, 'done')
        }
      }
      const q: [number, number, number, number][] = [[at[0][0], at[0][1], 0, 0]]
      visit(0, at[0][0], at[0][1])
      paint(0)
      T.role(at[0][0], at[0][1], 'active')
      t.step('start', `Start at @ with no keys. The goal: hold ${keys.join(' and ')}. A state is (cell, keys held), so the same cell may be visited once per key set.`, { keys: 'none', steps: 0, states: 1 })
      let states = 1
      for (let h = 0; h < q.length; h++) {
        const [y, x, mask, d] = q[h]
        paint(mask)
        if (mask === full) {
          T.role(y, x, 'found')
          t.step('found', `This state holds every key after ${d} steps. BFS hands out states in order of steps, so ${d} is the fewest.`, { keys: held(mask), steps: d, states })
          return
        }
        T.role(y, x, 'active')
        t.step('pop', `Take (${y}, ${x}) holding ${held(mask)}, after ${d} step${d === 1 ? '' : 's'}.`, { keys: held(mask), steps: d, states })
        for (const [dy, dx] of DIRS) {
          const ny = y + dy
          const nx = x + dx
          if (ny < 0 || ny >= R || nx < 0 || nx >= C || g[ny][nx] === '#') continue
          const ch = g[ny][nx]
          if (/[AB]/.test(ch) && !(mask >> (ch.charCodeAt(0) - 65) & 1)) {
            paint(mask)
            T.role(y, x, 'active').role(ny, nx, 'removed')
            t.step('door', `Door ${ch} at (${ny}, ${nx}) is locked: key ${ch.toLowerCase()} is not in the pocket yet.`, { keys: held(mask), steps: d, states })
            continue
          }
          const m2 = /[ab]/.test(ch) ? mask | (1 << (ch.charCodeAt(0) - 97)) : mask
          if (!visit(m2, ny, nx)) continue
          states++
          q.push([ny, nx, m2, d + 1])
          if (m2 !== mask) {
            paint(m2)
            T.role(ny, nx, 'new')
            t.step('key', `Step onto key ${ch} at (${ny}, ${nx}): the state changes to holding ${held(m2)}. That is a fresh copy of the maze, so cells already visited without it can be visited again.`, { keys: held(m2), steps: d + 1, states })
          }
        }
      }
      T.clear()
      t.step('none', 'The queue ran out before any state held every key: -1.', { keys: '–', steps: '–', states })
    })
  },
}

/* ───────────────────────── The gentlest hike ───────────────────────── */

export const spMinEffort: Algorithm = {
  id: 'sp-min-effort',
  title: 'The gentlest hike: Dijkstra with max',
  blurb: 'A route costs its largest step. Max never goes down along a route, so Dijkstra still works with max in place of +.',
  legend: { active: 'cell popped', compare: 'step being tried', done: 'final', found: 'the goal' },
  inputs: [{ name: 'heights', label: 'Heights', type: 'string', default: '1 2 2 / 3 8 2 / 5 3 5', hint: 'Rows separated by /, numbers by spaces' }],
  random: () => {
    const C = rint(3, 4)
    return { heights: Array.from({ length: 3 }, () => Array.from({ length: C }, () => rint(1, 9)).join(' ')).join(' / ') }
  },
  code: {
    pseudo: `
function gentlest(h)
  effort[all] ← ∞; effort[start] ← 0; heap ← [(0, start)]   // @init
  while heap is not empty
    (e, c) ← pop smallest                // @pop
    if e > effort[c]: continue           // @stale
    for each neighbour v of c
      cand ← max(e, |h[v] − h[c]|)
      if cand < effort[v]
        effort[v] ← cand; push (cand, v) // @relax
      else: keep effort[v]               // @keep
  return effort[goal]                    // @done`,
    cpp: `int gentlest(const vector<vector<int>>& h) {
    int R = h.size(), C = h[0].size();
    vector<int> effort(R * C, INT_MAX);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    effort[0] = 0; pq.push({0, 0});               // @init
    int dy[] = {-1, 0, 1, 0}, dx[] = {0, 1, 0, -1};
    while (!pq.empty()) {
        auto [e, c] = pq.top(); pq.pop();         // @pop
        if (e > effort[c]) continue;              // @stale
        for (int k = 0; k < 4; k++) {
            int y = c / C + dy[k], x = c % C + dx[k];
            if (y < 0 || y >= R || x < 0 || x >= C) continue;
            int cand = max(e, abs(h[y][x] - h[c / C][c % C]));
            if (cand < effort[y * C + x]) {
                effort[y * C + x] = cand; pq.push({cand, y * C + x});   // @relax
            }                                     // @keep
        }
    }
    return effort[R * C - 1];                     // @done
}`,
    java: `int gentlest(int[][] h) {
    int R = h.length, C = h[0].length;
    int[] effort = new int[R * C];
    Arrays.fill(effort, Integer.MAX_VALUE);
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);
    effort[0] = 0; pq.add(new int[] {0, 0});      // @init
    int[] dy = {-1, 0, 1, 0}, dx = {0, 1, 0, -1};
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int e = top[0], c = top[1];               // @pop
        if (e > effort[c]) continue;              // @stale
        for (int k = 0; k < 4; k++) {
            int y = c / C + dy[k], x = c % C + dx[k];
            if (y < 0 || y >= R || x < 0 || x >= C) continue;
            int cand = Math.max(e, Math.abs(h[y][x] - h[c / C][c % C]));
            if (cand < effort[y * C + x]) {
                effort[y * C + x] = cand; pq.add(new int[] {cand, y * C + x});   // @relax
            }                                     // @keep
        }
    }
    return effort[R * C - 1];                     // @done
}`,
    python: `def gentlest(h):
    R, C = len(h), len(h[0])
    effort = [[INF] * C for _ in range(R)]
    effort[0][0] = 0
    pq = [(0, 0, 0)]                 # @init
    while pq:
        e, y, x = heapq.heappop(pq)  # @pop
        if e > effort[y][x]:
            continue                 # @stale
        for ny, nx in ((y - 1, x), (y, x + 1), (y + 1, x), (y, x - 1)):
            if 0 <= ny < R and 0 <= nx < C:
                cand = max(e, abs(h[ny][nx] - h[y][x]))
                if cand < effort[ny][nx]:
                    effort[ny][nx] = cand
                    heapq.heappush(pq, (cand, ny, nx))   # @relax
                # otherwise keep it  # @keep
    return effort[R - 1][C - 1]      # @done`,
    js: `function gentlest(h) {
  const R = h.length, C = h[0].length;
  const effort = new Array(R * C).fill(Infinity);
  const pq = new MinHeap();           // pairs [e, cell]
  effort[0] = 0; pq.push([0, 0]);     // @init
  const dy = [-1, 0, 1, 0], dx = [0, 1, 0, -1];
  while (pq.size) {
    const [e, c] = pq.pop();          // @pop
    if (e > effort[c]) continue;      // @stale
    for (let k = 0; k < 4; k++) {
      const y = Math.floor(c / C) + dy[k], x = (c % C) + dx[k];
      if (y < 0 || y >= R || x < 0 || x >= C) continue;
      const cand = Math.max(e, Math.abs(h[y][x] - h[Math.floor(c / C)][c % C]));
      if (cand < effort[y * C + x]) {
        effort[y * C + x] = cand; pq.push([cand, y * C + x]);   // @relax
      }                               // @keep
    }
  }
  return effort[R * C - 1];           // @done
}`,
    c: `int gentlest(int R, int C, const int *h, long long *effort) {
    for (int i = 0; i < R * C; i++) effort[i] = LLONG_MAX;
    effort[0] = 0; hpush(0, 0);                   // @init
    int dy[] = {-1, 0, 1, 0}, dx[] = {0, 1, 0, -1};
    while (hsize() > 0) {
        long long e; int c;
        hpop(&e, &c);                             // @pop
        if (e > effort[c]) continue;              // @stale
        for (int k = 0; k < 4; k++) {
            int y = c / C + dy[k], x = c % C + dx[k];
            if (y < 0 || y >= R || x < 0 || x >= C) continue;
            long long step = llabs((long long)h[y * C + x] - h[c]);
            long long cand = e > step ? e : step;
            if (cand < effort[y * C + x]) {
                effort[y * C + x] = cand; hpush(cand, y * C + x);   // @relax
            }                                     // @keep
        }
    }
    return (int)effort[R * C - 1];                // @done
}`,
  },
  run: ({ heights }) => {
    const rows = String(heights).trim().split('/').map((r) => r.trim().split(/[\s,]+/).filter(Boolean).map(Number))
    const R = rows.length
    const C = rows[0]?.length ?? 0
    if (!R || !C || rows.some((r) => r.length !== C)) throw new Error('Every row needs the same number of heights, like 1 2 2 / 3 8 2.')
    if (rows.flat().some((x) => !Number.isInteger(x) || x < 0 || x > 99)) throw new Error('Use whole heights from 0 to 99.')
    if (R > 5 || C > 6) throw new Error('Keep the grid within 5 rows and 6 columns.')
    return trace((t) => {
      const T = t.grid('g', rows.map((r) => r.map((x) => x)), { label: 'heights' })
      const Ef = t.grid('e', rows.map((r) => r.map(() => '∞')), { label: 'least effort to reach each cell' })
      const H = new HeapRow(t.array('heap', [], { label: 'heap (next to pop on the left)' }))
      const eff: number[][] = rows.map((r) => r.map(() => INF))
      const done: [number, number][] = []
      const paint = () => {
        T.clear()
        Ef.clear()
        for (const [r, c] of done) {
          T.role(r, c, 'done')
          Ef.role(r, c, 'done')
        }
        Ef.role(R - 1, C - 1, done.some(([r, c]) => r === R - 1 && c === C - 1) ? 'done' : 'found')
      }
      eff[0][0] = 0
      Ef.set(0, 0, 0)
      H.push(0, '0,0')
      paint()
      t.step('init', 'The top-left cell costs nothing yet. A route\'s effort is its steepest step, so extending a route can keep or raise it, never lower it.', { cell: '–', effort: '–' })
      while (H.size) {
        const { k: e, v } = H.pop()
        const [y, x] = v.split(',').map(Number)
        paint()
        if (e > eff[y][x]) {
          Ef.role(y, x, 'dim')
          t.step('stale', `(${y}, ${x}):${e} is stale; that cell is final at ${eff[y][x]}.`, { cell: v, effort: e })
          continue
        }
        done.push([y, x])
        paint()
        T.role(y, x, 'active')
        Ef.role(y, x, 'active')
        if (y === R - 1 && x === C - 1) {
          t.step('done', `The goal comes out of the heap with effort ${e}: no route has a gentler steepest step.`, { cell: v, effort: e })
          return
        }
        t.step('pop', `(${y}, ${x}) is final with effort ${e}.`, { cell: v, effort: e })
        for (const [dy, dx] of DIRS) {
          const ny = y + dy
          const nx = x + dx
          if (ny < 0 || ny >= R || nx < 0 || nx >= C || done.some(([r, c]) => r === ny && c === nx)) continue
          const step = Math.abs(rows[ny][nx] - rows[y][x])
          const cand = Math.max(e, step)
          paint()
          T.role(y, x, 'active').role(ny, nx, 'compare')
          if (cand < eff[ny][nx]) {
            const old = show(eff[ny][nx])
            eff[ny][nx] = cand
            Ef.set(ny, nx, cand)
            Ef.role(ny, nx, 'compare')
            H.push(cand, `${ny},${nx}`)
            t.step('relax', `Step to (${ny}, ${nx}): |${rows[ny][nx]} − ${rows[y][x]}| = ${step}, so max(${e}, ${step}) = ${cand}, better than ${old}.`, { cell: v, effort: e })
          } else {
            t.step('keep', `Step to (${ny}, ${nx}): max(${e}, ${step}) = ${cand}, not better than ${eff[ny][nx]}.`, { cell: v, effort: e })
          }
        }
      }
    })
  },
}

export const algorithms3: Algorithm[] = [spFloyd, spClosure, spDag, spCoupon, spKeys, spMinEffort]
