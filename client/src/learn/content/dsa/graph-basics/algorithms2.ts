import { trace } from '../../../engine/tracer'
import type { Algorithm, Role } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { adjacency, needNode, parseEdges, randomEdges } from './kit'

/*
 * Graphs, BFS and DFS — part 2: shortest path back through parents, DFS
 * (recursive and with a stack), components and cycles.
 */

const EDGE_HINT = 'Edges like A-B C-D (letters or numbers)'


/* ───────────────────────── BFS with parents: the path itself ───────────────────────── */

export const gbBfsPath: Algorithm = {
  id: 'gb-bfs-path',
  title: 'BFS shortest path: follow the parents back',
  blurb: 'BFS remembers who discovered each node. Walking those parent links back from the target gives a shortest path.',
  legend: { active: 'taken from the queue', new: 'just discovered', found: 'waiting in the queue', done: 'finished', best: 'on the shortest path' },
  inputs: [
    { name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-C B-D C-E D-F E-F F-G B-C', hint: EDGE_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
    { name: 'target', label: 'Target', type: 'string', default: 'G' },
  ],
  random: () => ({ edges: randomEdges(7, rint(1, 3)), start: 'A', target: 'G' }),
  code: {
    pseudo: `
function shortestPath(adj, s, t)
  parent[all] ← none; seen[s] ← true    // @init
  queue ← [s]
  while queue is not empty
    u ← queue.popFront()                 // @pop
    for each v in adj[u]
      if not seen[v]
        seen[v] ← true; parent[v] ← u    // @push
        queue.pushBack(v)
  if not seen[t]: return "no path"       // @nopath
  path ← []; x ← t
  while x ≠ none
    path.prepend(x); x ← parent[x]       // @walk
  return path                            // @done`,
    cpp: `vector<int> shortestPath(const vector<vector<int>>& adj, int s, int t) {
    int n = adj.size();
    vector<int> parent(n, -1);
    vector<bool> seen(n, false);
    queue<int> q;
    seen[s] = true; q.push(s);                    // @init
    while (!q.empty()) {
        int u = q.front(); q.pop();               // @pop
        for (int v : adj[u]) if (!seen[v]) {
            seen[v] = true; parent[v] = u;        // @push
            q.push(v);
        }
    }
    if (!seen[t]) return {};                      // @nopath
    vector<int> path;
    for (int x = t; x != -1; x = parent[x])
        path.push_back(x);                        // @walk
    reverse(path.begin(), path.end());
    return path;                                  // @done
}`,
    java: `List<Integer> shortestPath(List<List<Integer>> adj, int s, int t) {
    int n = adj.size();
    int[] parent = new int[n];
    Arrays.fill(parent, -1);
    boolean[] seen = new boolean[n];
    ArrayDeque<Integer> q = new ArrayDeque<>();
    seen[s] = true; q.add(s);                     // @init
    while (!q.isEmpty()) {
        int u = q.poll();                         // @pop
        for (int v : adj.get(u)) if (!seen[v]) {
            seen[v] = true; parent[v] = u;        // @push
            q.add(v);
        }
    }
    List<Integer> path = new ArrayList<>();
    if (!seen[t]) return path;                    // @nopath
    for (int x = t; x != -1; x = parent[x])
        path.add(x);                              // @walk
    Collections.reverse(path);
    return path;                                  // @done
}`,
    python: `from collections import deque

def shortest_path(adj, s, t):
    parent = [-1] * len(adj)
    seen = [False] * len(adj)
    seen[s] = True
    q = deque([s])                   # @init
    while q:
        u = q.popleft()              # @pop
        for v in adj[u]:
            if not seen[v]:
                seen[v] = True
                parent[v] = u        # @push
                q.append(v)
    if not seen[t]:
        return []                    # @nopath
    path, x = [], t
    while x != -1:
        path.append(x)               # @walk
        x = parent[x]
    return path[::-1]                # @done`,
    js: `function shortestPath(adj, s, t) {
  const parent = new Array(adj.length).fill(-1);
  const seen = new Array(adj.length).fill(false);
  const q = [s];
  seen[s] = true;                               // @init
  for (let h = 0; h < q.length; h++) {
    const u = q[h];                             // @pop
    for (const v of adj[u]) if (!seen[v]) {
      seen[v] = true; parent[v] = u;            // @push
      q.push(v);
    }
  }
  if (!seen[t]) return [];                      // @nopath
  const path = [];
  for (let x = t; x !== -1; x = parent[x])
    path.push(x);                               // @walk
  return path.reverse();                        // @done
}`,
    c: `/* Returns the path length in nodes (0 if none); the path is written to out[]. */
int shortestPath(int n, const int *start, const int *to, int s, int t, int *out) {
    int *parent = malloc(n * sizeof(int)), *q = malloc(n * sizeof(int));
    char *seen = calloc(n, 1);
    int head = 0, tail = 0, len = 0;
    for (int i = 0; i < n; i++) parent[i] = -1;
    seen[s] = 1; q[tail++] = s;                   // @init
    while (head < tail) {
        int u = q[head++];                        // @pop
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            if (!seen[v]) { seen[v] = 1; parent[v] = u; q[tail++] = v; }   // @push
        }
    }
    if (seen[t])                                  // @nopath
        for (int x = t; x != -1; x = parent[x]) out[len++] = x;          // @walk
    for (int i = 0; i < len / 2; i++) { int tmp = out[i]; out[i] = out[len - 1 - i]; out[len - 1 - i] = tmp; }
    free(parent); free(q); free(seen);
    return len;                                   // @done
}`,
  },
  run: ({ edges, start, target }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const s = needNode(nodes, start)
    const tg = needNode(nodes, target, 'Target')
    const adj = adjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph' })
      const Q = t.queue('q', 'queue')
      const parent: Record<string, string | null> = { [s]: null }
      const done = new Set<string>()
      const paint = (u: string | null) => {
        G.clear()
        for (const n of nodes) if (n in parent) G.role(n, done.has(n) ? 'done' : 'found')
        for (const n of nodes) if (parent[n]) G.edgeRole(parent[n]!, n, 'done')
        if (u) G.role(u, 'active')
      }
      Q.push(s)
      G.note(s, 'start')
      paint(null)
      t.step('init', `Start at ${s}. We want a shortest route to ${tg}, so every node will remember its parent: the node that found it.`, { u: '–', target: tg })
      while (Q.length) {
        const u = String(Q.pop()!.v)
        paint(u)
        t.step('pop', `Take ${u} from the queue.`, { u, target: tg })
        for (const v of adj.get(u)!) {
          if (v in parent) continue
          parent[v] = u
          Q.push(v)
          G.note(v, `from ${u}`)
          paint(u)
          G.role(v, 'new').edgeRole(u, v, 'active')
          t.step('push', `${v} is new: its parent is ${u} (the badge says so). It joins the queue.`, { u, target: tg })
        }
        done.add(u)
      }
      paint(null)
      if (!(tg in parent)) {
        G.role(tg, 'removed')
        t.step('nopath', `${tg} was never discovered, so no path from ${s} to ${tg} exists.`, { u: '–', target: tg })
        return
      }
      const path: string[] = []
      for (let x: string | null = tg; x; x = parent[x]) {
        path.unshift(x)
        G.role(x, 'best')
        if (parent[x]) G.edgeRole(parent[x]!, x, 'best')
        t.step('walk', parent[x] ? `${x} was found from ${parent[x]}: step back to ${parent[x]}.` : `${x} is the start: the walk back is over.`, { u: x, target: tg })
      }
      t.step('done', `Shortest path: ${path.join(' → ')}, ${path.length - 1} edge${path.length === 2 ? '' : 's'}. BFS found every node by a fewest-edge route, so following parents can only give a shortest path.`, { u: '–', target: tg })
    })
  },
}

