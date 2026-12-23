import { trace } from '../../../engine/tracer'
import type { Algorithm, GraphEdge } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { adjacency, byName, needNode, parseEdges, wadjacency } from '../graph-basics/kit'
import { randomDag } from './algorithms1'

/*
 * Topological sort — part 3: dynamic programming over a DAG (longest path,
 * counting paths, shortest paths with negative weights) and the alien
 * dictionary.
 */

const ARROW_HINT = 'Arrows like A-C B-C (A-C means A comes before C)'

/** Kahn's order, or an error the learner can act on. */
function topoOf(nodes: string[], E: GraphEdge[]): string[] {
  const adj = adjacency(nodes, E, true)
  for (const l of adj.values()) l.sort(byName)
  const indeg: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
  for (const e of E) indeg[e.to]++
  const order = nodes.filter((n) => indeg[n] === 0).sort(byName)
  for (let i = 0; i < order.length; i++) for (const v of adj.get(order[i])!) if (--indeg[v] === 0) order.push(v)
  if (order.length < nodes.length) throw new Error('These arrows contain a cycle, so there is no topological order. Remove an arrow.')
  return order
}

/* ───────────────────────── Longest path ───────────────────────── */

export const topoLongest: Algorithm = {
  id: 'topo-longest',
  title: 'Longest path in a DAG',
  blurb: 'Walk the nodes in topological order. Each arrow offers its end a chain one longer than its start; keep the best offer.',
  legend: { active: 'node being processed', compare: 'receives an offer', best: 'longest path', done: 'settled' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: 'A-B A-D B-C D-C C-E D-E E-F B-F', hint: ARROW_HINT }],
  random: () => ({ edges: randomDag(rint(5, 8), rint(2, 5)) }),
  code: {
    pseudo: `
function longestPath(n, adj)
  order ← topological order (Kahn)       // @order
  len[all] ← 0
  for each u in order                    // @visit
    for each v in adj[u]
      if len[u] + 1 > len[v]
        len[v] ← len[u] + 1; from[v] ← u // @relax
      else: keep len[v]                  // @keep
  return max(len)                        // @done`,
    cpp: `int longestPath(int n, const vector<vector<int>>& adj) {
    vector<int> order = kahn(n, adj);             // @order
    vector<int> len(n, 0), from(n, -1);
    for (int u : order) {                         // @visit
        for (int v : adj[u]) {
            if (len[u] + 1 > len[v]) {
                len[v] = len[u] + 1; from[v] = u; // @relax
            }                                     // @keep
        }
    }
    return *max_element(len.begin(), len.end());  // @done
}`,
    java: `int longestPath(int n, List<List<Integer>> adj) {
    List<Integer> order = kahn(n, adj);           // @order
    int[] len = new int[n], from = new int[n];
    Arrays.fill(from, -1);
    for (int u : order) {                         // @visit
        for (int v : adj.get(u)) {
            if (len[u] + 1 > len[v]) {
                len[v] = len[u] + 1; from[v] = u; // @relax
            }                                     // @keep
        }
    }
    return Arrays.stream(len).max().getAsInt();   // @done
}`,
    python: `def longest_path(n, adj):
    order = kahn(n, adj)             # @order
    length = [0] * n
    frm = [-1] * n
    for u in order:                  # @visit
        for v in adj[u]:
            if length[u] + 1 > length[v]:
                length[v] = length[u] + 1
                frm[v] = u           # @relax
            # otherwise v already has a longer chain   # @keep
    return max(length)               # @done`,
    js: `function longestPath(n, adj) {
  const order = kahn(n, adj);         // @order
  const len = new Array(n).fill(0), from = new Array(n).fill(-1);
  for (const u of order) {            // @visit
    for (const v of adj[u]) {
      if (len[u] + 1 > len[v]) {
        len[v] = len[u] + 1; from[v] = u;   // @relax
      }                               // @keep
    }
  }
  return Math.max(...len);            // @done
}`,
    c: `int longestPath(int n, const int *start, const int *to, const int *order, int *len, int *from) {
    /* order: a topological order from Kahn's algorithm */  // @order
    int best = 0;
    for (int i = 0; i < n; i++) { len[i] = 0; from[i] = -1; }
    for (int i = 0; i < n; i++) {
        int u = order[i];                         // @visit
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            if (len[u] + 1 > len[v]) {
                len[v] = len[u] + 1; from[v] = u; // @relax
            }                                     // @keep
        }
    }
    for (int i = 0; i < n; i++) if (len[i] > best) best = len[i];
    return best;                                  // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, true)
    for (const l of adj.values()) l.sort(byName)
    const order = topoOf(nodes, E)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'len = most arrows on a path ending here', directed: true })
      const O = t.array('order', order, { label: 'topological order' })
      const len: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      const from: Record<string, string | null> = Object.fromEntries(nodes.map((n) => [n, null]))
      const done = new Set<string>()
      for (const n of nodes) G.note(n, 'len 0')
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, 'done')
        for (const n of nodes) if (from[n]) G.edgeRole(from[n]!, n, 'found')
        O.clear()
      }
      t.step('order', `Line the nodes up in topological order: ${order.join(' ')}. Every arrow points right, so when a node's turn comes, all chains into it are known. Every node starts at 0.`, { u: '–', 'len[u]': '–' })
      order.forEach((u, i) => {
        done.add(u)
        paint()
        G.role(u, 'active')
        O.role(i, 'active')
        t.step('visit', `${u}'s value is final: the longest chain ending at ${u} has ${len[u]} arrow${len[u] === 1 ? '' : 's'}. ${adj.get(u)!.length ? `It offers ${len[u] + 1} to each node it points to.` : 'It points to nothing.'}`, { u, 'len[u]': len[u] })
        for (const v of adj.get(u)!) {
          const better = len[u] + 1 > len[v]
          const old = len[v]
          if (better) {
            len[v] = len[u] + 1
            from[v] = u
            G.note(v, `len ${len[v]}`)
          }
          paint()
          G.role(u, 'active').edgeRole(u, v, 'active').role(v, 'compare')
          O.role(i, 'active')
          if (better) t.step('relax', `${u}→${v}: ${len[u]} + 1 = ${len[v]} beats ${old}, so ${v} now ends a chain of ${len[v]}, arriving from ${u}.`, { u, 'len[u]': len[u] })
          else t.step('keep', `${u}→${v}: ${len[u]} + 1 = ${len[u] + 1} is not better than ${v}'s ${old}. Keep it.`, { u, 'len[u]': len[u] })
        }
      })
      paint()
      const end = nodes.reduce((b, n) => (len[n] > len[b] ? n : b), nodes[0])
      const path: string[] = []
      for (let x: string | null = end; x; x = from[x]) path.unshift(x)
      G.clear()
      for (const x of path) G.role(x, 'best')
      for (let i = 1; i < path.length; i++) G.edgeRole(path[i - 1], path[i], 'done')
      t.step('done', `The largest value is ${len[end]}, at ${end}. Following the "arrived from" links back gives the path ${path.join('→')}. In a general graph this problem is hard; in a DAG it takes one pass.`, { u: '–', 'len[u]': '–' })
    })
  },
}

