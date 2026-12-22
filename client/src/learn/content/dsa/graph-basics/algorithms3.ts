import { trace } from '../../../engine/tracer'
import type { Algorithm, Role } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { adjacency, parseEdges, parseGrid, randomEdges, randomGrid } from './kit'

/*
 * Graphs, BFS and DFS — part 3: in- and out-degree, two-colouring, and grids
 * as graphs (islands, mazes, multi-source BFS, rotting, border flood fill).
 */

const EDGE_HINT = 'Edges like A-B C-D (letters or numbers)'
const DIRS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]

/* ───────────────────────── In-degree and out-degree ───────────────────────── */

export const gbInOut: Algorithm = {
  id: 'gb-in-out',
  title: 'Directed graphs: in-degree and out-degree',
  blurb: 'An arrow u → v leaves u and enters v. Counting both finds sources, sinks and the "trusted by everyone" node.',
  legend: { active: 'arrow being counted', found: 'gets an arrow in', window: 'sends an arrow out', best: 'in = n − 1 and out = 0' },
  inputs: [{ name: 'edges', label: 'Directed edges (A-B means A → B)', type: 'string', default: 'A-C B-C D-C D-A B-A', hint: EDGE_HINT }],
  random: () => ({ edges: randomEdges(rint(4, 6), rint(1, 3), { directed: true }) }),
  code: {
    pseudo: `
function inOut(n, edges)
  indeg ← n zeros; outdeg ← n zeros      // @init
  for each arrow (u → v) in edges
    outdeg[u] ← outdeg[u] + 1            // @arrow
    indeg[v] ← indeg[v] + 1              // @arrow
  for each node x
    if indeg[x] = n − 1 and outdeg[x] = 0
      x is trusted by everyone           // @check
  return indeg, outdeg                   // @done`,
    cpp: `int trustedByAll(int n, const vector<pair<int,int>>& edges) {
    vector<int> in(n, 0), out(n, 0);              // @init
    for (auto [u, v] : edges) { out[u]++; in[v]++; }   // @arrow
    for (int x = 0; x < n; x++)
        if (in[x] == n - 1 && out[x] == 0) return x;   // @check
    return -1;                                    // @done
}`,
    java: `int trustedByAll(int n, int[][] edges) {
    int[] in = new int[n], out = new int[n];      // @init
    for (int[] e : edges) { out[e[0]]++; in[e[1]]++; }   // @arrow
    for (int x = 0; x < n; x++)
        if (in[x] == n - 1 && out[x] == 0) return x;     // @check
    return -1;                                    // @done
}`,
    python: `def trusted_by_all(n, edges):
    indeg, outdeg = [0] * n, [0] * n # @init
    for u, v in edges:
        outdeg[u] += 1
        indeg[v] += 1                # @arrow
    for x in range(n):
        if indeg[x] == n - 1 and outdeg[x] == 0:
            return x                 # @check
    return -1                        # @done`,
    js: `function trustedByAll(n, edges) {
  const inD = new Array(n).fill(0), outD = new Array(n).fill(0);   // @init
  for (const [u, v] of edges) { outD[u]++; inD[v]++; }             // @arrow
  for (let x = 0; x < n; x++)
    if (inD[x] === n - 1 && outD[x] === 0) return x;               // @check
  return -1;                                                       // @done
}`,
    c: `int trustedByAll(int n, int m, int edges[][2], int *in, int *out) {
    for (int i = 0; i < n; i++) in[i] = out[i] = 0;               // @init
    for (int i = 0; i < m; i++) { out[edges[i][0]]++; in[edges[i][1]]++; }   // @arrow
    for (int x = 0; x < n; x++)
        if (in[x] == n - 1 && out[x] == 0) return x;               // @check
    return -1;                                                     // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'directed graph (badge: in / out)', directed: true })
      const T = t.grid('deg', [nodes.map(() => 0 as number), nodes.map(() => 0 as number)], { label: 'degrees', rowLabels: ['in', 'out'], colLabels: nodes })
      const inD: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      const outD: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      for (const n of nodes) G.note(n, '0 / 0')
      t.step('init', `Two counters per node: arrows coming in, arrows going out. ${E.length} arrows to read.`, { arrow: '–' })
      for (const e of E) {
        outD[e.from]++
        inD[e.to]++
        G.clear().edgeRole(e.from, e.to, 'active').role(e.from, 'window').role(e.to, 'found')
        G.note(e.from, `${inD[e.from]} / ${outD[e.from]}`).note(e.to, `${inD[e.to]} / ${outD[e.to]}`)
        T.clear()
        T.set(1, nodes.indexOf(e.from), outD[e.from])
        T.set(0, nodes.indexOf(e.to), inD[e.to])
        T.role(1, nodes.indexOf(e.from), 'write').role(0, nodes.indexOf(e.to), 'write')
        t.step('arrow', `${e.from} → ${e.to}: one more arrow out of ${e.from} (now ${outD[e.from]}), one more into ${e.to} (now ${inD[e.to]}).`, { arrow: `${e.from}→${e.to}` })
      }
      G.clear()
      T.clear()
      const n = nodes.length
      const judge = nodes.find((x) => inD[x] === n - 1 && outD[x] === 0)
      const src = nodes.filter((x) => inD[x] === 0)
      const sink = nodes.filter((x) => outD[x] === 0)
      if (judge) {
        G.role(judge, 'best')
        T.role(0, nodes.indexOf(judge), 'found').role(1, nodes.indexOf(judge), 'found')
      }
      t.step('check', judge ? `${judge} has ${n - 1} arrows in and none out: every other node points to it and it points to nobody.` : `No node has ${n - 1} arrows in and 0 out, so nobody is pointed to by everyone else.`, { arrow: '–' })
      t.step('done', `Sources (in = 0): ${src.join(', ') || 'none'}. Sinks (out = 0): ${sink.join(', ') || 'none'}. In-degrees add up to ${E.length}, and so do out-degrees: each arrow is counted once on each side.`, { arrow: '–' })
    })
  },
}

/* ───────────────────────── Bipartite: two colours with BFS ───────────────────────── */

export const gbBipartite: Algorithm = {
  id: 'gb-bipartite',
  title: 'Is it bipartite? Colour with two colours',
  blurb: 'Colour the start, give every neighbour the other colour, and look for an edge whose two ends got the same colour.',
  legend: { pivot: 'side 1', best: 'side 2', active: 'taken from the queue', removed: 'clash: same colour on both ends' },
  inputs: [{ name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-D B-C C-D C-E E-F', hint: EDGE_HINT }],
  random: () => ({ edges: randomEdges(rint(5, 7), rint(0, 3)) }),
  code: {
    pseudo: `
function isBipartite(n, adj)
  colour[all] ← none                     // @init
  for each s with colour[s] = none
    colour[s] ← 0; queue ← [s]           // @start
    while queue is not empty
      u ← queue.popFront()               // @pop
      for each v in adj[u]
        if colour[v] = none
          colour[v] ← 1 − colour[u]      // @paint
          queue.pushBack(v)
        else if colour[v] = colour[u]
          return false                   // @clash
  return true                            // @yes`,
    cpp: `bool isBipartite(const vector<vector<int>>& adj) {
    int n = adj.size();
    vector<int> colour(n, -1);                    // @init
    for (int s = 0; s < n; s++) {
        if (colour[s] != -1) continue;
        colour[s] = 0;                            // @start
        queue<int> q; q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();           // @pop
            for (int v : adj[u]) {
                if (colour[v] == -1) { colour[v] = 1 - colour[u]; q.push(v); }   // @paint
                else if (colour[v] == colour[u]) return false;                   // @clash
            }
        }
    }
    return true;                                  // @yes
}`,
    java: `boolean isBipartite(List<List<Integer>> adj) {
    int n = adj.size();
    int[] colour = new int[n];
    Arrays.fill(colour, -1);                      // @init
    for (int s = 0; s < n; s++) {
        if (colour[s] != -1) continue;
        colour[s] = 0;                            // @start
        ArrayDeque<Integer> q = new ArrayDeque<>(List.of(s));
        while (!q.isEmpty()) {
            int u = q.poll();                     // @pop
            for (int v : adj.get(u)) {
                if (colour[v] == -1) { colour[v] = 1 - colour[u]; q.add(v); }   // @paint
                else if (colour[v] == colour[u]) return false;                  // @clash
            }
        }
    }
    return true;                                  // @yes
}`,
    python: `from collections import deque

def is_bipartite(adj):
    n = len(adj)
    colour = [-1] * n                # @init
    for s in range(n):
        if colour[s] != -1:
            continue
        colour[s] = 0                # @start
        q = deque([s])
        while q:
            u = q.popleft()          # @pop
            for v in adj[u]:
                if colour[v] == -1:
                    colour[v] = 1 - colour[u]   # @paint
                    q.append(v)
                elif colour[v] == colour[u]:
                    return False     # @clash
    return True                      # @yes`,
    js: `function isBipartite(adj) {
  const n = adj.length, colour = new Array(n).fill(-1);   // @init
  for (let s = 0; s < n; s++) {
    if (colour[s] !== -1) continue;
    colour[s] = 0;                                        // @start
    const q = [s];
    for (let h = 0; h < q.length; h++) {
      const u = q[h];                                     // @pop
      for (const v of adj[u]) {
        if (colour[v] === -1) { colour[v] = 1 - colour[u]; q.push(v); }   // @paint
        else if (colour[v] === colour[u]) return false;                   // @clash
      }
    }
  }
  return true;                                            // @yes
}`,
    c: `int isBipartite(int n, const int *start, const int *to, int *colour) {
    int *q = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) colour[i] = -1;   // @init
    for (int s = 0; s < n; s++) {
        if (colour[s] != -1) continue;
        int head = 0, tail = 0;
        colour[s] = 0; q[tail++] = s;             // @start
        while (head < tail) {
            int u = q[head++];                    // @pop
            for (int k = start[u]; k < start[u + 1]; k++) {
                int v = to[k];
                if (colour[v] == -1) { colour[v] = 1 - colour[u]; q[tail++] = v; }   // @paint
                else if (colour[v] == colour[u]) { free(q); return 0; }             // @clash
            }
        }
    }
    free(q);
    return 1;                                     // @yes
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph' })
      const Q = t.queue('q', 'queue')
      const col: Record<string, number> = {}
      const side: Role[] = ['pivot', 'best']
      const paint = (u: string | null) => {
        G.clear()
        for (const n of Object.keys(col)) G.role(n, side[col[n]])
        if (u) G.role(u, 'active')
      }
      t.step('init', `No node has a colour yet. Goal: split the nodes into two sides so that every edge crosses from one side to the other.`, { u: '–', side: '–' })
      for (const s of nodes) {
        if (s in col) continue
        col[s] = 0
        G.note(s, 'side 1')
        Q.push(s)
        paint(null)
        t.step('start', `${s} has no colour: put it on side 1 (its choice is free, nothing touches it yet).`, { u: s, side: 1 })
        while (Q.length) {
          const u = String(Q.pop()!.v)
          paint(u)
          t.step('pop', `Take ${u} (side ${col[u] + 1}). All its neighbours must go on side ${2 - col[u]}.`, { u, side: col[u] + 1 })
          for (const v of adj.get(u)!) {
            if (!(v in col)) {
              col[v] = 1 - col[u]
              G.note(v, `side ${col[v] + 1}`)
              Q.push(v)
              paint(u)
              G.edgeRole(u, v, 'active')
              t.step('paint', `${v} gets the other colour: side ${col[v] + 1}.`, { u, side: col[u] + 1 })
            } else if (col[v] === col[u]) {
              paint(u)
              G.role(u, 'removed').role(v, 'removed').edgeRole(u, v, 'removed')
              t.step('clash', `${u} and ${v} are joined, yet both are on side ${col[u] + 1}. No split can work: the graph has an odd cycle, so it is not bipartite.`, { u, side: col[u] + 1 })
              return
            }
          }
        }
      }
      paint(null)
      const a = nodes.filter((n) => col[n] === 0)
      const b = nodes.filter((n) => col[n] === 1)
      t.step('yes', `Every edge joins the two sides: {${a.join(', ')}} and {${b.join(', ')}}. The graph is bipartite.`, { u: '–', side: '–' })
    })
  },
}

/* ───────────────────────── Grids: counting islands ───────────────────────── */

const GRID_DFS_CODE = {
  pseudo: `
function countIslands(grid)
  count ← 0                              // @init
  for each cell (r, c)                   // @scan
    if grid[r][c] = land
      count ← count + 1                  // @start
      sink(r, c)
  return count                           // @done

function sink(r, c)    // flood fill: turn the island to water
  if (r, c) is outside or water: return
  grid[r][c] ← water                     // @fill
  sink(r−1, c); sink(r, c+1); sink(r+1, c); sink(r, c−1)`,
  cpp: `int R, C;
vector<string> g;
void sink(int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C || g[r][c] != '1') return;
    g[r][c] = '0';                                // @fill
    sink(r - 1, c); sink(r, c + 1); sink(r + 1, c); sink(r, c - 1);
}
int countIslands() {
    int count = 0;                                // @init
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)               // @scan
            if (g[r][c] == '1') { count++; sink(r, c); }   // @start
    return count;                                 // @done
}`,
  java: `int R, C;
