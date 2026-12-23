import { trace } from '../../../engine/tracer'
import type { Algorithm, GraphNode } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { byName, needNode, parseEdges, parseGrid, randomEdges, wadjacency } from '../graph-basics/kit'
import { HeapRow, INF, circle, dijkstraMap, show } from './kit'

/*
 * Shortest paths — part 1: BFS distances (cutting long roads, portals) and
 * Dijkstra (distances, the smallest route, counting routes, many sources).
 */

const W_HINT = 'Roads like A-B:4 (two-way, length 4)'
const DIRS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]
const moves = (k: number) => `${k} move${k === 1 ? '' : 's'}`

/* ───────────────────────── Cut long roads into unit roads ───────────────────────── */

export const spSubdivide: Algorithm = {
  id: 'sp-subdivide',
  title: 'Cut every road into roads of length 1',
  blurb: 'BFS counts roads, not length. Split a road of length 3 into three roads of length 1, and BFS counts length again.',
  legend: { active: 'node taken from the queue', new: 'just reached', done: 'distance known' },
  inputs: [
    { name: 'edges', label: 'Roads (length 1 to 3)', type: 'string', default: 'S-A:3 S-B:1 B-A:1 A-T:2 B-T:3', hint: W_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'S' },
  ],
  random: () => ({ edges: randomEdges(rint(4, 5), rint(1, 2), { weights: [1, 3] }), start: 'A' }),
  code: {
    pseudo: `
function subdivideBfs(n, roads, s)
  for each road (u, v, w)
    chain u – (w − 1 new nodes) – v      // @cut
  dist[all] ← −1; dist[s] ← 0; queue ← [s]
  while queue is not empty
    u ← pop front                        // @pop
    for each v next to u
      if dist[v] = −1
        dist[v] ← dist[u] + 1; push v    // @reach
  return dist of the original nodes      // @done`,
    cpp: `vector<int> subdivideBfs(int n, const vector<array<int,3>>& roads, int s) {
    vector<vector<int>> adj(n);
    for (auto [u, v, w] : roads) {
        int prev = u;
        for (int k = 1; k < w; k++) {             // w - 1 new nodes
            adj.emplace_back();
            int x = adj.size() - 1;
            adj[prev].push_back(x); adj[x].push_back(prev);
            prev = x;
        }
        adj[prev].push_back(v); adj[v].push_back(prev);   // @cut
    }
    vector<int> dist(adj.size(), -1);
    queue<int> q;
    dist[s] = 0; q.push(s);
    while (!q.empty()) {
        int u = q.front(); q.pop();               // @pop
        for (int v : adj[u])
            if (dist[v] < 0) {
                dist[v] = dist[u] + 1; q.push(v); // @reach
            }
    }
    dist.resize(n);
    return dist;                                  // @done
}`,
    java: `int[] subdivideBfs(int n, int[][] roads, int s) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] r : roads) {
        int prev = r[0];
        for (int k = 1; k < r[2]; k++) {          // w - 1 new nodes
            adj.add(new ArrayList<>());
            int x = adj.size() - 1;
            adj.get(prev).add(x); adj.get(x).add(prev);
            prev = x;
        }
        adj.get(prev).add(r[1]); adj.get(r[1]).add(prev);   // @cut
    }
    int[] dist = new int[adj.size()];
    Arrays.fill(dist, -1);
    ArrayDeque<Integer> q = new ArrayDeque<>();
    dist[s] = 0; q.add(s);
    while (!q.isEmpty()) {
        int u = q.poll();                         // @pop
        for (int v : adj.get(u))
            if (dist[v] < 0) {
                dist[v] = dist[u] + 1; q.add(v);  // @reach
            }
    }
    return Arrays.copyOf(dist, n);                // @done
}`,
    python: `def subdivide_bfs(n, roads, s):
    adj = [[] for _ in range(n)]
    for u, v, w in roads:
        prev = u
        for _ in range(w - 1):       # w - 1 new nodes
            adj.append([])
            x = len(adj) - 1
            adj[prev].append(x); adj[x].append(prev)
            prev = x
        adj[prev].append(v); adj[v].append(prev)   # @cut
    dist = [-1] * len(adj)
    dist[s] = 0
    q = deque([s])
    while q:
        u = q.popleft()              # @pop
        for v in adj[u]:
            if dist[v] < 0:
                dist[v] = dist[u] + 1
                q.append(v)          # @reach
    return dist[:n]                  # @done`,
    js: `function subdivideBfs(n, roads, s) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of roads) {
    let prev = u;
    for (let k = 1; k < w; k++) {     // w - 1 new nodes
      adj.push([]);
      const x = adj.length - 1;
      adj[prev].push(x); adj[x].push(prev);
      prev = x;
    }
    adj[prev].push(v); adj[v].push(prev);   // @cut
  }
  const dist = new Array(adj.length).fill(-1);
  dist[s] = 0;
  const q = [s];
  for (let h = 0; h < q.length; h++) {
    const u = q[h];                   // @pop
    for (const v of adj[u])
      if (dist[v] < 0) {
        dist[v] = dist[u] + 1; q.push(v);   // @reach
      }
  }
  return dist.slice(0, n);            // @done
}`,
    c: `/* a[i], b[i]: unit edges after cutting; returns the number of nodes */
int cutRoads(int n, int m, int roads[][3], int *a, int *b, int *cnt) {
    int nodes = n;
    *cnt = 0;
    for (int i = 0; i < m; i++) {
        int prev = roads[i][0];
        for (int k = 1; k < roads[i][2]; k++) {   /* w - 1 new nodes */
            a[*cnt] = prev; b[(*cnt)++] = nodes;
            prev = nodes++;
        }
        a[*cnt] = prev; b[(*cnt)++] = roads[i][1];   // @cut
    }
    return nodes;
}
/* then a plain BFS over the unit edges (start, nb in CSR form) */
void bfs(int nodes, const int *start, const int *nb, int s, int *dist, int *q) {
    int h = 0, t = 0;
    for (int i = 0; i < nodes; i++) dist[i] = -1;
    dist[s] = 0; q[t++] = s;
    while (h < t) {
        int u = q[h++];                           // @pop
        for (int k = start[u]; k < start[u + 1]; k++)
            if (dist[nb[k]] < 0) {
                dist[nb[k]] = dist[u] + 1; q[t++] = nb[k];   // @reach
            }
    }
}                                                 // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 7, maxEdges: 10 })
    for (const e of E) if (!Number.isInteger(e.w) || Number(e.w) < 1 || Number(e.w) > 3) throw new Error(`Give every road a length of 1, 2 or 3 (${e.from}-${e.to} has ${e.w}).`)
    const s = needNode(nodes, start)
    const pos = circle(nodes, 36)
    const at = Object.fromEntries(pos.map((p) => [p.id, p]))
    const all: GraphNode[] = pos.map((p) => ({ ...p }))
    const unit: { from: string; to: string }[] = []
    let made = 0
    for (const e of E) {
      const w = Number(e.w)
      let prev = e.from
      for (let k = 1; k < w; k++) {
        const id = `·${++made}`
        const a = at[e.from]
        const b = at[e.to]
        all.push({ id, label: '·', x: Math.round(a.x! + ((b.x! - a.x!) * k) / w), y: Math.round(a.y! + ((b.y! - a.y!) * k) / w) })
        unit.push({ from: prev, to: id })
        prev = id
      }
      unit.push({ from: prev, to: e.to })
    }
    const truth = dijkstraMap(nodes, wadjacency(nodes, E, false), [s])
    const hops: Record<string, number> = {}
    {
      const q = [s]
      hops[s] = 0
      for (let h = 0; h < q.length; h++)
        for (const e of E) {
          const v = e.from === q[h] ? e.to : e.to === q[h] ? e.from : null
          if (v && hops[v] === undefined) {
            hops[v] = hops[q[h]] + 1
            q.push(v)
          }
        }
    }
    const wrong = nodes.find((n) => hops[n] !== undefined && hops[n] !== truth[n] && E.some((e) => Number(e.w) > 1))
    return trace((t) => {
      const G = t.graph('g', all, unit, { label: `unit roads, distance from ${s}` })
      const Q = t.queue('q', 'queue')
      const adj = new Map<string, string[]>(all.map((n) => [n.id, []]))
      for (const e of unit) {
        adj.get(e.from)!.push(e.to)
        adj.get(e.to)!.push(e.from)
      }
      for (const list of adj.values()) list.sort(byName)
      const dist: Record<string, number> = { [s]: 0 }
      const done = new Set<string>()
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, 'done')
      }
      G.note(s, '0')
      Q.push(s)
      t.step('cut', `Each road of length w becomes w roads of length 1 through ${made} small new node${made === 1 ? '' : 's'}.${wrong ? ` Plain BFS on the original roads would give ${wrong} distance ${hops[wrong]} (one road per step), but its true distance is ${truth[wrong]}.` : ''} BFS on the cut graph counts length.`, { u: '–', 'dist[u]': 0 })
      while (Q.length) {
        const u = String(Q.pop()!.v)
        done.add(u)
        paint()
        G.role(u, 'active')
        t.step('pop', `Take ${u.startsWith('·') ? 'a middle node' : u} at distance ${dist[u]}. ${adj.get(u)!.some((v) => dist[v] === undefined) ? `Its unreached neighbours get distance ${dist[u] + 1}.` : 'All its neighbours are reached already.'}`, { u: u.startsWith('·') ? '·' : u, 'dist[u]': dist[u] })
        for (const v of adj.get(u)!) {
          if (dist[v] !== undefined) continue
          dist[v] = dist[u] + 1
          Q.push(v)
          G.note(v, String(dist[v]))
          paint()
          G.role(u, 'active').role(v, 'new').edgeRole(u, v, 'active')
          t.step('reach', `${v.startsWith('·') ? 'A middle node' : v} is reached first from here: distance ${dist[v]}.`, { u: u.startsWith('·') ? '·' : u, 'dist[u]': dist[u] })
        }
      }
      paint()
      t.step('done', `Distances: ${nodes.map((n) => `${n} ${show(dist[n])}`).join(', ')}. They match the true lengths. This trick only pays when lengths are tiny: a road of length 10⁹ would need a billion nodes, which is why Dijkstra exists.`, { u: '–', 'dist[u]': '–' })
    })
  },
}

/* ───────────────────────── Portals ───────────────────────── */

export const spPortals: Algorithm = {
  id: 'sp-portals',
  title: 'BFS with portals',
  blurb: 'A portal is one more kind of move. Once one cell of a letter has jumped, the other cells of that letter never need to jump again.',
  legend: { active: 'cell taken from the queue', new: 'just reached', done: 'distance known', found: 'the exit' },
  inputs: [{ name: 'grid', label: 'Maze', type: 'string', default: 'S.a#b.E .###.## ...#a.. b.####.', hint: 'Rows separated by spaces: . open, # wall, S start, E exit, letters are portals' }],
  random: () => {
    const R = rint(3, 4)
    const C = rint(6, 7)
    const g: string[][] = Array.from({ length: R }, () => Array.from({ length: C }, () => (Math.random() < 0.28 ? '#' : '.')))
    const cells = Array.from({ length: R * C }, (_, i) => i).sort(() => Math.random() - 0.5)
    ;['S', 'E', 'a', 'a', 'b', 'b'].forEach((ch, i) => {
      g[Math.floor(cells[i] / C)][cells[i] % C] = ch
    })
    return { grid: g.map((r) => r.join('')).join(' ') }
  },
  code: {
    pseudo: `
function portals(grid, S, E)
  cells[letter] ← every cell with that letter
  dist[S] ← 0; queue ← [S]                 // @start
  while queue is not empty
    c ← pop front                          // @pop
    if c = E: return dist[c]               // @found
    reach every open neighbour with no dist yet
    if c is a portal and its letter is unused
      reach every cell in cells[letter]    // @jump
      mark the letter used
  return −1                                // @none`,
    cpp: `int portals(const vector<string>& g, int S, int E, vector<vector<int>>& cells) {
    int R = g.size(), C = g[0].size();
    vector<int> dist(R * C, -1);
    queue<int> q;
    dist[S] = 0; q.push(S);                       // @start
    auto reach = [&](int to, int from) {
        if (g[to / C][to % C] != '#' && dist[to] < 0) { dist[to] = dist[from] + 1; q.push(to); }
    };
    while (!q.empty()) {
        int c = q.front(); q.pop();               // @pop
        if (c == E) return dist[c];               // @found
        int y = c / C, x = c % C;
        if (y > 0) reach(c - C, c);
        if (y + 1 < R) reach(c + C, c);
        if (x > 0) reach(c - 1, c);
        if (x + 1 < C) reach(c + 1, c);
        if (islower(g[y][x])) {
            for (int to : cells[g[y][x] - 'a']) reach(to, c);   // @jump
            cells[g[y][x] - 'a'].clear();
        }
    }
    return -1;                                    // @none
}`,
    java: `int portals(char[][] g, int S, int E, List<List<Integer>> cells) {
    int R = g.length, C = g[0].length;
    int[] dist = new int[R * C];
    Arrays.fill(dist, -1);
    ArrayDeque<Integer> q = new ArrayDeque<>();
    dist[S] = 0; q.add(S);                        // @start
    while (!q.isEmpty()) {
        int c = q.poll();                         // @pop
        if (c == E) return dist[c];               // @found
        int y = c / C, x = c % C;
        List<Integer> next = new ArrayList<>();
        if (y > 0) next.add(c - C);
        if (y + 1 < R) next.add(c + C);
        if (x > 0) next.add(c - 1);
        if (x + 1 < C) next.add(c + 1);
        if (Character.isLowerCase(g[y][x])) {
            next.addAll(cells.get(g[y][x] - 'a'));   // @jump
            cells.get(g[y][x] - 'a').clear();
        }
        for (int to : next)
            if (g[to / C][to % C] != '#' && dist[to] < 0) { dist[to] = dist[c] + 1; q.add(to); }
    }
    return -1;                                    // @none
}`,
    python: `def portals(g, S, E, cells):
    R, C = len(g), len(g[0])
    dist = {S: 0}
    q = deque([S])                   # @start
    while q:
        y, x = q.popleft()           # @pop
        if (y, x) == E:
            return dist[(y, x)]      # @found
        nxt = [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
        if g[y][x].islower():
            nxt += cells.pop(g[y][x], [])   # @jump
        for ny, nx in nxt:
            if 0 <= ny < R and 0 <= nx < C and g[ny][nx] != '#' and (ny, nx) not in dist:
                dist[(ny, nx)] = dist[(y, x)] + 1
                q.append((ny, nx))
    return -1                        # @none`,
    js: `function portals(g, S, E, cells) {
  const R = g.length, C = g[0].length;
  const dist = new Array(R * C).fill(-1);
  dist[S] = 0;
  const q = [S];                      // @start
  for (let h = 0; h < q.length; h++) {
    const c = q[h], y = Math.floor(c / C), x = c % C;   // @pop
    if (c === E) return dist[c];      // @found
    const next = [];
    if (y > 0) next.push(c - C);
    if (y + 1 < R) next.push(c + C);
    if (x > 0) next.push(c - 1);
    if (x + 1 < C) next.push(c + 1);
    if (cells.has(g[y][x])) {
      next.push(...cells.get(g[y][x]));   // @jump
      cells.delete(g[y][x]);
    }
    for (const to of next)
      if (g[Math.floor(to / C)][to % C] !== '#' && dist[to] < 0) { dist[to] = dist[c] + 1; q.push(to); }
  }
  return -1;                          // @none
}`,
    c: `/* head[letter] -> next[cell] lists the cells of each letter */
int portals(int R, int C, char g[][16], int S, int E, int *head, const int *next, int *dist, int *q) {
    int h = 0, t = 0;
    for (int i = 0; i < R * C; i++) dist[i] = -1;
    dist[S] = 0; q[t++] = S;                      // @start
    while (h < t) {
        int c = q[h++], y = c / C, x = c % C;     // @pop
        if (c == E) return dist[c];               // @found
        int nb[4], k = 0;
        if (y > 0) nb[k++] = c - C;
        if (y + 1 < R) nb[k++] = c + C;
        if (x > 0) nb[k++] = c - 1;
        if (x + 1 < C) nb[k++] = c + 1;
        for (int i = 0; i < k; i++)
            if (g[nb[i] / C][nb[i] % C] != '#' && dist[nb[i]] < 0) { dist[nb[i]] = dist[c] + 1; q[t++] = nb[i]; }
        if (g[y][x] >= 'a' && g[y][x] <= 'z') {
            for (int to = head[g[y][x] - 'a']; to >= 0; to = next[to])
                if (dist[to] < 0) { dist[to] = dist[c] + 1; q[t++] = to; }   // @jump
            head[g[y][x] - 'a'] = -1;
        }
    }
    return -1;                                    // @none
}`,
  },
  run: ({ grid }) => {
    const g = parseGrid(String(grid), { chars: '.#SEabcdefgh', maxR: 6, maxC: 9 })
    const R = g.length
    const C = g[0].length
    const find = (ch: string) => {
      const hits: [number, number][] = []
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === ch) hits.push([r, c])
      return hits
    }
    if (find('S').length !== 1 || find('E').length !== 1) throw new Error('Put exactly one S and one E in the maze.')
    const [S] = find('S')
    const cells = new Map<string, [number, number][]>()
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (/[a-h]/.test(g[r][c])) cells.set(g[r][c], [...(cells.get(g[r][c]) ?? []), [r, c]])
    return trace((t) => {
      const T = t.grid('g', g.map((row) => row.map((x) => x)), { label: 'maze (numbers are moves from S)' })
      const Q = t.queue('q', 'queue')
      const dist: number[][] = g.map((row) => row.map(() => -1))
      const done: [number, number][] = []
      const label = (r: number, c: number) => (g[r][c] === '.' ? String(dist[r][c]) : `${g[r][c]}${dist[r][c]}`)
      const paint = () => {
        T.clear()
        for (const [r, c] of done) T.role(r, c, 'done')
      }
      const reach = (r: number, c: number, from: [number, number], fresh: [number, number][]) => {
        if (r < 0 || r >= R || c < 0 || c >= C || g[r][c] === '#' || dist[r][c] >= 0) return
        dist[r][c] = dist[from[0]][from[1]] + 1
        T.set(r, c, label(r, c))
        Q.push(`${r},${c}`)
        fresh.push([r, c])
      }
      dist[S[0]][S[1]] = 0
      T.set(S[0], S[1], label(S[0], S[1]))
      Q.push(`${S[0]},${S[1]}`)
      T.role(S[0], S[1], 'active')
      t.step('start', `Start at S with 0 moves. Portals ${[...cells.keys()].join(', ') || '(none)'} each link every cell with the same letter.`, { cell: `${S[0]},${S[1]}`, moves: 0 })
      while (Q.length) {
        const [y, x] = String(Q.pop()!.v).split(',').map(Number)
        done.push([y, x])
        if (g[y][x] === 'E') {
          paint()
          T.role(y, x, 'found')
          t.step('found', `The exit comes out of the queue after ${moves(dist[y][x])}. BFS takes cells in order of moves, so nothing shorter exists.`, { cell: `${y},${x}`, moves: dist[y][x] })
          return
        }
        const fresh: [number, number][] = []
        for (const [dy, dx] of DIRS) reach(y + dy, x + dx, [y, x], fresh)
        paint()
        T.role(y, x, 'active')
        for (const [r, c] of fresh) T.role(r, c, 'new')
        t.step('pop', `Take (${y}, ${x}) at ${moves(dist[y][x])}. ${fresh.length ? `Walking reaches ${fresh.length} new cell${fresh.length === 1 ? '' : 's'} at ${moves(dist[y][x] + 1)}.` : 'Walking reaches nothing new.'}`, { cell: `${y},${x}`, moves: dist[y][x] })
        const ch = g[y][x]
        if (cells.has(ch)) {
          const jumped: [number, number][] = []
          for (const [r, c] of cells.get(ch)!) reach(r, c, [y, x], jumped)
          cells.delete(ch)
          paint()
          T.role(y, x, 'active')
          for (const [r, c] of jumped) T.role(r, c, 'new')
          t.step('jump', `Portal ${ch}: jump to ${jumped.length ? `${jumped.map(([r, c]) => `(${r}, ${c})`).join(', ')} at ${moves(dist[y][x] + 1)}` : 'nothing new'}. Letter ${ch} is now used up: any later ${ch} cell would only offer more moves.`, { cell: `${y},${x}`, moves: dist[y][x] })
        }
      }
      paint()
      t.step('none', 'The queue is empty and the exit was never reached: -1.', { cell: '–', moves: '–' })
    })
  },
}

