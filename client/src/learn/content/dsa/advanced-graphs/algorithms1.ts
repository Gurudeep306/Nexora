import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { adjacency, byName } from '../graph-basics/kit'
import { circle } from '../shortest-paths/kit'
import { ARROW_HINT, ROAD_HINT, randomBridgy, randomScc, readArrows, readRoads, reversed, sccOf } from './kit'

/*
 * Strongly connected components (Kosaraju, Tarjan, the condensation) and the
 * weak spots of an undirected graph (bridges, articulation points), all from
 * one DFS with entry times and low-links.
 */

const SCC_G = 'A-B B-C C-A B-D D-E E-F F-D G-F G-H H-G'
const BRIDGE_G = 'A-B B-C C-A C-D D-E E-F F-D F-G'
const ek = (a: string, b: string) => `${a}-${b}`
const uk = (a: string, b: string) => [a, b].sort(byName).join('-')

/* ───────────────────────── Kosaraju: two passes ───────────────────────── */

export const agKosaraju: Algorithm = {
  id: 'ag-kosaraju',
  title: 'Kosaraju: finish order, then walk arrows backwards',
  blurb: 'Pass 1 is a plain DFS that writes down the order nodes finish. Pass 2 starts from the last to finish and walks arrows backwards: everything it reaches is one strongly connected group.',
  legend: { active: 'current node', found: 'on the DFS path (pass 1) / the group being built (pass 2)', dim: 'finished (pass 1) / an earlier group (pass 2) / arrow not walked yet', new: 'just finished' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: SCC_G, hint: ARROW_HINT }],
  random: () => ({ edges: randomScc() }),
  code: {
    pseudo: `
function kosaraju(n, adj)
  for each node u: if not seen[u]: dfs1(u)
  radj ← every arrow reversed           // @flip
  for u in order, from last to first
    if comp[u] unset: c += 1; dfs2(u, c) // @pick
  return c                              // @done

function dfs1(u)
  seen[u] ← true                        // @enter
  for v in adj[u]: if not seen[v]: dfs1(v)
  order.push(u)                         // @finish

function dfs2(u, c)
  comp[u] ← c                           // @claim
  for v in radj[u]: if comp[v] unset: dfs2(v, c)`,
    cpp: `vector<vector<int>> adj, radj;
vector<int> order, comp;
vector<bool> seen;

void dfs1(int u) {
    seen[u] = true;                          // @enter
    for (int v : adj[u]) if (!seen[v]) dfs1(v);
    order.push_back(u);                      // @finish
}
void dfs2(int u, int c) {
    comp[u] = c;                             // @claim
    for (int v : radj[u]) if (comp[v] < 0) dfs2(v, c);
}
int kosaraju(int n) {
    seen.assign(n, false); comp.assign(n, -1);
    for (int u = 0; u < n; u++) if (!seen[u]) dfs1(u);
    int c = 0;                               // @flip
    for (int i = n - 1; i >= 0; i--)
        if (comp[order[i]] < 0) dfs2(order[i], c++);   // @pick
    return c;                                // @done
}`,
    java: `List<Integer>[] adj, radj;
List<Integer> order = new ArrayList<>();
int[] comp;
boolean[] seen;

void dfs1(int u) {
    seen[u] = true;                          // @enter
    for (int v : adj[u]) if (!seen[v]) dfs1(v);
    order.add(u);                            // @finish
}
void dfs2(int u, int c) {
    comp[u] = c;                             // @claim
    for (int v : radj[u]) if (comp[v] < 0) dfs2(v, c);
}
int kosaraju(int n) {
    seen = new boolean[n]; comp = new int[n];
    Arrays.fill(comp, -1);
    for (int u = 0; u < n; u++) if (!seen[u]) dfs1(u);
    int c = 0;                               // @flip
    for (int i = n - 1; i >= 0; i--)
        if (comp[order.get(i)] < 0) dfs2(order.get(i), c++);   // @pick
    return c;                                // @done
}`,
    python: `def kosaraju(n, adj, radj):
    seen, order, comp = [False] * n, [], [-1] * n

    def dfs1(u):
        seen[u] = True                       # @enter
        for v in adj[u]:
            if not seen[v]:
                dfs1(v)
        order.append(u)                      # @finish

    def dfs2(u, c):
        comp[u] = c                          # @claim
        for v in radj[u]:
            if comp[v] < 0:
                dfs2(v, c)

    for u in range(n):
        if not seen[u]:
            dfs1(u)
    c = 0                                    # @flip
    for u in reversed(order):
        if comp[u] < 0:
            dfs2(u, c)                       # @pick
            c += 1
    return c, comp                           # @done`,
    js: `function kosaraju(n, adj, radj) {
  const seen = new Array(n).fill(false), order = [], comp = new Array(n).fill(-1);
  const dfs1 = (u) => {
    seen[u] = true;                          // @enter
    for (const v of adj[u]) if (!seen[v]) dfs1(v);
    order.push(u);                           // @finish
  };
  const dfs2 = (u, c) => {
    comp[u] = c;                             // @claim
    for (const v of radj[u]) if (comp[v] < 0) dfs2(v, c);
  };
  for (let u = 0; u < n; u++) if (!seen[u]) dfs1(u);
  let c = 0;                                 // @flip
  for (let i = n - 1; i >= 0; i--)
    if (comp[order[i]] < 0) dfs2(order[i], c++);   // @pick
  return c;                                  // @done
}`,
    c: `/* adj and radj as start/to arrays (CSR); seen, order and comp sized n */
static void dfs1(int u) {
    seen[u] = 1;                             // @enter
    for (int k = start[u]; k < start[u + 1]; k++)
        if (!seen[to[k]]) dfs1(to[k]);
    order[norder++] = u;                     // @finish
}
static void dfs2(int u, int c) {
    comp[u] = c;                             // @claim
    for (int k = rstart[u]; k < rstart[u + 1]; k++)
        if (comp[rto[k]] < 0) dfs2(rto[k], c);
}
int kosaraju(int n) {
    for (int u = 0; u < n; u++) { seen[u] = 0; comp[u] = -1; }
    for (int u = 0; u < n; u++) if (!seen[u]) dfs1(u);
    int c = 0;                               // @flip
    for (int i = n - 1; i >= 0; i--)
        if (comp[order[i]] < 0) dfs2(order[i], c++);   // @pick
    return c;                                // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E, adj } = readArrows(edges)
    const radj = adjacency(nodes, reversed(E), true)
    const roots = [...nodes].sort(byName)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'arrows (neighbours alphabetically)', directed: true })
      const F = t.array('fin', [], { label: 'finish order' })
      const seen = new Set<string>()
      const fin: string[] = []
      const path: string[] = []
      const used = new Set<string>()
      const comp: Record<string, number> = {}
      let pass = 1
      let group: string[] = []
      const paint = (u: string | null) => {
        G.clear()
        F.clear()
        for (const e of E) G.edgeRole(e.from, e.to, used.has(ek(e.from, e.to)) ? null : 'dim')
        if (pass === 1) {
          for (const x of fin) G.role(x, 'dim')
          for (const x of path) G.role(x, 'found')
        } else {
          for (const x of Object.keys(comp)) G.role(x, group.includes(x) ? 'found' : 'dim')
          fin.forEach((x, i) => comp[x] !== undefined && !group.includes(x) && F.role(i, 'done'))
        }
        if (u) G.role(u, 'active')
      }
      const dfs1 = (u: string) => {
        seen.add(u)
        path.push(u)
        paint(u)
        t.step('enter', `Enter ${u}. It finishes only after everything it can still reach (${adj.get(u)!.filter((v) => !seen.has(v)).join(', ') || 'nothing new'}) has finished.`, { u, finished: fin.length })
        for (const v of adj.get(u)!) {
          if (seen.has(v)) continue
          used.add(ek(u, v))
          dfs1(v)
        }
        path.pop()
        fin.push(u)
        F.push(u)
        G.note(u, `f${fin.length}`)
        paint(path[path.length - 1] ?? null)
        G.role(u, 'new')
        F.role(fin.length - 1, 'new')
        t.step('finish', `${u} has nothing new left, so it finishes (number ${fin.length}).`, { u, finished: fin.length })
      }
      for (const r of roots) if (!seen.has(r)) dfs1(r)
      pass = 2
      used.clear()
      paint(null)
      for (const x of nodes) G.note(x, null)
      t.step('flip', `Pass 2. ${fin[fin.length - 1]} finished last, so its group is a source: no arrow comes into it from another group. Walk arrows backwards from ${fin[fin.length - 1]}: the walk can never leave its group.`, { u: '–', groups: 0 })
      let c = 0
      const dfs2 = (u: string, from: string | null) => {
        comp[u] = c
        group.push(u)
        G.note(u, `SCC ${c + 1}`)
        paint(u)
        if (from) G.edgeRole(u, from, 'active')
        t.step('claim', from ? `${u}→${from} walked backwards: ${u} can reach ${group[0]}, and the walk cannot leave ${group[0]}'s group, so ${u} joins group ${c + 1}.` : `${u} starts group ${c + 1}.`, { u, groups: c + 1 })
        for (const v of radj.get(u)!) {
          if (comp[v] !== undefined) continue
          used.add(ek(v, u))
          dfs2(v, u)
        }
      }
      for (let i = fin.length - 1; i >= 0; i--) {
        const u = fin[i]
        if (comp[u] !== undefined) continue
        group = []
        paint(null)
        F.role(i, 'active')
        t.step('pick', `The latest finisher not claimed yet is ${u}. No unclaimed group has an arrow into ${u}'s group, so walking backwards from ${u} stays inside it (claimed nodes are skipped).`, { u, groups: c })
        dfs2(u, null)
        c++
      }
      group = []
      paint(null)
      t.step('done', `${c} strongly connected group${c === 1 ? '' : 's'}. Two DFS passes over every arrow: O(n + m).`, { u: '–', groups: c })
    })
  },
}