char[][] g;
void sink(int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C || g[r][c] != '1') return;
    g[r][c] = '0';                                // @fill
    sink(r - 1, c); sink(r, c + 1); sink(r + 1, c); sink(r, c - 1);
}
int countIslands() {
    int count = 0;                                // @init
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)               // @scan
            if (g[r][c] == '1') { count++; sink(r, c); }   // @start
    return count;                                 // @done
}`,
  python: `def count_islands(g):
    R, C = len(g), len(g[0])
    def sink(r, c):
        if not (0 <= r < R and 0 <= c < C) or g[r][c] != '1':
            return
        g[r][c] = '0'                # @fill
        sink(r - 1, c); sink(r, c + 1); sink(r + 1, c); sink(r, c - 1)
    count = 0                        # @init
    for r in range(R):
        for c in range(C):           # @scan
            if g[r][c] == '1':
                count += 1           # @start
                sink(r, c)
    return count                     # @done`,
  js: `function countIslands(g) {   // g: array of arrays of '0' / '1'
  const R = g.length, C = g[0].length;
  const sink = (r, c) => {
    if (r < 0 || r >= R || c < 0 || c >= C || g[r][c] !== '1') return;
    g[r][c] = '0';                              // @fill
    sink(r - 1, c); sink(r, c + 1); sink(r + 1, c); sink(r, c - 1);
  };
  let count = 0;                                // @init
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)                 // @scan
      if (g[r][c] === '1') { count++; sink(r, c); }   // @start
  return count;                                 // @done
}`,
  c: `int R, C;
char g[1000][1001];
void sink(int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C || g[r][c] != '1') return;
    g[r][c] = '0';                                // @fill
    sink(r - 1, c); sink(r, c + 1); sink(r + 1, c); sink(r, c - 1);
}
int countIslands(void) {
    int count = 0;                                // @init
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)               // @scan
            if (g[r][c] == '1') { count++; sink(r, c); }   // @start
    return count;                                 // @done
}`,
}

