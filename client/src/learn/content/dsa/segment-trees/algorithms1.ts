import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { ARR, lowbit, NUM, numsOf, randomNums, text, traced } from './shared'

/* Range queries — animations, part 1: prefix sums and their limit, sparse tables, Fenwick trees. */

const idx = (n: number, what: string, v: unknown, lo = 0) => {
  const k = Number(v)
  if (!Number.isInteger(k) || k < lo || k >= n + lo) throw new Error(`${what} must be an index from ${lo} to ${n - 1 + lo}.`)
  return k
}

/* ───────────── 1. Prefix sums ───────────── */

export const rqPrefix: Algorithm = {
  id: 'rq-prefix',
  title: 'Prefix sums answer a range sum in one subtraction',
  blurb: 'P[i] is the sum of the first i values. Then a[l] + … + a[r] = P[r + 1] − P[l]: everything up to r, minus everything before l. One pass to build, O(1) per query.',
  legend: { active: 'being written', window: 'the range', found: 'the two entries used' },
  inputs: [ARR('3 1 4 1 5 9 2 6', 10), NUM('l', 'From index l', 2, 0, 9), NUM('r', 'to index r', 5, 0, 9)],
  random: () => {
    const n = rint(6, 9)
    const l = rint(0, n - 2)
    return { a: text(randomNums(n, 1, 9)), l: String(l), r: String(rint(l + 1, n - 1)) }
  },
  code: {
    pseudo: `
P[0] ← 0
for i ← 0 … n − 1: P[i + 1] ← P[i] + a[i]            // @build
sum(l, r) = P[r + 1] − P[l]                           // @query`,
    cpp: `
vector<long long> P(n + 1, 0);
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];  // @build
long long sum(int l, int r) { return P[r + 1] - P[l]; }   // @query`,
    java: `
long[] P = new long[n + 1];
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];  // @build
long sum(int l, int r) { return P[r + 1] - P[l]; }   // @query`,
    python: `
P = [0] * (n + 1)
for i in range(n): P[i + 1] = P[i] + a[i]            # @build
def range_sum(l, r): return P[r + 1] - P[l]          # @query`,
    js: `
const P = new Array(n + 1).fill(0);
for (let i = 0; i < n; i++) P[i + 1] = P[i] + a[i];  // @build
const sum = (l, r) => P[r + 1] - P[l];               // @query`,
    c: `
long long P[MAXN + 1] = {0};
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];  // @build
long long sum(int l, int r) { return P[r + 1] - P[l]; }   // @query`,
  },
  run: ({ a, l, r }) =>
    traced((t) => {
      const v = numsOf(a, { max: 10, lo: -99, hi: 99 })
      const n = v.length
      const L = idx(n, 'l', l)
      const R = idx(n, 'r', r)
      if (L > R) throw new Error('l must not be larger than r.')
      const A = t.array('a', v, { label: 'a' })
      const P = t.array('P', Array(n + 1).fill('·'), { label: 'P (prefix sums)' })
      P.set(0, 0)
      let s = 0
      for (let i = 0; i < n; i++) {
        s += v[i]
        P.set(i + 1, s)
        A.clear().range([{ from: 0, to: i, role: 'window', label: `first ${i + 1}` }])
        P.clear().role(i + 1, 'active')
        t.step('build', `P[${i + 1}] = P[${i}] + a[${i}] = ${s - v[i]} + ${v[i]} = ${s}: the sum of the first ${i + 1} values.`, { i })
      }
      A.clear().range([{ from: L, to: R, role: 'window', label: `${L}…${R}` }])
      P.clear().role(R + 1, 'found').role(L, 'found')
      const pr = Number(P.get(R + 1))
      const pl = Number(P.get(L))
      t.step('query', `a[${L}] + … + a[${R}] = P[${R + 1}] − P[${L}] = ${pr} − ${pl} = ${pr - pl}. Two reads, whatever the length of the range.`, { sum: pr - pl })
    }),
}

/* ───────────── 2. Why an update hurts ───────────── */

