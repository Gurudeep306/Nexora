import type { Page } from '../../../types'

/* Range queries — eight lessons: why prefix sums stop, sparse table, Fenwick tree, segment tree,
   lazy propagation, segment tree tricks, cheatsheet, chapter test. */

/* ═══════════════ 1. Why prefix sums are not enough ═══════════════ */

export const prefixLimits: Page = {
  id: 'prefix-limits',
  title: 'Why prefix sums are not enough',
  summary: 'Prefix sums answer any range sum in O(1), until the array changes. Then every answer costs O(n) to repair.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: `A range query asks about a slice a[l … r]: its sum, its minimum, its maximum. Asking with a loop costs O(n) each time, and with 10⁵ queries that is too slow. The first fix is one you have met: **prefix sums**.`,
    },
    {
      t: 'viz',
      algo: 'rq-prefix',
      caption: 'Build P once. Every range sum is then one subtraction.',
      ask: [{ at: 'build', nth: 8, q: 'rq-q-which' }],
    },
    {
      t: 'idea',
      md: '**Sum of l…r = P[r + 1] − P[l].** Everything up to r, minus everything before l. This works because sums can be undone by subtraction.',
      points: ['O(n) build, O(1) query', 'needs subtraction (no min, no max)', 'the array must not change'],
    },
    { t: 'check', ids: ['rq-q-prefix-calc', 'rq-q-prefix-min'] },
    {
      t: 'md',
      md: `Now let the array change between queries. One new value breaks every prefix that contains it.`,
    },
    {
      t: 'viz',
      algo: 'rq-prefix-update',
      caption: 'One change to a[1] makes P[2] … P[8] wrong, and each must be fixed.',
      ask: [{ at: 'fix', nth: 2, q: 'rq-q-rewrites' }],
    },
    { t: 'check', ids: ['rq-q-mixed', 'rq-q-tool'] },
    {
      t: 'deeper',
      title: 'The square-root compromise',
      blocks: [
        {
          t: 'md',
          md: `Split the array into blocks of about √n values and keep each block's sum. A query adds whole blocks plus at most two partial ones; an update fixes one value and one block sum. Both cost O(√n): about 300 steps for n = 10⁵. That is much better than O(n), but the trees in this chapter do it in about 17.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 2. Sparse table ═══════════════ */

export const sparseTable: Page = {
  id: 'sparse-table',
  title: 'Sparse table',
  summary: 'For an array that never changes: minimums of every power-of-two block, then any range minimum in O(1).',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Minimum cannot be undone like a sum, so prefix minimums cannot answer a range. Instead, precompute the minimum of every block whose length is a power of two.`,
    },
    {
      t: 'viz',
      algo: 'rq-sparse-build',
      caption: 'Row k holds blocks of length 2^k. Each entry is the minimum of two entries from the row above.',
      ask: [{ at: 'cell', nth: 7, q: 'rq-q-st-next' }],
    },
    { t: 'check', ids: ['rq-q-st-size', 'rq-q-st-meaning'] },
    {
      t: 'viz',
      algo: 'rq-sparse-query',
      caption: 'Two blocks of the same power-of-two length, one from each end, cover the range.',
      ask: [{ at: 'left', nth: 1, q: 'rq-q-st-right' }],
    },
    {
      t: 'idea',
      md: '**Overlap is fine when an element counted twice changes nothing.** That holds for min, max and gcd, so those queries are O(1). For sums the overlap would be counted twice.',
      points: ['O(n log n) build', 'O(1) min, max, gcd', 'no updates'],
    },
    { t: 'check', ids: ['rq-q-st-k', 'rq-q-st-sum', 'rq-q-st-ops'] },
    {
      t: 'deeper',
      title: 'Sums with a sparse table, and LCA',
      blocks: [
        {
          t: 'md',
          md: `A sum can still use the table without overlap: split the range into disjoint power-of-two blocks, one per set bit of its length. That is O(log n) per query, like a Fenwick tree but with no updates.

The lowest common ancestor of two tree nodes is a range minimum over the Euler tour (the depths in visiting order), so a sparse table answers LCA in O(1) after O(n log n) work.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 3. Fenwick tree ═══════════════ */

export const fenwick: Page = {
  id: 'fenwick',
  title: 'Fenwick tree',
  summary: 'An array the size of the input whose entries cover power-of-two blocks. Prefix sums and point updates both in O(log n), in five lines of code.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A Fenwick tree (binary indexed tree) keeps n numbers, but each covers a block of the array decided by the bits of its index. Number from 1 here; it makes the bit tricks clean.`,
    },
    {
      t: 'viz',
      algo: 'fw-cover',
      caption: 'Entry i sums the lowbit(i) values that end at i.',
      ask: [{ at: 'cover', nth: 7, q: 'fw-q-cover8' }],
    },
    {
      t: 'idea',
      md: '**lowbit(i) = i & −i**, the lowest set bit. Query: add tree[i], then i −= lowbit(i). Update: add to tree[i], then i += lowbit(i).',
      points: ['query strips bits: down to 0', 'update adds bits: up past n', 'both O(log n)'],
    },
    { t: 'check', ids: ['fw-q-lowbit', 'fw-q-block'] },
    {
      t: 'viz',
      algo: 'fw-query',
      caption: 'Each jump clears one set bit, so the number of entries added is the number of 1s in i.',
      ask: [{ at: 'add', nth: 2, q: 'fw-q-next-down' }],
    },
    {
      t: 'viz',
      algo: 'fw-update',
      caption: 'Each jump reaches the next bigger block that still contains i.',
      ask: [{ at: 'touch', nth: 2, q: 'fw-q-next-up' }],
    },
    { t: 'check', ids: ['fw-q-range', 'fw-q-path-down', 'fw-q-path-up'] },
    {
      t: 'code',
      title: 'A Fenwick tree for sums',
      code: {
        cpp: `struct Fenwick {
    int n; vector<long long> t;
    Fenwick(int n) : n(n), t(n + 1, 0) {}
    void add(int i, long long d) { for (; i <= n; i += i & -i) t[i] += d; }
    long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
    long long sum(int l, int r) { return prefix(r) - prefix(l - 1); }   // 1-based
};`,
        java: `class Fenwick {
    int n; long[] t;
    Fenwick(int n) { this.n = n; t = new long[n + 1]; }
    void add(int i, long d) { for (; i <= n; i += i & -i) t[i] += d; }
    long prefix(int i) { long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
    long sum(int l, int r) { return prefix(r) - prefix(l - 1); }   // 1-based
}`,
        python: `class Fenwick:
    def __init__(self, n):
        self.n, self.t = n, [0] * (n + 1)
    def add(self, i, d):
        while i <= self.n:
            self.t[i] += d; i += i & -i
    def prefix(self, i):
        s = 0
        while i > 0:
            s += self.t[i]; i -= i & -i
        return s
    def sum(self, l, r):        # 1-based
        return self.prefix(r) - self.prefix(l - 1)`,
        js: `class Fenwick {
    constructor(n) { this.n = n; this.t = new Array(n + 1).fill(0); }
    add(i, d) { for (; i <= this.n; i += i & -i) this.t[i] += d; }
    prefix(i) { let s = 0; for (; i > 0; i -= i & -i) s += this.t[i]; return s; }
    sum(l, r) { return this.prefix(r) - this.prefix(l - 1); }   // 1-based
}`,
        c: `long long t[MAXN + 1]; int n;
void add(int i, long long d) { for (; i <= n; i += i & -i) t[i] += d; }
long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
long long sum(int l, int r) { return prefix(r) - prefix(l - 1); }   /* 1-based */`,
      },
    },
    {
      t: 'md',
      md: `A Fenwick tree over **values** instead of positions counts things. Walk the array and ask "how many earlier values are bigger than this one?".`,
    },
    {
      t: 'viz',
      algo: 'fw-inversions',
      caption: 'cnt[v] counts earlier values equal to v. A prefix of cnt counts the earlier values ≤ x.',
      ask: [{ at: 'insert', nth: 3, q: 'fw-q-inv-next' }],
    },
    { t: 'check', ids: ['fw-q-inv-count', 'fw-q-compress'] },
    {
      t: 'deeper',
      title: 'Range updates, and building in O(n)',
      blocks: [
        {
          t: 'md',
          md: `**Range add, point query.** Store differences: add d at l and −d at r + 1. Then prefix(i) is the current a[i].

**Range add, range sum.** Keep two Fenwick trees B1 and B2. To add d on l…r: B1 gets d at l and −d at r + 1; B2 gets d·(l − 1) at l and −d·r at r + 1. Then prefix(i) = B1.prefix(i)·i − B2.prefix(i).

**O(n) build.** Copy the array into tree, then for i = 1 … n add tree[i] to tree[i + lowbit(i)] if that index exists.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 4. Segment tree ═══════════════ */

export const segmentTree: Page = {
  id: 'segment-tree',
  title: 'Segment tree',
  summary: 'A binary tree of ranges. Any combine that is associative (sum, min, max, gcd, and many more) with point updates and range queries in O(log n).',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `A Fenwick tree needs subtraction to turn prefixes into ranges, so it cannot do range minimum with updates. A **segment tree** can: each node stores the answer for one range, and its two children split that range in half.`,
    },
    {
      t: 'viz',
      algo: 'seg-build',
      caption: 'Leaves first, then each parent combines its two children.',
      ask: [{ at: 'merge', nth: 2, q: 'seg-q-build-next' }],
    },
    {
      t: 'idea',
      md: '**Node v covers l…r; its children are 2v and 2v + 1, covering l…m and m + 1…r.** Store it in a plain array of size 4n with the root at 1.',
      points: ['2n − 1 nodes', 'height ⌈log₂ n⌉', 'combine must be associative'],
    },
    { t: 'check', ids: ['seg-q-nodes', 'seg-q-children', 'seg-q-size'] },
    {
      t: 'viz',
      algo: 'seg-query',
      caption: 'Three cases at every node: outside, inside, or partly inside.',
      ask: [{ at: 'split', nth: 3, q: 'seg-q-query-leaf0' }],
    },
    { t: 'check', ids: ['seg-q-query-nodes', 'seg-q-query-why'] },
    {
      t: 'viz',
      algo: 'seg-update',
      caption: 'Only the leaf and its ancestors cover index i.',
      ask: [{ at: 'up', nth: 1, q: 'seg-q-update-root' }],
    },
    { t: 'check', ids: ['seg-q-update-count', 'seg-q-fill-query'] },
    {
      t: 'code',
      title: 'A segment tree for sums (swap + for min or max)',
      code: {
        cpp: `struct SegTree {
    int n; vector<long long> t;
    SegTree(const vector<long long>& a) : n(a.size()), t(4 * a.size()) { build(1, 0, n - 1, a); }
    void build(int v, int l, int r, const vector<long long>& a) {
        if (l == r) { t[v] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    void update(int v, int l, int r, int i, long long x) {
        if (l == r) { t[v] = x; return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    long long query(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[v];
        int m = (l + r) / 2;
        return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
    }
    void set(int i, long long x) { update(1, 0, n - 1, i, x); }
    long long sum(int l, int r) { return query(1, 0, n - 1, l, r); }
};`,
        java: `class SegTree {
    int n; long[] t;
    SegTree(long[] a) { n = a.length; t = new long[4 * n]; build(1, 0, n - 1, a); }
    void build(int v, int l, int r, long[] a) {
        if (l == r) { t[v] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    void update(int v, int l, int r, int i, long x) {
        if (l == r) { t[v] = x; return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    long query(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[v];
        int m = (l + r) / 2;
        return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
    }
    void set(int i, long x) { update(1, 0, n - 1, i, x); }
    long sum(int l, int r) { return query(1, 0, n - 1, l, r); }
}`,
        python: `class SegTree:
    def __init__(self, a):
        self.n = len(a); self.t = [0] * (4 * self.n)
        self.build(1, 0, self.n - 1, a)
    def build(self, v, l, r, a):
        if l == r:
            self.t[v] = a[l]; return
        m = (l + r) // 2
        self.build(2 * v, l, m, a); self.build(2 * v + 1, m + 1, r, a)
        self.t[v] = self.t[2 * v] + self.t[2 * v + 1]
    def update(self, v, l, r, i, x):
        if l == r:
            self.t[v] = x; return
        m = (l + r) // 2
        if i <= m: self.update(2 * v, l, m, i, x)
        else: self.update(2 * v + 1, m + 1, r, i, x)
        self.t[v] = self.t[2 * v] + self.t[2 * v + 1]
    def query(self, v, l, r, ql, qr):
        if qr < l or r < ql: return 0
        if ql <= l and r <= qr: return self.t[v]
        m = (l + r) // 2
        return self.query(2 * v, l, m, ql, qr) + self.query(2 * v + 1, m + 1, r, ql, qr)`,
        js: `class SegTree {
    constructor(a) { this.n = a.length; this.t = new Array(4 * this.n).fill(0); this.build(1, 0, this.n - 1, a); }
    build(v, l, r, a) {
        if (l === r) { this.t[v] = a[l]; return; }
        const m = (l + r) >> 1;
        this.build(2 * v, l, m, a); this.build(2 * v + 1, m + 1, r, a);
        this.t[v] = this.t[2 * v] + this.t[2 * v + 1];
    }
    update(v, l, r, i, x) {
        if (l === r) { this.t[v] = x; return; }
        const m = (l + r) >> 1;
        if (i <= m) this.update(2 * v, l, m, i, x); else this.update(2 * v + 1, m + 1, r, i, x);
        this.t[v] = this.t[2 * v] + this.t[2 * v + 1];
    }
    query(v, l, r, ql, qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return this.t[v];
        const m = (l + r) >> 1;
        return this.query(2 * v, l, m, ql, qr) + this.query(2 * v + 1, m + 1, r, ql, qr);
    }
}`,
        c: `long long t[4 * MAXN]; int n;
void build(int v, int l, int r, const long long* a) {
    if (l == r) { t[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
    t[v] = t[2 * v] + t[2 * v + 1];
}
void update(int v, int l, int r, int i, long long x) {
    if (l == r) { t[v] = x; return; }
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = t[2 * v] + t[2 * v + 1];
}
long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return t[v];
    int m = (l + r) / 2;
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}`,
      },
    },
    {
      t: 'deeper',
      title: 'Why a query visits O(log n) nodes, and the bottom-up version',
      blocks: [
        {
          t: 'md',
          md: `**The bound.** On any level, the nodes a query splits are the ones containing l or r, so at most two per level are split, and each split creates at most two more visits. That is at most 4 nodes per level, 4⌈log₂ n⌉ in total.

**Bottom-up (iterative).** Put the leaves at t[n … 2n − 1] and parent i at t[i] = t[2i] + t[2i + 1]. A query moves l and r up together, taking a node whenever l is a right child or r is a left child. No recursion, about half the memory, and often twice as fast.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 5. Lazy propagation ═══════════════ */

export const lazy: Page = {
  id: 'lazy',
  title: 'Lazy propagation',
  summary: 'Add to a whole range in O(log n): update the nodes that lie inside it and leave a note for their children.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `"Add 5 to every value from l to r" touches up to n leaves. But a query only reads the O(log n) nodes it stops at. So update only those nodes now, and leave a **tag** on each: "your children still owe +5".`,
    },
    {
      t: 'viz',
      algo: 'seg-lazy-add',
      caption: 'A node fully inside takes the whole change at once: its sum grows by d × its length.',
      ask: [{ at: 'tag', nth: 1, q: 'lz-q-next-sum' }],
    },
    {
      t: 'idea',
      md: '**Push before you go down.** Any walk that needs to look below a tagged node first hands the tag to both children. Then pull: recompute the node from its children on the way back.',
      points: ['apply: sum += d·len, tag += d', 'push: give tag to both children', 'pull: sum = left + right'],
    },
    { t: 'check', ids: ['lz-q-len', 'lz-q-tagged', 'lz-q-stale'] },
    {
      t: 'viz',
      algo: 'seg-lazy-query',
      caption: 'The earlier add left a tag on 0–3. The query must go below it, so it pushes first.',
      ask: [{ at: 'query', nth: 1, q: 'lz-q-untouched' }],
    },
    { t: 'check', ids: ['lz-q-order', 'lz-q-assign', 'lz-q-fill-push'] },
    {
      t: 'deeper',
      title: 'Composing tags: assign and add together',
      blocks: [
        {
          t: 'md',
          md: `With two kinds of update, a tag must say what happens to a child in one step. Store (set, add): "if set is present, replace every value by set, then add add".

Applying "assign x" on top of any tag gives (x, 0). Applying "add d" gives (set, add + d). The order matters: an add before an assign is wiped out, an add after it is kept.

The general rule: tags must compose (two pending updates become one) and must update a node's stored value without visiting its leaves.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 6. Segment tree tricks ═══════════════ */

export const segTricks: Page = {
  id: 'seg-tricks',
  title: 'Segment tree tricks',
  summary: 'Walk down the tree to find a position in O(log n), and store richer nodes to answer harder questions.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `"Find the first index where the prefix sum reaches k" could be a binary search over queries, O(log² n). The tree already holds the sums, so walk down it instead.`,
    },
    {
      t: 'viz',
      algo: 'seg-walk',
      caption: 'Left child big enough? Go left. Otherwise take all of it and go right.',
      ask: [{ at: 'right', nth: 1, q: 'tr-q-walk-end' }],
    },
    {
      t: 'viz',
      algo: 'seg-first-ge',
      caption: 'A subtree whose maximum is below x cannot contain an answer, so skip it whole.',
      ask: [{ at: 'skip', nth: 1, q: 'tr-q-first-ge' }],
    },
    {
      t: 'idea',
      md: '**Walk down: decide left or right from the children\'s stored values.** One path, O(log n). Works for k-th one, first value ≥ x, and order statistics on counts.',
      points: ['no binary search around queries', 'kth: counts per node', 'first ≥ x: max per node'],
    },
    { t: 'check', ids: ['tr-q-kth', 'tr-q-walk-cost'] },
    {
      t: 'md',
      md: `A node may store several numbers, as long as two children merge into a parent in O(1). For the best subarray sum, store the total, best prefix, best suffix and best overall.`,
    },
    {
      t: 'viz',
      algo: 'seg-merge',
      caption: 'The best subarray of a range lies in the left half, in the right half, or crosses the middle.',
      ask: [{ at: 'merge', nth: 6, q: 'tr-q-merge-root' }],
    },
    { t: 'check', ids: ['tr-q-merge-pre', 'tr-q-merge-fields', 'tr-q-brackets'] },
    {
      t: 'deeper',
      title: 'Merge sort tree, persistence and coordinate compression',
      blocks: [
        {
          t: 'md',
          md: `**Merge sort tree.** Each node keeps its range sorted. "How many values ≤ x in l…r" binary-searches the O(log n) nodes: O(log² n).

**Persistent segment tree.** An update copies only the log n nodes on its path and shares the rest, so every old version stays readable. Version i built over prefix a[0 … i] answers "k-th smallest in l…r".

**Coordinate compression.** Values up to 10⁹ but only n of them? Sort the distinct values and use their ranks as indices.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 7. Cheatsheet ═══════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Range queries cheatsheet',
  summary: 'Which structure for which mix of queries and updates, what each costs, and the usual traps.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `| Structure | Build | Query | Update | Use it for |
|---|---|---|---|---|
| prefix sums | O(n) | O(1) | O(n) | static sums |
| difference array | O(n) | O(n) once | O(1) range | range adds, read once |
| sparse table | O(n log n) | O(1) | none | static min, max, gcd |
| Fenwick tree | O(n) | O(log n) | O(log n) point | sums, counts, inversions |
| segment tree | O(n) | O(log n) | O(log n) point | any associative combine |
| lazy segment tree | O(n) | O(log n) | O(log n) range | range add or assign + query |`,
    },
    {
      t: 'md',
      md: `| Pattern | Trick |
|---|---|
| count smaller to the left or right | Fenwick over values (compress first) |
| first position with prefix ≥ k | walk down a sum tree |
| first value ≥ x | walk down a max tree |
| k-th smallest present | walk down a count tree |
| best subarray in l…r | node = (sum, pre, suf, best) |
| offline distinct values in l…r | sort by r, Fenwick on last positions |`,
    },
    {
      t: 'idea',
      md: '**Traps:** sizing the tree 2n instead of 4n; overflow when sums pass 2³¹ (use 64-bit); forgetting to push before going down; Fenwick indices from 0 (lowbit(0) = 0 loops forever); a sparse table used for sums.',
      points: ['no updates → prefix sums or sparse table', 'sums + point updates → Fenwick', 'anything else → segment tree'],
    },
    { t: 'check', ids: ['rq-q-cheat-pick', 'rq-q-cheat-trap', 'rq-q-cheat-match'] },
  ],
}

/* ═══════════════ 8. Chapter test ═══════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: range queries',
  summary: 'Twenty mixed questions from the whole chapter. Aim for 16 or more before moving on.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'Twenty questions from every lesson, mixed. Work them on paper first; each explanation says which lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'rq-t-prefix', 'rq-t-update-cost', 'rq-t-st-entry', 'rq-t-st-query', 'rq-t-idempotent',
        'rq-t-lowbit', 'rq-t-fw-query', 'rq-t-fw-update', 'rq-t-inv', 'rq-t-seg-size',
        'rq-t-seg-query', 'rq-t-seg-update', 'rq-t-assoc', 'rq-t-lazy-sum', 'rq-t-push',
        'rq-t-walk', 'rq-t-merge', 'rq-t-pick-min', 'rq-t-pick-static', 'rq-t-order',
      ],
    },
  ],
}

export const pages = [prefixLimits, sparseTable, fenwick, segmentTree, lazy, segTricks, cheatsheet, chapterTest]