const ISLAND_ROLES: Role[] = ['best', 'pivot', 'found', 'window', 'new', 'swap']

export const gbIslands: Algorithm = {
  id: 'gb-islands',
  title: 'Counting islands with flood fill',
  blurb: 'Every land cell is a node joined to the land cells above, below, left and right. Each flood fill sinks one whole island.',
  legend: { active: 'cell being filled', compare: 'scanned' },
  inputs: [{ name: 'grid', label: 'Grid (rows of 1 = land, 0 = water)', type: 'string', default: '11000 11010 00011 10001', hint: 'Rows separated by spaces' }],
  random: () => ({ grid: randomGrid(rint(3, 5), rint(4, 6), () => (Math.random() < 0.45 ? '1' : '0')) }),
  code: GRID_DFS_CODE,
  run: ({ grid }) => {
    const g = parseGrid(String(grid))
    const R = g.length
    const C = g[0].length
    return trace((t) => {
      const T = t.grid('g', g.map((row) => row.map((x) => x)), { label: 'grid (1 land, 0 water)' })
      const isl: number[][] = g.map((row) => row.map(() => 0))
      const paint = () => {
        T.clear()
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (isl[r][c]) T.role(r, c, ISLAND_ROLES[(isl[r][c] - 1) % ISLAND_ROLES.length])
      }
      let count = 0
      t.step('init', `Land cells next to each other (up, down, left, right) belong to one island. Scan the grid row by row.`, { cell: '–', islands: 0 })
      for (let r = 0; r < R; r++)
        for (let c = 0; c < C; c++) {
          if (g[r][c] !== '1') continue
          if (isl[r][c]) continue
          count++
          paint()
          T.role(r, c, 'active')
          t.step('start', `(${r}, ${c}) is land nobody has claimed: island ${count} starts here. Flood out from it.`, { cell: `${r},${c}`, islands: count })
          const st: [number, number][] = [[r, c]]
          isl[r][c] = count
          let size = 0
          while (st.length) {
            const [y, x] = st.pop()!
            size++
            T.set(y, x, `#${count}`)
            paint()
            T.role(y, x, 'active')
            t.step('fill', `Fill (${y}, ${x}) as island ${count}, then try its four neighbours.`, { cell: `${y},${x}`, islands: count })
            for (const [dy, dx] of [...DIRS].reverse()) {
              const ny = y + dy
              const nx = x + dx
              if (ny < 0 || ny >= R || nx < 0 || nx >= C || g[ny][nx] !== '1' || isl[ny][nx]) continue
              isl[ny][nx] = count
              st.push([ny, nx])
            }
          }
          paint()
          t.step('scan', `Island ${count} is complete: ${size} cell${size === 1 ? '' : 's'}. Keep scanning; claimed cells are skipped.`, { cell: `${r},${c}`, islands: count })
        }
      paint()
      t.step('done', `${count} island${count === 1 ? '' : 's'}. Each cell was filled at most once, so the whole scan is O(rows × columns).`, { cell: '–', islands: count })
    })
  },
}

/* ───────────────────────── Grids: shortest path in a maze ───────────────────────── */

