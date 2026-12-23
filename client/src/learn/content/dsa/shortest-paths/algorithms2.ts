import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { byName, needNode, parseEdges, parseGrid, randomEdges, randomGrid, wadjacency } from '../graph-basics/kit'
import { HeapRow, INF, show } from './kit'

/*
 * Shortest paths — part 2: 0-1 BFS (on a graph and on a grid), and what to do
 * with negative weights: why Dijkstra fails, Bellman-Ford, negative cycles,
 * and the "at most k flights" version.
 */

const ARROW_HINT = 'Arrows like A-B:3 (from A to B, weight 3)'
const DIRS: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]

/* ───────────────────────── 0-1 BFS ───────────────────────── */

export const sp01Bfs: Algorithm = {
  id: 'sp-01-bfs',
  title: '0-1 BFS with a deque',
  blurb: 'Free road: same distance, so the node goes to the front. Paid road: one more, so it goes to the back. The deque stays in order without a heap.',
  legend: { active: 'node taken from the front', new: 'pushed to the front (free)', compare: 'pushed to the back (paid)', done: 'final' },
  inputs: [
    { name: 'edges', label: 'One-way roads (cost 0 or 1)', type: 'string', default: 'A-B:1 A-C:0 C-D:1 B-D:0 C-B:0 D-E:1 B-E:1 E-F:0', hint: 'Like A-B:0 B-C:1' },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomEdges(rint(5, 6), rint(2, 3), { directed: true, weights: [0, 1] }), start: 'A' }),
  code: {
    pseudo: `
function zeroOneBfs(n, adj, s)
  dist[all] ← ∞; dist[s] ← 0
  deque ← [s]                            // @init
  while deque is not empty
    u ← pop front                        // @pop
    for each (v, w) in adj[u]
      if dist[u] + w < dist[v]
        dist[v] ← dist[u] + w
        if w = 0: push v to the front    // @front
        else: push v to the back         // @back
      else: keep dist[v]                 // @keep
  return dist                            // @done`,
    cpp: `vector<int> zeroOneBfs(int n, const vector<vector<pair<int,int>>>& adj, int s) {
    vector<int> dist(n, INT_MAX);
    deque<int> dq;
    dist[s] = 0; dq.push_back(s);                 // @init
    while (!dq.empty()) {
        int u = dq.front(); dq.pop_front();       // @pop
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                if (w == 0) dq.push_front(v);     // @front
                else dq.push_back(v);             // @back
            }                                     // @keep
        }
    }
    return dist;                                  // @done
}`,
    java: `int[] zeroOneBfs(int n, List<List<int[]>> adj, int s) {
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    ArrayDeque<Integer> dq = new ArrayDeque<>();
    dist[s] = 0; dq.add(s);                       // @init
    while (!dq.isEmpty()) {
        int u = dq.pollFirst();                   // @pop
        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                if (w == 0) dq.addFirst(v);       // @front
                else dq.addLast(v);               // @back
            }                                     // @keep
        }
    }
    return dist;                                  // @done
}`,
    python: `def zero_one_bfs(n, adj, s):
    dist = [INF] * n
    dist[s] = 0
    dq = deque([s])                  # @init
    while dq:
        u = dq.popleft()             # @pop
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                if w == 0:
                    dq.appendleft(v) # @front
                else:
                    dq.append(v)     # @back
            # otherwise keep dist[v] # @keep
    return dist                      # @done`,
    js: `function zeroOneBfs(n, adj, s) {
  const dist = new Array(n).fill(Infinity);
  const dq = new Deque();
  dist[s] = 0; dq.pushBack(s);        // @init
  while (dq.size) {
    const u = dq.popFront();          // @pop
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        if (w === 0) dq.pushFront(v); // @front
        else dq.pushBack(v);          // @back
      }                               // @keep
    }
  }
  return dist;                        // @done
}`,
    c: `/* dq is a ring buffer of size cap (2m + 2 is enough) */
void zeroOneBfs(int n, const int *start, const int *to, const int *wt, int s, int *dist, int *dq, int cap) {
    int head = 0, size = 0;
    for (int i = 0; i < n; i++) dist[i] = INT_MAX;
    dist[s] = 0; dq[0] = s; size = 1;             // @init
    while (size > 0) {
        int u = dq[head]; head = (head + 1) % cap; size--;   // @pop
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            if (dist[u] + wt[k] < dist[v]) {
                dist[v] = dist[u] + wt[k];
                if (wt[k] == 0) { head = (head - 1 + cap) % cap; dq[head] = v; size++; }   // @front
                else { dq[(head + size) % cap] = v; size++; }   // @back
            }                                     // @keep
        }
    }
}                                                 // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true })
    for (const e of E) if (e.w !== 0 && e.w !== 1) throw new Error(`Every road costs 0 or 1 here (${e.from}-${e.to} costs ${e.w}).`)
    const s = needNode(nodes, start)
    const adj = wadjacency(nodes, E, true)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: `coins needed from ${s}`, directed: true })
      const D = t.array('dq', [], { label: 'deque (front on the left)' })
      const dq: string[] = []
      const dist: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, INF]))
      const done = new Set<string>()
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, 'done')
        D.clear()
      }
      for (const n of nodes) G.note(n, '∞')
      dist[s] = 0
      G.note(s, '0')
      dq.push(s)
      D.push(s)
      t.step('init', `${s} costs 0. The deque will always hold nodes of distance d at the front and d + 1 at the back, never anything else.`, { u: '–', 'dist[u]': '–' })
      while (dq.length) {
        const u = dq.shift()!
        D.remove(0)
        if (done.has(u)) continue // a second copy: its roads were already tried at this distance
        done.add(u)
        paint()
        G.role(u, 'active')
        t.step('pop', `Take ${u} from the front: ${dist[u]} coin${dist[u] === 1 ? '' : 's'}. It is the cheapest node left, just as a heap would have said.`, { u, 'dist[u]': dist[u] })
        for (const { to: v, w } of adj.get(u)!) {
          const cand = dist[u] + w
          paint()
          G.role(u, 'active').edgeRole(u, v, 'active')
          if (cand < dist[v]) {
            const old = show(dist[v])
            dist[v] = cand
            G.note(v, String(cand))
            if (w === 0) {
              dq.unshift(v)
              D.insert(0, v)
              G.role(v, 'new')
              D.role(0, 'new')
              t.step('front', `${u}→${v} is free: ${v} costs ${cand} (was ${old}), the same as ${u}, so it goes to the front.`, { u, 'dist[u]': dist[u] })
            } else {
              dq.push(v)
              D.push(v)
              G.role(v, 'compare')
              D.role(dq.length - 1, 'compare')
              t.step('back', `${u}→${v} costs 1: ${v} costs ${cand} (was ${old}), one more than ${u}, so it goes to the back.`, { u, 'dist[u]': dist[u] })
            }
          } else {
            G.role(v, 'compare')
            t.step('keep', `${u}→${v} would give ${cand}, not better than ${show(dist[v])}. Keep it.`, { u, 'dist[u]': dist[u] })
          }
        }
      }
      paint()
      t.step('done', `Coins needed: ${nodes.map((n) => `${n} ${show(dist[n])}`).join(', ')}. Every node and road was handled a constant number of times: O(V + E), no log factor.`, { u: '–', 'dist[u]': '–' })
    })
  },
}

/* ───────────────────────── Break the fewest walls ───────────────────────── */

export const sp01Grid: Algorithm = {
  id: 'sp-01-grid',
  title: 'Break the fewest walls',
  blurb: 'Stepping into an open cell is free; stepping into a wall breaks it and costs 1. 0-1 BFS on the grid.',
  legend: { active: 'cell taken from the front', new: 'free step: to the front', compare: 'wall broken: to the back', done: 'final', found: 'the target' },
  inputs: [{ name: 'grid', label: 'Maze', type: 'string', default: 'S.#.. ##.#. ..##T .#...', hint: 'Rows separated by spaces: . open, # wall, S start, T target' }],
  random: () => {
    const R = rint(3, 4)
    const C = rint(5, 6)
    const rows = randomGrid(R, C, () => (Math.random() < 0.4 ? '#' : '.')).split(' ').map((r) => r.split(''))
    rows[0][0] = 'S'
    rows[R - 1][C - 1] = 'T'
    return { grid: rows.map((r) => r.join('')).join(' ') }
  },
  code: {
    pseudo: `
function fewestWalls(grid, S, T)
  cost[all] ← ∞; cost[S] ← 0; deque ← [S]   // @init
  while deque is not empty
    c ← pop front                        // @pop
    for each neighbour v of c
      w ← 1 if v is a wall else 0
      if cost[c] + w < cost[v]
        cost[v] ← cost[c] + w
        if w = 0: push v to the front    // @front
        else: push v to the back         // @back
  return cost[T]                         // @done`,
    cpp: `int fewestWalls(const vector<string>& g, int S, int T) {
    int R = g.size(), C = g[0].size();
    vector<int> cost(R * C, INT_MAX);
    deque<int> dq;
    cost[S] = 0; dq.push_back(S);                 // @init
    int dy[] = {-1, 0, 1, 0}, dx[] = {0, 1, 0, -1};
    while (!dq.empty()) {
        int c = dq.front(); dq.pop_front();       // @pop
        for (int k = 0; k < 4; k++) {
            int y = c / C + dy[k], x = c % C + dx[k];
            if (y < 0 || y >= R || x < 0 || x >= C) continue;
            int v = y * C + x, w = g[y][x] == '#';
            if (cost[c] + w < cost[v]) {
                cost[v] = cost[c] + w;
                if (w == 0) dq.push_front(v);     // @front
                else dq.push_back(v);             // @back
            }
        }
    }
    return cost[T];                               // @done
}`,
    java: `int fewestWalls(char[][] g, int S, int T) {
    int R = g.length, C = g[0].length;
    int[] cost = new int[R * C];
    Arrays.fill(cost, Integer.MAX_VALUE);
    ArrayDeque<Integer> dq = new ArrayDeque<>();
    cost[S] = 0; dq.add(S);                       // @init
    int[] dy = {-1, 0, 1, 0}, dx = {0, 1, 0, -1};
    while (!dq.isEmpty()) {
        int c = dq.pollFirst();                   // @pop
        for (int k = 0; k < 4; k++) {
            int y = c / C + dy[k], x = c % C + dx[k];
            if (y < 0 || y >= R || x < 0 || x >= C) continue;
            int v = y * C + x, w = g[y][x] == '#' ? 1 : 0;
            if (cost[c] + w < cost[v]) {
                cost[v] = cost[c] + w;
                if (w == 0) dq.addFirst(v);       // @front
                else dq.addLast(v);               // @back
            }
        }
    }
    return cost[T];                               // @done
}`,
    python: `def fewest_walls(g, S, T):
    R, C = len(g), len(g[0])
    cost = {S: 0}
    dq = deque([S])                  # @init
    while dq:
        y, x = dq.popleft()          # @pop
        for ny, nx in ((y - 1, x), (y, x + 1), (y + 1, x), (y, x - 1)):
            if not (0 <= ny < R and 0 <= nx < C):
                continue
            w = 1 if g[ny][nx] == '#' else 0
            if cost[(y, x)] + w < cost.get((ny, nx), INF):
                cost[(ny, nx)] = cost[(y, x)] + w
                if w == 0:
                    dq.appendleft((ny, nx))   # @front
                else:
                    dq.append((ny, nx))       # @back
    return cost[T]                   # @done`,
    js: `function fewestWalls(g, S, T) {
  const R = g.length, C = g[0].length;
  const cost = new Array(R * C).fill(Infinity);
  const dq = new Deque();
  cost[S] = 0; dq.pushBack(S);        // @init
  const dy = [-1, 0, 1, 0], dx = [0, 1, 0, -1];
  while (dq.size) {
    const c = dq.popFront();          // @pop
    for (let k = 0; k < 4; k++) {
      const y = Math.floor(c / C) + dy[k], x = (c % C) + dx[k];
      if (y < 0 || y >= R || x < 0 || x >= C) continue;
      const v = y * C + x, w = g[y][x] === '#' ? 1 : 0;
      if (cost[c] + w < cost[v]) {
        cost[v] = cost[c] + w;
        if (w === 0) dq.pushFront(v); // @front
        else dq.pushBack(v);          // @back
      }
    }
  }
  return cost[T];                     // @done
}`,
    c: `int fewestWalls(int R, int C, char g[][16], int S, int T, int *cost, int *dq, int cap) {
    int head = 0, size = 1;
    for (int i = 0; i < R * C; i++) cost[i] = INT_MAX;
    cost[S] = 0; dq[0] = S;                       // @init
    int dy[] = {-1, 0, 1, 0}, dx[] = {0, 1, 0, -1};
    while (size > 0) {
        int c = dq[head]; head = (head + 1) % cap; size--;   // @pop
        for (int k = 0; k < 4; k++) {
            int y = c / C + dy[k], x = c % C + dx[k];
            if (y < 0 || y >= R || x < 0 || x >= C) continue;
            int v = y * C + x, w = g[y][x] == '#';
            if (cost[c] + w < cost[v]) {
                cost[v] = cost[c] + w;
                if (w == 0) { head = (head - 1 + cap) % cap; dq[head] = v; size++; }   // @front
                else { dq[(head + size) % cap] = v; size++; }   // @back
            }
        }
    }
    return cost[T];                               // @done
}`,
  },
  run: ({ grid }) => {
    const g = parseGrid(String(grid), { chars: '.#ST', maxR: 6, maxC: 8 })
    const R = g.length
    const C = g[0].length
    const find = (ch: string) => {
      const hits: [number, number][] = []
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === ch) hits.push([r, c])
      return hits
    }
    if (find('S').length !== 1 || find('T').length !== 1) throw new Error('Put exactly one S and one T in the maze.')
    const [S] = find('S')
    const [Tt] = find('T')
    return trace((t) => {
      const T = t.grid('g', g.map((row) => row.map((x) => x)), { label: 'walls broken to get here' })
      const D = t.array('dq', [], { label: 'deque (front on the left)' })
      const dq: [number, number][] = []
      const cost: number[][] = g.map((row) => row.map(() => INF))
      const done: [number, number][] = []
      const lab = (r: number, c: number) => `${g[r][c] === '.' ? '' : g[r][c]}${cost[r][c]}`
      const paint = () => {
        T.clear()
        for (const [r, c] of done) T.role(r, c, 'done')
        T.role(Tt[0], Tt[1], 'found')
        D.clear()
      }
      cost[S[0]][S[1]] = 0
      T.set(S[0], S[1], 'S0')
      dq.push(S)
      D.push(`${S[0]},${S[1]}`)
      paint()
      T.role(S[0], S[1], 'active')
      t.step('init', 'S costs 0. Entering an open cell is free; entering a wall breaks it for 1.', { cell: `${S[0]},${S[1]}`, walls: 0 })
      while (dq.length) {
        const [y, x] = dq.shift()!
        D.remove(0)
        done.push([y, x])
        if (y === Tt[0] && x === Tt[1]) {
          paint()
          t.step('done', `T comes out of the deque with ${cost[y][x]} wall${cost[y][x] === 1 ? '' : 's'} broken. The deque hands out cells cheapest first, so that is the fewest.`, { cell: `${y},${x}`, walls: cost[y][x] })
          return
        }
        paint()
        T.role(y, x, 'active')
        t.step('pop', `Take (${y}, ${x}) from the front: ${cost[y][x]} wall${cost[y][x] === 1 ? '' : 's'} so far.`, { cell: `${y},${x}`, walls: cost[y][x] })
        for (const [dy, dx] of DIRS) {
          const ny = y + dy
          const nx = x + dx
          if (ny < 0 || ny >= R || nx < 0 || nx >= C) continue
          const w = g[ny][nx] === '#' ? 1 : 0
          if (cost[y][x] + w >= cost[ny][nx]) continue
          cost[ny][nx] = cost[y][x] + w
          T.set(ny, nx, lab(ny, nx))
          paint()
          T.role(y, x, 'active')
          if (w === 0) {
            dq.unshift([ny, nx])
            D.insert(0, `${ny},${nx}`)
            T.role(ny, nx, 'new')
            D.role(0, 'new')
            t.step('front', `(${ny}, ${nx}) is open: still ${cost[ny][nx]}, so it goes to the front.`, { cell: `${y},${x}`, walls: cost[y][x] })
          } else {
            dq.push([ny, nx])
            D.push(`${ny},${nx}`)
            T.role(ny, nx, 'compare')
            D.role(dq.length - 1, 'compare')
            t.step('back', `(${ny}, ${nx}) is a wall: breaking it makes ${cost[ny][nx]}, so it goes to the back.`, { cell: `${y},${x}`, walls: cost[y][x] })
          }
        }
      }
    })
  },
}

