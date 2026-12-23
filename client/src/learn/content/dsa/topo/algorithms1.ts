import { trace } from '../../../engine/tracer'
import type { Algorithm, GraphEdge } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { adjacency, byName, needNode, parseEdges, randomEdges } from '../graph-basics/kit'

/*
 * Topological sort — part 1: DAGs, checking an order, why a DAG always has a
 * start, and Kahn's algorithm (queue, smallest-first, and on a cycle).
 */

const ARROW_HINT = 'Arrows like A-C B-C (A-C means A comes before C)'

/** A random DAG on lettered nodes whose letters don't give the order away. */
export function randomDag(n: number, extra: number): string {
  const text = randomEdges(n, extra, { dag: true })
  const letters = 'ABCDEFGHIJKL'.slice(0, n).split('')
  const shuffled = [...letters].sort(() => Math.random() - 0.5)
  const map = Object.fromEntries(letters.map((l, i) => [l, shuffled[i]]))
  return text.split(' ').map((tok) => tok.split('-').map((x) => map[x]).join('-')).join(' ')
}

/* ───────────────────────── Is this order valid? ───────────────────────── */

export const topoOrderCheck: Algorithm = {
  id: 'topo-order-check',
  title: 'Checking a topological order',
  blurb: 'Write down where each task sits, then make sure every arrow points forward.',
  legend: { active: 'arrow being checked', done: 'points forward', removed: 'points backwards' },
  inputs: [
    { name: 'edges', label: 'Arrows', type: 'string', default: 'A-C B-C B-D C-E D-E E-F', hint: ARROW_HINT },
    { name: 'order', label: 'Proposed order', type: 'string', default: 'B A D C E F', hint: 'Every node once, first task first' },
  ],
  random: () => {
    const edges = randomDag(rint(5, 7), rint(1, 3))
    const { nodes } = parseEdges(edges)
    return { edges, order: [...nodes].sort(() => Math.random() - 0.5).join(' ') }
  },
  code: {
    pseudo: `
function isTopoOrder(order, arrows)
  for i from 0 to n − 1
    pos[order[i]] ← i                   // @pos
  for each arrow (u, v) in arrows        // @arrow
    if pos[u] > pos[v]
      return false                       // @bad
  return true                            // @done`,
    cpp: `bool isTopoOrder(const vector<int>& order, const vector<pair<int,int>>& arrows) {
    vector<int> pos(order.size());
    for (int i = 0; i < (int)order.size(); i++)
        pos[order[i]] = i;                        // @pos
    for (auto [u, v] : arrows) {                  // @arrow
        if (pos[u] > pos[v]) return false;        // @bad
    }
    return true;                                  // @done
}`,
    java: `boolean isTopoOrder(int[] order, int[][] arrows) {
    int[] pos = new int[order.length];
    for (int i = 0; i < order.length; i++)
        pos[order[i]] = i;                        // @pos
    for (int[] a : arrows) {                      // @arrow
        if (pos[a[0]] > pos[a[1]]) return false;  // @bad
    }
    return true;                                  // @done
}`,
    python: `def is_topo_order(order, arrows):
    pos = [0] * len(order)
    for i, x in enumerate(order):
        pos[x] = i                   # @pos
    for u, v in arrows:              # @arrow
        if pos[u] > pos[v]:
            return False             # @bad
    return True                      # @done`,
    js: `function isTopoOrder(order, arrows) {
  const pos = new Array(order.length);
  order.forEach((x, i) => {
    pos[x] = i;                       // @pos
  });
  for (const [u, v] of arrows) {      // @arrow
    if (pos[u] > pos[v]) return false; // @bad
  }
  return true;                        // @done
}`,
    c: `int isTopoOrder(int n, const int *order, int m, int arrows[][2]) {
    int *pos = malloc(n * sizeof(int)), ok = 1;
    for (int i = 0; i < n; i++)
        pos[order[i]] = i;                        // @pos
    for (int i = 0; i < m && ok; i++) {           // @arrow
        if (pos[arrows[i][0]] > pos[arrows[i][1]]) ok = 0;   // @bad
    }
    free(pos);
    return ok;                                    // @done
}`,
  },
  run: ({ edges, order }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const ord = String(order).trim().toUpperCase().split(/[\s,]+/).filter(Boolean)
    if (ord.length !== nodes.length || new Set(ord).size !== ord.length || ord.some((x) => !nodes.includes(x)))
      throw new Error(`The order must list every node exactly once: ${[...nodes].sort(byName).join(', ')}.`)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'tasks and rules', directed: true })
      const A = t.array('order', ord, { label: 'proposed order (position 0 first)' })
      const pos: Record<string, number> = {}
      ord.forEach((x, i) => {
        pos[x] = i
        G.note(x, `pos ${i}`)
      })
      t.step('pos', `Write down each task's position: ${ord.map((x, i) => `${x}=${i}`).join(', ')}. Now every arrow can be checked with one comparison.`, { arrows: E.length, checked: 0 })
      let checked = 0
      for (const e of E) {
        const ok = pos[e.from] < pos[e.to]
        G.edgeRole(e.from, e.to, 'active').role(e.from, 'compare').role(e.to, 'compare')
        A.ptr('u', pos[e.from]).ptr('v', pos[e.to])
        t.step('arrow', `Arrow ${e.from}→${e.to}: ${e.from} sits at ${pos[e.from]}, ${e.to} at ${pos[e.to]}. ${ok ? `${pos[e.from]} < ${pos[e.to]}, so it points forward.` : `${pos[e.from]} > ${pos[e.to]}: ${e.to} would be done before ${e.from}.`}`, { arrows: E.length, checked })
        if (!ok) {
          G.clear().edgeRole(e.from, e.to, 'removed').role(e.to, 'removed')
          A.clear().role(pos[e.to], 'removed')
          t.step('bad', `Rule ${e.from} before ${e.to} is broken, so this is not a topological order. One backward arrow is enough to reject it.`, { arrows: E.length, checked })
          return
        }
        checked++
        G.clear().edgeRole(e.from, e.to, 'done')
        A.ptr('u', null).ptr('v', null)
      }
      for (const e of E) G.edgeRole(e.from, e.to, 'done')
      A.clear()
      for (let i = 0; i < ord.length; i++) A.role(i, 'done')
      t.step('done', `All ${E.length} arrows point forward, so ${ord.join(' ')} is a valid topological order. Lined up left to right, every arrow goes left to right.`, { arrows: E.length, checked })
    })
  },
}

