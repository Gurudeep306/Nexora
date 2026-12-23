import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { list, rint } from '../../../algorithms/util'
import { show, type Iv } from './algorithms1'

/*
 * Intervals, part 3: coordinate compression, the union length on compressed
 * coordinates, and answering "how many intervals contain x?" with two sorted
 * arrays and binary search.
 */

function ints(v: unknown, lo: number, hi: number, max: number, what: string): number[] {
  const a = v as number[]
  if (!Array.isArray(a) || a.length < lo || a.length > hi) throw new Error(`Give ${lo} to ${hi} ${what}.`)
  if (!a.every((x) => Number.isInteger(x) && Math.abs(x) <= max)) throw new Error(`Use whole numbers up to ${max.toLocaleString('en-IN')}.`)
  return a
}

/** First index i with a[i] ≥ x (or a[i] > x when strict). */
const bound = (a: number[], x: number, strict = false) => {
  let lo = 0
  let hi = a.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (strict ? a[mid] <= x : a[mid] < x) lo = mid + 1
    else hi = mid
  }
  return lo
}

/* ───────────────────────── Coordinate compression ───────────────────────── */

export const ivCompress: Algorithm = {
  id: 'iv-compress',
  title: 'Coordinate compression',
  blurb: 'Huge values, but only their order matters. Sort the distinct values; each value becomes its index in that sorted list, found by binary search. Now the values fit an array of size n.',
  legend: { compare: 'value and its place', write: 'compressed value', done: 'done' },
  inputs: [{ name: 'a', label: 'Values (any size)', type: 'array', default: '1000000 7 300 7 1000000000 42 300', maxLen: 10 }],
  random: () => {
    const pool = [rint(1, 9), rint(10, 99), rint(100, 999), rint(10 ** 5, 10 ** 6), rint(10 ** 8, 10 ** 9)]
    return { a: list(Array.from({ length: rint(5, 8) }, () => pool[rint(0, pool.length - 1)])) }
  },
  code: {
    pseudo: `
u ← sorted copy of a                                   // @sort
remove repeats from u                                  // @unique
for each i: c[i] ← index of a[i] in u (binary search) // @rank
                                                       // @done`,
    cpp: `
vector<int> compress(const vector<long long>& a) {
    vector<long long> u = a;
    sort(u.begin(), u.end());                          // @sort
    u.erase(unique(u.begin(), u.end()), u.end());      // @unique
    vector<int> c(a.size());
    for (size_t i = 0; i < a.size(); i++)
        c[i] = lower_bound(u.begin(), u.end(), a[i]) - u.begin();  // @rank
    return c;                                          // @done
}`,
    java: `
static int[] compress(long[] a) {
    long[] s = a.clone();
    Arrays.sort(s);                                    // @sort
    int m = 0;
    for (int i = 0; i < s.length; i++)
        if (i == 0 || s[i] != s[i - 1]) s[m++] = s[i]; // @unique
    long[] u = Arrays.copyOf(s, m);
    int[] c = new int[a.length];
    for (int i = 0; i < a.length; i++)
        c[i] = Arrays.binarySearch(u, a[i]);           // @rank
    return c;                                          // @done
}`,
    python: `
from bisect import bisect_left
def compress(a):
    u = sorted(a)                                     # @sort
    u = sorted(set(u))                                # @unique
    return [bisect_left(u, x) for x in a]             # @rank
                                                      # @done`,
    js: `
function compress(a) {
  const s = [...a].sort((x, y) => x - y);              // @sort
  const u = s.filter((x, i) => i === 0 || x !== s[i - 1]);  // @unique
  return a.map((x) => {                                // @rank
    let lo = 0, hi = u.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (u[m] < x) lo = m + 1; else hi = m; }
    return lo;
  });                                                  // @done
}`,
    c: `
int compress(const long long *a, int n, long long *u, int *c) {
    for (int i = 0; i < n; i++) u[i] = a[i];
    qsort(u, n, sizeof u[0], cmp_ll);                  // @sort
    int m = 0;
    for (int i = 0; i < n; i++)
        if (i == 0 || u[i] != u[i - 1]) u[m++] = u[i]; // @unique
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = m;                            // @rank
        while (lo < hi) { int md = (lo + hi) / 2; if (u[md] < a[i]) lo = md + 1; else hi = md; }
        c[i] = lo;
    }
    return m;                                          // @done
}`,
  },
  run: ({ a }) =>
    trace((t) => {
      const v = ints(a, 2, 10, 10 ** 9, 'values')
      const A = t.array('a', [...v], { label: 'a' })
      const s = [...v].sort((x, y) => x - y)
      const U = t.array('u', [...s] as Scalar[], { label: 'sorted copy' })
      t.step('sort', `Sort a copy: ${s.join(', ')}. The order of the values is all we keep.`, { n: v.length })
      const u = s.filter((x, i) => i === 0 || x !== s[i - 1])
      for (let i = s.length - 1; i >= 0; i--) if (i > 0 && s[i] === s[i - 1]) U.remove(i)
      U.opts.label = 'u: distinct values, sorted'
      t.step('unique', `Drop repeats: ${u.length} distinct values. Value u[k] will be written as k.`, { distinct: u.length })
      const C = t.array('c', v.map(() => null as Scalar), { label: 'compressed' })
      for (let i = 0; i < v.length; i++) {
        const k = bound(u, v[i])
        C.set(i, k)
        A.clear()
        U.clear()
        C.clear()
        for (let j = 0; j < i; j++) C.role(j, 'done')
        A.role(i, 'compare')
        U.role(k, 'compare')
        C.role(i, 'write')
        t.step('rank', `a[${i}] = ${v[i].toLocaleString('en-IN')}. Binary search finds it at u[${k}], so it becomes ${k}.`, { i, value: v[i], index: k })
      }
      A.clear()
      U.clear()
      C.clear()
      for (let j = 0; j < v.length; j++) C.role(j, 'done')
      t.step('done', `Compressed: ${C.values().join(' ')}. Equal values got equal numbers, and order is kept: a[i] < a[j] exactly when c[i] < c[j]. O(n log n); values now index an array of size ${u.length}.`, { distinct: u.length })
    }),
}

