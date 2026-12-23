import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { adjacency, needNode, parseEdges, randomEdges } from './kit'

/*
 * Graphs, BFS and DFS — part 1: what a graph is, storing one, and BFS.
 */

const EDGE_HINT = 'Edges like A-B C-D (letters or numbers)'

/* ───────────────────────── Degrees and the handshake ───────────────────────── */

export const gbDegree: Algorithm = {
  id: 'gb-degree',
  title: 'Degrees: count the ends of every edge',
  blurb: 'Each edge adds 1 to the degree of both its ends, so the degrees always add up to twice the number of edges.',
  legend: { active: 'edge being counted', found: 'its two ends' },
  inputs: [{ name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-C B-C C-D D-E', hint: EDGE_HINT }],
  random: () => ({ edges: randomEdges(rint(4, 7), rint(1, 4)) }),
  code: {
    pseudo: `
function degrees(n, edges)
  deg ← array of n zeros                 // @init
  for each edge (u, v) in edges          // @edge
    deg[u] ← deg[u] + 1                  // @count
    deg[v] ← deg[v] + 1                  // @count
  return deg                             // @done`,
    cpp: `vector<int> degrees(int n, const vector<pair<int,int>>& edges) {
    vector<int> deg(n, 0);                        // @init
    for (auto [u, v] : edges) {                   // @edge
        deg[u]++;                                 // @count
        deg[v]++;                                 // @count
    }
    return deg;                                   // @done
}`,
    java: `int[] degrees(int n, int[][] edges) {
    int[] deg = new int[n];                       // @init
    for (int[] e : edges) {                       // @edge
        deg[e[0]]++;                              // @count
        deg[e[1]]++;                              // @count
    }
    return deg;                                   // @done
}`,
    python: `def degrees(n, edges):
    deg = [0] * n                    # @init
    for u, v in edges:               # @edge
        deg[u] += 1                  # @count
        deg[v] += 1                  # @count
    return deg                       # @done`,
    js: `function degrees(n, edges) {
  const deg = new Array(n).fill(0);   // @init
  for (const [u, v] of edges) {       // @edge
    deg[u]++;                         // @count
    deg[v]++;                         // @count
  }
  return deg;                         // @done
}`,
    c: `/* deg must hold n ints; edges[i][0], edges[i][1] are the ends */
void degrees(int n, int m, int edges[][2], int *deg) {
    for (int i = 0; i < n; i++) deg[i] = 0;       // @init
    for (int i = 0; i < m; i++) {                 // @edge
        deg[edges[i][0]]++;                       // @count
        deg[edges[i][1]]++;                       // @count
    }
}                                                 // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph' })
      const D = t.grid('deg', [nodes.map(() => 0 as number)], { label: 'degree', colLabels: nodes })
      for (const n of nodes) G.note(n, 'deg 0')
      const deg: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      t.step('init', `Every node starts with degree 0. There are ${E.length} edges to count.`, { edges: E.length, sum: 0 })
      let sum = 0
      for (const e of E) {
        G.clear().edgeRole(e.from, e.to, 'active').role(e.from, 'found').role(e.to, 'found')
        D.clear()
        t.step('edge', `Edge ${e.from}–${e.to} touches two nodes: ${e.from} and ${e.to}.`, { edges: E.length, sum })
        for (const x of [e.from, e.to]) {
          deg[x]++
          sum++
          const i = nodes.indexOf(x)
          D.set(0, i, deg[x])
          D.role(0, i, 'write')
          G.note(x, `deg ${deg[x]}`)
          t.step('count', `${x} gains one: its degree is now ${deg[x]}. Running total ${sum}.`, { edges: E.length, sum })
        }
        G.edgeRole(e.from, e.to, 'done')
      }
      G.clear()
      D.clear()
      const max = nodes.reduce((b, n) => (deg[n] > deg[b] ? n : b), nodes[0])
      G.role(max, 'best')
      t.step('done', `The degrees add up to ${sum} = 2 × ${E.length} edges, because every edge has exactly two ends. ${max} has the most neighbours (${deg[max]}).`, { edges: E.length, sum })
    })
  },
}

/* ───────────────────────── Edge list → adjacency list ───────────────────────── */

export const gbAdjList: Algorithm = {
  id: 'gb-adj-list',
  title: 'Building an adjacency list',
  blurb: 'Read the edges one by one; each undirected edge goes into two lists.',
  legend: { active: 'edge being read', new: 'just added' },
  inputs: [
    { name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-C B-D C-D D-E', hint: EDGE_HINT },
    { name: 'directed', label: 'Directed? (yes / no)', type: 'string', default: 'no' },
  ],
  random: () => ({ edges: randomEdges(rint(4, 6), rint(1, 3)), directed: Math.random() < 0.5 ? 'yes' : 'no' }),
  code: {
    pseudo: `
function buildList(n, edges, directed)
  adj ← n empty lists                    // @init
  for each edge (u, v) in edges          // @edge
    adj[u].append(v)                     // @add
    if not directed
      adj[v].append(u)                   // @back
  return adj                             // @done`,
    cpp: `vector<vector<int>> buildList(int n, const vector<pair<int,int>>& edges, bool directed) {
    vector<vector<int>> adj(n);                   // @init
    for (auto [u, v] : edges) {                   // @edge
        adj[u].push_back(v);                      // @add
        if (!directed) adj[v].push_back(u);       // @back
    }
    return adj;                                   // @done
}`,
    java: `List<List<Integer>> buildList(int n, int[][] edges, boolean directed) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());   // @init
    for (int[] e : edges) {                                   // @edge
        adj.get(e[0]).add(e[1]);                              // @add
        if (!directed) adj.get(e[1]).add(e[0]);               // @back
    }
    return adj;                                               // @done
}`,
    python: `def build_list(n, edges, directed):
    adj = [[] for _ in range(n)]     # @init
    for u, v in edges:               # @edge
        adj[u].append(v)             # @add
        if not directed:
            adj[v].append(u)         # @back
    return adj                       # @done`,
    js: `function buildList(n, edges, directed) {
  const adj = Array.from({ length: n }, () => []);   // @init
  for (const [u, v] of edges) {                      // @edge
    adj[u].push(v);                                  // @add
    if (!directed) adj[v].push(u);                   // @back
  }
  return adj;                                        // @done
}`,
    c: `/* Compressed lists: the neighbours of u are to[start[u] .. start[u+1]-1]. */
void buildList(int n, int m, int edges[][2], int directed, int *start, int *to) {
    int *fill = calloc(n + 1, sizeof(int));
    for (int i = 0; i <= n; i++) start[i] = 0;                // @init
    for (int i = 0; i < m; i++) {                             // @edge
        start[edges[i][0] + 1]++;                             // @add
        if (!directed) start[edges[i][1] + 1]++;              // @back
    }
    for (int i = 0; i < n; i++) start[i + 1] += start[i];
    for (int i = 0; i < m; i++) {
        int u = edges[i][0], v = edges[i][1];
        to[start[u] + fill[u]++] = v;
        if (!directed) to[start[v] + fill[v]++] = u;
    }
    free(fill);
}                                                             // @done`,
  },
  run: ({ edges, directed }) => {
    const dir = /^y|^t|^1/i.test(String(directed))
    const { nodes, edges: E } = parseEdges(String(edges))
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: dir ? 'directed graph' : 'undirected graph', directed: dir })
      const L = t.grid('adj', nodes.map(() => [''] as (string | number)[]), { label: 'adjacency list', rowLabels: nodes, colLabels: ['neighbours'] })
      const lists: Record<string, string[]> = Object.fromEntries(nodes.map((n) => [n, []]))
      const show = () => nodes.forEach((n, r) => L.set(r, 0, lists[n].length ? lists[n].join(' → ') : '·'))
      show()
      t.step('init', `One empty list per node: ${nodes.length} lists for ${nodes.length} nodes.`, { edges: E.length, entries: 0 })
      let entries = 0
      for (const e of E) {
        G.clear().edgeRole(e.from, e.to, 'active')
        L.clear()
        t.step('edge', `Read the edge ${e.from}${dir ? '→' : '–'}${e.to}.`, { edges: E.length, entries })
        lists[e.from].push(e.to)
        entries++
        show()
        L.role(nodes.indexOf(e.from), 0, 'new')
        G.role(e.to, 'new')
        t.step('add', `Put ${e.to} into ${e.from}'s list: from ${e.from} you can step to ${e.to}.`, { edges: E.length, entries })
        if (!dir) {
          lists[e.to].push(e.from)
          entries++
          show()
          L.clear().role(nodes.indexOf(e.to), 0, 'new')
          G.clear().edgeRole(e.from, e.to, 'active').role(e.from, 'new')
          t.step('back', `The edge has no direction, so ${e.from} also goes into ${e.to}'s list.`, { edges: E.length, entries })
        }
        G.edgeRole(e.from, e.to, 'done')
      }
      G.clear()
      L.clear()
      t.step('done', `Done: ${entries} entries in total, ${dir ? 'one per edge' : 'two per edge'}. Memory is O(V + E), and listing u's neighbours costs only deg(u).`, { edges: E.length, entries })
    })
  },
}

