import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { parseEdges } from '../graph-basics/kit'
import { circle } from '../shortest-paths/kit'
import { Forest, needCount, parentRow, parsePairs, randomPairs, upTo } from './kit'

/*
 * Union-find — part 1: the plain forest (quick union), path compression,
 * union by size, and finding the one extra edge that closes a loop.
 */

const links = (k: number) => `${k} link${k === 1 ? '' : 's'}`

/* ───────────────────────── Quick union: the plain forest ───────────────────────── */

export const dsuQuickUnion: Algorithm = {
  id: 'dsu-quick-union',
  title: 'Union-find as a forest',
  blurb: 'Every group is a tree. find climbs to the root; union hangs one root under the other. Careless unions grow tall trees.',
  legend: { compare: 'the two roots', new: 'just hung under another root', active: 'the root find reached' },
  inputs: [
    { name: 'n', label: 'Number of people', type: 'number', default: '6', min: 2, max: 9 },
    { name: 'pairs', label: 'Unions, in order', type: 'string', default: '1-2 3-4 2-4 4-5 1-3 5-6', hint: 'Pairs like 1-2 (join the groups of 1 and 2)' },
  ],
  random: () => {
    const n = rint(5, 8)
    return { n: String(n), pairs: randomPairs(n, rint(4, 7)) }
  },
  code: {
    pseudo: `
function makeSets(n)
  parent[x] ← x for every x            // @start
function find(x)
  while parent[x] ≠ x: x ← parent[x]   // @find
  return x
function union(a, b)
  a ← find(a); b ← find(b)
  if a = b: return                     // @same
  parent[a] ← b                        // @link`,
    cpp: `vector<int> parent;
void makeSets(int n) {
    parent.resize(n + 1);
    iota(parent.begin(), parent.end(), 0);   // @start
}
int find(int x) {
    while (parent[x] != x) x = parent[x];    // @find
    return x;
}
void unite(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return;                      // @same
    parent[a] = b;                           // @link
}`,
    java: `int[] parent;
void makeSets(int n) {
    parent = new int[n + 1];
    for (int i = 0; i <= n; i++) parent[i] = i;   // @start
}
int find(int x) {
    while (parent[x] != x) x = parent[x];         // @find
    return x;
}
void union(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return;                           // @same
    parent[a] = b;                                // @link
}`,
    python: `def make_sets(n):
    return list(range(n + 1))   # @start

def find(parent, x):
    while parent[x] != x:
        x = parent[x]           # @find
    return x

def union(parent, a, b):
    a, b = find(parent, a), find(parent, b)
    if a == b:
        return                  # @same
    parent[a] = b               # @link`,
    js: `function makeSets(n) {
  return Array.from({ length: n + 1 }, (_, i) => i);   // @start
}
function find(parent, x) {
  while (parent[x] !== x) x = parent[x];               // @find
  return x;
}
function union(parent, a, b) {
  a = find(parent, a); b = find(parent, b);
  if (a === b) return;                                 // @same
  parent[a] = b;                                       // @link
}`,
    c: `int parent[MAXN];
void makeSets(int n) {
    for (int i = 0; i <= n; i++) parent[i] = i;   // @start
}
int find(int x) {
    while (parent[x] != x) x = parent[x];         // @find
    return x;
}
void unite(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return;                           // @same
    parent[a] = b;                                // @link
}`,
  },
  run: ({ n, pairs }) => {
    const N = needCount(n, 2, 9)
    const ops = parsePairs(String(pairs), N, 10)
    const labels = upTo(N)
    return trace((t) => {
      const T = t.tree('f', { label: 'forest: one tree per group' })
      const P = t.grid('p', parentRow(labels), { label: 'parent[x]', rowLabels: ['parent'], colLabels: labels })
      const F = new Forest(T, labels, P)
      t.step('start', `${N} people, ${N} groups. Each person is a tree of one node and is its own root: parent[x] = x.`, { a: '–', b: '–' })
      for (const [a, b] of ops) {
        const pa = F.path(a)
        const pb = F.path(b)
        const ra = pa.at(-1)!
        const rb = pb.at(-1)!
        F.clear()
        for (let i = 0; i + 1 < pa.length; i++) F.up(pa[i], 'active')
        for (let i = 0; i + 1 < pb.length; i++) F.up(pb[i], 'active')
        F.role(ra, 'compare').role(rb, 'compare')
        t.step('find', `union(${a}, ${b}): find(${a}) climbs ${links(pa.length - 1)} to root ${ra}; find(${b}) climbs ${links(pb.length - 1)} to root ${rb}.`, { a, b, 'find(a)': ra, 'find(b)': rb })
        if (ra === rb) {
          F.clear()
          F.role(ra, 'found')
          t.step('same', `Both roots are ${ra}: ${a} and ${b} are already in one group. Nothing changes.`, { a, b, 'find(a)': ra, 'find(b)': rb })
          continue
        }
        F.link(ra, rb)
        F.clear()
        F.role(ra, 'new').up(ra, 'active').cell(ra, 'write')
        t.step('link', `parent[${ra}] = ${rb}: root ${ra} and its whole tree now hang under ${rb}. ${F.groups()} group${F.groups() === 1 ? '' : 's'} left; the tallest tree is ${F.height()} link${F.height() === 1 ? '' : 's'} high.`, { a, b, 'find(a)': ra, 'find(b)': rb })
      }
      const deep = labels.reduce((x, y) => (F.depth(y) > F.depth(x) ? y : x))
      const path = F.path(deep)
      F.clear()
      for (let i = 0; i + 1 < path.length; i++) F.up(path[i], 'active')
      F.role(deep, 'compare').role(path.at(-1)!, 'active')
      t.step('find', `The deepest person is ${deep}: find(${deep}) climbs ${links(path.length - 1)}. Unions that always hang the left root under the right can build a chain, and then one find costs O(n). The next two lessons fix that.`, { a: deep, b: '–', 'find(a)': path.at(-1)!, 'find(b)': '–' })
    })
  },
}