/* ───────────────────────── Union length on compressed coordinates ───────────────────────── */

export const ivUnion: Algorithm = {
  id: 'iv-union',
  title: 'Length covered by intervals (compressed sweep)',
  blurb: 'Collect every endpoint, sort and compress them. Between two neighbouring endpoints nothing changes, so mark +1/−1 at the compressed start and end of each interval, run a prefix sum, and add the gap length wherever the count is above zero.',
  legend: { write: 'cell being marked', active: 'gap being measured', done: 'covered gap', dim: 'empty gap' },
  inputs: [{ name: 'ivs', label: 'Intervals as start end (huge values are fine)', type: 'array', default: '100 400 250 900 2000 2600 2400 3000 4000 4500', maxLen: 12 }],
  random: () => {
    const a: number[] = []
    for (let i = 0; i < rint(3, 5); i++) {
      const s = rint(0, 90) * 100
      a.push(s, s + rint(1, 15) * 100)
    }
    return { ivs: list(a) }
  },
  code: {
    pseudo: `
x ← all endpoints, sorted, without repeats             // @coords
for each [s, e]: d[idx(s)] += 1; d[idx(e)] −= 1        // @mark
count ← 0; total ← 0
for k from 0 to |x| − 2
  count ← count + d[k]
  if count > 0: total += x[k+1] − x[k]                 // @gap
return total                                           // @done`,
    cpp: `
long long unionLength(const vector<array<long long,2>>& v) {
    vector<long long> x;
    for (auto& [s, e] : v) { x.push_back(s); x.push_back(e); }
    sort(x.begin(), x.end()); x.erase(unique(x.begin(), x.end()), x.end());  // @coords
    auto idx = [&](long long p) { return lower_bound(x.begin(), x.end(), p) - x.begin(); };
    vector<int> d(x.size() + 1, 0);
    for (auto& [s, e] : v) { d[idx(s)]++; d[idx(e)]--; }  // @mark
    long long total = 0; int count = 0;
    for (size_t k = 0; k + 1 < x.size(); k++) {
        count += d[k];
        if (count > 0) total += x[k + 1] - x[k];       // @gap
    }
    return total;                                      // @done
}`,
    java: `
static long unionLength(long[][] v) {
    long[] x = new long[2 * v.length];
    for (int i = 0; i < v.length; i++) { x[2 * i] = v[i][0]; x[2 * i + 1] = v[i][1]; }
    Arrays.sort(x);
    int m = 0;
    for (int i = 0; i < x.length; i++) if (i == 0 || x[i] != x[i - 1]) x[m++] = x[i];  // @coords
    long[] u = Arrays.copyOf(x, m);
    int[] d = new int[m + 1];
    for (long[] iv : v) { d[Arrays.binarySearch(u, iv[0])]++; d[Arrays.binarySearch(u, iv[1])]--; }  // @mark
    long total = 0; int count = 0;
    for (int k = 0; k + 1 < m; k++) {
        count += d[k];
        if (count > 0) total += u[k + 1] - u[k];       // @gap
    }
    return total;                                      // @done
}`,
    python: `
from bisect import bisect_left
def union_length(v):
    x = sorted({p for iv in v for p in iv})           # @coords
    d = [0] * (len(x) + 1)
    for s, e in v:
        d[bisect_left(x, s)] += 1; d[bisect_left(x, e)] -= 1  # @mark
    total = count = 0
    for k in range(len(x) - 1):
        count += d[k]
        if count > 0: total += x[k + 1] - x[k]        # @gap
    return total                                      # @done`,
    js: `
function unionLength(v) {
  const x = [...new Set(v.flat())].sort((a, b) => a - b);  // @coords
  const idx = new Map(x.map((p, k) => [p, k]));
  const d = new Array(x.length + 1).fill(0);
  for (const [s, e] of v) { d[idx.get(s)]++; d[idx.get(e)]--; }  // @mark
  let total = 0, count = 0;
  for (let k = 0; k + 1 < x.length; k++) {
    count += d[k];
    if (count > 0) total += x[k + 1] - x[k];           // @gap
  }
  return total;                                        // @done
}`,
    c: `
/* x holds the m distinct sorted endpoints; idx() is a binary search in x */
long long union_length(long long (*v)[2], int n, long long *x, int m, int *d) {
    /* x was filled, sorted and deduplicated */                     // @coords
    for (int k = 0; k <= m; k++) d[k] = 0;
    for (int i = 0; i < n; i++) { d[idx(x, m, v[i][0])]++; d[idx(x, m, v[i][1])]--; }  // @mark
    long long total = 0; int count = 0;
    for (int k = 0; k + 1 < m; k++) {
        count += d[k];
        if (count > 0) total += x[k + 1] - x[k];       // @gap
    }
    return total;                                      // @done
}`,
  },
  run: ({ ivs }) =>
    trace((t) => {
      const a = ints(ivs, 2, 12, 10 ** 9, 'numbers')
      if (a.length % 2) throw new Error('Give pairs: start end start end …')
      const v: Iv[] = []
      for (let i = 0; i < a.length; i += 2) {
        if (a[i] > a[i + 1]) throw new Error(`Each interval needs start ≤ end (got ${a[i]} ${a[i + 1]}).`)
        v.push([a[i], a[i + 1]])
      }
      const x = [...new Set(a)].sort((p, q) => p - q)
      const X = t.array('x', [...x], { label: 'x: endpoints, sorted, no repeats' })
      const D = t.array('d', x.map(() => 0), { label: 'd: +1 at a start, −1 at an end' })
      t.step('coords', `${v.length} intervals, ${x.length} distinct endpoints. Between x[k] and x[k+1] no interval starts or ends, so each gap is either fully covered or not at all.`, { endpoints: x.length })
      const d = x.map(() => 0)
      v.forEach(([s, e], i) => {
        const ks = bound(x, s)
        const ke = bound(x, e)
        d[ks]++
        d[ke]--
        D.set(ks, d[ks])
        D.set(ke, d[ke])
        D.clear()
        X.clear()
        D.role(ks, 'write')
        X.range([{ from: ks, to: ke, role: 'window', label: show([s, e]) }])
        t.step('mark', `${show([s, e])}: start ${s} is x[${ks}], end ${e} is x[${ke}]. d[${ks}] += 1, d[${ke}] −= 1.`, { interval: i + 1 })
      })
      X.range([])
      D.clear()
      const G = t.array('gap', x.slice(0, -1).map(() => null as Scalar), { label: 'gap k = x[k+1] − x[k] if covered' })
      let count = 0
      let total = 0
      const covered: boolean[] = []
      for (let k = 0; k + 1 < x.length; k++) {
        count += d[k]
        const len = x[k + 1] - x[k]
        covered.push(count > 0)
        if (count > 0) total += len
        G.set(k, count > 0 ? len : 0)
        G.clear()
        covered.forEach((c, j) => j < k && G.role(j, c ? 'done' : 'dim'))
        G.role(k, 'active')
        X.clear()
        X.range([{ from: k, to: k + 1, role: 'window' }])
        t.step('gap', count > 0 ? `Gap ${x[k]} to ${x[k + 1]}: count = ${count} > 0, covered. Add ${len}; total ${total}.` : `Gap ${x[k]} to ${x[k + 1]}: count = 0, nothing covers it. Add nothing.`, { count, total })
      }
      G.clear()
      covered.forEach((c, j) => G.role(j, c ? 'done' : 'dim'))
      X.range([])
      t.step('done', `Total covered length: ${total}. The work depends on n, not on how big the numbers are: O(n log n).`, { total })
    }),
}