/* ───────────────────────── Edge list → adjacency matrix ───────────────────────── */

export const gbAdjMatrix: Algorithm = {
  id: 'gb-adj-matrix',
  title: 'Building an adjacency matrix',
  blurb: 'A V × V table: a 1 in row u, column v means there is an edge from u to v.',
  legend: { active: 'edge being read', write: 'cell set to 1' },
  inputs: [
    { name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-C B-D C-D', hint: EDGE_HINT },
    { name: 'directed', label: 'Directed? (yes / no)', type: 'string', default: 'no' },
  ],
  random: () => ({ edges: randomEdges(rint(3, 6), rint(1, 3)), directed: Math.random() < 0.5 ? 'yes' : 'no' }),
  code: {
    pseudo: `
function buildMatrix(n, edges, directed)
  M ← n × n table of 0                   // @init
  for each edge (u, v) in edges          // @edge
    M[u][v] ← 1                          // @set
    if not directed
      M[v][u] ← 1                        // @mirror
  return M                               // @done`,
    cpp: `vector<vector<int>> buildMatrix(int n, const vector<pair<int,int>>& edges, bool directed) {
    vector<vector<int>> M(n, vector<int>(n, 0));  // @init
    for (auto [u, v] : edges) {                   // @edge
        M[u][v] = 1;                              // @set
        if (!directed) M[v][u] = 1;               // @mirror
    }
    return M;                                     // @done
}`,
    java: `int[][] buildMatrix(int n, int[][] edges, boolean directed) {
    int[][] M = new int[n][n];                    // @init
    for (int[] e : edges) {                       // @edge
        M[e[0]][e[1]] = 1;                        // @set
        if (!directed) M[e[1]][e[0]] = 1;         // @mirror
    }
    return M;                                     // @done
}`,
    python: `def build_matrix(n, edges, directed):
    M = [[0] * n for _ in range(n)]  # @init
    for u, v in edges:               # @edge
        M[u][v] = 1                  # @set
        if not directed:
            M[v][u] = 1              # @mirror
    return M                         # @done`,
    js: `function buildMatrix(n, edges, directed) {
  const M = Array.from({ length: n }, () => new Array(n).fill(0));   // @init
  for (const [u, v] of edges) {                                      // @edge
    M[u][v] = 1;                                                     // @set
    if (!directed) M[v][u] = 1;                                      // @mirror
  }
  return M;                                                          // @done
}`,
    c: `/* M is an n*n block, row by row: M[u*n + v] */
void buildMatrix(int n, int m, int edges[][2], int directed, int *M) {
    for (int i = 0; i < n * n; i++) M[i] = 0;     // @init
    for (int i = 0; i < m; i++) {                 // @edge
        int u = edges[i][0], v = edges[i][1];
        M[u * n + v] = 1;                         // @set
        if (!directed) M[v * n + u] = 1;          // @mirror
    }
}                                                 // @done`,
  },
  run: ({ edges, directed }) => {
    const dir = /^y|^t|^1/i.test(String(directed))
    const { nodes, edges: E } = parseEdges(String(edges), { maxNodes: 7 })
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: dir ? 'directed graph' : 'undirected graph', directed: dir })
      const M = t.grid('m', nodes.map(() => nodes.map(() => 0 as number)), { label: 'adjacency matrix', rowLabels: nodes, colLabels: nodes })
      t.step('init', `A ${nodes.length} × ${nodes.length} table of zeros: ${nodes.length * nodes.length} cells, whatever the number of edges.`, { cells: nodes.length ** 2, ones: 0 })
      let ones = 0
      for (const e of E) {
        const u = nodes.indexOf(e.from)
        const v = nodes.indexOf(e.to)
        G.clear().edgeRole(e.from, e.to, 'active')
        M.clear()
        t.step('edge', `Read the edge ${e.from}${dir ? '→' : '–'}${e.to}.`, { cells: nodes.length ** 2, ones })
        M.set(u, v, 1)
        M.role(u, v, 'write')
        ones++
        t.step('set', `Row ${e.from}, column ${e.to} becomes 1.`, { cells: nodes.length ** 2, ones })
        if (!dir) {
          M.set(v, u, 1)
          M.role(v, u, 'write')
          ones++
          t.step('mirror', `No direction, so row ${e.to}, column ${e.from} becomes 1 too: the table is symmetric.`, { cells: nodes.length ** 2, ones })
        }
      }
      G.clear()
      M.clear()
      t.step('done', `Only ${ones} of ${nodes.length ** 2} cells are 1. Asking "is u joined to v?" is one look, O(1), but the table always costs O(V²) memory.`, { cells: nodes.length ** 2, ones })
    })
  },
}

