import type { Page } from '../../../types'

export const heavyLight: Page = {
  id: 'heavy-light',
  title: 'Heavy-light decomposition: paths become a few array ranges',
  summary: 'Cut the tree into chains along the biggest child. Any path crosses O(log n) chains, and each chain is one range of an array.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'A road network shaped like a tree. Tolls change on single roads, and drivers ask for the total toll between two towns. A segment tree handles changes and sums on an array. Can we lay the tree out as an array so every path is only a few ranges?',
    },
    {
      t: 'why',
      problem: 'Towns are joined by roads in the shape of a tree. Tolls change every day, and drivers ask for the total toll between two towns.',
      first: 'Walk along the road from one town to the other and add the tolls.',
      hurts: 'A long, thin tree has routes of 10⁵ roads, and 10⁵ drivers ask. A segment tree would be fast, but it works on an **array**, not on a tree.',
      idea: 'Cut the tree into long chains and lay them one after another in an array. If each route uses only a **few chains**, it becomes a few ranges, and ranges are easy.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Subtree size', md: 'How many nodes hang below a node, with itself.' },
        { term: 'Heavy child', md: 'The child with the biggest subtree. The others are light.' },
        { term: 'Chain', md: 'Nodes joined by heavy edges, from top to bottom.' },
        { term: 'Head', md: 'The top node of a chain.' },
      ],
    },
    { t: 'viz', algo: 'ads-road-names', caption: 'A road keeps its name on the larger side. Then count how many names you meet on a long drive.' },
    {
      t: 'think',
      items: [
        { ask: 'What can I do well already?', md: 'Sums over a **range** of an array, with changes. A segment tree does both quickly.' },
        { ask: 'Why does that not help in a tree?', md: 'A route in a tree is not a range. If I number the towns as they come, the numbers on a route are scattered.' },
        { ask: 'What if the tree were one long chain?', md: 'Then a route would be a range. So cut the tree into chains, and write one after the other.' },
        { ask: 'Which chains? A route should use only a few of them.', md: 'At each fork, let the chain go on to the **larger** side. If a route leaves a chain, it goes to a side with at most half of the towns. That happens at most 17 times for 10⁵ towns.' },
        { ask: 'So what is the method?', md: 'Chains along the heavy children, laid out in one array, and one range question for each chain. That is **heavy-light decomposition**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'ads-hld-build',
      caption: 'Each node’s heavy child has the biggest subtree. Chains follow heavy edges and fill the array in one stretch each.',
      ask: [{ at: 'heavy', nth: 2, q: 'ads-q-hld-heavy' }],
    },
    {
      t: 'md',
      md: `
**Why few chains?** A light child's subtree is at most half of its parent's (the heavy child is at least as big). So going down a light edge at least halves the subtree size, which can happen only log₂ n times. Any path to the root crosses O(log n) light edges, and so O(log n) chains.

**The numbering.** The DFS visits the heavy child first, so each chain gets consecutive positions. A segment tree over those positions answers any piece of a chain in one range query.
`,
    },
    {
      t: 'viz',
      algo: 'ads-hld-query',
      caption: 'Move the end whose chain head is deeper, add its piece of the chain, and jump above the chain.',
      ask: [{ at: 'chain', q: 'ads-q-hld-total' }],
    },
    {
      t: 'idea',
      md: '**Heavy child first** makes each chain one range, and **light edges halve the size**, so a path is O(log n) ranges: O(log² n) per query with a segment tree.',
      points: ['Heavy child = biggest subtree', 'Path query: jump from the deeper chain head', 'Subtree of v = positions pos[v] .. pos[v] + size[v] − 1'],
    },
    {
      t: 'steps',
      title: 'By hand: the path from 9 to 12',
      items: [
        { title: 'Look at the chains', md: '9 is on the chain that starts at 0. 12 is on the chain 2, 11, 12.' },
        { title: 'Move the deeper head', md: 'Head 2 is deeper than head 0. Add the whole piece 2, 11, 12 in one range: 7 + 3 + 2 = 12.' },
        { title: 'Jump over the chain', md: 'The parent of 2 is 0, so we stand at 0.' },
        { title: 'Now both are on one chain', md: 'Add 0, 1, 3, 6, 9 in one range: 4 + 2 + 1 + 8 + 1 = 16.' },
        { title: 'Answer', md: '28, from two ranges. The path has eight nodes.' },
      ],
    },
    {
      t: 'code',
      title: 'Path sums with point updates',
      code: {
        cpp: `int n, cur;
vector<int> par, heavy, head, pos, depth, sz;
vector<vector<int>> kids;
vector<long long> val, bit;                       // Fenwick tree over positions

void bitAdd(int i, long long d) { for (i++; i <= n; i += i & -i) bit[i] += d; }
long long bitSum(int i) { long long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; }
long long rangeSum(int l, int r) { return bitSum(r) - (l ? bitSum(l - 1) : 0); }

void decompose(int v, int h) {
    head[v] = h; pos[v] = cur++;
    if (heavy[v] != -1) decompose(heavy[v], h);   // the chain goes on
    for (int c : kids[v]) if (c != heavy[v]) decompose(c, c);   // a new chain
}

// parent[0] = 0 is the root, and parent[v] < v for every other node.
void build(const vector<int>& parent, const vector<long long>& values) {
    n = parent.size(); par = parent; val = values;
    kids.assign(n, {}); sz.assign(n, 1); heavy.assign(n, -1);
    head.assign(n, 0); pos.assign(n, 0); depth.assign(n, 0); bit.assign(n + 1, 0);
    for (int v = 1; v < n; v++) { kids[par[v]].push_back(v); depth[v] = depth[par[v]] + 1; }
    for (int v = n - 1; v > 0; v--) sz[par[v]] += sz[v];
    for (int v = 0; v < n; v++)
        for (int c : kids[v]) if (heavy[v] == -1 || sz[c] > sz[heavy[v]]) heavy[v] = c;
    cur = 0; decompose(0, 0);
    for (int v = 0; v < n; v++) bitAdd(pos[v], val[v]);
}

void update(int v, long long x) { bitAdd(pos[v], x - val[v]); val[v] = x; }

long long pathSum(int u, int v) {
    long long s = 0;
    while (head[u] != head[v]) {
        if (depth[head[u]] < depth[head[v]]) swap(u, v);
        s += rangeSum(pos[head[u]], pos[u]);      // u's piece of its chain
        u = par[head[u]];
    }
    if (depth[u] > depth[v]) swap(u, v);
    return s + rangeSum(pos[u], pos[v]);          // the last, shared chain
}`,
        java: `static int n, cur;
static int[] par, heavy, head, pos, depth, sz;
static List<Integer>[] kids;
static long[] val, bit;                           // Fenwick tree over positions

static void bitAdd(int i, long d) { for (i++; i <= n; i += i & -i) bit[i] += d; }
static long bitSum(int i) { long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; }
static long rangeSum(int l, int r) { return bitSum(r) - (l > 0 ? bitSum(l - 1) : 0); }

static void decompose(int v, int h) {
    head[v] = h; pos[v] = cur++;
    if (heavy[v] != -1) decompose(heavy[v], h);   // the chain goes on
    for (int c : kids[v]) if (c != heavy[v]) decompose(c, c);   // a new chain
}

// parent[0] = 0 is the root, and parent[v] < v for every other node.
@SuppressWarnings("unchecked")
static void build(int[] parent, long[] values) {
    n = parent.length; par = parent; val = values.clone();
    kids = new List[n];
    for (int v = 0; v < n; v++) kids[v] = new ArrayList<>();
    sz = new int[n]; heavy = new int[n]; head = new int[n]; pos = new int[n]; depth = new int[n];
    bit = new long[n + 1];
    Arrays.fill(sz, 1); Arrays.fill(heavy, -1);
    for (int v = 1; v < n; v++) { kids[par[v]].add(v); depth[v] = depth[par[v]] + 1; }
    for (int v = n - 1; v > 0; v--) sz[par[v]] += sz[v];
    for (int v = 0; v < n; v++)
        for (int c : kids[v]) if (heavy[v] == -1 || sz[c] > sz[heavy[v]]) heavy[v] = c;
    cur = 0; decompose(0, 0);
    for (int v = 0; v < n; v++) bitAdd(pos[v], val[v]);
}

static void update(int v, long x) { bitAdd(pos[v], x - val[v]); val[v] = x; }

static long pathSum(int u, int v) {
    long s = 0;
    while (head[u] != head[v]) {
        if (depth[head[u]] < depth[head[v]]) { int t = u; u = v; v = t; }
        s += rangeSum(pos[head[u]], pos[u]);      // u's piece of its chain
        u = par[head[u]];
    }
    if (depth[u] > depth[v]) { int t = u; u = v; v = t; }
    return s + rangeSum(pos[u], pos[v]);          // the last, shared chain
}`,
        python: `import sys
sys.setrecursionlimit(1 << 20)

def build(parent, values):
    """parent[0] = 0 is the root, and parent[v] < v for every other node."""
    global n, par, val, kids, heavy, head, pos, depth, bit
    n, par, val = len(parent), parent, list(values)
    kids = [[] for _ in range(n)]
    depth, sz = [0] * n, [1] * n
    for v in range(1, n):
        kids[par[v]].append(v)
        depth[v] = depth[par[v]] + 1
    for v in range(n - 1, 0, -1):
        sz[par[v]] += sz[v]
    heavy = [max(ks, key=lambda c: sz[c]) if ks else -1 for ks in kids]
    head, pos, cur = [0] * n, [0] * n, 0

    def decompose(v, h):
        nonlocal cur
        head[v], pos[v] = h, cur
        cur += 1
        if heavy[v] != -1:
            decompose(heavy[v], h)              # the chain goes on
        for c in kids[v]:
            if c != heavy[v]:
                decompose(c, c)                 # a new chain

    decompose(0, 0)
    bit = [0] * (n + 1)
    for v in range(n):
        bit_add(pos[v], val[v])

def bit_add(i, d):                              # Fenwick tree over positions
    i += 1
    while i <= n:
        bit[i] += d; i += i & -i

def bit_sum(i):                                 # positions 0 .. i
    s, i = 0, i + 1
    while i > 0:
        s += bit[i]; i -= i & -i
    return s

def range_sum(l, r):
    return bit_sum(r) - (bit_sum(l - 1) if l else 0)

def update(v, x):
    bit_add(pos[v], x - val[v]); val[v] = x

def path_sum(u, v):
    s = 0
    while head[u] != head[v]:
        if depth[head[u]] < depth[head[v]]:
            u, v = v, u
        s += range_sum(pos[head[u]], pos[u])    # u's piece of its chain
        u = par[head[u]]
    if depth[u] > depth[v]:
        u, v = v, u
    return s + range_sum(pos[u], pos[v])        # the last, shared chain`,
        js: `let n, par, val, kids, heavy, head, pos, depth, bit;

const bitAdd = (i, d) => { for (i++; i <= n; i += i & -i) bit[i] += d; };
const bitSum = (i) => { let s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; };
const rangeSum = (l, r) => bitSum(r) - (l ? bitSum(l - 1) : 0);

// parent[0] = 0 is the root, and parent[v] < v for every other node.
function build(parent, values) {
  n = parent.length; par = parent; val = values.slice();
  kids = Array.from({ length: n }, () => []);
  depth = new Array(n).fill(0);
  const sz = new Array(n).fill(1);
  for (let v = 1; v < n; v++) { kids[par[v]].push(v); depth[v] = depth[par[v]] + 1; }
  for (let v = n - 1; v > 0; v--) sz[par[v]] += sz[v];
  heavy = kids.map((ks) => ks.reduce((b, c) => (b === -1 || sz[c] > sz[b] ? c : b), -1));
  head = new Array(n).fill(0); pos = new Array(n).fill(0);
  let cur = 0;
  const decompose = (v, h) => {
    head[v] = h; pos[v] = cur++;
    if (heavy[v] !== -1) decompose(heavy[v], h);   // the chain goes on
    for (const c of kids[v]) if (c !== heavy[v]) decompose(c, c);   // a new chain
  };
  decompose(0, 0);
  bit = new Array(n + 1).fill(0);
  for (let v = 0; v < n; v++) bitAdd(pos[v], val[v]);
}

function update(v, x) { bitAdd(pos[v], x - val[v]); val[v] = x; }

function pathSum(u, v) {
  let s = 0;
  while (head[u] !== head[v]) {
    if (depth[head[u]] < depth[head[v]]) [u, v] = [v, u];
    s += rangeSum(pos[head[u]], pos[u]);          // u's piece of its chain
    u = par[head[u]];
  }
  if (depth[u] > depth[v]) [u, v] = [v, u];
  return s + rangeSum(pos[u], pos[v]);            // the last, shared chain
}`,
        c: `#define MAXN 200005
int n, cur, par[MAXN], heavy[MAXN], head[MAXN], pos[MAXN], depth[MAXN], sz[MAXN];
int first_kid[MAXN], next_kid[MAXN];             /* children as linked lists */
long long val[MAXN], bit[MAXN];                  /* Fenwick tree over positions */

void bit_add(int i, long long d) { for (i++; i <= n; i += i & -i) bit[i] += d; }
long long bit_sum(int i) { long long s = 0; for (i++; i > 0; i -= i & -i) s += bit[i]; return s; }
long long range_sum(int l, int r) { return bit_sum(r) - (l ? bit_sum(l - 1) : 0); }

void decompose(int v, int h) {
    head[v] = h; pos[v] = cur++;
    if (heavy[v] != -1) decompose(heavy[v], h);  /* the chain goes on */
    for (int c = first_kid[v]; c != -1; c = next_kid[c])
        if (c != heavy[v]) decompose(c, c);      /* a new chain */
}

/* par[0] = 0 is the root, and par[v] < v; fill par[] and val[] first. */
void build(void) {
    for (int v = 0; v < n; v++) { first_kid[v] = -1; sz[v] = 1; heavy[v] = -1; bit[v + 1] = 0; }
    for (int v = n - 1; v > 0; v--) { next_kid[v] = first_kid[par[v]]; first_kid[par[v]] = v; }
    depth[0] = 0;
    for (int v = 1; v < n; v++) depth[v] = depth[par[v]] + 1;
    for (int v = n - 1; v > 0; v--) sz[par[v]] += sz[v];
    for (int v = 1; v < n; v++) {
        int p = par[v];
        if (heavy[p] == -1 || sz[v] > sz[heavy[p]]) heavy[p] = v;
    }
    cur = 0; decompose(0, 0);
    for (int v = 0; v < n; v++) bit_add(pos[v], val[v]);
}

void update(int v, long long x) { bit_add(pos[v], x - val[v]); val[v] = x; }

long long path_sum(int u, int v) {
    long long s = 0;
    while (head[u] != head[v]) {
        if (depth[head[u]] < depth[head[v]]) { int t = u; u = v; v = t; }
        s += range_sum(pos[head[u]], pos[u]);    /* u's piece of its chain */
        u = par[head[u]];
    }
    if (depth[u] > depth[v]) { int t = u; u = v; v = t; }
    return s + range_sum(pos[u], pos[v]);        /* the last, shared chain */
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Road trees', md: 'Tolls, loads or delays on a network without loops, when both changes and questions keep coming.' },
        { place: 'Company charts', md: '"Total budget along the line from this person to the director", while budgets change.' },
        { place: 'Link monitoring', md: 'The slowest link between two machines in a tree of switches: a maximum in place of a sum.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How often can the road change its name?',
          ask: 'A tree has 1,000 towns. On the way from the root to some town, how often can you change to another chain at most?',
          work: [
            'Each change goes to a side with at most half of the towns.',
            '1,000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1.',
            'That is nine halvings.',
          ],
          answer: '9 times at most',
        },
        {
          title: 'One long line',
          ask: 'The tree is a single line of 1,000 towns. How many chains are there, and what does a question cost?',
          work: [
            'Each town has only one child, so the chain never ends.',
            'All the towns are on one chain.',
            'A route is one range.',
          ],
          answer: 'one chain, and one question to the segment tree',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Values on edges',
      md: 'If tolls sit on roads, store each road’s toll at its lower town. Then the last range must skip the LCA: use pos[u] + 1 .. pos[v].',
    },
    { t: 'check', title: 'Check yourself', ids: ['ads-q-hld-light', 'ads-q-hld-subtree', 'ads-q-hld-cost', 'ads-q-hld-edge'] },
    {
      t: 'deeper',
      title: 'The proof, and what else rides on the same numbering',
      blocks: [
        {
          t: 'md',
          md: `
**Light edges halve.** If c is a light child of v, some sibling h has size[h] ≥ size[c], so size[v] ≥ 1 + size[c] + size[h] > 2·size[c]. Walking from any node up to the root, each light edge at least doubles the subtree size, and sizes never exceed n: at most log₂ n light edges. A path u–v is two such walks, so at most 2·log₂ n + 1 chain pieces.

**Cost.** With a segment tree, each piece is O(log n): O(log² n) per path query or path update. A path update with lazy tags costs the same.
`,
        },
        {
          t: 'md',
          md: `
**Subtrees for free.** Because the DFS finishes a node's whole subtree before leaving it, the subtree of v occupies positions pos[v] .. pos[v] + size[v] − 1. One numbering answers both path and subtree queries: "add x to the whole department under v" is one range update.

**The LCA, too.** The same loop without the sums ends with u and v on one chain; the shallower of the two is the LCA. That is O(log n) with no table, a handy alternative to binary lifting.
`,
        },
      ],
    },
  ],
}

export const centroid: Page = {
  id: 'centroid',
  title: 'Centroid decomposition: divide and conquer on trees',
  summary: 'Remove a node that leaves pieces of at most half the size, and repeat in each piece. Every path then passes through one centroid we can name.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: '"How many pairs of towns are exactly k roads apart?" Checking every pair is O(n²). For arrays, divide and conquer splits at the middle. A tree has no middle, but it has a centroid: a node whose removal leaves pieces of at most half the size.',
    },
    {
      t: 'why',
      problem: 'In a tree of 10⁵ towns, a delivery firm asks: how many pairs of towns are exactly 20 roads apart?',
      first: 'From each town, walk outwards and count the towns at distance 20.',
      hurts: 'That is up to 10⁵ walks over up to 10⁵ towns: 10¹⁰ steps.',
      idea: 'Divide and conquer. Find a town in the **middle**, and count only the pairs whose route passes through it. Remove it. The rest falls into pieces of at most half the size, so do the same in each.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Centroid', md: 'A node whose removal leaves pieces of at most half the nodes.' },
        { term: 'Piece', md: 'A connected part that is left after some centroids were removed.' },
        { term: 'Centroid tree', md: 'The centroids, each placed under the one that was removed just before it in its area.' },
      ],
    },
    { t: 'viz', algo: 'ads-fair-split', caption: 'Start at A and follow the depot. When does it stop walking?' },
    {
      t: 'think',
      items: [
        { ask: 'Where do I look for pairs of towns first?', md: 'At one town X. Every route either passes through X, or it does not. The two kinds can be counted separately.' },
        { ask: 'How do I count the routes through X?', md: 'One walk from X gives the distance to every town. Two distances that add up to 20 make a pair, if they lie on different sides of X.' },
        { ask: 'And the routes that miss X?', md: 'They lie completely inside one of the pieces that are left without X. That is the same question on a smaller map.' },
        { ask: 'Which X is a good choice?', md: 'One that leaves only **small** pieces. In a chain, the end leaves one piece that is hardly smaller. The middle halves it.' },
        { ask: 'So what is the method?', md: 'Take the town where no piece is larger than half, count the routes through it, remove it, and do the same in each piece. That is **centroid decomposition**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'ads-centroid',
      caption: 'Walk towards any piece bigger than half until none is left. That node is the centroid; remove it and repeat in each piece.',
      ask: [{ at: 'centroid', nth: 3, q: 'ads-q-cen-piece' }],
    },
    {
      t: 'md',
      md: `
**Finding a centroid.** Compute subtree sizes from any node. Walk into a child whose subtree has more than half the nodes. When no such child exists, you stand on a centroid. Every tree has one.

**Why it helps.** Each piece is at most half the size, so the centroids nest only log₂ n levels deep, the **centroid tree**. Every node belongs to O(log n) pieces, so work done "for every node in every piece" totals O(n log n).
`,
    },
    {
      t: 'md',
      md: `
**Paths.** For any two nodes u and v, take the first centroid removed that lies on the path u–v. It is the LCA of u and v in the centroid tree, so u and v each have it among their O(log n) centroid ancestors.

So a question about paths becomes: for each centroid c, combine the paths that go through c. To count paths of length k, gather depths from c in each piece and pair them up with a count array.
`,
    },
    {
      t: 'idea',
      md: '**Split at the centroid, recurse on the pieces**: depth O(log n), and every path u–v passes through a centroid that is an ancestor of both in the centroid tree.',
      points: ['Centroid: every piece ≤ n / 2', 'Each node is in O(log n) pieces', 'Path u–v ↔ their LCA in the centroid tree'],
    },
    {
      t: 'steps',
      title: 'By hand: the tree of 11 nodes above',
      items: [
        { title: 'Start at 0', md: 'The part below 1 has 8 of the 11 nodes, more than half. Step to 1.' },
        { title: 'Keep stepping', md: 'The part below 2 has 7, and the part below 3 has 6. Step to 2, then to 3.' },
        { title: 'Stop at 3', md: 'No piece around it has more than 5 nodes. So 3 is the centroid.' },
        { title: 'Remove it', md: 'Three pieces are left, with 5, 3 and 2 nodes. Each one gets its own centroid.' },
        { title: 'Count the levels', md: 'Pieces halve every time, so even 10⁵ nodes need at most 17 levels.' },
      ],
    },
    {
      t: 'code',
      title: 'Nearest marked node',
      code: {
        cpp: `// Each node keeps its centroid ancestors with their distances.
// mark(v) paints v; nearest(v) is the distance to the closest painted node.
const int INF = 1e9;
vector<vector<int>> adj;
vector<int> sz, best;
vector<bool> removed;
vector<vector<pair<int,int>>> anc;              // (centroid, distance)

int calcSize(int v, int p) {
    sz[v] = 1;
    for (int c : adj[v]) if (c != p && !removed[c]) sz[v] += calcSize(c, v);
    return sz[v];
}
int findCentroid(int v, int p, int total) {
    for (int c : adj[v])
        if (c != p && !removed[c] && sz[c] > total / 2) return findCentroid(c, v, total);
    return v;
}
void collect(int v, int p, int c, int d) {     // distances from centroid c in its piece
    anc[v].push_back({c, d});
    for (int u : adj[v]) if (u != p && !removed[u]) collect(u, v, c, d + 1);
}
void decompose(int v) {
    int c = findCentroid(v, -1, calcSize(v, -1));
    collect(c, -1, c, 0);
    removed[c] = true;
    for (int u : adj[c]) if (!removed[u]) decompose(u);
}
void init(int n) {                              // after filling adj
    sz.assign(n, 0); best.assign(n, INF); removed.assign(n, false); anc.assign(n, {});
    decompose(0);
}
void mark(int v) { for (auto [c, d] : anc[v]) best[c] = min(best[c], d); }
int nearest(int v) {
    int r = INF;
    for (auto [c, d] : anc[v]) r = min(r, best[c] + d);
    return r;
}`,
        java: `// Each node keeps its centroid ancestors with their distances.
// mark(v) paints v; nearest(v) is the distance to the closest painted node.
static final int INF = 1_000_000_000;
static List<Integer>[] adj;
static int[] sz, best;
static boolean[] removed;
static List<int[]>[] anc;                        // {centroid, distance}

static int calcSize(int v, int p) {
    sz[v] = 1;
    for (int c : adj[v]) if (c != p && !removed[c]) sz[v] += calcSize(c, v);
    return sz[v];
}
static int findCentroid(int v, int p, int total) {
    for (int c : adj[v])
        if (c != p && !removed[c] && sz[c] > total / 2) return findCentroid(c, v, total);
    return v;
}
static void collect(int v, int p, int c, int d) {   // distances from centroid c in its piece
    anc[v].add(new int[] { c, d });
    for (int u : adj[v]) if (u != p && !removed[u]) collect(u, v, c, d + 1);
}
static void decompose(int v) {
    int c = findCentroid(v, -1, calcSize(v, -1));
    collect(c, -1, c, 0);
    removed[c] = true;
    for (int u : adj[c]) if (!removed[u]) decompose(u);
}
@SuppressWarnings("unchecked")
static void init(int n) {                        // after filling adj
    sz = new int[n]; best = new int[n]; removed = new boolean[n]; anc = new List[n];
    Arrays.fill(best, INF);
    for (int v = 0; v < n; v++) anc[v] = new ArrayList<>();
    decompose(0);
}
static void mark(int v) { for (int[] e : anc[v]) best[e[0]] = Math.min(best[e[0]], e[1]); }
static int nearest(int v) {
    int r = INF;
    for (int[] e : anc[v]) r = Math.min(r, best[e[0]] + e[1]);
    return r;
}`,
        python: `import sys
sys.setrecursionlimit(1 << 20)
INF = float('inf')
# Each node keeps its centroid ancestors with their distances.
# mark(v) paints v; nearest(v) is the distance to the closest painted node.

def init(adjacency):
    global adj, sz, best, removed, anc
    adj, n = adjacency, len(adjacency)
    sz, best, removed = [0] * n, [INF] * n, [False] * n
    anc = [[] for _ in range(n)]                # (centroid, distance)
    decompose(0)

def calc_size(v, p):
    sz[v] = 1
    for c in adj[v]:
        if c != p and not removed[c]:
            sz[v] += calc_size(c, v)
    return sz[v]

def find_centroid(v, p, total):
    for c in adj[v]:
        if c != p and not removed[c] and sz[c] > total // 2:
            return find_centroid(c, v, total)
    return v

def collect(v, p, c, d):                        # distances from centroid c in its piece
    anc[v].append((c, d))
    for u in adj[v]:
        if u != p and not removed[u]:
            collect(u, v, c, d + 1)

def decompose(v):
    c = find_centroid(v, -1, calc_size(v, -1))
    collect(c, -1, c, 0)
    removed[c] = True
    for u in adj[c]:
        if not removed[u]:
            decompose(u)

def mark(v):
    for c, d in anc[v]:
        best[c] = min(best[c], d)

def nearest(v):
    return min(best[c] + d for c, d in anc[v])`,
        js: `// Each node keeps its centroid ancestors with their distances.
// mark(v) paints v; nearest(v) is the distance to the closest painted node.
let adj, sz, best, removed, anc;

function calcSize(v, p) {
  sz[v] = 1;
  for (const c of adj[v]) if (c !== p && !removed[c]) sz[v] += calcSize(c, v);
  return sz[v];
}
function findCentroid(v, p, total) {
  for (const c of adj[v])
    if (c !== p && !removed[c] && sz[c] > total / 2) return findCentroid(c, v, total);
  return v;
}
function collect(v, p, c, d) {                  // distances from centroid c in its piece
  anc[v].push([c, d]);
  for (const u of adj[v]) if (u !== p && !removed[u]) collect(u, v, c, d + 1);
}
function decompose(v) {
  const c = findCentroid(v, -1, calcSize(v, -1));
  collect(c, -1, c, 0);
  removed[c] = true;
  for (const u of adj[c]) if (!removed[u]) decompose(u);
}
function init(adjacency) {
  adj = adjacency;
  const n = adj.length;
  sz = new Array(n).fill(0); best = new Array(n).fill(Infinity);
  removed = new Array(n).fill(false); anc = Array.from({ length: n }, () => []);
  decompose(0);
}
function mark(v) { for (const [c, d] of anc[v]) best[c] = Math.min(best[c], d); }
function nearest(v) {
  let r = Infinity;
  for (const [c, d] of anc[v]) r = Math.min(r, best[c] + d);
  return r;
}`,
        c: `/* Each node keeps its centroid ancestors with their distances.
   mark(v) paints v; nearest(v) is the distance to the closest painted node. */
#define MAXN 100005
#define LOGN 18
#define INF 1000000000
int head_e[MAXN], nxt[2 * MAXN], to[2 * MAXN], ecnt;   /* adjacency lists */
int sz[MAXN], best[MAXN], removed[MAXN];
int anc_c[MAXN][LOGN], anc_d[MAXN][LOGN], anc_n[MAXN];  /* (centroid, distance) */

void add_edge(int u, int v) { to[ecnt] = v; nxt[ecnt] = head_e[u]; head_e[u] = ecnt++; }
int calc_size(int v, int p) {
    sz[v] = 1;
    for (int e = head_e[v]; e != -1; e = nxt[e])
        if (to[e] != p && !removed[to[e]]) sz[v] += calc_size(to[e], v);
    return sz[v];
}
int find_centroid(int v, int p, int total) {
    for (int e = head_e[v]; e != -1; e = nxt[e])
        if (to[e] != p && !removed[to[e]] && sz[to[e]] > total / 2) return find_centroid(to[e], v, total);
    return v;
}
void collect(int v, int p, int c, int d) {      /* distances from centroid c in its piece */
    anc_c[v][anc_n[v]] = c; anc_d[v][anc_n[v]++] = d;
    for (int e = head_e[v]; e != -1; e = nxt[e])
        if (to[e] != p && !removed[to[e]]) collect(to[e], v, c, d + 1);
}
void decompose(int v) {
    int c = find_centroid(v, -1, calc_size(v, -1));
    collect(c, -1, c, 0);
    removed[c] = 1;
    for (int e = head_e[c]; e != -1; e = nxt[e]) if (!removed[to[e]]) decompose(to[e]);
}
/* Before adding edges: head_e[v] = -1 for all v, ecnt = 0. Then: */
void init(int n) {
    for (int v = 0; v < n; v++) { best[v] = INF; removed[v] = 0; anc_n[v] = 0; }
    decompose(0);
}
void mark(int v) {
    for (int i = 0; i < anc_n[v]; i++) if (anc_d[v][i] < best[anc_c[v][i]]) best[anc_c[v][i]] = anc_d[v][i];
}
int nearest(int v) {
    int r = INF;
    for (int i = 0; i < anc_n[v]; i++) if (best[anc_c[v][i]] + anc_d[v][i] < r) r = best[anc_c[v][i]] + anc_d[v][i];
    return r;
}`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Nearest open shop', md: 'Shops open one by one, and people ask for the closest one along the roads of a tree.' },
        { place: 'Counting pairs', md: '"How many pairs are at most k apart?" on a tree-shaped network of machines.' },
        { place: 'Not a map centre', md: 'The centroid balances the **number of nodes**, not the distances. The middle by distance can be another node.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How many rounds?',
          ask: 'A tree has 1,000,000 towns. How often can a piece be split until only single towns are left?',
          work: [
            'Each round leaves pieces of at most half the size.',
            '2²⁰ = 1,048,576 is just above a million.',
            'So after 19 halvings a piece has one town.',
          ],
          answer: 'about 20 rounds, and in each round every town is looked at once',
        },
        {
          title: 'Pairs by hand',
          ask: 'The centroid X has three neighbours, A, B and C. Below A there is one more town, D. How many pairs are exactly 2 roads apart, with a route through X?',
          work: [
            'Distances from X: A 1, B 1, C 1, D 2.',
            '1 + 1: A–B, A–C and B–C, all on different sides.',
            '0 + 2: X–D.',
          ],
          answer: '4 pairs',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Recompute sizes in every piece',
      md: 'Sizes from the first pass are wrong after removals. Call calcSize again inside each piece, and skip removed nodes everywhere.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ads-q-cen-depth', 'ads-q-cen-exists', 'ads-q-cen-path', 'ads-q-cen-nearest'] },
    {
      t: 'deeper',
      title: 'Why a centroid exists, and counting paths of length k',
      blocks: [
        {
          t: 'md',
          md: `
**Existence.** Start anywhere and keep walking into the neighbour whose side has more than n / 2 nodes. You never walk back: the side you came from has fewer than n / 2 nodes, because the side you entered had more. The walk cannot go on forever in a finite tree, so it stops at a node with every piece ≤ n / 2.

**The cost.** Level by level, the pieces of the centroid tree are disjoint, so each level does O(n) work, and there are at most log₂ n + 1 levels: O(n log n) to build.
`,
        },
        {
          t: 'md',
          md: `
**Paths of length k.** At centroid c, go through its pieces one at a time. For a piece, collect the depths d of its nodes, add cnt[k − d] for each, then add the piece's depths into cnt (with cnt[0] = 1 for c itself). Handling one piece before adding it avoids pairing two nodes of the same piece, whose path does not pass through c. Clear cnt after c, only at the depths used. Total O(n log n).

**Updates.** "Nearest marked node" above extends to unmarking by keeping a multiset per centroid instead of one minimum.
`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: advanced data structures',
  summary: 'Which structure for which question, what each costs, and the traps.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `
| You need… | Use | Cost |
|---|---|---|
| k-th ancestor, LCA, tree distance | Binary lifting | O(log n) per query |
| Min or max on a tree path, no updates | Lifting with a value per jump | O(log n) |
| Range queries with an awkward summary | Square-root blocks | O(√n) per operation |
| Many offline range queries, easy add and remove | Mo’s algorithm | O((n + q)·√n) |
`,
    },
    {
      t: 'md',
      md: `
| You need… | Use | Cost |
|---|---|---|
| Old versions, k-th smallest in a range | Persistent segment tree | O(log n) per operation |
| Ordered set with k-th, cut, paste, reverse | Treap (implicit for sequences) | O(log n) expected |
| Path and subtree queries with updates | Heavy-light decomposition | O(log² n) |
| Counting paths, nearest marked node | Centroid decomposition | O(n log n) build |
`,
    },
    {
      t: 'md',
      md: `
| Formula | Meaning |
|---|---|
| up[b][v] = up[b−1][up[b−1][v]] | jump 2ᵇ = two jumps of 2ᵇ⁻¹ |
| depth[u] + depth[v] − 2·depth[lca] | tree distance |
| B = √n | blocks balance loose cells and block sums |
| sort by (⌊l / B⌋, r) | Mo’s order |
| version r + 1 − version l | counts of a[l..r] |
| pos[v] .. pos[v] + size[v] − 1 | subtree in heavy-light order |
`,
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The traps',
      md: 'The root’s parent is the root in a lifting table. In Mo, grow the window before shrinking it. Persistent trees need about 20n nodes, not 4n. A treap’s merge needs every left key below every right key. Recompute sizes in each centroid piece.',
    },
    {
      t: 'complexity',
      title: 'At a glance',
      rows: [
        { op: 'Binary lifting', time: 'O(n log n) build, O(log n) query', space: 'O(n log n)' },
        { op: 'Square-root blocks', time: 'O(n) build, O(√n) query', space: 'O(n)' },
        { op: 'Mo’s algorithm', time: 'O((n + q)·√n) for all queries', space: 'O(n + q)' },
        { op: 'Persistent segment tree', time: 'O(log n) per update or query', space: 'O(n log n)' },
        { op: 'Treap', time: 'O(log n) expected per operation', space: 'O(n)' },
        { op: 'Heavy-light decomposition', time: 'O(n) build, O(log² n) path query', space: 'O(n)' },
        { op: 'Centroid decomposition', time: 'O(n log n) build', space: 'O(n log n) with distances' },
      ],
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: advanced data structures',
  summary: 'Sixteen questions from the whole chapter: choosing the structure, tracing it, costs and bugs.',
  minutes: 25,
  blocks: [
    {
      t: 'md',
      md: 'Sixteen questions from every lesson. Try each before you open its explanation, and go back to the lesson for any you miss.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'ads-q-t-pick-lca', 'ads-q-t-pick-offline', 'ads-q-t-pick-kth', 'ads-q-t-pick-path',
        'ads-q-t-pick-seq', 'ads-q-t-lift', 'ads-q-t-sqrt', 'ads-q-t-mo-order',
        'ads-q-t-persist', 'ads-q-t-treap-shape', 'ads-q-t-hld-chains', 'ads-q-t-centroid',
        'ads-q-t-costs', 'ads-q-t-bug-lift', 'ads-q-t-bug-mo', 'ads-q-t-term',
      ],
    },
  ],
}
