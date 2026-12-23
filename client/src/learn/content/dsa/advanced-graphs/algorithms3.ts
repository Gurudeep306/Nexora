import { trace } from '../../../engine/tracer'
import type { TGraph } from '../../../engine/tracer'
import type { Algorithm, GraphNode } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { byName, parseEdges } from '../graph-basics/kit'
import { wOf } from '../shortest-paths/kit'

/*
 * Maximum flow: augmenting paths found by DFS (Ford–Fulkerson, with the undo
 * of a reverse edge), by BFS (Edmonds–Karp) and in layers (Dinic), and the
 * minimum cut read off the last search.
 */

interface FE {
  from: string
  to: string
  cap: number
  flow: number
}
/** One step of an augmenting path: along an edge (fwd) or back against its flow (an undo). */
interface Arc {
  to: string
  i: number
  fwd: boolean
  room: number
}

const NET_HINT = 'Pipes like S-A:3 (from S to A, capacity 3); source S, sink T'

function readNet(text: unknown) {
  const g = parseEdges(String(text), { weighted: true, maxNodes: 8, maxEdges: 12 })
  if (!g.nodes.includes('S') || !g.nodes.includes('T')) throw new Error('Name the source S and the sink T.')
  const keys = new Set(g.edges.map((e) => `${e.from}-${e.to}`))
  for (const e of g.edges) {
    if (!Number.isInteger(e.w) || wOf(e) < 1 || wOf(e) > 99) throw new Error(`Give every pipe a whole capacity from 1 to 99 (${e.from}-${e.to} has ${e.w}).`)
    if (keys.has(`${e.to}-${e.from}`)) throw new Error(`${e.from}-${e.to} and ${e.to}-${e.from} are both listed; keep one direction per pair here.`)
    if (e.to === 'S' || e.from === 'T') throw new Error(`${e.from}-${e.to}: pipes never flow into S or out of T here.`)
  }
  const E: FE[] = g.edges.map((e) => ({ from: e.from, to: e.to, cap: wOf(e), flow: 0 }))
  // Columns by BFS distance from S (T always last), so flow runs left to right.
  const lvl: Record<string, number> = { S: 0 }
  const q = ['S']
  for (let h = 0; h < q.length; h++)
    for (const e of E)
      if (e.from === q[h] && lvl[e.to] === undefined) {
        lvl[e.to] = lvl[q[h]] + 1
        q.push(e.to)
      }
  let maxL = Math.max(1, ...g.nodes.filter((v) => v !== 'T' && lvl[v] !== undefined).map((v) => lvl[v])) + 1
  for (const v of g.nodes) if (lvl[v] === undefined && v !== 'T') lvl[v] = maxL - 1
  if (g.nodes.some((v) => v !== 'T' && lvl[v] >= maxL)) maxL++
  lvl.T = maxL
  const cols = new Map<number, string[]>()
  for (const v of [...g.nodes].sort(byName)) cols.set(lvl[v], [...(cols.get(lvl[v]) ?? []), v])
  const layout: GraphNode[] = []
  for (const [L, ids] of cols)
    ids.forEach((id, i) => layout.push({ id, x: Math.round(8 + (84 * L) / maxL), y: Math.round(ids.length === 1 ? 50 : 14 + (72 * i) / (ids.length - 1)) }))
  return { nodes: g.nodes, E, layout }
}

/** The residual moves out of u, in name order (forward before an undo to the same node). */
function arcs(E: FE[], u: string): Arc[] {
  const out: Arc[] = []
  E.forEach((e, i) => {
    if (e.from === u && e.cap - e.flow > 0) out.push({ to: e.to, i, fwd: true, room: e.cap - e.flow })
    if (e.to === u && e.flow > 0) out.push({ to: e.from, i, fwd: false, room: e.flow })
  })
  return out.sort((a, b) => byName(a.to, b.to) || Number(b.fwd) - Number(a.fwd))
}

const push = (E: FE[], path: Arc[], d: number) => {
  for (const a of path) E[a.i].flow += a.fwd ? d : -d
}

function paintNet(G: TGraph, E: FE[], path: Arc[] = [], hide?: (e: FE) => boolean) {
  G.clear()
  for (const e of E) {
    G.setWeight(e.from, e.to, `${e.flow}/${e.cap}`)
    G.edgeRole(e.from, e.to, (hide ? hide(e) : e.flow === 0) ? 'dim' : null)
  }
  for (const a of path) G.edgeRole(E[a.i].from, E[a.i].to, a.fwd ? 'compare' : 'pivot')
}

const net = (E: FE[]) => E.map((e) => ({ from: e.from, to: e.to, w: `${e.flow}/${e.cap}` }))