export const gbMaze: Algorithm = {
  id: 'gb-maze',
  title: 'Shortest path in a maze (BFS on a grid)',
  blurb: 'Each open cell is a node; moving up, down, left or right costs one step. BFS writes the distance into every cell it reaches.',
  legend: { active: 'taken from the queue', new: 'just reached', found: 'reached', best: 'shortest path', dim: 'wall' },
  inputs: [{ name: 'grid', label: 'Maze (S start, E exit, . open, # wall)', type: 'string', default: 'S..#.. .#.#.# .#...E ...##.', hint: 'Rows separated by spaces' }],
  random: () => {
    const R = rint(3, 5)
    const C = rint(5, 7)
    const rows = Array.from({ length: R }, () => Array.from({ length: C }, (): string => (Math.random() < 0.25 ? '#' : '.')))
    rows[0][0] = 'S'
    rows[R - 1][C - 1] = 'E'
    return { grid: rows.map((r) => r.join('')).join(' ') }
  },
  code: {
    pseudo: `
function maze(grid, S, E)
  dist[all] ← ∞; dist[S] ← 0; queue ← [S]   // @init
  while queue is not empty
    (r, c) ← queue.popFront()            // @pop
    if (r, c) = E: return dist[E]        // @exit
    for each of the 4 neighbours (nr, nc)
      if inside, not a wall, dist = ∞
        dist[nr][nc] ← dist[r][c] + 1    // @push
        queue.pushBack((nr, nc))
  return −1                              // @none`,
    cpp: `int maze(const vector<string>& g, int sr, int sc) {
    int R = g.size(), C = g[0].size();
    vector<vector<int>> dist(R, vector<int>(C, -1));
    int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
    queue<pair<int,int>> q;
    dist[sr][sc] = 0; q.push({sr, sc});           // @init
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();         // @pop
        if (g[r][c] == 'E') return dist[r][c];    // @exit
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
            if (g[nr][nc] == '#' || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;        // @push
            q.push({nr, nc});
        }
    }
    return -1;                                    // @none
}`,
    java: `int maze(char[][] g, int sr, int sc) {
    int R = g.length, C = g[0].length;
    int[][] dist = new int[R][C];
    for (int[] row : dist) Arrays.fill(row, -1);
    int[] dr = {-1, 0, 1, 0}, dc = {0, 1, 0, -1};
    ArrayDeque<int[]> q = new ArrayDeque<>();
    dist[sr][sc] = 0; q.add(new int[]{sr, sc});   // @init
    while (!q.isEmpty()) {
        int[] cur = q.poll(); int r = cur[0], c = cur[1];   // @pop
        if (g[r][c] == 'E') return dist[r][c];    // @exit
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
            if (g[nr][nc] == '#' || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;        // @push
            q.add(new int[]{nr, nc});
        }
    }
    return -1;                                    // @none
}`,
    python: `from collections import deque

def maze(g, sr, sc):
    R, C = len(g), len(g[0])
    dist = [[-1] * C for _ in range(R)]
    dist[sr][sc] = 0
    q = deque([(sr, sc)])            # @init
    while q:
        r, c = q.popleft()           # @pop
        if g[r][c] == 'E':
            return dist[r][c]        # @exit
        for nr, nc in ((r-1, c), (r, c+1), (r+1, c), (r, c-1)):
            if 0 <= nr < R and 0 <= nc < C and g[nr][nc] != '#' and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1   # @push
                q.append((nr, nc))
    return -1                        # @none`,
    js: `function maze(g, sr, sc) {
  const R = g.length, C = g[0].length;
  const dist = Array.from({ length: R }, () => new Array(C).fill(-1));
  const q = [[sr, sc]];
  dist[sr][sc] = 0;                                         // @init
  for (let h = 0; h < q.length; h++) {
    const [r, c] = q[h];                                    // @pop
    if (g[r][c] === 'E') return dist[r][c];                 // @exit
    for (const [nr, nc] of [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]]) {
      if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
      if (g[nr][nc] === '#' || dist[nr][nc] !== -1) continue;
      dist[nr][nc] = dist[r][c] + 1;                        // @push
      q.push([nr, nc]);
    }
  }
  return -1;                                                // @none
}`,
    c: `int R, C, dist[1000][1000], qr[1000000], qc[1000000];
char g[1000][1001];
int maze(int sr, int sc) {
    int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1}, head = 0, tail = 0;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) dist[r][c] = -1;
    dist[sr][sc] = 0; qr[tail] = sr; qc[tail++] = sc;          // @init
    while (head < tail) {
        int r = qr[head], c = qc[head++];                      // @pop
        if (g[r][c] == 'E') return dist[r][c];                 // @exit
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
            if (g[nr][nc] == '#' || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;                     // @push
            qr[tail] = nr; qc[tail++] = nc;
        }
    }
    return -1;                                                 // @none
}`,
  },
  run: ({ grid }) => {
    const g = parseGrid(String(grid), { chars: '.#SE' })
    const R = g.length
    const C = g[0].length
    let sr = -1
    let sc = -1
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === 'S') [sr, sc] = [r, c]
    if (sr < 0) throw new Error('Put one S (the start) in the maze.')
    if (!g.some((row) => row.includes('E'))) throw new Error('Put one E (the exit) in the maze.')
    return trace((t) => {
      const T = t.grid('g', g.map((row) => row.map((x) => (x === '#' ? '#' : x === '.' ? '' : x))), { label: 'maze (numbers: steps from S)' })
      const Q = t.queue('q', 'queue (row,col)')
      const dist: number[][] = g.map((row) => row.map(() => -1))
      const par: ([number, number] | null)[][] = g.map((row) => row.map(() => null))
      const paint = () => {
        T.clear()
        for (let r = 0; r < R; r++)
          for (let c = 0; c < C; c++) {
            if (g[r][c] === '#') T.role(r, c, 'dim')
            else if (dist[r][c] >= 0) T.role(r, c, 'found')
          }
      }
      dist[sr][sc] = 0
      T.set(sr, sc, 'S 0')
      Q.push(`${sr},${sc}`)
      paint()
      t.step('init', `Start at S (${sr}, ${sc}) with 0 steps. BFS spreads out in rings, one step further each ring.`, { cell: `${sr},${sc}`, steps: 0 })
      while (Q.length) {
        const [r, c] = String(Q.pop()!.v).split(',').map(Number)
        paint()
        T.role(r, c, 'active')
        if (g[r][c] === 'E') {
          t.step('exit', `The exit E comes out of the queue at distance ${dist[r][c]}: the first time BFS reaches it is by a shortest route.`, { cell: `${r},${c}`, steps: dist[r][c] })
          const path: [number, number][] = []
          for (let p: [number, number] | null = [r, c]; p; p = par[p[0]][p[1]]) path.push(p)
          paint()
          for (const [y, x] of path) T.role(y, x, 'best')
          t.step('exit', `Following each cell back to the one that reached it traces a shortest path: ${dist[r][c]} moves.`, { cell: `${r},${c}`, steps: dist[r][c] })
          return
        }
        t.step('pop', `Take (${r}, ${c}), ${dist[r][c]} step${dist[r][c] === 1 ? '' : 's'} from S. Try up, right, down, left.`, { cell: `${r},${c}`, steps: dist[r][c] })
        const fresh: string[] = []
        for (const [dy, dx] of DIRS) {
          const y = r + dy
          const x = c + dx
          if (y < 0 || y >= R || x < 0 || x >= C || g[y][x] === '#' || dist[y][x] >= 0) continue
          dist[y][x] = dist[r][c] + 1
          par[y][x] = [r, c]
          T.set(y, x, g[y][x] === 'E' ? `E ${dist[y][x]}` : dist[y][x])
          Q.push(`${y},${x}`)
          fresh.push(`(${y}, ${x})`)
        }
        if (fresh.length) {
          paint()
          T.role(r, c, 'active')
          for (const f of fresh) {
            const [y, x] = f.slice(1, -1).split(', ').map(Number)
            T.role(y, x, 'new')
          }
          t.step('push', `${fresh.length === 1 ? 'New cell' : 'New cells'} ${fresh.join(', ')} ${fresh.length === 1 ? 'gets' : 'get'} ${dist[r][c] + 1} and ${fresh.length === 1 ? 'joins' : 'join'} the queue. Walls and cells already numbered are skipped.`, { cell: `${r},${c}`, steps: dist[r][c] })
        }
      }
      paint()
      t.step('none', `The queue ran dry before reaching E: walls cut the exit off, so the answer is −1.`, { cell: '–', steps: -1 })
    })
  },
}