/* ───────────────────────── How many intervals contain x? ───────────────────────── */

export const ivStab: Algorithm = {
  id: 'iv-stab',
  title: 'How many intervals contain a point?',
  blurb: 'Sort all starts and, separately, all ends. An interval [s, e] contains x when s ≤ x and e ≥ x. So the answer is (starts ≤ x) − (ends < x): two binary searches per question.',
  legend: { window: 'counted', found: 'boundary found' },
  inputs: [
    { name: 'ivs', label: 'Intervals (closed: both ends included)', type: 'array', default: '1 4 2 8 3 5 6 9 9 12 10 11', maxLen: 16 },
    { name: 'q', label: 'Points to ask about', type: 'array', default: '5 9 0', maxLen: 5 },
  ],
  random: () => {
    const a: number[] = []
    for (let i = 0; i < rint(4, 7); i++) {
      const s = rint(0, 12)
      a.push(s, Math.min(15, s + rint(0, 5)))
    }
    return { ivs: list(a), q: list([rint(0, 15), rint(0, 15), rint(0, 15)]) }
  },
  code: {
    pseudo: `
S ← sorted starts; E ← sorted ends                     // @sort
for each query x
  a ← number of starts ≤ x   (upper bound in S)        // @starts
  b ← number of ends < x     (lower bound in E)        // @ends
  answer a − b                                         // @answer`,
    cpp: `
vector<int> stab(vector<int> S, vector<int> E, const vector<int>& qs) {
    sort(S.begin(), S.end()); sort(E.begin(), E.end());  // @sort
    vector<int> out;
    for (int x : qs) {
        int a = upper_bound(S.begin(), S.end(), x) - S.begin();  // @starts
        int b = lower_bound(E.begin(), E.end(), x) - E.begin();  // @ends
        out.push_back(a - b);                          // @answer
    }
    return out;
}`,
    java: `
// upper(a, x): first index with a[i] > x; lower(a, x): first index with a[i] >= x
static int[] stab(int[] S, int[] E, int[] qs) {
    Arrays.sort(S); Arrays.sort(E);                    // @sort
    int[] out = new int[qs.length];
    for (int i = 0; i < qs.length; i++) {
        int a = upper(S, qs[i]);                       // @starts
        int b = lower(E, qs[i]);                       // @ends
        out[i] = a - b;                                // @answer
    }
    return out;
}`,
    python: `
from bisect import bisect_left, bisect_right
def stab(S, E, qs):
    S.sort(); E.sort()                                # @sort
    out = []
    for x in qs:
        a = bisect_right(S, x)                        # @starts
        b = bisect_left(E, x)                         # @ends
        out.append(a - b)                             # @answer
    return out`,
    js: `
// upper(a, x): first index with a[i] > x; lower(a, x): first index with a[i] >= x
function stab(S, E, qs) {
  S.sort((a, b) => a - b); E.sort((a, b) => a - b);    // @sort
  return qs.map((x) => {
    const a = upper(S, x);                             // @starts
    const b = lower(E, x);                             // @ends
    return a - b;                                      // @answer
  });
}`,
    c: `
/* upper(): first index with a[i] > x; lower(): first index with a[i] >= x */
void stab(int *S, int *E, int n, const int *qs, int q, int *out) {
    qsort(S, n, sizeof S[0], cmp_int); qsort(E, n, sizeof E[0], cmp_int);  // @sort
    for (int i = 0; i < q; i++) {
        int a = upper(S, n, qs[i]);                    // @starts
        int b = lower(E, n, qs[i]);                    // @ends
        out[i] = a - b;                                // @answer
    }
}`,
  },
  run: ({ ivs, q }) =>
    trace((t) => {
      const a = ints(ivs, 2, 16, 100, 'numbers')
      if (a.length % 2) throw new Error('Give pairs: start end start end …')
      const qs = ints(q, 1, 5, 100, 'points')
      const v: Iv[] = []
      for (let i = 0; i < a.length; i += 2) {
        if (a[i] > a[i + 1]) throw new Error(`Each interval needs start ≤ end (got ${a[i]} ${a[i + 1]}).`)
        v.push([a[i], a[i + 1]])
      }
      const S = v.map((x) => x[0]).sort((p, r) => p - r)
      const E = v.map((x) => x[1]).sort((p, r) => p - r)
      const SA = t.array('S', [...S], { label: 'S: starts, sorted' })
      const EA = t.array('E', [...E], { label: 'E: ends, sorted' })
      t.step('sort', `${v.length} intervals: ${v.map(show).join(', ')}. Sort the starts and the ends separately; which start belongs to which end no longer matters.`, { n: v.length })
      for (const x of qs) {
        const sa = bound(S, x, true)
        SA.clear()
        EA.clear()
        EA.range([])
        SA.range(sa > 0 ? [{ from: 0, to: sa - 1, role: 'window', label: `≤ ${x}` }] : [])
        if (sa < S.length) SA.role(sa, 'found')
        t.step('starts', `x = ${x}. Intervals that have started by ${x}: starts ≤ ${x}. Binary search gives ${sa}.`, { x, started: sa })
        const eb = bound(E, x)
        EA.range(eb > 0 ? [{ from: 0, to: eb - 1, role: 'window', label: `< ${x}` }] : [])
        if (eb < E.length) EA.role(eb, 'found')
        SA.clear()
        t.step('ends', `Of those, the ones already over end before ${x}: ends < ${x}. Binary search gives ${eb}. (Any interval with e < ${x} also has s ≤ ${x}.)`, { x, started: sa, ended: eb })
        EA.clear()
        t.step('answer', `${sa} − ${eb} = ${sa - eb} interval${sa - eb === 1 ? '' : 's'} contain ${x}${sa - eb ? `: ${v.filter(([s, e]) => s <= x && x <= e).map(show).join(', ')}` : ''}. O(log n) per question.`, { x, answer: sa - eb })
      }
    }),
}