/* ───────────────────────── DFS, recursive ───────────────────────── */

export const gbDfs: Algorithm = {
  id: 'gb-dfs',
  title: 'Depth-first search (recursive)',
  blurb: 'Go as deep as you can; when stuck, back up one step and try the next road. The call stack remembers the way back.',
  legend: { active: 'current call', window: 'on the call stack', done: 'finished', compare: 'already visited', new: 'about to visit' },
  inputs: [
    { name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-C B-D B-E C-F E-F', hint: EDGE_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomEdges(rint(5, 7), rint(1, 3)), start: 'A' }),
  code: {
    pseudo: `
function dfs(u)
  visited[u] ← true; tin[u] ← ++clock    // @visit
  for each v in adj[u]                   // @look
    if not visited[v]
      dfs(v)                             // @go
    else skip v                          // @skip
  tout[u] ← ++clock                      // @leave`,
    cpp: `vector<vector<int>> adj;
vector<bool> visited;
vector<int> tin, tout;
int timer = 0;

void dfs(int u) {
    visited[u] = true; tin[u] = ++timer;          // @visit
    for (int v : adj[u]) {                        // @look
        if (!visited[v]) dfs(v);                  // @go
        // else: already visited, skip            @skip
    }
    tout[u] = ++timer;                            // @leave
}`,
    java: `List<List<Integer>> adj;
boolean[] visited;
int[] tin, tout;
int timer = 0;

void dfs(int u) {
    visited[u] = true; tin[u] = ++timer;          // @visit
    for (int v : adj.get(u)) {                    // @look
        if (!visited[v]) dfs(v);                  // @go
        // else: already visited, skip            @skip
    }
    tout[u] = ++timer;                            // @leave
}`,
    python: `import sys
sys.setrecursionlimit(1 << 20)

def dfs(u):
    global timer
    visited[u] = True
    timer += 1; tin[u] = timer       # @visit
    for v in adj[u]:                 # @look
        if not visited[v]:
            dfs(v)                   # @go
        # else: already visited      @skip
    timer += 1; tout[u] = timer      # @leave`,
    js: `let timer = 0;
function dfs(u) {
  visited[u] = true; tin[u] = ++timer;          // @visit
  for (const v of adj[u]) {                     // @look
    if (!visited[v]) dfs(v);                    // @go
    // else: already visited, skip              @skip
  }
  tout[u] = ++timer;                            // @leave
}`,
    c: `int timer = 0;
/* start/to: compressed neighbour lists; visited, tin, tout: arrays of n */
void dfs(int u, const int *start, const int *to, char *visited, int *tin, int *tout) {
    visited[u] = 1; tin[u] = ++timer;             // @visit
    for (int k = start[u]; k < start[u + 1]; k++) {   // @look
        int v = to[k];
        if (!visited[v]) dfs(v, start, to, visited, tin, tout);   // @go
        // else: already visited, skip            @skip
    }
    tout[u] = ++timer;                            // @leave
}`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const s = needNode(nodes, start)
    const adj = adjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph (badge: entered / left)' })
      const S = t.stack('calls', 'call stack')
      const tin: Record<string, number> = {}
      const tout: Record<string, number> = {}
      const onStack: string[] = []
      const tree = new Set<string>()
      let clock = 0
      const order: string[] = []
      const paint = () => {
        G.clear()
        for (const n of Object.keys(tout)) G.role(n, 'done')
        for (const n of onStack) G.role(n, 'window')
        for (const k of tree) G.edgeRole(k.split('|')[0], k.split('|')[1], 'done')
        if (onStack.length) G.role(onStack[onStack.length - 1], 'active')
      }
      const badge = (n: string) => G.note(n, `${tin[n]}/${tout[n] ?? '–'}`)
      const dfs = (u: string, from: string | null) => {
        tin[u] = ++clock
        order.push(u)
        onStack.push(u)
        S.push(`dfs(${u})`)
        badge(u)
        paint()
        if (from) G.edgeRole(from, u, 'active')
        t.step('visit', `Enter ${u} at time ${tin[u]}. It goes on the call stack. Visit order so far: ${order.join(' ')}.`, { u, clock, depth: onStack.length })
        for (const v of adj.get(u)!) {
          if (tin[v] === undefined) {
            paint()
            G.edgeRole(u, v, 'active').role(v, 'new')
            t.step('go', `${v} is not visited yet: go deeper into ${v} right away, before ${u}'s other neighbours.`, { u, clock, depth: onStack.length })
            tree.add(`${u}|${v}`)
            dfs(v, u)
            paint()
            t.step('look', `Back in ${u}. Look at its next neighbour.`, { u, clock, depth: onStack.length })
          } else {
            paint()
            G.edgeRole(u, v, tree.has(`${u}|${v}`) || tree.has(`${v}|${u}`) ? 'done' : 'compare').role(v, 'compare')
            t.step('skip', `${v} is already visited (entered at time ${tin[v]}), so skip it.`, { u, clock, depth: onStack.length })
          }
        }
        tout[u] = ++clock
        badge(u)
        onStack.pop()
        S.pop()
        paint()
        G.role(u, 'done')
        t.step('leave', `Every neighbour of ${u} is done: leave ${u} at time ${tout[u]}${onStack.length ? ` and return to ${onStack[onStack.length - 1]}` : ''}.`, { u, clock, depth: onStack.length })
      }
      t.step('visit', `Call dfs(${s}). DFS follows one road as far as it goes before trying another.`, { u: s, clock: 0, depth: 0 })
      dfs(s, null)
      const missed = nodes.filter((n) => tin[n] === undefined)
      paint()
      for (const n of missed) G.role(n, 'dim')
      t.step('leave', `DFS order: ${order.join(' → ')}. The lit edges form the DFS tree.${missed.length ? ` ${missed.join(', ')} cannot be reached from ${s}.` : ''} Each badge shows when a node was entered and left: a node is left only after everything below it.`, { u: '–', clock, depth: 0 })
    })
  },
}