/* ───────────────────────── BFS ───────────────────────── */

const BFS_CODE = {
  pseudo: `
function bfs(adj, s)
  dist[all] ← ∞; dist[s] ← 0            // @init
  queue ← [s]
  while queue is not empty
    u ← queue.popFront()                 // @pop
    for each v in adj[u]                 // @look
      if dist[v] = ∞                     // @skip
        dist[v] ← dist[u] + 1            // @push
        queue.pushBack(v)                // @push
  return dist                            // @done`,
  cpp: `vector<int> bfs(const vector<vector<int>>& adj, int s) {
    vector<int> dist(adj.size(), -1);
    queue<int> q;
    dist[s] = 0; q.push(s);                       // @init
    while (!q.empty()) {
        int u = q.front(); q.pop();               // @pop
        for (int v : adj[u]) {                    // @look
            if (dist[v] != -1) continue;          // @skip
            dist[v] = dist[u] + 1;                // @push
            q.push(v);                            // @push
        }
    }
    return dist;                                  // @done
}`,
  java: `int[] bfs(List<List<Integer>> adj, int s) {
    int[] dist = new int[adj.size()];
    Arrays.fill(dist, -1);
    ArrayDeque<Integer> q = new ArrayDeque<>();
    dist[s] = 0; q.add(s);                        // @init
    while (!q.isEmpty()) {
        int u = q.poll();                         // @pop
        for (int v : adj.get(u)) {                // @look
            if (dist[v] != -1) continue;          // @skip
            dist[v] = dist[u] + 1;                // @push
            q.add(v);                             // @push
        }
    }
    return dist;                                  // @done
}`,
  python: `from collections import deque

def bfs(adj, s):
    dist = [-1] * len(adj)
    dist[s] = 0
    q = deque([s])                   # @init
    while q:
        u = q.popleft()              # @pop
        for v in adj[u]:             # @look
            if dist[v] != -1:        # @skip
                continue
            dist[v] = dist[u] + 1    # @push
            q.append(v)              # @push
    return dist                      # @done`,
  js: `function bfs(adj, s) {
  const dist = new Array(adj.length).fill(-1);
  const q = [s];
  dist[s] = 0;                        // @init
  for (let head = 0; head < q.length; head++) {
    const u = q[head];                // @pop
    for (const v of adj[u]) {         // @look
      if (dist[v] !== -1) continue;   // @skip
      dist[v] = dist[u] + 1;          // @push
      q.push(v);                      // @push
    }
  }
  return dist;                        // @done
}`,
  c: `/* Lists in compressed form: neighbours of u are to[start[u] .. start[u+1]-1]. */
void bfs(int n, const int *start, const int *to, int s, int *dist) {
    int *q = malloc(n * sizeof(int)), head = 0, tail = 0;
    for (int i = 0; i < n; i++) dist[i] = -1;
    dist[s] = 0; q[tail++] = s;                   // @init
    while (head < tail) {
        int u = q[head++];                        // @pop
        for (int k = start[u]; k < start[u + 1]; k++) {   // @look
            int v = to[k];
            if (dist[v] != -1) continue;          // @skip
            dist[v] = dist[u] + 1;                // @push
            q[tail++] = v;                        // @push
        }
    }
    free(q);
}                                                 // @done`,
}