export const rqPrefixUpdate: Algorithm = {
  id: 'rq-prefix-update',
  title: 'One change, many prefix sums to fix',
  blurb: 'Change a[i] and every prefix that includes it is now wrong: P[i + 1] up to P[n]. A single update costs O(n), so a mix of updates and queries is O(n) per operation. That is the gap the rest of this chapter fills.',
  legend: { write: 'fixed', new: 'changed value', removed: 'now wrong' },
  inputs: [ARR('3 1 4 1 5 9 2 6', 10), NUM('i', 'Change index', 1, 0, 9), NUM('x', 'New value', 7, -99, 99)],
  random: () => {
    const n = rint(6, 9)
    return { a: text(randomNums(n, 1, 9)), i: String(rint(0, n - 3)), x: String(rint(1, 9)) }
  },
  code: {
    pseudo: `
function update(i, x)
  d ← x − a[i]; a[i] ← x                             // @change
  for k ← i + 1 … n: P[k] ← P[k] + d                  // @fix
// n − i entries rewritten for one change            // @cost`,
    cpp: `
void update(int i, long long x) {
    long long d = x - a[i]; a[i] = x;                 // @change
    for (int k = i + 1; k <= n; k++) P[k] += d;       // @fix
}   // n - i entries rewritten for one change        // @cost`,
    java: `
void update(int i, long x) {
    long d = x - a[i]; a[i] = x;                      // @change
    for (int k = i + 1; k <= n; k++) P[k] += d;       // @fix
}   // n - i entries rewritten for one change        // @cost`,
    python: `
def update(i, x):
    d = x - a[i]; a[i] = x                            # @change
    for k in range(i + 1, n + 1): P[k] += d           # @fix
# n - i entries rewritten for one change              # @cost`,
    js: `
function update(i, x) {
    const d = x - a[i]; a[i] = x;                     // @change
    for (let k = i + 1; k <= n; k++) P[k] += d;       // @fix
}   // n - i entries rewritten for one change        // @cost`,
    c: `
void update(int i, long long x) {
    long long d = x - a[i]; a[i] = x;                 // @change
    for (int k = i + 1; k <= n; k++) P[k] += d;       // @fix
}   /* n - i entries rewritten for one change */     // @cost`,
  },
  run: ({ a, i, x }) =>
    traced((t) => {
      const v = numsOf(a, { max: 10, lo: -99, hi: 99 })
      const n = v.length
      const I = idx(n, 'The index', i)
      const X = Number(x)
      if (!Number.isInteger(X) || X < -99 || X > 99) throw new Error('The new value must be a whole number from −99 to 99.')
      const p = [0]
      for (const y of v) p.push(p[p.length - 1] + y)
      const A = t.array('a', v, { label: 'a' })
      const P = t.array('P', p, { label: 'P (prefix sums)' })
      const d = X - v[I]
      A.set(I, X)
      A.role(I, 'new')
      P.range([{ from: I + 1, to: n, role: 'window', label: 'now wrong' }])
      t.step('change', `a[${I}] becomes ${X} (a change of ${d >= 0 ? '+' : ''}${d}). Every P[k] with k > ${I} includes a[${I}], so P[${I + 1}] … P[${n}] are all wrong now.`, { d })
      for (let k = I + 1; k <= n; k++) {
        p[k] += d
        P.set(k, p[k])
        A.clear()
        P.clear().role(k, 'write')
        if (k < n) P.range([{ from: k + 1, to: n, role: 'window', label: 'still wrong' }])
        t.step('fix', `P[${k}] += ${d} → ${p[k]}.`, { k })
      }
      P.clear()
      t.step('cost', `${n - I} entries rewritten for one change. With n = 10⁵ values and 10⁵ updates that is up to 10¹⁰ steps: prefix sums are for arrays that do not change.`, { rewritten: n - I })
    }),
}

/* ───────────── 3. Sparse table: build ───────────── */

