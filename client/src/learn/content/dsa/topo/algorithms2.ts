import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { adjacency, byName, parseEdges, randomEdges } from '../graph-basics/kit'
import { randomDag } from './algorithms1'

/*
 * Topological sort — part 2: the DFS finish order, reporting a cycle with
 * three colours, and scheduling (semesters in rounds, the critical path).
 */

const ARROW_HINT = 'Arrows like A-C B-C (A-C means A comes before C)'

/* ───────────────────────── DFS finish order ───────────────────────── */

export const topoDfs: Algorithm = {
  id: 'topo-dfs',
  title: 'Topological order from DFS finish times',
  blurb: 'A node finishes only after everything it can reach has finished. Reverse the finish list and every arrow points forward.',
  legend: { active: 'current node', compare: 'neighbour being looked at', found: 'on the DFS path', done: 'finished' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: 'A-B A-C B-D C-D D-E F-C', hint: ARROW_HINT }],
  random: () => ({ edges: randomDag(rint(5, 7), rint(1, 3)) }),
  code: {
    pseudo: `
function topoOrder(n, adj)
  for each node r
    if not seen[r]: dfs(r)
  return reverse(finished)               // @done

function dfs(u)
  seen[u] ← true                         // @enter
  for each v in adj[u]                   // @look
    if seen[v]: continue                 // @skip
    dfs(v)
  finished.append(u)                     // @finish`,
    cpp: `vector<vector<int>> adj;
vector<bool> seen;
vector<int> finished;

void dfs(int u) {
    seen[u] = true;                               // @enter
    for (int v : adj[u]) {                        // @look
        if (seen[v]) continue;                    // @skip
        dfs(v);
    }
    finished.push_back(u);                        // @finish
}

vector<int> topoOrder(int n) {
    seen.assign(n, false);
    for (int r = 0; r < n; r++) if (!seen[r]) dfs(r);
    reverse(finished.begin(), finished.end());
    return finished;                              // @done
}`,
    java: `List<List<Integer>> adj;
boolean[] seen;
List<Integer> finished = new ArrayList<>();

void dfs(int u) {
    seen[u] = true;                               // @enter
    for (int v : adj.get(u)) {                    // @look
        if (seen[v]) continue;                    // @skip
        dfs(v);
    }
    finished.add(u);                              // @finish
}

List<Integer> topoOrder(int n) {
    seen = new boolean[n];
    for (int r = 0; r < n; r++) if (!seen[r]) dfs(r);
    Collections.reverse(finished);
    return finished;                              // @done
}`,
    python: `def topo_order(n, adj):
    seen = [False] * n
    finished = []

    def dfs(u):
        seen[u] = True               # @enter
        for v in adj[u]:             # @look
            if seen[v]:
                continue             # @skip
            dfs(v)
        finished.append(u)           # @finish

    for r in range(n):
        if not seen[r]:
            dfs(r)
    return finished[::-1]            # @done`,
    js: `function topoOrder(n, adj) {
  const seen = new Array(n).fill(false);
  const finished = [];
  function dfs(u) {
    seen[u] = true;                   // @enter
    for (const v of adj[u]) {         // @look
      if (seen[v]) continue;          // @skip
      dfs(v);
    }
    finished.push(u);                 // @finish
  }
  for (let r = 0; r < n; r++) if (!seen[r]) dfs(r);
  return finished.reverse();          // @done
}`,
    c: `static const int *start, *to;
static char *seen;
static int *finished, nfin;

static void dfs(int u) {
    seen[u] = 1;                                  // @enter
    for (int k = start[u]; k < start[u + 1]; k++) {   // @look
        int v = to[k];
        if (seen[v]) continue;                    // @skip
        dfs(v);
    }
    finished[nfin++] = u;                         // @finish
}

/* order receives the n nodes; read finished backwards */
void topoOrder(int n, int *order) {
    for (int r = 0; r < n; r++) if (!seen[r]) dfs(r);
    for (int i = 0; i < n; i++) order[i] = finished[n - 1 - i];   // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, true)
    for (const l of adj.values()) l.sort(byName)
    const roots = [...nodes].sort(byName)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'arrows (neighbours alphabetically)', directed: true })
      const S = t.stack('call', 'DFS path (call stack)')
      const F = t.array('fin', [], { label: 'finish order' })
      const seen = new Set<string>()
      const fin = new Set<string>()
      const path: string[] = []
      const paint = (cur: string | null) => {
        G.clear()
        for (const x of fin) G.role(x, 'done')
        for (const x of path) G.role(x, 'found')
        for (let i = 1; i < path.length; i++) G.edgeRole(path[i - 1], path[i], 'found')
        if (cur) G.role(cur, 'active')
        F.clear()
      }
      let order = 0
      const dfs = (u: string) => {
        seen.add(u)
        path.push(u)
        S.push(u)
        paint(u)
        t.step('enter', `Enter ${u}. It stays open until everything it points to (${adj.get(u)!.join(', ') || 'nothing'}) is finished.`, { u, finished: fin.size })
        for (const v of adj.get(u)!) {
          paint(u)
          G.edgeRole(u, v, 'active').role(v, 'compare')
          if (seen.has(v)) {
            t.step('skip', `${u}→${v}: ${v} is already finished, so it will be written before ${u} anyway. Skip it.`, { u, finished: fin.size })
            continue
          }
          t.step('look', `${u}→${v}: ${v} is new. Go into ${v} first; ${u} must wait.`, { u, finished: fin.size })
          dfs(v)
        }
        path.pop()
        S.pop()
        fin.add(u)
        F.push(u)
        order++
        paint(path[path.length - 1] ?? null)
        G.role(u, 'done')
        F.role(F.length - 1, 'new')
        t.step('finish', `${u} has nothing left to explore, so it finishes (number ${order}). Everything ${u} can reach finished earlier.`, { u, finished: fin.size })
      }
      for (const r of roots) if (!seen.has(r)) dfs(r)
      const list = F.values().map(String)
      const rev = [...list].reverse()
      for (let i = 0; i < rev.length; i++) F.set(i, rev[i])
      paint(null)
      for (let i = 0; i < rev.length; i++) F.role(i, 'done')
      t.step('done', `Reverse the finish list: ${rev.join(' ')}. For any arrow u→v, v finished before u, so after reversing u comes first. That is a topological order.`, { u: '–', finished: fin.size })
    })
  },
}

/* ───────────────────────── Three colours: report the cycle ───────────────────────── */

export const topoCycleReport: Algorithm = {
  id: 'topo-cycle-report',
  title: 'Find and print the cycle',
  blurb: 'White is unseen, grey is on the current path, black is finished. An arrow into a grey node closes a cycle, and the path on the stack spells it out.',
  legend: { active: 'current node', compare: 'neighbour being looked at', found: 'grey: on the path', done: 'black: finished', pivot: 'cycle closes here' },
  inputs: [{ name: 'edges', label: 'Arrows', type: 'string', default: 'A-B B-C C-E A-D D-C E-F F-D', hint: ARROW_HINT }],
  random: () => ({ edges: randomEdges(rint(5, 7), rint(2, 4), { directed: true }) }),
  code: {
    pseudo: `
function findCycle(n, adj)
  for each node r: if color[r] = WHITE: dfs(r)
  return "no cycle"                      // @done

function dfs(u)
  color[u] ← GREY; path.push(u)          // @enter
  for each v in adj[u]                   // @look
    if color[v] = GREY
      return path from v to u            // @back
    if color[v] = WHITE: dfs(v)
  color[u] ← BLACK; path.pop()           // @finish`,
    cpp: `vector<vector<int>> adj;
vector<int> color, path, cyc;   // 0 white, 1 grey, 2 black

bool dfs(int u) {
    color[u] = 1; path.push_back(u);              // @enter
    for (int v : adj[u]) {                        // @look
        if (color[v] == 1) {                      // @back
            auto it = find(path.begin(), path.end(), v);
            cyc.assign(it, path.end());
            return true;
        }
        if (color[v] == 0 && dfs(v)) return true;
    }
    color[u] = 2; path.pop_back();                // @finish
    return false;
}

vector<int> findCycle(int n) {
    color.assign(n, 0);
    for (int r = 0; r < n; r++) if (color[r] == 0 && dfs(r)) return cyc;
    return {};                                    // @done
}`,
    java: `List<List<Integer>> adj;
int[] color;   // 0 white, 1 grey, 2 black
ArrayList<Integer> path = new ArrayList<>(), cyc = null;

boolean dfs(int u) {
    color[u] = 1; path.add(u);                    // @enter
    for (int v : adj.get(u)) {                    // @look
        if (color[v] == 1) {                      // @back
            cyc = new ArrayList<>(path.subList(path.indexOf(v), path.size()));
            return true;
        }
        if (color[v] == 0 && dfs(v)) return true;
    }
    color[u] = 2; path.remove(path.size() - 1);   // @finish
    return false;
}

List<Integer> findCycle(int n) {
    color = new int[n];
    for (int r = 0; r < n; r++) if (color[r] == 0 && dfs(r)) return cyc;
    return null;                                  // @done
}`,
    python: `def find_cycle(n, adj):
    WHITE, GREY, BLACK = 0, 1, 2
    color = [WHITE] * n
    path = []

    def dfs(u):
        color[u] = GREY
        path.append(u)               # @enter
        for v in adj[u]:             # @look
            if color[v] == GREY:
                return path[path.index(v):]   # @back
            if color[v] == WHITE:
                found = dfs(v)
                if found:
                    return found
        color[u] = BLACK
        path.pop()                   # @finish
        return None

    for r in range(n):
        if color[r] == WHITE:
            found = dfs(r)
            if found:
                return found
    return None                      # @done`,
    js: `function findCycle(n, adj) {
  const color = new Array(n).fill(0); // 0 white, 1 grey, 2 black
  const path = [];
  function dfs(u) {
    color[u] = 1; path.push(u);       // @enter
    for (const v of adj[u]) {         // @look
      if (color[v] === 1) return path.slice(path.indexOf(v));   // @back
      if (color[v] === 0) {
        const found = dfs(v);
        if (found) return found;
      }
    }
    color[u] = 2; path.pop();         // @finish
    return null;
  }
  for (let r = 0; r < n; r++) {
    if (color[r] === 0) {
      const found = dfs(r);
      if (found) return found;
    }
  }
  return null;                        // @done
}`,
    c: `static const int *start, *to;
static int *color, *path, len, cycFrom = -1;   /* 0 white, 1 grey, 2 black */

/* on success the cycle is path[cycFrom .. len-1] */
static int dfs(int u) {
    color[u] = 1; path[len++] = u;                // @enter
    for (int k = start[u]; k < start[u + 1]; k++) {   // @look
        int v = to[k];
        if (color[v] == 1) {                      // @back
            cycFrom = len - 1;
            while (path[cycFrom] != v) cycFrom--;
            return 1;
        }
        if (color[v] == 0 && dfs(v)) return 1;
    }
    color[u] = 2; len--;                          // @finish
    return 0;
}

int findCycle(int n) {
    for (int r = 0; r < n; r++) if (color[r] == 0 && dfs(r)) return 1;
    return 0;                                     // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, true)
    for (const l of adj.values()) l.sort(byName)
    const roots = [...nodes].sort(byName)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'arrows (neighbours alphabetically)', directed: true })
      const S = t.stack('path', 'grey path (call stack)')
      const color: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      const path: string[] = []
      const paint = (cur: string | null) => {
        G.clear()
        for (const n of nodes) if (color[n] === 2) G.role(n, 'done')
        for (const x of path) G.role(x, 'found')
        for (let i = 1; i < path.length; i++) G.edgeRole(path[i - 1], path[i], 'found')
        if (cur) G.role(cur, 'active')
      }
      for (const n of nodes) G.note(n, 'white')
      let cycle: string[] | null = null
      const dfs = (u: string): boolean => {
        color[u] = 1
        path.push(u)
        S.push(u)
        G.note(u, 'grey')
        paint(u)
        t.step('enter', `Colour ${u} grey: it is on the current path (${path.join('→')}).`, { u, grey: path.length })
        for (const v of adj.get(u)!) {
          paint(u)
          G.edgeRole(u, v, 'active').role(v, 'compare')
          if (color[v] === 1) {
            cycle = path.slice(path.indexOf(v))
            paint(null)
            for (let i = 1; i < cycle.length; i++) G.edgeRole(cycle[i - 1], cycle[i], 'removed')
            G.edgeRole(u, v, 'removed').role(v, 'pivot')
            t.step('back', `${u}→${v} points to ${v}, which is grey: it is still on the path. The path from ${v} to ${u} plus this arrow is a cycle: ${[...cycle, v].join('→')}.`, { u, grey: path.length })
            return true
          }
          t.step('look', color[v] === 2 ? `${u}→${v}: ${v} is black (finished). No cycle can pass through it, because nothing it reaches comes back here. Skip it.` : `${u}→${v}: ${v} is white, so explore it.`, { u, grey: path.length })
          if (color[v] === 0 && dfs(v)) return true
        }
        color[u] = 2
        path.pop()
        S.pop()
        G.note(u, 'black')
        paint(path[path.length - 1] ?? null)
        G.role(u, 'done')
        t.step('finish', `Everything reachable from ${u} is explored with no way back onto the path. Colour ${u} black.`, { u, grey: path.length })
        return false
      }
      for (const r of roots) if (color[r] === 0 && dfs(r)) return
      paint(null)
      t.step('done', 'Every node is black and no arrow ever reached a grey node, so the graph has no cycle: it is a DAG, and the reversed finish order is a topological order.', { u: '–', grey: 0 })
    })
  },
}

/* ───────────────────────── Semesters: Kahn in rounds ───────────────────────── */

export const topoSemesters: Algorithm = {
  id: 'topo-semesters',
  title: 'Fewest semesters: Kahn in rounds',
  blurb: 'Take every free course at once. Courses freed during a semester wait for the next one. The number of rounds is the answer.',
  legend: { active: 'taken this semester', new: 'freed for next semester', done: 'passed' },
  inputs: [{ name: 'edges', label: 'Prerequisites', type: 'string', default: 'A-C B-C B-D C-E D-E D-F E-G F-G', hint: ARROW_HINT }],
  random: () => ({ edges: randomDag(rint(5, 8), rint(2, 4)) }),
  code: {
    pseudo: `
function semesters(n, adj)
  indeg[v] ← number of arrows into v     // @count
  now ← every v with indeg[v] = 0
  terms ← 0; passed ← 0
  while now is not empty
    terms ← terms + 1                    // @round
    next ← []
    for each u in now
      passed ← passed + 1
      for each v in adj[u]
        indeg[v] ← indeg[v] − 1
        if indeg[v] = 0: next.append(v)  // @free
    now ← next
  return passed = n ? terms : −1         // @done`,
    cpp: `int semesters(int n, const vector<vector<int>>& adj) {
    vector<int> indeg(n, 0), now, next;
    for (int u = 0; u < n; u++)
        for (int v : adj[u]) indeg[v]++;          // @count
    for (int v = 0; v < n; v++) if (indeg[v] == 0) now.push_back(v);
    int terms = 0, passed = 0;
    while (!now.empty()) {
        terms++;                                  // @round
        next.clear();
        for (int u : now) {
            passed++;
            for (int v : adj[u])
                if (--indeg[v] == 0) next.push_back(v);   // @free
        }
        swap(now, next);
    }
    return passed == n ? terms : -1;              // @done
}`,
    java: `int semesters(int n, List<List<Integer>> adj) {
    int[] indeg = new int[n];
    for (int u = 0; u < n; u++)
        for (int v : adj.get(u)) indeg[v]++;      // @count
    List<Integer> now = new ArrayList<>();
    for (int v = 0; v < n; v++) if (indeg[v] == 0) now.add(v);
    int terms = 0, passed = 0;
    while (!now.isEmpty()) {
        terms++;                                  // @round
        List<Integer> next = new ArrayList<>();
        for (int u : now) {
            passed++;
            for (int v : adj.get(u))
                if (--indeg[v] == 0) next.add(v); // @free
        }
        now = next;
    }
    return passed == n ? terms : -1;              // @done
}`,
    python: `def semesters(n, adj):
    indeg = [0] * n
    for u in range(n):
        for v in adj[u]:
            indeg[v] += 1            # @count
    now = [v for v in range(n) if indeg[v] == 0]
    terms = passed = 0
    while now:
        terms += 1                   # @round
        nxt = []
        for u in now:
            passed += 1
            for v in adj[u]:
                indeg[v] -= 1
                if indeg[v] == 0:
                    nxt.append(v)    # @free
        now = nxt
    return terms if passed == n else -1   # @done`,
    js: `function semesters(n, adj) {
  const indeg = new Array(n).fill(0);
  for (let u = 0; u < n; u++)
    for (const v of adj[u]) indeg[v]++;   // @count
  let now = [];
  for (let v = 0; v < n; v++) if (indeg[v] === 0) now.push(v);
  let terms = 0, passed = 0;
  while (now.length) {
    terms++;                          // @round
    const next = [];
    for (const u of now) {
      passed++;
      for (const v of adj[u])
        if (--indeg[v] === 0) next.push(v);   // @free
    }
    now = next;
  }
  return passed === n ? terms : -1;   // @done
}`,
    c: `int semesters(int n, const int *start, const int *to) {
    int *indeg = calloc(n, sizeof(int)), *q = malloc(n * sizeof(int));
    for (int k = 0; k < start[n]; k++) indeg[to[k]]++;   // @count
    int head = 0, tail = 0, terms = 0;
    for (int v = 0; v < n; v++) if (indeg[v] == 0) q[tail++] = v;
    while (head < tail) {
        terms++;                                  // @round
        int end = tail;                           /* this semester is q[head .. end-1] */
        for (; head < end; head++) {
            int u = q[head];
            for (int k = start[u]; k < start[u + 1]; k++)
                if (--indeg[to[k]] == 0) q[tail++] = to[k];   // @free
        }
    }
    int ok = tail == n;
    free(indeg); free(q);
    return ok ? terms : -1;                       // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, true)
    for (const l of adj.values()) l.sort(byName)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'courses (an arrow means "take first")', directed: true })
      const D = t.grid('in', [nodes.map(() => 0 as number)], { label: 'prerequisites not yet passed', colLabels: nodes })
      const indeg: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      for (const e of E) indeg[e.to]++
      nodes.forEach((n, i) => D.set(0, i, indeg[n]))
      const passed = new Set<string>()
      const paint = () => {
        G.clear()
        for (const x of passed) G.role(x, 'done')
        for (const e of E) if (passed.has(e.from)) G.edgeRole(e.from, e.to, 'dim')
        D.clear()
      }
      let now = nodes.filter((n) => indeg[n] === 0).sort(byName)
      paint()
      for (const x of now) G.role(x, 'found')
      t.step('count', `Count each course's prerequisites. ${now.join(', ')} ${now.length === 1 ? 'needs' : 'need'} none, so ${now.length === 1 ? 'it is' : 'they are'} free for semester 1.`, { term: 0, passed: 0 })
      let term = 0
      while (now.length) {
        term++
        for (const u of now) G.note(u, `term ${term}`)
        paint()
        for (const u of now) G.role(u, 'active')
        t.step('round', now.length === 1 ? `Semester ${term}: take ${now[0]}. Nothing it needs is missing.` : `Semester ${term}: take ${now.join(', ')}, all at once. Nothing they need is missing.`, { term, passed: passed.size })
        const next: string[] = []
        for (const u of now) {
          passed.add(u)
          for (const v of adj.get(u)!) {
            indeg[v]--
            D.set(0, nodes.indexOf(v), indeg[v])
            if (indeg[v] === 0) next.push(v)
          }
        }
        next.sort(byName)
        paint()
        for (const v of next) G.role(v, 'new')
        for (const v of next) D.role(0, nodes.indexOf(v), 'write')
        t.step('free', next.length ? `After semester ${term}, ${next.join(', ')} ${next.length === 1 ? 'has' : 'have'} every prerequisite passed. ${next.length === 1 ? 'It waits' : 'They wait'} for semester ${term + 1}: a course can't be taken in the same semester as its prerequisite.` : `Semester ${term} frees nothing new.`, { term, passed: passed.size })
        now = next
      }
      paint()
      if (passed.size < nodes.length) {
        const stuck = nodes.filter((n) => !passed.has(n))
        for (const x of stuck) G.role(x, 'dim')
        G.role(stuck[0], 'removed')
        t.step('done', `${stuck.join(', ')} can never be taken: their prerequisites form a cycle (or wait on one). The answer is −1.`, { term, passed: passed.size })
        return
      }
      t.step('done', `Every course is passed after ${term} semesters. That is the fewest possible: the longest chain of prerequisites has ${term} courses, and each needs its own semester.`, { term, passed: passed.size })
    })
  },
}

