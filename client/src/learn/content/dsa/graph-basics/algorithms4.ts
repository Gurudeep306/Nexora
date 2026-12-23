import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { adjacency, needNode, parseEdges, parseGrid, randomEdges } from './kit'

/*
 * Graphs, BFS and DFS — part 4: the ideas behind the harder practice problems
 * (counting shortest paths, BFS on an implicit board, peeling leaves to find a
 * cycle, safe nodes by reverse peeling, and flooding uphill from two coasts).
 */

const EDGE_HINT = 'Edges like A-B C-D (letters or numbers)'
const DIRS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]

/* ───────────────────────── Counting shortest paths with BFS ───────────────────────── */

export const gbCountPaths: Algorithm = {
  id: 'gb-count-paths',
  title: 'How many shortest routes? BFS that counts',
  blurb: 'A shortest route to v arrives from the ring just before v. So ways[v] is the sum of ways[u] over every such u, and BFS finishes each ring before the next one needs it.',
  legend: { active: 'popped', new: 'found in the next ring', write: 'gains more ways', done: 'finished' },
  inputs: [
    { name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-C B-D C-D D-E D-F E-G F-G', hint: EDGE_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomEdges(rint(5, 7), rint(2, 4)), start: 'A' }),
  code: {
    pseudo: `
function countShortest(s)
  dist[s] ← 0; ways[s] ← 1; queue ← [s]   // @init
  while queue not empty
    u ← queue.popFront()                  // @pop
    for each v in adj[u]
      if dist[v] is unset
        dist[v] ← dist[u] + 1; queue.pushBack(v)   // @find
      if dist[v] = dist[u] + 1
        ways[v] ← ways[v] + ways[u]       // @add
  return ways                             // @done`,
    cpp: `vector<long long> countShortest(int s, const vector<vector<int>>& adj) {
    int n = adj.size();
    vector<int> dist(n, -1);
    vector<long long> ways(n, 0);
    queue<int> q;
    dist[s] = 0; ways[s] = 1; q.push(s);              // @init
    while (!q.empty()) {
        int u = q.front(); q.pop();                   // @pop
        for (int v : adj[u]) {
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }   // @find
            if (dist[v] == dist[u] + 1) ways[v] += ways[u];            // @add
        }
    }
    return ways;                                      // @done
}`,
    java: `long[] countShortest(int s, List<List<Integer>> adj) {
    int n = adj.size();
    int[] dist = new int[n];
    long[] ways = new long[n];
    Arrays.fill(dist, -1);
    ArrayDeque<Integer> q = new ArrayDeque<>();
    dist[s] = 0; ways[s] = 1; q.add(s);               // @init
    while (!q.isEmpty()) {
        int u = q.poll();                             // @pop
        for (int v : adj.get(u)) {
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.add(v); }    // @find
            if (dist[v] == dist[u] + 1) ways[v] += ways[u];            // @add
        }
    }
    return ways;                                      // @done
}`,
    python: `from collections import deque

def count_shortest(s, adj):
    n = len(adj)
    dist = [-1] * n
    ways = [0] * n
    dist[s], ways[s] = 0, 1
    q = deque([s])                   # @init
    while q:
        u = q.popleft()              # @pop
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)          # @find
            if dist[v] == dist[u] + 1:
                ways[v] += ways[u]   # @add
    return ways                      # @done`,
    js: `function countShortest(s, adj) {
  const n = adj.length;
  const dist = new Array(n).fill(-1), ways = new Array(n).fill(0);
  dist[s] = 0; ways[s] = 1;
  const q = [s];                                   // @init
  for (let h = 0; h < q.length; h++) {
    const u = q[h];                                // @pop
    for (const v of adj[u]) {
      if (dist[v] === -1) { dist[v] = dist[u] + 1; q.push(v); }   // @find
      if (dist[v] === dist[u] + 1) ways[v] += ways[u];            // @add
    }
  }
  return ways;                                     // @done
}`,
    c: `/* start/to: compressed neighbour lists; dist, q: int arrays of n; ways: long long array of n */
void countShortest(int s, int n, const int *start, const int *to, int *dist, long long *ways, int *q) {
    int head = 0, tail = 0;
    for (int i = 0; i < n; i++) { dist[i] = -1; ways[i] = 0; }
    dist[s] = 0; ways[s] = 1; q[tail++] = s;          // @init
    while (head < tail) {
        int u = q[head++];                            // @pop
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q[tail++] = v; }   // @find
            if (dist[v] == dist[u] + 1) ways[v] += ways[u];                // @add
        }
    }
}                                                     // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const s = needNode(nodes, start)
    const adj = adjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph (badge: distance · ways)' })
      const Q = t.queue('q', 'queue')
      const dist: Record<string, number> = { [s]: 0 }
      const ways: Record<string, number> = { [s]: 1 }
      const popped = new Set<string>()
      const badge = (n: string) => G.note(n, `d${dist[n]} · ${ways[n]}`)
      const paint = () => {
        G.clear()
        for (const n of popped) G.role(n, 'done')
      }
      Q.push(s)
      badge(s)
      paint()
      G.role(s, 'active')
      t.step('init', `${s} is at distance 0 and there is exactly 1 way to stand there: the empty route.`, { u: s, ways: 1 })
      while (Q.length) {
        const u = String(Q.pop()!.v)
        popped.add(u)
        paint()
        G.role(u, 'active')
        t.step('pop', `Pop ${u} (distance ${dist[u]}, ${ways[u]} way${ways[u] === 1 ? '' : 's'}). Every node one ring closer has already added into ${u}, so ${ways[u]} is final.`, { u, ways: ways[u] })
        for (const v of adj.get(u)!) {
          if (dist[v] === undefined) {
            dist[v] = dist[u] + 1
            ways[v] = 0
            Q.push(v)
            paint()
            G.role(u, 'active').role(v, 'new').edgeRole(u, v, 'active')
            badge(v)
            t.step('find', `${v} is new: it joins ring ${dist[v]}, one more than ${u}.`, { u, ways: ways[u] })
          }
          if (dist[v] === dist[u] + 1) {
            ways[v] += ways[u]
            paint()
            G.role(u, 'active').role(v, 'write').edgeRole(u, v, 'active')
            badge(v)
            t.step('add', `Every shortest route to ${u} extends by the edge ${u}–${v}: ${v} gains ${ways[u]}, so ways[${v}] = ${ways[v]}.`, { u, ways: ways[u] })
          }
        }
      }
      paint()
      const far = nodes.filter((n) => dist[n] !== undefined).reduce((b, n) => (dist[n] > dist[b] ? n : b), s)
      G.role(far, 'best')
      t.step('done', `Done. ${far}, the farthest node, has ${ways[far]} shortest route${ways[far] === 1 ? '' : 's'} of length ${dist[far]}. Edges inside one ring never add: they are not on any shortest route.`, { u: '–', ways: ways[far] })
    })
  },
}

/* ───────────────────────── BFS on an implicit board: the knight ───────────────────────── */

const KNIGHT: [number, number][] = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]

export const gbKnight: Algorithm = {
  id: 'gb-knight',
  title: "A knight's BFS: the graph you never build",
  blurb: 'Squares are nodes and knight jumps are edges, but no list is stored: the 8 moves are worked out when a square is popped. BFS rings become move counts.',
  legend: { pivot: 'start', active: 'popped', new: 'reached this move', found: 'already reached' },
  inputs: [
    { name: 'size', label: 'Board size (3 to 8)', type: 'number', default: '5', min: 3, max: 8 },
    { name: 'start', label: 'Start square (row,col from 0)', type: 'string', default: '0,0' },
  ],
  random: () => {
    const n = rint(4, 6)
    return { size: String(n), start: `${rint(0, n - 1)},${rint(0, n - 1)}` }
  },
  code: {
    pseudo: `
function knightMoves(N, sr, sc)
  dist ← N × N table of −1; dist[sr][sc] ← 0; queue ← [(sr, sc)]   // @init
  while queue not empty
    (r, c) ← queue.popFront()            // @pop
    for each of the 8 jumps (dr, dc)
      if (r+dr, c+dc) is on the board and unseen
        dist[r+dr][c+dc] ← dist[r][c] + 1; push it   // @jump
  return dist                            // @done`,
    cpp: `vector<vector<int>> knightMoves(int N, int sr, int sc) {
    const int dr[8] = {1, 2, -1, -2, 1, 2, -1, -2}, dc[8] = {2, 1, 2, 1, -2, -1, -2, -1};
    vector<vector<int>> dist(N, vector<int>(N, -1));
    queue<pair<int,int>> q;
    dist[sr][sc] = 0; q.push({sr, sc});                         // @init
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();                       // @pop
        for (int k = 0; k < 8; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= N || nc < 0 || nc >= N || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1; q.push({nr, nc});    // @jump
        }
    }
    return dist;                                                // @done
}`,
    java: `int[][] knightMoves(int N, int sr, int sc) {
    int[] dr = {1, 2, -1, -2, 1, 2, -1, -2}, dc = {2, 1, 2, 1, -2, -1, -2, -1};
    int[][] dist = new int[N][N];
    for (int[] row : dist) Arrays.fill(row, -1);
    ArrayDeque<int[]> q = new ArrayDeque<>();
    dist[sr][sc] = 0; q.add(new int[]{sr, sc});                 // @init
    while (!q.isEmpty()) {
        int[] cur = q.poll(); int r = cur[0], c = cur[1];       // @pop
        for (int k = 0; k < 8; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= N || nc < 0 || nc >= N || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1; q.add(new int[]{nr, nc});   // @jump
        }
    }
    return dist;                                                // @done
}`,
    python: `from collections import deque

JUMPS = ((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1))

def knight_moves(N, sr, sc):
    dist = [[-1] * N for _ in range(N)]
    dist[sr][sc] = 0
    q = deque([(sr, sc)])            # @init
    while q:
        r, c = q.popleft()           # @pop
        for dr, dc in JUMPS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < N and 0 <= nc < N and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))   # @jump
    return dist                      # @done`,
    js: `const JUMPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
function knightMoves(N, sr, sc) {
  const dist = Array.from({ length: N }, () => new Array(N).fill(-1));
  dist[sr][sc] = 0;
  const q = [[sr, sc]];                              // @init
  for (let h = 0; h < q.length; h++) {
    const [r, c] = q[h];                             // @pop
    for (const [dr, dc] of JUMPS) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= N || nc < 0 || nc >= N || dist[nr][nc] !== -1) continue;
      dist[nr][nc] = dist[r][c] + 1; q.push([nr, nc]);   // @jump
    }
  }
  return dist;                                       // @done
}`,
    c: `int dist[500][500], qr[250000], qc[250000];
void knightMoves(int N, int sr, int sc) {
    const int dr[8] = {1, 2, -1, -2, 1, 2, -1, -2}, dc[8] = {2, 1, 2, 1, -2, -1, -2, -1};
    int head = 0, tail = 0;
    for (int r = 0; r < N; r++) for (int c = 0; c < N; c++) dist[r][c] = -1;
    dist[sr][sc] = 0; qr[tail] = sr; qc[tail++] = sc;           // @init
    while (head < tail) {
        int r = qr[head], c = qc[head++];                       // @pop
        for (int k = 0; k < 8; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= N || nc < 0 || nc >= N || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1; qr[tail] = nr; qc[tail++] = nc;   // @jump
        }
    }
}                                                               // @done`,
  },
  run: ({ size, start }) => {
    const N = Math.round(Number(size))
    if (!Number.isFinite(N) || N < 3 || N > 8) throw new Error('Board size must be between 3 and 8.')
    const m = /^\s*(\d+)\s*,\s*(\d+)\s*$/.exec(String(start))
    if (!m) throw new Error('Write the start as row,col, for example 0,0.')
    const sr = Number(m[1])
    const sc = Number(m[2])
    if (sr >= N || sc >= N) throw new Error(`The start must be on the board: rows and columns go from 0 to ${N - 1}.`)
    return trace((t) => {
      const B = t.grid('b', Array.from({ length: N }, () => Array.from({ length: N }, () => '' as string | number)), { label: 'moves needed from the start' })
      const Q = t.queue('q', 'queue (row,col)')
      const dist: number[][] = Array.from({ length: N }, () => new Array(N).fill(-1))
      const paint = () => {
        B.clear()
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (dist[r][c] > 0) B.role(r, c, 'found')
        B.role(sr, sc, 'pivot')
      }
      dist[sr][sc] = 0
      B.set(sr, sc, 0)
      Q.push(`${sr},${sc}`)
      paint()
      t.step('init', `The knight starts on (${sr}, ${sc}) at 0 moves. Nothing else is stored: each square's 8 jumps are worked out only when it is popped.`, { square: `${sr},${sc}`, moves: 0 })
      let lastRing = 0
      while (Q.length) {
        const [r, c] = String(Q.pop()!.v).split(',').map(Number)
        const fresh: [number, number][] = []
        for (const [dr, dc] of KNIGHT) {
          const y = r + dr
          const x = c + dc
          if (y < 0 || y >= N || x < 0 || x >= N || dist[y][x] !== -1) continue
          dist[y][x] = dist[r][c] + 1
          B.set(y, x, dist[y][x])
          Q.push(`${y},${x}`)
          fresh.push([y, x])
        }
        paint()
        B.role(r, c, 'active')
        if (!fresh.length) {
          continue
        }
        for (const [y, x] of fresh) B.role(y, x, 'new')
        const ring = dist[r][c] + 1
        const head = ring !== lastRing ? `Every square ${dist[r][c]} move${dist[r][c] === 1 ? '' : 's'} away is now being expanded. ` : ''
        lastRing = ring
        t.step('pop', `${head}Pop (${r}, ${c}), reached in ${dist[r][c]} move${dist[r][c] === 1 ? '' : 's'}.`, { square: `${r},${c}`, moves: dist[r][c] })
        t.step('jump', `Its L-shaped jumps reach ${fresh.length} new square${fresh.length === 1 ? '' : 's'}: ${fresh.map(([y, x]) => `(${y}, ${x})`).join(', ')}. Each needs ${ring} move${ring === 1 ? '' : 's'}.`, { square: `${r},${c}`, moves: ring })
      }
      paint()
      const flat = dist.flat()
      const far = Math.max(...flat)
      const missed = flat.filter((d) => d === -1).length
      t.step('done', `Every square now holds its fewest moves; the farthest needs ${far}.${missed ? ` ${missed} square${missed === 1 ? ' is' : 's are'} never reached: on a ${N} × ${N} board the knight cannot get there.` : ''} The graph had ${N * N} nodes, yet not one edge was stored.`, { square: '–', moves: far })
    })
  },
}

/* ───────────────────────── Peel leaves to find the cycle ───────────────────────── */

export const gbLeafPeel: Algorithm = {
  id: 'gb-leaf-peel',
  title: 'Peel the leaves: what is left is the cycle',
  blurb: 'A node with one edge cannot be on a cycle. Remove it, and its neighbour may become a leaf too. When no leaves are left, the survivors are exactly the cycle.',
  legend: { active: 'leaf being peeled', removed: 'peeled', write: 'loses an edge', best: 'on the cycle' },
  inputs: [{ name: 'edges', label: 'Edges (a tree plus one extra edge)', type: 'string', default: 'A-B B-C C-D D-B D-E E-F C-G', hint: EDGE_HINT }],
  random: () => {
    const n = rint(5, 7)
    const letters = 'ABCDEFG'.slice(0, n).split('')
    const e: string[] = []
    for (let i = 1; i < n; i++) e.push(`${letters[rint(0, i - 1)]}-${letters[i]}`)
    const a = rint(0, n - 1)
    let b = rint(0, n - 1)
    while (b === a || e.includes(`${letters[a]}-${letters[b]}`) || e.includes(`${letters[b]}-${letters[a]}`)) b = (b + 1) % n
    e.push(`${letters[a]}-${letters[b]}`)
    return { edges: e.join(' ') }
  },
  code: {
    pseudo: `
function cycleNodes(n, adj)
  deg[u] ← size of adj[u]; queue ← every u with deg[u] = 1   // @init
  while queue not empty
    u ← queue.popFront(); removed[u] ← true    // @peel
    for each v in adj[u] not removed
      deg[v] ← deg[v] − 1                      // @drop
      if deg[v] = 1: queue.pushBack(v)
  return every u not removed                   // @done`,
    cpp: `vector<int> cycleNodes(const vector<vector<int>>& adj) {
    int n = adj.size();
    vector<int> deg(n), q;
    vector<char> removed(n, 0);
    for (int u = 0; u < n; u++) { deg[u] = adj[u].size(); if (deg[u] == 1) q.push_back(u); }   // @init
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h]; removed[u] = 1;                           // @peel
        for (int v : adj[u])
            if (!removed[v] && --deg[v] == 1) q.push_back(v);   // @drop
    }
    vector<int> cyc;
    for (int u = 0; u < n; u++) if (!removed[u]) cyc.push_back(u);
    return cyc;                                                 // @done
}`,
    java: `List<Integer> cycleNodes(List<List<Integer>> adj) {
    int n = adj.size();
    int[] deg = new int[n];
    boolean[] removed = new boolean[n];
    ArrayDeque<Integer> q = new ArrayDeque<>();
    for (int u = 0; u < n; u++) { deg[u] = adj.get(u).size(); if (deg[u] == 1) q.add(u); }   // @init
    while (!q.isEmpty()) {
        int u = q.poll(); removed[u] = true;                    // @peel
        for (int v : adj.get(u))
            if (!removed[v] && --deg[v] == 1) q.add(v);         // @drop
    }
    List<Integer> cyc = new ArrayList<>();
    for (int u = 0; u < n; u++) if (!removed[u]) cyc.add(u);
    return cyc;                                                 // @done
}`,
    python: `def cycle_nodes(adj):
    n = len(adj)
    deg = [len(a) for a in adj]
    removed = [False] * n
    q = [u for u in range(n) if deg[u] == 1]   # @init
    for u in q:
        removed[u] = True                      # @peel
        for v in adj[u]:
            if not removed[v]:
                deg[v] -= 1                    # @drop
                if deg[v] == 1:
                    q.append(v)
    return [u for u in range(n) if not removed[u]]   # @done`,
    js: `function cycleNodes(adj) {
  const n = adj.length;
  const deg = adj.map((a) => a.length), removed = new Array(n).fill(false);
  const q = [];
  for (let u = 0; u < n; u++) if (deg[u] === 1) q.push(u);   // @init
  for (let h = 0; h < q.length; h++) {
    const u = q[h]; removed[u] = true;                       // @peel
    for (const v of adj[u])
      if (!removed[v] && --deg[v] === 1) q.push(v);          // @drop
  }
  return [...Array(n).keys()].filter((u) => !removed[u]);    // @done
}`,
    c: `/* start/to: compressed neighbour lists; deg, q: int arrays of n; removed: char array of n */
void cycleNodes(int n, const int *start, const int *to, int *deg, char *removed, int *q) {
    int head = 0, tail = 0;
    for (int u = 0; u < n; u++) {
        deg[u] = start[u + 1] - start[u]; removed[u] = 0;
        if (deg[u] == 1) q[tail++] = u;                         // @init
    }
    while (head < tail) {
        int u = q[head++]; removed[u] = 1;                      // @peel
        for (int k = start[u]; k < start[u + 1]; k++)
            if (!removed[to[k]] && --deg[to[k]] == 1) q[tail++] = to[k];   // @drop
    }
}                                                               // the cycle: every u with removed[u] == 0   @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph (badge: edges left)' })
      const Q = t.queue('q', 'leaves to peel')
      const deg: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, adj.get(n)!.length]))
      const removed = new Set<string>()
      const paint = () => {
        G.clear()
        for (const n of removed) G.role(n, 'removed')
        for (const e of E) if (removed.has(e.from) || removed.has(e.to)) G.edgeRole(e.from, e.to, 'removed')
      }
      for (const n of nodes) G.note(n, `${deg[n]}`)
      const leaves = nodes.filter((n) => deg[n] === 1)
      for (const n of leaves) Q.push(n)
      paint()
      for (const n of leaves) G.role(n, 'active')
      t.step('init', leaves.length ? `Count each node's edges. ${leaves.join(', ')} ${leaves.length === 1 ? 'has' : 'have'} only one: a leaf can never be on a cycle, because a cycle enters and leaves every node it visits.` : 'Count each node\'s edges. No node has just one edge, so there is nothing to peel.', { leaf: '–', left: nodes.length })
      while (Q.length) {
        const u = String(Q.pop()!.v)
        removed.add(u)
        paint()
        G.role(u, 'active')
        t.step('peel', `Peel ${u}. Removing a leaf cannot break or create a cycle.`, { leaf: u, left: nodes.length - removed.size })
        for (const v of adj.get(u)!) {
          if (removed.has(v)) continue
          deg[v]--
          G.note(v, `${deg[v]}`)
          paint()
          G.role(u, 'active').role(v, 'write')
          if (deg[v] === 1) Q.push(v)
          t.step('drop', `${v} loses the edge to ${u} and has ${deg[v]} left.${deg[v] === 1 ? ` Now ${v} is a leaf too: queue it.` : ''}`, { leaf: u, left: nodes.length - removed.size })
        }
      }
      paint()
      const cyc = nodes.filter((n) => !removed.has(n))
      for (const n of cyc) G.role(n, 'best')
      for (const e of E) if (!removed.has(e.from) && !removed.has(e.to)) G.edgeRole(e.from, e.to, 'found')
      t.step('done', cyc.length ? `No leaves remain. The survivors ${cyc.join(', ')} each still have two edges: they are the cycle. Every branch hanging off it was a tree, and trees always have a leaf to peel.` : 'Everything was peeled: the graph has no cycle at all (it is a forest).', { leaf: '–', left: cyc.length })
    })
  },
}