function sparse(v: number[]) {
  const n = v.length
  const rows: number[][] = [v.slice()]
  for (let k = 1; 1 << k <= n; k++) {
    const prev = rows[k - 1]
    const row: number[] = []
    for (let i = 0; i + (1 << k) <= n; i++) row.push(Math.min(prev[i], prev[i + (1 << (k - 1))]))
    rows.push(row)
  }
  return rows
}

export const rqSparseBuild: Algorithm = {
  id: 'rq-sparse-build',
  title: 'Sparse table: minimums of every power-of-two block',
  blurb: 'Row k holds the minimum of every block of length 2^k. A block of length 2^k is two blocks of length 2^(k − 1) side by side, so each entry is the minimum of two entries from the row above. n log n entries, each in O(1).',
  legend: { compare: 'the two halves', write: 'new entry' },
  inputs: [ARR('5 2 8 6 3 7 1 4', 8)],
  random: () => ({ a: text(randomNums(rint(6, 8), 1, 20)) }),
  code: {
    pseudo: `
st[0] ← a
for k ← 1 while 2^k ≤ n
  for i ← 0 … n − 2^k
    st[k][i] ← min(st[k − 1][i], st[k − 1][i + 2^(k − 1)])   // @cell
// every block of length 2^k now has its minimum             // @done`,
    cpp: `
int st[LOG][MAXN];   // st[k][i] = min of a[i .. i + 2^k - 1]
for (int i = 0; i < n; i++) st[0][i] = a[i];
for (int k = 1; (1 << k) <= n; k++)
    for (int i = 0; i + (1 << k) <= n; i++)
        st[k][i] = min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);   // @cell
// every block of length 2^k now has its minimum   // @done`,
    java: `
int[][] st = new int[LOG][n];   // st[k][i] = min of a[i .. i + 2^k - 1]
st[0] = a.clone();
for (int k = 1; (1 << k) <= n; k++)
    for (int i = 0; i + (1 << k) <= n; i++)
        st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);   // @cell
// every block of length 2^k now has its minimum   // @done`,
    python: `
st = [a[:]]                      # st[k][i] = min of a[i : i + 2**k]
k = 1
while 1 << k <= n:
    prev, h = st[-1], 1 << (k - 1)
    st.append([min(prev[i], prev[i + h]) for i in range(n - (1 << k) + 1)])   # @cell
    k += 1
# every block of length 2^k now has its minimum   # @done`,
    js: `
const st = [a.slice()];          // st[k][i] = min of a[i .. i + 2^k - 1]
for (let k = 1; (1 << k) <= n; k++) {
    const prev = st[k - 1], h = 1 << (k - 1), row = [];
    for (let i = 0; i + (1 << k) <= n; i++) row.push(Math.min(prev[i], prev[i + h]));   // @cell
    st.push(row);
}   // every block of length 2^k now has its minimum   // @done`,
    c: `
int st[LOG][MAXN];   /* st[k][i] = min of a[i .. i + 2^k - 1] */
for (int i = 0; i < n; i++) st[0][i] = a[i];
for (int k = 1; (1 << k) <= n; k++)
    for (int i = 0; i + (1 << k) <= n; i++) {
        int x = st[k - 1][i], y = st[k - 1][i + (1 << (k - 1))];
        st[k][i] = x < y ? x : y;                        // @cell
    }
/* every block of length 2^k now has its minimum */   // @done`,
  },
  run: ({ a }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const n = v.length
      const rows = sparse(v)
      const K = rows.length
      const grid = rows.map((row, k) => (k === 0 ? row.map(String) : Array(n).fill('')))
      const G = t.grid('st', grid, { label: 'sparse table', rowLabels: rows.map((_, k) => `k=${k} (len ${1 << k})`) })
      for (let k = 1; k < K; k++) {
        const h = 1 << (k - 1)
        for (let i = 0; i < rows[k].length; i++) {
          G.set(k, i, rows[k][i])
          G.clear().role(k - 1, i, 'compare').role(k - 1, i + h, 'compare').role(k, i, 'write')
          t.step('cell', `st[${k}][${i}] = min(st[${k - 1}][${i}], st[${k - 1}][${i + h}]) = min(${rows[k - 1][i]}, ${rows[k - 1][i + h]}) = ${rows[k][i]}: the minimum of a[${i} … ${i + (1 << k) - 1}].`, { k, i })
        }
      }
      G.clear()
      const cells = rows.reduce((s, r) => s + r.length, 0)
      t.step('done', `${K} rows, ${cells} entries: about n log₂ n. The table never changes, so it suits arrays that are never updated.`, { rows: K })
    }),
}

