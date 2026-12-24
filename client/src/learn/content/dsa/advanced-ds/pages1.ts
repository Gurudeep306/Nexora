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
      t: 'why',
      problem: 'In a company of 10⁵ people, each knows only their own boss. "Who is 70,000 levels above Asha?" There are 10⁵ such questions.',
      first: 'Ask the boss, then the boss\'s boss, one level at a time.',
      hurts: 'One question may take 10⁵ steps, so all of them take 10¹⁰. And the same stretch of the chain is climbed again and again.',
      idea: 'Give everyone a few more phone numbers: the person 2 levels up, 4 up, 8 up, and so on. Then **any distance is a few big jumps**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Ancestor', md: 'Anyone above you in the tree: the parent, the parent\'s parent, up to the root.' },
        { term: 'Depth', md: 'How many steps a node is below the root.' },
        { term: 'Power of two', md: '1, 2, 4, 8, 16 … Every whole number is a sum of different ones.' },
        { term: 'LCA', md: 'Lowest common ancestor: the deepest node that is above both u and v.' },
      ],
    },
    { t: 'viz', algo: 'ads-stairs', caption: 'Try 7, 8 and 15 floors as well. Every number is a sum of these four buttons, in exactly one way.' },
    {
      t: 'think',
      items: [
        { ask: 'What is slow?', md: 'The step is always the same size: one level. For 70,000 levels that is 70,000 steps.' },
        { ask: 'What if everybody had the number of **all** people above?', md: 'Then one look would do. But 10⁵ people with up to 10⁵ numbers each is far too much to store.' },
        { ask: 'Is there something between "one" and "all"?', md: 'Paying with notes: 1, 2, 4, 8 … make every sum, and only few notes are needed. So store only the person 1, 2, 4, 8 … levels up.' },
        { ask: 'How do I find who is 8 up?', md: 'I ask the person 4 up who is 4 up from **there**. Each entry comes from two entries that are done already.' },
        { ask: 'So what is the method?', md: 'Fill the table from small jumps to large ones. For k levels, take one jump for each 1 in the binary form of k. That is **binary lifting**.' },
      ],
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
      t: 'steps',
      title: 'By hand: the lowest common manager of 9 and 12',
      items: [
        { title: 'Look at the depths', md: '12 is at depth 5 and 9 at depth 4. Lift 12 by one, to 11.' },
        { title: 'Try a jump of 4', md: 'Both would land on 0. That is a common manager, but perhaps not the lowest, so do not jump.' },
        { title: 'Try a jump of 2', md: '11 would reach 4, and 9 would reach 3. They are different, so jump.' },
        { title: 'Try a jump of 1', md: 'Both would land on 1. Do not jump.' },
        { title: 'Take one last step', md: '4 and 3 are just below the meeting point. Their parent, 1, is the answer.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Family trees and biology', md: 'The LCA of two species is their latest common ancestor.' },
        { place: 'Version control', md: 'To merge two branches, Git first looks for their best common ancestor.' },
        { place: 'Networks shaped like trees', md: 'The distance between two nodes follows from three depths: theirs and the LCA\'s.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which jumps?',
          ask: 'Asha wants the person 22 levels up. Which jumps are used, and how many?',
          work: [
            '22 = 16 + 4 + 2.',
            'In binary, that is 10110.',
            'One jump for each 1.',
          ],
          answer: 'three jumps: 16, 4 and 2',
        },
        {
          title: 'A game with arrows',
          ask: 'A board has 5 fields, and an arrow leads from each one: 1→3, 2→1, 3→5, 4→2, 5→4. You are on 1. Where are you after 1,000 moves?',
          work: [
            'After 1: 3. After 2: 5. After 4: from 5 two moves on, so 2.',
            '1 → 3 → 5 → 4 → 2 → 1: a circle of five.',
            '1,000 is a multiple of 5. On a board without such a small circle, the table gives it in 10 looks.',
          ],
          answer: 'on field 1 again',
        },
      ],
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
      t: 'why',
      problem: 'A chain has 10⁵ shops. Sales figures change all day, and the manager keeps asking for the total of shops l to r.',
      first: 'Add up the shops from l to r. Or keep running totals, so that a sum is one subtraction.',
      hurts: 'Adding costs up to 10⁵ steps per question. Running totals make questions free, but one changed figure spoils up to 10⁵ of them.',
      idea: 'Meet in the middle, as a company does. **Give every group of shops a supervisor who knows the group\'s total.** A change touches one supervisor. A question asks a few of them.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Block', md: 'A group of neighbouring cells, about √n of them.' },
        { term: 'Summary', md: 'What the supervisor of a block knows: its sum, its largest value, and so on.' },
        { term: 'Loose cells', md: 'Cells at the two ends of a question, whose block is only partly inside it.' },
      ],
    },
    { t: 'viz', algo: 'ads-shelves', caption: 'Whole cases are read from the label, parts are counted. Then one new book arrives.' },
    {
      t: 'think',
      items: [
        { ask: 'Two simple ways, each bad at one thing. What are they?', md: 'No summary: changes are free, and questions are slow. Running totals: questions are free, and changes are slow.' },
        { ask: 'Why are running totals slow to change?', md: 'Each total depends on **everything** before it. One new book, and thousands of totals are wrong.' },
        { ask: 'What if a summary covers only a few shelves?', md: 'Then a change spoils only one summary, and a question can still skip many shelves at once.' },
        { ask: 'How many shelves for each summary?', md: 'Few: then there are many labels to read. Many: then there is much to count at the ends. The two are in balance at √n.' },
        { ask: 'So what is the method?', md: 'Blocks of about √n, each with its own summary. Whole blocks by the label, and the ends by hand. That is **square root decomposition**.' },
      ],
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
      t: 'steps',
      title: 'By hand: 3 1 4 1 | 5 9 2 6 | 5 3 5 8, sum of places 1 to 10',
      items: [
        { title: 'Summaries', md: 'Twelve cells in blocks of four. The sums are 9, 22 and 21.' },
        { title: 'Loose cells on the left', md: 'Places 1, 2 and 3: 1 + 4 + 1 = 6.' },
        { title: 'One whole block', md: 'Its supervisor says 22. The total is 28, and four cells were not opened.' },
        { title: 'Loose cells on the right', md: 'Places 8, 9 and 10: 5 + 3 + 5 = 13. The answer is 41.' },
        { title: 'Now change place 5 from 9 to 2', md: 'Only one summary changes: 22 becomes 15.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Counting stock', md: 'Totals per shelf and per aisle let you count a warehouse without opening every box.' },
        { place: 'Databases', md: 'Some keep the smallest and largest value of each block of rows, and skip blocks that cannot match.' },
        { place: 'Skip pointers in search', md: 'Long lists of documents get a shortcut about every √n entries.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'The best block size',
          ask: '1,000,000 values. How large should a block be, and how much does one question cost at most, roughly?',
          work: [
            '√1,000,000 = 1,000. So 1,000 blocks of 1,000.',
            'At most about 1,000 whole blocks.',
            'And fewer than 1,000 loose values at each end.',
          ],
          answer: '1,000; about 3,000 steps in place of a million',
        },
        {
          title: 'Not only sums',
          ask: 'Now the question is: what is the **largest** value from l to r? What does the label hold, and what does a change cost?',
          work: [
            'The label holds the largest value of its block.',
            'A larger new value: compare it with the label, one step.',
            'If the largest value gets smaller, the block has to be looked through again.',
          ],
          answer: 'the maximum; a change costs up to √n steps',
        },
      ],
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
      t: 'why',
      problem: 'A log holds 10⁵ page visits. For 10⁵ time ranges you are asked: how many **different** people visited?',
      first: 'For each range, walk over it and count the different names.',
      hurts: 'Up to 10¹⁰ steps. And block summaries do not help: two blocks with 5 different people each may hold 5 together, or 10.',
      idea: 'Two ranges that nearly overlap have nearly the same answer. Keep one window with its counts, and **visit the ranges in an order where the window hardly has to move**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Offline', md: 'You know all the questions before you begin, so you may choose the order.' },
        { term: 'Window', md: 'The stretch from L to R whose counts you are holding now.' },
        { term: 'Add and remove', md: 'Moving an end of the window by one cell, and updating the counts.' },
      ],
    },
    { t: 'viz', algo: 'ads-errands', caption: 'The same five errands twice, only in another order. Watch the number of moves.' },
    {
      t: 'think',
      items: [
        { ask: 'What can I do quickly?', md: 'If I know the answer for 3–8, I get 3–9 by adding one house. And 4–8 by taking one away.' },
        { ask: 'So when is a question cheap?', md: 'When it lies **close to the last one**. The work is the distance the two ends move.' },
        { ask: 'Can I choose which question comes next?', md: 'Yes, if all questions are known before I start. I work in my own order, and hand the answers back in theirs.' },
        { ask: 'Which order? By the start alone?', md: 'Then the end jumps back and forth all the time. By the end alone, and the start jumps.' },
        { ask: 'So what is the method?', md: 'Group the questions by their start, into blocks of √n. Inside a block, go by the end. The end sweeps in one direction, and the start only trembles. That is **Mo\'s order**.' },
      ],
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
      t: 'steps',
      title: 'By hand: 1 2 1 3 2 2 4 1, ranges 0–3, 1–5 and 2–7',
      items: [
        { title: 'Range 0–3', md: 'Add 1, 2, 1, 3. The counts are 1 twice, 2 once and 3 once: three different values.' },
        { title: 'To range 1–5', md: 'Add two cells on the right (2 and 2), and remove one on the left (a 1). There is still one 1 left. Three different values.' },
        { title: 'To range 2–7', md: 'Add 4 and 1, and remove a 2. Four different values.' },
        { title: 'Count the work', md: 'Ten moves in all. Starting again each time would read 4 + 5 + 6 = 15 cells.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Planning errands', md: 'You sort your stops by area so that you do not cross the city for each one. This is the same idea.' },
        { place: 'Reports over many periods', md: 'When all the date ranges are known, one window can serve them in a good order.' },
        { place: 'When it does not fit', md: 'If each question depends on the last answer, the order is fixed, and Mo cannot help.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which first?',
          ask: 'Blocks of 3: starts 0–2 and 3–5. Questions: (4, 9), (1, 8), (0, 2), (5, 6). In what order?',
          work: [
            'Starts 0 to 2: (1, 8) and (0, 2). By the end: (0, 2), then (1, 8).',
            'Starts 3 to 5: (4, 9) and (5, 6). By the end: (5, 6), then (4, 9).',
          ],
          answer: '(0, 2), (1, 8), (5, 6), (4, 9)',
        },
        {
          title: 'When it does not work',
          ask: 'Between the questions, the values change. Can you still sort the questions?',
          work: [
            'The answer to a question depends on the changes before it.',
            'Another order would mix up earlier and later values.',
            'There is a version that also moves in time, but it is slower.',
          ],
          answer: 'not like this; for changes and questions together, take a structure such as a segment tree',
        },
      ],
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