/* ───────────────────────── Multi-source BFS: distance to the nearest 1 ───────────────────────── */

export const gbMultiSource: Algorithm = {
  id: 'gb-multi-source',
  title: 'Multi-source BFS: distance to the nearest 1',
  blurb: 'Put every 1 in the queue at once with distance 0. The waves grow from all of them together, so each cell is reached first by its nearest 1.',
  legend: { pivot: 'a source (1)', active: 'taken from the queue', new: 'just reached', found: 'reached' },
  inputs: [{ name: 'grid', label: 'Grid (1 = source, 0 = empty)', type: 'string', default: '00000 01000 00000 00001', hint: 'Rows separated by spaces' }],
  random: () => {
    const R = rint(3, 5)
    const C = rint(4, 6)
    const rows = Array.from({ length: R }, () => Array.from({ length: C }, () => (Math.random() < 0.15 ? '1' : '0')))
    rows[rint(0, R - 1)][rint(0, C - 1)] = '1'
    return { grid: rows.map((r) => r.join('')).join(' ') }
  },
  code: {
    pseudo: `
function nearestOne(grid)
  dist[all] ← ∞
  for each cell with grid = 1
    dist ← 0; queue.pushBack(cell)       // @init
  while queue is not empty
    (r, c) ← queue.popFront()            // @pop
    for each neighbour (nr, nc)
      if inside and dist[nr][nc] = ∞
        dist[nr][nc] ← dist[r][c] + 1    // @push
        queue.pushBack((nr, nc))
  return dist                            // @done`,
    cpp: `vector<vector<int>> nearestOne(const vector<string>& g) {
    int R = g.size(), C = g[0].size();
    vector<vector<int>> dist(R, vector<int>(C, -1));
    queue<pair<int,int>> q;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++)
        if (g[r][c] == '1') { dist[r][c] = 0; q.push({r, c}); }   // @init
    int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();                          // @pop
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;                         // @push
            q.push({nr, nc});
        }
    }
    return dist;                                                   // @done
}`,
    java: `int[][] nearestOne(char[][] g) {
    int R = g.length, C = g[0].length;
    int[][] dist = new int[R][C];
    ArrayDeque<int[]> q = new ArrayDeque<>();
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        dist[r][c] = -1;
        if (g[r][c] == '1') { dist[r][c] = 0; q.add(new int[]{r, c}); }   // @init
    }
    int[] dr = {-1, 0, 1, 0}, dc = {0, 1, 0, -1};
    while (!q.isEmpty()) {
        int[] cur = q.poll(); int r = cur[0], c = cur[1];                  // @pop
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;                                 // @push
            q.add(new int[]{nr, nc});
        }
    }
    return dist;                                                           // @done
}`,
    python: `from collections import deque

def nearest_one(g):
    R, C = len(g), len(g[0])
    dist = [[-1] * C for _ in range(R)]
    q = deque()
    for r in range(R):
        for c in range(C):
            if g[r][c] == '1':
                dist[r][c] = 0
                q.append((r, c))     # @init
    while q:
        r, c = q.popleft()           # @pop
        for nr, nc in ((r-1, c), (r, c+1), (r+1, c), (r, c-1)):
            if 0 <= nr < R and 0 <= nc < C and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1   # @push
                q.append((nr, nc))
    return dist                      # @done`,
    js: `function nearestOne(g) {
  const R = g.length, C = g[0].length;
  const dist = Array.from({ length: R }, () => new Array(C).fill(-1));
  const q = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++)
    if (g[r][c] === '1') { dist[r][c] = 0; q.push([r, c]); }   // @init
  for (let h = 0; h < q.length; h++) {
    const [r, c] = q[h];                                       // @pop
    for (const [nr, nc] of [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]]) {
      if (nr < 0 || nr >= R || nc < 0 || nc >= C || dist[nr][nc] !== -1) continue;
      dist[nr][nc] = dist[r][c] + 1;                           // @push
      q.push([nr, nc]);
    }
  }
  return dist;                                                 // @done
}`,
    c: `int R, C, dist[1000][1000], qr[1000000], qc[1000000];
char g[1000][1001];
void nearestOne(void) {
    int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1}, head = 0, tail = 0;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        dist[r][c] = -1;
        if (g[r][c] == '1') { dist[r][c] = 0; qr[tail] = r; qc[tail++] = c; }   // @init
    }
    while (head < tail) {
        int r = qr[head], c = qc[head++];                                      // @pop
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= R || nc < 0 || nc >= C || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;                                     // @push
            qr[tail] = nr; qc[tail++] = nc;
        }
    }
}                                                                              // @done`,
  },
  run: ({ grid }) => {
    const g = parseGrid(String(grid))
    const R = g.length
    const C = g[0].length
    if (!g.some((row) => row.includes('1'))) throw new Error('Put at least one 1 (a source) in the grid.')
    return trace((t) => {
      const T = t.grid('g', g.map((row) => row.map((x) => (x === '1' ? 0 : ''))), { label: 'distance to the nearest 1' })
      const Q = t.queue('q', 'queue (row,col)')
      const dist: number[][] = g.map((row) => row.map((x) => (x === '1' ? 0 : -1)))
      const paint = () => {
        T.clear()
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (dist[r][c] === 0) T.role(r, c, 'pivot')
        else if (dist[r][c] > 0) T.role(r, c, 'found')
      }
      const srcs: string[] = []
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === '1') {
        Q.push(`${r},${c}`)
        srcs.push(`(${r}, ${c})`)
      }
      paint()
      t.step('init', `All ${srcs.length} sources ${srcs.join(', ')} enter the queue together, each at distance 0. Think of one imaginary start joined to all of them.`, { cell: '–', wave: 0 })
      let lastWave = -1
      while (Q.length) {
        const [r, c] = String(Q.pop()!.v).split(',').map(Number)
        const fresh: [number, number][] = []
        for (const [dy, dx] of DIRS) {
          const y = r + dy
          const x = c + dx
          if (y < 0 || y >= R || x < 0 || x >= C || dist[y][x] >= 0) continue
          dist[y][x] = dist[r][c] + 1
          T.set(y, x, dist[y][x])
          Q.push(`${y},${x}`)
          fresh.push([y, x])
        }
        if (!fresh.length) continue
        paint()
        T.role(r, c, 'active')
        for (const [y, x] of fresh) T.role(y, x, 'new')
        const wave = dist[r][c] + 1
        const note = wave !== lastWave ? `Wave ${wave} begins. ` : ''
        lastWave = wave
        t.step('push', `${note}From (${r}, ${c}) at ${dist[r][c]}: ${fresh.map(([y, x]) => `(${y}, ${x})`).join(', ')} ${fresh.length === 1 ? 'gets' : 'get'} ${wave}. No other source can be closer, because all smaller waves are already done.`, { cell: `${r},${c}`, wave })
      }
      paint()
      const far = Math.max(...dist.flat())
      t.step('done', `Every cell holds the distance to its nearest 1; the farthest is ${far} away. One BFS did it in O(rows × columns), not one BFS per source.`, { cell: '–', wave: far })
    })
  },
}