/* ───────────── 4. Sparse table: query ───────────── */

export const rqSparseQuery: Algorithm = {
  id: 'rq-sparse-query',
  title: 'Range minimum in O(1) with two overlapping blocks',
  blurb: 'Take the largest power of two 2^k that fits in the range. One block starts at l, one ends at r; together they cover the range, overlapping in the middle. Overlap is harmless for minimum (an element counted twice does not change it), so the answer is the smaller of two table entries.',
  legend: { compare: 'the two blocks', found: 'answer' },
  inputs: [ARR('5 2 8 6 3 7 1 4', 8), NUM('l', 'From l', 1, 0, 7), NUM('r', 'to r', 5, 0, 7)],
  random: () => {
    const n = rint(6, 8)
    const l = rint(0, n - 3)
    return { a: text(randomNums(n, 1, 20)), l: String(l), r: String(rint(l + 2, n - 1)) }
  },
  code: {
    pseudo: `
function rmq(l, r)
  k ← ⌊log₂(r − l + 1)⌋                             // @len
  x ← st[k][l]                                      // @left
  y ← st[k][r − 2^k + 1]                            // @right
  return min(x, y)                                  // @answer`,
    cpp: `
int rmq(int l, int r) {
    int k = __lg(r - l + 1);                         // @len
    int x = st[k][l];                                // @left
    int y = st[k][r - (1 << k) + 1];                 // @right
    return min(x, y);                                // @answer
}`,
    java: `
int rmq(int l, int r) {
    int k = 31 - Integer.numberOfLeadingZeros(r - l + 1);   // @len
    int x = st[k][l];                                // @left
    int y = st[k][r - (1 << k) + 1];                 // @right
    return Math.min(x, y);                           // @answer
}`,
    python: `
def rmq(l, r):
    k = (r - l + 1).bit_length() - 1                 # @len
    x = st[k][l]                                     # @left
    y = st[k][r - (1 << k) + 1]                      # @right
    return min(x, y)                                 # @answer`,
    js: `
function rmq(l, r) {
    const k = 31 - Math.clz32(r - l + 1);            // @len
    const x = st[k][l];                              // @left
    const y = st[k][r - (1 << k) + 1];               // @right
    return Math.min(x, y);                           // @answer
}`,
    c: `
int rmq(int l, int r) {
    int k = 31 - __builtin_clz(r - l + 1);           // @len
    int x = st[k][l];                                // @left
    int y = st[k][r - (1 << k) + 1];                 // @right
    return x < y ? x : y;                            // @answer
}`,
  },
  run: ({ a, l, r }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const n = v.length
      const L = idx(n, 'l', l)
      const R = idx(n, 'r', r)
      if (L > R) throw new Error('l must not be larger than r.')
      const rows = sparse(v)
      const G = t.grid('st', rows.map((row) => [...row.map(String), ...Array(n - row.length).fill('')]), {
        label: 'sparse table',
        rowLabels: rows.map((_, k) => `k=${k} (len ${1 << k})`),
      })
      const A = t.array('a', v, { label: 'a' })
      const len = R - L + 1
      const k = 31 - Math.clz32(len)
      const s = R - (1 << k) + 1
      A.range([{ from: L, to: R, role: 'window', label: `length ${len}` }])
      t.step('len', `The range ${L}…${R} has length ${len}. The largest power of two that fits is 2^${k} = ${1 << k}, so use row k = ${k}.`, { k })
      A.clear().range([{ from: L, to: L + (1 << k) - 1, role: 'compare', label: 'from l' }])
      G.clear().role(k, L, 'compare')
      t.step('left', `st[${k}][${L}] = ${rows[k][L]}: the minimum of a[${L} … ${L + (1 << k) - 1}], the block that starts at l.`, { x: rows[k][L] })
      A.clear().range([
        { from: L, to: L + (1 << k) - 1, role: 'compare', label: 'from l' },
        { from: s, to: R, role: 'compare', label: 'to r' },
      ])
      G.role(k, s, 'compare')
      t.step('right', `st[${k}][${s}] = ${rows[k][s]}: the minimum of a[${s} … ${R}], the block that ends at r. ${s <= L + (1 << k) - 1 ? 'The two blocks overlap, which is fine for a minimum.' : 'The two blocks meet exactly.'}`, { y: rows[k][s] })
      const ans = Math.min(rows[k][L], rows[k][s])
      G.clear().role(k, rows[k][L] <= rows[k][s] ? L : s, 'found')
      A.clear().range([{ from: L, to: R, role: 'window', label: `min = ${ans}` }])
      t.step('answer', `min(${rows[k][L]}, ${rows[k][s]}) = ${ans}. Two reads, no loop: O(1) per query. A sum cannot do this, because the overlap would be counted twice.`, { answer: ans })
    }),
}

