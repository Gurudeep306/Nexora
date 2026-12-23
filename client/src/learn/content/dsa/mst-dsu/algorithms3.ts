import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { parseEdges } from '../graph-basics/kit'
import { circle } from '../shortest-paths/kit'
import { Forest, needCount } from './kit'

/*
 * Union-find — part 2: connectivity problems. Deletions played backwards,
 * parity and weighted union-find (each node knows its relation to its root),
 * islands appearing on a grid, and the rising water.
 */

const DIRS: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]]
const plural = (k: number, w: string) => `${k} ${w}${k === 1 ? '' : 's'}`

/* ───────────────────────── Deletions, played backwards ───────────────────────── */

export const dsuReverse: Algorithm = {
  id: 'dsu-reverse',
  title: 'Roads closing: play it backwards',
  blurb: 'Union-find can join but not split. Closing roads in order is opening them in reverse order, and opening is a join.',
  legend: { dim: 'closed', active: 'road opened now', write: 'answer just recorded' },
  inputs: [
    { name: 'edges', label: 'Roads (numbered 1, 2, …)', type: 'string', default: '1-2 2-3 3-1 3-4 5-6', hint: 'Roads like 1-2' },
    { name: 'order', label: 'Closing order (road numbers)', type: 'string', default: '4 1 5 2 3', hint: 'A permutation of 1 … m' },
  ],
  random: () => {
    const n = rint(5, 6)
    const roads: string[] = []
    for (let i = 2; i <= n; i++) roads.push(`${rint(1, i - 1)}-${i}`)
    for (let k = 0; k < 20; k++) {
      const a = rint(1, n)
      const b = rint(1, n)
      if (a !== b && !roads.includes(`${a}-${b}`) && !roads.includes(`${b}-${a}`)) {
        roads.push(`${a}-${b}`)
        break
      }
    }
    const order = roads.map((_, i) => i + 1).sort(() => Math.random() - 0.5)
    return { edges: roads.join(' '), order: order.join(' ') }
  },
  code: {
    pseudo: `
function afterEachClosure(n, roads, order)
  groups ← n; every road closed           // @start
  for k ← m − 1 down to 0
    ans[k] ← groups                       // @record
    (u, v) ← roads[order[k]]
    if union(u, v): groups −= 1           // @open
  return ans                              // @done`,
    cpp: `vector<int> afterEachClosure(int n, const vector<pair<int,int>>& roads, const vector<int>& order) {
    int m = roads.size(), groups = n;
    DSU d(n);                                      // @start
    vector<int> ans(m);
    for (int k = m - 1; k >= 0; k--) {
        ans[k] = groups;                           // @record
        auto [u, v] = roads[order[k]];
        if (d.unite(u, v)) groups--;               // @open
    }
    return ans;                                    // @done
}`,
    java: `int[] afterEachClosure(int n, int[][] roads, int[] order) {
    int m = roads.length, groups = n;
    DSU d = new DSU(n);                            // @start
    int[] ans = new int[m];
    for (int k = m - 1; k >= 0; k--) {
        ans[k] = groups;                           // @record
        int[] r = roads[order[k]];
        if (d.union(r[0], r[1])) groups--;         // @open
    }
    return ans;                                    // @done
}`,
    python: `def after_each_closure(n, roads, order):
    groups, d = n, DSU(n)          # @start
    ans = [0] * len(roads)
    for k in range(len(roads) - 1, -1, -1):
        ans[k] = groups            # @record
        u, v = roads[order[k]]
        if d.union(u, v):
            groups -= 1            # @open
    return ans                     # @done`,
    js: `function afterEachClosure(n, roads, order) {
  let groups = n;
  const d = new DSU(n);                    // @start
  const ans = new Array(roads.length);
  for (let k = roads.length - 1; k >= 0; k--) {
    ans[k] = groups;                       // @record
    const [u, v] = roads[order[k]];
    if (d.union(u, v)) groups--;           // @open
  }
  return ans;                              // @done
}`,
    c: `void afterEachClosure(int n, int m, int ru[], int rv[], int order[], int ans[]) {
    int groups = n;
    makeSets(n);                                   // @start
    for (int k = m - 1; k >= 0; k--) {
        ans[k] = groups;                           // @record
        if (unite(ru[order[k]], rv[order[k]])) groups--;   // @open
    }
}                                                  // @done`,
  },
  run: ({ edges, order }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { maxNodes: 8, maxEdges: 8 })
    for (const v of nodes) if (!/^\d+$/.test(v)) throw new Error('Name the towns with numbers, like 1-2 2-3.')
    const ord = String(order).trim().split(/[\s,]+/).filter(Boolean).map(Number)
    if (ord.length !== E.length || [...ord].sort((a, b) => a - b).some((x, i) => x !== i + 1)) throw new Error(`The closing order must list each road number 1 … ${E.length} once.`)
    const labels = [...nodes].sort((a, b) => Number(a) - Number(b))
    return trace((t) => {
      const G = t.graph('g', circle(labels, 36), E, { label: 'roads, numbered in input order' })
      const A = t.array('a', ord.map(() => '?' as Scalar), { label: 'groups after closure 1 … m' })
      const p: Record<string, string> = Object.fromEntries(labels.map((v) => [v, v]))
      const find = (x: string): string => (p[x] === x ? x : (p[x] = find(p[x])))
      const open = new Set<number>()
      let groups = labels.length
      const paint = () => {
        G.clear()
        A.clear()
        E.forEach((e, i) => G.edgeRole(e.from, e.to, open.has(i) ? null : 'dim'))
      }
      paint()
      t.step('start', `Jump to the end: after all ${E.length} closures no road is open, so there are ${labels.length} groups. Now walk the closures backwards, opening one road at a time.`, { k: '–', groups })
      for (let k = ord.length - 1; k >= 0; k--) {
        A.set(k, groups)
        paint()
        A.role(k, 'write')
        t.step('record', `Right after closure ${k + 1} (road ${ord[k]}), exactly the roads closed later are open: answer ${groups}.`, { k: k + 1, groups })
        const e = E[ord[k] - 1]
        const a = find(e.from)
        const b = find(e.to)
        open.add(ord[k] - 1)
        if (a !== b) {
          p[a] = b
          groups--
        }
        paint()
        G.edgeRole(e.from, e.to, 'active')
        t.step('open', `Before closure ${k + 1}, road ${ord[k]} (${e.from}-${e.to}) was open. Reopen it: ${a !== b ? `it joins two groups, so ${groups} are left` : `${e.from} and ${e.to} were joined already, so still ${groups}`}.`, { k: k + 1, groups })
      }
      paint()
      t.step('done', `Answers in closing order: ${A.values().join(' ')}. Each road was opened once, so the whole job is O((n + m) α(n)) instead of a fresh search after every closure.`, { k: '–', groups })
    })
  },
}