/** "S→A→B→T" with an undo written as "B⇠A". */
function pathText(path: Arc[], E: FE[]) {
  let s = 'S'
  for (const a of path) s += a.fwd ? `→${a.to}` : `⇠${a.to}`
  return s + (path.some((a) => !a.fwd) ? ` (⇠ undoes flow on ${path.filter((a) => !a.fwd).map((a) => `${E[a.i].from}→${E[a.i].to}`).join(', ')})` : '')
}

/** Max flow value by Edmonds–Karp (used for random inputs' sanity and closing notes). */
function maxFlowValue(E0: FE[], nodes: string[]) {
  const E = E0.map((e) => ({ ...e, flow: 0 }))
  let total = 0
  for (;;) {
    const via: Record<string, Arc> = {}
    const q = ['S']
    const seen = new Set(q)
    for (let h = 0; h < q.length && !seen.has('T'); h++)
      for (const a of arcs(E, q[h]))
        if (!seen.has(a.to)) {
          seen.add(a.to)
          via[a.to] = a
          q.push(a.to)
        }
    if (!seen.has('T')) return total
    const path: Arc[] = []
    for (let v = 'T'; v !== 'S'; ) {
      const a = via[v]
      path.unshift(a)
      v = a.fwd ? E[a.i].from : E[a.i].to
    }
    const d = Math.min(...path.map((a) => a.room))
    push(E, path, d)
    total += d
    if (total > 10000 || nodes.length === 0) return total
  }
}

function randomNet() {
  const mids = 'ABCD'.slice(0, rint(3, 4)).split('')
  const k = mids.length
  const out: string[] = []
  const have = new Set<string>()
  const put = (a: string, b: string, lo: number, hi: number) => {
    if (a === b || have.has(`${a}-${b}`) || have.has(`${b}-${a}`)) return
    have.add(`${a}-${b}`)
    out.push(`${a}-${b}:${rint(lo, hi)}`)
  }
  put('S', mids[0], 2, 9)
  put('S', mids[1], 2, 9)
  for (let i = 0; i + 1 < k; i++) put(mids[i], mids[i + 1], 1, 6)
  put(mids[k - 2], 'T', 2, 9)
  put(mids[k - 1], 'T', 2, 9)
  for (let r = rint(0, 2); r > 0; r--) {
    const a = rint(0, k - 3)
    put(mids[a], mids[rint(a + 2, k - 1)], 1, 6)
  }
  return out.join(' ')
}

/* ───────────────────────── Ford–Fulkerson with DFS ───────────────────────── */