/* ───────────────────────── Every walk ends: why a DAG has a sink ───────────────────────── */

export const topoSinkWalk: Algorithm = {
  id: 'topo-sink-walk',
  title: 'Follow the arrows until you stop',
  blurb: 'In a DAG a walk can never come back, so it must stop at a node with no way out. If it ever comes back, you have found a cycle.',
  legend: { active: 'where the walk is', done: 'already walked', pivot: 'seen twice: a cycle' },
  inputs: [
    { name: 'edges', label: 'Arrows', type: 'string', default: 'A-B A-D B-C D-C C-E D-F F-E', hint: ARROW_HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: Math.random() < 0.7 ? randomDag(rint(5, 7), rint(1, 3)) : randomEdges(rint(5, 6), rint(2, 3), { directed: true }), start: 'A' }),
  code: {
    pseudo: `
function walk(adj, s)
  u ← s; seen ← {s}                      // @start
  while adj[u] is not empty
    u ← first(adj[u])                    // @step
    if u in seen
      return "cycle through " + u        // @cycle
    seen.add(u)
  return "stopped at sink " + u          // @sink`,
    cpp: `string walk(const vector<vector<int>>& adj, int s) {
    int u = s;
    vector<bool> seen(adj.size(), false);
    seen[s] = true;                               // @start
    while (!adj[u].empty()) {
        u = adj[u][0];                            // @step
        if (seen[u]) return "cycle";              // @cycle
        seen[u] = true;
    }
    return "sink " + to_string(u);                // @sink
}`,
    java: `String walk(List<List<Integer>> adj, int s) {
    int u = s;
    boolean[] seen = new boolean[adj.size()];
    seen[s] = true;                               // @start
    while (!adj.get(u).isEmpty()) {
        u = adj.get(u).get(0);                    // @step
        if (seen[u]) return "cycle";              // @cycle
        seen[u] = true;
    }
    return "sink " + u;                           // @sink
}`,
    python: `def walk(adj, s):
    u, seen = s, {s}                 # @start
    while adj[u]:
        u = adj[u][0]                # @step
        if u in seen:
            return 'cycle'           # @cycle
        seen.add(u)
    return f'sink {u}'               # @sink`,
    js: `function walk(adj, s) {
  let u = s;
  const seen = new Set([s]);          // @start
  while (adj[u].length) {
    u = adj[u][0];                    // @step
    if (seen.has(u)) return 'cycle';  // @cycle
    seen.add(u);
  }
  return 'sink ' + u;                 // @sink
}`,
    c: `/* returns the sink reached, or -1 if the walk comes back (a cycle) */
int walk(int n, const int *start, const int *to, int s) {
    char *seen = calloc(n, 1);
    int u = s, res;
    seen[s] = 1;                                  // @start
    for (;;) {
        if (start[u] == start[u + 1]) { res = u; break; }   // @sink
        u = to[start[u]];                         // @step
        if (seen[u]) { res = -1; break; }         // @cycle
        seen[u] = 1;
    }
    free(seen);
    return res;
}`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const s = needNode(nodes, start)
    const adj = adjacency(nodes, E, true)
    for (const l of adj.values()) l.sort(byName)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'arrows (always take the first, alphabetically)', directed: true })
      const P = t.array('path', [s], { label: 'walk so far' })
      const seen = new Set([s])
      const path = [s]
      G.role(s, 'active')
      t.step('start', `Start at ${s}. Each step follows ${s}'s first arrow, alphabetically.`, { u: s, steps: 0 })
      let u = s
      while (adj.get(u)!.length) {
        const v = adj.get(u)![0]
        G.clear()
        for (const x of path) G.role(x, 'done')
        for (let i = 1; i < path.length; i++) G.edgeRole(path[i - 1], path[i], 'done')
        if (seen.has(v)) {
          G.edgeRole(u, v, 'removed').role(v, 'pivot')
          const from = path.indexOf(v)
          for (let i = from + 1; i < path.length; i++) G.edgeRole(path[i - 1], path[i], 'removed')
          P.push(v)
          P.role(from, 'pivot').role(path.length, 'pivot')
          t.step('cycle', `${u}→${v} leads back to ${v}, which the walk has already visited. ${path.slice(from).join('→')}→${v} is a cycle, so this graph is not a DAG and has no topological order.`, { u: v, steps: path.length })
          return
        }
        seen.add(v)
        path.push(v)
        P.push(v)
        G.edgeRole(u, v, 'active').role(v, 'active')
        u = v
        t.step('step', `Follow ${path[path.length - 2]}→${v}. ${v} is new; the walk has visited ${path.length} nodes.`, { u, steps: path.length - 1 })
      }
      G.clear()
      for (const x of path) G.role(x, 'done')
      for (let i = 1; i < path.length; i++) G.edgeRole(path[i - 1], path[i], 'done')
      G.role(u, 'best')
      P.role(path.length - 1, 'found')
      t.step('sink', `${u} has no arrow out: the walk stops at a sink after ${path.length - 1} steps. In a DAG this always happens within n − 1 steps, because no node can repeat. Turn every arrow around and the same walk finds a source.`, { u, steps: path.length - 1 })
    })
  },
}