/* ───────────────────────── Dijkstra with a negative arrow ───────────────────────── */

export const spDijkstraNeg: Algorithm = {
  id: 'sp-dijkstra-neg',
  title: 'Why Dijkstra breaks on negative arrows',
  blurb: 'Dijkstra finishes the closest node for good. A negative arrow found later can undercut it, and the finished distance is wrong.',
  legend: { active: 'node finished', compare: 'arrow being tried', done: 'finished (Dijkstra believes it)', removed: 'too late: already finished' },
  inputs: [
    { name: 'edges', label: 'Weighted arrows', type: 'string', default: 'A-B:2 A-C:5 C-B:-4 B-D:3', hint: ARROW_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: ['A-B:2 A-C:5 C-B:-4 B-D:3', 'A-B:1 A-C:4 C-B:-3 B-D:2 C-D:6', 'A-B:3 B-D:2 A-C:6 C-D:-5'][rint(0, 2)], start: 'A' }),
  code: {
    pseudo: `
function dijkstra(n, adj, s)
  dist[all] ← ∞; dist[s] ← 0; heap ← [(0, s)]   // @init
  while heap is not empty
    (d, u) ← pop smallest
    if done[u]: continue
    done[u] ← true                       // @pop
    for each (v, w) in adj[u]
      if done[v]: continue               // @late
      if d + w < dist[v]
        dist[v] ← d + w; push (dist[v], v)   // @relax
  return dist                            // @done`,
    cpp: `vector<long long> dijkstra(int n, const vector<vector<pair<int,int>>>& adj, int s) {
    vector<long long> dist(n, LLONG_MAX);
    vector<bool> done(n, false);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    dist[s] = 0; pq.push({0, s});                 // @init
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (done[u]) continue;
        done[u] = true;                           // @pop
        for (auto [v, w] : adj[u]) {
            if (done[v]) continue;                // @late
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }   // @relax
        }
    }
    return dist;                                  // @done
}`,
    java: `long[] dijkstra(int n, List<List<int[]>> adj, int s) {
    long[] dist = new long[n];
    Arrays.fill(dist, Long.MAX_VALUE);
    boolean[] done = new boolean[n];
    PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
    dist[s] = 0; pq.add(new long[] {0, s});       // @init
    while (!pq.isEmpty()) {
        long[] top = pq.poll();
        int u = (int) top[1];
        if (done[u]) continue;
        done[u] = true;                           // @pop
        for (int[] e : adj.get(u)) {
            if (done[e[0]]) continue;             // @late
            if (top[0] + e[1] < dist[e[0]]) { dist[e[0]] = top[0] + e[1]; pq.add(new long[] {dist[e[0]], e[0]}); }   // @relax
        }
    }
    return dist;                                  // @done
}`,
    python: `def dijkstra(n, adj, s):
    dist, done = [INF] * n, [False] * n
    dist[s] = 0
    pq = [(0, s)]                    # @init
    while pq:
        d, u = heapq.heappop(pq)
        if done[u]:
            continue
        done[u] = True               # @pop
        for v, w in adj[u]:
            if done[v]:
                continue             # @late
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))   # @relax
    return dist                      # @done`,
    js: `function dijkstra(n, adj, s) {
  const dist = new Array(n).fill(Infinity), done = new Array(n).fill(false);
  const pq = new MinHeap();
  dist[s] = 0; pq.push([0, s]);       // @init
  while (pq.size) {
    const [d, u] = pq.pop();
    if (done[u]) continue;
    done[u] = true;                   // @pop
    for (const [v, w] of adj[u]) {
      if (done[v]) continue;          // @late
      if (d + w < dist[v]) { dist[v] = d + w; pq.push([dist[v], v]); }   // @relax
    }
  }
  return dist;                        // @done
}`,
    c: `void dijkstra(int n, const int *start, const int *to, const long long *wt, int s, long long *dist, char *done) {
    for (int i = 0; i < n; i++) { dist[i] = LLONG_MAX; done[i] = 0; }
    dist[s] = 0; hpush(0, s);                     // @init
    while (hsize() > 0) {
        long long d; int u;
        hpop(&d, &u);
        if (done[u]) continue;
        done[u] = 1;                              // @pop
        for (int k = start[u]; k < start[u + 1]; k++) {
            if (done[to[k]]) continue;            // @late
            if (d + wt[k] < dist[to[k]]) { dist[to[k]] = d + wt[k]; hpush(dist[to[k]], to[k]); }   // @relax
        }
    }
}                                                 // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 8, maxEdges: 14 })
    const s = needNode(nodes, start)
    const adj = wadjacency(nodes, E, true)
    // the true answer, by Bellman-Ford (the demo inputs have no negative cycle)
    const truth: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, INF]))
    truth[s] = 0
    for (let r = 1; r < nodes.length; r++) for (const e of E) if (truth[e.from] < INF && truth[e.from] + Number(e.w) < truth[e.to]) truth[e.to] = truth[e.from] + Number(e.w)
    for (const e of E) if (truth[e.from] < INF && truth[e.from] + Number(e.w) < truth[e.to]) throw new Error('This graph has a negative cycle; use one without, to compare with the true distances.')
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: `Dijkstra's distance from ${s}`, directed: true })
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
      t.step('init', `Run Dijkstra as usual from ${s}. Watch the negative arrow${E.filter((e) => Number(e.w) < 0).length > 1 ? 's' : ''}: ${E.filter((e) => Number(e.w) < 0).map((e) => `${e.from}→${e.to} (${e.w})`).join(', ') || 'none here'}.`, { u: '–', d: '–' })
      while (H.size) {
        const { k: d, v: u } = H.pop()
        if (done.has(u)) continue
        done.add(u)
        paint()
        G.role(u, 'active')
        t.step('pop', `${u} is the closest unfinished node at ${d}, so Dijkstra finishes it for good.`, { u, d })
        for (const { to: v, w } of adj.get(u)!) {
          paint()
          G.role(u, 'active').edgeRole(u, v, 'active')
          if (done.has(v)) {
            G.role(v, 'removed').edgeRole(u, v, 'removed')
            t.step('late', `${u}→${v} costs ${w}: ${d} + (${w}) = ${d + w}, which is better than ${v}'s ${dist[v]}. But ${v} is already finished, so Dijkstra never looks again.${dist[v] > d + w ? ` ${v} keeps a wrong answer, and so does everything that was built on it.` : ''}`, { u, d })
            continue
          }
          if (d + w < dist[v]) {
            dist[v] = d + w
            G.note(v, String(dist[v])).role(v, 'compare')
            H.push(dist[v], v)
            t.step('relax', `${u}→${v} costs ${w}: ${v} gets ${dist[v]}.`, { u, d })
          }
        }
      }
      paint()
      const wrong = nodes.filter((n) => dist[n] !== truth[n])
      for (const n of wrong) G.role(n, 'removed')
      t.step('done', `Dijkstra says ${nodes.map((n) => `${n} ${show(dist[n])}`).join(', ')}. The truth is ${nodes.map((n) => `${n} ${show(truth[n])}`).join(', ')}.${wrong.length ? ` Wrong: ${wrong.join(', ')}.` : ' This time it got lucky.'} With negative arrows, use Bellman-Ford.`, { u: '–', d: '–' })
    })
  },
}