/* ───────────── 5. Fenwick: what each entry covers ───────────── */

const bin = (x: number, w = 4) => x.toString(2).padStart(w, '0')

export const fwCover: Algorithm = {
  id: 'fw-cover',
  title: 'Fenwick tree: each entry covers a block ending at its index',
  blurb: 'Number the array from 1. Entry i of a Fenwick tree stores the sum of the lowbit(i) values ending at i, where lowbit(i) is the lowest set bit of i: odd indices hold one value, multiples of 2 hold two, multiples of 4 hold four, and so on.',
  legend: { window: 'the block it sums', active: 'this entry' },
  inputs: [ARR('3 1 4 1 5 9 2 6', 8)],
  random: () => ({ a: text(randomNums(8, 1, 9)) }),
  code: {
    pseudo: `
lowbit(i) = i AND −i            // the lowest set bit
// tree[i] = a[i − lowbit(i) + 1] + … + a[i]   (1-based)
for i ← 1 … n
  tree[i] ← sum of the lowbit(i) values ending at i   // @cover
// every prefix is a few of these blocks               // @done`,
    cpp: `
int lowbit(int i) { return i & -i; }
// tree[i] = a[i - lowbit(i) + 1] + ... + a[i]   (1-based)
for (int i = 1; i <= n; i++)
    for (int j = i - lowbit(i) + 1; j <= i; j++) tree[i] += a[j];   // @cover
// every prefix is a few of these blocks   // @done`,
    java: `
int lowbit(int i) { return i & -i; }
// tree[i] = a[i - lowbit(i) + 1] + ... + a[i]   (1-based)
for (int i = 1; i <= n; i++)
    for (int j = i - lowbit(i) + 1; j <= i; j++) tree[i] += a[j];   // @cover
// every prefix is a few of these blocks   // @done`,
    python: `
lowbit = lambda i: i & -i
# tree[i] = a[i - lowbit(i) + 1] + ... + a[i]   (1-based)
for i in range(1, n + 1):
    tree[i] = sum(a[i - lowbit(i) + 1 : i + 1])          # @cover
# every prefix is a few of these blocks                  # @done`,
    js: `
const lowbit = (i) => i & -i;
// tree[i] = a[i - lowbit(i) + 1] + ... + a[i]   (1-based)
for (let i = 1; i <= n; i++)
    for (let j = i - lowbit(i) + 1; j <= i; j++) tree[i] += a[j];   // @cover
// every prefix is a few of these blocks   // @done`,
    c: `
int lowbit(int i) { return i & -i; }
/* tree[i] = a[i - lowbit(i) + 1] + ... + a[i]   (1-based) */
for (int i = 1; i <= n; i++)
    for (int j = i - lowbit(i) + 1; j <= i; j++) tree[i] += a[j];   // @cover
/* every prefix is a few of these blocks */   // @done`,
  },
  run: ({ a }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const n = v.length
      const A = t.array('a', ['·', ...v], { label: 'a (from index 1)' })
      const F = t.array('tree', ['·', ...Array(n).fill('')], { label: 'Fenwick tree' })
      for (let i = 1; i <= n; i++) {
        const lb = lowbit(i)
        let s = 0
        for (let j = i - lb + 1; j <= i; j++) s += v[j - 1]
        F.set(i, s)
        A.clear().range([{ from: i - lb + 1, to: i, role: 'window', label: lb === 1 ? `a[${i}]` : `${i - lb + 1}…${i}` }])
        F.clear().role(i, 'active')
        t.step('cover', `i = ${i} = ${bin(i)}₂, lowest set bit ${lb}: tree[${i}] sums the ${lb} value${lb === 1 ? '' : 's'} a[${i - lb + 1} … ${i}] = ${s}.`, { i, lowbit: lb })
      }
      A.clear()
      F.clear()
      t.step('done', `Same size as the array, no pointers. Any prefix 1…i splits into at most log₂ n of these blocks, one per set bit of i.`)
    }),
}