/* ───────────────────────── Dijkstra ───────────────────────── */

const DIJKSTRA_CODE: Algorithm['code'] = {
  pseudo: `
function dijkstra(n, adj, s)
  dist[all] ← ∞; dist[s] ← 0
  heap ← [(0, s)]                        // @init
  while heap is not empty
    (d, u) ← pop smallest                // @pop
    if d > dist[u]: continue             // @stale
    for each (v, w) in adj[u]
      if d + w < dist[v]
        dist[v] ← d + w; push (dist[v], v)   // @relax
      else: keep dist[v]                 // @keep
  return dist                            // @done`,
  cpp: `vector<long long> dijkstra(int n, const vector<vector<pair<int,int>>>& adj, int s) {
    vector<long long> dist(n, LLONG_MAX);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    dist[s] = 0; pq.push({0, s});                 // @init
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();         // @pop
        if (d > dist[u]) continue;                // @stale
        for (auto [v, w] : adj[u]) {
            if (d + w < dist[v]) {
                dist[v] = d + w; pq.push({dist[v], v});   // @relax
            }                                     // @keep
        }
    }
    return dist;                                  // @done
}`,
  java: `long[] dijkstra(int n, List<List<int[]>> adj, int s) {
    long[] dist = new long[n];
    Arrays.fill(dist, Long.MAX_VALUE);
    PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
    dist[s] = 0; pq.add(new long[] {0, s});       // @init
    while (!pq.isEmpty()) {
        long[] top = pq.poll();
        long d = top[0]; int u = (int) top[1];    // @pop
        if (d > dist[u]) continue;                // @stale
        for (int[] e : adj.get(u)) {
            if (d + e[1] < dist[e[0]]) {
                dist[e[0]] = d + e[1]; pq.add(new long[] {dist[e[0]], e[0]});   // @relax
            }                                     // @keep
        }
    }
    return dist;                                  // @done
}`,
  python: `def dijkstra(n, adj, s):
    dist = [INF] * n
    dist[s] = 0
    pq = [(0, s)]                    # @init
    while pq:
        d, u = heapq.heappop(pq)     # @pop
        if d > dist[u]:
            continue                 # @stale
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))   # @relax
            # otherwise keep dist[v] # @keep
    return dist                      # @done`,
  js: `function dijkstra(n, adj, s) {
  const dist = new Array(n).fill(Infinity);
  const pq = new MinHeap();           // pairs [d, u], smallest d first
  dist[s] = 0; pq.push([0, s]);       // @init
  while (pq.size) {
    const [d, u] = pq.pop();          // @pop
    if (d > dist[u]) continue;        // @stale
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w; pq.push([dist[v], v]);   // @relax
      }                               // @keep
    }
  }
  return dist;                        // @done
}`,
  c: `/* hpush / hpop: a binary min-heap of (dist, node) pairs */
void dijkstra(int n, const int *start, const int *to, const long long *wt, int s, long long *dist) {
    for (int i = 0; i < n; i++) dist[i] = LLONG_MAX;
    dist[s] = 0; hpush(0, s);                     // @init
    while (hsize() > 0) {
        long long d; int u;
        hpop(&d, &u);                             // @pop
        if (d > dist[u]) continue;                // @stale
        for (int k = start[u]; k < start[u + 1]; k++) {
            if (d + wt[k] < dist[to[k]]) {
                dist[to[k]] = d + wt[k]; hpush(dist[to[k]], to[k]);   // @relax
            }                                     // @keep
        }
    }
}                                                 // @done`,
}