/* ───────────────────────── Parity union-find ───────────────────────── */

export const dsuParity: Algorithm = {
  id: 'dsu-parity',
  title: 'Odd or even? Union-find with parities',
  blurb: 'Each node remembers whether it equals its parent (0) or differs (1). Xor along the path gives its relation to the root.',
  legend: { compare: 'the two roots', new: 'just hung under the other root', found: 'consistent', removed: 'contradiction' },
  inputs: [
    { name: 'n', label: 'Number of bits', type: 'number', default: '6', min: 2, max: 7 },
    { name: 'says', label: 'Statements, in order', type: 'string', default: '1-2:even 3-4:odd 5-6:even 1-4:odd 2-3:even 1-6:even', hint: 'a-b:even or a-b:odd (the count of 1s among bits a … b)' },
  ],
  random: () => {
    const n = rint(4, 7)
    const bits = Array.from({ length: n + 1 }, () => rint(0, 1))
    const says: string[] = []
    for (let i = 0; i < rint(4, 6); i++) {
      const a = rint(1, n)
      const b = rint(a, n)
      let x = 0
      for (let j = a; j <= b; j++) x ^= bits[j]
      if (Math.random() < 0.15) x ^= 1
      says.push(`${a}-${b}:${x ? 'odd' : 'even'}`)
    }
    return { n: String(n), says: says.join(' ') }
  },
  code: {
    pseudo: `
p[x] ← x; par[x] ← 0 for x = 0 … n        // @start
function find(x)                          // par[x]: x vs its parent
  if p[x] = x: return x
  r ← find(p[x]); par[x] ^= par[p[x]]; p[x] ← r; return r
function add(a, b, w)                     // prefix[a−1] xor prefix[b] = w
  x ← a − 1; y ← b; rx ← find(x); ry ← find(y)   // @read
  if rx = ry
    if par[x] xor par[y] ≠ w: return false   // @lie
    return true                           // @check
  p[ry] ← rx; par[ry] ← par[x] xor par[y] xor w   // @join
  return true
k ← 0; while k < m and add(statement k): k++   // @done`,
    cpp: `for (int i = 0; i <= n; i++) { p[i] = i; par[i] = 0; }   // @start
int find(int x) {
    if (p[x] == x) return x;
    int r = find(p[x]);
    par[x] ^= par[p[x]]; p[x] = r;
    return r;
}
bool add(int a, int b, int w) {
    int x = a - 1, y = b, rx = find(x), ry = find(y);   // @read
    if (rx == ry) {
        if ((par[x] ^ par[y]) != w) return false;    // @lie
        return true;                                 // @check
    }
    p[ry] = rx; par[ry] = par[x] ^ par[y] ^ w;       // @join
    return true;
}
int k = 0;
while (k < m && add(A[k], B[k], Wd[k])) k++;         // @done`,
    java: `for (int i = 0; i <= n; i++) { p[i] = i; par[i] = 0; }   // @start
int find(int x) {
    if (p[x] == x) return x;
    int r = find(p[x]);
    par[x] ^= par[p[x]]; p[x] = r;
    return r;
}
boolean add(int a, int b, int w) {
    int x = a - 1, y = b, rx = find(x), ry = find(y);   // @read
    if (rx == ry) {
        if ((par[x] ^ par[y]) != w) return false;    // @lie
        return true;                                 // @check
    }
    p[ry] = rx; par[ry] = par[x] ^ par[y] ^ w;       // @join
    return true;
}
int k = 0;
while (k < m && add(A[k], B[k], Wd[k])) k++;         // @done`,
    python: `p, par = list(range(n + 1)), [0] * (n + 1)   # @start

def find(x):
    if p[x] == x:
        return x
    r = find(p[x])
    par[x] ^= par[p[x]]
    p[x] = r
    return r

def add(a, b, w):
    x, y = a - 1, b
    rx, ry = find(x), find(y)        # @read
    if rx == ry:
        if par[x] ^ par[y] != w:
            return False             # @lie
        return True                  # @check
    p[ry] = rx
    par[ry] = par[x] ^ par[y] ^ w    # @join
    return True

k = 0
while k < m and add(*says[k]):
    k += 1                           # @done`,
    js: `const p = Array.from({ length: n + 1 }, (_, i) => i), par = new Array(n + 1).fill(0);   // @start
function find(x) {
  if (p[x] === x) return x;
  const r = find(p[x]);
  par[x] ^= par[p[x]]; p[x] = r;
  return r;
}
function add(a, b, w) {
  const x = a - 1, y = b, rx = find(x), ry = find(y);   // @read
  if (rx === ry) {
    if ((par[x] ^ par[y]) !== w) return false;   // @lie
    return true;                                 // @check
  }
  p[ry] = rx; par[ry] = par[x] ^ par[y] ^ w;     // @join
  return true;
}
let k = 0;
while (k < m && add(...says[k])) k++;            // @done`,
    c: `for (int i = 0; i <= n; i++) { p[i] = i; par[i] = 0; }   // @start
int find(int x) {
    if (p[x] == x) return x;
    int r = find(p[x]);
    par[x] ^= par[p[x]]; p[x] = r;
    return r;
}
int add(int a, int b, int w) {
    int x = a - 1, y = b, rx = find(x), ry = find(y);   // @read
    if (rx == ry) {
        if ((par[x] ^ par[y]) != w) return 0;        // @lie
        return 1;                                    // @check
    }
    p[ry] = rx; par[ry] = par[x] ^ par[y] ^ w;       // @join
    return 1;
}
int k = 0;
while (k < m && add(A[k], B[k], Wd[k])) k++;         // @done`,
  },
  run: ({ n, says }) => {
    const N = needCount(n, 2, 7, 'The number of bits')
    const st: { a: number; b: number; w: number }[] = []
    for (const tok of String(says).trim().split(/[\s,;]+/).filter(Boolean)) {
      const m = /^(\d+)-(\d+):(even|odd)$/i.exec(tok)
      if (!m) throw new Error(`Could not read "${tok}". Write statements like 1-3:odd.`)
      const a = Number(m[1])
      const b = Number(m[2])
      if (a < 1 || b > N || a > b) throw new Error(`${tok}: need 1 ≤ a ≤ b ≤ ${N}.`)
      st.push({ a, b, w: m[3].toLowerCase() === 'odd' ? 1 : 0 })
    }
    if (!st.length || st.length > 8) throw new Error('Give 1 to 8 statements.')
    const labels = Array.from({ length: N + 1 }, (_, i) => `p${i}`)
    return trace((t) => {
      const T = t.tree('f', { label: 'prefix parities p0 … pn (number: differs from parent?)' })
      const F = new Forest(T, labels)
      const par: Record<string, number> = Object.fromEntries(labels.map((v) => [v, 0]))
      const badges = () => {
        for (const v of labels) F.setBadge(v, F.parent[v] === v ? null : `${par[v]}`)
      }
      const find = (x: string): string => {
        if (F.parent[x] === x) return x
        const r = find(F.parent[x])
        par[x] ^= par[F.parent[x]]
        F.parent[x] = r
        return r
      }
      F.clear()
      t.step('start', `p_i is the parity of the first i bits (p0 = 0). "Bits a … b hold an odd number of 1s" means p_(a−1) and p_b differ. ${N + 1} nodes, no relations known yet.`, { says: '–', k: 0 })
      for (let k = 0; k < st.length; k++) {
        const { a, b, w } = st[k]
        const x = `p${a - 1}`
        const y = `p${b}`
        const rx = find(x)
        const ry = find(y)
        F.rebuild()
        badges()
        F.clear()
        F.role(rx, 'compare').role(ry, 'compare')
        const say = `${a}-${b} ${w ? 'odd' : 'even'}`
        t.step('read', `"${say}": ${x} and ${y} must be ${w ? 'different' : 'equal'}. Their roots: ${rx} and ${ry}${x !== rx || y !== ry ? ` (${x} vs root: ${par[x]}, ${y} vs root: ${par[y]})` : ''}.`, { says: say, k })
        if (rx === ry) {
          const got = par[x] ^ par[y]
          F.clear()
          if (got !== w) {
            F.role(x, 'removed').role(rx, 'compare')
            t.step('lie', `Same group: earlier statements already force ${x} xor ${y} = ${par[x]} xor ${par[y]} = ${got} (${got ? 'different' : 'equal'}). "${say}" contradicts them. Statements 1 … ${k} can all be true; the answer is ${k}.`, { says: say, k })
            return
          }
          F.role(rx, 'found')
          t.step('check', `Same group: ${x} xor ${y} = ${got}, exactly what "${say}" says. Consistent, nothing new learned.`, { says: say, k: k + 1 })
          continue
        }
        F.parent[ry] = rx
        par[ry] = par[x] ^ par[y] ^ w
        F.rebuild()
        badges()
        F.clear()
        F.role(ry, 'new').up(ry, 'active')
        t.step('join', `New relation: hang ${ry} under ${rx} with par[${ry}] = ${par[x]} xor ${par[y]} xor ${w} = ${par[ry]}. That one choice makes "${say}" true and keeps every older relation.`, { says: say, k: k + 1 })
      }
      F.clear()
      t.step('done', `All ${st.length} statements fit together: the answer is ${st.length}.`, { says: '–', k: st.length })
    })
  },
}

