import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { nums } from './algorithms1'

/*
 * Merge, quick and counting sort, part 3: counting sort (stable, with prefix
 * sums), LSD radix sort, the decision tree behind the n log n lower bound,
 * and sorting as a tool (coordinate compression, pairing after a sort).
 */

/* ───────────────────────── Counting sort ───────────────────────── */

export const saCounting: Algorithm = {
  id: 'sa-counting',
  title: 'Counting sort: count, add up, place',
  blurb: 'For small whole numbers, no comparisons are needed. Count each value, turn the counts into end positions with a running sum, then place each value, walking from the right so equal values keep their order.',
  legend: { active: 'value being counted or placed', compare: 'its counter' },
  inputs: [{ name: 'arr', label: 'Values (0 to 9)', type: 'array', default: '4 1 3 4 0 3 1 4', maxLen: 9 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 0, 5)) }),
  code: {
    pseudo: `
function countingSort(a, k)              // values 0..k
  for x in a: cnt[x] ← cnt[x] + 1                    // @count
  for v ← 1 to k: cnt[v] ← cnt[v] + cnt[v − 1]       // @prefix
  for i ← n − 1 down to 0                // right to left: stable
    cnt[a[i]] ← cnt[a[i]] − 1; out[cnt[a[i]]] ← a[i] // @place
  return out                                         // @done`,
    cpp: `
vector<int> countingSort(const vector<int>& a, int k) {
    vector<int> cnt(k + 1, 0), out(a.size());
    for (int x : a) cnt[x]++;                          // @count
    for (int v = 1; v <= k; v++) cnt[v] += cnt[v - 1]; // @prefix
    for (int i = (int)a.size() - 1; i >= 0; i--)
        out[--cnt[a[i]]] = a[i];                       // @place
    return out;                                        // @done
}`,
    java: `
static int[] countingSort(int[] a, int k) {
    int[] cnt = new int[k + 1], out = new int[a.length];
    for (int x : a) cnt[x]++;                          // @count
    for (int v = 1; v <= k; v++) cnt[v] += cnt[v - 1]; // @prefix
    for (int i = a.length - 1; i >= 0; i--)
        out[--cnt[a[i]]] = a[i];                       // @place
    return out;                                        // @done
}`,
    python: `
def counting_sort(a, k):
    cnt, out = [0] * (k + 1), [0] * len(a)
    for x in a: cnt[x] += 1                           # @count
    for v in range(1, k + 1): cnt[v] += cnt[v - 1]    # @prefix
    for x in reversed(a):
        cnt[x] -= 1; out[cnt[x]] = x                  # @place
    return out                                        # @done`,
    js: `
function countingSort(a, k) {
  const cnt = new Array(k + 1).fill(0), out = new Array(a.length);
  for (const x of a) cnt[x]++;                         // @count
  for (let v = 1; v <= k; v++) cnt[v] += cnt[v - 1];   // @prefix
  for (let i = a.length - 1; i >= 0; i--)
    out[--cnt[a[i]]] = a[i];                           // @place
  return out;                                          // @done
}`,
    c: `
void counting_sort(const int *a, int n, int k, int *out) {
    int cnt[k + 1];
    for (int v = 0; v <= k; v++) cnt[v] = 0;
    for (int i = 0; i < n; i++) cnt[a[i]]++;           // @count
    for (int v = 1; v <= k; v++) cnt[v] += cnt[v - 1]; // @prefix
    for (int i = n - 1; i >= 0; i--)
        out[--cnt[a[i]]] = a[i];                       // @place
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 9, 0, 9)
      const n = a.length
      const k = Math.max(...a)
      const A = t.array('a', a, { label: 'a' })
      const C = t.array('cnt', new Array(k + 1).fill(0), { label: 'cnt (index = value)', dense: true })
      const O = t.array('out', new Array(n).fill(null), { label: 'out' })
      const cnt = new Array(k + 1).fill(0)
      for (let i = 0; i < n; i++) {
        cnt[a[i]]++
        C.set(a[i], cnt[a[i]])
        A.clear().role(i, 'active')
        C.clear().role(a[i], 'compare')
        t.step('count', `a[${i}] = ${a[i]}: cnt[${a[i]}] becomes ${cnt[a[i]]}.`, { i, value: a[i] })
      }
      A.clear()
      for (let v = 1; v <= k; v++) {
        cnt[v] += cnt[v - 1]
        C.set(v, cnt[v])
        C.clear().role(v, 'compare')
        t.step('prefix', `cnt[${v}] += cnt[${v - 1}] → ${cnt[v]}: values ≤ ${v} fill out[0..${cnt[v] - 1}].`, { v, end: cnt[v] })
      }
      for (let i = n - 1; i >= 0; i--) {
        cnt[a[i]]--
        C.set(a[i], cnt[a[i]])
        O.cells[cnt[a[i]]] = A.cells[i]
        A.cells[i] = { id: `sa-cnt-hole-${i}`, v: null }
        A.clear()
        C.clear().role(a[i], 'compare')
        O.clear().role(cnt[a[i]], 'active')
        t.step('place', `Take a[${i}] = ${a[i]} from the right: cnt[${a[i]}] drops to ${cnt[a[i]]}, so it goes to out[${cnt[a[i]]}], the last free slot for ${a[i]}.`, { i, value: a[i], to: cnt[a[i]] })
      }
      C.clear()
      O.clear()
      for (let x = 0; x < n; x++) O.role(x, 'done')
      t.step('done', `Sorted in O(n + k) = ${n} + ${k + 1} steps, with no comparisons. Walking from the right kept equal values in their original order: counting sort is stable.`, { n, k })
    }),
}

/* ───────────────────────── LSD radix sort ───────────────────────── */

export const saRadix: Algorithm = {
  id: 'sa-radix',
  title: 'Radix sort: a stable sort on each digit, last digit first',
  blurb: 'Sort by the ones digit, then by the tens, then by the hundreds, each time with a stable counting sort. Stability keeps the earlier digits’ order inside equal later digits.',
  legend: { window: 'the digit sorted on in this pass' },
  inputs: [{ name: 'arr', label: 'Values (0 to 999)', type: 'array', default: '170 45 75 90 802 24 2 66', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(5, 8), 1, 999)) }),
  code: {
    pseudo: `
function radixSort(a)
  for exp ← 1, 10, 100, … while exp ≤ max(a)
    d[i] ← (a[i] / exp) mod 10                       // @digit
    stable counting sort of a by d                   // @pass
  return a                                           // @done`,
    cpp: `
void radixSort(vector<int>& a) {
    int mx = *max_element(a.begin(), a.end());
    vector<int> out(a.size());
    for (long long exp = 1; exp <= mx; exp *= 10) {
        int cnt[10] = {0};
        for (int x : a) cnt[x / exp % 10]++;           // @digit
        for (int d = 1; d < 10; d++) cnt[d] += cnt[d - 1];
        for (int i = (int)a.size() - 1; i >= 0; i--) out[--cnt[a[i] / exp % 10]] = a[i];
        a = out;                                       // @pass
    }
}                                                      // @done`,
    java: `
static void radixSort(int[] a) {
    int mx = Arrays.stream(a).max().getAsInt();
    int[] out = new int[a.length];
    for (long exp = 1; exp <= mx; exp *= 10) {
        int[] cnt = new int[10];
        for (int x : a) cnt[(int) (x / exp % 10)]++;   // @digit
        for (int d = 1; d < 10; d++) cnt[d] += cnt[d - 1];
        for (int i = a.length - 1; i >= 0; i--) out[--cnt[(int) (a[i] / exp % 10)]] = a[i];
        System.arraycopy(out, 0, a, 0, a.length);      // @pass
    }
}                                                      // @done`,
    python: `
def radix_sort(a):
    exp = 1
    while exp <= max(a):
        buckets = [[] for _ in range(10)]
        for x in a: buckets[x // exp % 10].append(x)  # @digit
        a = [x for b in buckets for x in b]           # @pass
        exp *= 10
    return a                                          # @done`,
    js: `
function radixSort(a) {
  const mx = Math.max(...a);
  for (let exp = 1; exp <= mx; exp *= 10) {
    const buckets = Array.from({ length: 10 }, () => []);
    for (const x of a) buckets[Math.floor(x / exp) % 10].push(x); // @digit
    a = buckets.flat();                                // @pass
  }
  return a;                                            // @done
}`,
    c: `
void radix_sort(int *a, int n, int *out) {
    int mx = a[0];
    for (int i = 1; i < n; i++) if (a[i] > mx) mx = a[i];
    for (long long exp = 1; exp <= mx; exp *= 10) {
        int cnt[10] = {0};
        for (int i = 0; i < n; i++) cnt[a[i] / exp % 10]++; // @digit
        for (int d = 1; d < 10; d++) cnt[d] += cnt[d - 1];
        for (int i = n - 1; i >= 0; i--) out[--cnt[a[i] / exp % 10]] = a[i];
        for (int i = 0; i < n; i++) a[i] = out[i];     // @pass
    }
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 8, 0, 999)
      const A = t.array('a', a, { label: 'a' })
      const D = t.array('d', a.map(() => null), { label: 'digit', dense: true })
      const mx = Math.max(...a)
      const names = ['ones', 'tens', 'hundreds']
      let pass = 0
      for (let exp = 1; exp <= mx; exp *= 10) {
        const name = names[pass] ?? `10^${pass}`
        const digits = A.values().map((x) => Math.floor((x as number) / exp) % 10)
        digits.forEach((d, i) => D.set(i, d))
        A.clear()
        D.clear()
        t.step('digit', `Pass ${pass + 1}: read the ${name} digit of every value: ${digits.join(' ')}.`, { pass: pass + 1, exp })
        // Stable reorder by digit, moving cells (and their digits) together.
        const order = A.cells.map((c, i) => ({ c, d: digits[i], i })).sort((x, y) => x.d - y.d || x.i - y.i)
        const dCells = D.cells.slice()
        order.forEach((o, k) => {
          A.cells[k] = o.c
          D.cells[k] = dCells[o.i]
        })
        t.step('pass', `Stable sort by the ${name} digit: ${A.values().join(' ')}. Values with the same ${name} digit keep the order from the previous pass.`, { pass: pass + 1, exp })
        pass++
      }
      for (let i = 0; i < a.length; i++) A.role(i, 'done')
      t.step('done', `${pass} pass${pass === 1 ? '' : 'es'}, one per digit of the largest value: O(d · (n + 10)). For fixed-width numbers that is linear in n.`, { passes: pass })
    }),
}

/* ───────────────────────── The decision tree ───────────────────────── */

export const saDecisionTree: Algorithm = {
  id: 'sa-decision-tree',
  title: 'Every comparison sort is a decision tree',
  blurb: 'Each comparison has two answers, so a sort that compares is a binary tree of questions. It needs one leaf per possible order: 3! = 6 leaves for three values, n! in general, so some path has at least log₂(n!) comparisons.',
  legend: { active: 'the question being asked', found: 'the order it decides' },
  inputs: [{ name: 'arr', label: 'Three different values a b c', type: 'array', default: '8 3 5', maxLen: 3 }],
  random: () => {
    const s = new Set<number>()
    while (s.size < 3) s.add(rint(1, 9))
    return { arr: list([...s]) }
  },
  code: {
    pseudo: `
// insertion sort on three values, written as questions
start at the root
while not at a leaf
  ask the node's question: x < y ?                   // @ask
  follow the yes or no branch
the leaf names the sorted order                      // @leaf
// 6 leaves need depth ≥ log₂ 6 ≈ 2.58, so 3         // @done`,
    cpp: `
// insertion sort on (a, b, c) as nested questions
if (a < b) {                                           // @ask
    if (b < c) order = "a b c";                        // @leaf
    else if (a < c) order = "a c b";
    else order = "c a b";
} else if (a < c) order = "b a c";
else if (b < c) order = "b c a";
else order = "c b a";                                  // @done`,
    java: `
// insertion sort on (a, b, c) as nested questions
if (a < b) {                                           // @ask
    if (b < c) order = "a b c";                        // @leaf
    else if (a < c) order = "a c b";
    else order = "c a b";
} else if (a < c) order = "b a c";
else if (b < c) order = "b c a";
else order = "c b a";                                  // @done`,
    python: `
# insertion sort on (a, b, c) as nested questions
if a < b:                                             # @ask
    order = 'a b c' if b < c else ('a c b' if a < c else 'c a b')  # @leaf
elif a < c:
    order = 'b a c'
else:
    order = 'b c a' if b < c else 'c b a'             # @done`,
    js: `
// insertion sort on (a, b, c) as nested questions
let order;
if (a < b) order = b < c ? 'a b c' : a < c ? 'a c b' : 'c a b'; // @ask
else if (a < c) order = 'b a c';                       // @leaf
else order = b < c ? 'b c a' : 'c b a';                // @done`,
    c: `
/* insertion sort on (a, b, c) as nested questions */
const char *order;
if (a < b) order = b < c ? "a b c" : a < c ? "a c b" : "c a b"; // @ask
else if (a < c) order = "b a c";                       // @leaf
else order = b < c ? "b c a" : "c b a";                // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const v = nums(arr, 3, 3, 0, 99)
      if (new Set(v).size !== 3) throw new Error('Give three different values.')
      const [a, b, c] = v
      const T = t.tree('dt', { label: 'decision tree', binary: true })
      type Q = { q: string; test: () => boolean; yes: Q | string; no: Q | string }
      const tree: Q = {
        q: 'a < b ?',
        test: () => a < b,
        yes: { q: 'b < c ?', test: () => b < c, yes: 'a b c', no: { q: 'a < c ?', test: () => a < c, yes: 'a c b', no: 'c a b' } },
        no: { q: 'a < c ?', test: () => a < c, yes: 'b a c', no: { q: 'b < c ?', test: () => b < c, yes: 'b c a', no: 'c b a' } },
      }
      const ids = new Map<Q | string, string>()
      const build = (n: Q | string): string => {
        const id = T.node(typeof n === 'string' ? n : n.q)
        ids.set(n, id)
        if (typeof n !== 'string') {
          T.setChild(id, 0, build(n.yes), 'yes')
          T.setChild(id, 1, build(n.no), 'no')
        }
        return id
      }
      T.setRoot(build(tree))
      let cur: Q | string = tree
      let depth = 0
      const path: string[] = []
      while (typeof cur !== 'string') {
        const node: Q = cur
        const ans = node.test()
        T.clear().role(ids.get(node)!, 'active')
        for (const p of path) T.role(p, 'done')
        const sub = node.q.replace('a', `a=${a}`).replace('b', `b=${b}`).replace('c', `c=${c}`)
        t.step('ask', `Ask ${node.q.replace(' ?', '')}: ${sub.replace(' ?', '')} is ${ans ? 'true, go left (yes)' : 'false, go right (no)'}.`, { a, b, c, depth })
        path.push(ids.get(node)!)
        const next: Q | string = ans ? node.yes : node.no
        T.edgeRole(ids.get(node)!, ids.get(next)!, 'active')
        cur = next
        depth++
      }
      T.clear().role(ids.get(cur)!, 'found')
      for (const p of path) T.role(p, 'done')
      const order = cur.split(' ').map((x) => ({ a, b, c })[x as 'a' | 'b' | 'c'])
      t.step('leaf', `Leaf "${cur}": the sorted order is ${order.join(' ')}, found with ${depth} comparison${depth === 1 ? '' : 's'}.`, { comparisons: depth })
      t.step('done', 'The tree has 6 leaves, one per order of three values. A binary tree of height h has at most 2^h leaves, so h ≥ log₂ 6, that is 3. For n values, h ≥ log₂(n!) ≈ n log₂ n − 1.44 n: no comparison sort beats O(n log n) in the worst case.', { leaves: 6 })
    }),
}

/* ───────────────────────── Sorting as a tool: coordinate compression ───────────────────────── */

export const saCompress: Algorithm = {
  id: 'sa-compress',
  title: 'Coordinate compression: replace values by their rank',
  blurb: 'Huge or negative values can be replaced by their position among the distinct values, 0 to m − 1, without changing any comparison. Sort, remove repeats, then binary-search each value.',
  legend: { active: 'value being replaced', compare: 'its rank' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '1000 -5 70 1000 3 70', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(5, 8), -50, 999)) }),
  code: {
    pseudo: `
function compress(a)
  keys ← sorted distinct values of a                 // @keys
  for each i: a[i] ← index of a[i] in keys (binary search)  // @rank
  return a                                           // @done`,
    cpp: `
vector<int> compress(vector<long long> a) {
    vector<long long> keys = a;
    sort(keys.begin(), keys.end());
    keys.erase(unique(keys.begin(), keys.end()), keys.end()); // @keys
    vector<int> r(a.size());
    for (size_t i = 0; i < a.size(); i++)
        r[i] = lower_bound(keys.begin(), keys.end(), a[i]) - keys.begin(); // @rank
    return r;                                          // @done
}`,
    java: `
static int[] compress(long[] a) {
    long[] keys = Arrays.stream(a).sorted().distinct().toArray(); // @keys
    int[] r = new int[a.length];
    for (int i = 0; i < a.length; i++)
        r[i] = Arrays.binarySearch(keys, a[i]);        // @rank
    return r;                                          // @done
}`,
    python: `
def compress(a):
    keys = sorted(set(a))                             # @keys
    rank = {v: i for i, v in enumerate(keys)}
    return [rank[x] for x in a]                       # @rank
# comparisons between values are unchanged          # @done`,
    js: `
function compress(a) {
  const keys = [...new Set(a)].sort((x, y) => x - y); // @keys
  const rank = new Map(keys.map((v, i) => [v, i]));
  return a.map((x) => rank.get(x));                    // @rank
}                                                      // @done`,
    c: `
void compress(const long long *a, int n, long long *keys, int *r) {
    int m = sorted_distinct(a, n, keys);               // @keys
    for (int i = 0; i < n; i++)
        r[i] = lower_bound_ll(keys, m, a[i]);          // @rank
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 8, -999, 9999)
      const keys = [...new Set(a)].sort((x, y) => x - y)
      const A = t.array('a', a, { label: 'a' })
      const K = t.array('keys', keys, { label: 'keys (sorted, distinct)' })
      const R = t.array('r', a.map(() => null), { label: 'rank', dense: true })
      t.step('keys', `Sort and drop repeats: ${keys.length} distinct value${keys.length === 1 ? '' : 's'}. A value's rank is its index here.`, { distinct: keys.length })
      for (let i = 0; i < a.length; i++) {
        const r = keys.indexOf(a[i])
        R.set(i, r)
        A.clear().role(i, 'active')
        K.clear().role(r, 'compare')
        R.clear()
        t.step('rank', `${a[i]} is keys[${r}], so it becomes ${r}.`, { i, value: a[i], rank: r })
      }
      A.clear()
      K.clear()
      t.step('done', `Ranks ${R.values().join(' ')} use only 0 to ${keys.length - 1}, yet every comparison between values gives the same answer. Now they can index an array: counting, Fenwick trees, grids.`, { distinct: keys.length })
    }),
}