/* ───────────────────────── Kahn's algorithm ───────────────────────── */

const KAHN_CODE = {
  pseudo: `
function kahn(n, adj)
  indeg[v] ← number of arrows into v     // @count
  queue ← every v with indeg[v] = 0      // @seed
  order ← []
  while queue is not empty
    u ← queue.popFront()
    order.append(u)                      // @pop
    for each v in adj[u]
      indeg[v] ← indeg[v] − 1            // @lower
      if indeg[v] = 0
        queue.pushBack(v)                // @push
  if size(order) < n
    report a cycle                       // @cycle
  return order                           // @done`,
  cpp: `vector<int> kahn(int n, const vector<vector<int>>& adj) {
    vector<int> indeg(n, 0), order;
    for (int u = 0; u < n; u++)
        for (int v : adj[u]) indeg[v]++;          // @count
    queue<int> q;
    for (int v = 0; v < n; v++)
        if (indeg[v] == 0) q.push(v);             // @seed
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);                       // @pop
        for (int v : adj[u]) {
            indeg[v]--;                           // @lower
            if (indeg[v] == 0) q.push(v);         // @push
        }
    }
    if ((int)order.size() < n) return {};         // @cycle
    return order;                                 // @done
}`,
  java: `List<Integer> kahn(int n, List<List<Integer>> adj) {
    int[] indeg = new int[n];
    for (int u = 0; u < n; u++)
        for (int v : adj.get(u)) indeg[v]++;      // @count
    ArrayDeque<Integer> q = new ArrayDeque<>();
    for (int v = 0; v < n; v++)
        if (indeg[v] == 0) q.add(v);              // @seed
    List<Integer> order = new ArrayList<>();
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);                             // @pop
        for (int v : adj.get(u)) {
            indeg[v]--;                           // @lower
            if (indeg[v] == 0) q.add(v);          // @push
        }
    }
    if (order.size() < n) return null;            // @cycle
    return order;                                 // @done
}`,
  python: `from collections import deque

def kahn(n, adj):
    indeg = [0] * n
    for u in range(n):
        for v in adj[u]:
            indeg[v] += 1            # @count
    q = deque(v for v in range(n) if indeg[v] == 0)   # @seed
    order = []
    while q:
        u = q.popleft()
        order.append(u)              # @pop
        for v in adj[u]:
            indeg[v] -= 1            # @lower
            if indeg[v] == 0:
                q.append(v)          # @push
    if len(order) < n:
        return None                  # @cycle
    return order                     # @done`,
  js: `function kahn(n, adj) {
  const indeg = new Array(n).fill(0);
  for (let u = 0; u < n; u++)
    for (const v of adj[u]) indeg[v]++;   // @count
  const q = [];
  for (let v = 0; v < n; v++)
    if (indeg[v] === 0) q.push(v);    // @seed
  const order = [];
  for (let head = 0; head < q.length; head++) {
    const u = q[head];
    order.push(u);                    // @pop
    for (const v of adj[u]) {
      indeg[v]--;                     // @lower
      if (indeg[v] === 0) q.push(v);  // @push
    }
  }
  if (order.length < n) return null;  // @cycle
  return order;                       // @done
}`,
  c: `/* neighbours of u are to[start[u] .. start[u+1]-1]; returns how many were ordered */
int kahn(int n, const int *start, const int *to, int *order) {
    int *indeg = calloc(n, sizeof(int)), head = 0, tail = 0;
    for (int k = 0; k < start[n]; k++) indeg[to[k]]++;   // @count
    for (int v = 0; v < n; v++)
        if (indeg[v] == 0) order[tail++] = v;     // @seed
    while (head < tail) {
        int u = order[head++];                    // @pop
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            indeg[v]--;                           // @lower
            if (indeg[v] == 0) order[tail++] = v; // @push
        }
    }
    free(indeg);
    if (tail < n) return -1;                      // @cycle
    return tail;                                  // @done
}`,
}