export const agAugment: Algorithm = {
  id: 'ag-augment',
  title: 'Augmenting paths, and why flow can be undone',
  blurb: 'Find any route from S to T with room left and push as much as its narrowest pipe allows. A route may also go backwards against existing flow: that cancels an earlier choice. Stop when no route is left.',
  legend: { compare: 'the route (along a pipe)', pivot: 'the route goes back against flow: an undo', dim: 'no flow yet', active: 'the node reached now' },
  inputs: [{ name: 'net', label: 'Pipes', type: 'string', default: 'S-A:1 S-B:1 A-B:1 A-T:1 B-T:1', hint: NET_HINT }],
  random: () => ({ net: randomNet() }),
  code: {
    pseudo: `
function maxFlow(s, t)
  flow ← 0
  repeat
    d ← dfs(s, ∞) over pipes with room, and back over flow   // @search
    if d = 0: return flow                // @done
    flow += d

function dfs(u, f)
  if u = t: return f
  for each move u→v with room r, v unseen
    d ← dfs(v, min(f, r))
    if d > 0: room[u→v] −= d; room[v→u] += d; return d   // @push
  return 0`,
    cpp: `struct Edge { int to, cap; };      // edge i and its reverse are i and i ^ 1
vector<Edge> es; vector<vector<int>> g; vector<bool> seen;

int dfs(int u, int t, int f) {
    if (u == t) return f;
    seen[u] = true;
    for (int i : g[u]) {
        Edge& e = es[i];
        if (e.cap > 0 && !seen[e.to]) {
            int d = dfs(e.to, t, min(f, e.cap));
            if (d > 0) { e.cap -= d; es[i ^ 1].cap += d; return d; }   // @push
        }
    }
    return 0;
}
long long maxFlow(int n, int s, int t) {
    long long flow = 0;
    for (;;) {
        seen.assign(n, false);
        int d = dfs(s, t, INT_MAX);                // @search
        if (d == 0) return flow;                   // @done
        flow += d;
    }
}`,
    java: `int[] to, cap; List<Integer>[] g; boolean[] seen;   // edge i and its reverse are i and i ^ 1

int dfs(int u, int t, int f) {
    if (u == t) return f;
    seen[u] = true;
    for (int i : g[u]) {
        if (cap[i] > 0 && !seen[to[i]]) {
            int d = dfs(to[i], t, Math.min(f, cap[i]));
            if (d > 0) { cap[i] -= d; cap[i ^ 1] += d; return d; }   // @push
        }
    }
    return 0;
}
long maxFlow(int n, int s, int t) {
    long flow = 0;
    for (;;) {
        seen = new boolean[n];
        int d = dfs(s, t, Integer.MAX_VALUE);      // @search
        if (d == 0) return flow;                   // @done
        flow += d;
    }
}`,
    python: `# edges as [to, cap]; edge i and its reverse are i and i ^ 1
def max_flow(n, g, es, s, t):
    def dfs(u, f, seen):
        if u == t:
            return f
        seen[u] = True
        for i in g[u]:
            v, c = es[i]
            if c > 0 and not seen[v]:
                d = dfs(v, min(f, c), seen)
                if d > 0:
                    es[i][1] -= d; es[i ^ 1][1] += d   # @push
                    return d
        return 0

    flow = 0
    while True:
        d = dfs(s, float('inf'), [False] * n)      # @search
        if d == 0:
            return flow                            # @done
        flow += d`,
    js: `// edges as [to, cap]; edge i and its reverse are i and i ^ 1
function maxFlow(n, g, es, s, t) {
  const dfs = (u, f, seen) => {
    if (u === t) return f;
    seen[u] = true;
    for (const i of g[u]) {
      const [v, c] = es[i];
      if (c > 0 && !seen[v]) {
        const d = dfs(v, Math.min(f, c), seen);
        if (d > 0) { es[i][1] -= d; es[i ^ 1][1] += d; return d; }   // @push
      }
    }
    return 0;
  };
  let flow = 0;
  for (;;) {
    const d = dfs(s, Infinity, new Array(n).fill(false));   // @search
    if (d === 0) return flow;                    // @done
    flow += d;
  }
}`,
    c: `/* to[], cap[]: edge i and its reverse are i and i ^ 1; adjacency as linked lists head/nxt */
static int dfs(int u, int t, int f) {
    if (u == t) return f;
    seen[u] = 1;
    for (int i = head[u]; i != -1; i = nxt[i]) {
        if (cap[i] > 0 && !seen[to[i]]) {
            int d = dfs(to[i], t, f < cap[i] ? f : cap[i]);
            if (d > 0) { cap[i] -= d; cap[i ^ 1] += d; return d; }   // @push
        }
    }
    return 0;
}
long long maxFlow(int n, int s, int t) {
    long long flow = 0;
    for (;;) {
        memset(seen, 0, n);
        int d = dfs(s, t, INT_MAX);                // @search
        if (d == 0) return flow;                   // @done
        flow += d;
    }
}`,
  },
  run: ({ net: text }) => {
    const { E, layout } = readNet(text)
    return trace((t) => {
      const G = t.graph('g', layout, net(E), { label: 'flow/capacity on each pipe', directed: true })
      let total = 0
      for (let round = 1; round <= 30; round++) {
        const seen = new Set<string>()
        const find = (u: string): Arc[] | null => {
          if (u === 'T') return []
          seen.add(u)
          for (const a of arcs(E, u)) {
            if (seen.has(a.to)) continue
            const rest = find(a.to)
            if (rest) return [a, ...rest]
          }
          return null
        }
        const path = find('S')
        if (!path) {
          paintNet(G, E)
          for (const v of seen) G.role(v, 'found')
          t.step('done', `No route from S to T has room left, so the flow is maximum: ${total}. (S can still reach ${[...seen].filter((v) => v !== 'S').sort(byName).join(', ') || 'nothing'}.)`, { route: '–', flow: total })
          return
        }
        const d = Math.min(...path.map((a) => a.room))
        paintNet(G, E, path)
        G.role('T', 'active')
        t.step('search', `Route ${round}: ${pathText(path, E)}. The narrowest step has room ${d}.`, { route: round, flow: total })
        push(E, path, d)
        total += d
        paintNet(G, E, path)
        t.step('push', path.some((a) => !a.fwd) ? `Push ${d}. Going back against flow takes it off that pipe: the earlier route is re-routed, and S sends ${d} more in total (${total}).` : `Push ${d} along the route. Total flow ${total}.`, { route: round, flow: total })
      }
    })
  },
}

/* ───────────────────────── Edmonds–Karp ───────────────────────── */

const EK_NET = 'S-A:10 S-C:10 A-B:4 A-C:2 A-D:8 C-D:9 D-B:6 B-T:10 D-T:10'