/* ───────────────────────── Sorting as a tool: pairing ───────────────────────── */

export const saPairing: Algorithm = {
  id: 'sa-pairing',
  title: 'Sort, then pair the smallest with the largest',
  blurb: 'To split 2n values into pairs with the smallest possible largest pair sum, sort them and pair from both ends. Sorting turns a search over all pairings into one pass with two pointers.',
  legend: { compare: 'the pair being formed', done: 'paired' },
  inputs: [{ name: 'arr', label: 'An even number of values', type: 'array', default: '3 5 2 3 7 1', maxLen: 10 }],
  random: () => ({ arr: list(rarr(2 * rint(2, 5), 1, 20)) }),
  code: {
    pseudo: `
function minMaxPairSum(a)
  sort(a)                                            // @sort
  for i ← 0 to n/2 − 1
    pair a[i] with a[n − 1 − i]; best ← max(best, sum)  // @pair
  return best                                        // @done`,
    cpp: `
int minMaxPairSum(vector<int> a) {
    sort(a.begin(), a.end());                          // @sort
    int n = a.size(), best = 0;
    for (int i = 0; i < n / 2; i++)
        best = max(best, a[i] + a[n - 1 - i]);         // @pair
    return best;                                       // @done
}`,
    java: `
static int minMaxPairSum(int[] a) {
    Arrays.sort(a);                                    // @sort
    int n = a.length, best = 0;
    for (int i = 0; i < n / 2; i++)
        best = Math.max(best, a[i] + a[n - 1 - i]);    // @pair
    return best;                                       // @done
}`,
    python: `
def min_max_pair_sum(a):
    a = sorted(a)                                     # @sort
    n = len(a)
    best = max(a[i] + a[n - 1 - i] for i in range(n // 2))  # @pair
    return best                                       # @done`,
    js: `
function minMaxPairSum(a) {
  a = [...a].sort((x, y) => x - y);                    // @sort
  let best = 0;
  for (let i = 0; i < a.length / 2; i++)
    best = Math.max(best, a[i] + a[a.length - 1 - i]); // @pair
  return best;                                         // @done
}`,
    c: `
int min_max_pair_sum(int *a, int n) {
    qsort(a, n, sizeof(int), cmp_int);                 // @sort
    int best = 0;
    for (int i = 0; i < n / 2; i++)
        if (a[i] + a[n - 1 - i] > best) best = a[i] + a[n - 1 - i]; // @pair
    return best;                                       // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a0 = nums(arr, 2, 10, 0, 99)
      if (a0.length % 2) throw new Error('Give an even number of values.')
      const n = a0.length
      const A = t.array('a', a0, { label: 'a', bars: true })
      const order = A.cells.map((c, i) => ({ c, v: a0[i], i })).sort((x, y) => x.v - y.v || x.i - y.i)
      order.forEach((o, k) => (A.cells[k] = o.c))
      const a = order.map((o) => o.v)
      t.step('sort', `Sorted: ${a.join(' ')}. The largest value needs the smallest partner, the second largest the second smallest, and so on.`, { n })
      let best = 0
      for (let i = 0; i < n / 2; i++) {
        const s = a[i] + a[n - 1 - i]
        best = Math.max(best, s)
        A.clear().ptr('l', i).ptr('r', n - 1 - i).role(i, 'compare').role(n - 1 - i, 'compare')
        for (let d = 0; d < i; d++) A.role(d, 'done').role(n - 1 - d, 'done')
        t.step('pair', `Pair ${a[i]} with ${a[n - 1 - i]}: sum ${s}. Largest pair sum so far: ${best}.`, { pair: i + 1, sum: s, best })
      }
      A.clear().ptr('l', null).ptr('r', null)
      for (let d = 0; d < n; d++) A.role(d, 'done')
      t.step('done', `The largest pair sum is ${best}, the smallest possible. Swapping partners in any two pairs could only raise one of the two sums above the other's old maximum.`, { best })
    }),
}