export const spDijkstra: Algorithm = {
  id: 'sp-dijkstra',
  title: "Dijkstra's algorithm",
  blurb: 'Always finish the closest node not finished yet. Roads are never negative, so nothing found later can beat it.',
  legend: { active: 'node popped from the heap', compare: 'road being relaxed', done: 'distance final', dim: 'stale heap entry' },
  inputs: [
    { name: 'edges', label: 'Roads', type: 'string', default: 'A-B:4 A-C:1 C-B:2 B-D:5 C-D:8 D-E:3 C-E:10', hint: W_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomEdges(rint(5, 6), rint(2, 4), { weights: [1, 9] }), start: 'A' }),
  code: DIJKSTRA_CODE,
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true })
    for (const e of E) if (Number(e.w) < 0) throw new Error(`Dijkstra needs lengths of 0 or more (${e.from}-${e.to} is ${e.w}).`)
    const s = needNode(nodes, start)
    const adj = wadjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: `distance from ${s}` })
      const H = new HeapRow(t.array('heap', [], { label: 'heap (next to pop on the left)' }))
      const dist: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, INF]))
      const done = new Set<string>()
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, 'done')
      }
      for (const n of nodes) G.note(n, '∞')
      dist[s] = 0
      G.note(s, '0')
      H.push(0, s)
      t.step('init', `${s} starts at 0, everything else at ∞. The heap holds (${s}, 0).`, { u: '–', d: '–', heap: H.size })
      while (H.size) {
        const { k: d, v: u } = H.pop()
        paint()
        if (d > dist[u]) {
          G.role(u, 'dim')
          t.step('stale', `Popped ${u}:${d}, but ${u} is already final at ${dist[u]}. This entry is stale: skip it.`, { u, d, heap: H.size })
          continue
        }
        done.add(u)
        paint()
        G.role(u, 'active')
        t.step('pop', `${u} is the closest unfinished node, at ${d}. Its distance is final now: any other route would leave the finished nodes at a distance of at least ${d}.`, { u, d, heap: H.size })
        for (const { to: v, w } of adj.get(u)!) {
          if (done.has(v)) continue
          const cand = d + w
          paint()
          G.role(u, 'active').edgeRole(u, v, 'active').role(v, 'compare')
          if (cand < dist[v]) {
            const old = show(dist[v])
            dist[v] = cand
            G.note(v, String(cand))
            H.push(cand, v)
            t.step('relax', `${u}–${v} has length ${w}: ${d} + ${w} = ${cand}, better than ${old}. Write ${cand} and push (${v}, ${cand}).`, { u, d, heap: H.size })
          } else {
            t.step('keep', `${u}–${v} has length ${w}: ${d} + ${w} = ${cand}, not better than ${dist[v]}. Keep it.`, { u, d, heap: H.size })
          }
        }
      }
      paint()
      t.step('done', `Final distances: ${nodes.map((n) => `${n} ${show(dist[n])}`).join(', ')}. Each node was finished once, in order of distance.`, { u: '–', d: '–', heap: 0 })
    })
  },
}