export const agEdmondsKarp: Algorithm = {
  id: 'ag-edmonds-karp',
  title: 'Edmonds–Karp: always the shortest route',
  blurb: 'The same idea, but each route is found by BFS, so it has the fewest pipes. That one rule bounds the work by O(n · m²), whatever the capacities.',
  legend: { compare: 'the shortest route (along a pipe)', pivot: 'an undo step', dim: 'no flow yet', found: 'reached by BFS' },
  inputs: [{ name: 'net', label: 'Pipes', type: 'string', default: EK_NET, hint: NET_HINT }],
  random: () => ({ net: randomNet() }),
  code: {
    pseudo: `
function edmondsKarp(s, t)
  repeat
    BFS from s over moves with room; parent[v] = the move into v   // @bfs
    if t not reached: return flow        // @done
    d ← smallest room on the parent route from t back to s
    push d along it; flow += d           // @push`,
    cpp: `long long edmondsKarp(int n, int s, int t) {     // es, g as in the DFS version
    long long flow = 0;
    for (;;) {
        vector<int> via(n, -1); via[s] = -2;
        queue<int> q; q.push(s);
        while (!q.empty() && via[t] == -1) {
            int u = q.front(); q.pop();
            for (int i : g[u]) if (es[i].cap > 0 && via[es[i].to] == -1) { via[es[i].to] = i; q.push(es[i].to); }
        }                                          // @bfs
        if (via[t] == -1) return flow;             // @done
        int d = INT_MAX;
        for (int v = t; v != s; v = es[via[v] ^ 1].to) d = min(d, es[via[v]].cap);
        for (int v = t; v != s; v = es[via[v] ^ 1].to) { es[via[v]].cap -= d; es[via[v] ^ 1].cap += d; }
        flow += d;                                 // @push
    }
}`,
    java: `long edmondsKarp(int n, int s, int t) {            // to, cap, g as in the DFS version
    long flow = 0;
    for (;;) {
        int[] via = new int[n]; Arrays.fill(via, -1); via[s] = -2;
        ArrayDeque<Integer> q = new ArrayDeque<>(); q.add(s);
        while (!q.isEmpty() && via[t] == -1) {
            int u = q.poll();
            for (int i : g[u]) if (cap[i] > 0 && via[to[i]] == -1) { via[to[i]] = i; q.add(to[i]); }
        }                                          // @bfs
        if (via[t] == -1) return flow;             // @done
        int d = Integer.MAX_VALUE;
        for (int v = t; v != s; v = to[via[v] ^ 1]) d = Math.min(d, cap[via[v]]);
        for (int v = t; v != s; v = to[via[v] ^ 1]) { cap[via[v]] -= d; cap[via[v] ^ 1] += d; }
        flow += d;                                 // @push
    }
}`,
    python: `def edmonds_karp(n, g, es, s, t):
    flow = 0
    while True:
        via = [-1] * n; via[s] = -2
        q = deque([s])
        while q and via[t] == -1:
            u = q.popleft()
            for i in g[u]:
                v, c = es[i]
                if c > 0 and via[v] == -1:
                    via[v] = i; q.append(v)        # @bfs
        if via[t] == -1:
            return flow                            # @done
        d, v = float('inf'), t
        while v != s:
            d = min(d, es[via[v]][1]); v = es[via[v] ^ 1][0]
        v = t
        while v != s:
            es[via[v]][1] -= d; es[via[v] ^ 1][1] += d; v = es[via[v] ^ 1][0]
        flow += d                                  # @push`,
    js: `function edmondsKarp(n, g, es, s, t) {
  let flow = 0;
  for (;;) {
    const via = new Array(n).fill(-1); via[s] = -2;
    const q = [s];
    for (let h = 0; h < q.length && via[t] === -1; h++)
      for (const i of g[q[h]]) if (es[i][1] > 0 && via[es[i][0]] === -1) { via[es[i][0]] = i; q.push(es[i][0]); }   // @bfs
    if (via[t] === -1) return flow;              // @done
    let d = Infinity;
    for (let v = t; v !== s; v = es[via[v] ^ 1][0]) d = Math.min(d, es[via[v]][1]);
    for (let v = t; v !== s; v = es[via[v] ^ 1][0]) { es[via[v]][1] -= d; es[via[v] ^ 1][1] += d; }
    flow += d;                                   // @push
  }
}`,
    c: `long long edmondsKarp(int n, int s, int t) {     /* to, cap, head, nxt as in the DFS version */
    long long flow = 0;
    for (;;) {
        int h = 0, tl = 0;
        for (int v = 0; v < n; v++) via[v] = -1;
        via[s] = -2; q[tl++] = s;
        while (h < tl && via[t] == -1) {
            int u = q[h++];
            for (int i = head[u]; i != -1; i = nxt[i]) if (cap[i] > 0 && via[to[i]] == -1) { via[to[i]] = i; q[tl++] = to[i]; }
        }                                          // @bfs
        if (via[t] == -1) return flow;             // @done
        int d = INT_MAX;
        for (int v = t; v != s; v = to[via[v] ^ 1]) if (cap[via[v]] < d) d = cap[via[v]];
        for (int v = t; v != s; v = to[via[v] ^ 1]) { cap[via[v]] -= d; cap[via[v] ^ 1] += d; }
        flow += d;                                 // @push
    }
}`,
  },
  run: ({ net: text }) => {
    const { E, layout } = readNet(text)
    return trace((t) => {
      const G = t.graph('g', layout, net(E), { label: 'flow/capacity on each pipe', directed: true })
      let total = 0
      for (let round = 1; round <= 30; round++) {
        const via: Record<string, Arc> = {}
        const q = ['S']
        const seen = new Set(q)
        for (let h = 0; h < q.length && !seen.has('T'); h++)
          for (const a of arcs(E, q[h]))
            if (!seen.has(a.to)) {
              seen.add(a.to)
              via[a.to] = a
              q.push(a.to)
            }
        if (!seen.has('T')) {
          paintNet(G, E)
          for (const v of seen) G.role(v, 'found')
          t.step('done', `BFS cannot reach T: the flow is maximum, ${total}. Each BFS is O(m), and at most O(n · m) routes are needed.`, { route: '–', flow: total })
          return
        }
        const path: Arc[] = []
        for (let v = 'T'; v !== 'S'; ) {
          const a = via[v]
          path.unshift(a)
          v = a.fwd ? E[a.i].from : E[a.i].to
        }
        const d = Math.min(...path.map((a) => a.room))
        paintNet(G, E, path)
        for (const v of seen) G.role(v, 'found')
        t.step('bfs', `BFS finds the shortest route with room: ${pathText(path, E)}, ${path.length} pipes. Its narrowest step has room ${d}.`, { route: round, flow: total })
        push(E, path, d)
        total += d
        paintNet(G, E, path)
        t.step('push', `Push ${d}. At least one step of the route is now full, so this route is gone. Total ${total}.`, { route: round, flow: total })
      }
    })
  },
}

