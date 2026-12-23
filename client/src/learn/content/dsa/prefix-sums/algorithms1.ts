import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Prefix sums, part 1: running totals, range sums in O(1), the balance
 * point, and the same idea for XOR, counts and products.
 */

const nums = (v: unknown, lo = 1, hi = 10) => {
  const a = v as number[]
  if (!Array.isArray(a) || a.length < lo || a.length > hi) throw new Error(`Give ${lo} to ${hi} numbers.`)
  if (a.some((x) => !Number.isInteger(x) || Math.abs(x) > 999)) throw new Error('Use whole numbers between −999 and 999.')
  return a
}

/** "l r; l r" → pairs, each checked against n. */
export const pairs = (s: unknown, n: number, max = 4) => {
  const qs = String(s ?? '')
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => p.split(/[\s,]+/).map(Number))
  if (!qs.length || qs.length > max) throw new Error(`Give 1 to ${max} queries like "2 5; 0 3".`)
  for (const q of qs) {
    if (q.length !== 2 || q.some((x) => !Number.isInteger(x))) throw new Error('Each query is two indices: l r.')
    if (!(0 <= q[0] && q[0] <= q[1] && q[1] < n)) throw new Error(`Each query needs 0 ≤ l ≤ r < ${n}.`)
  }
  return qs as [number, number][]
}

const randQueries = (n: number, k: number) =>
  Array.from({ length: k }, () => {
    const l = rint(0, n - 1)
    return `${l} ${rint(l, n - 1)}`
  }).join('; ')

/* ───────────────────────── Running totals ───────────────────────── */