/* ───────────────────────── DFS, iterative ───────────────────────── */

export const gbDfsIter: Algorithm = {
  id: 'gb-dfs-iter',
  title: 'DFS with your own stack',
  blurb: 'Swap the queue of BFS for a stack and the search dives instead of spreading. No recursion, so no stack overflow on big graphs.',
  legend: { active: 'popped now', found: 'waiting on the stack', done: 'visited', compare: 'already visited' },
  inputs: [
    { name: 'edges', label: 'Edges', type: 'string', default: 'A-B A-C B-D B-E C-F E-F', hint: EDGE_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomEdges(rint(5, 7), rint(1, 3)), start: 'A' }),
  code: {
    pseudo: `
function dfsIterative(adj, s)
  stack ← [s]                            // @init
  while stack is not empty
    u ← stack.pop()                      // @pop
    if visited[u]: continue              // @stale
    visited[u] ← true                    // @visit
    for each v in adj[u], last to first
      if not visited[v]: stack.push(v)   // @push`,
    cpp: `vector<int> dfsIterative(const vector<vector<int>>& adj, int s) {
    vector<bool> visited(adj.size(), false);
    vector<int> order, st = {s};                  // @init
    while (!st.empty()) {
        int u = st.back(); st.pop_back();         // @pop
        if (visited[u]) continue;                 // @stale
        visited[u] = true; order.push_back(u);    // @visit
        for (int k = (int)adj[u].size() - 1; k >= 0; k--)
            if (!visited[adj[u][k]]) st.push_back(adj[u][k]);   // @push
    }
    return order;
}`,
    java: `List<Integer> dfsIterative(List<List<Integer>> adj, int s) {
    boolean[] visited = new boolean[adj.size()];
    List<Integer> order = new ArrayList<>();
    ArrayDeque<Integer> st = new ArrayDeque<>();
    st.push(s);                                   // @init
    while (!st.isEmpty()) {
        int u = st.pop();                         // @pop
        if (visited[u]) continue;                 // @stale
        visited[u] = true; order.add(u);          // @visit
        List<Integer> nb = adj.get(u);
        for (int k = nb.size() - 1; k >= 0; k--)
            if (!visited[nb.get(k)]) st.push(nb.get(k));   // @push
    }
    return order;
}`,
    python: `def dfs_iterative(adj, s):
    visited = [False] * len(adj)
    order, stack = [], [s]           # @init
    while stack:
        u = stack.pop()              # @pop
        if visited[u]:
            continue                 # @stale
        visited[u] = True
        order.append(u)              # @visit
        for v in reversed(adj[u]):
            if not visited[v]:
                stack.append(v)      # @push
    return order`,
    js: `function dfsIterative(adj, s) {
  const visited = new Array(adj.length).fill(false);
  const order = [], stack = [s];                // @init
  while (stack.length) {
    const u = stack.pop();                      // @pop
    if (visited[u]) continue;                   // @stale
    visited[u] = true; order.push(u);           // @visit
    for (let k = adj[u].length - 1; k >= 0; k--)
      if (!visited[adj[u][k]]) stack.push(adj[u][k]);   // @push
  }
  return order;
}`,
    c: `/* The stack can hold up to one entry per edge end plus one: size it 2*m + 1. */
int dfsIterative(int n, const int *start, const int *to, int s, int *order, int *stack) {
    char *visited = calloc(n, 1);
    int top = 0, cnt = 0;
    stack[top++] = s;                             // @init
    while (top > 0) {
        int u = stack[--top];                     // @pop
        if (visited[u]) continue;                 // @stale
        visited[u] = 1; order[cnt++] = u;         // @visit
        for (int k = start[u + 1] - 1; k >= start[u]; k--)
            if (!visited[to[k]]) stack[top++] = to[k];   // @push
    }
    free(visited);
    return cnt;
}`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const s = needNode(nodes, start)
    const adj = adjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph' })
      const S = t.stack('st', 'stack (top is last in)')
      const visited = new Set<string>()
      const order: string[] = []
      const paint = (u: string | null) => {
        G.clear()
        for (const n of visited) G.role(n, 'done')
        for (const c of S.items) if (!visited.has(String(c.v))) G.role(String(c.v), 'found')
        if (u) G.role(u, 'active')
      }
      S.push(s)
      paint(null)
      t.step('init', `Put ${s} on the stack. The stack is last in, first out: the newest road is explored first.`, { u: '–', order: '' })
      while (S.length) {
        const u = String(S.pop()!.v)
        paint(u)
        if (visited.has(u)) {
          G.role(u, 'compare')
          t.step('stale', `Pop ${u}, but it was visited already (it was pushed twice). Throw it away.`, { u, order: order.join(' ') })
          continue
        }
        t.step('pop', `Pop ${u} from the top of the stack.`, { u, order: order.join(' ') })
        visited.add(u)
        order.push(u)
        paint(u)
        t.step('visit', `Visit ${u}. Order so far: ${order.join(' ')}.`, { u, order: order.join(' ') })
        const nb = adj.get(u)!.filter((v) => !visited.has(v))
        if (!nb.length) continue
        for (const v of [...nb].reverse()) S.push(v)
        paint(u)
        for (const v of nb) G.edgeRole(u, v, 'active')
        t.step('push', nb.length === 1 ? `Push ${nb[0]}, the only unvisited neighbour.` : `Push ${[...nb].reverse().join(', ')} (in reverse), so ${nb[0]}, the first neighbour alphabetically, sits on top and is explored next.`, { u, order: order.join(' ') })
      }
      paint(null)
      t.step('visit', `The stack is empty. Visit order: ${order.join(' → ')}, the same order the recursive DFS gives.`, { u: '–', order: order.join(' ') })
    })
  },
}