/* ───────────────────────── Safe nodes: peel from the dead ends ───────────────────────── */

export const gbSafeNodes: Algorithm = {
  id: 'gb-safe-nodes',
  title: 'Safe nodes: work backwards from the dead ends',
  blurb: 'A dead end is safe. A node whose every arrow leads to safe nodes is safe too. Count each node\'s unproven arrows and peel backwards along the reversed graph.',
  legend: { found: 'safe', active: 'just proven safe', write: 'one fewer unproven arrow', dim: 'can reach a cycle' },
  inputs: [{ name: 'edges', label: 'Arrows (A-B means A → B)', type: 'string', default: 'A-B A-C B-C B-D C-F D-A E-F G', hint: EDGE_HINT }],
  random: () => ({ edges: randomEdges(rint(5, 7), rint(1, 3), { directed: true }) }),
  code: {
    pseudo: `
function safeNodes(n, arrows)
  out[u] ← number of arrows leaving u; rev[v] ← who points to v
  queue ← every u with out[u] = 0         // @init
  while queue not empty
    u ← queue.popFront(); safe[u] ← true  // @safe
    for each p in rev[u]
      out[p] ← out[p] − 1                 // @drop
      if out[p] = 0: queue.pushBack(p)
  return every u with safe[u]             // @done`,
    cpp: `vector<int> safeNodes(int n, const vector<pair<int,int>>& arrows) {
    vector<vector<int>> rev(n);
    vector<int> out(n, 0), q;
    for (auto [u, v] : arrows) { rev[v].push_back(u); out[u]++; }
    for (int u = 0; u < n; u++) if (out[u] == 0) q.push_back(u);   // @init
    vector<char> safe(n, 0);
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h]; safe[u] = 1;                              // @safe
        for (int p : rev[u])
            if (--out[p] == 0) q.push_back(p);                  // @drop
    }
    vector<int> res;
    for (int u = 0; u < n; u++) if (safe[u]) res.push_back(u);
    return res;                                                 // @done
}`,
    java: `List<Integer> safeNodes(int n, int[][] arrows) {
    List<List<Integer>> rev = new ArrayList<>();
    for (int i = 0; i < n; i++) rev.add(new ArrayList<>());
    int[] out = new int[n];
    for (int[] a : arrows) { rev.get(a[1]).add(a[0]); out[a[0]]++; }
    ArrayDeque<Integer> q = new ArrayDeque<>();
    for (int u = 0; u < n; u++) if (out[u] == 0) q.add(u);     // @init
    boolean[] safe = new boolean[n];
    while (!q.isEmpty()) {
        int u = q.poll(); safe[u] = true;                       // @safe
        for (int p : rev.get(u))
            if (--out[p] == 0) q.add(p);                        // @drop
    }
    List<Integer> res = new ArrayList<>();
    for (int u = 0; u < n; u++) if (safe[u]) res.add(u);
    return res;                                                 // @done
}`,
    python: `def safe_nodes(n, arrows):
    rev = [[] for _ in range(n)]
    out = [0] * n
    for u, v in arrows:
        rev[v].append(u)
        out[u] += 1
    q = [u for u in range(n) if out[u] == 0]   # @init
    safe = [False] * n
    for u in q:
        safe[u] = True                         # @safe
        for p in rev[u]:
            out[p] -= 1                        # @drop
            if out[p] == 0:
                q.append(p)
    return [u for u in range(n) if safe[u]]    # @done`,
    js: `function safeNodes(n, arrows) {
  const rev = Array.from({ length: n }, () => []), out = new Array(n).fill(0);
  for (const [u, v] of arrows) { rev[v].push(u); out[u]++; }
  const q = [];
  for (let u = 0; u < n; u++) if (out[u] === 0) q.push(u);   // @init
  const safe = new Array(n).fill(false);
  for (let h = 0; h < q.length; h++) {
    const u = q[h]; safe[u] = true;                          // @safe
    for (const p of rev[u]) if (--out[p] === 0) q.push(p);   // @drop
  }
  return [...Array(n).keys()].filter((u) => safe[u]);        // @done
}`,
    c: `/* rstart/rto: compressed reversed lists (who points to v); out, q: int arrays of n */
void safeNodes(int n, const int *rstart, const int *rto, int *out, char *safe, int *q) {
    int head = 0, tail = 0;
    for (int u = 0; u < n; u++) { safe[u] = 0; if (out[u] == 0) q[tail++] = u; }   // @init
    while (head < tail) {
        int u = q[head++]; safe[u] = 1;                         // @safe
        for (int k = rstart[u]; k < rstart[u + 1]; k++)
            if (--out[rto[k]] == 0) q[tail++] = rto[k];         // @drop
    }
}                                                               // the answer: every u with safe[u] == 1   @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const rev = new Map<string, string[]>(nodes.map((n) => [n, []]))
    const out: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
    for (const e of E) {
      rev.get(e.to)!.push(e.from)
      out[e.from]++
    }
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'directed graph (badge: unproven arrows)', directed: true })
      const Q = t.queue('q', 'proven safe, to process')
      const safe = new Set<string>()
      const paint = () => {
        G.clear()
        for (const n of safe) G.role(n, 'found')
        for (const e of E) if (safe.has(e.to)) G.edgeRole(e.from, e.to, 'done')
      }
      for (const n of nodes) G.note(n, `${out[n]}`)
      const ends = nodes.filter((n) => out[n] === 0)
      for (const n of ends) Q.push(n)
      paint()
      for (const n of ends) G.role(n, 'active')
      t.step('init', ends.length ? `Badges count each node's arrows not yet known to lead somewhere safe. ${ends.join(', ')} ${ends.length === 1 ? 'has' : 'have'} none at all: a dead end is safe, since every route from it has already stopped.` : 'Every node has an arrow out, so there is no dead end to start from: no node is safe.', { node: '–', safe: 0 })
      while (Q.length) {
        const u = String(Q.pop()!.v)
        safe.add(u)
        paint()
        G.role(u, 'active')
        t.step('safe', `${u} is safe: all its arrows lead to safe nodes. Now tell everyone who points to ${u}.`, { node: u, safe: safe.size })
        for (const p of rev.get(u)!) {
          out[p]--
          G.note(p, `${out[p]}`)
          paint()
          G.role(u, 'active').role(p, 'write').edgeRole(p, u, 'active')
          if (out[p] === 0) Q.push(p)
          t.step('drop', `The arrow ${p} → ${u} is now proven safe, so ${p} has ${out[p]} unproven arrow${out[p] === 1 ? '' : 's'} left.${out[p] === 0 ? ` All of ${p}'s arrows are safe: queue it.` : ''}`, { node: u, safe: safe.size })
        }
      }
      paint()
      const unsafe = nodes.filter((n) => !safe.has(n))
      for (const n of unsafe) G.role(n, 'dim')
      t.step('done', `Safe: ${[...safe].sort().join(', ') || 'none'}.${unsafe.length ? ` ${unsafe.join(', ')} each keep an arrow to another unsafe node, so you can walk among them forever: they reach a cycle.` : ''}`, { node: '–', safe: safe.size })
    })
  },
}