/* ───────────────────────── Dinic ───────────────────────── */

export const agDinic: Algorithm = {
  id: 'ag-dinic',
  title: 'Dinic: fill a whole layer at a time',
  blurb: 'BFS gives each node a level (its distance from S). Only moves from level k to k + 1 count. Push routes in that layered graph until none is left, then build the levels again. At most n rounds.',
  legend: { compare: 'the route being pushed', pivot: 'an undo step', dim: 'not in the layered graph', active: 'T reached' },
  inputs: [{ name: 'net', label: 'Pipes', type: 'string', default: EK_NET, hint: NET_HINT }],
  random: () => ({ net: randomNet() }),
  code: {
    pseudo: `
function dinic(s, t)
  while BFS gives t a level              // @level
    it[u] ← first move of u, for every u
    while (d ← dfs(s, ∞)) > 0: flow += d // @push
  return flow                            // @done

function dfs(u, f)
  if u = t: return f
  for each move u→v from it[u] on, with room r and level[v] = level[u] + 1
    d ← dfs(v, min(f, r))
    if d > 0: push d along u→v; return d
    it[u] moves past u→v: it is a dead end this round
  return 0
// no route left in the layered graph: a blocking flow   // @block`,
    cpp: `bool bfs(int s, int t) {
    level.assign(n, -1); level[s] = 0;
    queue<int> q; q.push(s);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int i : g[u]) if (es[i].cap > 0 && level[es[i].to] < 0) { level[es[i].to] = level[u] + 1; q.push(es[i].to); }
    }
    return level[t] >= 0;
}
int dfs(int u, int t, int f) {
    if (u == t) return f;
    for (int& k = it[u]; k < (int)g[u].size(); k++) {
        Edge& e = es[g[u][k]];
        if (e.cap > 0 && level[e.to] == level[u] + 1) {
            int d = dfs(e.to, t, min(f, e.cap));
            if (d > 0) { e.cap -= d; es[g[u][k] ^ 1].cap += d; return d; }
        }
    }
    return 0;
}
long long dinic(int s, int t) {
    long long flow = 0;
    while (bfs(s, t)) {                            // @level
        it.assign(n, 0);
        while (int d = dfs(s, t, INT_MAX)) flow += d;   // @push
    }                                              // @block
    return flow;                                   // @done
}`,
    java: `boolean bfs(int s, int t) {
    level = new int[n]; Arrays.fill(level, -1); level[s] = 0;
    ArrayDeque<Integer> q = new ArrayDeque<>(); q.add(s);
    while (!q.isEmpty()) {
        int u = q.poll();
        for (int i : g[u]) if (cap[i] > 0 && level[to[i]] < 0) { level[to[i]] = level[u] + 1; q.add(to[i]); }
    }
    return level[t] >= 0;
}
int dfs(int u, int t, int f) {
    if (u == t) return f;
    for (; it[u] < g[u].size(); it[u]++) {
        int i = g[u].get(it[u]);
        if (cap[i] > 0 && level[to[i]] == level[u] + 1) {
            int d = dfs(to[i], t, Math.min(f, cap[i]));
            if (d > 0) { cap[i] -= d; cap[i ^ 1] += d; return d; }
        }
    }
    return 0;
}
long dinic(int s, int t) {
    long flow = 0;
    while (bfs(s, t)) {                            // @level
        it = new int[n];
        for (int d; (d = dfs(s, t, Integer.MAX_VALUE)) > 0; ) flow += d;   // @push
    }                                              // @block
    return flow;                                   // @done
}`,
    python: `def dinic(n, g, es, s, t):
    flow = 0
    while True:
        level = [-1] * n; level[s] = 0
        q = deque([s])
        while q:
            u = q.popleft()
            for i in g[u]:
                v, c = es[i]
                if c > 0 and level[v] < 0:
                    level[v] = level[u] + 1; q.append(v)
        if level[t] < 0:
            return flow                            # @done
        it = [0] * n                               # @level

        def dfs(u, f):
            if u == t:
                return f
            while it[u] < len(g[u]):
                i = g[u][it[u]]
                v, c = es[i]
                if c > 0 and level[v] == level[u] + 1:
                    d = dfs(v, min(f, c))
                    if d > 0:
                        es[i][1] -= d; es[i ^ 1][1] += d
                        return d
                it[u] += 1
            return 0

        while True:
            d = dfs(s, float('inf'))
            if d == 0:
                break                              # @block
            flow += d                              # @push`,
    js: `function dinic(n, g, es, s, t) {
  let flow = 0;
  for (;;) {
    const level = new Array(n).fill(-1); level[s] = 0;
    const q = [s];
    for (let h = 0; h < q.length; h++)
      for (const i of g[q[h]]) if (es[i][1] > 0 && level[es[i][0]] < 0) { level[es[i][0]] = level[q[h]] + 1; q.push(es[i][0]); }
    if (level[t] < 0) return flow;               // @done
    const it = new Array(n).fill(0);             // @level
    const dfs = (u, f) => {
      if (u === t) return f;
      for (; it[u] < g[u].length; it[u]++) {
        const i = g[u][it[u]], [v, c] = es[i];
        if (c > 0 && level[v] === level[u] + 1) {
          const d = dfs(v, Math.min(f, c));
          if (d > 0) { es[i][1] -= d; es[i ^ 1][1] += d; return d; }
        }
      }
      return 0;
    };
    for (let d; (d = dfs(s, Infinity)) > 0; ) flow += d;   // @push
  }                                              // @block
}`,
    c: `static int dfs(int u, int t, int f) {
    if (u == t) return f;
    for (; it[u] != -1; it[u] = nxt[it[u]]) {
        int i = it[u];
        if (cap[i] > 0 && level[to[i]] == level[u] + 1) {
            int d = dfs(to[i], t, f < cap[i] ? f : cap[i]);
            if (d > 0) { cap[i] -= d; cap[i ^ 1] += d; return d; }
        }
    }
    return 0;
}
long long dinic(int n, int s, int t) {
    long long flow = 0;
    while (bfsLevels(n, s, t)) {                   // @level
        for (int v = 0; v < n; v++) it[v] = head[v];
        for (int d; (d = dfs(s, t, INT_MAX)) > 0; ) flow += d;   // @push
    }                                              // @block
    return flow;                                   // @done
}`,
  },
  run: ({ net: text }) => {
    const { nodes, E, layout } = readNet(text)
    return trace((t) => {
      const G = t.graph('g', layout, net(E), { label: 'flow/capacity; each node shows its level', directed: true })
      let total = 0
      for (let round = 1; round <= nodes.length + 1; round++) {
        const level: Record<string, number> = { S: 0 }
        const q = ['S']
        for (let h = 0; h < q.length; h++)
          for (const a of arcs(E, q[h]))
            if (level[a.to] === undefined) {
              level[a.to] = level[q[h]] + 1
              q.push(a.to)
            }
        for (const v of nodes) G.note(v, level[v] === undefined ? null : `L${level[v]}`)
        const inLayer = (e: FE) => {
          const f = level[e.from] !== undefined && level[e.to] === level[e.from] + 1 && e.cap > e.flow
          const b = level[e.to] !== undefined && level[e.from] === level[e.to] + 1 && e.flow > 0
          return f || b
        }
        if (level.T === undefined) {
          paintNet(G, E)
          t.step('done', `T gets no level: no route has room. Maximum flow ${total}, after ${round - 1} round${round === 2 ? '' : 's'} of levels.`, { round: round - 1, flow: total })
          return
        }
        paintNet(G, E, [], (e) => !inLayer(e))
        t.step('level', `Round ${round}: BFS levels, T at level ${level.T}. Faded pipes do not step one level forward, so they wait for a later round.`, { round, flow: total })
        const dead = new Set<string>()
        for (;;) {
          const find = (u: string): Arc[] | null => {
            if (u === 'T') return []
            for (const a of arcs(E, u)) {
              if (level[a.to] !== level[u] + 1 || dead.has(a.to)) continue
              const rest = find(a.to)
              if (rest) return [a, ...rest]
            }
            dead.add(u)
            return null
          }
          const path = find('S')
          if (!path) break
          const d = Math.min(...path.map((a) => a.room))
          push(E, path, d)
          total += d
          paintNet(G, E, path, (e) => !inLayer(e))
          G.role('T', 'active')
          t.step('push', `Push ${d} along ${pathText(path, E)}, a route of ${path.length} pipes. Total ${total}.`, { round, flow: total })
        }
        paintNet(G, E, [], (e) => !inLayer(e))
        t.step('block', `No route of ${level.T} pipes is left: every one has a full pipe. Any new route must be longer, so build the levels again.`, { round, flow: total })
      }
    })
  },
}