/* ───────────────────────── Bellman-Ford ───────────────────────── */

export const spBellmanFord: Algorithm = {
  id: 'sp-bellman-ford',
  title: 'Bellman-Ford',
  blurb: 'Relax every arrow, round after round. After round k, every shortest path with at most k arrows is right. n − 1 rounds are enough.',
  legend: { active: 'arrow being relaxed', new: 'improved', compare: 'arrow tried, no change', removed: 'lowered by a negative cycle' },
  inputs: [
    { name: 'edges', label: 'Weighted arrows (in this order)', type: 'string', default: 'A-C:2 C-D:1 B-A:-3 S-A:4 S-B:5 B-D:6', hint: ARROW_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'S' },
  ],
  random: () => {
    const text = randomEdges(rint(4, 5), rint(1, 3), { dag: true, weights: [-3, 7] })
    return { edges: text, start: 'A' }
  },
  code: {
    pseudo: `
function bellmanFord(n, arrows, s)
  dist[all] ← ∞; dist[s] ← 0             // @init
  repeat n − 1 times                     // @round
    for each arrow (u, v, w)
      if dist[u] ≠ ∞ and dist[u] + w < dist[v]
        dist[v] ← dist[u] + w            // @relax
      else: no change                    // @keep
    if nothing changed: stop early       // @quiet
  for each arrow that still improves     // @check
    mark v and all it reaches as −∞      // @neg
  return dist                            // @done`,
    cpp: `vector<long long> bellmanFord(int n, const vector<array<int,3>>& arrows, int s) {
    const long long INF = LLONG_MAX;
    vector<long long> dist(n, INF);
    dist[s] = 0;                                  // @init
    for (int round = 1; round < n; round++) {     // @round
        bool changed = false;
        for (auto [u, v, w] : arrows) {
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w; changed = true;   // @relax
            }                                     // @keep
        }
        if (!changed) break;                      // @quiet
    }
    for (auto [u, v, w] : arrows)                 // @check
        if (dist[u] != INF && dist[u] + w < dist[v])
            markReachable(v);   /* -INF */        // @neg
    return dist;                                  // @done
}`,
    java: `long[] bellmanFord(int n, int[][] arrows, int s) {
    final long INF = Long.MAX_VALUE;
    long[] dist = new long[n];
    Arrays.fill(dist, INF);
    dist[s] = 0;                                  // @init
    for (int round = 1; round < n; round++) {     // @round
        boolean changed = false;
        for (int[] a : arrows) {
            if (dist[a[0]] != INF && dist[a[0]] + a[2] < dist[a[1]]) {
                dist[a[1]] = dist[a[0]] + a[2]; changed = true;   // @relax
            }                                     // @keep
        }
        if (!changed) break;                      // @quiet
    }
    for (int[] a : arrows)                        // @check
        if (dist[a[0]] != INF && dist[a[0]] + a[2] < dist[a[1]])
            markReachable(a[1]);   // -INF        // @neg
    return dist;                                  // @done
}`,
    python: `def bellman_ford(n, arrows, s):
    dist = [INF] * n
    dist[s] = 0                      # @init
    for _ in range(n - 1):           # @round
        changed = False
        for u, v, w in arrows:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = True       # @relax
            # otherwise no change    # @keep
        if not changed:
            break                    # @quiet
    for u, v, w in arrows:           # @check
        if dist[u] != INF and dist[u] + w < dist[v]:
            mark_reachable(v)        # -INF   # @neg
    return dist                      # @done`,
    js: `function bellmanFord(n, arrows, s) {
  const dist = new Array(n).fill(Infinity);
  dist[s] = 0;                        // @init
  for (let round = 1; round < n; round++) {   // @round
    let changed = false;
    for (const [u, v, w] of arrows) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w; changed = true;   // @relax
      }                               // @keep
    }
    if (!changed) break;              // @quiet
  }
  for (const [u, v, w] of arrows)     // @check
    if (dist[u] !== Infinity && dist[u] + w < dist[v])
      markReachable(v); // -INF       // @neg
  return dist;                        // @done
}`,
    c: `void bellmanFord(int n, int m, int arrows[][3], int s, long long *dist) {
    for (int i = 0; i < n; i++) dist[i] = LLONG_MAX;
    dist[s] = 0;                                  // @init
    for (int round = 1; round < n; round++) {     // @round
        int changed = 0;
        for (int i = 0; i < m; i++) {
            int u = arrows[i][0], v = arrows[i][1], w = arrows[i][2];
            if (dist[u] != LLONG_MAX && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w; changed = 1;   // @relax
            }                                     // @keep
        }
        if (!changed) break;                      // @quiet
    }
    for (int i = 0; i < m; i++)                   // @check
        if (dist[arrows[i][0]] != LLONG_MAX && dist[arrows[i][0]] + arrows[i][2] < dist[arrows[i][1]])
            markReachable(arrows[i][1]);   /* -INF */   // @neg
}                                                 // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 7, maxEdges: 10 })
    const s = needNode(nodes, start)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: `distance from ${s}`, directed: true })
      const dist: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, INF]))
      dist[s] = 0
      for (const n of nodes) G.note(n, show(dist[n]))
      const n = nodes.length
      t.step('init', `${s} starts at 0, the rest at ∞. ${n} nodes, so at most ${n - 1} rounds: a shortest path without a loop has at most ${n - 1} arrows.`, { round: 0, changes: 0 })
      let round = 0
      for (round = 1; round < n; round++) {
        G.clear()
        t.step('round', `Round ${round}: relax all ${E.length} arrows in the listed order.`, { round, changes: 0 })
        let changes = 0
        for (const e of E) {
          const u = e.from
          const v = e.to
          const w = Number(e.w)
          G.clear().edgeRole(u, v, 'active')
          if (dist[u] !== INF && dist[u] + w < dist[v]) {
            const old = show(dist[v])
            dist[v] = dist[u] + w
            changes++
            G.note(v, String(dist[v])).role(v, 'new')
            t.step('relax', `${u}→${v} (${w}): ${dist[u]} ${w < 0 ? '−' : '+'} ${Math.abs(w)} = ${dist[v]}, better than ${old}.`, { round, changes })
          } else {
            G.role(v, 'compare')
            t.step('keep', dist[u] === INF ? `${u}→${v}: ${u} is still ∞, so it offers nothing yet.` : `${u}→${v} (${w}): ${dist[u]} ${w < 0 ? '−' : '+'} ${Math.abs(w)} = ${dist[u] + w}, not better than ${show(dist[v])}.`, { round, changes })
          }
        }
        if (!changes) {
          G.clear()
          t.step('quiet', `Round ${round} changed nothing, so no later round can either. Stop early.`, { round, changes })
          break
        }
      }
      G.clear()
      const hot = E.filter((e) => dist[e.from] !== INF && dist[e.from] + Number(e.w) < dist[e.to])
      t.step('check', hot.length ? `One more pass: ${hot.map((e) => `${e.from}→${e.to}`).join(', ')} still improve${hot.length === 1 ? 's' : ''}. That can only happen if a negative cycle feeds ${hot.length === 1 ? 'it' : 'them'}.` : 'One more pass over every arrow: nothing improves, so there is no negative cycle that the start can reach. The distances are final.', { round: Math.min(round, n - 1), changes: hot.length })
      if (hot.length) {
        const neg = new Set<string>()
        const st = hot.map((e) => e.to)
        for (const x of st) neg.add(x)
        while (st.length) {
          const u = st.pop()!
          for (const e of E) if (e.from === u && !neg.has(e.to)) {
            neg.add(e.to)
            st.push(e.to)
          }
        }
        G.clear()
        for (const x of neg) G.role(x, 'removed').note(x, '−∞')
        t.step('neg', `${[...neg].join(', ')} can be pushed down without limit: −∞. Everything else keeps its distance.`, { round: n - 1, changes: hot.length })
      }
      t.step('done', `Distances: ${[...nodes].sort(byName).map((x) => `${x} ${G.nodes.find((g) => g.id === x)!.note}`).join(', ')}. O(V · E) time: slower than Dijkstra, but negative arrows are fine.`, { round: Math.min(round, n - 1), changes: 0 })
    })
  },
}

/* ───────────────────────── Finding a negative cycle ───────────────────────── */

export const spNegCycle: Algorithm = {
  id: 'sp-neg-cycle',
  title: 'Finding a negative cycle',
  blurb: 'Start every node at 0 and run n rounds. If round n still improves something, walk the parents back to print the cycle.',
  legend: { active: 'arrow that improved', new: 'just lowered', removed: 'on the negative cycle' },
  inputs: [{ name: 'edges', label: 'Weighted arrows', type: 'string', default: 'A-B:1 B-C:-2 C-D:1 D-B:-1 A-E:3 E-D:2', hint: ARROW_HINT }],
  random: () => ({ edges: ['A-B:1 B-C:-2 C-D:1 D-B:-1 A-E:3 E-D:2', 'A-B:2 B-C:3 C-A:-6 C-D:1', 'A-B:1 B-C:1 C-A:-1 C-D:2'][rint(0, 2)] }),
  code: {
    pseudo: `
function negativeCycle(n, arrows)
  dist[all] ← 0; parent[all] ← none      // @init
  for round from 1 to n                  // @round
    x ← none
    for each arrow (u, v, w)
      if dist[u] + w < dist[v]
        dist[v] ← dist[u] + w; parent[v] ← u; x ← v   // @relax
  if x = none: return "no cycle"         // @quiet
  repeat n times: x ← parent[x]          // @found
  return the cycle x → … → x via parents // @cycle`,
    cpp: `vector<int> negativeCycle(int n, const vector<array<int,3>>& arrows) {
    vector<long long> dist(n, 0);
    vector<int> parent(n, -1);                    // @init
    int x = -1;
    for (int round = 1; round <= n; round++) {    // @round
        x = -1;
        for (auto [u, v, w] : arrows)
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w; parent[v] = u; x = v;   // @relax
            }
    }
    if (x == -1) return {};                       // @quiet
    for (int i = 0; i < n; i++) x = parent[x];    // @found
    vector<int> cyc = {x};
    for (int v = parent[x]; v != x; v = parent[v]) cyc.push_back(v);
    reverse(cyc.begin(), cyc.end());
    return cyc;                                   // @cycle
}`,
    java: `List<Integer> negativeCycle(int n, int[][] arrows) {
    long[] dist = new long[n];
    int[] parent = new int[n];
    Arrays.fill(parent, -1);                      // @init
    int x = -1;
    for (int round = 1; round <= n; round++) {    // @round
        x = -1;
        for (int[] a : arrows)
            if (dist[a[0]] + a[2] < dist[a[1]]) {
                dist[a[1]] = dist[a[0]] + a[2]; parent[a[1]] = a[0]; x = a[1];   // @relax
            }
    }
    List<Integer> cyc = new ArrayList<>();
    if (x == -1) return cyc;                      // @quiet
    for (int i = 0; i < n; i++) x = parent[x];    // @found
    cyc.add(x);
    for (int v = parent[x]; v != x; v = parent[v]) cyc.add(v);
    Collections.reverse(cyc);
    return cyc;                                   // @cycle
}`,
    python: `def negative_cycle(n, arrows):
    dist = [0] * n
    parent = [-1] * n                # @init
    x = -1
    for _ in range(n):               # @round
        x = -1
        for u, v, w in arrows:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v], x = u, v  # @relax
    if x == -1:
        return []                    # @quiet
    for _ in range(n):
        x = parent[x]                # @found
    cyc, v = [x], parent[x]
    while v != x:
        cyc.append(v)
        v = parent[v]
    return cyc[::-1]                 # @cycle`,
    js: `function negativeCycle(n, arrows) {
  const dist = new Array(n).fill(0);
  const parent = new Array(n).fill(-1);   // @init
  let x = -1;
  for (let round = 1; round <= n; round++) {   // @round
    x = -1;
    for (const [u, v, w] of arrows)
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w; parent[v] = u; x = v;   // @relax
      }
  }
  if (x === -1) return [];            // @quiet
  for (let i = 0; i < n; i++) x = parent[x];   // @found
  const cyc = [x];
  for (let v = parent[x]; v !== x; v = parent[v]) cyc.push(v);
  return cyc.reverse();               // @cycle
}`,
    c: `/* returns the cycle's length (0 if none); the cycle is written to cyc */
int negativeCycle(int n, int m, int arrows[][3], long long *dist, int *parent, int *cyc) {
    for (int i = 0; i < n; i++) { dist[i] = 0; parent[i] = -1; }   // @init
    int x = -1;
    for (int round = 1; round <= n; round++) {    // @round
        x = -1;
        for (int i = 0; i < m; i++) {
            int u = arrows[i][0], v = arrows[i][1], w = arrows[i][2];
            if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; parent[v] = u; x = v; }   // @relax
        }
    }
    if (x == -1) return 0;                        // @quiet
    for (int i = 0; i < n; i++) x = parent[x];    // @found
    int len = 0;
    cyc[len++] = x;
    for (int v = parent[x]; v != x; v = parent[v]) cyc[len++] = v;
    for (int i = 0; i < len / 2; i++) { int t = cyc[i]; cyc[i] = cyc[len - 1 - i]; cyc[len - 1 - i] = t; }
    return len;                                   // @cycle
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 7, maxEdges: 10 })
    const n = nodes.length
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'distance (everyone starts at 0)', directed: true })
      const dist: Record<string, number> = Object.fromEntries(nodes.map((x) => [x, 0]))
      const parent: Record<string, string> = {}
      for (const x of nodes) G.note(x, '0')
      t.step('init', 'Start every node at 0, as if a hidden node pointed to each of them with weight 0. Then every cycle is reachable.', { round: 0, last: '–' })
      let last: string | null = null
      for (let round = 1; round <= n; round++) {
        last = null
        G.clear()
        t.step('round', `Round ${round} of ${n}.${round === n ? ' Without a negative cycle this last round would change nothing.' : ''}`, { round, last: '–' })
        for (const e of E) {
          const w = Number(e.w)
          if (dist[e.from] + w < dist[e.to]) {
            dist[e.to] = dist[e.from] + w
            parent[e.to] = e.from
            last = e.to
            G.clear().edgeRole(e.from, e.to, 'active').note(e.to, String(dist[e.to])).role(e.to, 'new')
            t.step('relax', `${e.from}→${e.to} (${w}) lowers ${e.to} to ${dist[e.to]}; its parent is now ${e.from}.`, { round, last: e.to })
          }
        }
        if (!last) {
          G.clear()
          t.step('quiet', `Round ${round} changed nothing: there is no negative cycle.`, { round, last: '–' })
          return
        }
      }
      let x = last!
      for (let i = 0; i < n; i++) x = parent[x]
      G.clear().role(x, 'removed')
      t.step('found', `Round ${n} still lowered ${last}: a negative cycle exists. Step back along parents ${n} times from ${last} to be sure we stand on the cycle: we reach ${x}.`, { round: n, last: last! })
      const cyc = [x]
      for (let v = parent[x]; v !== x; v = parent[v]) cyc.push(v)
      cyc.reverse()
      const sum = cyc.reduce((acc, v, i) => acc + Number(E.find((e) => e.from === v && e.to === cyc[(i + 1) % cyc.length])!.w), 0)
      G.clear()
      for (let i = 0; i < cyc.length; i++) G.role(cyc[i], 'removed').edgeRole(cyc[i], cyc[(i + 1) % cyc.length], 'removed')
      t.step('cycle', `Follow parents from ${x} until it comes back, then read them forwards: ${[...cyc, cyc[0]].join(' → ')}, total ${sum}. Every lap makes routes cheaper, so "shortest" has no answer here.`, { round: n, last: last! })
    })
  },
}

/* ───────────────────────── At most k stops ───────────────────────── */

export const spKStops: Algorithm = {
  id: 'sp-k-stops',
  title: 'Cheapest with at most k stops',
  blurb: 'Round r of Bellman-Ford, reading only last round\'s prices, gives the cheapest price with at most r flights.',
  legend: { active: 'flight being tried', new: 'cheaper this round', compare: 'no change', found: 'the destination' },
  inputs: [
    { name: 'edges', label: 'One-way flights', type: 'string', default: 'A-B:100 B-C:100 C-D:100 A-C:500 B-D:600', hint: ARROW_HINT },
    { name: 'start', label: 'From', type: 'string', default: 'A' },
    { name: 'target', label: 'To', type: 'string', default: 'D' },
    { name: 'k', label: 'Stops allowed (k)', type: 'number', default: '1', min: 0, max: 4 },
  ],
  random: () => ({ edges: randomEdges(rint(4, 5), rint(2, 3), { dag: true, weights: [1, 9] }), start: 'A', target: 'D', k: String(rint(0, 2)) }),
  code: {
    pseudo: `
function cheapestWithin(n, flights, s, t, k)
  price[all] ← ∞; price[s] ← 0           // @init
  repeat k + 1 times                     // @round
    next ← copy of price
    for each flight (u, v, p)
      if price[u] + p < next[v]
        next[v] ← price[u] + p           // @relax
      else: no change                    // @keep
    price ← next
  return price[t]                        // @done`,
    cpp: `long long cheapestWithin(int n, const vector<array<int,3>>& flights, int s, int t, int k) {
    const long long INF = LLONG_MAX;
    vector<long long> price(n, INF);
    price[s] = 0;                                 // @init
    for (int r = 0; r <= k; r++) {                // @round
        vector<long long> next = price;           // read only last round's prices
        for (auto [u, v, p] : flights) {
            if (price[u] != INF && price[u] + p < next[v])
                next[v] = price[u] + p;           // @relax
        }                                         // @keep
        price = next;
    }
    return price[t];                              // @done
}`,
    java: `long cheapestWithin(int n, int[][] flights, int s, int t, int k) {
    final long INF = Long.MAX_VALUE;
    long[] price = new long[n];
    Arrays.fill(price, INF);
    price[s] = 0;                                 // @init
    for (int r = 0; r <= k; r++) {                // @round
        long[] next = price.clone();              // read only last round's prices
        for (int[] f : flights) {
            if (price[f[0]] != INF && price[f[0]] + f[2] < next[f[1]])
                next[f[1]] = price[f[0]] + f[2];  // @relax
        }                                         // @keep
        price = next;
    }
    return price[t];                              // @done
}`,
    python: `def cheapest_within(n, flights, s, t, k):
    price = [INF] * n
    price[s] = 0                     # @init
    for _ in range(k + 1):           # @round
        nxt = price[:]               # read only last round's prices
        for u, v, p in flights:
            if price[u] + p < nxt[v]:
                nxt[v] = price[u] + p    # @relax
            # otherwise no change    # @keep
        price = nxt
    return price[t]                  # @done`,
    js: `function cheapestWithin(n, flights, s, t, k) {
  let price = new Array(n).fill(Infinity);
  price[s] = 0;                       // @init
  for (let r = 0; r <= k; r++) {      // @round
    const next = price.slice();       // read only last round's prices
    for (const [u, v, p] of flights) {
      if (price[u] + p < next[v])
        next[v] = price[u] + p;       // @relax
    }                                 // @keep
    price = next;
  }
  return price[t];                    // @done
}`,
    c: `long long cheapestWithin(int n, int m, int flights[][3], int s, int t, int k, long long *price, long long *next) {
    for (int i = 0; i < n; i++) price[i] = LLONG_MAX;
    price[s] = 0;                                 // @init
    for (int r = 0; r <= k; r++) {                // @round
        memcpy(next, price, n * sizeof(long long)); /* read only last round's prices */
        for (int i = 0; i < m; i++) {
            int u = flights[i][0], v = flights[i][1], p = flights[i][2];
            if (price[u] != LLONG_MAX && price[u] + p < next[v])
                next[v] = price[u] + p;           // @relax
        }                                         // @keep
        memcpy(price, next, n * sizeof(long long));
    }
    return price[t];                              // @done
}`,
  },
  run: ({ edges, start, target, k }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 7, maxEdges: 10 })
    const s = needNode(nodes, start, 'From')
    const tg = needNode(nodes, target, 'To')
    const K = Number(k)
    if (!Number.isInteger(K) || K < 0 || K > 4) throw new Error('Choose k between 0 and 4.')
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'cheapest price so far', directed: true })
      const P = t.array('last', nodes.map((x) => (x === s ? 0 : '∞')), { label: `last round's prices (${nodes.join(' ')})` })
      let price: Record<string, number> = Object.fromEntries(nodes.map((x) => [x, x === s ? 0 : INF]))
      for (const x of nodes) G.note(x, show(price[x]))
      G.role(tg, 'found')
      t.step('init', `${s} costs 0. At most ${K} stop${K === 1 ? '' : 's'} means at most ${K + 1} flight${K === 0 ? '' : 's'}, so ${K + 1} round${K === 0 ? '' : 's'}.`, { round: 0, [`price ${tg}`]: show(price[tg]) })
      for (let r = 1; r <= K + 1; r++) {
        const next = { ...price }
        G.clear().role(tg, 'found')
        P.clear()
        t.step('round', `Round ${r}: every flight starts from last round's prices (the row below), so this round adds at most one flight to any route.`, { round: r, [`price ${tg}`]: show(price[tg]) })
        for (const e of E) {
          const w = Number(e.w)
          G.clear().role(tg, 'found').edgeRole(e.from, e.to, 'active')
          P.clear().role(nodes.indexOf(e.from), 'active')
          if (price[e.from] !== INF && price[e.from] + w < next[e.to]) {
            const old = show(next[e.to])
            next[e.to] = price[e.from] + w
            G.note(e.to, String(next[e.to])).role(e.to, e.to === tg ? 'found' : 'new')
            t.step('relax', `${e.from}→${e.to} (${w}): last round ${e.from} cost ${price[e.from]}, so ${e.to} can cost ${next[e.to]} (was ${old}).`, { round: r, [`price ${tg}`]: show(next[tg]) })
          } else {
            if (e.to !== tg) G.role(e.to, 'compare')
            t.step('keep', price[e.from] === INF ? `${e.from}→${e.to}: ${e.from} had no price last round. Using a price written this round would sneak in a second flight.` : `${e.from}→${e.to} (${w}): ${price[e.from]} + ${w} = ${price[e.from] + w}, not cheaper than ${show(next[e.to])}.`, { round: r, [`price ${tg}`]: show(next[tg]) })
          }
        }
        price = next
        nodes.forEach((x, i) => P.set(i, show(price[x])))
      }
      G.clear().role(tg, 'found')
      P.clear()
      t.step('done', price[tg] === INF ? `${tg} can't be reached with at most ${K + 1} flights: -1.` : `The cheapest way to ${tg} with at most ${K} stop${K === 1 ? '' : 's'} costs ${price[tg]}. A plain shortest path might be cheaper but use more flights.`, { round: K + 1, [`price ${tg}`]: show(price[tg]) })
    })
  },
}

export const algorithms2: Algorithm[] = [sp01Bfs, sp01Grid, spDijkstraNeg, spBellmanFord, spNegCycle, spKStops]