/* ───────────────────────── Counting paths ───────────────────────── */

export const topoCountPaths: Algorithm = {
  id: 'topo-count-paths',
  title: 'Counting paths in a DAG',
  blurb: 'Every route to v arrives through one last arrow. So the routes to v add up the routes to each node pointing into it.',
  legend: { active: 'node passing on its count', compare: 'receives routes', done: 'settled', best: 'target' },
  inputs: [
    { name: 'edges', label: 'Arrows', type: 'string', default: 'S-A S-B A-C B-C A-D C-D C-T D-T', hint: ARROW_HINT },
    { name: 'from', label: 'From', type: 'string', default: 'S' },
    { name: 'to', label: 'To', type: 'string', default: 'T' },
  ],
  random: () => {
    const edges = randomDag(rint(5, 7), rint(3, 5))
    const order = topoOf(parseEdges(edges).nodes, parseEdges(edges).edges)
    return { edges, from: order[0], to: order[order.length - 1] }
  },
  code: {
    pseudo: `
function countPaths(n, adj, s, t)
  order ← topological order (Kahn)       // @order
  ways[all] ← 0; ways[s] ← 1
  for each u in order                    // @visit
    for each v in adj[u]
      ways[v] ← ways[v] + ways[u]        // @add
  return ways[t]                         // @done`,
    cpp: `long long countPaths(int n, const vector<vector<int>>& adj, int s, int t) {
    vector<int> order = kahn(n, adj);             // @order
    vector<long long> ways(n, 0);
    ways[s] = 1;
    for (int u : order)                           // @visit
        for (int v : adj[u])
            ways[v] = (ways[v] + ways[u]) % MOD;  // @add
    return ways[t];                               // @done
}`,
    java: `long countPaths(int n, List<List<Integer>> adj, int s, int t) {
    List<Integer> order = kahn(n, adj);           // @order
    long[] ways = new long[n];
    ways[s] = 1;
    for (int u : order)                           // @visit
        for (int v : adj.get(u))
            ways[v] = (ways[v] + ways[u]) % MOD;  // @add
    return ways[t];                               // @done
}`,
    python: `def count_paths(n, adj, s, t):
    order = kahn(n, adj)             # @order
    ways = [0] * n
    ways[s] = 1
    for u in order:                  # @visit
        for v in adj[u]:
            ways[v] = (ways[v] + ways[u]) % MOD   # @add
    return ways[t]                   # @done`,
    js: `function countPaths(n, adj, s, t) {
  const order = kahn(n, adj);         // @order
  const ways = new Array(n).fill(0);
  ways[s] = 1;
  for (const u of order)              // @visit
    for (const v of adj[u])
      ways[v] = (ways[v] + ways[u]) % MOD;   // @add
  return ways[t];                     // @done
}`,
    c: `long long countPaths(int n, const int *start, const int *to, const int *order, int s, int t) {
    /* order: a topological order from Kahn's algorithm */  // @order
    long long *ways = calloc(n, sizeof(long long)), res;
    ways[s] = 1;
    for (int i = 0; i < n; i++) {
        int u = order[i];                         // @visit
        for (int k = start[u]; k < start[u + 1]; k++)
            ways[to[k]] = (ways[to[k]] + ways[u]) % MOD;   // @add
    }
    res = ways[t];
    free(ways);
    return res;                                   // @done
}`,
  },
  run: ({ edges, from, to }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const s = needNode(nodes, from, 'From')
    const tt = needNode(nodes, to, 'To')
    const adj = adjacency(nodes, E, true)
    for (const l of adj.values()) l.sort(byName)
    const order = topoOf(nodes, E)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: `ways = routes from ${s}`, directed: true })
      const O = t.array('order', order, { label: 'topological order' })
      const ways: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      ways[s] = 1
      const done = new Set<string>()
      for (const n of nodes) G.note(n, `${ways[n]}`)
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, 'done')
        G.role(tt, 'best')
        O.clear()
      }
      paint()
      t.step('order', `Topological order: ${order.join(' ')}. ${s} has exactly 1 route to itself (stay put); every other node starts at 0.`, { u: '–', 'ways[u]': '–', [`ways[${tt}]`]: ways[tt] })
      order.forEach((u, i) => {
        done.add(u)
        paint()
        G.role(u, 'active')
        O.role(i, 'active')
        t.step('visit', ways[u] ? `${u} is settled with ${ways[u]} route${ways[u] === 1 ? '' : 's'} from ${s}. Each arrow out of ${u} extends all of them.` : `${u} has 0 routes from ${s}, so it passes on nothing.`, { u, 'ways[u]': ways[u], [`ways[${tt}]`]: ways[tt] })
        if (!ways[u]) return
        for (const v of adj.get(u)!) {
          ways[v] += ways[u]
          G.note(v, `${ways[v]}`)
          paint()
          G.role(u, 'active').edgeRole(u, v, 'active').role(v, 'compare')
          O.role(i, 'active')
          t.step('add', `${u}→${v}: every route to ${u} continues to ${v}. ${v} now has ${ways[v] - ways[u]} + ${ways[u]} = ${ways[v]}.`, { u, 'ways[u]': ways[u], [`ways[${tt}]`]: ways[tt] })
        }
      })
      paint()
      t.step('done', `${tt} collects ${ways[tt]} route${ways[tt] === 1 ? '' : 's'} from ${s}. Each route was counted once, by its last arrow. Big graphs give huge counts, so judges ask for the answer modulo 10⁹ + 7.`, { u: '–', 'ways[u]': '–', [`ways[${tt}]`]: ways[tt] })
    })
  },
}