/* ───────────────────────── Rotting oranges: BFS level by level ───────────────────────── */

export const gbRotting: Algorithm = {
  id: 'gb-rotting',
  title: 'Rotting oranges: BFS one minute at a time',
  blurb: 'Process the queue one whole level at a time. Each level is one minute; the answer is the number of levels, or −1 if a fresh orange is cut off.',
  legend: { removed: 'rotten', active: 'spreading this minute', new: 'rots now', found: 'fresh' },
  inputs: [{ name: 'grid', label: 'Grid (2 rotten, 1 fresh, 0 empty)', type: 'string', default: '2110 1101 0111 0012', hint: 'Rows separated by spaces' }],
  random: () => {
    const C = rint(4, 5)
    const rows = Array.from({ length: rint(3, 4) }, () => Array.from({ length: C }, (): string => (Math.random() < 0.65 ? '1' : '0')))
    rows[0][0] = '2'
    return { grid: rows.map((r) => r.join('')).join(' ') }
  },
  code: {
    pseudo: `
function rotting(grid)
  queue ← every rotten orange; fresh ← count of 1s   // @init
  minutes ← 0
  while queue not empty and fresh > 0
    minutes ← minutes + 1                // @minute
    repeat size(queue) times             // one whole level
      (r, c) ← queue.popFront()
      for each neighbour that is fresh
        make it rotten; fresh ← fresh − 1   // @rot
        queue.pushBack(it)
  return fresh = 0 ? minutes : −1        // @done`,
    cpp: `int rotting(vector<string> g) {
    int R = g.size(), C = g[0].size(), fresh = 0, minutes = 0;
    queue<pair<int,int>> q;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        if (g[r][c] == '2') q.push({r, c});
        if (g[r][c] == '1') fresh++;              // @init
    }
    int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
    while (!q.empty() && fresh > 0) {
        minutes++;                                // @minute
        for (int k = q.size(); k > 0; k--) {
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nr >= R || nc < 0 || nc >= C || g[nr][nc] != '1') continue;
                g[nr][nc] = '2'; fresh--;         // @rot
                q.push({nr, nc});
            }
        }
    }
    return fresh == 0 ? minutes : -1;             // @done
}`,
    java: `int rotting(char[][] g) {
    int R = g.length, C = g[0].length, fresh = 0, minutes = 0;
    ArrayDeque<int[]> q = new ArrayDeque<>();
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        if (g[r][c] == '2') q.add(new int[]{r, c});
        if (g[r][c] == '1') fresh++;              // @init
    }
    int[] dr = {-1, 0, 1, 0}, dc = {0, 1, 0, -1};
    while (!q.isEmpty() && fresh > 0) {
        minutes++;                                // @minute
        for (int k = q.size(); k > 0; k--) {
            int[] cur = q.poll();
            for (int d = 0; d < 4; d++) {
                int nr = cur[0] + dr[d], nc = cur[1] + dc[d];
                if (nr < 0 || nr >= R || nc < 0 || nc >= C || g[nr][nc] != '1') continue;
                g[nr][nc] = '2'; fresh--;         // @rot
                q.add(new int[]{nr, nc});
            }
        }
    }
    return fresh == 0 ? minutes : -1;             // @done
}`,
    python: `from collections import deque

def rotting(g):
    R, C = len(g), len(g[0])
    q = deque((r, c) for r in range(R) for c in range(C) if g[r][c] == '2')
    fresh = sum(row.count('1') for row in g)   # @init
    minutes = 0
    while q and fresh > 0:
        minutes += 1                 # @minute
        for _ in range(len(q)):
            r, c = q.popleft()
            for nr, nc in ((r-1, c), (r, c+1), (r+1, c), (r, c-1)):
                if 0 <= nr < R and 0 <= nc < C and g[nr][nc] == '1':
                    g[nr][nc] = '2'
                    fresh -= 1       # @rot
                    q.append((nr, nc))
    return minutes if fresh == 0 else -1   # @done`,
    js: `function rotting(g) {   // g: array of arrays of '0' | '1' | '2'
  const R = g.length, C = g[0].length;
  let q = [], fresh = 0, minutes = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (g[r][c] === '2') q.push([r, c]);
    if (g[r][c] === '1') fresh++;                           // @init
  }
  while (q.length && fresh > 0) {
    minutes++;                                              // @minute
    const next = [];                                        // one whole level
    for (const [r, c] of q)
      for (const [nr, nc] of [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]]) {
        if (nr < 0 || nr >= R || nc < 0 || nc >= C || g[nr][nc] !== '1') continue;
        g[nr][nc] = '2'; fresh--;                           // @rot
        next.push([nr, nc]);
      }
    q = next;
  }
  return fresh === 0 ? minutes : -1;                        // @done
}`,
    c: `int R, C, qr[1000000], qc[1000000];
char g[1000][1001];
int rotting(void) {
    int head = 0, tail = 0, fresh = 0, minutes = 0;
    int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        if (g[r][c] == '2') { qr[tail] = r; qc[tail++] = c; }
        if (g[r][c] == '1') fresh++;              // @init
    }
    while (head < tail && fresh > 0) {
        minutes++;                                // @minute
        int end = tail;                           /* one whole level */
        while (head < end) {
            int r = qr[head], c = qc[head++];
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nr >= R || nc < 0 || nc >= C || g[nr][nc] != '1') continue;
                g[nr][nc] = '2'; fresh--;         // @rot
                qr[tail] = nr; qc[tail++] = nc;
            }
        }
    }
    return fresh == 0 ? minutes : -1;             // @done
}`,
  },
  run: ({ grid }) => {
    const g = parseGrid(String(grid), { chars: '012' })
    const R = g.length
    const C = g[0].length
    return trace((t) => {
      const T = t.grid('g', g.map((row) => row.map((x) => (x === '0' ? '' : x === '1' ? 'fresh' : 'rot'))), { label: 'oranges' })
      const paint = () => {
        T.clear()
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === '2') T.role(r, c, 'removed')
        else if (g[r][c] === '1') T.role(r, c, 'found')
      }
      let q: [number, number][] = []
      let fresh = 0
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (g[r][c] === '2') q.push([r, c])
        if (g[r][c] === '1') fresh++
      }
      paint()
      t.step('init', `${q.length} rotten orange${q.length === 1 ? '' : 's'} start in the queue together; ${fresh} fresh one${fresh === 1 ? '' : 's'} to go.`, { minute: 0, fresh })
      let minutes = 0
      while (q.length && fresh > 0) {
        minutes++
        const next: [number, number][] = []
        const got: string[] = []
        for (const [r, c] of q)
          for (const [dy, dx] of DIRS) {
            const y = r + dy
            const x = c + dx
            if (y < 0 || y >= R || x < 0 || x >= C || g[y][x] !== '1') continue
            g[y][x] = '2'
            fresh--
            next.push([y, x])
            got.push(`(${y}, ${x})`)
            T.set(y, x, `min ${minutes}`)
          }
        paint()
        for (const [r, c] of q) T.role(r, c, 'active')
        t.step('minute', `Minute ${minutes}: every orange that turned rotten in the last round (${q.length}) spreads to its fresh neighbours, all at once.`, { minute: minutes, fresh: fresh + next.length })
        paint()
        for (const [y, x] of next) T.role(y, x, 'new')
        t.step('rot', next.length ? `${got.join(', ')} rot in minute ${minutes}. ${fresh} fresh left.` : `Nothing new rots in minute ${minutes}.`, { minute: minutes, fresh })
        q = next
        if (!next.length) minutes--
      }
      paint()
      t.step('done', fresh === 0 ? `No fresh orange is left after ${minutes} minute${minutes === 1 ? '' : 's'}: that is the answer.` : `${fresh} fresh orange${fresh === 1 ? ' is' : 's are'} cut off by empty cells and never rot: the answer is −1.`, { minute: minutes, fresh })
    })
  },
}