/* ───────────────────────── Weighted union-find ───────────────────────── */

export const dsuWeights: Algorithm = {
  id: 'dsu-weights',
  title: 'How much heavier? Union-find with offsets',
  blurb: 'Each node stores how much heavier it is than its parent. Adding along the path gives the difference from the root, so any two samples in a group can be compared.',
  legend: { compare: 'the two roots', new: 'just hung under the other root', found: 'answered', removed: 'not known' },
  inputs: [
    { name: 'n', label: 'Number of samples', type: 'number', default: '5', min: 2, max: 8 },
    { name: 'ops', label: 'Measurements and questions', type: 'string', default: '1-2:5 3-4:2 ?1-3 2-3:-1 ?1-4 ?5-1', hint: 'a-b:w (b is w heavier than a) or ?a-b (how much heavier is b?)' },
  ],
  random: () => {
    const n = rint(4, 7)
    const w = Array.from({ length: n + 1 }, () => rint(0, 9))
    const ops: string[] = []
    for (let i = 0; i < rint(5, 7); i++) {
      const a = rint(1, n)
      let b = rint(1, n)
      if (b === a) b = (a % n) + 1
      ops.push(Math.random() < 0.55 ? `${a}-${b}:${w[b] - w[a]}` : `?${a}-${b}`)
    }
    if (!ops.some((o) => o.startsWith('?'))) ops.push('?1-2')
    return { n: String(n), ops: ops.join(' ') }
  },
  code: {
    pseudo: `
p[x] ← x; off[x] ← 0 for every x        // @start
function find(x)                         // off[x]: weight[x] − weight[parent]
  if p[x] = x: return x
  r ← find(p[x]); off[x] += off[p[x]]; p[x] ← r; return r
function measure(a, b, w)                // weight[b] − weight[a] = w
  ra ← find(a); rb ← find(b)             // @measure
  if ra ≠ rb: p[rb] ← ra; off[rb] ← off[a] + w − off[b]   // @join
function ask(a, b)
  if find(a) ≠ find(b): return UNKNOWN   // @unknown
  return off[b] − off[a]                 // @ask`,
    cpp: `for (int i = 0; i <= n; i++) { p[i] = i; off[i] = 0; }   // @start
int find(int x) {
    if (p[x] == x) return x;
    int r = find(p[x]);
    off[x] += off[p[x]]; p[x] = r;
    return r;
}
void measure(int a, int b, long long w) {   // weight[b] - weight[a] = w
    int ra = find(a), rb = find(b);         // @measure
    if (ra != rb) { p[rb] = ra; off[rb] = off[a] + w - off[b]; }   // @join
}
string ask(int a, int b) {
    if (find(a) != find(b)) return "UNKNOWN";   // @unknown
    return to_string(off[b] - off[a]);          // @ask
}`,
    java: `for (int i = 0; i <= n; i++) { p[i] = i; off[i] = 0; }   // @start
int find(int x) {
    if (p[x] == x) return x;
    int r = find(p[x]);
    off[x] += off[p[x]]; p[x] = r;
    return r;
}
void measure(int a, int b, long w) {        // weight[b] - weight[a] = w
    int ra = find(a), rb = find(b);         // @measure
    if (ra != rb) { p[rb] = ra; off[rb] = off[a] + w - off[b]; }   // @join
}
String ask(int a, int b) {
    if (find(a) != find(b)) return "UNKNOWN";   // @unknown
    return String.valueOf(off[b] - off[a]);     // @ask
}`,
    python: `p, off = list(range(n + 1)), [0] * (n + 1)   # @start

def find(x):
    if p[x] == x:
        return x
    r = find(p[x])
    off[x] += off[p[x]]
    p[x] = r
    return r

def measure(a, b, w):        # weight[b] - weight[a] = w
    ra, rb = find(a), find(b)          # @measure
    if ra != rb:
        p[rb] = ra
        off[rb] = off[a] + w - off[b]  # @join

def ask(a, b):
    if find(a) != find(b):
        return 'UNKNOWN'               # @unknown
    return off[b] - off[a]             # @ask`,
    js: `const p = Array.from({ length: n + 1 }, (_, i) => i), off = new Array(n + 1).fill(0);   // @start
function find(x) {
  if (p[x] === x) return x;
  const r = find(p[x]);
  off[x] += off[p[x]]; p[x] = r;
  return r;
}
function measure(a, b, w) {              // weight[b] - weight[a] = w
  const ra = find(a), rb = find(b);      // @measure
  if (ra !== rb) { p[rb] = ra; off[rb] = off[a] + w - off[b]; }   // @join
}
function ask(a, b) {
  if (find(a) !== find(b)) return 'UNKNOWN';   // @unknown
  return off[b] - off[a];                      // @ask
}`,
    c: `for (int i = 0; i <= n; i++) { p[i] = i; off[i] = 0; }   // @start
int find(int x) {
    if (p[x] == x) return x;
    int r = find(p[x]);
    off[x] += off[p[x]]; p[x] = r;
    return r;
}
void measure(int a, int b, long long w) {   /* weight[b] - weight[a] = w */
    int ra = find(a), rb = find(b);         // @measure
    if (ra != rb) { p[rb] = ra; off[rb] = off[a] + w - off[b]; }   // @join
}
void ask(int a, int b) {
    if (find(a) != find(b)) { puts("UNKNOWN"); return; }   // @unknown
    printf("%lld\\n", off[b] - off[a]);                     // @ask
}`,
  },
  run: ({ n, ops }) => {
    const N = needCount(n, 2, 8, 'The number of samples')
    const list: { q: boolean; a: number; b: number; w: number }[] = []
    for (const tok of String(ops).trim().split(/[\s,;]+/).filter(Boolean)) {
      const m = /^(\?)?(\d+)-(\d+)(?::(-?\d+))?$/.exec(tok)
      if (!m || (!m[1] && m[4] === undefined) || (m[1] && m[4] !== undefined)) throw new Error(`Could not read "${tok}". Write 1-2:5 for a measurement or ?1-2 for a question.`)
      const a = Number(m[2])
      const b = Number(m[3])
      if (a < 1 || a > N || b < 1 || b > N) throw new Error(`${tok}: samples go from 1 to ${N}.`)
      if (m[4] !== undefined && Math.abs(Number(m[4])) > 99) throw new Error(`${tok}: keep each difference within ±99.`)
      list.push({ q: !!m[1], a, b, w: Number(m[4] ?? 0) })
    }
    if (!list.length || list.length > 9) throw new Error('Give 1 to 9 measurements and questions.')
    const labels = Array.from({ length: N }, (_, i) => String(i + 1))
    // the measurements must agree with each other
    {
      const p: number[] = Array.from({ length: N + 1 }, (_, i) => i)
      const off: number[] = new Array(N + 1).fill(0)
      const find = (x: number): number => {
        if (p[x] === x) return x
        const r = find(p[x])
        off[x] += off[p[x]]
        p[x] = r
        return r
      }
      for (const o of list) {
        if (o.q) continue
        const ra = find(o.a)
        const rb = find(o.b)
        if (ra === rb && off[o.b] - off[o.a] !== o.w) throw new Error(`${o.a}-${o.b}:${o.w} disagrees with earlier measurements (they give ${off[o.b] - off[o.a]}).`)
        if (ra !== rb) {
          p[rb] = ra
          off[rb] = off[o.a] + o.w - off[o.b]
        }
      }
    }
    const sign = (x: number) => (x >= 0 ? `+${x}` : `${x}`)
    return trace((t) => {
      const T = t.tree('f', { label: 'samples (number: heavier than parent by)' })
      const F = new Forest(T, labels)
      const off: Record<string, number> = Object.fromEntries(labels.map((v) => [v, 0]))
      const badges = () => {
        for (const v of labels) F.setBadge(v, F.parent[v] === v ? null : sign(off[v]))
      }
      const find = (x: string): string => {
        if (F.parent[x] === x) return x
        const r = find(F.parent[x])
        off[x] += off[F.parent[x]]
        F.parent[x] = r
        return r
      }
      F.clear()
      t.step('start', `${N} samples, nothing measured. Each node will store how much heavier it is than its parent; a root stores nothing.`, { op: '–', answer: '–' })
      for (const o of list) {
        const a = String(o.a)
        const b = String(o.b)
        if (o.q) {
          const ra = find(a)
          const rb = find(b)
          F.rebuild()
          badges()
          F.clear()
          const op = `? ${a} ${b}`
          if (ra !== rb) {
            F.role(ra, 'compare').role(rb, 'compare').role(b, 'removed')
            t.step('unknown', `How much heavier is ${b} than ${a}? Their roots differ (${ra} and ${rb}): no chain of measurements links them. UNKNOWN.`, { op, answer: 'UNKNOWN' })
          } else {
            F.role(ra, 'compare').role(b, 'found')
            t.step('ask', `Same root ${ra}. ${a === ra ? `${a} is the root itself` : `${a} is ${sign(off[a])} from ${ra}`}, ${b === ra ? `${b} is the root itself` : `${b} is ${sign(off[b])}`}: ${b} − ${a} = ${off[b]} − ${off[a] < 0 ? `(${off[a]})` : off[a]} = ${off[b] - off[a]} grams.`, { op, answer: off[b] - off[a] })
          }
          continue
        }
        const ra = find(a)
        const rb = find(b)
        F.rebuild()
        badges()
        F.clear()
        F.role(ra, 'compare').role(rb, 'compare')
        const op = `! ${a} ${b} ${o.w}`
        t.step('measure', `${b} is ${o.w >= 0 ? `${o.w} heavier` : `${-o.w} lighter`} than ${a}. Roots: ${ra} and ${rb}${ra === rb ? ', the same: this measurement agrees with what we know and adds nothing' : ''}.`, { op, answer: '–' })
        if (ra === rb) continue
        F.parent[rb] = ra
        off[rb] = off[a] + o.w - off[b]
        F.rebuild()
        badges()
        F.clear()
        F.role(rb, 'new').up(rb, 'active')
        t.step('join', `Hang ${rb} under ${ra} with off[${rb}] = off[${a}] + ${o.w} − off[${b}] = ${off[a]} ${o.w < 0 ? '−' : '+'} ${Math.abs(o.w)} − ${off[b] < 0 ? `(${off[b]})` : off[b]} = ${off[rb]}. Then ${b}'s weight minus ${a}'s comes out as exactly ${o.w}.`, { op, answer: '–' })
      }
    })
  },
}