/* ───────────────────────── Shortest paths with negative arrows ───────────────────────── */

export const topoDagShortest: Algorithm = {
  id: 'topo-dag-shortest',
  title: 'Shortest paths in a DAG (negative weights allowed)',
  blurb: 'Relax every arrow once, in topological order. No priority queue, no repeats, and negative weights are fine.',
  legend: { active: 'node being processed', compare: 'arrow being relaxed', done: 'distance final' },
  inputs: [
    { name: 'edges', label: 'Weighted arrows', type: 'string', default: 'S-A:4 S-B:2 B-A:-3 A-C:1 B-C:5 C-D:-2 A-D:6', hint: 'Like A-B:4 C-D:-2' },
    { name: 'start', label: 'Start', type: 'string', default: 'S' },
  ],
  random: () => {
    const text = randomDag(rint(5, 7), rint(2, 4))
    return { edges: text.split(' ').map((e) => `${e}:${rint(-4, 9)}`).join(' '), start: topoOf(parseEdges(text).nodes, parseEdges(text).edges)[0] }
  },
  code: {
    pseudo: `
function dagShortest(n, adj, s)
  order ← topological order (Kahn)       // @order
  dist[all] ← ∞; dist[s] ← 0
  for each u in order                    // @visit
    if dist[u] = ∞: continue
    for each (v, w) in adj[u]
      if dist[u] + w < dist[v]
        dist[v] ← dist[u] + w            // @relax
      else: keep dist[v]                 // @keep
  return dist                            // @done`,
    cpp: `vector<long long> dagShortest(int n, const vector<vector<pair<int,int>>>& adj, int s) {
    vector<int> order = kahn(n, adj);             // @order
    vector<long long> dist(n, LLONG_MAX);
    dist[s] = 0;
    for (int u : order) {                         // @visit
        if (dist[u] == LLONG_MAX) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v])
                dist[v] = dist[u] + w;            // @relax
        }                                         // @keep
    }
    return dist;                                  // @done
}`,
    java: `long[] dagShortest(int n, List<List<int[]>> adj, int s) {
    List<Integer> order = kahn(n, adj);           // @order
    long[] dist = new long[n];
    Arrays.fill(dist, Long.MAX_VALUE);
    dist[s] = 0;
    for (int u : order) {                         // @visit
        if (dist[u] == Long.MAX_VALUE) continue;
        for (int[] e : adj.get(u)) {
            if (dist[u] + e[1] < dist[e[0]])
                dist[e[0]] = dist[u] + e[1];      // @relax
        }                                         // @keep
    }
    return dist;                                  // @done
}`,
    python: `def dag_shortest(n, adj, s):
    order = kahn(n, adj)             # @order
    INF = float('inf')
    dist = [INF] * n
    dist[s] = 0
    for u in order:                  # @visit
        if dist[u] == INF:
            continue
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w   # @relax
            # otherwise keep dist[v]    # @keep
    return dist                      # @done`,
    js: `function dagShortest(n, adj, s) {
  const order = kahn(n, adj);         // @order
  const dist = new Array(n).fill(Infinity);
  dist[s] = 0;
  for (const u of order) {            // @visit
    if (dist[u] === Infinity) continue;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v])
        dist[v] = dist[u] + w;        // @relax
    }                                 // @keep
  }
  return dist;                        // @done
}`,
    c: `void dagShortest(int n, const int *start, const int *to, const long long *wt,
                 const int *order, int s, long long *dist) {
    /* order: a topological order from Kahn's algorithm */  // @order
    for (int i = 0; i < n; i++) dist[i] = LLONG_MAX;
    dist[s] = 0;
    for (int i = 0; i < n; i++) {
        int u = order[i];                         // @visit
        if (dist[u] == LLONG_MAX) continue;
        for (int k = start[u]; k < start[u + 1]; k++) {
            if (dist[u] + wt[k] < dist[to[k]])
                dist[to[k]] = dist[u] + wt[k];    // @relax
        }                                         // @keep
    }
}                                                 // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true })
    const s = needNode(nodes, start)
    const adj = wadjacency(nodes, E, true)
    for (const l of adj.values()) l.sort((a, b) => byName(a.to, b.to))
    const order = topoOf(nodes, E)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: `distance from ${s}`, directed: true })
      const O = t.array('order', order, { label: 'topological order' })
      const dist: Record<string, number> = {}
      dist[s] = 0
      const show = (n: string) => (dist[n] === undefined ? '∞' : String(dist[n]))
      for (const n of nodes) G.note(n, show(n))
      const done = new Set<string>()
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, 'done')
        O.clear()
      }
      t.step('order', `Topological order: ${order.join(' ')}. Start ${s} at 0 and everything else at ∞. Each arrow will be relaxed exactly once.`, { u: '–', 'dist[u]': '–' })
      order.forEach((u, i) => {
        done.add(u)
        paint()
        G.role(u, 'active')
        O.role(i, 'active')
        if (dist[u] === undefined) {
          G.role(u, 'dim')
          t.step('visit', `${u} can't be reached from ${s} (still ∞), so its arrows offer nothing.`, { u, 'dist[u]': '∞' })
          return
        }
        t.step('visit', `${u}'s distance ${dist[u]} is final: every arrow into ${u} came from a node earlier in the order, and those are all done.`, { u, 'dist[u]': dist[u] })
        for (const { to: v, w } of adj.get(u)!) {
          const cand = dist[u] + w
          const better = dist[v] === undefined || cand < dist[v]
          const old = show(v)
          if (better) {
            dist[v] = cand
            G.note(v, show(v))
          }
          paint()
          G.role(u, 'active').edgeRole(u, v, 'active').role(v, 'compare')
          O.role(i, 'active')
          if (better) t.step('relax', `${u}→${v} costs ${w}: ${dist[u]} + (${w}) = ${cand}, better than ${old}. ${v}'s distance becomes ${cand}.`, { u, 'dist[u]': dist[u] })
          else t.step('keep', `${u}→${v} costs ${w}: ${dist[u]} + (${w}) = ${cand}, not better than ${old}. Keep it.`, { u, 'dist[u]': dist[u] })
        }
      })
      paint()
      t.step('done', `Final distances: ${nodes.map((n) => `${n} ${show(n)}`).join(', ')}. Dijkstra could settle a node too early when a later negative arrow undercuts it; the topological order makes that impossible, in O(V + E).`, { u: '–', 'dist[u]': '–' })
    })
  },
}