/* ───────────────────────── The critical path ───────────────────────── */

export const topoCritical: Algorithm = {
  id: 'topo-critical',
  title: 'Finish the project: the critical path',
  blurb: 'With unlimited workers, each task starts when its slowest requirement finishes. The longest chain of durations decides the finish day.',
  legend: { active: 'task finishing', compare: 'start time being pushed later', best: 'critical path', done: 'finished' },
  inputs: [
    { name: 'edges', label: 'Rules', type: 'string', default: 'A-C B-C B-D C-E D-E', hint: ARROW_HINT },
    { name: 'times', label: 'Days per task', type: 'string', default: 'A=3 B=2 C=4 D=6 E=1', hint: 'Like A=3 B=2 (1 to 20 days)' },
  ],
  random: () => {
    const edges = randomDag(rint(5, 7), rint(1, 3))
    const { nodes } = parseEdges(edges)
    return { edges, times: [...nodes].sort(byName).map((n) => `${n}=${rint(1, 9)}`).join(' ') }
  },
  code: {
    pseudo: `
function finishDay(n, adj, d)
  order ← any topological order (Kahn)   // @count
  start[all] ← 0; best ← 0
  for each u in order
    finish ← start[u] + d[u]             // @pop
    best ← max(best, finish)
    for each v in adj[u]
      start[v] ← max(start[v], finish)   // @relax
  return best                            // @done`,
    cpp: `long long finishDay(int n, const vector<vector<int>>& adj, const vector<long long>& d) {
    vector<int> order = kahn(n, adj);             // @count
    vector<long long> start(n, 0);
    long long best = 0;
    for (int u : order) {
        long long finish = start[u] + d[u];       // @pop
        best = max(best, finish);
        for (int v : adj[u])
            start[v] = max(start[v], finish);     // @relax
    }
    return best;                                  // @done
}`,
    java: `long finishDay(int n, List<List<Integer>> adj, long[] d) {
    List<Integer> order = kahn(n, adj);           // @count
    long[] start = new long[n];
    long best = 0;
    for (int u : order) {
        long finish = start[u] + d[u];            // @pop
        best = Math.max(best, finish);
        for (int v : adj.get(u))
            start[v] = Math.max(start[v], finish);   // @relax
    }
    return best;                                  // @done
}`,
    python: `def finish_day(n, adj, d):
    order = kahn(n, adj)             # @count
    start = [0] * n
    best = 0
    for u in order:
        finish = start[u] + d[u]     # @pop
        best = max(best, finish)
        for v in adj[u]:
            start[v] = max(start[v], finish)   # @relax
    return best                      # @done`,
    js: `function finishDay(n, adj, d) {
  const order = kahn(n, adj);         // @count
  const start = new Array(n).fill(0);
  let best = 0;
  for (const u of order) {
    const finish = start[u] + d[u];   // @pop
    best = Math.max(best, finish);
    for (const v of adj[u])
      start[v] = Math.max(start[v], finish);   // @relax
  }
  return best;                        // @done
}`,
    c: `long long finishDay(int n, const int *start, const int *to, const long long *d, const int *order) {
    /* order: a topological order from Kahn's algorithm */  // @count
    long long *begin = calloc(n, sizeof(long long)), best = 0;
    for (int i = 0; i < n; i++) {
        int u = order[i];
        long long finish = begin[u] + d[u];       // @pop
        if (finish > best) best = finish;
        for (int k = start[u]; k < start[u + 1]; k++)
            if (finish > begin[to[k]]) begin[to[k]] = finish;   // @relax
    }
    free(begin);
    return best;                                  // @done
}`,
  },
  run: ({ edges, times }) => {
    const { nodes, edges: E } = parseEdges(String(edges))
    const adj = adjacency(nodes, E, true)
    for (const l of adj.values()) l.sort(byName)
    const d: Record<string, number> = {}
    for (const tok of String(times).trim().toUpperCase().split(/[\s,]+/).filter(Boolean)) {
      const m = /^([A-Z0-9]{1,3})[=:](\d+)$/.exec(tok)
      if (!m) throw new Error(`Could not read "${tok}". Write durations like A=3.`)
      if (!nodes.includes(m[1])) throw new Error(`${m[1]} is not one of the tasks.`)
      const v = Number(m[2])
      if (v < 1 || v > 20) throw new Error('Keep each duration between 1 and 20 days.')
      d[m[1]] = v
    }
    const missing = nodes.filter((n) => d[n] === undefined)
    if (missing.length) throw new Error(`Give a duration for ${missing.join(', ')}.`)
    const indeg: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
    for (const e of E) indeg[e.to]++
    const order: string[] = nodes.filter((n) => indeg[n] === 0).sort(byName)
    for (let i = 0; i < order.length; i++) for (const v of adj.get(order[i])!) if (--indeg[v] === 0) order.push(v)
    if (order.length < nodes.length) throw new Error('These rules contain a cycle, so the project can never finish. Remove an arrow.')
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'tasks: start → finish day', directed: true })
      const O = t.array('order', order, { label: 'topological order (Kahn)' })
      const start: Record<string, number> = Object.fromEntries(nodes.map((n) => [n, 0]))
      const from: Record<string, string | null> = Object.fromEntries(nodes.map((n) => [n, null]))
      const done = new Set<string>()
      for (const n of nodes) G.note(n, `${d[n]}d`)
      const paint = () => {
        G.clear()
        for (const x of done) G.role(x, 'done')
        O.clear()
      }
      t.step('count', `First get a topological order: ${order.join(' ')}. Walking it, every task's requirements are settled before the task itself.`, { u: '–', finish: 0, best: 0 })
      let best = 0
      let last = order[0]
      order.forEach((u, i) => {
        const f = start[u] + d[u]
        if (f > best) {
          best = f
          last = u
        }
        done.add(u)
        G.note(u, `${start[u]}→${f}`)
        paint()
        G.role(u, 'active')
        O.role(i, 'active')
        t.step('pop', `${u} starts on day ${start[u]} and takes ${d[u]} day${d[u] === 1 ? '' : 's'}, so it finishes on day ${f}.`, { u, finish: f, best })
        for (const v of adj.get(u)!) {
          const later = f > start[v]
          if (later) {
            start[v] = f
            from[v] = u
          }
          paint()
          G.role(u, 'active').edgeRole(u, v, 'active').role(v, 'compare')
          t.step('relax', later ? `${v} can't start before ${u} finishes: its start moves to day ${f}.` : `${v} already waits until day ${start[v]}, which is later than ${f}. No change.`, { u, finish: f, best })
        }
      })
      paint()
      const crit: string[] = []
      for (let x: string | null = last; x; x = from[x]) crit.unshift(x)
      for (const x of crit) G.role(x, 'best')
      for (let i = 1; i < crit.length; i++) G.edgeRole(crit[i - 1], crit[i], 'done')
      t.step('done', `The project ends on day ${best}. The critical path ${crit.join('→')} (${crit.map((x) => d[x]).join(' + ')} = ${best} days) has no slack: delay any task on it and the whole project slips.`, { u: '–', finish: best, best })
    })
  },
}

export const algorithms2: Algorithm[] = [topoDfs, topoCycleReport, topoSemesters, topoCritical]