/* ───────────────────────── Surrounded regions: fill from the border ───────────────────────── */

export const gbBorderFill: Algorithm = {
  id: 'gb-border-fill',
  title: 'Surrounded regions: flood from the border',
  blurb: 'Asking "can this O escape?" for each cell is slow. Flip the question: flood from every border O, and whatever the flood never reaches is surrounded.',
  legend: { found: 'safe: touches the border', active: 'being flooded', removed: 'captured' },
  inputs: [{ name: 'grid', label: 'Board (X and O)', type: 'string', default: 'XXXXXX XOOXOX XXOXOO XOXXXX XXOOXX', hint: 'Rows separated by spaces' }],
  random: () => ({ grid: randomGrid(rint(4, 5), rint(4, 6), () => (Math.random() < 0.45 ? 'O' : 'X')) }),
  code: {
    pseudo: `
function capture(board)
  for each border cell with O
    flood(r, c)                          // @border
  for each cell (r, c)
    if board[r][c] = O: board[r][c] ← X  // @capture
    if board[r][c] = S: board[r][c] ← O
  return board                           // @done

function flood(r, c)   // mark safe O cells as S
  if outside or board[r][c] ≠ O: return
  board[r][c] ← S                        // @safe
  flood on the 4 neighbours`,
    cpp: `void flood(vector<string>& b, int r, int c) {
    if (r < 0 || r >= (int)b.size() || c < 0 || c >= (int)b[0].size() || b[r][c] != 'O') return;
    b[r][c] = 'S';                                // @safe
    flood(b, r - 1, c); flood(b, r, c + 1); flood(b, r + 1, c); flood(b, r, c - 1);
}
void capture(vector<string>& b) {
    int R = b.size(), C = b[0].size();
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++)
        if (r == 0 || c == 0 || r == R - 1 || c == C - 1) flood(b, r, c);   // @border
    for (auto& row : b) for (char& x : row) {
        if (x == 'O') x = 'X';                    // @capture
        else if (x == 'S') x = 'O';
    }
}                                                 // @done`,
    java: `void flood(char[][] b, int r, int c) {
    if (r < 0 || r >= b.length || c < 0 || c >= b[0].length || b[r][c] != 'O') return;
    b[r][c] = 'S';                                // @safe
    flood(b, r - 1, c); flood(b, r, c + 1); flood(b, r + 1, c); flood(b, r, c - 1);
}
void capture(char[][] b) {
    int R = b.length, C = b[0].length;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++)
        if (r == 0 || c == 0 || r == R - 1 || c == C - 1) flood(b, r, c);   // @border
    for (char[] row : b) for (int c = 0; c < C; c++) {
        if (row[c] == 'O') row[c] = 'X';          // @capture
        else if (row[c] == 'S') row[c] = 'O';
    }
}                                                 // @done`,
    python: `def capture(b):   # b: list of lists of 'X' / 'O'
    R, C = len(b), len(b[0])
    def flood(r, c):
        if not (0 <= r < R and 0 <= c < C) or b[r][c] != 'O':
            return
        b[r][c] = 'S'                # @safe
        flood(r - 1, c); flood(r, c + 1); flood(r + 1, c); flood(r, c - 1)
    for r in range(R):
        for c in range(C):
            if r in (0, R - 1) or c in (0, C - 1):
                flood(r, c)          # @border
    for row in b:
        for c in range(C):
            if row[c] == 'O':
                row[c] = 'X'         # @capture
            elif row[c] == 'S':
                row[c] = 'O'
    return b                         # @done`,
    js: `function capture(b) {   // b: array of arrays of 'X' / 'O'
  const R = b.length, C = b[0].length;
  const flood = (r, c) => {
    if (r < 0 || r >= R || c < 0 || c >= C || b[r][c] !== 'O') return;
    b[r][c] = 'S';                              // @safe
    flood(r - 1, c); flood(r, c + 1); flood(r + 1, c); flood(r, c - 1);
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++)
    if (r === 0 || c === 0 || r === R - 1 || c === C - 1) flood(r, c);   // @border
  for (const row of b) for (let c = 0; c < C; c++) {
    if (row[c] === 'O') row[c] = 'X';           // @capture
    else if (row[c] === 'S') row[c] = 'O';
  }
  return b;                                     // @done
}`,
    c: `int R, C;
char b[1000][1001];
void flood(int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C || b[r][c] != 'O') return;
    b[r][c] = 'S';                                // @safe
    flood(r - 1, c); flood(r, c + 1); flood(r + 1, c); flood(r, c - 1);
}
void capture(void) {
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++)
        if (r == 0 || c == 0 || r == R - 1 || c == C - 1) flood(r, c);   // @border
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        if (b[r][c] == 'O') b[r][c] = 'X';        // @capture
        else if (b[r][c] == 'S') b[r][c] = 'O';
    }
}                                                 // @done`,
  },
  run: ({ grid }) => {
    const g = parseGrid(String(grid).toUpperCase(), { chars: 'XO' })
    const R = g.length
    const C = g[0].length
    return trace((t) => {
      const T = t.grid('g', g.map((row) => [...row]), { label: 'board' })
      const safe = g.map((row) => row.map(() => false))
      const paint = () => {
        T.clear()
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (safe[r][c]) T.role(r, c, 'found')
      }
      paint()
      t.step('border', `An O is safe if a path of O cells leads to the edge of the board. So start floods only from O cells on the border.`, { cell: '–', safe: 0 })
      let count = 0
      for (let r = 0; r < R; r++)
        for (let c = 0; c < C; c++) {
          if (!(r === 0 || c === 0 || r === R - 1 || c === C - 1) || g[r][c] !== 'O' || safe[r][c]) continue
          const st: [number, number][] = [[r, c]]
          safe[r][c] = true
          let first = true
          while (st.length) {
            const [y, x] = st.pop()!
            count++
            for (const [dy, dx] of DIRS) {
              const ny = y + dy
              const nx = x + dx
              if (ny < 0 || ny >= R || nx < 0 || nx >= C || g[ny][nx] !== 'O' || safe[ny][nx]) continue
              safe[ny][nx] = true
              st.push([ny, nx])
            }
            paint()
            T.role(y, x, 'active')
            t.step('safe', first ? `(${r}, ${c}) is an O on the border: it is safe. Flood from it.` : `(${y}, ${x}) joins a safe cell, so it is safe too.`, { cell: `${y},${x}`, safe: count })
            first = false
          }
        }
      paint()
      let cap = 0
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === 'O' && !safe[r][c]) {
        cap++
        T.set(r, c, 'X')
        T.role(r, c, 'removed')
      }
      t.step('capture', cap ? `Every O the floods never reached is boxed in by X on all sides: ${cap} cell${cap === 1 ? '' : 's'} flip to X.` : `Every O was reached from the border, so nothing is captured.`, { cell: '–', safe: count })
      t.step('done', `Two passes over the board, each cell flooded at most once: O(rows × columns). Starting from the border avoided one search per cell.`, { cell: '–', safe: count })
    })
  },
}

export const algorithms3: Algorithm[] = [gbInOut, gbBipartite, gbIslands, gbMaze, gbMultiSource, gbRotting, gbBorderFill]