const KAHN_HEAP_CODE = {
  pseudo: `
function smallestOrder(n, adj)
  indeg[v] ← number of arrows into v     // @count
  heap ← min-heap of every v with indeg[v] = 0   // @seed
  order ← []
  while heap is not empty
    u ← heap.popMin()
    order.append(u)                      // @pop
    for each v in adj[u]
      indeg[v] ← indeg[v] − 1            // @lower
      if indeg[v] = 0
        heap.push(v)                     // @push
  if size(order) < n
    report a cycle                       // @cycle
  return order                           // @done`,
  cpp: `vector<int> smallestOrder(int n, const vector<vector<int>>& adj) {
    vector<int> indeg(n, 0), order;
    for (int u = 0; u < n; u++)
        for (int v : adj[u]) indeg[v]++;          // @count
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int v = 0; v < n; v++)
        if (indeg[v] == 0) pq.push(v);            // @seed
    while (!pq.empty()) {
        int u = pq.top(); pq.pop();
        order.push_back(u);                       // @pop
        for (int v : adj[u]) {
            indeg[v]--;                           // @lower
            if (indeg[v] == 0) pq.push(v);        // @push
        }
    }
    if ((int)order.size() < n) return {};         // @cycle
    return order;                                 // @done
}`,
  java: `List<Integer> smallestOrder(int n, List<List<Integer>> adj) {
    int[] indeg = new int[n];
    for (int u = 0; u < n; u++)
        for (int v : adj.get(u)) indeg[v]++;      // @count
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int v = 0; v < n; v++)
        if (indeg[v] == 0) pq.add(v);             // @seed
    List<Integer> order = new ArrayList<>();
    while (!pq.isEmpty()) {
        int u = pq.poll();
        order.add(u);                             // @pop
        for (int v : adj.get(u)) {
            indeg[v]--;                           // @lower
            if (indeg[v] == 0) pq.add(v);         // @push
        }
    }
    if (order.size() < n) return null;            // @cycle
    return order;                                 // @done
}`,
  python: `import heapq

def smallest_order(n, adj):
    indeg = [0] * n
    for u in range(n):
        for v in adj[u]:
            indeg[v] += 1            # @count
    heap = [v for v in range(n) if indeg[v] == 0]
    heapq.heapify(heap)              # @seed
    order = []
    while heap:
        u = heapq.heappop(heap)
        order.append(u)              # @pop
        for v in adj[u]:
            indeg[v] -= 1            # @lower
            if indeg[v] == 0:
                heapq.heappush(heap, v)   # @push
    if len(order) < n:
        return None                  # @cycle
    return order                     # @done`,
  js: `// MinHeap: any binary heap with push / pop / size (JavaScript has none built in)
function smallestOrder(n, adj) {
  const indeg = new Array(n).fill(0);
  for (let u = 0; u < n; u++)
    for (const v of adj[u]) indeg[v]++;   // @count
  const heap = new MinHeap();
  for (let v = 0; v < n; v++)
    if (indeg[v] === 0) heap.push(v); // @seed
  const order = [];
  while (heap.size() > 0) {
    const u = heap.pop();
    order.push(u);                    // @pop
    for (const v of adj[u]) {
      indeg[v]--;                     // @lower
      if (indeg[v] === 0) heap.push(v); // @push
    }
  }
  if (order.length < n) return null;  // @cycle
  return order;                       // @done
}`,
  c: `/* heap_push / heap_pop: a binary min-heap of ints (see the judged solution) */
int smallestOrder(int n, const int *start, const int *to, int *order) {
    int *indeg = calloc(n, sizeof(int)), k = 0;
    for (int e = 0; e < start[n]; e++) indeg[to[e]]++;   // @count
    for (int v = 0; v < n; v++)
        if (indeg[v] == 0) heap_push(v);          // @seed
    while (heap_size() > 0) {
        int u = heap_pop();
        order[k++] = u;                           // @pop
        for (int e = start[u]; e < start[u + 1]; e++) {
            int v = to[e];
            indeg[v]--;                           // @lower
            if (indeg[v] == 0) heap_push(v);      // @push
        }
    }
    free(indeg);
    if (k < n) return -1;                         // @cycle
    return k;                                     // @done
}`,
}