export const preRunning: Algorithm = {
  id: 'pre-running',
  title: 'Running totals: each prefix sum reuses the one before it',
  blurb: 'P[i + 1] = P[i] + a[i]. One addition per cell builds every prefix sum in a single pass.',
  legend: { compare: 'the two numbers added', write: 'new prefix sum' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '3 1 4 1 5 9 2 6', maxLen: 10 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 9)) }),
  code: {
    pseudo: `
function prefix(a)
  P ← array of n + 1 zeros               // @init
  for i ← 0 to n − 1
    P[i + 1] ← P[i] + a[i]               // @add
  return P                               // @done`,
    cpp: `
vector<long long> prefix(const vector<int>& a) {
    vector<long long> P(a.size() + 1, 0);              // @init
    for (size_t i = 0; i < a.size(); i++)
        P[i + 1] = P[i] + a[i];                        // @add
    return P;                                          // @done
}`,
    java: `
static long[] prefix(int[] a) {
    long[] P = new long[a.length + 1];                 // @init
    for (int i = 0; i < a.length; i++)
        P[i + 1] = P[i] + a[i];                        // @add
    return P;                                          // @done
}`,
    python: `
def prefix(a):
    P = [0] * (len(a) + 1)          # @init
    for i, x in enumerate(a):
        P[i + 1] = P[i] + x         # @add
    return P                        # @done`,
    js: `
function prefix(a) {
  const P = new Array(a.length + 1).fill(0);           // @init
  for (let i = 0; i < a.length; i++)
    P[i + 1] = P[i] + a[i];                            // @add
  return P;                                            // @done
}`,
    c: `
void prefix(const int *a, int n, long long *P) {
    P[0] = 0;                                          // @init
    for (int i = 0; i < n; i++)
        P[i + 1] = P[i] + a[i];                        // @add
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 10)
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      const P = t.array('P', Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 0 : '')), { label: 'P (prefix sums)' })
      P.role(0, 'write')
      t.step('init', 'P has one more cell than a. P[0] = 0: the sum of no elements.', { n })
      let s = 0
      for (let i = 0; i < n; i++) {
        s += a[i]
        A.clear().role(i, 'compare').ptr('i', i)
        P.clear().role(i, 'compare').role(i + 1, 'write').set(i + 1, s)
        P.range([{ from: 0, to: i + 1, role: 'window', label: `sum of a[0..${i}]` }])
        A.range([{ from: 0, to: i, role: 'window' }])
        t.step('add', `P[${i + 1}] = P[${i}] + a[${i}] = ${s - a[i]} + ${a[i]} = ${s}. It is the sum of the first ${i + 1} value${i ? 's' : ''}, found with one addition.`, { i, 'P[i]': s - a[i], 'a[i]': a[i], 'P[i+1]': s })
      }
      A.clear().ptr('i', null).range([])
      P.clear().range([])
      for (let i = 0; i <= n; i++) P.role(i, 'done')
      t.step('done', `Done: ${n} additions built all ${n + 1} prefix sums. P[${n}] = ${s} is the total.`, { total: s })
    }),
}

/* ───────────────────────── Range sum queries ───────────────────────── */

export const preRange: Algorithm = {
  id: 'pre-range',
  title: 'Range sum in O(1): P[r + 1] − P[l]',
  blurb: 'Build P once. Then the sum of a[l..r] is the total up to r minus the total before l: two lookups, however long the range.',
  legend: { compare: 'the two prefix sums used', found: 'the answer' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '2 7 1 8 2 8 1 8', maxLen: 10 },
    { name: 'q', label: 'Queries "l r; l r"', type: 'string', default: '2 5; 0 3; 4 7; 3 3' },
  ],
  random: () => {
    const n = rint(6, 9)
    return { arr: list(rarr(n, 1, 9)), q: randQueries(n, 3) }
  },
  code: {
    pseudo: `
P ← prefix sums of a                       // @build
for each query (l, r)
  look up P[r + 1] and P[l]                // @pick
  answer ← P[r + 1] − P[l]                 // @answer`,
    cpp: `
vector<long long> P(n + 1, 0);
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];   // @build
for (auto [l, r] : queries) {
    long long hi = P[r + 1], lo = P[l];                // @pick
    cout << hi - lo << '\\n';                           // @answer
}`,
    java: `
long[] P = new long[n + 1];
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];   // @build
for (int[] q : queries) {
    long hi = P[q[1] + 1], lo = P[q[0]];               // @pick
    System.out.println(hi - lo);                       // @answer
}`,
    python: `
P = [0]
for x in a: P.append(P[-1] + x)        # @build
for l, r in queries:
    hi, lo = P[r + 1], P[l]            # @pick
    print(hi - lo)                     # @answer`,
    js: `
const P = [0];
for (const x of a) P.push(P[P.length - 1] + x);       // @build
for (const [l, r] of queries) {
  const hi = P[r + 1], lo = P[l];                      // @pick
  console.log(hi - lo);                                // @answer
}`,
    c: `
P[0] = 0;
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];   // @build
for (int k = 0; k < q; k++) {
    long long hi = P[R[k] + 1], lo = P[L[k]];          // @pick
    printf("%lld\\n", hi - lo);                         // @answer
}`,
  },
  run: ({ arr, q }) =>
    trace((t) => {
      const a = nums(arr, 1, 10)
      const n = a.length
      const qs = pairs(q, n)
      const Ps = [0]
      for (const x of a) Ps.push(Ps[Ps.length - 1] + x)
      const A = t.array('a', a, { label: 'a' })
      const P = t.array('P', Ps, { label: 'P (prefix sums)' })
      const naive = t.meter('naive', 'cells a loop would add')
      const fast = t.meter('fast', 'prefix lookups')
      naive.role = 'done'
      fast.role = 'done'
      t.step('build', `Built once: P = ${Ps.join(' ')}. Every query now costs two lookups.`)
      for (const [l, r] of qs) {
        A.clear().range([{ from: l, to: r, role: 'window', label: `a[${l}..${r}]` }])
        P.clear().role(r + 1, 'compare').role(l, 'compare')
        P.range([
          { from: 0, to: r + 1, role: 'window', label: `P[${r + 1}]` },
          { from: 0, to: l, role: 'dim', label: `P[${l}]` },
        ])
        t.step('pick', `Sum of a[${l}..${r}]? P[${r + 1}] = ${Ps[r + 1]} is the total of a[0..${r}]; P[${l}] = ${Ps[l]} is the total before index ${l}, which we must not count.`, { l, r, 'P[r+1]': Ps[r + 1], 'P[l]': Ps[l] })
        naive.add(r - l + 1)
        fast.add(2)
        for (let i = l; i <= r; i++) A.role(i, 'found')
        t.step('answer', `${Ps[r + 1]} − ${Ps[l]} = ${Ps[r + 1] - Ps[l]}. A loop would have added ${r - l + 1} cells; the prefix array needed 2 lookups.`, { l, r, sum: Ps[r + 1] - Ps[l] })
      }
      A.clear().range([])
      P.clear().range([])
      t.step('answer', `All ${qs.length} queries answered with ${2 * qs.length} lookups in total.`)
    }),
}