/* ───────────────────────── Path compression ───────────────────────── */

export const dsuCompress: Algorithm = {
  id: 'dsu-compress',
  title: 'Path compression',
  blurb: 'On the way back from the root, point every node you passed straight at the root. The next find from any of them takes one step.',
  legend: { active: 'where find is now', window: 'the path find climbed', new: 'just re-pointed at the root', found: 'the root' },
  inputs: [
    { name: 'n', label: 'Chain length', type: 'number', default: '6', min: 3, max: 8 },
    { name: 'x', label: 'find(x)', type: 'number', default: '1', min: 1, max: 8 },
  ],
  random: () => {
    const n = rint(4, 8)
    return { n: String(n), x: String(rint(1, Math.max(1, n - 2))) }
  },
  code: {
    pseudo: `
for x ← 1 to n − 1: parent[x] ← x + 1   // @build
function find(x)
  if parent[x] = x: return x            // @root
  r ← find(parent[x])                   // @climb
  parent[x] ← r                         // @point
  return r                              // @done`,
    cpp: `for (int x = 1; x < n; x++) parent[x] = x + 1;   // @build
int find(int x) {
    if (parent[x] == x) return x;   // @root
    int r = find(parent[x]);        // @climb
    parent[x] = r;                  // @point
    return r;                       // @done
}`,
    java: `for (int x = 1; x < n; x++) parent[x] = x + 1;   // @build
int find(int x) {
    if (parent[x] == x) return x;   // @root
    int r = find(parent[x]);        // @climb
    parent[x] = r;                  // @point
    return r;                       // @done
}`,
    python: `for x in range(1, n):
    parent[x] = x + 1        # @build

def find(x):
    if parent[x] == x:
        return x             # @root
    r = find(parent[x])      # @climb
    parent[x] = r            # @point
    return r                 # @done`,
    js: `for (let x = 1; x < n; x++) parent[x] = x + 1;   // @build
function find(x) {
  if (parent[x] === x) return x;   // @root
  const r = find(parent[x]);       // @climb
  parent[x] = r;                   // @point
  return r;                        // @done
}`,
    c: `for (int x = 1; x < n; x++) parent[x] = x + 1;   // @build
int find(int x) {
    if (parent[x] == x) return x;   // @root
    int r = find(parent[x]);        // @climb
    parent[x] = r;                  // @point
    return r;                       // @done
}`,
  },
  run: ({ n, x }) => {
    const N = needCount(n, 3, 8, 'The chain length')
    const X = String(needCount(x, 1, N, 'x'))
    const labels = upTo(N)
    return trace((t) => {
      const T = t.tree('f', { label: 'one group' })
      const P = t.grid('p', parentRow(labels), { label: 'parent[x]', rowLabels: ['parent'], colLabels: labels })
      const F = new Forest(T, labels, P)
      for (let i = 1; i < N; i++) F.parent[String(i)] = String(i + 1)
      F.rebuild()
      t.step('build', `Careless unions built a chain: 1 under 2 under 3 … under ${N}. It is one group with root ${N}, but find(1) must climb ${links(N - 1)}.`, { x: X, r: '–' })
      const path = F.path(X)
      const root = path.at(-1)!
      for (let i = 0; i < path.length; i++) {
        F.clear()
        for (let j = 0; j < i; j++) F.up(path[j], 'window')
        if (i + 1 < path.length) {
          F.role(path[i], 'active')
          t.step('climb', `find(${path[i]}): ${path[i]} is not a root, so ask its parent: find(${F.parent[path[i]]}).`, { x: path[i], r: '?' })
        } else {
          F.role(root, 'found')
          t.step('root', `parent[${root}] = ${root}: ${root} is the root. Now every waiting call gets the answer ${root} on its way back.`, { x: root, r: root })
        }
      }
      const moved: string[] = []
      for (let i = path.length - 2; i >= 0; i--) {
        const v = path[i]
        const was = F.parent[v]
        F.link(v, root)
        F.clear()
        F.role(root, 'found')
        if (was === root) {
          F.role(v, 'active').up(v, 'done')
          t.step('point', `${v}'s parent is already the root ${root}; nothing to change.`, { x: v, r: root })
        } else {
          moved.push(v)
          F.role(v, 'new').up(v, 'active').cell(v, 'write')
          t.step('point', `parent[${v}] = ${root}: ${v} (and everything under it) now points straight at the root, skipping ${links(path.length - 1 - i - 1)}.`, { x: v, r: root })
        }
      }
      F.clear()
      F.role(root, 'found')
      for (const v of path.slice(0, -1)) F.up(v, 'done')
      t.step('done', `find(${X}) returns ${root}. ${moved.length ? `It re-pointed ${moved.join(', ')}` : 'Nothing needed re-pointing'}. Each of ${path.slice(0, -1).join(', ') || X} now reaches the root in one step, so the next find from any of them is O(1). The tallest path is now ${links(F.height())}.`, { x: X, r: root })
    })
  },
}