/** Kahn's algorithm, traced. `heap` keeps the free nodes sorted and always takes the smallest. */
function kahnTrace(nodes: string[], E: GraphEdge[], heap: boolean) {
  const adj = adjacency(nodes, E, true)
  for (const l of adj.values()) l.sort(byName)
  return trace((t) => {
    const G = t.graph('g', nodes, E, { label: 'tasks (an arrow means "before")', directed: true })
    const D = t.grid('in', [nodes.map(() => 0 as number)], { label: 'arrows still coming in', colLabels: nodes })
    const Q = heap ? null : t.queue('q', 'queue of free tasks')
    const H = heap ? t.array('free', [], { label: 'free tasks, smallest first' }) : null
    const O = t.array('order', [], { label: 'order' })
    const indeg: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
    for (const e of E) indeg[e.to]++
    nodes.forEach((n, i) => {
      D.set(0, i, indeg[n])
      G.note(n, `in ${indeg[n]}`)
    })
    const done = new Set<string>()
    const paint = () => {
      G.clear()
      for (const x of done) G.role(x, 'done')
      for (const e of E) if (done.has(e.from)) G.edgeRole(e.from, e.to, 'dim')
      D.clear()
      O.clear()
    }
    t.step('count', `Count the arrows coming into each task: ${nodes.map((n) => `${n} ${indeg[n]}`).join(', ')}. A task with 0 is waiting for nothing.`, { u: '–', ordered: 0, free: 0 })
    let free = nodes.filter((n) => indeg[n] === 0)
    if (heap) free.sort(byName)
    for (const x of free) {
      if (Q) Q.push(x)
      else H!.push(x)
    }
    paint()
    for (const x of free) G.role(x, 'found')
    t.step('seed', free.length ? `${free.join(', ')} ${free.length === 1 ? 'has' : 'have'} nothing coming in, so ${free.length === 1 ? 'it goes' : 'they go'} into the ${heap ? 'free list' : 'queue'}.` : 'Every task has an arrow coming in, so nothing can start: the rules contain a cycle.', { u: '–', ordered: 0, free: free.length })
    const order: string[] = []
    while (free.length) {
      const u = free.shift()!
      if (Q) Q.pop()
      else H!.remove(0)
      order.push(u)
      done.add(u)
      O.push(u)
      paint()
      for (const x of free) G.role(x, 'found')
      G.role(u, 'active')
      O.role(order.length - 1, 'new')
      t.step('pop', `Take ${u}${heap ? ', the smallest free task,' : ' from the front'} and write it next in the order. Everything it needed is already written. Now cross out its arrows: ${adj.get(u)!.map((v) => `${u}→${v}`).join(', ') || 'it has none'}.`, { u, ordered: order.length, free: free.length })
      for (const v of adj.get(u)!) {
        indeg[v]--
        const i = nodes.indexOf(v)
        D.set(0, i, indeg[v])
        G.note(v, `in ${indeg[v]}`)
        paint()
        for (const x of free) G.role(x, 'found')
        G.role(u, 'active').edgeRole(u, v, 'active').role(v, 'compare')
        D.role(0, i, 'write')
        t.step('lower', `${u} is done, so ${v} waits for one task fewer: ${indeg[v] + 1} − 1 = ${indeg[v]}.`, { u, ordered: order.length, free: free.length })
        if (indeg[v] === 0) {
          free.push(v)
          if (heap) free.sort(byName)
          if (Q) Q.push(v)
          else {
            H!.insert(free.indexOf(v), v)
          }
          paint()
          for (const x of free) G.role(x, 'found')
          G.role(u, 'active').role(v, 'new')
          t.step('push', `${v} has nothing left to wait for. It becomes free and joins the ${heap ? `free list in its sorted place (${free.join(', ')})` : 'back of the queue'}.`, { u, ordered: order.length, free: free.length })
        }
      }
    }
    paint()
    if (order.length < nodes.length) {
      const stuck = nodes.filter((n) => !done.has(n))
      for (const x of stuck) G.role(x, 'dim')
      for (const e of E) if (!done.has(e.from) && !done.has(e.to)) G.edgeRole(e.from, e.to, 'removed')
      G.role(stuck[0], 'removed')
      t.step('cycle', `The ${heap ? 'free list' : 'queue'} is empty, but ${stuck.join(', ')} ${stuck.length === 1 ? 'is' : 'are'} still waiting. They sit on a cycle, or wait for a task that does, so none of them can ever become free. Only ${order.length} of ${nodes.length} tasks could be ordered.`, { u: '–', ordered: order.length, free: 0 })
      return
    }
    for (let i = 0; i < order.length; i++) O.role(i, 'done')
    t.step('done', `All ${nodes.length} tasks are written: ${order.join(' ')}. Every arrow points forward in this order, because a task was written only after everything pointing into it.${heap ? ' Taking the smallest free task each time makes it the smallest such order.' : ''}`, { u: '–', ordered: order.length, free: 0 })
  })
}

