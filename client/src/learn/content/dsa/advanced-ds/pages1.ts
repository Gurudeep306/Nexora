import type { Page } from '../../../types'

export const binaryLifting: Page = {
  id: 'binary-lifting',
  title: 'Binary lifting: jump up a tree in powers of two',
  summary: 'Store 1, 2, 4, 8 … steps up from every node. Any ancestor and any lowest common ancestor is then a handful of jumps.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: 'A company tree has 10⁵ people. "Who is 70,000 levels above Asha?" and "Who is the lowest manager of both Asha and Ravi?" Walking up one parent at a time is 10⁵ steps per question. With 10⁵ questions, that is far too slow.',
    },
    {
      t: 'viz',
      algo: 'ads-lift-table',
      caption: 'Row b holds the node 2ᵇ steps up. Each entry is two jumps from the row above: 2ᵇ = 2ᵇ⁻¹ + 2ᵇ⁻¹.',
      ask: [{ at: 'fill', nth: 8, q: 'ads-q-lift-fill' }],
    },
    {
      t: 'md',
      md: `
Any number is a sum of powers of two: 11 = 8 + 2 + 1. So "11 steps up" is three table jumps, one per 1-bit of k.

For the **lowest common ancestor** (LCA) of u and v, first lift the deeper one to the same depth. Then jump both together, biggest jump first, but **only when they would land on different nodes**. Landing on the same node might overshoot the meeting point. At the end, both sit just below the LCA.
`,
    },
    {
      t: 'viz',
      algo: 'ads-kth-ancestor',
      caption: 'One jump per 1-bit of k. The order of the jumps does not matter.',
      ask: [{ at: 'jump', nth: 2, q: 'ads-q-kth-next' }],
    },
    {
      t: 'viz',
      algo: 'ads-lca',
      caption: 'Level the depths, then try jumps from big to small. A jump that lands both on one node is refused.',
      ask: [{ at: 'same', q: 'ads-q-lca-skip' }],
    },
    {
      t: 'idea',
      md: '**up[b][v] = up[b − 1][ up[b − 1][v] ]**: a table of jumps of 2ᵇ answers ancestor and LCA questions in O(log n).',
      points: ['Build: O(n log n) time and memory', 'k-th ancestor: one jump per 1-bit of k', 'LCA: level the depths, then jump while the two stay apart'],
    },
    {
      t: 'code',
      title: 'Jump table, k-th ancestor and LCA',
      code: {
        cpp: `const int LOG = 17;                        // 2^17 > 10^5 nodes
vector<vector<int>> up;
vector<int> depth;

// parent[0] = 0 is the root, and parent[v] < v for every other node.
void build(const vector<int>& parent) {
    int n = parent.size();
    up.assign(LOG, vector<int>(n));
    depth.assign(n, 0);
    for (int v = 0; v < n; v++) {
        up[0][v] = parent[v];
        if (v) depth[v] = depth[parent[v]] + 1;
    }
    for (int b = 1; b < LOG; b++)
        for (int v = 0; v < n; v++) up[b][v] = up[b - 1][up[b - 1][v]];
}

int kth(int v, int k) {                     // needs k <= depth[v]
    for (int b = 0; b < LOG; b++)
        if (k >> b & 1) v = up[b][v];
    return v;
}

int lca(int u, int v) {
    if (depth[u] < depth[v]) swap(u, v);
    u = kth(u, depth[u] - depth[v]);        // same depth now
    if (u == v) return u;
    for (int b = LOG - 1; b >= 0; b--)
        if (up[b][u] != up[b][v]) { u = up[b][u]; v = up[b][v]; }
    return up[0][u];                        // both sit just below the LCA
}`,
        java: `static final int LOG = 17;                 // 2^17 > 10^5 nodes
static int[][] up;
static int[] depth;

// parent[0] = 0 is the root, and parent[v] < v for every other node.
static void build(int[] parent) {
    int n = parent.length;
    up = new int[LOG][n];
    depth = new int[n];
    for (int v = 0; v < n; v++) {
        up[0][v] = parent[v];
        if (v > 0) depth[v] = depth[parent[v]] + 1;
    }
    for (int b = 1; b < LOG; b++)
        for (int v = 0; v < n; v++) up[b][v] = up[b - 1][up[b - 1][v]];
}

static int kth(int v, int k) {              // needs k <= depth[v]
    for (int b = 0; b < LOG; b++)
        if ((k >> b & 1) == 1) v = up[b][v];
    return v;
}

static int lca(int u, int v) {
    if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
    u = kth(u, depth[u] - depth[v]);        // same depth now
    if (u == v) return u;
    for (int b = LOG - 1; b >= 0; b--)
        if (up[b][u] != up[b][v]) { u = up[b][u]; v = up[b][v]; }
    return up[0][u];                        // both sit just below the LCA
}`,
        python: `LOG = 17                                    # 2^17 > 10^5 nodes

def build(parent):
    """parent[0] = 0 is the root, and parent[v] < v for every other node."""
    global up, depth
    n = len(parent)
    depth = [0] * n
    for v in range(1, n):
        depth[v] = depth[parent[v]] + 1
    up = [parent[:]]
    for b in range(1, LOG):
        prev = up[-1]
        up.append([prev[prev[v]] for v in range(n)])

def kth(v, k):                              # needs k <= depth[v]
    for b in range(LOG):
        if k >> b & 1:
            v = up[b][v]
    return v

def lca(u, v):
    if depth[u] < depth[v]:
        u, v = v, u
    u = kth(u, depth[u] - depth[v])         # same depth now
    if u == v:
        return u
    for b in range(LOG - 1, -1, -1):
        if up[b][u] != up[b][v]:
            u, v = up[b][u], up[b][v]
    return up[0][u]                         # both sit just below the LCA`,
        js: `const LOG = 17;                             // 2^17 > 10^5 nodes
let up, depth;

// parent[0] = 0 is the root, and parent[v] < v for every other node.
function build(parent) {
  const n = parent.length;
  depth = new Array(n).fill(0);
  for (let v = 1; v < n; v++) depth[v] = depth[parent[v]] + 1;
  up = [parent.slice()];
  for (let b = 1; b < LOG; b++) {
    const prev = up[b - 1];
    up.push(prev.map((p) => prev[p]));
  }
}

function kth(v, k) {                        // needs k <= depth[v]
  for (let b = 0; b < LOG; b++)
    if ((k >> b) & 1) v = up[b][v];
  return v;
}

function lca(u, v) {
  if (depth[u] < depth[v]) [u, v] = [v, u];
  u = kth(u, depth[u] - depth[v]);          // same depth now
  if (u === v) return u;
  for (let b = LOG - 1; b >= 0; b--)
    if (up[b][u] !== up[b][v]) { u = up[b][u]; v = up[b][v]; }
  return up[0][u];                          // both sit just below the LCA
}`,
        c: `#define LOG 17                              /* 2^17 > 10^5 nodes */
#define MAXN 100005
int up[LOG][MAXN], depth[MAXN];

/* parent[0] = 0 is the root, and parent[v] < v for every other node. */
void build(const int *parent, int n) {
    for (int v = 0; v < n; v++) {
        up[0][v] = parent[v];
        depth[v] = v ? depth[parent[v]] + 1 : 0;
    }
    for (int b = 1; b < LOG; b++)
        for (int v = 0; v < n; v++) up[b][v] = up[b - 1][up[b - 1][v]];
}

int kth(int v, int k) {                     /* needs k <= depth[v] */
    for (int b = 0; b < LOG; b++)
        if (k >> b & 1) v = up[b][v];
    return v;
}

int lca(int u, int v) {
    if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
    u = kth(u, depth[u] - depth[v]);        /* same depth now */
    if (u == v) return u;
    for (int b = LOG - 1; b >= 0; b--)
        if (up[b][u] != up[b][v]) { u = up[b][u]; v = up[b][v]; }
    return up[0][u];                        /* both sit just below the LCA */
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The root points to itself',
      md: 'Set the root’s parent to the root. Then a jump past the top stays at the root instead of reading index −1.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ads-q-lift-memory', 'ads-q-kth-count', 'ads-q-lca-why', 'ads-q-lca-dist'] },
    {
      t: 'deeper',
      title: 'Why the LCA loop is right, distances, and other ways',
      blocks: [
        {
          t: 'md',
          md: `
**Why refusing equal landings works.** After levelling, u and v have the same depth d, and let the LCA be at depth d − t. A jump of 2ᵇ lands on different nodes exactly when 2ᵇ < t. Trying b from big to small is reading t − 1 in binary: we take exactly the jumps that sum to t − 1. So u and v end one step below the LCA, and the answer is their parent.

**Distance.** The path u–v goes up to the LCA and down again: dist(u, v) = depth[u] + depth[v] − 2·depth[lca]. With weights, keep the distance from the root instead of the depth.
`,
        },
        {
          t: 'md',
          md: `
**Path aggregates.** Store next to up[b][v] the minimum (or maximum, or sum) of the edges on that jump: mn[b][v] = min(mn[b−1][v], mn[b−1][up[b−1][v]]). Every jump in the LCA walk then also collects the path's minimum: "the weakest link between two cities" in O(log n).

**Other LCA methods.** An Euler tour plus a sparse table answers each LCA in O(1) after O(n log n) work. Tarjan's offline method answers all queries in one DFS with union-find. Binary lifting is the easiest to write and also gives k-th ancestors, so it is the usual first choice.
`,
        },
      ],
    },
  ],
}

export const sqrtDecomposition: Page = {
  id: 'sqrt-decomposition',
  title: 'Square-root decomposition: cut the array into blocks',
  summary: 'Blocks of about √n cells, each with a stored summary. A query reads a few loose cells and a few whole blocks.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'You keep the daily sales of 10⁵ shops. Owners change one number at a time, and a manager asks for the total of shops l to r. A plain array makes each total O(n). A prefix-sum array makes each change O(n). Can both be fast enough?',
    },
    {
      t: 'viz',
      algo: 'ads-sqrt',
      caption: 'Blocks of B cells keep their sum. A query adds the loose cells at its two ends and the stored sums in between.',
      ask: [{ at: 'block', q: 'ads-q-sqrt-block' }],
    },
    {
      t: 'md',
      md: `
Split the array into blocks of B cells and store each block's sum.

- **Update a[i]**: fix a[i] and its block's sum. O(1).
- **Sum of l..r**: at most B − 1 loose cells at each end, plus at most n / B whole blocks.

The cost B + n / B is smallest when **B = √n**. So every query costs O(√n). For n = 10⁵ that is about 630 additions, not 10⁵.
`,
    },
    {
      t: 'idea',
      md: 'Pick **B ≈ √n**: no query touches more than about 2√n loose cells plus √n block summaries.',
      points: ['Update: change the cell and its block', 'Query: loose left cells, whole blocks, loose right cells', 'Works for any summary you can update: sum, min, counts'],
    },
    {
      t: 'code',
      title: 'Range sum with point updates',
      code: {
        cpp: `struct SqrtSum {
    int n, B;
    vector<long long> a, block;
    SqrtSum(const vector<long long>& v) : n(v.size()), B(1), a(v) {
        while (B * B < n) B++;                       // B = ceil(sqrt(n))
        block.assign((n + B - 1) / B, 0);
        for (int i = 0; i < n; i++) block[i / B] += a[i];
    }
    void set(int i, long long x) { block[i / B] += x - a[i]; a[i] = x; }
    long long sum(int l, int r) {                    // a[l] + ... + a[r]
        long long s = 0;
        while (l <= r && l % B != 0) s += a[l++];               // loose cells, left
        while (l + B - 1 <= r) { s += block[l / B]; l += B; }   // whole blocks
        while (l <= r) s += a[l++];                             // loose cells, right
        return s;
    }
};`,
        java: `static class SqrtSum {
    int n, B = 1;
    long[] a, block;
    SqrtSum(long[] v) {
        n = v.length; a = v.clone();
        while (B * B < n) B++;                       // B = ceil(sqrt(n))
        block = new long[(n + B - 1) / B];
        for (int i = 0; i < n; i++) block[i / B] += a[i];
    }
    void set(int i, long x) { block[i / B] += x - a[i]; a[i] = x; }
    long sum(int l, int r) {                         // a[l] + ... + a[r]
        long s = 0;
        while (l <= r && l % B != 0) s += a[l++];               // loose cells, left
        while (l + B - 1 <= r) { s += block[l / B]; l += B; }   // whole blocks
        while (l <= r) s += a[l++];                             // loose cells, right
        return s;
    }
}`,
        python: `class SqrtSum:
    def __init__(self, v):
        self.a, n = list(v), len(v)
        self.B = 1
        while self.B * self.B < n:                   # B = ceil(sqrt(n))
            self.B += 1
        self.block = [0] * ((n + self.B - 1) // self.B)
        for i, x in enumerate(self.a):
            self.block[i // self.B] += x

    def set(self, i, x):
        self.block[i // self.B] += x - self.a[i]
        self.a[i] = x

    def sum(self, l, r):                             # a[l] + ... + a[r]
        a, B, s = self.a, self.B, 0
        while l <= r and l % B:                      # loose cells, left
            s += a[l]; l += 1
        while l + B - 1 <= r:                        # whole blocks
            s += self.block[l // B]; l += B
        while l <= r:                                # loose cells, right
            s += a[l]; l += 1
        return s`,
        js: `class SqrtSum {
  constructor(v) {
    this.a = v.slice();
    const n = v.length;
    this.B = 1;
    while (this.B * this.B < n) this.B++;            // B = ceil(sqrt(n))
    this.block = new Array(Math.ceil(n / this.B)).fill(0);
    v.forEach((x, i) => { this.block[Math.floor(i / this.B)] += x; });
  }
  set(i, x) {
    this.block[Math.floor(i / this.B)] += x - this.a[i];
    this.a[i] = x;
  }
  sum(l, r) {                                        // a[l] + ... + a[r]
    const { a, B, block } = this;
    let s = 0;
    while (l <= r && l % B !== 0) s += a[l++];                       // loose cells, left
    while (l + B - 1 <= r) { s += block[Math.floor(l / B)]; l += B; } // whole blocks
    while (l <= r) s += a[l++];                                      // loose cells, right
    return s;
  }
}`,
        c: `#define MAXN 200005
long long a[MAXN], block[MAXN];
int n, B;

void build(void) {
    B = 1;
    while (B * B < n) B++;                           /* B = ceil(sqrt(n)) */
    for (int i = 0; i < (n + B - 1) / B; i++) block[i] = 0;
    for (int i = 0; i < n; i++) block[i / B] += a[i];
}
void set_value(int i, long long x) { block[i / B] += x - a[i]; a[i] = x; }
long long range_sum(int l, int r) {                  /* a[l] + ... + a[r] */
    long long s = 0;
    while (l <= r && l % B != 0) s += a[l++];               /* loose cells, left */
    while (l + B - 1 <= r) { s += block[l / B]; l += B; }   /* whole blocks */
    while (l <= r) s += a[l++];                             /* loose cells, right */
    return s;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'When to reach for it',
      md: 'A segment tree is faster, O(log n). Blocks win when the summary is awkward to merge, for example "how many values in l..r are at least x": keep each block sorted and binary search it.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ads-q-sqrt-b', 'ads-q-sqrt-cost', 'ads-q-sqrt-update', 'ads-q-sqrt-countx'] },
    {
      t: 'deeper',
      title: 'Choosing B by cost, and blocks of queries',
      blocks: [
        {
          t: 'md',
          md: `
**Unequal costs.** If an update costs U(B) and a query Q(B), choose B to balance the totals over all operations, not just √n. "Count values ≥ x in l..r" with sorted blocks costs O(B) loose cells plus (n / B)·log B binary searches per query, and O(B) to re-sort one block after an update. B ≈ √(n log n) balances it.

**Lazy blocks.** "Add x to every cell in l..r" works the same way: whole blocks get a pending add stored once, loose cells are changed directly. A block's real values are its cells plus its pending add.
`,
        },
        {
          t: 'md',
          md: `
**Square root on queries.** When updates are rare but expensive to support, collect them in a buffer. Each query reads the last rebuilt structure and also checks the at most √q buffered changes. After √q changes, rebuild everything in O(n). Total: O(q·√q + n·√q).

**Mo's algorithm**, the next lesson, is a square-root idea too: it orders the queries in blocks so that a sliding window answers them all.
`,
        },
      ],
    },
  ],
}

export const mo: Page = {
  id: 'mo',
  title: 'Mo’s algorithm: answer range queries in a clever order',
  summary: 'When every query is known in advance, sort them so a sliding window barely moves between queries.',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: '"How many different values are in a[l..r]?" No simple summary can be stored for this. But a window [L, R] that slides from query to query, keeping a count per value, needs only small moves each time. The trick is the order of the queries.',
    },
    {
      t: 'viz',
      algo: 'ads-mo-run',
      caption: 'The window keeps a count of each value. A value enters when its count goes from 0 to 1 and leaves when it drops back to 0.',
      ask: [{ at: 'answer', nth: 2, q: 'ads-q-mo-window' }],
    },
    {
      t: 'md',
      md: `
In a bad order, L and R jump across the whole array every time: O(n·q) moves.

**Mo's order**: put the queries into blocks by ⌊l / B⌋ with B = √n. Sort by block, and inside a block by r.

- Inside one block, R only moves one way: O(n) per block, √n blocks.
- L stays inside its block: at most B moves per query.

In total about (n + q)·√n moves.
`,
    },
    {
      t: 'viz',
      algo: 'ads-mo-order',
      caption: 'The same queries, answered in Mo’s order. Compare the total moves with the given order.',
      ask: [{ at: 'move', nth: 3, q: 'ads-q-mo-next' }],
    },
    {
      t: 'idea',
      md: '**Offline + sorted by (block of l, r)**: a window that adds and removes one cell at a time answers every query in O((n + q)·√n).',
      points: ['Needs: all queries known first', 'Needs: add and remove one cell in O(1)', 'Odd blocks sort r downwards: R sweeps back instead of jumping'],
    },
    {
      t: 'code',
      title: 'Distinct values in many ranges',
      code: {
        cpp: `// Values are 0 .. maxV. Queries are [l, r], both ends included.
vector<int> distinctInRanges(const vector<int>& a, const vector<pair<int,int>>& qs, int maxV) {
    int n = a.size(), q = qs.size(), B = 1;
    while (B * B < n) B++;
    vector<int> order(q), cnt(maxV + 1, 0), ans(q);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int x, int y) {
        int bx = qs[x].first / B, by = qs[y].first / B;
        if (bx != by) return bx < by;
        return bx % 2 ? qs[x].second > qs[y].second : qs[x].second < qs[y].second;
    });
    int L = 0, R = -1, distinct = 0;
    auto add = [&](int i) { if (cnt[a[i]]++ == 0) distinct++; };
    auto remove = [&](int i) { if (--cnt[a[i]] == 0) distinct--; };
    for (int id : order) {
        auto [l, r] = qs[id];
        while (R < r) add(++R);          // grow first,
        while (L > l) add(--L);
        while (R > r) remove(R--);       // then shrink
        while (L < l) remove(L++);
        ans[id] = distinct;
    }
    return ans;
}`,
        java: `// Values are 0 .. maxV. Queries are {l, r}, both ends included.
static int[] cnt, a;
static int distinct;
static void add(int i) { if (cnt[a[i]]++ == 0) distinct++; }
static void remove(int i) { if (--cnt[a[i]] == 0) distinct--; }

static int[] distinctInRanges(int[] arr, int[][] qs, int maxV) {
    a = arr; cnt = new int[maxV + 1]; distinct = 0;
    int n = a.length, q = qs.length, B = 1;
    while (B * B < n) B++;
    final int bs = B;
    Integer[] order = new Integer[q];
    for (int i = 0; i < q; i++) order[i] = i;
    Arrays.sort(order, (x, y) -> {
        int bx = qs[x][0] / bs, by = qs[y][0] / bs;
        if (bx != by) return bx - by;
        return bx % 2 == 1 ? qs[y][1] - qs[x][1] : qs[x][1] - qs[y][1];
    });
    int[] ans = new int[q];
    int L = 0, R = -1;
    for (int id : order) {
        int l = qs[id][0], r = qs[id][1];
        while (R < r) add(++R);          // grow first,
        while (L > l) add(--L);
        while (R > r) remove(R--);       // then shrink
        while (L < l) remove(L++);
        ans[id] = distinct;
    }
    return ans;
}`,
        python: `def distinct_in_ranges(a, qs, max_v):
    """Values are 0 .. max_v. Queries are (l, r), both ends included."""
    n, B = len(a), 1
    while B * B < n:
        B += 1

    def key(i):
        l, r = qs[i]
        b = l // B
        return (b, -r if b % 2 else r)

    cnt, ans = [0] * (max_v + 1), [0] * len(qs)
    L, R, distinct = 0, -1, 0
    for i in sorted(range(len(qs)), key=key):
        l, r = qs[i]
        while R < r:                     # grow first,
            R += 1; cnt[a[R]] += 1
            if cnt[a[R]] == 1: distinct += 1
        while L > l:
            L -= 1; cnt[a[L]] += 1
            if cnt[a[L]] == 1: distinct += 1
        while R > r:                     # then shrink
            cnt[a[R]] -= 1
            if cnt[a[R]] == 0: distinct -= 1
            R -= 1
        while L < l:
            cnt[a[L]] -= 1
            if cnt[a[L]] == 0: distinct -= 1
            L += 1
        ans[i] = distinct
    return ans`,
        js: `// Values are 0 .. maxV. Queries are [l, r], both ends included.
function distinctInRanges(a, qs, maxV) {
  const n = a.length;
  let B = 1;
  while (B * B < n) B++;
  const order = qs.map((_, i) => i).sort((x, y) => {
    const bx = Math.floor(qs[x][0] / B), by = Math.floor(qs[y][0] / B);
    if (bx !== by) return bx - by;
    return bx % 2 ? qs[y][1] - qs[x][1] : qs[x][1] - qs[y][1];
  });
  const cnt = new Array(maxV + 1).fill(0), ans = new Array(qs.length);
  let L = 0, R = -1, distinct = 0;
  const add = (i) => { if (cnt[a[i]]++ === 0) distinct++; };
  const remove = (i) => { if (--cnt[a[i]] === 0) distinct--; };
  for (const id of order) {
    const [l, r] = qs[id];
    while (R < r) add(++R);              // grow first,
    while (L > l) add(--L);
    while (R > r) remove(R--);           // then shrink
    while (L < l) remove(L++);
    ans[id] = distinct;
  }
  return ans;
}`,
        c: `/* Values are 0 .. maxV. Queries are ql[i]..qr[i], both ends included. */
#define MAXN 200005
int a[MAXN], cnt[MAXN * 5], ql[MAXN], qr[MAXN], order[MAXN], ans[MAXN];
int B, distinct;

int cmp(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    int bx = ql[x] / B, by = ql[y] / B;
    if (bx != by) return bx - by;
    return bx % 2 ? qr[y] - qr[x] : qr[x] - qr[y];
}
void add(int i) { if (cnt[a[i]]++ == 0) distinct++; }
void remove_at(int i) { if (--cnt[a[i]] == 0) distinct--; }

void distinct_in_ranges(int n, int q) {
    B = 1;
    while (B * B < n) B++;
    for (int i = 0; i < q; i++) order[i] = i;
    qsort(order, q, sizeof(int), cmp);
    int L = 0, R = -1;
    for (int k = 0; k < q; k++) {
        int id = order[k];
        while (R < qr[id]) add(++R);         /* grow first, */
        while (L > ql[id]) add(--L);
        while (R > qr[id]) remove_at(R--);   /* then shrink */
        while (L < ql[id]) remove_at(L++);
        ans[id] = distinct;
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Grow before you shrink',
      md: 'Move the ends outwards first. Shrinking first can make L pass R for a moment, and remove() then lowers counts below zero.',
    },
    { t: 'check', title: 'Check yourself', ids: ['ads-q-mo-when', 'ads-q-mo-cost', 'ads-q-mo-pairs', 'ads-q-mo-online'] },
    {
      t: 'deeper',
      title: 'Why (n + q)·√n, and Mo with updates or on trees',
      blocks: [
        {
          t: 'md',
          md: `
**The count.** R: inside one block of l the queries are sorted by r, so R moves at most n cells per block, and there are n / B blocks: n²/B. L: from one query to the next in the same block, L moves at most B cells; crossing to the next block costs at most 2B. That is q·B. Total n²/B + q·B, smallest at B = n / √q, which is √n when q ≈ n.

**The zig-zag.** Sorting r downwards in odd blocks lets R sweep back instead of jumping to the left end. It does not change the bound but often halves the real time.
`,
        },
        {
          t: 'md',
          md: `
**Mo with updates.** Add time as a third axis: a query is (l, r, t), and the window also moves forward and back through the updates. With blocks of n^(2/3), the total is O(n^(5/3)).

**Mo on trees.** Flatten the tree with an Euler tour that writes each node on entry and on exit. A path u–v becomes a range of the tour in which nodes seen twice cancel out (plus the LCA when it is not an end). Then ordinary Mo applies.

**Hilbert order** sorts queries along a space-filling curve instead of by blocks; it is often faster in practice for the same bound.
`,
        },
      ],
    },
  ],
}