/* ───────────────────────── Balance point (pivot index) ───────────────────────── */

export const preBalance: Algorithm = {
  id: 'pre-balance',
  title: 'Balance point: left sum equals right sum',
  blurb: 'Know the total once. Walking left to right, keep the left sum; the right sum is total − left − a[i], so each index is checked in O(1).',
  legend: { active: 'candidate index', found: 'balance point' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '1 7 3 6 5 6', maxLen: 10 }],
  random: () => {
    if (Math.random() < 0.6) {
      const left = rarr(rint(2, 4), 1, 9)
      const s = left.reduce((x, y) => x + y, 0)
      const right = rarr(rint(1, 3), 1, 9)
      const rs = right.reduce((x, y) => x + y, 0)
      if (rs < s) right.push(s - rs)
      else left.unshift(rs - s)
      return { arr: list([...left, rint(1, 9), ...right].filter((x) => x > 0)) }
    }
    return { arr: list(rarr(rint(5, 8), 1, 9)) }
  },
  code: {
    pseudo: `
total ← sum of a                          // @total
left ← 0
for i ← 0 to n − 1
  right ← total − left − a[i]             // @check
  if left = right: return i               // @found
  left ← left + a[i]                      // @move
return −1                                 // @none`,
    cpp: `
int balance(const vector<int>& a) {
    long long total = accumulate(a.begin(), a.end(), 0LL);   // @total
    long long left = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        long long right = total - left - a[i];              // @check
        if (left == right) return i;                        // @found
        left += a[i];                                       // @move
    }
    return -1;                                              // @none
}`,
    java: `
static int balance(int[] a) {
    long total = 0;
    for (int x : a) total += x;                             // @total
    long left = 0;
    for (int i = 0; i < a.length; i++) {
        long right = total - left - a[i];                   // @check
        if (left == right) return i;                        // @found
        left += a[i];                                       // @move
    }
    return -1;                                              // @none
}`,
    python: `
def balance(a):
    total = sum(a)                     # @total
    left = 0
    for i, x in enumerate(a):
        right = total - left - x       # @check
        if left == right: return i     # @found
        left += x                      # @move
    return -1                          # @none`,
    js: `
function balance(a) {
  const total = a.reduce((s, x) => s + x, 0);              // @total
  let left = 0;
  for (let i = 0; i < a.length; i++) {
    const right = total - left - a[i];                     // @check
    if (left === right) return i;                          // @found
    left += a[i];                                          // @move
  }
  return -1;                                               // @none
}`,
    c: `
int balance(const int *a, int n) {
    long long total = 0;
    for (int i = 0; i < n; i++) total += a[i];              // @total
    long long left = 0;
    for (int i = 0; i < n; i++) {
        long long right = total - left - a[i];              // @check
        if (left == right) return i;                        // @found
        left += a[i];                                       // @move
    }
    return -1;                                              // @none
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 10)
      const n = a.length
      const total = a.reduce((x, y) => x + y, 0)
      const A = t.array('a', a, { label: 'a' })
      t.step('total', `One pass for the total: ${total}.`, { total })
      let left = 0
      for (let i = 0; i < n; i++) {
        const right = total - left - a[i]
        A.clear().role(i, 'active').ptr('i', i)
        const rs = [] as { from: number; to: number; role: 'window' | 'dim'; label: string }[]
        if (i > 0) rs.push({ from: 0, to: i - 1, role: 'window', label: `left ${left}` })
        if (i < n - 1) rs.push({ from: i + 1, to: n - 1, role: 'dim', label: `right ${right}` })
        A.range(rs)
        t.step('check', `At index ${i}: left = ${left}, right = ${total} − ${left} − ${a[i]} = ${right}. ${left === right ? 'Equal!' : 'Not equal.'}`, { i, left, right })
        if (left === right) {
          A.clear().role(i, 'found')
          t.step('found', `Index ${i} is the balance point: ${left} on each side.`, { answer: i })
          return
        }
        left += a[i]
        t.step('move', `Move a[${i}] = ${a[i]} into the left side: left = ${left}. No re-adding, just one addition.`, { i, left })
      }
      A.clear().ptr('i', null).range([])
      t.step('none', 'No index balances the two sides: the answer is −1.', { answer: -1 })
    }),
}

/* ───────────────────────── Prefix XOR ───────────────────────── */

export const preXor: Algorithm = {
  id: 'pre-xor',
  title: 'Prefix XOR: the same trick, because XOR undoes itself',
  blurb: 'X[i + 1] = X[i] ⊕ a[i]. The XOR of a[l..r] is X[r + 1] ⊕ X[l], since the shared part X[l] cancels: y ⊕ y = 0.',
  legend: { compare: 'combined values', write: 'new prefix XOR', found: 'the answer' },
  inputs: [
    { name: 'arr', label: 'Values (0–15)', type: 'array', default: '5 3 8 6 1 4', maxLen: 8 },
    { name: 'q', label: 'Queries "l r; l r"', type: 'string', default: '1 3; 0 5; 2 2' },
  ],
  random: () => {
    const n = rint(5, 8)
    return { arr: list(rarr(n, 0, 15)), q: randQueries(n, 2) }
  },
  code: {
    pseudo: `
X[0] ← 0
for i ← 0 to n − 1
  X[i + 1] ← X[i] xor a[i]                 // @add
for each query (l, r)
  look up X[r + 1] and X[l]                // @pick
  answer ← X[r + 1] xor X[l]               // @answer`,
    cpp: `
vector<int> X(n + 1, 0);
for (int i = 0; i < n; i++) X[i + 1] = X[i] ^ a[i];   // @add
for (auto [l, r] : queries) {
    int hi = X[r + 1], lo = X[l];                      // @pick
    cout << (hi ^ lo) << '\\n';                         // @answer
}`,
    java: `
int[] X = new int[n + 1];
for (int i = 0; i < n; i++) X[i + 1] = X[i] ^ a[i];   // @add
for (int[] q : queries) {
    int hi = X[q[1] + 1], lo = X[q[0]];                // @pick
    System.out.println(hi ^ lo);                       // @answer
}`,
    python: `
X = [0]
for x in a: X.append(X[-1] ^ x)        # @add
for l, r in queries:
    hi, lo = X[r + 1], X[l]            # @pick
    print(hi ^ lo)                     # @answer`,
    js: `
const X = [0];
for (const x of a) X.push(X[X.length - 1] ^ x);       // @add
for (const [l, r] of queries) {
  const hi = X[r + 1], lo = X[l];                      // @pick
  console.log(hi ^ lo);                                // @answer
}`,
    c: `
X[0] = 0;
for (int i = 0; i < n; i++) X[i + 1] = X[i] ^ a[i];   // @add
for (int k = 0; k < q; k++) {
    int hi = X[R[k] + 1], lo = X[L[k]];                // @pick
    printf("%d\\n", hi ^ lo);                           // @answer
}`,
  },
  run: ({ arr, q }) =>
    trace((t) => {
      const a = nums(arr, 1, 8)
      if (a.some((x) => x < 0 || x > 15)) throw new Error('Use values from 0 to 15.')
      const n = a.length
      const qs = pairs(q, n, 3)
      const A = t.array('a', a, { label: 'a' })
      const X = t.array('X', Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 0 : '')), { label: 'X (prefix XOR)' })
      const bin = (v: number) => v.toString(2).padStart(4, '0')
      const xs = [0]
      for (let i = 0; i < n; i++) {
        xs.push(xs[i] ^ a[i])
        A.clear().role(i, 'compare').ptr('i', i)
        X.clear().role(i, 'compare').role(i + 1, 'write').set(i + 1, xs[i + 1])
        t.step('add', `X[${i + 1}] = X[${i}] ⊕ a[${i}] = ${bin(xs[i])} ⊕ ${bin(a[i])} = ${bin(xs[i + 1])} (${xs[i + 1]}).`, { i, 'X[i+1]': xs[i + 1] })
      }
      A.ptr('i', null)
      for (const [l, r] of qs) {
        A.clear().range([{ from: l, to: r, role: 'window', label: `a[${l}..${r}]` }])
        X.clear().role(r + 1, 'compare').role(l, 'compare')
        t.step('pick', `XOR of a[${l}..${r}]? X[${r + 1}] = ${xs[r + 1]} covers a[0..${r}]; X[${l}] = ${xs[l]} covers ${l === 0 ? 'nothing' : `a[0..${l - 1}]`}. XOR-ing them cancels the shared front part.`, { l, r })
        const ans = xs[r + 1] ^ xs[l]
        for (let i = l; i <= r; i++) A.role(i, 'found')
        t.step('answer', `${bin(xs[r + 1])} ⊕ ${bin(xs[l])} = ${bin(ans)}, so the answer is ${ans}.`, { l, r, xor: ans })
      }
      A.clear().range([])
      X.clear()
      t.step('answer', 'Every query used two lookups and one XOR.')
    }),
}