/* ───────────────────────── Islands appearing ───────────────────────── */

export const dsuIslands: Algorithm = {
  id: 'dsu-islands',
  title: 'Islands rising from the sea',
  blurb: 'A new land cell is a new island. Every neighbouring island it touches merges into it, one union and one island fewer each time.',
  legend: { new: 'new land', compare: 'neighbour from another island', found: 'already land' },
  inputs: [
    { name: 'R', label: 'Rows', type: 'number', default: '4', min: 1, max: 6 },
    { name: 'C', label: 'Columns', type: 'number', default: '5', min: 1, max: 7 },
    { name: 'cells', label: 'Cells that rise, in order', type: 'string', default: '1-1 1-3 2-2 1-2 3-4 4-5 3-5 2-2 4-4', hint: 'row-column, from 1' },
  ],
  random: () => {
    const R = rint(3, 5)
    const C = rint(4, 6)
    return { R: String(R), C: String(C), cells: Array.from({ length: rint(6, 10) }, () => `${rint(1, R)}-${rint(1, C)}`).join(' ') }
  },
  code: {
    pseudo: `
count ← 0; all water                      // @start
for each cell x that rises
  if land[x]: answer count; continue      // @repeat
  land[x] ← true; count += 1              // @land
  for each land neighbour y of x
    if union(x, y): count −= 1            // @merge
  answer count                            // @done`,
    cpp: `int count = 0;                               // @start
for (auto [r, c] : cells) {
    int x = r * C + c;
    if (land[x]) { out.push_back(count); continue; }   // @repeat
    land[x] = true; count++;                 // @land
    for (auto [dr, dc] : dirs) {
        int rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < R && cc >= 0 && cc < C && land[rr * C + cc])
            if (d.unite(x, rr * C + cc)) count--;   // @merge
    }
    out.push_back(count);                    // @done
}`,
    java: `int count = 0;                               // @start
for (int[] cell : cells) {
    int r = cell[0], c = cell[1], x = r * C + c;
    if (land[x]) { out.add(count); continue; }   // @repeat
    land[x] = true; count++;                 // @land
    for (int[] d : dirs) {
        int rr = r + d[0], cc = c + d[1];
        if (rr >= 0 && rr < R && cc >= 0 && cc < C && land[rr * C + cc])
            if (dsu.union(x, rr * C + cc)) count--;   // @merge
    }
    out.add(count);                          // @done
}`,
    python: `count = 0                                    # @start
for r, c in cells:
    x = r * C + c
    if land[x]:
        out.append(count)
        continue                             # @repeat
    land[x] = True
    count += 1                               # @land
    for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        rr, cc = r + dr, c + dc
        if 0 <= rr < R and 0 <= cc < C and land[rr * C + cc]:
            if d.union(x, rr * C + cc):
                count -= 1                   # @merge
    out.append(count)                        # @done`,
    js: `let count = 0;                               // @start
for (const [r, c] of cells) {
  const x = r * C + c;
  if (land[x]) { out.push(count); continue; }   // @repeat
  land[x] = true; count++;                   // @land
  for (const [dr, dc] of dirs) {
    const rr = r + dr, cc = c + dc;
    if (rr >= 0 && rr < R && cc >= 0 && cc < C && land[rr * C + cc])
      if (d.union(x, rr * C + cc)) count--;   // @merge
  }
  out.push(count);                           // @done
}`,
    c: `int count = 0;                               // @start
for (int i = 0; i < k; i++) {
    int r = cr[i], c = cc_[i], x = r * C + c;
    if (land[x]) { out[i] = count; continue; }   // @repeat
    land[x] = 1; count++;                    // @land
    for (int d = 0; d < 4; d++) {
        int rr = r + dr[d], cc = c + dc[d];
        if (rr >= 0 && rr < R && cc >= 0 && cc < C && land[rr * C + cc])
            if (unite(x, rr * C + cc)) count--;   // @merge
    }
    out[i] = count;                          // @done
}`,
  },
  run: ({ R, C, cells }) => {
    const Rn = needCount(R, 1, 6, 'Rows')
    const Cn = needCount(C, 1, 7, 'Columns')
    const list: [number, number][] = []
    for (const tok of String(cells).trim().split(/[\s,;]+/).filter(Boolean)) {
      const m = /^(\d+)-(\d+)$/.exec(tok)
      if (!m) throw new Error(`Could not read "${tok}". Write cells like 2-3 (row 2, column 3).`)
      const r = Number(m[1])
      const c = Number(m[2])
      if (r < 1 || r > Rn || c < 1 || c > Cn) throw new Error(`${tok} is outside the ${Rn} × ${Cn} map.`)
      list.push([r - 1, c - 1])
    }
    if (!list.length || list.length > 14) throw new Error('Give 1 to 14 cells.')
    return trace((t) => {
      const G = t.grid('g', Array.from({ length: Rn }, () => Array.from({ length: Cn }, () => '~' as Scalar)), { label: 'map (letters: which island)' })
      const p = Array.from({ length: Rn * Cn }, (_, i) => i)
      const name: Record<number, string> = {}
      const land = new Set<number>()
      let next = 0
      const find = (x: number): number => (p[x] === x ? x : (p[x] = find(p[x])))
      const draw = () => {
        for (const x of land) G.set(Math.floor(x / Cn), x % Cn, name[find(x)])
      }
      let count = 0
      t.step('start', `A ${Rn} × ${Cn} map of water (~). Cells rise one at a time; after each, count the islands.`, { count })
      list.forEach(([r, c]) => {
        const x = r * Cn + c
        G.clear()
        if (land.has(x)) {
          G.role(r, c, 'found')
          t.step('repeat', `Cell (${r + 1}, ${c + 1}) is land already. Still ${plural(count, 'island')}.`, { count })
          return
        }
        land.add(x)
        count++
        name[x] = String.fromCharCode(65 + (next++ % 26))
        draw()
        G.role(r, c, 'new')
        t.step('land', `Cell (${r + 1}, ${c + 1}) rises: a new island ${name[x]} of one cell. ${plural(count, 'island')}.`, { count })
        for (const [dr, dc] of DIRS) {
          const rr = r + dr
          const cc = c + dc
          if (rr < 0 || rr >= Rn || cc < 0 || cc >= Cn || !land.has(rr * Cn + cc)) continue
          const a = find(x)
          const b = find(rr * Cn + cc)
          if (a === b) continue
          const was = name[a]
          p[a] = b
          count--
          draw()
          G.clear()
          G.role(r, c, 'new').role(rr, cc, 'compare')
          t.step('merge', `It touches island ${name[b]} at (${rr + 1}, ${cc + 1}): union them, and ${was} becomes part of ${name[b]}. ${plural(count, 'island')}.`, { count })
        }
      })
      G.clear()
      t.step('done', `${plural(count, 'island')} at the end. Each cell did at most 4 unions, so k cells cost O(k α(RC)), with no flood fill after each step.`, { count })
    })
  },
}