/* ───────────────────────── Connected components ───────────────────────── */

const COMP_ROLES: Role[] = ['done', 'best', 'found', 'pivot', 'window', 'new']

export const gbComponents: Algorithm = {
  id: 'gb-components',
  title: 'Counting connected components',
  blurb: 'Scan the nodes in order. Each unvisited node starts a new search, and everything that search reaches is one component.',
  legend: { active: 'being explored', removed: 'new component starts here' },
  inputs: [{ name: 'edges', label: 'Edges (a lone node: just its name)', type: 'string', default: 'A-B B-C D-E F G-H G-I', hint: EDGE_HINT }],
  random: () => ({ edges: randomEdges(rint(6, 9), rint(1, 3), { connected: false }) + ' ' + 'ABCDEFGHI'.slice(0, rint(6, 9)).split('').join(' ') }),
  code: {
    pseudo: `
function countComponents(n, adj)
  comp[all] ← none; count ← 0            // @init
  for s ← 0 to n − 1                     // @scan
    if comp[s] = none
      count ← count + 1                  // @start
      comp[s] ← count; queue ← [s]
      while queue is not empty
        u ← queue.popFront()
        for each v in adj[u]
          if comp[v] = none
            comp[v] ← count; queue.pushBack(v)   // @spread
  return count                           // @done`,
    cpp: `int countComponents(const vector<vector<int>>& adj, vector<int>& comp) {
    int n = adj.size(), count = 0;
    comp.assign(n, -1);                           // @init
    for (int s = 0; s < n; s++) {                 // @scan
        if (comp[s] != -1) continue;
        comp[s] = count++;                        // @start
        queue<int> q; q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : adj[u]) if (comp[v] == -1) {
                comp[v] = comp[s]; q.push(v);     // @spread
            }
        }
    }
    return count;                                 // @done
}`,
    java: `int countComponents(List<List<Integer>> adj, int[] comp) {
    int n = adj.size(), count = 0;
    Arrays.fill(comp, -1);                        // @init
    for (int s = 0; s < n; s++) {                 // @scan
        if (comp[s] != -1) continue;
        comp[s] = count++;                        // @start
        ArrayDeque<Integer> q = new ArrayDeque<>(List.of(s));
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u)) if (comp[v] == -1) {
                comp[v] = comp[s]; q.add(v);      // @spread
            }
        }
    }
    return count;                                 // @done
}`,
    python: `from collections import deque

def count_components(adj):
    n = len(adj)
    comp = [-1] * n                  # @init
    count = 0
    for s in range(n):               # @scan
        if comp[s] != -1:
            continue
        comp[s] = count              # @start
        q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if comp[v] == -1:
                    comp[v] = count  # @spread
                    q.append(v)
        count += 1
    return count                     # @done`,
    js: `function countComponents(adj) {
  const n = adj.length, comp = new Array(n).fill(-1);   // @init
  let count = 0;
  for (let s = 0; s < n; s++) {                         // @scan
    if (comp[s] !== -1) continue;
    comp[s] = count;                                    // @start
    const q = [s];
    for (let h = 0; h < q.length; h++)
      for (const v of adj[q[h]]) if (comp[v] === -1) {
        comp[v] = count; q.push(v);                     // @spread
      }
    count++;
  }
  return count;                                         // @done
}`,
    c: `int countComponents(int n, const int *start, const int *to, int *comp) {
    int *q = malloc(n * sizeof(int)), count = 0;
    for (int i = 0; i < n; i++) comp[i] = -1;     // @init
    for (int s = 0; s < n; s++) {                 // @scan
        if (comp[s] != -1) continue;
        int head = 0, tail = 0;
        comp[s] = count; q[tail++] = s;           // @start
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++)
                if (comp[to[k]] == -1) { comp[to[k]] = count; q[tail++] = to[k]; }   // @spread
        }
        count++;
    }
    free(q);
    return count;                                 // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph' })
      const comp: Record<string, number> = {}
      let count = 0
      const paint = () => {
        G.clear()
        for (const n of nodes) if (comp[n] !== undefined) G.role(n, COMP_ROLES[(comp[n] - 1) % COMP_ROLES.length])
      }
      t.step('init', `No node has a component yet. Scan the nodes in order: ${nodes.join(', ')}.`, { s: '–', count: 0 })
      for (const s of nodes) {
        paint()
        if (comp[s] !== undefined) {
          G.role(s, 'compare')
          t.step('scan', `${s} already belongs to component ${comp[s]}: nothing new starts here.`, { s, count })
          continue
        }
        count++
        comp[s] = count
        G.note(s, `#${count}`)
        paint()
        G.role(s, 'removed')
        t.step('start', `${s} has no component: it starts component ${count}. Search out from it.`, { s, count })
        const q = [s]
        const got: string[] = []
        for (let h = 0; h < q.length; h++) {
          for (const v of adj.get(q[h])!) {
            if (comp[v] !== undefined) continue
            comp[v] = count
            G.note(v, `#${count}`)
            q.push(v)
            got.push(v)
          }
        }
        paint()
        for (const v of q) G.role(v, 'active')
        for (const e of E) if (comp[e.from] === count && comp[e.to] === count) G.edgeRole(e.from, e.to, 'active')
        t.step('spread', got.length ? `The search from ${s} reaches ${got.join(', ')}: all of them are component ${count}.` : `${s} has no neighbours: component ${count} is just ${s}.`, { s, count })
      }
      paint()
      t.step('done', `${count} component${count === 1 ? '' : 's'}. Every node and edge was touched a constant number of times, so this is O(V + E).`, { s: '–', count })
    })
  },
}