/* ───────────────────────── Prefix counts ───────────────────────── */

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])

export const preCount: Algorithm = {
  id: 'pre-count',
  title: 'Prefix counts: how many vowels in s[l..r]?',
  blurb: 'Count instead of add: C[i + 1] = C[i] + (1 if s[i] is a vowel). Then any range count is C[r + 1] − C[l].',
  legend: { compare: 'previous count', write: 'new count', found: 'counted range' },
  inputs: [
    { name: 's', label: 'Word', type: 'string', default: 'education' },
    { name: 'q', label: 'Queries "l r; l r"', type: 'string', default: '0 3; 2 6; 4 8' },
  ],
  random: () => {
    const w = ['algorithm', 'sequence', 'education', 'beautiful', 'questions', 'arrayprefix'][rint(0, 5)]
    return { s: w, q: randQueries(w.length, 3) }
  },
  code: {
    pseudo: `
C[0] ← 0
for i ← 0 to n − 1
  C[i + 1] ← C[i] + (1 if s[i] is a vowel else 0)    // @add
for each query (l, r)
  look up C[r + 1] and C[l]                          // @pick
  answer ← C[r + 1] − C[l]                           // @answer`,
    cpp: `
auto vowel = [](char c) { return string("aeiou").find(c) != string::npos; };
vector<int> C(n + 1, 0);
for (int i = 0; i < n; i++) C[i + 1] = C[i] + vowel(s[i]);    // @add
for (auto [l, r] : queries) {
    int hi = C[r + 1], lo = C[l];                              // @pick
    cout << hi - lo << '\\n';                                   // @answer
}`,
    java: `
int[] C = new int[n + 1];
for (int i = 0; i < n; i++)
    C[i + 1] = C[i] + ("aeiou".indexOf(s.charAt(i)) >= 0 ? 1 : 0);  // @add
for (int[] q : queries) {
    int hi = C[q[1] + 1], lo = C[q[0]];                        // @pick
    System.out.println(hi - lo);                               // @answer
}`,
    python: `
C = [0]
for ch in s: C.append(C[-1] + (ch in 'aeiou'))  # @add
for l, r in queries:
    hi, lo = C[r + 1], C[l]                      # @pick
    print(hi - lo)                               # @answer`,
    js: `
const C = [0];
for (const ch of s) C.push(C[C.length - 1] + ('aeiou'.includes(ch) ? 1 : 0));  // @add
for (const [l, r] of queries) {
  const hi = C[r + 1], lo = C[l];                              // @pick
  console.log(hi - lo);                                        // @answer
}`,
    c: `
C[0] = 0;
for (int i = 0; i < n; i++) C[i + 1] = C[i] + (strchr("aeiou", s[i]) != NULL);  // @add
for (int k = 0; k < q; k++) {
    int hi = C[R[k] + 1], lo = C[L[k]];                        // @pick
    printf("%d\\n", hi - lo);                                   // @answer
}`,
  },
  run: ({ s, q }) =>
    trace((t) => {
      const w = String(s ?? '').trim().toLowerCase()
      if (!/^[a-z]{1,12}$/.test(w)) throw new Error('Type a word of 1 to 12 letters a–z.')
      const n = w.length
      const qs = pairs(q, n, 3)
      const S = t.array('s', [...w], { label: 's', dense: true })
      const C = t.array('C', Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 0 : '')), { label: 'C (vowels so far)', dense: true })
      const cs = [0]
      for (let i = 0; i < n; i++) {
        const v = VOWELS.has(w[i]) ? 1 : 0
        cs.push(cs[i] + v)
        S.clear().role(i, 'compare').ptr('i', i)
        C.clear().role(i, 'compare').role(i + 1, 'write').set(i + 1, cs[i + 1])
        t.step('add', `'${w[i]}' is ${v ? 'a vowel: +1' : 'not a vowel: +0'}. C[${i + 1}] = ${cs[i + 1]}.`, { i, 'C[i+1]': cs[i + 1] })
      }
      S.ptr('i', null)
      for (const [l, r] of qs) {
        S.clear().range([{ from: l, to: r, role: 'window', label: `s[${l}..${r}]` }])
        C.clear().role(r + 1, 'compare').role(l, 'compare')
        t.step('pick', `Vowels in "${w.slice(l, r + 1)}"? Look up C[${r + 1}] = ${cs[r + 1]} and C[${l}] = ${cs[l]}.`, { l, r })
        for (let i = l; i <= r; i++) if (VOWELS.has(w[i])) S.role(i, 'found')
        t.step('answer', `${cs[r + 1]} − ${cs[l]} = ${cs[r + 1] - cs[l]} vowel${cs[r + 1] - cs[l] === 1 ? '' : 's'}.`, { l, r, count: cs[r + 1] - cs[l] })
      }
      S.clear().range([])
      C.clear()
      t.step('answer', 'A prefix array works for any count: vowels, ones, values above a limit, letters of one kind.')
    }),
}