/* ───────────────────────── The smallest shortest route ───────────────────────── */

export const spDijkstraPath: Algorithm = {
  id: 'sp-dijkstra-path',
  title: 'Print the smallest shortest route',
  blurb: 'Distances to the target tell you, at every node, which next steps stay on a shortest route. Take the smallest one each time.',
  legend: { active: 'current node', compare: 'step that stays shortest', done: 'on the route', found: 'the target' },
  inputs: [
    { name: 'edges', label: 'Roads', type: 'string', default: 'A-B:2 B-E:3 A-C:1 C-D:1 D-E:3 A-E:9', hint: W_HINT },
    { name: 'start', label: 'From', type: 'string', default: 'A' },
    { name: 'target', label: 'To', type: 'string', default: 'E' },
  ],
  random: () => ({ edges: randomEdges(rint(5, 6), rint(2, 4), { weights: [1, 4] }), start: 'A', target: ['D', 'E', 'F'][rint(0, 1)] }),
  code: {
    pseudo: `
function smallestRoute(adj, s, t)
  dn ← dijkstra(adj, t)                  // @dist
  if dn[s] = ∞: return none
  route ← [s]; u ← s
  while u ≠ t                            // @walk
    u ← smallest v with dn[v] + w(u, v) = dn[u]
    route.append(u)                      // @pick
  return route                           // @done`,
    cpp: `vector<int> smallestRoute(const vector<vector<pair<int,int>>>& adj, int s, int t) {
    vector<long long> dn = dijkstra(adj.size(), adj, t);   // @dist
    if (dn[s] == LLONG_MAX) return {};
    vector<int> route = {s};
    for (int u = s; u != t;) {                    // @walk
        int best = INT_MAX;
        for (auto [v, w] : adj[u])
            if (dn[v] != LLONG_MAX && dn[v] + w == dn[u]) best = min(best, v);
        route.push_back(u = best);                // @pick
    }
    return route;                                 // @done
}`,
    java: `List<Integer> smallestRoute(List<List<int[]>> adj, int s, int t) {
    long[] dn = dijkstra(adj.size(), adj, t);     // @dist
    List<Integer> route = new ArrayList<>();
    if (dn[s] == Long.MAX_VALUE) return route;
    route.add(s);
    for (int u = s; u != t;) {                    // @walk
        int best = Integer.MAX_VALUE;
        for (int[] e : adj.get(u))
            if (dn[e[0]] != Long.MAX_VALUE && dn[e[0]] + e[1] == dn[u]) best = Math.min(best, e[0]);
        route.add(u = best);                      // @pick
    }
    return route;                                 // @done
}`,
    python: `def smallest_route(adj, s, t):
    dn = dijkstra(len(adj), adj, t)  # @dist
    if dn[s] == INF:
        return []
    route, u = [s], s
    while u != t:                    # @walk
        u = min(v for v, w in adj[u] if dn[v] + w == dn[u])
        route.append(u)              # @pick
    return route                     # @done`,
    js: `function smallestRoute(adj, s, t) {
  const dn = dijkstra(adj.length, adj, t);   // @dist
  if (dn[s] === Infinity) return [];
  const route = [s];
  for (let u = s; u !== t;) {         // @walk
    let best = Infinity;
    for (const [v, w] of adj[u]) if (dn[v] + w === dn[u]) best = Math.min(best, v);
    route.push((u = best));           // @pick
  }
  return route;                       // @done
}`,
    c: `/* dn: distances to t from dijkstra(); returns the route length */
int smallestRoute(const int *start, const int *to, const long long *wt, const long long *dn, int s, int t, int *route) {
    /* dn was filled by dijkstra from t */        // @dist
    int len = 0, u = s;
    route[len++] = s;
    while (u != t) {                              // @walk
        int best = INT_MAX;
        for (int k = start[u]; k < start[u + 1]; k++)
            if (dn[to[k]] != LLONG_MAX && dn[to[k]] + wt[k] == dn[u] && to[k] < best) best = to[k];
        route[len++] = u = best;                  // @pick
    }
    return len;                                   // @done
}`,
  },
  run: ({ edges, start, target }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true })
    for (const e of E) if (Number(e.w) < 1) throw new Error(`Use lengths of 1 or more here (${e.from}-${e.to} is ${e.w}).`)
    const s = needNode(nodes, start, 'From')
    const tg = needNode(nodes, target, 'To')
    const adj = wadjacency(nodes, E, false)
    const dn = dijkstraMap(nodes, adj, [tg])
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: `distance to ${tg}` })
      const R = t.array('route', [], { label: 'route' })
      for (const n of nodes) G.note(n, show(dn[n]))
      G.role(tg, 'found')
      t.step('dist', `One Dijkstra from ${tg} gives every node's distance to ${tg} (roads are two-way). ${s} is ${show(dn[s])} away.`, { u: s, 'dn[u]': show(dn[s]) })
      if (dn[s] === INF) {
        t.step('done', `${s} can't reach ${tg}: there is no route.`, { u: s, 'dn[u]': '∞' })
        return
      }
      const route = [s]
      R.push(s)
      let u = s
      while (u !== tg) {
        const good = adj.get(u)!.filter(({ to, w }) => dn[to] + w === dn[u]).map((x) => x.to).sort(byName)
        G.clear().role(tg, 'found')
        for (const x of route) G.role(x, 'done')
        G.role(u, 'active')
        for (const v of good) G.edgeRole(u, v, 'active')
        good.slice(0, 2).forEach((v) => G.role(v, 'compare'))
        R.clear().role(route.length - 1, 'active')
        const bad = adj.get(u)!.filter(({ to, w }) => dn[to] + w !== dn[u])
        t.step('walk', `At ${u} (${dn[u]} left). Steps that keep "length + distance left" equal to ${dn[u]}: ${good.map((v) => `${v} (${adj.get(u)!.find((x) => x.to === v)!.w} + ${dn[v]})`).join(', ')}.${bad.length ? ` ${bad.map((x) => x.to).join(', ')} would leave a shortest route.` : ''}`, { u, 'dn[u]': dn[u] })
        u = good[0]
        route.push(u)
        R.push(u)
        G.clear().role(tg, 'found')
        for (const x of route) G.role(x, 'done')
        for (let i = 0; i + 1 < route.length; i++) G.edgeRole(route[i], route[i + 1], 'done')
        G.role(u, u === tg ? 'found' : 'active')
        R.clear().role(route.length - 1, 'new')
        t.step('pick', `Take the smallest: ${u}. The route so far is ${route.join(' → ')}.`, { u, 'dn[u]': dn[u] })
      }
      R.clear()
      t.step('done', `Route ${route.join(' → ')}, length ${dn[s]}. At the first place two shortest routes differ, this one took the smaller node, so it is the smallest in dictionary order.`, { u: tg, 'dn[u]': 0 })
    })
  },
}