/* ───────────────────────── Cycle in an undirected graph ───────────────────────── */

export const gbCycleUndirected: Algorithm = {
  id: 'gb-cycle-undirected',
  title: 'Cycle in an undirected graph',
  blurb: 'DFS, remembering where you came from. Meeting a visited node that is not your parent closes a cycle.',
  legend: { active: 'current node', window: 'on the DFS path', done: 'finished', removed: 'cycle', compare: 'parent (ignored)' },
  inputs: [{ name: 'edges', label: 'Edges', type: 'string', default: 'A-B B-C B-D D-E E-C', hint: EDGE_HINT }],
  random: () => ({ edges: randomEdges(rint(5, 7), rint(0, 2)) }),
  code: {
    pseudo: `
function hasCycle(u, parent)
  visited[u] ← true                      // @visit
  for each v in adj[u]
    if v = parent: continue              // @parent
    if visited[v]: return true           // @cycle
    if hasCycle(v, u): return true       // @go
  return false                           // @leave
// call hasCycle(s, none) for every unvisited s   @none`,
    cpp: `bool hasCycle(int u, int parent) {
    visited[u] = true;                            // @visit
    for (int v : adj[u]) {
        if (v == parent) continue;                // @parent
        if (visited[v]) return true;              // @cycle
        if (hasCycle(v, u)) return true;          // @go
    }
    return false;                                 // @leave
}
// for every s not visited: if (hasCycle(s, -1)) ...   @none`,
    java: `boolean hasCycle(int u, int parent) {
    visited[u] = true;                            // @visit
    for (int v : adj.get(u)) {
        if (v == parent) continue;                // @parent
        if (visited[v]) return true;              // @cycle
        if (hasCycle(v, u)) return true;          // @go
    }
    return false;                                 // @leave
}
// for every s not visited: if (hasCycle(s, -1)) ...   @none`,
    python: `def has_cycle(u, parent):
    visited[u] = True                # @visit
    for v in adj[u]:
        if v == parent:
            continue                 # @parent
        if visited[v]:
            return True              # @cycle
        if has_cycle(v, u):
            return True              # @go
    return False                     # @leave
# for every s not visited: has_cycle(s, -1)   @none`,
    js: `function hasCycle(u, parent) {
  visited[u] = true;                            // @visit
  for (const v of adj[u]) {
    if (v === parent) continue;                 // @parent
    if (visited[v]) return true;                // @cycle
    if (hasCycle(v, u)) return true;            // @go
  }
  return false;                                 // @leave
}
// for every s not visited: hasCycle(s, -1)     @none`,
    c: `int hasCycle(int u, int parent) {   /* adj in start/to, visited[] global */
    visited[u] = 1;                               // @visit
    for (int k = start[u]; k < start[u + 1]; k++) {
        int v = to[k];
        if (v == parent) continue;                // @parent
        if (visited[v]) return 1;                 // @cycle
        if (hasCycle(v, u)) return 1;             // @go
    }
    return 0;                                     // @leave
}
// for every s not visited: if (hasCycle(s, -1)) ...   @none`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'graph' })
      const par: Record<string, string | null> = {}
      const path: string[] = []
      const fin = new Set<string>()
      const paint = () => {
        G.clear()
        for (const n of fin) G.role(n, 'done')
        for (const n of path) G.role(n, 'window')
        for (const n of Object.keys(par)) if (par[n]) G.edgeRole(par[n]!, n, 'done')
        if (path.length) G.role(path[path.length - 1], 'active')
      }
      let found = null as [string, string] | null
      const go = (u: string, p: string | null): boolean => {
        par[u] = p
        path.push(u)
        G.note(u, p ? `from ${p}` : 'root')
        paint()
        t.step('visit', `Visit ${u}${p ? `, reached from ${p}` : ''}.`, { u, parent: p ?? 'none' })
        for (const v of adj.get(u)!) {
          if (v === p) {
            paint()
            G.role(v, 'compare')
            t.step('parent', `${v} is the parent we just came from. Walking back along the same edge is not a cycle: ignore it.`, { u, parent: p ?? 'none' })
            continue
          }
          if (v in par) {
            found = [u, v]
            return true
          }
          if (go(v, u)) return true
          paint()
        }
        path.pop()
        fin.add(u)
        paint()
        t.step('leave', `${u} has no unexplored roads: return.`, { u, parent: p ?? 'none' })
        return false
      }
      for (const s of nodes) {
        if (s in par) continue
        if (go(s, null)) break
      }
      if (found) {
        const [u, v] = found
        paint()
        const cyc = [v]
        for (let x = u; x !== v; x = par[x]!) cyc.push(x)
        for (let i = 0; i < cyc.length; i++) {
          G.role(cyc[i], 'removed')
          G.edgeRole(cyc[i], cyc[(i + 1) % cyc.length], 'removed')
        }
        const loop = [v, ...cyc.slice(1).reverse(), v].join(' → ')
        t.step('cycle', `${u} sees ${v}: visited, and not ${u}'s parent. So there are two different routes between them, which make a cycle: ${loop}.`, { u, parent: par[u] ?? 'none' })
      } else {
        paint()
        t.step('none', `Every node was searched and no edge led back to a visited non-parent. No cycle: each component is a tree.`, { u: '–', parent: '–' })
      }
    })
  },
}