/* ───────────────────────── Rising water ───────────────────────── */

export const dsuSwim: Algorithm = {
  id: 'dsu-swim',
  title: 'Swim when the water rises',
  blurb: 'Open cells from lowest to highest, joining each to its open neighbours. The level at which the two corners first share a group is the answer.',
  legend: { active: 'cell opened now', found: 'reachable from the start', dim: 'under water, not reachable yet', compare: 'the goal corner' },
  inputs: [{ name: 'h', label: 'Heights', type: 'string', default: '0,2,4,3 1,8,3,7 5,6,2,9 4,5,1,3', hint: 'Rows separated by spaces, heights by commas' }],
  random: () => {
    const n = rint(3, 4)
    const vals = Array.from({ length: n * n }, (_, i) => i).sort(() => Math.random() - 0.5)
    return { h: Array.from({ length: n }, (_, r) => vals.slice(r * n, r * n + n).join(',')).join(' ') }
  },
  code: {
    pseudo: `
sort cells by height                       // @start
for each cell x in that order
  open x; union x with every open neighbour   // @open
  if find(top-left) = find(bottom-right)
    return height[x]                       // @done`,
    cpp: `sort(order.begin(), order.end(), [&](int a, int b) { return h[a] < h[b]; });   // @start
for (int x : order) {
    on[x] = true;
    for (int y : neighbours(x)) if (on[y]) d.unite(x, y);   // @open
    if (on[0] && on[N - 1] && d.find(0) == d.find(N - 1))
        return h[x];                                     // @done
}`,
    java: `order.sort((a, b) -> h[a] - h[b]);                       // @start
for (int x : order) {
    on[x] = true;
    for (int y : neighbours(x)) if (on[y]) d.union(x, y);   // @open
    if (on[0] && on[N - 1] && d.find(0) == d.find(N - 1))
        return h[x];                                     // @done
}`,
    python: `order = sorted(range(N), key=lambda x: h[x])     # @start
for x in order:
    on[x] = True
    for y in neighbours(x):
        if on[y]:
            d.union(x, y)                       # @open
    if on[0] and on[N - 1] and d.find(0) == d.find(N - 1):
        return h[x]                             # @done`,
    js: `order.sort((a, b) => h[a] - h[b]);                       // @start
for (const x of order) {
  on[x] = true;
  for (const y of neighbours(x)) if (on[y]) d.union(x, y);  // @open
  if (on[0] && on[N - 1] && d.find(0) === d.find(N - 1))
    return h[x];                                         // @done
}`,
    c: `qsort(order, N, sizeof(int), byHeight);                  // @start
for (int k = 0; k < N; k++) {
    int x = order[k];
    on[x] = 1;
    for (int j = 0; j < deg(x); j++) if (on[nb(x, j)]) unite(x, nb(x, j));   // @open
    if (on[0] && on[N - 1] && find(0) == find(N - 1))
        return h[x];                                     // @done
}`,
  },
  run: ({ h }) => {
    const rows = String(h).trim().split(/\s+/).filter(Boolean).map((r) => r.split(',').map((x) => Number(x)))
    const n = rows.length
    if (n < 1 || n > 5 || rows.some((r) => r.length !== n)) throw new Error('Give a square of heights, 1 to 5 rows, each with the same number of values.')
    if (rows.flat().some((x) => !Number.isInteger(x) || x < 0 || x > 99)) throw new Error('Heights are whole numbers from 0 to 99.')
    const N = n * n
    const hv = rows.flat()
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => hv[a] - hv[b] || a - b)
    return trace((t) => {
      const G = t.grid('g', rows as Scalar[][], { label: 'pool floor heights' })
      const p = Array.from({ length: N }, (_, i) => i)
      const find = (x: number): number => (p[x] === x ? x : (p[x] = find(p[x])))
      const on = new Set<number>()
      const paint = () => {
        G.clear()
        for (const x of on) G.role(Math.floor(x / n), x % n, on.has(0) && find(x) === find(0) ? 'found' : 'dim')
        if (!on.has(N - 1)) G.role(n - 1, n - 1, 'compare')
      }
      paint()
      t.step('start', `Water level t covers every cell of height ≤ t. Take the cells from lowest to highest: ${order.slice(0, 6).map((x) => hv[x]).join(', ')}${N > 6 ? ', …' : ''}.`, { level: '–' })
      for (const x of order) {
        on.add(x)
        const r = Math.floor(x / n)
        const c = x % n
        let joined = 0
        for (const [dr, dc] of DIRS) {
          const rr = r + dr
          const cc = c + dc
          if (rr < 0 || rr >= n || cc < 0 || cc >= n || !on.has(rr * n + cc)) continue
          const a = find(x)
          const b = find(rr * n + cc)
          if (a !== b) {
            p[a] = b
            joined++
          }
        }
        paint()
        G.role(r, c, 'active')
        const done = on.has(0) && on.has(N - 1) && find(0) === find(N - 1)
        if (done) {
          t.step('done', `At level ${hv[x]} cell (${r + 1}, ${c + 1}) goes under and the two corners share a group: you can swim across. The answer is ${hv[x]}: the smallest possible largest height on a route, the same minimax idea as Kruskal.`, { level: hv[x] })
          return
        }
        t.step('open', `Level ${hv[x]}: cell (${r + 1}, ${c + 1}) goes under${joined ? ` and joins ${plural(joined, 'neighbouring group')}` : ''}. ${on.has(0) ? 'The corners are not connected yet.' : 'The start corner is still dry.'}`, { level: hv[x] })
      }
    })
  },
}

export const algorithms3: Algorithm[] = [dsuReverse, dsuParity, dsuWeights, dsuIslands, dsuSwim]