/* ───────────── 6. Fenwick: prefix sum ───────────── */

function fenwick(v: number[]) {
  const n = v.length
  const f = Array(n + 1).fill(0)
  for (let i = 1; i <= n; i++) for (let j = i; j <= n; j += lowbit(j)) f[j] += v[i - 1]
  return f
}

export const fwQuery: Algorithm = {
  id: 'fw-query',
  title: 'Fenwick prefix sum: strip the lowest bit',
  blurb: 'tree[i] covers the block ending at i of length lowbit(i). Add it, then jump to i − lowbit(i), the index just before that block. Each jump clears one set bit, so at most log₂ n jumps reach 0.',
  legend: { active: 'added now', window: 'covered so far' },
  inputs: [ARR('3 1 4 1 5 9 2 6', 8), NUM('i', 'Prefix up to i (from 1)', 7, 1, 8)],
  random: () => ({ a: text(randomNums(8, 1, 9)), i: String(rint(3, 8)) }),
  code: {
    pseudo: `
function prefix(i)          // a[1] + … + a[i]
  s ← 0
  while i > 0
    s ← s + tree[i]                                // @add
    i ← i − lowbit(i)
  return s                                         // @answer`,
    cpp: `
long long prefix(int i) {
    long long s = 0;
    for (; i > 0; i -= i & -i) s += tree[i];       // @add
    return s;                                      // @answer
}`,
    java: `
long prefix(int i) {
    long s = 0;
    for (; i > 0; i -= i & -i) s += tree[i];       // @add
    return s;                                      // @answer
}`,
    python: `
def prefix(i):
    s = 0
    while i > 0:
        s += tree[i]                               # @add
        i -= i & -i
    return s                                       # @answer`,
    js: `
function prefix(i) {
    let s = 0;
    for (; i > 0; i -= i & -i) s += tree[i];       // @add
    return s;                                      // @answer
}`,
    c: `
long long prefix(int i) {
    long long s = 0;
    for (; i > 0; i -= i & -i) s += tree[i];       // @add
    return s;                                      // @answer
}`,
  },
  run: ({ a, i }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const n = v.length
      const I = idx(n, 'i', i, 1)
      const f = fenwick(v)
      const A = t.array('a', ['·', ...v], { label: 'a (from index 1)' })
      const F = t.array('tree', ['·', ...f.slice(1)], { label: 'Fenwick tree' })
      let s = 0
      let k = I
      while (k > 0) {
        const lb = lowbit(k)
        s += f[k]
        A.clear().range([
          ...(k < I ? [{ from: k + 1, to: I, role: 'window' as const, label: 'done' }] : []),
          { from: k - lb + 1, to: k, role: 'compare' as const, label: `tree[${k}]` },
        ])
        F.clear().role(k, 'active')
        t.step('add', `i = ${k} = ${bin(k)}₂: add tree[${k}] = ${f[k]} (a[${k - lb + 1} … ${k}]); total ${s}. Next i = ${k} − ${lb} = ${k - lb}.`, { i: k, sum: s })
        k -= lb
      }
      A.clear().range([{ from: 1, to: I, role: 'window', label: `sum ${s}` }])
      F.clear()
      t.step('answer', `a[1] + … + a[${I}] = ${s}, from ${I.toString(2).split('').filter((c) => c === '1').length} entries: one per set bit of ${I} (${bin(I)}₂). A range l…r is prefix(r) − prefix(l − 1).`, { answer: s })
    }),
}