/* ───────────────────────── Cycle in a directed graph (three colours) ───────────────────────── */

export const gbCycleDirected: Algorithm = {
  id: 'gb-cycle-directed',
  title: 'Cycle in a directed graph: white, grey, black',
  blurb: 'Grey means "still on the DFS path". An edge into a grey node points back into the path: a cycle.',
  legend: { window: 'grey: on the current path', done: 'black: finished', active: 'current node', removed: 'cycle', compare: 'black: safe, skip' },
  inputs: [{ name: 'edges', label: 'Directed edges (A-B means A → B)', type: 'string', default: 'A-B B-C A-D D-C C-E E-F F-D', hint: EDGE_HINT }],
  random: () => ({ edges: randomEdges(rint(5, 7), rint(1, 3), { directed: true }) }),
  code: {
    pseudo: `
// colour: 0 white (unseen), 1 grey (on the path), 2 black (done)
function dfs(u)
  colour[u] ← grey                       // @grey
  for each v in adj[u]
    if colour[v] = grey: return true     // @cycle
    if colour[v] = black: continue       // @black
    if dfs(v): return true               // @go
  colour[u] ← black                      // @finish
  return false
// call dfs(s) for every white s          @none`,
    cpp: `vector<int> colour;   // 0 white, 1 grey, 2 black
bool dfs(int u) {
    colour[u] = 1;                                // @grey
    for (int v : adj[u]) {
        if (colour[v] == 1) return true;          // @cycle
        if (colour[v] == 2) continue;             // @black
        if (dfs(v)) return true;                  // @go
    }
    colour[u] = 2;                                // @finish
    return false;
}
// for every s with colour 0: if (dfs(s)) ...     @none`,
    java: `int[] colour;   // 0 white, 1 grey, 2 black
boolean dfs(int u) {
    colour[u] = 1;                                // @grey
    for (int v : adj.get(u)) {
        if (colour[v] == 1) return true;          // @cycle
        if (colour[v] == 2) continue;             // @black
        if (dfs(v)) return true;                  // @go
    }
    colour[u] = 2;                                // @finish
    return false;
}
// for every s with colour 0: if (dfs(s)) ...     @none`,
    python: `def dfs(u):  # colour: 0 white, 1 grey, 2 black
    colour[u] = 1                    # @grey
    for v in adj[u]:
        if colour[v] == 1:
            return True              # @cycle
        if colour[v] == 2:
            continue                 # @black
        if dfs(v):
            return True              # @go
    colour[u] = 2                    # @finish
    return False
# for every s with colour 0: dfs(s)  @none`,
    js: `function dfs(u) {   // colour: 0 white, 1 grey, 2 black
  colour[u] = 1;                                // @grey
  for (const v of adj[u]) {
    if (colour[v] === 1) return true;           // @cycle
    if (colour[v] === 2) continue;              // @black
    if (dfs(v)) return true;                    // @go
  }
  colour[u] = 2;                                // @finish
  return false;
}
// for every s with colour 0: dfs(s)            @none`,
    c: `int dfs(int u) {   /* colour: 0 white, 1 grey, 2 black; adj in start/to */
    colour[u] = 1;                                // @grey
    for (int k = start[u]; k < start[u + 1]; k++) {
        int v = to[k];
        if (colour[v] == 1) return 1;             // @cycle
        if (colour[v] == 2) continue;             // @black
        if (dfs(v)) return 1;                     // @go
    }
    colour[u] = 2;                                // @finish
    return 0;
}
// for every s with colour 0: if (dfs(s)) ...     @none`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, true)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'directed graph', directed: true })
      const colour: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      const path: string[] = []
      const paint = () => {
        G.clear()
        for (const n of nodes) if (colour[n] === 2) G.role(n, 'done')
        for (const n of path) G.role(n, 'window')
        for (let i = 1; i < path.length; i++) G.edgeRole(path[i - 1], path[i], 'window')
        if (path.length) G.role(path[path.length - 1], 'active')
      }
      const name = ['white', 'grey', 'black']
      let found = null as [string, string] | null
      const dfs = (u: string): boolean => {
        colour[u] = 1
        path.push(u)
        G.note(u, 'grey')
        paint()
        t.step('grey', `${u} turns grey: it is on the current path ${path.join(' → ')}.`, { u, path: path.join('→') })
        for (const v of adj.get(u)!) {
          if (colour[v] === 1) {
            found = [u, v]
            return true
          }
          if (colour[v] === 2) {
            paint()
            G.edgeRole(u, v, 'compare').role(v, 'compare')
            t.step('black', `${u} → ${v}, but ${v} is black: everything after ${v} is already known to be cycle-free. Skip.`, { u, path: path.join('→') })
            continue
          }
          paint()
          G.edgeRole(u, v, 'active')
          t.step('go', `${u} → ${v}, and ${v} is white: go deeper.`, { u, path: path.join('→') })
          if (dfs(v)) return true
          paint()
        }
        colour[u] = 2
        path.pop()
        G.note(u, 'black')
        paint()
        t.step('finish', `All of ${u}'s arrows are explored without a cycle: ${u} turns black and leaves the path.`, { u, path: path.join('→') || '–' })
        return false
      }
      for (const s of nodes) {
        if (colour[s] !== 0) continue
        if (dfs(s)) break
      }
      if (found) {
        const [u, v] = found
        paint()
        const cyc = path.slice(path.indexOf(v))
        for (let i = 0; i < cyc.length; i++) {
          G.role(cyc[i], 'removed')
          G.edgeRole(cyc[i], cyc[(i + 1) % cyc.length], 'removed')
        }
        t.step('cycle', `${u} → ${v}, and ${v} is grey (${name[1]}: still on the path). The arrow points back into the path, so ${cyc.join(' → ')} → ${v} is a cycle.`, { u, path: path.join('→') })
      } else {
        paint()
        t.step('none', `Every node turned black and no arrow ever pointed at a grey node: the graph has no cycle (it is a DAG).`, { u: '–', path: '–' })
      }
    })
  },
}

export const algorithms2: Algorithm[] = [gbBfsPath, gbDfs, gbDfsIter, gbComponents, gbCycleUndirected, gbCycleDirected]