/* ───────────────────────── Alien dictionary ───────────────────────── */

export const topoAlien: Algorithm = {
  id: 'topo-alien',
  title: 'The alien dictionary',
  blurb: 'Neighbouring words in a sorted list give one rule each: at the first letter where they differ, the upper letter comes first. Sort the rules.',
  legend: { active: 'letter pair being compared', new: 'new rule', removed: 'impossible', done: 'in the alphabet' },
  inputs: [{ name: 'words', label: 'Sorted words', type: 'string', default: 'wrt wrf er ett rftt', hint: 'Lowercase words, already sorted in the alien alphabet' }],
  random: () => {
    const pick = ['wrt wrf er ett rftt', 'baa abcd abca cab cad', 'caa aaa aab', 'zx zy yx yz xz', 'ab adc bc bca ca'][rint(0, 4)]
    return { words: pick }
  },
  code: {
    pseudo: `
function alienOrder(words)
  for each neighbouring pair (a, b)      // @pair
    i ← first position where a[i] ≠ b[i]
    if there is one
      add arrow a[i] → b[i]              // @rule
    else if a is longer than b
      return "impossible"                // @bad
  return topological order of the letters   // @done`,
    cpp: `string alienOrder(const vector<string>& w) {
    set<char> letters;
    for (auto& s : w) letters.insert(s.begin(), s.end());
    map<char, set<char>> adj;
    for (size_t i = 0; i + 1 < w.size(); i++) {   // @pair
        const string &a = w[i], &b = w[i + 1];
        size_t j = 0;
        while (j < a.size() && j < b.size() && a[j] == b[j]) j++;
        if (j < a.size() && j < b.size()) adj[a[j]].insert(b[j]);   // @rule
        else if (a.size() > b.size()) return "";  // @bad
    }
    return topoOrder(letters, adj);               // @done
}`,
    java: `String alienOrder(String[] w) {
    Map<Character, Set<Character>> adj = new TreeMap<>();
    for (String s : w) for (char c : s.toCharArray()) adj.putIfAbsent(c, new TreeSet<>());
    for (int i = 0; i + 1 < w.length; i++) {      // @pair
        String a = w[i], b = w[i + 1];
        int j = 0;
        while (j < a.length() && j < b.length() && a.charAt(j) == b.charAt(j)) j++;
        if (j < a.length() && j < b.length()) adj.get(a.charAt(j)).add(b.charAt(j));   // @rule
        else if (a.length() > b.length()) return "";   // @bad
    }
    return topoOrder(adj);                        // @done
}`,
    python: `def alien_order(words):
    adj = {c: set() for w in words for c in w}
    for a, b in zip(words, words[1:]):     # @pair
        for x, y in zip(a, b):
            if x != y:
                adj[x].add(y)        # @rule
                break
        else:
            if len(a) > len(b):
                return ''            # @bad
    return topo_order(adj)           # @done`,
    js: `function alienOrder(words) {
  const adj = new Map();
  for (const w of words) for (const c of w) if (!adj.has(c)) adj.set(c, new Set());
  for (let i = 0; i + 1 < words.length; i++) {   // @pair
    const a = words[i], b = words[i + 1];
    let j = 0;
    while (j < a.length && j < b.length && a[j] === b[j]) j++;
    if (j < a.length && j < b.length) adj.get(a[j]).add(b[j]);   // @rule
    else if (a.length > b.length) return '';   // @bad
  }
  return topoOrder(adj);              // @done
}`,
    c: `/* adj[x][y] = 1 means letter x comes before letter y */
int alienRules(int k, char **w, int adj[26][26]) {
    for (int i = 0; i + 1 < k; i++) {             // @pair
        const char *a = w[i], *b = w[i + 1];
        int j = 0;
        while (a[j] && b[j] && a[j] == b[j]) j++;
        if (a[j] && b[j]) adj[a[j] - 'a'][b[j] - 'a'] = 1;   // @rule
        else if (a[j]) return 0;                  // @bad
    }
    return 1;   /* then run Kahn's algorithm on the letters */   // @done
}`,
  },
  run: ({ words }) => {
    const W = String(words).trim().toLowerCase().split(/[\s,]+/).filter(Boolean)
    if (W.length < 2) throw new Error('Type at least two words.')
    if (W.length > 8) throw new Error('Keep it to 8 words so every step stays readable.')
    if (W.some((w) => !/^[a-z]{1,6}$/.test(w))) throw new Error('Use lowercase letters only, at most 6 per word.')
    const letters = [...new Set(W.join(''))].sort()
    if (letters.length > 10) throw new Error('Keep it to 10 different letters.')
    return trace((t) => {
      const G = t.graph('g', letters, [], { label: 'letters and the rules found', directed: true })
      const A = t.array('words', W, { label: 'the sorted word list' })
      const rules = new Set<string>()
      const ruleList: [string, string][] = []
      for (let i = 0; i + 1 < W.length; i++) {
        const a = W[i]
        const b = W[i + 1]
        let j = 0
        while (j < a.length && j < b.length && a[j] === b[j]) j++
        G.clear()
        A.clear().role(i, 'compare').role(i + 1, 'compare')
        if (j < a.length && j < b.length) {
          const x = a[j]
          const y = b[j]
          t.step('pair', `Compare "${a}" and "${b}": they first differ at position ${j}, ${a[j]} against ${b[j]}. Since "${a}" comes first, ${a[j]} must come before ${b[j]}.`, { pair: i + 1, rules: rules.size })
          const k = `${x}-${y}`
          if (!rules.has(k)) {
            rules.add(k)
            ruleList.push([x, y])
            G.addEdge(x, y)
          }
          G.clear().edgeRole(x, y, 'active').role(y, 'new')
          t.step('rule', `Rule ${a[j]} → ${b[j]}. Letters after the first difference tell us nothing: "${a}" is already before "${b}" because of position ${j}.`, { pair: i + 1, rules: rules.size })
        } else {
          if (a.length > b.length) {
            A.clear().role(i, 'removed')
            t.step('bad', `"${b}" is the start of "${a}" but comes after it. A word always comes before any longer word that starts with it, so no alphabet sorts this list.`, { pair: i + 1, rules: rules.size })
            return
          }
          t.step('pair', `"${a}" is the start of "${b}", which is already the right way round. No rule here.`, { pair: i + 1, rules: rules.size })
        }
      }
      // Kahn's algorithm on the letters, smallest first
      const L = letters
      const indeg: Record<string, number> = Object.fromEntries(L.map((l) => [l, 0]))
      for (const [, y] of ruleList) indeg[y]++
      const out: string[] = []
      const free = L.filter((l) => indeg[l] === 0)
      while (free.length) {
        free.sort()
        const u = free.shift()!
        out.push(u)
        for (const [x, y] of ruleList) if (x === u && --indeg[y] === 0) free.push(y)
      }
      G.clear()
      A.clear()
      if (out.length < L.length) {
        for (const l of L) if (!out.includes(l)) G.role(l, 'dim')
        G.role(L.find((l) => !out.includes(l))!, 'removed')
        t.step('done', `The rules contain a cycle (${L.filter((l) => !out.includes(l)).join(', ')} each need to come before another of them), so no alphabet works.`, { pair: W.length - 1, rules: rules.size })
        return
      }
      for (const l of out) G.role(l, 'done')
      t.step('done', `Run Kahn's algorithm on the ${rules.size} rules, taking the earliest English letter when several are free: ${out.join('')}. Letters with no rules can go anywhere; taking the smallest picks one answer.`, { pair: W.length - 1, rules: rules.size })
    })
  },
}

export const algorithms3: Algorithm[] = [topoLongest, topoCountPaths, topoDagShortest, topoAlien]