export const topoKahn: Algorithm = {
  id: 'topo-kahn',
  title: "Kahn's algorithm",
  blurb: 'Start with the tasks that wait for nothing. Each time you finish one, cross out its arrows; tasks that now wait for nothing join the queue.',
  legend: { active: 'task being written', compare: 'loses an arrow', new: 'just became free', found: 'free, waiting in the queue', done: 'written' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: 'D-B A-B A-C B-E C-E E-F', hint: ARROW_HINT }],
  random: () => ({ edges: randomDag(rint(5, 8), rint(1, 4)) }),
  code: KAHN_CODE,
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    return kahnTrace(nodes, E, false)
  },
}

export const topoKahnHeap: Algorithm = {
  id: 'topo-kahn-heap',
  title: 'The smallest order: Kahn with a min-heap',
  blurb: 'When several tasks are free, always take the smallest. The result is the alphabetically smallest valid order.',
  legend: { active: 'task being written', compare: 'loses an arrow', new: 'just became free', found: 'free', done: 'written' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: 'D-A C-A C-B E-B A-F B-F', hint: ARROW_HINT }],
  random: () => ({ edges: randomDag(rint(5, 8), rint(1, 3)) }),
  code: KAHN_HEAP_CODE,
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    return kahnTrace(nodes, E, true)
  },
}