/* ───────────────────────── Union by size ───────────────────────── */

export const dsuBySize: Algorithm = {
  id: 'dsu-by-size',
  title: 'Union by size, with path compression',
  blurb: 'Always hang the smaller tree under the bigger one. A node only moves down when its group at least doubles, so no tree is taller than log₂ n.',
  legend: { compare: 'the two roots', new: 'smaller root, just hung under the bigger', active: 're-pointed by compression', found: 'same group' },
  inputs: [
    { name: 'n', label: 'Number of people', type: 'number', default: '8', min: 2, max: 9 },
    { name: 'pairs', label: 'Unions, in order', type: 'string', default: '1-2 3-4 1-3 5-6 6-1 7-8 8-4 2-8', hint: 'Pairs like 1-2' },
  ],
  random: () => {
    const n = rint(6, 9)
    return { n: String(n), pairs: randomPairs(n, rint(5, 8)) }
  },
  code: {
    pseudo: `
parent[x] ← x; size[x] ← 1 for every x   // @start
function find(x)
  if parent[x] ≠ x: parent[x] ← find(parent[x])   // @compress
  return parent[x]
function union(a, b)
  a ← find(a); b ← find(b)               // @find
  if a = b: return false                 // @same
  if size[a] < size[b]: swap a, b
  parent[b] ← a; size[a] += size[b]      // @link
for each pair (a, b): union(a, b)        // @done`,
    cpp: `void makeSets(int n) {
    parent.resize(n + 1); sz.assign(n + 1, 1);
    iota(parent.begin(), parent.end(), 0);           // @start
}
int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]); // @compress
    return parent[x];
}
bool unite(int a, int b) {
    a = find(a); b = find(b);                        // @find
    if (a == b) return false;                        // @same
    if (sz[a] < sz[b]) swap(a, b);
    parent[b] = a; sz[a] += sz[b];                   // @link
    return true;
}
for (auto [a, b] : pairs) unite(a, b);               // @done`,
    java: `void makeSets(int n) {
    parent = new int[n + 1]; size = new int[n + 1];
    for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }   // @start
}
int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]); // @compress
    return parent[x];
}
boolean union(int a, int b) {
    a = find(a); b = find(b);                        // @find
    if (a == b) return false;                        // @same
    if (size[a] < size[b]) { int t = a; a = b; b = t; }
    parent[b] = a; size[a] += size[b];               // @link
    return true;
}
for (int[] p : pairs) union(p[0], p[1]);             // @done`,
    python: `parent = list(range(n + 1))
size = [1] * (n + 1)             # @start

def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])   # @compress
    return parent[x]

def union(a, b):
    a, b = find(a), find(b)      # @find
    if a == b:
        return False             # @same
    if size[a] < size[b]:
        a, b = b, a
    parent[b] = a
    size[a] += size[b]           # @link
    return True

for a, b in pairs:
    union(a, b)                  # @done`,
    js: `const parent = Array.from({ length: n + 1 }, (_, i) => i);
const size = new Array(n + 1).fill(1);               // @start
function find(x) {
  if (parent[x] !== x) parent[x] = find(parent[x]);  // @compress
  return parent[x];
}
function union(a, b) {
  a = find(a); b = find(b);                          // @find
  if (a === b) return false;                         // @same
  if (size[a] < size[b]) [a, b] = [b, a];
  parent[b] = a; size[a] += size[b];                 // @link
  return true;
}
for (const [a, b] of pairs) union(a, b);             // @done`,
    c: `void makeSets(int n) {
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }   // @start
}
int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]); // @compress
    return parent[x];
}
int unite(int a, int b) {
    a = find(a); b = find(b);                        // @find
    if (a == b) return 0;                            // @same
    if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
    parent[b] = a; sz[a] += sz[b];                   // @link
    return 1;
}
for (int i = 0; i < m; i++) unite(pa[i], pb[i]);     // @done`,
  },
  run: ({ n, pairs }) => {
    const N = needCount(n, 2, 9)
    const ops = parsePairs(String(pairs), N, 10)
    const labels = upTo(N)
    return trace((t) => {
      const T = t.tree('f', { label: 'forest (size under each root)' })
      const P = t.grid('p', parentRow(labels), { label: 'parent[x]', rowLabels: ['parent'], colLabels: labels })
      const F = new Forest(T, labels, P)
      const sizes = () => {
        for (const v of labels) F.setBadge(v, F.parent[v] === v ? `size ${F.size[v]}` : null)
      }
      sizes()
      t.step('start', `${N} groups of size 1. The size is kept only at each root; it is all union by size needs.`, { a: '–', b: '–' })
      const find = (x: string) => {
        const path = F.path(x)
        const r = path.at(-1)!
        const moved = path.slice(0, -2)
        if (moved.length) {
          for (const v of moved) F.parent[v] = r
          F.rebuild()
          F.clear()
          for (const v of moved) F.role(v, 'active').up(v, 'active').cell(v, 'write')
          F.role(r, 'found')
          t.step('compress', `find(${x}) climbed ${links(path.length - 1)} and pointed ${moved.join(', ')} straight at the root ${r} on the way back.`, { a: x, b: '–' })
        }
        return r
      }
      for (const [a, b] of ops) {
        const ra = find(a)
        const rb = find(b)
        F.clear()
        F.role(ra, 'compare').role(rb, 'compare')
        t.step('find', `union(${a}, ${b}): the roots are ${ra}${ra === rb ? '' : ` (size ${F.size[ra]}) and ${rb} (size ${F.size[rb]})`}.`, { a, b, 'find(a)': ra, 'find(b)': rb })
        if (ra === rb) {
          F.clear()
          F.role(ra, 'found')
          t.step('same', `Same root: ${a} and ${b} are already together.`, { a, b, 'find(a)': ra, 'find(b)': rb })
          continue
        }
        const [big, small] = F.size[ra] >= F.size[rb] ? [ra, rb] : [rb, ra]
        F.size[big] += F.size[small]
        F.link(small, big)
        sizes()
        F.clear()
        F.role(small, 'new').up(small, 'active').cell(small, 'write')
        t.step('link', `${F.size[small] === F.size[big] - F.size[small] ? `Sizes tie, so either way works: ${small}` : `The smaller root ${small}`} goes under ${big}; ${big}'s group now has ${F.size[big]} people. Only the ${F.size[small]} in the smaller tree got one step deeper.`, { a, b, 'find(a)': ra, 'find(b)': rb })
      }
      F.clear()
      t.step('done', `${F.groups()} group${F.groups() === 1 ? '' : 's'}, tallest tree ${links(F.height())}; log₂ ${N} ≈ ${Math.log2(N).toFixed(1)}. With both tricks, each operation costs α(n) on average: at most 4 for any n you will ever meet.`, { a: '–', b: '–' })
    })
  },
}