/* ───────────── 7. Fenwick: point update ───────────── */

export const fwUpdate: Algorithm = {
  id: 'fw-update',
  title: 'Fenwick update: add the lowest bit',
  blurb: 'Adding d to a[i] changes every entry whose block contains i. Those are i, then i + lowbit(i), then that plus its lowbit, and so on: each jump moves to the next larger block that still covers i. At most log₂ n entries change.',
  legend: { write: 'updated', window: 'its block (contains i)' },
  inputs: [ARR('3 1 4 1 5 9 2 6', 8), NUM('i', 'Index (from 1)', 3, 1, 8), NUM('d', 'Add', 5, -99, 99)],
  random: () => ({ a: text(randomNums(8, 1, 9)), i: String(rint(1, 6)), d: String(rint(1, 9)) }),
  code: {
    pseudo: `
function add(i, d)          // a[i] ← a[i] + d
  while i ≤ n
    tree[i] ← tree[i] + d                          // @touch
    i ← i + lowbit(i)
// at most log₂ n entries changed                  // @done`,
    cpp: `
void add(int i, long long d) {
    for (; i <= n; i += i & -i) tree[i] += d;      // @touch
}   // at most log2 n entries changed              // @done`,
    java: `
void add(int i, long d) {
    for (; i <= n; i += i & -i) tree[i] += d;      // @touch
}   // at most log2 n entries changed              // @done`,
    python: `
def add(i, d):
    while i <= n:
        tree[i] += d                               # @touch
        i += i & -i
# at most log2 n entries changed                   # @done`,
    js: `
function add(i, d) {
    for (; i <= n; i += i & -i) tree[i] += d;      // @touch
}   // at most log2 n entries changed              // @done`,
    c: `
void add(int i, long long d) {
    for (; i <= n; i += i & -i) tree[i] += d;      // @touch
}   /* at most log2 n entries changed */           // @done`,
  },
  run: ({ a, i, d }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: -99, hi: 99 })
      const n = v.length
      const I = idx(n, 'i', i, 1)
      const D = Number(d)
      if (!Number.isInteger(D) || Math.abs(D) > 99) throw new Error('Add a whole number from −99 to 99.')
      const f = fenwick(v)
      const A = t.array('a', ['·', ...v], { label: 'a (from index 1)' })
      const F = t.array('tree', ['·', ...f.slice(1)], { label: 'Fenwick tree' })
      A.set(I, v[I - 1] + D)
      let touched = 0
      for (let k = I; k <= n; k += lowbit(k)) {
        f[k] += D
        touched++
        F.set(k, f[k])
        F.clear().role(k, 'write')
        A.clear().range([{ from: k - lowbit(k) + 1, to: k, role: 'window', label: `tree[${k}]` }]).ptr('i', I)
        t.step('touch', `k = ${k} = ${bin(k)}₂: its block a[${k - lowbit(k) + 1} … ${k}] contains ${I}, so tree[${k}] += ${D} → ${f[k]}. Next k = ${k} + ${lowbit(k)} = ${k + lowbit(k)}.`, { k })
      }
      A.clear().ptr('i', null)
      F.clear()
      t.step('done', `${touched} entr${touched === 1 ? 'y' : 'ies'} changed instead of ${n - I + 1} prefix sums. Both update and query are O(log n).`, { touched })
    }),
}