/* ───────────────────────── Tarjan: one pass with low-links ───────────────────────── */

export const agTarjan: Algorithm = {
  id: 'ag-tarjan',
  title: 'Tarjan: one DFS with low-links',
  blurb: 'Each node gets an entry time. low = the earliest entry time it can climb back to through nodes still on the stack. A node whose low equals its own time is the top of a group: pop the group off the stack.',
  legend: { active: 'current node', compare: 'the arrow\'s far end', found: 'on the stack', dim: 'in a closed group / arrow not walked yet' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: SCC_G, hint: ARROW_HINT }],
  random: () => ({ edges: randomScc() }),
  code: {
    pseudo: `
function dfs(u)
  disc[u] ← low[u] ← time++; push u     // @enter
  for v in adj[u]
    if v unseen
      dfs(v); low[u] ← min(low[u], low[v])   // @tree
    else if v on stack
      low[u] ← min(low[u], disc[v])     // @back
    else: v is in a closed group, ignore // @cross
  if low[u] = disc[u]
    pop down to u: one group            // @root
// call dfs on every unseen node        // @done`,
    cpp: `vector<vector<int>> adj;
vector<int> disc, low, comp, st;
vector<bool> on;
int timer = 0, groups = 0;

void dfs(int u) {
    disc[u] = low[u] = timer++;
    st.push_back(u); on[u] = true;                // @enter
    for (int v : adj[u]) {
        if (disc[v] < 0) {
            dfs(v); low[u] = min(low[u], low[v]); // @tree
        } else if (on[v]) {
            low[u] = min(low[u], disc[v]);        // @back
        }                                         // @cross
    }
    if (low[u] == disc[u]) {                      // @root
        int x;
        do { x = st.back(); st.pop_back(); on[x] = false; comp[x] = groups; } while (x != u);
        groups++;
    }
}
// for (u = 0..n-1) if (disc[u] < 0) dfs(u);     // @done`,
    java: `List<Integer>[] adj;
int[] disc, low, comp;
boolean[] on;
Deque<Integer> st = new ArrayDeque<>();
int timer = 0, groups = 0;

void dfs(int u) {
    disc[u] = low[u] = timer++;
    st.push(u); on[u] = true;                     // @enter
    for (int v : adj[u]) {
        if (disc[v] < 0) {
            dfs(v); low[u] = Math.min(low[u], low[v]);   // @tree
        } else if (on[v]) {
            low[u] = Math.min(low[u], disc[v]);   // @back
        }                                         // @cross
    }
    if (low[u] == disc[u]) {                      // @root
        int x;
        do { x = st.pop(); on[x] = false; comp[x] = groups; } while (x != u);
        groups++;
    }
}
// for (u = 0..n-1) if (disc[u] < 0) dfs(u);     // @done`,
    python: `def tarjan(n, adj):
    disc, low, comp = [-1] * n, [0] * n, [-1] * n
    st, on, groups, timer = [], [False] * n, 0, 0

    def dfs(u):
        nonlocal timer, groups
        disc[u] = low[u] = timer; timer += 1
        st.append(u); on[u] = True               # @enter
        for v in adj[u]:
            if disc[v] < 0:
                dfs(v)
                low[u] = min(low[u], low[v])     # @tree
            elif on[v]:
                low[u] = min(low[u], disc[v])    # @back
            # else: a closed group, ignore      # @cross
        if low[u] == disc[u]:                    # @root
            while True:
                x = st.pop(); on[x] = False; comp[x] = groups
                if x == u: break
            groups += 1

    for u in range(n):
        if disc[u] < 0:
            dfs(u)
    return groups, comp                          # @done`,
    js: `function tarjan(n, adj) {
  const disc = new Array(n).fill(-1), low = new Array(n).fill(0), comp = new Array(n).fill(-1);
  const st = [], on = new Array(n).fill(false);
  let timer = 0, groups = 0;
  const dfs = (u) => {
    disc[u] = low[u] = timer++;
    st.push(u); on[u] = true;                    // @enter
    for (const v of adj[u]) {
      if (disc[v] < 0) {
        dfs(v); low[u] = Math.min(low[u], low[v]);   // @tree
      } else if (on[v]) {
        low[u] = Math.min(low[u], disc[v]);      // @back
      }                                          // @cross
    }
    if (low[u] === disc[u]) {                    // @root
      let x;
      do { x = st.pop(); on[x] = false; comp[x] = groups; } while (x !== u);
      groups++;
    }
  };
  for (let u = 0; u < n; u++) if (disc[u] < 0) dfs(u);
  return [groups, comp];                         // @done
}`,
    c: `/* CSR adjacency start/to; disc starts at -1; st is an int stack */
static void dfs(int u) {
    disc[u] = low[u] = timer++;
    st[top++] = u; on[u] = 1;                     // @enter
    for (int k = start[u]; k < start[u + 1]; k++) {
        int v = to[k];
        if (disc[v] < 0) {
            dfs(v); if (low[v] < low[u]) low[u] = low[v];     // @tree
        } else if (on[v]) {
            if (disc[v] < low[u]) low[u] = disc[v];           // @back
        }                                         // @cross
    }
    if (low[u] == disc[u]) {                      // @root
        int x;
        do { x = st[--top]; on[x] = 0; comp[x] = groups; } while (x != u);
        groups++;
    }
}
/* for (u = 0; u < n; u++) if (disc[u] < 0) dfs(u); */   // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E, adj } = readArrows(edges)
    const roots = [...nodes].sort(byName)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'disc/low on each node', directed: true })
      const S = t.array('st', [], { label: 'stack (nodes of groups not closed yet)' })
      const disc: Record<string, number> = {}
      const low: Record<string, number> = {}
      const comp: Record<string, number> = {}
      const st: string[] = []
      const used = new Set<string>()
      let time = 0
      let c = 0
      const badge = (x: string) => G.note(x, comp[x] !== undefined ? `SCC ${comp[x] + 1}` : `${disc[x]}/${low[x]}`)
      const paint = (u: string | null) => {
        G.clear()
        S.clear()
        for (const e of E) G.edgeRole(e.from, e.to, used.has(ek(e.from, e.to)) ? null : 'dim')
        for (const x of Object.keys(comp)) G.role(x, 'dim')
        for (const x of st) G.role(x, 'found')
        if (u) G.role(u, 'active')
      }
      const dfs = (u: string) => {
        disc[u] = low[u] = time++
        st.push(u)
        S.push(u)
        badge(u)
        paint(u)
        S.role(st.length - 1, 'new')
        t.step('enter', `Enter ${u}: disc = low = ${disc[u]}. Push it on the stack.`, { u, 'low[u]': low[u] })
        for (const v of adj.get(u)!) {
          used.add(ek(u, v))
          if (disc[v] === undefined) {
            dfs(v)
            const before = low[u]
            low[u] = Math.min(low[u], low[v])
            badge(u)
            paint(u)
            G.edgeRole(u, v, 'active').role(v, comp[v] !== undefined ? 'dim' : 'compare')
            t.step('tree', `Back from ${v} (low ${low[v]}). low[${u}] = min(${before}, ${low[v]}) = ${low[u]}${low[u] < before ? `: ${u} can climb back to time ${low[u]} through ${v}` : ''}.`, { u, 'low[u]': low[u] })
          } else if (st.includes(v)) {
            const before = low[u]
            low[u] = Math.min(low[u], disc[v])
            badge(u)
            paint(u)
            G.edgeRole(u, v, 'active').role(v, 'compare')
            t.step('back', `${u}→${v}: ${v} is still on the stack, so it is in ${u}'s group or an open one above it. low[${u}] = min(${before}, disc[${v}] = ${disc[v]}) = ${low[u]}.`, { u, 'low[u]': low[u] })
          } else {
            paint(u)
            G.edgeRole(u, v, 'active')
            t.step('cross', `${u}→${v}: ${v} is in a group that is already closed (SCC ${comp[v] + 1}). There is no way back from it, so ignore it.`, { u, 'low[u]': low[u] })
          }
        }
        if (low[u] === disc[u]) {
          const members: string[] = []
          for (;;) {
            const x = st.pop()!
            S.remove(st.length)
            comp[x] = c
            members.push(x)
            if (x === u) break
          }
          for (const x of members) badge(x)
          paint(u)
          t.step('root', `low[${u}] = disc[${u}] = ${disc[u]}: nothing above ${u} climbs higher than ${u}. Pop down to ${u}: {${members.reverse().join(', ')}} is group ${c + 1}.`, { u, 'low[u]': low[u] })
          c++
        }
      }
      for (const r of roots) if (disc[r] === undefined) dfs(r)
      paint(null)
      t.step('done', `${c} group${c === 1 ? '' : 's'} from one DFS: O(n + m). Groups close in reverse topological order: the first closed has no arrow to another group.`, { u: '–', 'low[u]': '–' })
    })
  },
}

