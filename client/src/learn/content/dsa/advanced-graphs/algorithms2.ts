import { trace } from '../../../engine/tracer'
import type { Algorithm, GraphNode } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { byName, parseEdges } from '../graph-basics/kit'
import { circle } from '../shortest-paths/kit'
import { ARROW_HINT, ROAD_HINT, readArrows, readRoads } from './kit'

/*
 * Euler paths (the degree test and Hierholzer's walk) and bipartite matching
 * (Kuhn's augmenting paths and the König cover read off a maximum matching).
 */

const uk = (a: string, b: string) => [a, b].sort(byName).join('-')
const ek = (a: string, b: string) => `${a}-${b}`

/* ───────────────────────── Euler: the degree test ───────────────────────── */

export const agEulerDegrees: Algorithm = {
  id: 'ag-euler-degrees',
  title: 'Can you draw it without lifting the pen?',
  blurb: 'Every visit to a town uses one road in and one road out, so a walk that uses every road once needs even degrees everywhere, except at most two ends.',
  legend: { active: 'the town counted now', compare: 'its roads', pivot: 'odd degree', done: 'even degree' },
  inputs: [{ name: 'edges', label: 'Roads', type: 'string', default: 'A-B A-C B-C B-D C-D C-E D-E', hint: ROAD_HINT }],
  random: () => {
    const n = rint(5, 6)
    const ids = 'ABCDEF'.slice(0, n).split('')
    const keys = new Set<string>()
    const out: string[] = []
    for (let i = 1; i < n; i++) {
      const a = ids[rint(0, i - 1)]
      keys.add(uk(a, ids[i]))
      out.push(`${a}-${ids[i]}`)
    }
    for (let r = rint(1, 4); r > 0; r--) {
      const a = ids[rint(0, n - 1)]
      const b = ids[rint(0, n - 1)]
      if (a !== b && !keys.has(uk(a, b))) {
        keys.add(uk(a, b))
        out.push(`${a}-${b}`)
      }
    }
    return { edges: out.join(' ') }
  },
  code: {
    pseudo: `
function eulerKind(n, edges)
  for each road (u, v): deg[u]++, deg[v]++        // @degree
  if the towns with roads are not all joined: none
  odd ← number of towns with odd degree
  0 → circuit; 2 → path between the odd towns; else none   // @verdict`,
    cpp: `string eulerKind(int n, const vector<pair<int,int>>& roads) {
    vector<int> deg(n);
    for (auto [u, v] : roads) { deg[u]++; deg[v]++; }      // @degree
    if (!roadsConnected(n, roads)) return "none";
    int odd = 0;
    for (int d : deg) odd += d % 2;
    return odd == 0 ? "circuit" : odd == 2 ? "path" : "none";   // @verdict
}`,
    java: `String eulerKind(int n, int[][] roads) {
    int[] deg = new int[n];
    for (int[] r : roads) { deg[r[0]]++; deg[r[1]]++; }    // @degree
    if (!roadsConnected(n, roads)) return "none";
    int odd = 0;
    for (int d : deg) odd += d % 2;
    return odd == 0 ? "circuit" : odd == 2 ? "path" : "none";   // @verdict
}`,
    python: `def euler_kind(n, roads):
    deg = [0] * n
    for u, v in roads:
        deg[u] += 1; deg[v] += 1                 # @degree
    if not roads_connected(n, roads):
        return "none"
    odd = sum(d % 2 for d in deg)
    return {0: "circuit", 2: "path"}.get(odd, "none")   # @verdict`,
    js: `function eulerKind(n, roads) {
  const deg = new Array(n).fill(0);
  for (const [u, v] of roads) { deg[u]++; deg[v]++; }    // @degree
  if (!roadsConnected(n, roads)) return "none";
  const odd = deg.filter((d) => d % 2).length;
  return odd === 0 ? "circuit" : odd === 2 ? "path" : "none";   // @verdict
}`,
    c: `const char *eulerKind(int n, int m, const int ru[], const int rv[]) {
    int deg[MAXN] = {0};
    for (int i = 0; i < m; i++) { deg[ru[i]]++; deg[rv[i]]++; }   // @degree
    if (!roadsConnected(n, m, ru, rv)) return "none";
    int odd = 0;
    for (int i = 0; i < n; i++) odd += deg[i] % 2;
    return odd == 0 ? "circuit" : odd == 2 ? "path" : "none";   // @verdict
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E, adj } = readRoads(edges)
    const deg: Record<string, number> = Object.fromEntries(nodes.map((v) => [v, adj.get(v)!.length]))
    // Joined? Every town with a road must be reachable from the first such town.
    const withRoads = nodes.filter((v) => deg[v] > 0)
    const seen = new Set<string>(withRoads.slice(0, 1))
    const st = [...seen]
    while (st.length)
      for (const w of adj.get(st.pop()!)!)
        if (!seen.has(w)) {
          seen.add(w)
          st.push(w)
        }
    const joined = withRoads.every((v) => seen.has(v))
    return trace((t) => {
      const G = t.graph('g', circle(nodes, 36), E, { label: 'roads; each town shows its degree' })
      const counted: string[] = []
      const paint = () => {
        G.clear()
        for (const v of counted) G.role(v, deg[v] % 2 ? 'pivot' : 'done')
      }
      for (const v of nodes) {
        counted.push(v)
        G.note(v, `deg ${deg[v]}`)
        paint()
        G.role(v, 'active')
        for (const w of adj.get(v)!) G.edgeRole(v, w, 'compare')
        t.step('degree', `${v} has ${deg[v]} road${deg[v] === 1 ? '' : 's'}: ${deg[v] % 2 ? 'odd. A walk can pass through it only in in-out pairs, so one road is left over: the walk must start or end here.' : 'even. Every visit can use one road in and one out.'}`, { town: v, odd: counted.filter((x) => deg[x] % 2).length })
      }
      paint()
      const odd = nodes.filter((v) => deg[v] % 2)
      const msg = !joined
        ? 'Some roads are in a separate piece of the map, so no single walk can use them all, whatever the degrees.'
        : odd.length === 0
          ? 'Every degree is even and the map is joined: an Euler circuit exists. Start anywhere; the walk ends where it began.'
          : odd.length === 2
            ? `Exactly two odd towns, ${odd.join(' and ')}, and the map is joined: an Euler path exists. It must start at one and end at the other.`
            : `${odd.length} odd towns. Each odd town must be an end of the walk, and a walk has only two ends, so it is impossible.`
      t.step('verdict', msg, { town: '–', odd: odd.length })
    })
  },
}

/* ───────────────────────── Hierholzer's walk ───────────────────────── */

export const agHierholzer: Algorithm = {
  id: 'ag-hierholzer',
  title: 'Hierholzer: walk until stuck, then back up',
  blurb: 'Keep walking along unused arrows. When a town has none left, it is the last unused stop: write it down and step back. The list, read backwards, uses every arrow exactly once.',
  legend: { active: 'top of the stack', dim: 'arrow not used yet', new: 'just written to the path', compare: 'the arrow walked now' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: 'S-A A-B A-C C-D D-A', hint: ARROW_HINT }],
  random: () => {
    // A random Euler circuit: walk a random closed route that never repeats an arrow.
    const ids = 'ABCDEF'.slice(0, rint(4, 6)).split('')
    for (let tries = 0; tries < 50; tries++) {
      const used = new Set<string>()
      const route = [ids[0]]
      let u = ids[0]
      const len = rint(6, 9)
      for (let i = 0; i < len; i++) {
        const opts = ids.filter((v) => v !== u && !used.has(ek(u, v)) && !used.has(ek(v, u)))
        if (!opts.length) break
        const v = i === len - 1 && opts.includes(ids[0]) ? ids[0] : opts[rint(0, opts.length - 1)]
        used.add(ek(u, v))
        route.push(v)
        u = v
      }
      if (u === ids[0] && route.length >= 5) return { edges: route.slice(1).map((v, i) => `${route[i]}-${v}`).join(' ') }
    }
    return { edges: 'A-B B-C C-A A-D D-E E-A' }
  },
  code: {
    pseudo: `
function eulerPath(adj)
  start ← the town with out − in = 1, else any town with arrows   // @start
  stack ← [start]; path ← []
  while stack not empty
    u ← top of stack
    if u has an unused arrow u→v: use it, push v      // @walk
    else: pop u and append it to path                 // @stuck
  return path reversed                                // @done`,
    cpp: `// adj[u] is sorted largest first, so back() is the smallest unused arrow
vector<int> eulerPath(int start) {                        // @start
    vector<int> st = {start}, path;
    while (!st.empty()) {
        int u = st.back();
        if (!adj[u].empty()) {
            int v = adj[u].back(); adj[u].pop_back();
            st.push_back(v);                              // @walk
        } else {
            path.push_back(u); st.pop_back();             // @stuck
        }
    }
    reverse(path.begin(), path.end());
    return path;                                          // @done
}`,
    java: `// adj[u] is a deque sorted smallest first
List<Integer> eulerPath(int start) {                      // @start
    Deque<Integer> st = new ArrayDeque<>();
    List<Integer> path = new ArrayList<>();
    st.push(start);
    while (!st.isEmpty()) {
        int u = st.peek();
        if (!adj[u].isEmpty()) {
            st.push(adj[u].pollFirst());                  // @walk
        } else {
            path.add(st.pop());                           // @stuck
        }
    }
    Collections.reverse(path);
    return path;                                          // @done
}`,
    python: `def euler_path(adj, start):     # adj[u] sorted largest first   # @start
    st, path = [start], []
    while st:
        u = st[-1]
        if adj[u]:
            st.append(adj[u].pop())                       # @walk
        else:
            path.append(st.pop())                         # @stuck
    return path[::-1]                                     # @done`,
    js: `function eulerPath(adj, start) {   // adj[u] sorted largest first   // @start
  const st = [start], path = [];
  while (st.length) {
    const u = st[st.length - 1];
    if (adj[u].length) st.push(adj[u].pop());            // @walk
    else path.push(st.pop());                            // @stuck
  }
  return path.reverse();                                 // @done
}`,
    c: `/* adj in CSR with ptr[u] = next unused arrow of u */
int eulerPath(int start, int path[]) {                    // @start
    int top = 0, len = 0;
    st[top++] = start;
    while (top) {
        int u = st[top - 1];
        if (ptr[u] < startOf[u + 1]) {
            st[top++] = to[ptr[u]++];                     // @walk
        } else {
            path[len++] = st[--top];                      // @stuck
        }
    }
    for (int i = 0; i < len / 2; i++) { int x = path[i]; path[i] = path[len - 1 - i]; path[len - 1 - i] = x; }
    return len;                                           // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E, adj } = readArrows(edges, 8, 12)
    const outd: Record<string, number> = Object.fromEntries(nodes.map((v) => [v, 0]))
    const ind: Record<string, number> = Object.fromEntries(nodes.map((v) => [v, 0]))
    for (const e of E) {
      outd[e.from]++
      ind[e.to]++
    }
    const plus = nodes.filter((v) => outd[v] - ind[v] === 1)
    const minus = nodes.filter((v) => ind[v] - outd[v] === 1)
    const bad = nodes.filter((v) => Math.abs(outd[v] - ind[v]) > 1)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'arrows (smallest unused first)', directed: true })
      const S = t.stack('st', 'stack (the walk so far)')
      const P = t.array('path', [], { label: 'path, written backwards' })
      if (bad.length || plus.length > 1 || minus.length > 1 || plus.length !== minus.length) {
        t.step('start', `No Euler path: ${bad.length ? `${bad[0]} has out − in = ${outd[bad[0]] - ind[bad[0]]}` : 'more than one town has an extra arrow out or in'}. Every town except the two ends needs as many arrows in as out.`, { u: '–', used: 0 })
        t.step('done', 'Nothing to walk.', { u: '–', used: 0 })
        return
      }
      const start = plus[0] ?? [...nodes].sort(byName).find((v) => outd[v] > 0)!
      const left = new Map([...adj].map(([k, v]) => [k, [...v]]))
      const used = new Set<string>()
      const st = [start]
      const path: string[] = []
      S.push(start)
      const paint = (u: string | null) => {
        G.clear()
        P.clear()
        for (const e of E) G.edgeRole(e.from, e.to, used.has(ek(e.from, e.to)) ? null : 'dim')
        if (u) G.role(u, 'active')
      }
      paint(start)
      t.step('start', plus.length ? `${start} has one more arrow out than in, so the walk must start there (and end at ${minus[0]}).` : `Every town has as many arrows in as out: an Euler circuit, if all arrows are joined. Start at ${start}.`, { u: start, used: 0 })
      while (st.length) {
        const u = st[st.length - 1]
        const rest = left.get(u)!
        if (rest.length) {
          const v = rest.shift()!
          used.add(ek(u, v))
          st.push(v)
          S.push(v)
          paint(v)
          G.edgeRole(u, v, 'compare')
          t.step('walk', `${u} still has an unused arrow: take ${u}→${v} and push ${v}. ${used.size} of ${E.length} arrows used.`, { u: v, used: used.size })
        } else {
          st.pop()
          S.pop()
          path.push(u)
          P.push(u)
          paint(st[st.length - 1] ?? null)
          P.role(path.length - 1, 'new')
          t.step('stuck', `${u} has no unused arrow left, so nothing more can come after it: it is the last stop among those not written yet. Pop it onto the path.`, { u, used: used.size })
        }
      }
      const res = [...path].reverse()
      paint(null)
      for (let i = 0; i < res.length; i++) P.set(i, res[i])
      t.step('done', used.size === E.length ? `Read backwards: ${res.join(' → ')}. Every arrow once, in O(m). The detours found later got spliced in where the walk had passed them.` : `The walk used ${used.size} of ${E.length} arrows: the rest are not joined to ${start}, so there is no single walk through all of them.`, { u: '–', used: used.size })
    })
  },
}

/* ───────────────────────── Bipartite matching (Kuhn) ───────────────────────── */

/** Reads "A-1 A-2 B-1": left side letters, right side numbers. */
function readPairs(text: unknown) {
  const g = parseEdges(String(text), { maxNodes: 10, maxEdges: 14 })
  const left: string[] = []
  const right: string[] = []
  for (const e of g.edges) {
    if (!/^[A-Z]$/.test(e.from) || !/^\d$/.test(e.to)) throw new Error(`Write each pair as a letter then a digit, like A-1 (${e.from}-${e.to} is not).`)
    if (!left.includes(e.from)) left.push(e.from)
    if (!right.includes(e.to)) right.push(e.to)
  }
  for (const v of g.nodes) if (!left.includes(v) && !right.includes(v)) throw new Error(`${v} has no pairs: every name must appear in a pair.`)
  left.sort(byName)
  right.sort(byName)
  if (left.length > 5 || right.length > 5) throw new Error('Keep each side to 5 names.')
  const adj = new Map<string, string[]>(left.map((u) => [u, g.edges.filter((e) => e.from === u).map((e) => e.to).sort(byName)]))
  const at = (ids: string[], x: number): GraphNode[] => ids.map((id, i) => ({ id, x, y: Math.round(ids.length === 1 ? 50 : 12 + (76 * i) / (ids.length - 1)) }))
  return { left, right, edges: g.edges, adj, layout: [...at(left, 22), ...at(right, 78)] }
}

const PAIRS_HINT = 'Pairs like A-1: person A can take job 1'
const PAIRS = 'A-1 A-2 B-1 C-2 C-3 D-3 D-4'

function randomPairs() {
  const L = 'ABCDE'.slice(0, rint(3, 5)).split('')
  const R = '12345'.slice(0, rint(3, 5)).split('')
  const out = new Set<string>()
  for (const u of L) out.add(`${u}-${R[rint(0, R.length - 1)]}`)
  for (const v of R) out.add(`${L[rint(0, L.length - 1)]}-${v}`)
  for (let k = rint(1, 3); k > 0; k--) out.add(`${L[rint(0, L.length - 1)]}-${R[rint(0, R.length - 1)]}`)
  return [...out].join(' ')
}

/** Kuhn's matching on the parsed pairs (returns matchR). */
function kuhn(left: string[], adj: Map<string, string[]>) {
  const matchR: Record<string, string> = {}
  for (const u of left) {
    const vis = new Set<string>()
    const go = (x: string): boolean => {
      for (const v of adj.get(x)!) {
        if (vis.has(v)) continue
        vis.add(v)
        if (matchR[v] === undefined || go(matchR[v])) {
          matchR[v] = x
          return true
        }
      }
      return false
    }
    go(u)
  }
  return matchR
}

export const agKuhn: Algorithm = {
  id: 'ag-kuhn',
  title: 'Kuhn: find a free job, or ask someone to move',
  blurb: 'Each person in turn looks for a job. A free job is taken at once. A taken job is still possible if its holder can move to another job, asked the same way. A success flips every pair along that chain.',
  legend: { active: 'the person trying now', compare: 'the chain being tried', dim: 'a pair not used', done: 'matched person', found: 'job looked at in this try' },
  inputs: [{ name: 'pairs', label: 'Who can do what', type: 'string', default: PAIRS, hint: PAIRS_HINT }],
  random: () => ({ pairs: randomPairs() }),
  code: {
    pseudo: `
function tryKuhn(u)
  for each job v of u
    if v seen in this try: skip
    mark v seen                         // @look
    if v is free
      match v to u; return true         // @free
    if tryKuhn(owner[v])                // @busy
      match v to u; return true
  return false
for each person u: clear seen; tryKuhn(u)   // @start
// each success adds one pair               // @flip
// a failure leaves u without a job         // @fail
return the number of pairs                  // @done`,
    cpp: `vector<vector<int>> adj;    // adj[u] = jobs person u can do
vector<int> owner;          // owner[v] = person on job v, or -1
vector<bool> seen;

bool tryKuhn(int u) {
    for (int v : adj[u]) {
        if (seen[v]) continue;
        seen[v] = true;                                   // @look
        if (owner[v] == -1) { owner[v] = u; return true; }   // @free
        if (tryKuhn(owner[v])) { owner[v] = u; return true; }   // @busy
    }
    return false;
}
int matching(int n, int m) {
    owner.assign(m, -1);
    int pairs = 0;
    for (int u = 0; u < n; u++) {
        seen.assign(m, false);                            // @start
        if (tryKuhn(u)) pairs++;                          // @flip
    }                                                     // @fail
    return pairs;                                         // @done
}`,
    java: `List<Integer>[] adj;        // adj[u] = jobs person u can do
int[] owner;                // owner[v] = person on job v, or -1
boolean[] seen;

boolean tryKuhn(int u) {
    for (int v : adj[u]) {
        if (seen[v]) continue;
        seen[v] = true;                                   // @look
        if (owner[v] == -1) { owner[v] = u; return true; }   // @free
        if (tryKuhn(owner[v])) { owner[v] = u; return true; }   // @busy
    }
    return false;
}
int matching(int n, int m) {
    owner = new int[m]; Arrays.fill(owner, -1);
    int pairs = 0;
    for (int u = 0; u < n; u++) {
        seen = new boolean[m];                            // @start
        if (tryKuhn(u)) pairs++;                          // @flip
    }                                                     // @fail
    return pairs;                                         // @done
}`,
    python: `def matching(n, m, adj):
    owner = [-1] * m

    def try_kuhn(u, seen):
        for v in adj[u]:
            if seen[v]:
                continue
            seen[v] = True                                # @look
            if owner[v] == -1:
                owner[v] = u; return True                 # @free
            if try_kuhn(owner[v], seen):                  # @busy
                owner[v] = u; return True
        return False

    pairs = 0
    for u in range(n):
        seen = [False] * m                                # @start
        if try_kuhn(u, seen):
            pairs += 1                                    # @flip
        # else: u stays without a job                     # @fail
    return pairs                                          # @done`,
    js: `function matching(n, m, adj) {
  const owner = new Array(m).fill(-1);
  let seen;
  const tryKuhn = (u) => {
    for (const v of adj[u]) {
      if (seen[v]) continue;
      seen[v] = true;                                    // @look
      if (owner[v] === -1) { owner[v] = u; return true; }   // @free
      if (tryKuhn(owner[v])) { owner[v] = u; return true; }   // @busy
    }
    return false;
  };
  let pairs = 0;
  for (let u = 0; u < n; u++) {
    seen = new Array(m).fill(false);                     // @start
    if (tryKuhn(u)) pairs++;                             // @flip
  }                                                      // @fail
  return pairs;                                          // @done
}`,
    c: `/* adj in CSR (start/to); owner[v] = person on job v or -1 */
static int tryKuhn(int u) {
    for (int k = start[u]; k < start[u + 1]; k++) {
        int v = to[k];
        if (seen[v]) continue;
        seen[v] = 1;                                      // @look
        if (owner[v] == -1) { owner[v] = u; return 1; }   // @free
        if (tryKuhn(owner[v])) { owner[v] = u; return 1; }   // @busy
    }
    return 0;
}
int matching(int n, int m) {
    for (int v = 0; v < m; v++) owner[v] = -1;
    int pairs = 0;
    for (int u = 0; u < n; u++) {
        memset(seen, 0, m);                               // @start
        if (tryKuhn(u)) pairs++;                          // @flip
    }                                                     // @fail
    return pairs;                                         // @done
}`,
  },
  run: ({ pairs }) => {
    const { left, edges: E, adj, layout } = readPairs(pairs)
    return trace((t) => {
      const G = t.graph('g', layout, E, { label: 'people (left) and jobs (right)' })
      const owner: Record<string, string> = {}
      let chain: [string, string][] = []
      const paint = (u: string | null) => {
        G.clear()
        for (const e of E) G.edgeRole(e.from, e.to, owner[e.to] === e.from ? null : 'dim')
        for (const v of Object.keys(owner)) G.role(owner[v], 'done')
        for (const [a, b] of chain) G.edgeRole(a, b, 'compare')
        if (u) G.role(u, 'active')
      }
      let count = 0
      for (const u of left) {
        const seen = new Set<string>()
        chain = []
        paint(u)
        t.step('start', `${u} looks for a job: ${adj.get(u)!.join(', ')}. Every job starts unseen for this try.`, { person: u, pairs: count })
        const go = (x: string): boolean => {
          for (const v of adj.get(x)!) {
            if (seen.has(v)) continue
            seen.add(v)
            chain.push([x, v])
            paint(x)
            G.role(v, 'found')
            t.step('look', `${x} looks at job ${v}${owner[v] === undefined ? ': it is free.' : `: ${owner[v]} has it.`}`, { person: x, pairs: count })
            if (owner[v] === undefined) {
              owner[v] = x
              paint(x)
              t.step('free', `Job ${v} is free, so ${x} takes it.`, { person: x, pairs: count })
              return true
            }
            const w = owner[v]
            paint(w)
            G.role(v, 'found')
            t.step('busy', `Ask ${w} to move off job ${v}: ${w} tries its other jobs, skipping any already seen in this try.`, { person: w, pairs: count })
            if (go(w)) {
              owner[v] = x
              return true
            }
            paint(w)
            G.role(v, 'found')
            t.step('busy', `${w} cannot move: every other job of ${w} is taken by someone who cannot move either, or was already tried. Job ${v} stays with ${w}.`, { person: w, pairs: count })
            chain = chain.filter(([a, b]) => !(a === x && b === v))
          }
          return false
        }
        const ok = go(u)
        const flipped = chain.length
        chain = []
        if (ok) {
          count++
          paint(u)
          t.step('flip', flipped > 1 ? `The chain worked: everyone along it moves one job over, and ${u} gets in. The chain had ${flipped} new pairs and ${flipped - 1} old one${flipped === 2 ? '' : 's'}, so there is one more pair: ${count} now.` : `${u} matched. ${count} pair${count === 1 ? '' : 's'} now.`, { person: u, pairs: count })
        } else {
          paint(u)
          t.step('fail', `Every job ${u} can reach is held by someone who cannot move. ${u} stays without a job; trying again later would fail the same way.`, { person: u, pairs: count })
        }
      }
      paint(null)
      t.step('done', `${count} pair${count === 1 ? '' : 's'}: a maximum matching. Each person runs one search over the pairs, so O(n · m) in total.`, { person: '–', pairs: count })
    })
  },
}