/* ───────────────────────── Counting shortest routes ───────────────────────── */

export const spCountShortest: Algorithm = {
  id: 'sp-count-shortest',
  title: 'Counting the shortest routes',
  blurb: 'When a flight ties the best price, merge its count instead of ignoring it.',
  legend: { active: 'city being finished', compare: 'flight being tried', done: 'final', new: 'better price', found: 'a tie: counts add up' },
  inputs: [
    { name: 'edges', label: 'One-way flights', type: 'string', default: 'A-B:1 A-C:2 B-C:1 B-D:3 C-D:2 C-E:4 D-E:2', hint: 'Like A-B:3 (from A to B, price 3)' },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomEdges(rint(5, 6), rint(3, 5), { dag: true, weights: [1, 3] }), start: 'A' }),
  code: {
    pseudo: `
function countShortest(adj, s)
  dist[all] ← ∞; dist[s] ← 0; cnt[s] ← 1
  heap ← [(0, s)]                        // @init
  while heap is not empty
    (d, u) ← pop smallest
    if u is done: continue               // @skip
    mark u done                          // @pop
    for each (v, w) in adj[u]
      if d + w < dist[v]
        dist[v] ← d + w; cnt[v] ← cnt[u]; push   // @better
      else if d + w = dist[v]
        cnt[v] ← cnt[v] + cnt[u]         // @tie
      else: nothing                      // @worse
  return dist, cnt                       // @done`,
    cpp: `void countShortest(int n, const vector<vector<pair<int,int>>>& adj, int s, vector<long long>& dist, vector<long long>& cnt) {
    const long long MOD = 1e9 + 7;
    dist.assign(n, LLONG_MAX); cnt.assign(n, 0);
    vector<bool> done(n, false);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    dist[s] = 0; cnt[s] = 1; pq.push({0, s});     // @init
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (done[u]) continue;                    // @skip
        done[u] = true;                           // @pop
        for (auto [v, w] : adj[u]) {
            if (d + w < dist[v]) {
                dist[v] = d + w; cnt[v] = cnt[u]; pq.push({dist[v], v});   // @better
            } else if (d + w == dist[v]) {
                cnt[v] = (cnt[v] + cnt[u]) % MOD; // @tie
            }                                     // @worse
        }
    }
}                                                 // @done`,
    java: `void countShortest(int n, List<List<int[]>> adj, int s, long[] dist, long[] cnt) {
    final long MOD = 1_000_000_007L;
    Arrays.fill(dist, Long.MAX_VALUE);
    boolean[] done = new boolean[n];
    PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
    dist[s] = 0; cnt[s] = 1; pq.add(new long[] {0, s});   // @init
    while (!pq.isEmpty()) {
        long[] top = pq.poll();
        long d = top[0]; int u = (int) top[1];
        if (done[u]) continue;                    // @skip
        done[u] = true;                           // @pop
        for (int[] e : adj.get(u)) {
            int v = e[0];
            if (d + e[1] < dist[v]) {
                dist[v] = d + e[1]; cnt[v] = cnt[u]; pq.add(new long[] {dist[v], v});   // @better
            } else if (d + e[1] == dist[v]) {
                cnt[v] = (cnt[v] + cnt[u]) % MOD; // @tie
            }                                     // @worse
        }
    }
}                                                 // @done`,
    python: `def count_shortest(n, adj, s):
    dist, cnt, done = [INF] * n, [0] * n, [False] * n
    dist[s], cnt[s] = 0, 1
    pq = [(0, s)]                    # @init
    while pq:
        d, u = heapq.heappop(pq)
        if done[u]:
            continue                 # @skip
        done[u] = True               # @pop
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v], cnt[v] = d + w, cnt[u]
                heapq.heappush(pq, (dist[v], v))   # @better
            elif d + w == dist[v]:
                cnt[v] = (cnt[v] + cnt[u]) % MOD   # @tie
            # a dearer route adds nothing   # @worse
    return dist, cnt                 # @done`,
    js: `function countShortest(n, adj, s) {
  const MOD = 1000000007;
  const dist = new Array(n).fill(Infinity), cnt = new Array(n).fill(0), done = new Array(n).fill(false);
  const pq = new MinHeap();
  dist[s] = 0; cnt[s] = 1; pq.push([0, s]);   // @init
  while (pq.size) {
    const [d, u] = pq.pop();
    if (done[u]) continue;            // @skip
    done[u] = true;                   // @pop
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w; cnt[v] = cnt[u]; pq.push([dist[v], v]);   // @better
      } else if (d + w === dist[v]) {
        cnt[v] = (cnt[v] + cnt[u]) % MOD;   // @tie
      }                               // @worse
    }
  }
  return [dist, cnt];                 // @done
}`,
    c: `void countShortest(int n, const int *start, const int *to, const long long *wt, int s, long long *dist, long long *cnt) {
    const long long MOD = 1000000007LL;
    char *done = calloc(n, 1);
    for (int i = 0; i < n; i++) { dist[i] = LLONG_MAX; cnt[i] = 0; }
    dist[s] = 0; cnt[s] = 1; hpush(0, s);         // @init
    while (hsize() > 0) {
        long long d; int u;
        hpop(&d, &u);
        if (done[u]) continue;                    // @skip
        done[u] = 1;                              // @pop
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            if (d + wt[k] < dist[v]) {
                dist[v] = d + wt[k]; cnt[v] = cnt[u]; hpush(dist[v], v);   // @better
            } else if (d + wt[k] == dist[v]) {
                cnt[v] = (cnt[v] + cnt[u]) % MOD; // @tie
            }                                     // @worse
        }
    }
    free(done);
}                                                 // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true })
    for (const e of E) if (Number(e.w) < 1) throw new Error(`Use prices of 1 or more (${e.from}-${e.to} is ${e.w}).`)
    const s = needNode(nodes, start)
    const adj = wadjacency(nodes, E, true)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'price × number of cheapest routes', directed: true })
      const H = new HeapRow(t.array('heap', [], { label: 'heap (next to pop on the left)' }))
      const dist: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, INF]))
      const cnt: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      const done = new Set<string>()
      const badge = (n: string) => (dist[n] === INF ? '∞' : `${dist[n]} ×${cnt[n]}`)
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, 'done')
      }
      dist[s] = 0
      cnt[s] = 1
      for (const n of nodes) G.note(n, badge(n))
      H.push(0, s)
      t.step('init', `${s}: price 0, reached by exactly 1 route (the empty one). Each badge reads "price ×routes".`, { u: '–', 'cnt[u]': '–' })
      while (H.size) {
        const { k: d, v: u } = H.pop()
        paint()
        if (done.has(u)) {
          G.role(u, 'dim')
          t.step('skip', `${u}:${d} is an old entry; ${u} is already final. Skip it.`, { u, 'cnt[u]': cnt[u] })
          continue
        }
        done.add(u)
        paint()
        G.role(u, 'active')
        t.step('pop', `${u} is final: price ${d}, ${cnt[u]} cheapest route${cnt[u] === 1 ? '' : 's'}. Every flight that could tie its price came from a city finished earlier, so this count is complete.`, { u, 'cnt[u]': cnt[u] })
        for (const { to: v, w } of adj.get(u)!) {
          const cand = d + w
          paint()
          G.role(u, 'active').edgeRole(u, v, 'active')
          if (cand < dist[v]) {
            const old = show(dist[v])
            dist[v] = cand
            cnt[v] = cnt[u]
            G.note(v, badge(v)).role(v, 'new')
            H.push(cand, v)
            t.step('better', `${u}→${v}: ${d} + ${w} = ${cand} beats ${old}. The old routes don't count any more: ${v} now has ${u}'s ${cnt[u]}.`, { u, 'cnt[u]': cnt[u] })
          } else if (cand === dist[v]) {
            cnt[v] += cnt[u]
            G.note(v, badge(v)).role(v, 'found')
            t.step('tie', `${u}→${v}: ${d} + ${w} = ${cand}, exactly ${v}'s best. A tie: add ${u}'s ${cnt[u]}, so ${v} has ${cnt[v]} routes.`, { u, 'cnt[u]': cnt[u] })
          } else {
            G.role(v, 'compare')
            t.step('worse', `${u}→${v}: ${d} + ${w} = ${cand}, dearer than ${dist[v]}. These routes are not cheapest; add nothing.`, { u, 'cnt[u]': cnt[u] })
          }
        }
      }
      paint()
      t.step('done', `Done: ${nodes.map((n) => `${n} ${badge(n)}`).join(', ')}. The same merge gives the fewest and most flights on a cheapest route: take the min or max instead of the sum.`, { u: '–', 'cnt[u]': '–' })
    })
  },
}

/* ───────────────────────── Many sources at once ───────────────────────── */

export const spMultiSource: Algorithm = {
  id: 'sp-multi-source',
  title: 'Dijkstra from many sources at once',
  blurb: 'Put every hospital in the heap at distance 0. One run gives every town its nearest hospital.',
  legend: { active: 'town popped', compare: 'road being relaxed', done: 'final', found: 'a hospital' },
  inputs: [
    { name: 'edges', label: 'Roads', type: 'string', default: 'A-B:3 B-C:4 C-D:2 D-E:7 E-F:1 A-F:10', hint: W_HINT },
    { name: 'sources', label: 'Hospitals', type: 'string', default: 'A D', hint: 'Towns with a hospital, separated by spaces' },
  ],
  random: () => ({ edges: randomEdges(6, rint(2, 3), { weights: [1, 9] }), sources: ['A D', 'B F', 'C'][rint(0, 2)] }),
  code: {
    pseudo: `
function nearest(n, adj, sources)
  dist[all] ← ∞
  for each h in sources
    dist[h] ← 0; push (0, h)             // @init
  while heap is not empty
    (d, u) ← pop smallest                // @pop
    if d > dist[u]: continue             // @stale
    for each (v, w) in adj[u]
      if d + w < dist[v]
        dist[v] ← d + w; push (dist[v], v)   // @relax
      else: keep dist[v]                 // @keep
  return dist                            // @done`,
    cpp: `vector<long long> nearest(int n, const vector<vector<pair<int,int>>>& adj, const vector<int>& sources) {
    vector<long long> dist(n, LLONG_MAX);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    for (int h : sources) { dist[h] = 0; pq.push({0, h}); }   // @init
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();         // @pop
        if (d > dist[u]) continue;                // @stale
        for (auto [v, w] : adj[u]) {
            if (d + w < dist[v]) {
                dist[v] = d + w; pq.push({dist[v], v});   // @relax
            }                                     // @keep
        }
    }
    return dist;                                  // @done
}`,
    java: `long[] nearest(int n, List<List<int[]>> adj, int[] sources) {
    long[] dist = new long[n];
    Arrays.fill(dist, Long.MAX_VALUE);
    PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
    for (int h : sources) { dist[h] = 0; pq.add(new long[] {0, h}); }   // @init
    while (!pq.isEmpty()) {
        long[] top = pq.poll();
        long d = top[0]; int u = (int) top[1];    // @pop
        if (d > dist[u]) continue;                // @stale
        for (int[] e : adj.get(u)) {
            if (d + e[1] < dist[e[0]]) {
                dist[e[0]] = d + e[1]; pq.add(new long[] {dist[e[0]], e[0]});   // @relax
            }                                     // @keep
        }
    }
    return dist;                                  // @done
}`,
    python: `def nearest(n, adj, sources):
    dist = [INF] * n
    pq = []
    for h in sources:
        dist[h] = 0
        pq.append((0, h))            # @init
    heapq.heapify(pq)
    while pq:
        d, u = heapq.heappop(pq)     # @pop
        if d > dist[u]:
            continue                 # @stale
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))   # @relax
            # otherwise keep dist[v] # @keep
    return dist                      # @done`,
    js: `function nearest(n, adj, sources) {
  const dist = new Array(n).fill(Infinity);
  const pq = new MinHeap();
  for (const h of sources) { dist[h] = 0; pq.push([0, h]); }   // @init
  while (pq.size) {
    const [d, u] = pq.pop();          // @pop
    if (d > dist[u]) continue;        // @stale
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w; pq.push([dist[v], v]);   // @relax
      }                               // @keep
    }
  }
  return dist;                        // @done
}`,
    c: `void nearest(int n, const int *start, const int *to, const long long *wt, int k, const int *sources, long long *dist) {
    for (int i = 0; i < n; i++) dist[i] = LLONG_MAX;
    for (int i = 0; i < k; i++) { dist[sources[i]] = 0; hpush(0, sources[i]); }   // @init
    while (hsize() > 0) {
        long long d; int u;
        hpop(&d, &u);                             // @pop
        if (d > dist[u]) continue;                // @stale
        for (int e = start[u]; e < start[u + 1]; e++) {
            if (d + wt[e] < dist[to[e]]) {
                dist[to[e]] = d + wt[e]; hpush(dist[to[e]], to[e]);   // @relax
            }                                     // @keep
        }
    }
}                                                 // @done`,
  },
  run: ({ edges, sources }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true })
    for (const e of E) if (Number(e.w) < 0) throw new Error(`Use lengths of 0 or more (${e.from}-${e.to} is ${e.w}).`)
    const srcs = [...new Set(String(sources).trim().toUpperCase().split(/[\s,]+/).filter(Boolean))]
    if (!srcs.length) throw new Error('Name at least one hospital town.')
    for (const h of srcs) needNode(nodes, h, 'Each hospital')
    const adj = wadjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'distance to the nearest hospital (which one)' })
      const H = new HeapRow(t.array('heap', [], { label: 'heap (next to pop on the left)' }))
      const dist: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, INF]))
      const from: Record<string, string> = {}
      const done = new Set<string>()
      const badge = (n: string) => (dist[n] === INF ? '∞' : `${dist[n]} (${from[n]})`)
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, srcs.includes(x) ? 'found' : 'done')
      }
      for (const h of srcs) {
        dist[h] = 0
        from[h] = h
        H.push(0, h)
      }
      for (const n of nodes) G.note(n, badge(n))
      paint()
      for (const h of srcs) G.role(h, 'found')
      t.step('init', `Every hospital (${srcs.join(', ')}) starts in the heap at 0, as if one imaginary town joined them all with roads of length 0.`, { u: '–', d: '–' })
      while (H.size) {
        const { k: d, v: u } = H.pop()
        paint()
        if (d > dist[u]) {
          G.role(u, 'dim')
          t.step('stale', `${u}:${d} is stale; ${u} is final at ${dist[u]}. Skip it.`, { u, d })
          continue
        }
        done.add(u)
        paint()
        G.role(u, 'active')
        t.step('pop', `${u} is final: ${d} from hospital ${from[u]}.`, { u, d })
        for (const { to: v, w } of adj.get(u)!) {
          if (done.has(v)) continue
          const cand = d + w
          paint()
          G.role(u, 'active').edgeRole(u, v, 'active').role(v, 'compare')
          if (cand < dist[v]) {
            const old = show(dist[v])
            dist[v] = cand
            from[v] = from[u]
            G.note(v, badge(v))
            H.push(cand, v)
            t.step('relax', `${u}–${v}: ${d} + ${w} = ${cand}, better than ${old}. ${v}'s nearest hospital so far is ${from[u]}.`, { u, d })
          } else {
            t.step('keep', `${u}–${v}: ${d} + ${w} = ${cand}, not better than ${dist[v]} (from ${from[v]}). Keep it.`, { u, d })
          }
        }
      }
      paint()
      t.step('done', `Every town knows its nearest hospital: ${nodes.map((n) => `${n} ${badge(n)}`).join(', ')}. One run, the cost of a single Dijkstra.`, { u: '–', d: '–' })
    })
  },
}

export const algorithms1: Algorithm[] = [spSubdivide, spPortals, spDijkstra, spDijkstraPath, spCountShortest, spMultiSource]