/* ───────────────────────── Two coasts: flood uphill instead of downhill ───────────────────────── */

export const gbTwoCoasts: Algorithm = {
  id: 'gb-two-coasts',
  title: 'Water to both seas: climb from the coasts',
  blurb: 'Instead of following rain downhill from every cell, flood uphill from each coast once. A cell drains to a sea exactly when that sea\'s flood can climb to it.',
  legend: { found: 'drains west', window: 'drains east', best: 'drains to both', active: 'being expanded', new: 'reached now' },
  inputs: [{ name: 'grid', label: 'Heights (one digit per cell)', type: 'string', default: '12235 32344 24531 67145 51124', hint: 'Rows separated by spaces' }],
  random: () => {
    const R = rint(3, 4)
    const C = rint(4, 5)
    return { grid: Array.from({ length: R }, () => Array.from({ length: C }, () => String(rint(1, 7))).join('')).join(' ') }
  },
  code: {
    pseudo: `
function bothSeas(h)
  west ← climb(top row + left column)     // @west
  east ← climb(bottom row + right column) // @east
  return cells marked in both             // @done

function climb(starts)
  mark every start; stack ← starts
  while stack not empty
    (r, c) ← stack.pop()
    for each neighbour (y, x) not marked with h[y][x] ≥ h[r][c]
      mark (y, x); stack.push((y, x))     // @climb`,
    cpp: `vector<vector<char>> climb(const vector<vector<int>>& h, vector<pair<int,int>> st) {
    int R = h.size(), C = h[0].size();
    vector<vector<char>> ok(R, vector<char>(C, 0));
    for (auto [r, c] : st) ok[r][c] = 1;
    const int dr[4] = {-1, 0, 1, 0}, dc[4] = {0, 1, 0, -1};
    while (!st.empty()) {
        auto [r, c] = st.back(); st.pop_back();
        for (int k = 0; k < 4; k++) {
            int y = r + dr[k], x = c + dc[k];
            if (y < 0 || y >= R || x < 0 || x >= C || ok[y][x] || h[y][x] < h[r][c]) continue;
            ok[y][x] = 1; st.push_back({y, x});                     // @climb
        }
    }
    return ok;
}

int bothSeas(const vector<vector<int>>& h) {
    int R = h.size(), C = h[0].size();
    vector<pair<int,int>> ws, es;
    for (int c = 0; c < C; c++) { ws.push_back({0, c}); es.push_back({R - 1, c}); }
    for (int r = 0; r < R; r++) { ws.push_back({r, 0}); es.push_back({r, C - 1}); }
    auto west = climb(h, ws);                                       // @west
    auto east = climb(h, es);                                       // @east
    int count = 0;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) count += west[r][c] && east[r][c];
    return count;                                                   // @done
}`,
    java: `boolean[][] climb(int[][] h, ArrayDeque<int[]> st) {
    int R = h.length, C = h[0].length;
    boolean[][] ok = new boolean[R][C];
    for (int[] s : st) ok[s[0]][s[1]] = true;
    int[] dr = {-1, 0, 1, 0}, dc = {0, 1, 0, -1};
    while (!st.isEmpty()) {
        int[] cur = st.pop(); int r = cur[0], c = cur[1];
        for (int k = 0; k < 4; k++) {
            int y = r + dr[k], x = c + dc[k];
            if (y < 0 || y >= R || x < 0 || x >= C || ok[y][x] || h[y][x] < h[r][c]) continue;
            ok[y][x] = true; st.push(new int[]{y, x});              // @climb
        }
    }
    return ok;
}

int bothSeas(int[][] h) {
    int R = h.length, C = h[0].length;
    ArrayDeque<int[]> ws = new ArrayDeque<>(), es = new ArrayDeque<>();
    for (int c = 0; c < C; c++) { ws.push(new int[]{0, c}); es.push(new int[]{R - 1, c}); }
    for (int r = 0; r < R; r++) { ws.push(new int[]{r, 0}); es.push(new int[]{r, C - 1}); }
    boolean[][] west = climb(h, ws);                                // @west
    boolean[][] east = climb(h, es);                                // @east
    int count = 0;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) if (west[r][c] && east[r][c]) count++;
    return count;                                                   // @done
}`,
    python: `def climb(h, starts):
    R, C = len(h), len(h[0])
    ok = [[False] * C for _ in range(R)]
    for r, c in starts:
        ok[r][c] = True
    st = list(starts)
    while st:
        r, c = st.pop()
        for y, x in ((r-1, c), (r, c+1), (r+1, c), (r, c-1)):
            if 0 <= y < R and 0 <= x < C and not ok[y][x] and h[y][x] >= h[r][c]:
                ok[y][x] = True
                st.append((y, x))    # @climb
    return ok

def both_seas(h):
    R, C = len(h), len(h[0])
    west = climb(h, [(0, c) for c in range(C)] + [(r, 0) for r in range(R)])           # @west
    east = climb(h, [(R-1, c) for c in range(C)] + [(r, C-1) for r in range(R)])       # @east
    return sum(west[r][c] and east[r][c] for r in range(R) for c in range(C))          # @done`,
    js: `function climb(h, starts) {
  const R = h.length, C = h[0].length;
  const ok = Array.from({ length: R }, () => new Array(C).fill(false));
  for (const [r, c] of starts) ok[r][c] = true;
  const st = [...starts];
  while (st.length) {
    const [r, c] = st.pop();
    for (const [y, x] of [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]]) {
      if (y < 0 || y >= R || x < 0 || x >= C || ok[y][x] || h[y][x] < h[r][c]) continue;
      ok[y][x] = true; st.push([y, x]);                             // @climb
    }
  }
  return ok;
}

function bothSeas(h) {
  const R = h.length, C = h[0].length, ws = [], es = [];
  for (let c = 0; c < C; c++) { ws.push([0, c]); es.push([R - 1, c]); }
  for (let r = 0; r < R; r++) { ws.push([r, 0]); es.push([r, C - 1]); }
  const west = climb(h, ws);                                        // @west
  const east = climb(h, es);                                        // @east
  let count = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (west[r][c] && east[r][c]) count++;
  return count;                                                     // @done
}`,
    c: `int R, C, h[300][300], st[90000];
char west[300][300], east[300][300];

/* the caller has marked the start cells in ok and put them on st[0..top) */
void climb(char ok[][300], int top) {
    int dr[4] = {-1, 0, 1, 0}, dc[4] = {0, 1, 0, -1};
    while (top > 0) {
        int cur = st[--top], r = cur / C, c = cur % C;
        for (int k = 0; k < 4; k++) {
            int y = r + dr[k], x = c + dc[k];
            if (y < 0 || y >= R || x < 0 || x >= C || ok[y][x] || h[y][x] < h[r][c]) continue;
            ok[y][x] = 1; st[top++] = y * C + x;                    // @climb
        }
    }
}

int bothSeas(void) {
    int top = 0, count = 0;
    for (int c = 0; c < C; c++) if (!west[0][c]) { west[0][c] = 1; st[top++] = c; }
    for (int r = 0; r < R; r++) if (!west[r][0]) { west[r][0] = 1; st[top++] = r * C; }
    climb(west, top);                                               // @west
    top = 0;
    for (int c = 0; c < C; c++) if (!east[R - 1][c]) { east[R - 1][c] = 1; st[top++] = (R - 1) * C + c; }
    for (int r = 0; r < R; r++) if (!east[r][C - 1]) { east[r][C - 1] = 1; st[top++] = r * C + C - 1; }
    climb(east, top);                                               // @east
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) count += west[r][c] && east[r][c];
    return count;                                                   // @done
}`,
  },
  run: ({ grid }) => {
    const g = parseGrid(String(grid), { chars: '0123456789' })
    const R = g.length
    const C = g[0].length
    const h = g.map((row) => row.map(Number))
    return trace((t) => {
      const T = t.grid('h', h.map((row) => [...row] as (number | string)[]), { label: 'heights (west sea: top and left, east sea: bottom and right)' })
      const west: boolean[][] = h.map((row) => row.map(() => false))
      const east: boolean[][] = h.map((row) => row.map(() => false))
      const paint = () => {
        T.clear()
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
          if (west[r][c] && east[r][c]) T.role(r, c, 'best')
          else if (west[r][c]) T.role(r, c, 'found')
          else if (east[r][c]) T.role(r, c, 'window')
        }
      }
      const flood = (ok: boolean[][], starts: [number, number][], id: 'west' | 'east', sea: string) => {
        const st: [number, number][] = []
        for (const [r, c] of starts) if (!ok[r][c]) { ok[r][c] = true; st.push([r, c]) }
        paint()
        t.step(id, `The ${sea} sea touches ${st.length} edge cells: they all drain there. Start one flood from all of them at once, and only ever climb: step to a neighbour that is at least as high.`, { sea, marked: st.length })
        let marked = st.length
        while (st.length) {
          const [r, c] = st.pop()!
          const fresh: [number, number][] = []
          for (const [dy, dx] of DIRS) {
            const y = r + dy
            const x = c + dx
            if (y < 0 || y >= R || x < 0 || x >= C || ok[y][x] || h[y][x] < h[r][c]) continue
            ok[y][x] = true
            st.push([y, x])
            fresh.push([y, x])
          }
          if (!fresh.length) continue
          marked += fresh.length
          paint()
          T.role(r, c, 'active')
          for (const [y, x] of fresh) T.role(y, x, 'new')
          t.step('climb', `From (${r}, ${c}) at height ${h[r][c]}, climb to ${fresh.map(([y, x]) => `(${y}, ${x}) at ${h[y][x]}`).join(', ')}. Rain there runs down this same path to the ${sea} sea.`, { sea, marked })
        }
      }
      const ws: [number, number][] = []
      const es: [number, number][] = []
      for (let c = 0; c < C; c++) { ws.push([0, c]); es.push([R - 1, c]) }
      for (let r = 0; r < R; r++) { ws.push([r, 0]); es.push([r, C - 1]) }
      flood(west, ws, 'west', 'west')
      flood(east, es, 'east', 'east')
      paint()
      let both = 0
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (west[r][c] && east[r][c]) both++
      t.step('done', `${both} cell${both === 1 ? '' : 's'} drain${both === 1 ? 's' : ''} to both seas. Two floods did the work of ${R * C} separate downhill searches.`, { sea: 'both', marked: both })
    })
  },
}

export const algorithms4: Algorithm[] = [gbCountPaths, gbKnight, gbLeafPeel, gbSafeNodes, gbTwoCoasts]