/* ───────────── 8. Counting inversions with a Fenwick tree ───────────── */

export const fwInversions: Algorithm = {
  id: 'fw-inversions',
  title: 'Count inversions with a Fenwick tree',
  blurb: 'An inversion is a pair i < j with a[i] > a[j]. Walk left to right and keep a Fenwick tree over values: cnt[v] = how many earlier entries equal v. The earlier entries larger than a[j] number j − prefix(a[j]).',
  legend: { active: 'current value', window: 'earlier and larger', write: 'counted' },
  inputs: [ARR('3 5 2 4 1', 8, 'a', 'Values (1 to 8)')],
  random: () => ({ a: text(Array.from({ length: rint(5, 7) }, () => rint(1, 8))) }),
  code: {
    pseudo: `
inv ← 0
for j ← 0 … n − 1
  inv ← inv + (j − prefix(a[j]))      // earlier entries > a[j]   // @count
  add(a[j], 1)                                                   // @insert
return inv                                                       // @done`,
    cpp: `
long long inv = 0;
for (int j = 0; j < n; j++) {
    inv += j - prefix(a[j]);           // earlier entries > a[j]   // @count
    add(a[j], 1);                                                  // @insert
}
// inv is the number of inversions                                // @done`,
    java: `
long inv = 0;
for (int j = 0; j < n; j++) {
    inv += j - prefix(a[j]);           // earlier entries > a[j]   // @count
    add(a[j], 1);                                                  // @insert
}
// inv is the number of inversions                                // @done`,
    python: `
inv = 0
for j, x in enumerate(a):
    inv += j - prefix(x)               # earlier entries > x       # @count
    add(x, 1)                                                      # @insert
# inv is the number of inversions                                 # @done`,
    js: `
let inv = 0;
a.forEach((x, j) => {
    inv += j - prefix(x);              // earlier entries > x      // @count
    add(x, 1);                                                     // @insert
});
// inv is the number of inversions                                // @done`,
    c: `
long long inv = 0;
for (int j = 0; j < n; j++) {
    inv += j - prefix(a[j]);           /* earlier entries > a[j] */ // @count
    add(a[j], 1);                                                   // @insert
}
/* inv is the number of inversions */                              // @done`,
  },
  run: ({ a }) =>
    traced((t) => {
      const v = numsOf(a, { max: 8, min: 2, lo: 1, hi: 8 })
      const M = 8
      const cnt = Array(M + 1).fill(0)
      const A = t.array('a', v, { label: 'a' })
      const C = t.array('cnt', ['·', ...cnt.slice(1)], { label: 'how many earlier entries have each value 1…8' })
      let inv = 0
      v.forEach((x, j) => {
        let le = 0
        for (let u = 1; u <= x; u++) le += cnt[u]
        const big = j - le
        inv += big
        A.clear().role(j, 'active')
        C.clear().range(x < M ? [{ from: x + 1, to: M, role: 'window', label: `> ${x}` }] : [])
        t.step('count', `a[${j}] = ${x}: ${j} entr${j === 1 ? 'y' : 'ies'} came before it and prefix(${x}) = ${le} of them ${le === 1 ? 'is' : 'are'} ≤ ${x}, so ${big} ${big === 1 ? 'is' : 'are'} larger: ${big} new inversion${big === 1 ? '' : 's'} (total ${inv}).`, { j, inversions: inv })
        cnt[x]++
        C.set(x, cnt[x])
        C.clear().role(x, 'write')
        t.step('insert', `Add ${x} to the tree: cnt[${x}] = ${cnt[x]}.`, { j })
      })
      A.clear()
      C.clear()
      t.step('done', `${inv} inversions. Each value costs two O(log M) operations, so n log M in total instead of comparing all pairs (n²).`, { answer: inv })
    }),
}

export const algorithms1 = [rqPrefix, rqPrefixUpdate, rqSparseBuild, rqSparseQuery, fwCover, fwQuery, fwUpdate, fwInversions]