/* ───────────────────────── Minimum cut ───────────────────────── */

export const agMinCut: Algorithm = {
  id: 'ag-min-cut',
  title: 'The minimum cut falls out of the last search',
  blurb: 'When no route is left, mark what S can still reach with room. The pipes from that side to the other side are all full, and their capacities add up to exactly the flow: the cheapest set of pipes to cut.',
  legend: { found: 'S\'s side', active: 'reached now', removed: 'a cut pipe (full)', dim: 'no flow' },
  inputs: [{ name: 'net', label: 'Pipes', type: 'string', default: 'S-A:8 S-B:7 A-B:3 A-C:4 B-C:2 B-D:5 C-T:3 D-T:4 C-D:2', hint: NET_HINT }],
  random: () => ({ net: randomNet() }),
  code: {
    pseudo: `
function minCut(s, t)
  flow ← maxFlow(s, t)                   // @flow
  side ← nodes BFS reaches from s over moves with room   // @reach
  return pipes u→v with u in side, v not // @cut`,
    cpp: `vector<pair<int,int>> minCut(int n, int s, int t) {
    long long flow = dinic(s, t);                  // @flow
    vector<bool> side(n); side[s] = true;
    queue<int> q; q.push(s);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int i : g[u]) if (es[i].cap > 0 && !side[es[i].to]) { side[es[i].to] = true; q.push(es[i].to); }   // @reach
    }
    vector<pair<int,int>> cut;     // original pipes are the even edges
    for (int i = 0; i < (int)es.size(); i += 2)
        if (side[es[i ^ 1].to] && !side[es[i].to]) cut.push_back({es[i ^ 1].to, es[i].to});
    return cut;                                    // @cut
}`,
    java: `List<int[]> minCut(int n, int s, int t) {
    long flow = dinic(s, t);                       // @flow
    boolean[] side = new boolean[n]; side[s] = true;
    ArrayDeque<Integer> q = new ArrayDeque<>(); q.add(s);
    while (!q.isEmpty()) {
        int u = q.poll();
        for (int i : g[u]) if (cap[i] > 0 && !side[to[i]]) { side[to[i]] = true; q.add(to[i]); }   // @reach
    }
    List<int[]> cut = new ArrayList<>();   // original pipes are the even edges
    for (int i = 0; i < to.length; i += 2)
        if (side[to[i ^ 1]] && !side[to[i]]) cut.add(new int[]{to[i ^ 1], to[i]});
    return cut;                                    // @cut
}`,
    python: `def min_cut(n, g, es, s, t):
    flow = dinic(n, g, es, s, t)                   # @flow
    side = [False] * n; side[s] = True
    q = deque([s])
    while q:
        u = q.popleft()
        for i in g[u]:
            v, c = es[i]
            if c > 0 and not side[v]:
                side[v] = True; q.append(v)        # @reach
    # original pipes are the even edges
    return [(es[i ^ 1][0], es[i][0]) for i in range(0, len(es), 2)
            if side[es[i ^ 1][0]] and not side[es[i][0]]]   # @cut`,
    js: `function minCut(n, g, es, s, t) {
  const flow = dinic(n, g, es, s, t);            // @flow
  const side = new Array(n).fill(false); side[s] = true;
  const q = [s];
  for (let h = 0; h < q.length; h++)
    for (const i of g[q[h]]) if (es[i][1] > 0 && !side[es[i][0]]) { side[es[i][0]] = true; q.push(es[i][0]); }   // @reach
  const cut = [];   // original pipes are the even edges
  for (let i = 0; i < es.length; i += 2)
    if (side[es[i ^ 1][0]] && !side[es[i][0]]) cut.push([es[i ^ 1][0], es[i][0]]);
  return cut;                                    // @cut
}`,
    c: `int minCut(int n, int s, int t, int cu[], int cv[]) {
    long long flow = dinic(n, s, t);               // @flow
    int h = 0, tl = 0, k = 0;
    for (int v = 0; v < n; v++) side[v] = 0;
    side[s] = 1; q[tl++] = s;
    while (h < tl) {
        int u = q[h++];
        for (int i = head[u]; i != -1; i = nxt[i]) if (cap[i] > 0 && !side[to[i]]) { side[to[i]] = 1; q[tl++] = to[i]; }   // @reach
    }
    for (int i = 0; i < m2; i += 2)       /* original pipes are the even edges */
        if (side[to[i ^ 1]] && !side[to[i]]) { cu[k] = to[i ^ 1]; cv[k++] = to[i]; }
    return k;                                      // @cut
}`,
  },
  run: ({ net: text }) => {
    const { nodes, E, layout } = readNet(text)
    const total = maxFlowValue(E, nodes)
    // Fill E with a maximum flow (Edmonds–Karp, same as maxFlowValue but kept).
    for (;;) {
      const via: Record<string, Arc> = {}
      const q = ['S']
      const seen = new Set(q)
      for (let h = 0; h < q.length && !seen.has('T'); h++)
        for (const a of arcs(E, q[h]))
          if (!seen.has(a.to)) {
            seen.add(a.to)
            via[a.to] = a
            q.push(a.to)
          }
      if (!seen.has('T')) break
      const path: Arc[] = []
      for (let v = 'T'; v !== 'S'; ) {
        const a = via[v]
        path.unshift(a)
        v = a.fwd ? E[a.i].from : E[a.i].to
      }
      push(E, path, Math.min(...path.map((a) => a.room)))
    }
    return trace((t) => {
      const G = t.graph('g', layout, net(E), { label: 'a maximum flow (flow/capacity)', directed: true })
      const side = new Set(['S'])
      paintNet(G, E)
      G.role('S', 'found')
      t.step('flow', `A maximum flow is in place: ${total} leaves S. Now find what S can still reach through pipes with room, or back against flow.`, { side: 1, cut: '–' })
      const q = ['S']
      for (let h = 0; h < q.length; h++)
        for (const a of arcs(E, q[h]))
          if (!side.has(a.to)) {
            side.add(a.to)
            q.push(a.to)
            paintNet(G, E)
            for (const v of side) G.role(v, 'found')
            G.role(a.to, 'active')
            G.edgeRole(E[a.i].from, E[a.i].to, a.fwd ? 'compare' : 'pivot')
            t.step('reach', a.fwd ? `${q[h]}→${a.to} still has room ${a.room}: ${a.to} is on S's side.` : `${a.to}→${q[h]} carries ${a.room}, which could be pushed back: ${a.to} is on S's side.`, { side: side.size, cut: '–' })
          }
      const cut = E.filter((e) => side.has(e.from) && !side.has(e.to))
      paintNet(G, E)
      for (const v of side) G.role(v, 'found')
      for (const e of cut) G.edgeRole(e.from, e.to, 'removed')
      const sum = cut.reduce((s, e) => s + e.cap, 0)
      t.step('cut', `S's side is {${['S', ...[...side].filter((v) => v !== 'S').sort(byName)].join(', ')}}. The pipes leaving it, ${cut.map((e) => `${e.from}→${e.to}`).join(', ')}, are all full and add up to ${cut.map((e) => e.cap).join(' + ')} = ${sum}, the same as the flow. Any flow must cross this cut, so no flow is bigger and no cut is cheaper.`, { side: side.size, cut: sum })
    })
  },
}

export const algorithms3: Algorithm[] = [agAugment, agEdmondsKarp, agDinic, agMinCut]