export const topoKahnCycle: Algorithm = {
  id: 'topo-kahn-cycle',
  title: "Kahn's algorithm meets a cycle",
  blurb: 'Tasks on a cycle wait for each other forever, so they never become free. Fewer than n tasks come out: that is the cycle test.',
  legend: { active: 'task being written', compare: 'loses an arrow', new: 'just became free', found: 'free', done: 'written', removed: 'stuck' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: 'A-B B-C C-D D-B C-E A-F', hint: ARROW_HINT }],
  random: () => {
    const n = rint(5, 7)
    const base = randomDag(n, rint(0, 2)).split(' ')
    const L = 'ABCDEFG'.slice(0, n).split('').sort(() => Math.random() - 0.5)
    const loop = [`${L[0]}-${L[1]}`, `${L[1]}-${L[2]}`, `${L[2]}-${L[0]}`]
    const keys = new Set(loop.concat(loop.map((x) => x.split('-').reverse().join('-'))))
    return { edges: [...base.filter((x) => !keys.has(x)), ...loop].join(' ') }
  },
  code: KAHN_CODE,
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    return kahnTrace(nodes, E, false)
  },
}

export const algorithms1: Algorithm[] = [topoOrderCheck, topoSinkWalk, topoKahn, topoKahnHeap, topoKahnCycle]