export const gbBfs: Algorithm = {
  id: 'gb-bfs',
  title: 'Breadth-first search',
  blurb: 'Visit the start, then everything 1 edge away, then 2 edges away… The queue keeps the waves in order.',
  legend: { active: 'taken from the queue', new: 'just discovered', found: 'waiting in the queue', done: 'finished', compare: 'already seen' },
  inputs: [
    { name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-C B-D C-D C-E D-F E-F F-G', hint: EDGE_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomEdges(rint(5, 8), rint(1, 4)), start: 'A' }),
  code: BFS_CODE,
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const s = needNode(nodes, start)
    const adj = adjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph (neighbours in alphabetical order)' })
      const Q = t.queue('q', 'queue')
      const dist: Record<string, number> = { [s]: 0 }
      const done = new Set<string>()
      const tree = new Set<string>()
      const paint = (u: string | null) => {
        G.clear()
        for (const n of nodes) if (dist[n] !== undefined) G.role(n, done.has(n) ? 'done' : 'found')
        for (const k of tree) {
          const [a, b] = k.split('|')
          G.edgeRole(a, b, 'done')
        }
        if (u) G.role(u, 'active')
      }
      G.note(s, 'd=0')
      Q.push(s)
      paint(null)
      t.step('init', `Start at ${s}: its distance is 0 and it waits in the queue. Every other node is still unknown (∞).`, { u: '–', 'dist[u]': '–', found: 1 })
      let found = 1
      while (Q.length) {
        const u = String(Q.pop()!.v)
        paint(u)
        t.step('pop', `Take ${u} from the front of the queue (distance ${dist[u]}). Its neighbours are ${adj.get(u)!.join(', ') || 'none'}.`, { u, 'dist[u]': dist[u], found })
        for (const v of adj.get(u)!) {
          if (dist[v] === undefined) {
            dist[v] = dist[u] + 1
            found++
            tree.add(`${u}|${v}`)
            G.note(v, `d=${dist[v]}`)
            Q.push(v)
            paint(u)
            G.edgeRole(u, v, 'active').role(v, 'new')
            t.step('push', `${v} is new: distance ${dist[u]} + 1 = ${dist[v]}. It joins the back of the queue.`, { u, 'dist[u]': dist[u], found })
          } else {
            paint(u)
            G.edgeRole(u, v, tree.has(`${u}|${v}`) || tree.has(`${v}|${u}`) ? 'done' : 'compare').role(v, 'compare')
            t.step('skip', `${v} already has distance ${dist[v]}; reaching it again through ${u} can never be shorter, so skip it.`, { u, 'dist[u]': dist[u], found })
          }
        }
        done.add(u)
      }
      paint(null)
      const far = nodes.filter((n) => dist[n] !== undefined).reduce((b, n) => (dist[n] > dist[b] ? n : b), s)
      const missing = nodes.filter((n) => dist[n] === undefined)
      for (const n of missing) G.role(n, 'dim').note(n, '∞')
      t.step('done', `The queue is empty. Each badge is the fewest edges from ${s}; the farthest is ${far} at ${dist[far]}.${missing.length ? ` ${missing.join(', ')} cannot be reached (∞).` : ''} The lit edges form the BFS tree.`, { u: '–', 'dist[u]': '–', found })
    })
  },
}

export { BFS_CODE }
export const algorithms1: Algorithm[] = [gbDegree, gbAdjList, gbAdjMatrix, gbBfs]