/* ───────────────────────── Condensation: how many arrows to add ───────────────────────── */

export const agCondense: Algorithm = {
  id: 'ag-condense',
  title: 'Shrink each group to a dot',
  blurb: 'Squash every strongly connected group into one node. What is left has no cycles. Count groups with no arrow in (sources) and no arrow out (sinks): max(sources, sinks) new arrows make everything reach everything.',
  legend: { compare: 'the group counted now: its arrows in and out', done: 'counted', dim: 'arrow inside a group' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: SCC_G, hint: ARROW_HINT }],
  random: () => ({ edges: randomScc() }),
  code: {
    pseudo: `
function arrowsToAdd(n, adj)
  comp ← strongly connected groups      // @start
  for each arrow u→v with comp[u] ≠ comp[v]
    hasOut[comp[u]] ← true; hasIn[comp[v]] ← true   // @count
  if there is one group: return 0
  return max(#groups without in, #groups without out)   // @answer`,
    cpp: `int arrowsToAdd(int n, const vector<vector<int>>& adj) {
    int k = sccLabels(n, adj, comp);                 // @start
    vector<bool> hasIn(k), hasOut(k);
    for (int u = 0; u < n; u++)
        for (int v : adj[u])
            if (comp[u] != comp[v]) { hasOut[comp[u]] = true; hasIn[comp[v]] = true; }   // @count
    if (k == 1) return 0;
    int src = 0, snk = 0;
    for (int c = 0; c < k; c++) { src += !hasIn[c]; snk += !hasOut[c]; }
    return max(src, snk);                            // @answer
}`,
    java: `int arrowsToAdd(int n, List<Integer>[] adj) {
    int k = sccLabels(n, adj, comp);                 // @start
    boolean[] hasIn = new boolean[k], hasOut = new boolean[k];
    for (int u = 0; u < n; u++)
        for (int v : adj[u])
            if (comp[u] != comp[v]) { hasOut[comp[u]] = true; hasIn[comp[v]] = true; }   // @count
    if (k == 1) return 0;
    int src = 0, snk = 0;
    for (int c = 0; c < k; c++) { if (!hasIn[c]) src++; if (!hasOut[c]) snk++; }
    return Math.max(src, snk);                       // @answer
}`,
    python: `def arrows_to_add(n, adj):
    k, comp = scc_labels(n, adj)                     # @start
    has_in, has_out = [False] * k, [False] * k
    for u in range(n):
        for v in adj[u]:
            if comp[u] != comp[v]:
                has_out[comp[u]] = has_in[comp[v]] = True   # @count
    if k == 1:
        return 0
    return max(has_in.count(False), has_out.count(False))   # @answer`,
    js: `function arrowsToAdd(n, adj) {
  const [k, comp] = sccLabels(n, adj);               // @start
  const hasIn = new Array(k).fill(false), hasOut = new Array(k).fill(false);
  for (let u = 0; u < n; u++)
    for (const v of adj[u])
      if (comp[u] !== comp[v]) { hasOut[comp[u]] = true; hasIn[comp[v]] = true; }   // @count
  if (k === 1) return 0;
  return Math.max(hasIn.filter((x) => !x).length, hasOut.filter((x) => !x).length);   // @answer
}`,
    c: `int arrowsToAdd(int n) {
    int k = sccLabels(n, comp);                      // @start
    char hasIn[MAXN] = {0}, hasOut[MAXN] = {0};
    for (int u = 0; u < n; u++)
        for (int e = start[u]; e < start[u + 1]; e++)
            if (comp[u] != comp[to[e]]) { hasOut[comp[u]] = 1; hasIn[comp[to[e]]] = 1; }   // @count
    if (k == 1) return 0;
    int src = 0, snk = 0;
    for (int c = 0; c < k; c++) { src += !hasIn[c]; snk += !hasOut[c]; }
    return src > snk ? src : snk;                    // @answer
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E, adj } = readArrows(edges)
    const comp = sccOf(nodes, adj)
    const k = Math.max(...Object.values(comp)) + 1
    // Number groups in the order their first node appears, so labels read left to right.
    const order: number[] = []
    for (const v of nodes) if (!order.includes(comp[v])) order.push(comp[v])
    const name = (x: string) => `G${order.indexOf(comp[x]) + 1}`
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'arrows; each node shows its group', directed: true })
      const R = t.grid('r', [order.map(() => '–'), order.map(() => '–')], { label: 'between groups', rowLabels: ['in?', 'out?'], colLabels: order.map((_, i) => `G${i + 1}`) })
      for (const v of nodes) G.note(v, name(v))
      const inside = (e: { from: string; to: string }) => comp[e.from] === comp[e.to]
      const paint = () => {
        G.clear()
        R.clear()
        for (const e of E) if (inside(e)) G.edgeRole(e.from, e.to, 'dim')
      }
      paint()
      t.step('start', `${k} strongly connected group${k === 1 ? '' : 's'}. Arrows inside a group (faded) never matter for reaching another group; only arrows between groups do.`, { group: '–', sources: '–', sinks: '–' })
      const hasIn: boolean[] = new Array(k).fill(false)
      const hasOut: boolean[] = new Array(k).fill(false)
      let src = 0
      let snk = 0
      order.forEach((g, i) => {
        const ins = E.filter((e) => !inside(e) && comp[e.to] === g)
        const outs = E.filter((e) => !inside(e) && comp[e.from] === g)
        hasIn[g] = ins.length > 0
        hasOut[g] = outs.length > 0
        if (!hasIn[g]) src++
        if (!hasOut[g]) snk++
        paint()
        for (let j = 0; j < i; j++) {
          R.role(0, j, 'done')
          R.role(1, j, 'done')
        }
        for (const e of [...ins, ...outs]) G.edgeRole(e.from, e.to, 'compare')
        R.set(0, i, hasIn[g] ? 'yes' : 'no')
        R.set(1, i, hasOut[g] ? 'yes' : 'no')
        R.role(0, i, 'compare')
        R.role(1, i, 'compare')
        t.step('count', `G${i + 1} {${nodes.filter((v) => comp[v] === g).join(', ')}}: ${ins.length} arrow${ins.length === 1 ? '' : 's'} in, ${outs.length} out.${!hasIn[g] ? ' Nothing comes in: a source.' : ''}${!hasOut[g] ? ' Nothing goes out: a sink.' : ''}`, { group: `G${i + 1}`, sources: src, sinks: snk })
      })
      paint()
      for (let j = 0; j < order.length; j++) {
        R.role(0, j, 'done')
        R.role(1, j, 'done')
      }
      const ans = k === 1 ? 0 : Math.max(src, snk)
      t.step('answer', k === 1 ? 'One group: everything already reaches everything. Add 0 arrows.' : `${src} source${src === 1 ? '' : 's'} and ${snk} sink${snk === 1 ? '' : 's'}. Every source needs an arrow in and every sink an arrow out, and one new arrow (sink → source) can serve one of each, so ${ans} arrow${ans === 1 ? '' : 's'} are needed and enough.`, { group: '–', sources: src, sinks: snk })
    })
  },
}

/* ───────────────────────── Bridges ───────────────────────── */

const LOW_CODE_NOTE = 'tin = entry time; low = the earliest tin reachable by going down the DFS tree and then over one back edge'

export const agBridges: Algorithm = {
  id: 'ag-bridges',
  title: 'Bridges: roads with no detour',
  blurb: `One DFS. ${LOW_CODE_NOTE}. The tree edge u–v is a bridge exactly when low[v] > tin[u]: nothing below v climbs back to u or above.`,
  legend: { active: 'the road looked at now', compare: 'a back edge (a detour)', removed: 'a bridge', dim: 'road not walked yet' },
  inputs: [{ name: 'edges', label: 'Roads', type: 'string', default: BRIDGE_G, hint: ROAD_HINT }],
  random: () => ({ edges: randomBridgy() }),
  code: {
    pseudo: `
function dfs(u, parent)
  tin[u] ← low[u] ← timer++             // @enter
  for v in adj[u], v ≠ parent
    if v seen
      low[u] ← min(low[u], tin[v])      // @back
    else
      dfs(v, u); low[u] ← min(low[u], low[v])   // @child
      if low[v] > tin[u]: u–v is a bridge        // @bridge
// call dfs on every unseen node        // @done`,
    cpp: `vector<vector<int>> adj;
vector<int> tin, low;          // tin starts at -1
vector<pair<int,int>> bridges;
int timer = 0;

void dfs(int u, int parent) {
    tin[u] = low[u] = timer++;                    // @enter
    for (int v : adj[u]) {
        if (v == parent) continue;
        if (tin[v] >= 0) {
            low[u] = min(low[u], tin[v]);         // @back
        } else {
            dfs(v, u);
            low[u] = min(low[u], low[v]);         // @child
            if (low[v] > tin[u]) bridges.push_back({u, v});   // @bridge
        }
    }
}
// for (u = 0..n-1) if (tin[u] < 0) dfs(u, -1);  // @done`,
    java: `List<Integer>[] adj;
int[] tin, low;                // tin starts at -1
List<int[]> bridges = new ArrayList<>();
int timer = 0;

void dfs(int u, int parent) {
    tin[u] = low[u] = timer++;                    // @enter
    for (int v : adj[u]) {
        if (v == parent) continue;
        if (tin[v] >= 0) {
            low[u] = Math.min(low[u], tin[v]);    // @back
        } else {
            dfs(v, u);
            low[u] = Math.min(low[u], low[v]);    // @child
            if (low[v] > tin[u]) bridges.add(new int[]{u, v});   // @bridge
        }
    }
}
// for (u = 0..n-1) if (tin[u] < 0) dfs(u, -1);  // @done`,
    python: `def bridges(n, adj):
    tin, low, out, timer = [-1] * n, [0] * n, [], 0

    def dfs(u, parent):
        nonlocal timer
        tin[u] = low[u] = timer; timer += 1      # @enter
        for v in adj[u]:
            if v == parent:
                continue
            if tin[v] >= 0:
                low[u] = min(low[u], tin[v])     # @back
            else:
                dfs(v, u)
                low[u] = min(low[u], low[v])     # @child
                if low[v] > tin[u]:
                    out.append((u, v))           # @bridge

    for u in range(n):
        if tin[u] < 0:
            dfs(u, -1)
    return out                                   # @done`,
    js: `function bridges(n, adj) {
  const tin = new Array(n).fill(-1), low = new Array(n).fill(0), out = [];
  let timer = 0;
  const dfs = (u, parent) => {
    tin[u] = low[u] = timer++;                   // @enter
    for (const v of adj[u]) {
      if (v === parent) continue;
      if (tin[v] >= 0) {
        low[u] = Math.min(low[u], tin[v]);       // @back
      } else {
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);       // @child
        if (low[v] > tin[u]) out.push([u, v]);   // @bridge
      }
    }
  };
  for (let u = 0; u < n; u++) if (tin[u] < 0) dfs(u, -1);
  return out;                                    // @done
}`,
    c: `/* CSR adjacency start/to; tin starts at -1 */
static void dfs(int u, int parent) {
    tin[u] = low[u] = timer++;                    // @enter
    for (int k = start[u]; k < start[u + 1]; k++) {
        int v = to[k];
        if (v == parent) continue;
        if (tin[v] >= 0) {
            if (tin[v] < low[u]) low[u] = tin[v]; // @back
        } else {
            dfs(v, u);
            if (low[v] < low[u]) low[u] = low[v]; // @child
            if (low[v] > tin[u]) { bu[nb] = u; bv[nb++] = v; }   // @bridge
        }
    }
}
/* for (u = 0; u < n; u++) if (tin[u] < 0) dfs(u, -1); */   // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E, adj } = readRoads(edges)
    const roots = [...nodes].sort(byName)
    return trace((t) => {
      const G = t.graph('g', circle(nodes, 36), E, { label: 'tin/low on each town' })
      const tin: Record<string, number> = {}
      const low: Record<string, number> = {}
      const tree = new Set<string>()
      const back = new Set<string>()
      const bridges = new Set<string>()
      let timer = 0
      const badge = (x: string) => G.note(x, `${tin[x]}/${low[x]}`)
      const paint = (u: string | null) => {
        G.clear()
        for (const e of E) {
          const k = uk(e.from, e.to)
          G.edgeRole(e.from, e.to, bridges.has(k) ? 'removed' : back.has(k) ? 'compare' : tree.has(k) ? null : 'dim')
        }
        for (const x of Object.keys(tin)) G.role(x, 'found')
        if (u) G.role(u, 'active')
      }
      const dfs = (u: string, parent: string | null) => {
        tin[u] = low[u] = timer++
        badge(u)
        paint(u)
        t.step('enter', `Enter ${u}${parent ? ` from ${parent}` : ''}: tin = low = ${tin[u]}.`, { u, bridges: bridges.size })
        for (const v of adj.get(u)!) {
          if (v === parent) continue
          if (tin[v] !== undefined) {
            if (tin[v] > tin[u]) continue // the same back edge, seen from its top end: nothing new
            back.add(uk(u, v))
            const before = low[u]
            low[u] = Math.min(low[u], tin[v])
            badge(u)
            paint(u)
            G.edgeRole(u, v, 'active')
            t.step('back', `${u}–${v} leads to ${v}, already seen higher up (tin ${tin[v]}): a detour around the tree. low[${u}] = min(${before}, ${tin[v]}) = ${low[u]}.`, { u, bridges: bridges.size })
            continue
          }
          tree.add(uk(u, v))
          dfs(v, u)
          const before = low[u]
          low[u] = Math.min(low[u], low[v])
          badge(u)
          const isBridge = low[v] > tin[u]
          if (isBridge) bridges.add(uk(u, v))
          paint(u)
          G.edgeRole(u, v, isBridge ? 'removed' : 'active')
          t.step('child', `Back at ${u} from ${v}: low[${u}] = min(${before}, low[${v}] = ${low[v]}) = ${low[u]}.`, { u, bridges: bridges.size })
          if (isBridge) t.step('bridge', `low[${v}] = ${low[v]} > tin[${u}] = ${tin[u]}: nothing below ${v} reaches ${u} or higher without this road. ${u}–${v} is a bridge.`, { u, bridges: bridges.size })
        }
      }
      for (const r of roots) if (tin[r] === undefined) dfs(r, null)
      paint(null)
      const list = E.filter((e) => bridges.has(uk(e.from, e.to))).map((e) => `${e.from}–${e.to}`)
      t.step('done', list.length ? `Bridges: ${list.join(', ')}. Every other road sits on a loop, so closing it leaves a detour. One DFS: O(n + m).` : 'No bridges: every road sits on a loop, so no single closure cuts the map. One DFS: O(n + m).', { u: '–', bridges: bridges.size })
    })
  },
}

/* ───────────────────────── Articulation points ───────────────────────── */

export const agArticulation: Algorithm = {
  id: 'ag-articulation',
  title: 'Articulation points: towns that hold the map together',
  blurb: 'The same DFS. A non-root u is a cut point when some child v has low[v] ≥ tin[u]. The root is a cut point when it has two or more DFS children.',
  legend: { active: 'current town', compare: 'a back edge (a detour)', pivot: 'a cut point', dim: 'road not walked yet', found: 'visited' },
  inputs: [{ name: 'edges', label: 'Roads', type: 'string', default: BRIDGE_G, hint: ROAD_HINT }],
  random: () => ({ edges: randomBridgy() }),
  code: {
    pseudo: `
function dfs(u, parent)
  tin[u] ← low[u] ← timer++; kids ← 0   // @enter
  for v in adj[u], v ≠ parent
    if v seen
      low[u] ← min(low[u], tin[v])      // @back
    else
      dfs(v, u); kids += 1; low[u] ← min(low[u], low[v])   // @child
      if parent exists and low[v] ≥ tin[u]: u is a cut point   // @cut
  if no parent and kids ≥ 2: u is a cut point                  // @root
// call dfs on every unseen node        // @done`,
    cpp: `vector<vector<int>> adj;
vector<int> tin, low;          // tin starts at -1
vector<bool> cut;
int timer = 0;

void dfs(int u, int parent) {
    tin[u] = low[u] = timer++; int kids = 0;      // @enter
    for (int v : adj[u]) {
        if (v == parent) continue;
        if (tin[v] >= 0) {
            low[u] = min(low[u], tin[v]);         // @back
        } else {
            dfs(v, u); kids++;
            low[u] = min(low[u], low[v]);         // @child
            if (parent != -1 && low[v] >= tin[u]) cut[u] = true;   // @cut
        }
    }
    if (parent == -1 && kids >= 2) cut[u] = true; // @root
}
// for (u = 0..n-1) if (tin[u] < 0) dfs(u, -1);  // @done`,
    java: `List<Integer>[] adj;
int[] tin, low;                // tin starts at -1
boolean[] cut;
int timer = 0;

void dfs(int u, int parent) {
    tin[u] = low[u] = timer++; int kids = 0;      // @enter
    for (int v : adj[u]) {
        if (v == parent) continue;
        if (tin[v] >= 0) {
            low[u] = Math.min(low[u], tin[v]);    // @back
        } else {
            dfs(v, u); kids++;
            low[u] = Math.min(low[u], low[v]);    // @child
            if (parent != -1 && low[v] >= tin[u]) cut[u] = true;   // @cut
        }
    }
    if (parent == -1 && kids >= 2) cut[u] = true; // @root
}
// for (u = 0..n-1) if (tin[u] < 0) dfs(u, -1);  // @done`,
    python: `def cut_points(n, adj):
    tin, low, cut, timer = [-1] * n, [0] * n, [False] * n, 0

    def dfs(u, parent):
        nonlocal timer
        tin[u] = low[u] = timer; timer += 1
        kids = 0                                 # @enter
        for v in adj[u]:
            if v == parent:
                continue
            if tin[v] >= 0:
                low[u] = min(low[u], tin[v])     # @back
            else:
                dfs(v, u); kids += 1
                low[u] = min(low[u], low[v])     # @child
                if parent != -1 and low[v] >= tin[u]:
                    cut[u] = True                # @cut
        if parent == -1 and kids >= 2:
            cut[u] = True                        # @root

    for u in range(n):
        if tin[u] < 0:
            dfs(u, -1)
    return [u for u in range(n) if cut[u]]       # @done`,
    js: `function cutPoints(n, adj) {
  const tin = new Array(n).fill(-1), low = new Array(n).fill(0), cut = new Array(n).fill(false);
  let timer = 0;
  const dfs = (u, parent) => {
    tin[u] = low[u] = timer++; let kids = 0;     // @enter
    for (const v of adj[u]) {
      if (v === parent) continue;
      if (tin[v] >= 0) {
        low[u] = Math.min(low[u], tin[v]);       // @back
      } else {
        dfs(v, u); kids++;
        low[u] = Math.min(low[u], low[v]);       // @child
        if (parent !== -1 && low[v] >= tin[u]) cut[u] = true;   // @cut
      }
    }
    if (parent === -1 && kids >= 2) cut[u] = true;   // @root
  };
  for (let u = 0; u < n; u++) if (tin[u] < 0) dfs(u, -1);
  return cut;                                    // @done
}`,
    c: `/* CSR adjacency start/to; tin starts at -1 */
static void dfs(int u, int parent) {
    tin[u] = low[u] = timer++; int kids = 0;      // @enter
    for (int k = start[u]; k < start[u + 1]; k++) {
        int v = to[k];
        if (v == parent) continue;
        if (tin[v] >= 0) {
            if (tin[v] < low[u]) low[u] = tin[v]; // @back
        } else {
            dfs(v, u); kids++;
            if (low[v] < low[u]) low[u] = low[v]; // @child
            if (parent != -1 && low[v] >= tin[u]) cut[u] = 1;   // @cut
        }
    }
    if (parent == -1 && kids >= 2) cut[u] = 1;    // @root
}
/* for (u = 0; u < n; u++) if (tin[u] < 0) dfs(u, -1); */   // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E, adj } = readRoads(edges)
    const roots = [...nodes].sort(byName)
    return trace((t) => {
      const G = t.graph('g', circle(nodes, 36), E, { label: 'tin/low on each town' })
      const tin: Record<string, number> = {}
      const low: Record<string, number> = {}
      const tree = new Set<string>()
      const back = new Set<string>()
      const cut = new Set<string>()
      let timer = 0
      const badge = (x: string) => G.note(x, `${cut.has(x) ? 'cut ' : ''}${tin[x]}/${low[x]}`)
      const paint = (u: string | null, mark?: string) => {
        G.clear()
        for (const e of E) {
          const k = uk(e.from, e.to)
          G.edgeRole(e.from, e.to, back.has(k) ? 'compare' : tree.has(k) ? null : 'dim')
        }
        for (const x of Object.keys(tin)) G.role(x, 'found')
        if (u) G.role(u, 'active')
        if (mark) G.role(mark, 'pivot')
      }
      const dfs = (u: string, parent: string | null) => {
        tin[u] = low[u] = timer++
        badge(u)
        paint(u)
        t.step('enter', `Enter ${u}${parent ? ` from ${parent}` : ' as the root'}: tin = low = ${tin[u]}.`, { u, cuts: cut.size })
        let kids = 0
        for (const v of adj.get(u)!) {
          if (v === parent) continue
          if (tin[v] !== undefined) {
            if (tin[v] > tin[u]) continue
            back.add(uk(u, v))
            const before = low[u]
            low[u] = Math.min(low[u], tin[v])
            badge(u)
            paint(u)
            G.edgeRole(u, v, 'active')
            t.step('back', `${u}–${v} leads to ${v}, seen higher up (tin ${tin[v]}). low[${u}] = min(${before}, ${tin[v]}) = ${low[u]}.`, { u, cuts: cut.size })
            continue
          }
          tree.add(uk(u, v))
          dfs(v, u)
          kids++
          const before = low[u]
          low[u] = Math.min(low[u], low[v])
          badge(u)
          paint(u)
          G.edgeRole(u, v, 'active')
          t.step('child', `Back at ${u} from ${v}: low[${u}] = min(${before}, ${low[v]}) = ${low[u]}.`, { u, cuts: cut.size })
          if (parent !== null && low[v] >= tin[u]) {
            const fresh = !cut.has(u)
            cut.add(u)
            badge(u)
            paint(null, u)
            t.step('cut', `low[${v}] = ${low[v]} ≥ tin[${u}] = ${tin[u]}: everything below ${v} can climb back at best to ${u} itself. Remove ${u} and that part is cut off${fresh ? `, so ${u} is a cut point` : ' (already known)'}.`, { u, cuts: cut.size })
          }
        }
        if (parent === null) {
          if (kids >= 2) cut.add(u)
          badge(u)
          paint(kids >= 2 ? null : u, kids >= 2 ? u : undefined)
          t.step('root', kids >= 2 ? `The root ${u} has ${kids} DFS children. A DFS never crosses between them except through ${u}, so removing ${u} splits them: a cut point.` : `The root ${u} has ${kids} DFS child${kids === 1 ? '' : 'ren'}: removing it leaves the rest joined, so it is not a cut point (the low rule does not apply to the root).`, { u, cuts: cut.size })
        }
      }
      for (const r of roots) if (tin[r] === undefined) dfs(r, null)
      paint(null)
      const list = nodes.filter((x) => cut.has(x)).sort(byName)
      t.step('done', list.length ? `Cut points: ${list.join(', ')}. Bridges ask "low[v] > tin[u]"; cut points ask "low[v] ≥ tin[u]", plus the root rule.` : 'No cut points: removing any one town leaves the rest joined.', { u: '–', cuts: cut.size })
    })
  },
}


/* ───────────────────────── 2-SAT: SCCs decide yes or no ───────────────────────── */

const NOT = '¬'
const neg = (l: string) => (l.startsWith(NOT) ? l.slice(1) : NOT + l)

/** Reads clauses like "A|B ~A|C" (~ or ! or ¬ means not). Variables are single letters A–F. */
function readClauses(text: unknown) {
  const toks = String(text).trim().split(/[\s,;]+/).filter(Boolean)
  if (!toks.length) throw new Error('Type at least one clause, like A|B.')
  if (toks.length > 7) throw new Error('Keep it to 7 clauses so every step stays readable.')
  const lit = (x: string) => {
    const m = /^([~!¬]?)([A-Fa-f])$/.exec(x.trim())
    if (!m) throw new Error(`"${x}" is not a literal: write a letter A–F, with ~ in front for "not", like ~B.`)
    return (m[1] ? NOT : '') + m[2].toUpperCase()
  }
  const clauses = toks.map((tok) => {
    const parts = tok.split('|')
    if (parts.length !== 2) throw new Error(`"${tok}" needs exactly two literals joined by |, like A|~B.`)
    return [lit(parts[0]), lit(parts[1])] as [string, string]
  })
  const vars = [...new Set(clauses.flat().map((l) => l.replace(NOT, '')))].sort()
  if (vars.length > 4) throw new Error('Use at most 4 different letters so the graph stays readable.')
  return { clauses, vars }
}

export const agTwoSat: Algorithm = {
  id: 'ag-two-sat',
  title: '2-SAT: every clause is two arrows',
  blurb: '"a or b" means "if not a then b" and "if not b then a". Draw those arrows, find the strongly connected groups, and the answer is no exactly when some x and ¬x share a group.',
  legend: { active: 'the clause\'s arrows / the variable checked', compare: 'x and ¬x', removed: 'x and ¬x in one group: impossible', dim: 'arrow from an earlier clause' },
  inputs: [{ name: 'clauses', label: 'Clauses', type: 'string', default: 'A|B ~A|C ~B|~C B|C', hint: 'Pairs like A|~B ("A or not B"), letters A–F' }],
  random: () => {
    const L = 'ABCD'.slice(0, rint(3, 4))
    const pick = () => (Math.random() < 0.5 ? '~' : '') + L[rint(0, L.length - 1)]
    const out: string[] = []
    while (out.length < rint(4, 6)) {
      const a = pick()
      const b = pick()
      if (a.replace('~', '') !== b.replace('~', '')) out.push(`${a}|${b}`)
    }
    return { clauses: out.join(' ') }
  },
  code: {
    pseudo: `
function twoSat(n, clauses)
  for each clause (a or b)
    add ¬a → b and ¬b → a               // @clause
  comp ← strongly connected groups      // @scc
  for each variable x
    if comp[x] = comp[¬x]: return "impossible"   // @check
    x ← true if x's group closes first in Tarjan   // @value
  return the values                     // @done`,
    cpp: `// literal x is node 2x, ¬x is node 2x+1; so the negation of a is a ^ 1
bool twoSat(int n, const vector<pair<int,int>>& clauses, vector<bool>& val) {
    for (auto [a, b] : clauses) {
        adj[a ^ 1].push_back(b); adj[b ^ 1].push_back(a);   // @clause
    }
    tarjan(2 * n);              // comp[] numbered in the order groups close   // @scc
    val.assign(n, false);
    for (int x = 0; x < n; x++) {
        if (comp[2 * x] == comp[2 * x + 1]) return false;   // @check
        val[x] = comp[2 * x] < comp[2 * x + 1];             // @value
    }
    return true;                                            // @done
}`,
    java: `// literal x is node 2x, ¬x is node 2x+1; so the negation of a is a ^ 1
boolean twoSat(int n, int[][] clauses, boolean[] val) {
    for (int[] c : clauses) {
        adj[c[0] ^ 1].add(c[1]); adj[c[1] ^ 1].add(c[0]);   // @clause
    }
    tarjan(2 * n);              // comp[] numbered in the order groups close   // @scc
    for (int x = 0; x < n; x++) {
        if (comp[2 * x] == comp[2 * x + 1]) return false;   // @check
        val[x] = comp[2 * x] < comp[2 * x + 1];             // @value
    }
    return true;                                            // @done
}`,
    python: `# literal x is node 2x, not-x is node 2x+1; so the negation of a is a ^ 1
def two_sat(n, clauses):
    adj = [[] for _ in range(2 * n)]
    for a, b in clauses:
        adj[a ^ 1].append(b); adj[b ^ 1].append(a)   # @clause
    comp = tarjan(2 * n, adj)   # numbered in the order groups close   # @scc
    val = []
    for x in range(n):
        if comp[2 * x] == comp[2 * x + 1]:
            return None                              # @check
        val.append(comp[2 * x] < comp[2 * x + 1])    # @value
    return val                                       # @done`,
    js: `// literal x is node 2x, not-x is node 2x+1; so the negation of a is a ^ 1
function twoSat(n, clauses) {
  const adj = Array.from({ length: 2 * n }, () => []);
  for (const [a, b] of clauses) {
    adj[a ^ 1].push(b); adj[b ^ 1].push(a);          // @clause
  }
  const comp = tarjan(2 * n, adj);   // numbered in the order groups close   // @scc
  const val = [];
  for (let x = 0; x < n; x++) {
    if (comp[2 * x] === comp[2 * x + 1]) return null;   // @check
    val.push(comp[2 * x] < comp[2 * x + 1]);         // @value
  }
  return val;                                        // @done
}`,
    c: `/* literal x is node 2x, not-x is node 2x+1; so the negation of a is a ^ 1 */
int twoSat(int n, int m, const int ca[], const int cb[], int val[]) {
    for (int i = 0; i < m; i++) {
        addArrow(ca[i] ^ 1, cb[i]); addArrow(cb[i] ^ 1, ca[i]);   // @clause
    }
    tarjan(2 * n);              /* comp[] numbered in the order groups close */   // @scc
    for (int x = 0; x < n; x++) {
        if (comp[2 * x] == comp[2 * x + 1]) return 0;   // @check
        val[x] = comp[2 * x] < comp[2 * x + 1];         // @value
    }
    return 1;                                           // @done
}`,
  },
  run: ({ clauses: text }) => {
    const { clauses, vars } = readClauses(text)
    const nodes = vars.flatMap((v) => [v, NOT + v])
    const arrows: { from: string; to: string }[] = []
    const keyOf = (a: string, b: string) => `${a}>${b}`
    const have = new Set<string>()
    for (const [a, b] of clauses)
      for (const [x, y] of [[neg(a), b], [neg(b), a]] as const)
        if (!have.has(keyOf(x, y))) {
          have.add(keyOf(x, y))
          arrows.push({ from: x, to: y })
        }
    const adj = adjacency(nodes, arrows, true)
    const comp = sccOf(nodes, adj)
    return trace((t) => {
      const G = t.graph('g', nodes, [], { label: 'implications (x and ¬x for each letter)', directed: true })
      const V = t.grid('v', [vars.map(() => '?')], { label: 'values', rowLabels: ['value'], colLabels: vars })
      const added = new Set<string>()
      clauses.forEach(([a, b], i) => {
        G.clear()
        for (const e of G.edges) G.edgeRole(e.from, e.to, 'dim')
        const pair = [[neg(a), b], [neg(b), a]] as const
        for (const [x, y] of pair)
          if (!added.has(keyOf(x, y))) {
            added.add(keyOf(x, y))
            G.addEdge(x, y)
          }
        for (const [x, y] of pair) G.edgeRole(x, y, 'active')
        G.role(a, 'compare').role(b, 'compare')
        t.step('clause', `Clause ${i + 1}: ${a} or ${b}. If ${neg(a)} holds then ${b} must, and if ${neg(b)} holds then ${a} must: two arrows.`, { clause: `${a}|${b}`, x: '–' })
      })
      G.clear()
      const order: number[] = []
      for (const v of nodes) if (!order.includes(comp[v])) order.push(comp[v])
      for (const v of nodes) G.note(v, `G${order.indexOf(comp[v]) + 1}`)
      t.step('scc', `Find the strongly connected groups (Tarjan). Inside a group every literal forces every other one, so they are all true or all false together.`, { clause: '–', x: '–' })
      for (let i = 0; i < vars.length; i++) {
        const x = vars[i]
        G.clear()
        V.clear()
        if (comp[x] === comp[NOT + x]) {
          G.role(x, 'removed').role(NOT + x, 'compare')
          V.role(0, i, 'removed')
          t.step('check', `${x} and ${NOT}${x} are in the same group: ${x} forces ${NOT}${x} and ${NOT}${x} forces ${x}. Neither value works, so the clauses cannot all hold.`, { clause: '–', x })
          t.step('done', 'Impossible. One shared group of x and ¬x is the only way 2-SAT fails, and Tarjan finds it in O(n + m).', { clause: '–', x })
          return
        }
        G.role(x, 'active').role(NOT + x, 'compare')
        t.step('check', `${x} is in G${order.indexOf(comp[x]) + 1} and ${NOT}${x} in G${order.indexOf(comp[NOT + x]) + 1}: different groups, so a value exists.`, { clause: '–', x })
        const val = comp[x] < comp[NOT + x]
        V.set(0, i, val ? 'true' : 'false')
        V.role(0, i, 'write')
        t.step('value', `Tarjan closed ${val ? x : NOT + x}'s group first, so it sits later in arrow order: nothing it forces can be false. Make ${val ? x : NOT + x} true, so ${x} = ${val}.`, { clause: '–', x })
      }
      G.clear()
      V.clear()
      const ok = clauses.every(([a, b]) => [a, b].some((l) => { const v = comp[l.replace(NOT, '')] < comp[NOT + l.replace(NOT, '')]; return l.startsWith(NOT) ? !v : v }))
      t.step('done', `${vars.map((x) => `${x} = ${comp[x] < comp[NOT + x]}`).join(', ')}${ok ? ' makes every clause true' : ''}. 2-SAT is O(n + m); with three literals per clause no fast method is known.`, { clause: '–', x: '–' })
    })
  },
}

export const algorithms1: Algorithm[] = [agKosaraju, agTarjan, agCondense, agTwoSat, agBridges, agArticulation]