/* ───────────────────────── König: the smallest cover ───────────────────────── */

export const agCover: Algorithm = {
  id: 'ag-cover',
  title: 'König: as many guards as pairs',
  blurb: 'A cover is a set of people and jobs that touches every pair. From each unmatched person, walk free pairs to jobs and matched pairs back to people. Cover = people not reached + jobs reached. Its size equals the matching.',
  legend: { active: 'reached now', found: 'reached', pivot: 'in the cover', dim: 'pair not in the matching' },
  inputs: [{ name: 'pairs', label: 'Who can do what', type: 'string', default: 'A-1 A-2 B-1 C-1 C-3 D-3', hint: PAIRS_HINT }],
  random: () => ({ pairs: randomPairs() }),
  code: {
    pseudo: `
function minCover(left, right, adj)
  owner ← maximum matching (Kuhn)        // @match
  queue ← every unmatched person         // @start
  while queue not empty: take x
    for each job v of x not reached: reach v
      reach owner[v] and queue it        // @reach
  return (people not reached) + (jobs reached)   // @cover`,
    cpp: `// after Kuhn: owner[v] = person on job v (or -1), job[u] = job of u (or -1)
vector<int> minCover(int n, int m) {                      // @match
    vector<bool> seenL(n), seenR(m);
    queue<int> q;
    for (int u = 0; u < n; u++) if (job[u] == -1) { seenL[u] = true; q.push(u); }   // @start
    while (!q.empty()) {
        int x = q.front(); q.pop();
        for (int v : adj[x]) if (!seenR[v]) {
            seenR[v] = true;
            int w = owner[v];
            if (w != -1 && !seenL[w]) { seenL[w] = true; q.push(w); }   // @reach
        }
    }
    vector<int> cover;        // people as u, jobs as n + v
    for (int u = 0; u < n; u++) if (!seenL[u]) cover.push_back(u);
    for (int v = 0; v < m; v++) if (seenR[v]) cover.push_back(n + v);
    return cover;                                         // @cover
}`,
    java: `// after Kuhn: owner[v] = person on job v (or -1), job[u] = job of u (or -1)
List<Integer> minCover(int n, int m) {                    // @match
    boolean[] seenL = new boolean[n], seenR = new boolean[m];
    ArrayDeque<Integer> q = new ArrayDeque<>();
    for (int u = 0; u < n; u++) if (job[u] == -1) { seenL[u] = true; q.add(u); }   // @start
    while (!q.isEmpty()) {
        int x = q.poll();
        for (int v : adj[x]) if (!seenR[v]) {
            seenR[v] = true;
            int w = owner[v];
            if (w != -1 && !seenL[w]) { seenL[w] = true; q.add(w); }   // @reach
        }
    }
    List<Integer> cover = new ArrayList<>();   // people as u, jobs as n + v
    for (int u = 0; u < n; u++) if (!seenL[u]) cover.add(u);
    for (int v = 0; v < m; v++) if (seenR[v]) cover.add(n + v);
    return cover;                                         // @cover
}`,
    python: `def min_cover(n, m, adj, owner, job):   # after Kuhn   # @match
    seen_l, seen_r = [False] * n, [False] * m
    q = deque(u for u in range(n) if job[u] == -1)
    for u in q:
        seen_l[u] = True                                  # @start
    while q:
        x = q.popleft()
        for v in adj[x]:
            if not seen_r[v]:
                seen_r[v] = True
                w = owner[v]
                if w != -1 and not seen_l[w]:
                    seen_l[w] = True; q.append(w)         # @reach
    people = [u for u in range(n) if not seen_l[u]]
    jobs = [v for v in range(m) if seen_r[v]]
    return people, jobs                                   # @cover`,
    js: `function minCover(n, m, adj, owner, job) {   // after Kuhn   // @match
  const seenL = new Array(n).fill(false), seenR = new Array(m).fill(false);
  const q = [];
  for (let u = 0; u < n; u++) if (job[u] === -1) { seenL[u] = true; q.push(u); }   // @start
  for (let h = 0; h < q.length; h++) {
    const x = q[h];
    for (const v of adj[x]) if (!seenR[v]) {
      seenR[v] = true;
      const w = owner[v];
      if (w !== -1 && !seenL[w]) { seenL[w] = true; q.push(w); }   // @reach
    }
  }
  const people = [...Array(n).keys()].filter((u) => !seenL[u]);
  const jobs = [...Array(m).keys()].filter((v) => seenR[v]);
  return [people, jobs];                                 // @cover
}`,
    c: `/* after Kuhn: owner[v], job[u] (-1 when free); adj in CSR */
int minCover(int n, int m, int cover[]) {                 // @match
    int q[MAXN], h = 0, tl = 0, k = 0;
    for (int u = 0; u < n; u++) { seenL[u] = job[u] == -1; if (seenL[u]) q[tl++] = u; }   // @start
    for (int v = 0; v < m; v++) seenR[v] = 0;
    while (h < tl) {
        int x = q[h++];
        for (int e = start[x]; e < start[x + 1]; e++) if (!seenR[to[e]]) {
            seenR[to[e]] = 1;
            int w = owner[to[e]];
            if (w != -1 && !seenL[w]) { seenL[w] = 1; q[tl++] = w; }   // @reach
        }
    }
    for (int u = 0; u < n; u++) if (!seenL[u]) cover[k++] = u;
    for (int v = 0; v < m; v++) if (seenR[v]) cover[k++] = n + v;
    return k;                                             // @cover
}`,
  },
  run: ({ pairs }) => {
    const { left, right, edges: E, adj, layout } = readPairs(pairs)
    const owner = kuhn(left, adj)
    const job: Record<string, string> = {}
    for (const [v, u] of Object.entries(owner)) job[u] = v
    return trace((t) => {
      const G = t.graph('g', layout, E, { label: 'people (left) and jobs (right)' })
      const seen = new Set<string>()
      const paint = (cur: string | null) => {
        G.clear()
        for (const e of E) G.edgeRole(e.from, e.to, owner[e.to] === e.from ? null : 'dim')
        for (const x of seen) G.role(x, 'found')
        if (cur) G.role(cur, 'active')
      }
      const size = Object.keys(owner).length
      paint(null)
      t.step('match', `A maximum matching (Kuhn) has ${size} pair${size === 1 ? '' : 's'}, drawn solid. No cover can be smaller: each pair needs its own guard, since no person or job is in two pairs.`, { reached: 0, cover: '–' })
      const q = left.filter((u) => job[u] === undefined)
      for (const u of q) seen.add(u)
      paint(null)
      t.step('start', q.length ? `Start from the people without a job: ${q.join(', ')}.` : 'Everyone has a job, so nothing is reached from a free person.', { reached: seen.size, cover: '–' })
      for (let h = 0; h < q.length; h++) {
        const x = q[h]
        for (const v of adj.get(x)!) {
          if (seen.has(v)) continue
          seen.add(v)
          const w = owner[v]
          if (w !== undefined && !seen.has(w)) {
            seen.add(w)
            q.push(w)
          }
          paint(v)
          G.edgeRole(x, v, 'compare')
          if (w !== undefined) G.edgeRole(w, v, 'compare')
          t.step('reach', w !== undefined ? `${x} reaches job ${v} over a free pair, then ${v}'s holder ${w} over its matched pair.` : `${x} reaches job ${v}. It is free; with a maximum matching this never happens, or the path ${x}…${v} would add a pair.`, { reached: seen.size, cover: '–' })
        }
      }
      const cover = [...left.filter((u) => !seen.has(u)), ...right.filter((v) => seen.has(v))]
      paint(null)
      for (const x of cover) G.note(x, 'guard')
      t.step('cover', `Cover: ${cover.join(', ')}: people not reached plus jobs reached, ${cover.length} in all, the same as the matching. A pair from a reached person always ends at a reached job, so every pair is guarded.`, { reached: seen.size, cover: cover.length })
    })
  },
}

export const algorithms2: Algorithm[] = [agEulerDegrees, agHierholzer, agKuhn, agCover]