/* ───────────────────────── The extra edge that closes a loop ───────────────────────── */

export const dsuRedundant: Algorithm = {
  id: 'dsu-redundant',
  title: 'Find the edge that closes a loop',
  blurb: 'Add edges one by one. An edge whose two ends already share a root joins nothing new: it closes a cycle.',
  legend: { active: 'the edge being added', dim: 'not added yet', removed: 'closes a loop', compare: 'the two roots' },
  inputs: [{ name: 'edges', label: 'Edges, in order', type: 'string', default: '1-2 2-3 4-5 1-4 3-5 2-5', hint: 'Edges like 1-2' }],
  random: () => {
    const n = rint(5, 7)
    const roads: string[] = []
    for (let i = 2; i <= n; i++) roads.push(`${rint(1, i - 1)}-${i}`)
    roads.sort(() => Math.random() - 0.5)
    for (let k = 0; k < 20; k++) {
      const a = rint(1, n)
      const b = rint(1, n)
      if (a !== b && !roads.includes(`${a}-${b}`) && !roads.includes(`${b}-${a}`)) {
        roads.splice(rint(Math.floor(roads.length / 2), roads.length), 0, `${a}-${b}`)
        break
      }
    }
    return { edges: roads.join(' ') }
  },
  code: {
    pseudo: `
function redundant(edges)
  parent[x] ← x for every x        // @start
  for each edge (u, v) in order
    a ← find(u); b ← find(v)       // @check
    if a = b: return (u, v)        // @cycle
    parent[a] ← b                  // @join
  return none                      // @done`,
    cpp: `pair<int,int> redundant(int n, const vector<pair<int,int>>& edges) {
    vector<int> parent(n + 1);
    iota(parent.begin(), parent.end(), 0);       // @start
    function<int(int)> find = [&](int x) {
        return parent[x] == x ? x : parent[x] = find(parent[x]);
    };
    for (auto [u, v] : edges) {
        int a = find(u), b = find(v);            // @check
        if (a == b) return {u, v};               // @cycle
        parent[a] = b;                           // @join
    }
    return {-1, -1};                             // @done
}`,
    java: `int[] parent;
int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }
int[] redundant(int n, int[][] edges) {
    parent = new int[n + 1];
    for (int i = 0; i <= n; i++) parent[i] = i;  // @start
    for (int[] e : edges) {
        int a = find(e[0]), b = find(e[1]);      // @check
        if (a == b) return e;                    // @cycle
        parent[a] = b;                           // @join
    }
    return null;                                 // @done
}`,
    python: `def redundant(n, edges):
    parent = list(range(n + 1))      # @start

    def find(x):
        if parent[x] != x:
            parent[x] = find(parent[x])
        return parent[x]

    for u, v in edges:
        a, b = find(u), find(v)      # @check
        if a == b:
            return (u, v)            # @cycle
        parent[a] = b                # @join
    return None                      # @done`,
    js: `function redundant(n, edges) {
  const parent = Array.from({ length: n + 1 }, (_, i) => i);   // @start
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const [u, v] of edges) {
    const a = find(u), b = find(v);    // @check
    if (a === b) return [u, v];        // @cycle
    parent[a] = b;                     // @join
  }
  return null;                         // @done
}`,
    c: `int parent[MAXN];
int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }
int redundant(int n, int m, int eu[], int ev[]) {   /* index of the edge, or -1 */
    for (int i = 0; i <= n; i++) parent[i] = i;     // @start
    for (int i = 0; i < m; i++) {
        int a = find(eu[i]), b = find(ev[i]);       // @check
        if (a == b) return i;                       // @cycle
        parent[a] = b;                              // @join
    }
    return -1;                                      // @done
}`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { maxNodes: 8, maxEdges: 10 })
    for (const v of nodes) if (!/^\d+$/.test(v)) throw new Error('Name the nodes with numbers, like 1-2 2-3.')
    const labels = [...nodes].sort((a, b) => Number(a) - Number(b))
    return trace((t) => {
      const G = t.graph('g', circle(labels, 36), E, { label: 'edges added in order' })
      const T = t.tree('f', { label: 'union-find forest' })
      const F = new Forest(T, labels)
      const tree = new Set<number>()
      const paint = () => {
        G.clear()
        F.clear()
        E.forEach((e, i) => G.edgeRole(e.from, e.to, tree.has(i) ? null : 'dim'))
      }
      paint()
      t.step('start', `${labels.length} nodes, each its own group. Add the ${E.length} edges in order and watch for one whose ends are already joined.`, { edge: '–', 'find(u)': '–', 'find(v)': '–' })
      for (let i = 0; i < E.length; i++) {
        const { from: u, to: v } = E[i]
        const a = F.root(u)
        const b = F.root(v)
        F.path(u).slice(0, -1).forEach((x) => F.parent[x] !== a && F.link(x, a))
        F.path(v).slice(0, -1).forEach((x) => F.parent[x] !== b && F.link(x, b))
        F.rebuild()
        paint()
        G.edgeRole(u, v, 'active')
        F.role(a, 'compare').role(b, 'compare')
        t.step('check', `Edge ${u}-${v}: find(${u}) = ${a}, find(${v}) = ${b}.`, { edge: `${u}-${v}`, 'find(u)': a, 'find(v)': b })
        if (a === b) {
          paint()
          G.edgeRole(u, v, 'removed')
          F.role(a, 'found')
          t.step('cycle', `Both ends already have root ${a}: there was a path from ${u} to ${v} before this edge, so ${u}-${v} closes a loop. It is the redundant edge; removing it leaves a tree.`, { edge: `${u}-${v}`, 'find(u)': a, 'find(v)': b })
          return
        }
        F.link(a, b)
        tree.add(i)
        paint()
        G.edgeRole(u, v, 'active')
        F.role(a, 'new').up(a, 'active')
        t.step('join', `Different roots: the edge joins two groups. parent[${a}] = ${b}. ${F.groups()} group${F.groups() === 1 ? '' : 's'} left.`, { edge: `${u}-${v}`, 'find(u)': a, 'find(v)': b })
      }
      paint()
      t.step('done', `Every edge joined two different groups, so these edges have no loop: they form a forest of ${F.groups()} tree${F.groups() === 1 ? '' : 's'}.`, { edge: '–', 'find(u)': '–', 'find(v)': '–' })
    })
  },
}

export const algorithms1: Algorithm[] = [dsuQuickUnion, dsuCompress, dsuBySize, dsuRedundant]