/* ───────────────────────── Product of all except self ───────────────────────── */

export const preProduct: Algorithm = {
  id: 'pre-product',
  title: 'Product except self: a prefix pass and a suffix pass',
  blurb: 'ans[i] = (product of everything left of i) × (product of everything right of i). Two passes, no division.',
  legend: { compare: 'value folded in next', write: 'answer cell updated' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '2 3 4 5', maxLen: 7 }],
  random: () => ({ arr: list(rarr(rint(4, 6), 1, 6)) }),
  code: {
    pseudo: `
left ← 1
for i ← 0 to n − 1
  ans[i] ← left; left ← left · a[i]          // @left
right ← 1
for i ← n − 1 down to 0
  ans[i] ← ans[i] · right; right ← right · a[i]   // @right
return ans                                    // @done`,
    cpp: `
vector<long long> except(const vector<int>& a) {
    int n = a.size();
    vector<long long> ans(n);
    long long left = 1, right = 1;
    for (int i = 0; i < n; i++) { ans[i] = left; left *= a[i]; }        // @left
    for (int i = n - 1; i >= 0; i--) { ans[i] *= right; right *= a[i]; } // @right
    return ans;                                                         // @done
}`,
    java: `
static long[] except(int[] a) {
    int n = a.length;
    long[] ans = new long[n];
    long left = 1, right = 1;
    for (int i = 0; i < n; i++) { ans[i] = left; left *= a[i]; }        // @left
    for (int i = n - 1; i >= 0; i--) { ans[i] *= right; right *= a[i]; } // @right
    return ans;                                                         // @done
}`,
    python: `
def except_self(a):
    n = len(a)
    ans, left, right = [1] * n, 1, 1
    for i in range(n):
        ans[i] = left; left *= a[i]               # @left
    for i in range(n - 1, -1, -1):
        ans[i] *= right; right *= a[i]            # @right
    return ans                                    # @done`,
    js: `
function exceptSelf(a) {
  const n = a.length, ans = new Array(n);
  let left = 1, right = 1;
  for (let i = 0; i < n; i++) { ans[i] = left; left *= a[i]; }          // @left
  for (let i = n - 1; i >= 0; i--) { ans[i] *= right; right *= a[i]; }  // @right
  return ans;                                                           // @done
}`,
    c: `
void except_self(const int *a, int n, long long *ans) {
    long long left = 1, right = 1;
    for (int i = 0; i < n; i++) { ans[i] = left; left *= a[i]; }        // @left
    for (int i = n - 1; i >= 0; i--) { ans[i] *= right; right *= a[i]; } // @right
}                                                                       // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 7)
      if (a.some((x) => x === 0 || Math.abs(x) > 20)) throw new Error('Use non-zero values between −20 and 20.')
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      const R = t.array('ans', Array.from({ length: n }, () => ''), { label: 'ans' })
      const ans: number[] = new Array(n).fill(1)
      let left = 1
      for (let i = 0; i < n; i++) {
        ans[i] = left
        A.clear().role(i, 'compare').ptr('i', i)
        if (i > 0) A.range([{ from: 0, to: i - 1, role: 'window', label: `left ${left}` }])
        else A.range([])
        R.clear().role(i, 'write').set(i, left)
        t.step('left', `ans[${i}] = product of everything left of ${i} = ${left}. Then fold a[${i}] in: left = ${left} × ${a[i]} = ${left * a[i]}.`, { i, left: left * a[i] })
        left *= a[i]
      }
      let right = 1
      for (let i = n - 1; i >= 0; i--) {
        const before = ans[i]
        ans[i] *= right
        A.clear().role(i, 'compare').ptr('i', i)
        if (i < n - 1) A.range([{ from: i + 1, to: n - 1, role: 'dim', label: `right ${right}` }])
        else A.range([])
        R.clear().role(i, 'write').set(i, ans[i])
        t.step('right', `ans[${i}] = ${before} (left part) × ${right} (right part) = ${ans[i]}. Then right = ${right} × ${a[i]} = ${right * a[i]}.`, { i, right: right * a[i] })
        right *= a[i]
      }
      A.clear().ptr('i', null).range([])
      R.clear()
      for (let i = 0; i < n; i++) R.role(i, 'done')
      t.step('done', `ans = ${ans.join(' ')}: each cell is the product of all the others, found without dividing.`)
    }),
}

export const algorithms1 = [preRunning, preRange, preBalance, preXor, preCount, preProduct]
