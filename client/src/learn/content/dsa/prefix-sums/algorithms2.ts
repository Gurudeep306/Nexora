import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Prefix sums, part 2: prefix sums with a hash map (count, longest, balance,
 * remainders) and difference arrays.
 */

const nums = (v: unknown, lo = 1, hi = 10, lim = 99) => {
  const a = v as number[]
  if (!Array.isArray(a) || a.length < lo || a.length > hi) throw new Error(`Give ${lo} to ${hi} numbers.`)
  if (a.some((x) => !Number.isInteger(x) || Math.abs(x) > lim)) throw new Error(`Use whole numbers between −${lim} and ${lim}.`)
  return a
}
const int = (v: unknown, lo: number, hi: number, what: string) => {
  const k = Number(v)
  if (!Number.isInteger(k) || k < lo || k > hi) throw new Error(`${what} must be a whole number from ${lo} to ${hi}.`)
  return k
}

/* ───────────────────────── Count subarrays with sum k ───────────────────────── */

export const preSubarrayK: Algorithm = {
  id: 'pre-subarray-k',
  title: 'Subarrays with sum k: look up the prefix you need',
  blurb: 'sum(a[i..j]) = P[j + 1] − P[i]. It equals k exactly when an earlier prefix equals P − k, so count how often each prefix was seen.',
  legend: { active: 'current value', compare: 'prefix looked up', found: 'match: subarrays end here' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '3 4 -7 1 3 3 1 -4', maxLen: 10 },
    { name: 'k', label: 'k', type: 'number', default: '7' },
  ],
  random: () => {
    const a = rarr(rint(6, 9), -4, 6)
    const i = rint(0, a.length - 2)
    const j = rint(i, a.length - 1)
    return { arr: list(a), k: String(a.slice(i, j + 1).reduce((x, y) => x + y, 0)) }
  },
  code: {
    pseudo: `
seen ← {0: 1}; P ← 0; count ← 0          // @init
for each x in a
  P ← P + x
  count ← count + seen[P − k]            // @look,hit
  seen[P] ← seen[P] + 1                  // @add
return count                             // @done`,
    cpp: `
long long countK(const vector<int>& a, long long k) {
    unordered_map<long long, long long> seen{{0, 1}};    // @init
    long long P = 0, count = 0;
    for (int x : a) {
        P += x;
        auto it = seen.find(P - k);
        if (it != seen.end()) count += it->second;       // @look,hit
        seen[P]++;                                       // @add
    }
    return count;                                        // @done
}`,
    java: `
static long countK(int[] a, long k) {
    Map<Long, Long> seen = new HashMap<>(Map.of(0L, 1L)); // @init
    long P = 0, count = 0;
    for (int x : a) {
        P += x;
        count += seen.getOrDefault(P - k, 0L);           // @look,hit
        seen.merge(P, 1L, Long::sum);                    // @add
    }
    return count;                                        // @done
}`,
    python: `
def count_k(a, k):
    seen, P, count = {0: 1}, 0, 0      # @init
    for x in a:
        P += x
        count += seen.get(P - k, 0)    # @look,hit
        seen[P] = seen.get(P, 0) + 1   # @add
    return count                       # @done`,
    js: `
function countK(a, k) {
  const seen = new Map([[0, 1]]);                        // @init
  let P = 0, count = 0;
  for (const x of a) {
    P += x;
    count += seen.get(P - k) ?? 0;                       // @look,hit
    seen.set(P, (seen.get(P) ?? 0) + 1);                 // @add
  }
  return count;                                          // @done
}`,
    c: `
/* P stays in [-MAXP, MAXP], so an offset array is the map */
long long count_k(const int *a, int n, int k) {
    static long long seen[2 * MAXP + 1];
    seen[MAXP] = 1;                                      // @init
    long long P = 0, count = 0;
    for (int i = 0; i < n; i++) {
        P += a[i];
        long long need = P - k;
        if (need >= -MAXP && need <= MAXP) count += seen[need + MAXP];  // @look,hit
        seen[P + MAXP]++;                                // @add
    }
    return count;                                        // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = nums(arr)
      const K = int(k, -999, 999, 'k')
      const A = t.array('a', a, { label: 'a' })
      const S = t.map('seen', { label: 'seen (prefix sum → how many times)' })
      const firsts = new Map<number, number[]>([[0, [-1]]])
      S.set(0, 1)
      t.step('init', `Before any value the prefix sum is 0, seen once. That lets a subarray starting at index 0 be counted.`, { P: 0, count: 0 })
      let P = 0
      let count = 0
      for (let j = 0; j < a.length; j++) {
        P += a[j]
        const need = P - K
        A.clear().role(j, 'active').ptr('j', j).range([])
        S.clear()
        const c = (S.get(need) as number | undefined) ?? 0
        if (c > 0) {
          count += c
          S.mark(need, 'found')
          const starts = (firsts.get(need) ?? []).map((i) => i + 1)
          A.range(starts.slice(0, 2).map((s, idx) => ({ from: s, to: j, role: idx ? 'dim' : 'window', label: `sum ${K}` })))
          t.step('hit', `P = ${P}. Need an earlier prefix P − k = ${P} − ${K} = ${need}: seen ${c} time${c > 1 ? 's' : ''}, so ${c} subarray${c > 1 ? 's' : ''} ending at index ${j} sum${c > 1 ? '' : 's'} to ${K}. count = ${count}.`, { j, P, need, count })
        } else {
          t.step('look', `P = ${P}. Need an earlier prefix ${P} − ${K} = ${need}: never seen, so no subarray ending here sums to ${K}.`, { j, P, need, count })
        }
        S.clear()
        S.add(P, 1).mark(P, 'compare')
        firsts.set(P, [...(firsts.get(P) ?? []), j])
        t.step('add', `Record prefix ${P} (now seen ${S.get(P)} time${S.get(P) === 1 ? '' : 's'}).`, { j, P, count })
      }
      A.clear().ptr('j', null).range([])
      S.clear()
      t.step('done', `${count} subarray${count === 1 ? '' : 's'} sum to ${K}, found in one pass with one lookup per value. Negative values are fine here, unlike a sliding window.`, { count })
    }),
}

/* ───────────────────────── Longest subarray with sum k ───────────────────────── */

export const preLongestK: Algorithm = {
  id: 'pre-longest-k',
  title: 'Longest subarray with sum k: remember the first time',
  blurb: 'Same lookup as counting, but store the earliest index of each prefix: the earliest start gives the longest subarray.',
  legend: { active: 'current value', compare: 'prefix stored', found: 'earliest matching prefix', best: 'best so far' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '1 -1 5 -2 3 2 -3 4', maxLen: 10 },
    { name: 'k', label: 'k', type: 'number', default: '3' },
  ],
  random: () => {
    const a = rarr(rint(6, 9), -4, 5)
    const i = rint(0, a.length - 2)
    const j = rint(i, a.length - 1)
    return { arr: list(a), k: String(a.slice(i, j + 1).reduce((x, y) => x + y, 0)) }
  },
  code: {
    pseudo: `
first ← {0: −1}; P ← 0; best ← 0          // @init
for j ← 0 to n − 1
  P ← P + a[j]
  if P − k in first: best ← max(best, j − first[P − k])   // @look,hit
  if P not in first: first[P] ← j          // @keep
  else: keep the earlier index             // @skip
return best                               // @done`,
    cpp: `
int longestK(const vector<int>& a, long long k) {
    unordered_map<long long, int> first{{0, -1}};      // @init
    long long P = 0; int best = 0;
    for (int j = 0; j < (int)a.size(); j++) {
        P += a[j];
        auto it = first.find(P - k);
        if (it != first.end()) best = max(best, j - it->second);  // @look,hit
        if (!first.count(P)) first[P] = j;             // @keep
        /* else keep the earlier index */              // @skip
    }
    return best;                                       // @done
}`,
    java: `
static int longestK(int[] a, long k) {
    Map<Long, Integer> first = new HashMap<>();
    first.put(0L, -1);                                  // @init
    long P = 0; int best = 0;
    for (int j = 0; j < a.length; j++) {
        P += a[j];
        Integer i = first.get(P - k);
        if (i != null) best = Math.max(best, j - i);    // @look,hit
        if (!first.containsKey(P)) first.put(P, j);     // @keep
        /* else keep the earlier index */               // @skip
    }
    return best;                                        // @done
}`,
    python: `
def longest_k(a, k):
    first, P, best = {0: -1}, 0, 0           # @init
    for j, x in enumerate(a):
        P += x
        if P - k in first:
            best = max(best, j - first[P - k])   # @look,hit
        if P not in first: first[P] = j      # @keep
        # else keep the earlier index        # @skip
    return best                              # @done`,
    js: `
function longestK(a, k) {
  const first = new Map([[0, -1]]);                     // @init
  let P = 0, best = 0;
  for (let j = 0; j < a.length; j++) {
    P += a[j];
    if (first.has(P - k)) best = Math.max(best, j - first.get(P - k));  // @look,hit
    if (!first.has(P)) first.set(P, j);                 // @keep
    /* else keep the earlier index */                   // @skip
  }
  return best;                                          // @done
}`,
    c: `
/* first[] over the offset range of prefix sums, filled with -2 = unseen */
int longest_k(const int *a, int n, int k, int *first /* size 2*MAXP+1 */) {
    first[MAXP] = -1;                                   // @init
    long long P = 0; int best = 0;
    for (int j = 0; j < n; j++) {
        P += a[j];
        long long need = P - k;
        if (need >= -MAXP && need <= MAXP && first[need + MAXP] != -2 && j - first[need + MAXP] > best)
            best = j - first[need + MAXP];              // @look,hit
        if (first[P + MAXP] == -2) first[P + MAXP] = j; // @keep
        /* else keep the earlier index */               // @skip
    }
    return best;                                        // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = nums(arr)
      const K = int(k, -999, 999, 'k')
      const A = t.array('a', a, { label: 'a' })
      const F = t.map('first', { label: 'first (prefix sum → earliest index)' })
      F.set(0, -1)
      t.step('init', 'Prefix 0 is "seen" at index −1, before the array starts.', { P: 0, best: 0 })
      let P = 0
      let best = 0
      let bestRange: [number, number] | null = null
      for (let j = 0; j < a.length; j++) {
        P += a[j]
        const need = P - K
        A.clear().role(j, 'active').ptr('j', j)
        A.range(bestRange ? [{ from: bestRange[0], to: bestRange[1], role: 'dim', label: `best ${best}` }] : [])
        F.clear()
        if (F.has(need)) {
          const i = F.get(need) as number
          F.mark(need, 'found')
          const len = j - i
          const better = len > best
          if (better) {
            best = len
            bestRange = [i + 1, j]
          }
          A.range([{ from: i + 1, to: j, role: 'window', label: `length ${len}` }])
          t.step('hit', `P = ${P}; prefix ${need} first appeared at index ${i}, so a[${i + 1}..${j}] sums to ${K}: length ${len}. ${better ? `New best: ${best}.` : `Best stays ${best}.`}`, { j, P, need, best })
        } else {
          t.step('look', `P = ${P}; prefix ${need} has not appeared, so no subarray ending at ${j} sums to ${K}.`, { j, P, need, best })
        }
        F.clear()
        if (!F.has(P)) {
          F.set(P, j).mark(P, 'compare')
          t.step('keep', `First time prefix ${P} appears: store index ${j}.`, { j, P, best })
        } else {
          F.mark(P, 'compare')
          t.step('skip', `Prefix ${P} was already seen at index ${F.get(P)}. Keep that earlier index: a start further left gives a longer subarray.`, { j, P, best })
        }
      }
      A.clear().ptr('j', null).range(bestRange ? [{ from: bestRange[0], to: bestRange[1], role: 'window', label: `best ${best}` }] : [])
      if (bestRange) for (let i = bestRange[0]; i <= bestRange[1]; i++) A.role(i, 'best')
      F.clear()
      t.step('done', best ? `The longest subarray with sum ${K} has length ${best}.` : `No subarray sums to ${K}: the answer is 0.`, { best })
    }),
}

/* ───────────────────────── Equal zeros and ones (balance) ───────────────────────── */

export const preBalanceZeroOne: Algorithm = {
  id: 'pre-zero-one',
  title: 'Equal 0s and 1s: count 0 as −1 and find a repeated balance',
  blurb: 'Replace 0 by −1. A stretch with as many 0s as 1s sums to 0, so it lies between two equal running balances.',
  legend: { active: 'current bit', compare: 'balance stored', found: 'balance seen before' },
  inputs: [{ name: 'arr', label: 'Bits (0 or 1)', type: 'array', default: '0 1 1 0 1 1 1 0 0 1', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(8, 12), 0, 1)) }),
  code: {
    pseudo: `
first ← {0: −1}; bal ← 0; best ← 0        // @init
for j ← 0 to n − 1
  bal ← bal + (1 if a[j] = 1 else −1)
  if bal in first: best ← max(best, j − first[bal])   // @hit
  else: first[bal] ← j                   // @new
return best                              // @done`,
    cpp: `
int equalZeroOne(const vector<int>& a) {
    unordered_map<int, int> first{{0, -1}};             // @init
    int bal = 0, best = 0;
    for (int j = 0; j < (int)a.size(); j++) {
        bal += a[j] ? 1 : -1;
        auto it = first.find(bal);
        if (it != first.end()) best = max(best, j - it->second);  // @hit
        else first[bal] = j;                            // @new
    }
    return best;                                        // @done
}`,
    java: `
static int equalZeroOne(int[] a) {
    Map<Integer, Integer> first = new HashMap<>();
    first.put(0, -1);                                   // @init
    int bal = 0, best = 0;
    for (int j = 0; j < a.length; j++) {
        bal += a[j] == 1 ? 1 : -1;
        Integer i = first.get(bal);
        if (i != null) best = Math.max(best, j - i);    // @hit
        else first.put(bal, j);                         // @new
    }
    return best;                                        // @done
}`,
    python: `
def equal_zero_one(a):
    first, bal, best = {0: -1}, 0, 0            # @init
    for j, x in enumerate(a):
        bal += 1 if x else -1
        if bal in first:
            best = max(best, j - first[bal])    # @hit
        else:
            first[bal] = j                      # @new
    return best                                 # @done`,
    js: `
function equalZeroOne(a) {
  const first = new Map([[0, -1]]);                     // @init
  let bal = 0, best = 0;
  for (let j = 0; j < a.length; j++) {
    bal += a[j] ? 1 : -1;
    if (first.has(bal)) best = Math.max(best, j - first.get(bal));  // @hit
    else first.set(bal, j);                             // @new
  }
  return best;                                          // @done
}`,
    c: `
/* the balance stays in [-n, n]: an array with offset n is the map */
int equal_zero_one(const int *a, int n, int *first /* size 2n+1, all -2 */) {
    first[n] = -1;                                      // @init
    int bal = 0, best = 0;
    for (int j = 0; j < n; j++) {
        bal += a[j] ? 1 : -1;
        if (first[bal + n] != -2) { if (j - first[bal + n] > best) best = j - first[bal + n]; }  // @hit
        else first[bal + n] = j;                        // @new
    }
    return best;                                        // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 12, 1)
      if (a.some((x) => x !== 0 && x !== 1)) throw new Error('Use only 0 and 1.')
      const A = t.array('a', a, { label: 'bits', dense: true })
      const B = t.array('bal', a.map(() => ''), { label: 'balance (1 → +1, 0 → −1)', dense: true })
      const F = t.map('first', { label: 'first (balance → earliest index)' })
      F.set(0, -1)
      t.step('init', 'Balance 0 is seen at index −1, before the start.', { bal: 0, best: 0 })
      let bal = 0
      let best = 0
      let bestR: [number, number] | null = null
      for (let j = 0; j < a.length; j++) {
        bal += a[j] ? 1 : -1
        A.clear().role(j, 'active').ptr('j', j)
        B.clear().set(j, bal)
        F.clear()
        if (F.has(bal)) {
          const i = F.get(bal) as number
          F.mark(bal, 'found')
          const len = j - i
          if (len > best) {
            best = len
            bestR = [i + 1, j]
          }
          A.range([{ from: i + 1, to: j, role: 'window', label: `${len / 2} zeros, ${len / 2} ones` }])
          t.step('hit', `Balance ${bal} was first seen at index ${i}: the bits a[${i + 1}..${j}] add up to 0, so they hold equal 0s and 1s (length ${len}). Best = ${best}.`, { j, bal, best })
        } else {
          A.range(bestR ? [{ from: bestR[0], to: bestR[1], role: 'dim', label: `best ${best}` }] : [])
          F.set(bal, j).mark(bal, 'compare')
          t.step('new', `Balance ${bal} is new: remember it first appeared at index ${j}.`, { j, bal, best })
        }
      }
      A.clear().ptr('j', null).range(bestR ? [{ from: bestR[0], to: bestR[1], role: 'window', label: `best ${best}` }] : [])
      if (bestR) for (let i = bestR[0]; i <= bestR[1]; i++) A.role(i, 'best')
      F.clear()
      B.clear()
      t.step('done', best ? `The longest stretch with equal 0s and 1s has length ${best}.` : 'No stretch has equal 0s and 1s.', { best })
    }),
}

/* ───────────────────────── Sum divisible by k (remainders) ───────────────────────── */

export const preModK: Algorithm = {
  id: 'pre-mod-k',
  title: 'Subarray sums divisible by k: equal remainders',
  blurb: 'P[j + 1] − P[i] is divisible by k exactly when both prefixes leave the same remainder. Count remainders as you go.',
  legend: { active: 'current value', found: 'remainder seen before' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '4 5 0 -2 -3 1', maxLen: 10 },
    { name: 'k', label: 'k', type: 'number', default: '5' },
  ],
  random: () => ({ arr: list(rarr(rint(6, 9), -5, 9)), k: String(rint(2, 6)) }),
  code: {
    pseudo: `
cnt ← {0: 1}; P ← 0; total ← 0                 // @init
for each x in a
  r ← (P + x) mod k, made non-negative; P ← P + x
  total ← total + cnt[r]                       // @look
  cnt[r] ← cnt[r] + 1                          // @add
return total                                   // @done`,
    cpp: `
long long divisibleByK(const vector<int>& a, int k) {
    vector<long long> cnt(k, 0);
    cnt[0] = 1;                                         // @init
    long long P = 0, total = 0;
    for (int x : a) {
        P += x;
        int r = ((P % k) + k) % k;                      // C++ % can be negative
        total += cnt[r];                                // @look
        cnt[r]++;                                       // @add
    }
    return total;                                       // @done
}`,
    java: `
static long divisibleByK(int[] a, int k) {
    long[] cnt = new long[k];
    cnt[0] = 1;                                         // @init
    long P = 0, total = 0;
    for (int x : a) {
        P += x;
        int r = (int) Math.floorMod(P, (long) k);
        total += cnt[r];                                // @look
        cnt[r]++;                                       // @add
    }
    return total;                                       // @done
}`,
    python: `
def divisible_by_k(a, k):
    cnt = [0] * k; cnt[0] = 1          # @init
    P = total = 0
    for x in a:
        P += x
        r = P % k                      # Python's % is never negative here
        total += cnt[r]                # @look
        cnt[r] += 1                    # @add
    return total                       # @done`,
    js: `
function divisibleByK(a, k) {
  const cnt = new Array(k).fill(0);
  cnt[0] = 1;                                           // @init
  let P = 0, total = 0;
  for (const x of a) {
    P += x;
    const r = ((P % k) + k) % k;
    total += cnt[r];                                    // @look
    cnt[r]++;                                           // @add
  }
  return total;                                         // @done
}`,
    c: `
long long divisible_by_k(const int *a, int n, int k, long long *cnt /* size k, zeroed */) {
    cnt[0] = 1;                                         // @init
    long long P = 0, total = 0;
    for (int i = 0; i < n; i++) {
        P += a[i];
        int r = (int)(((P % k) + k) % k);
        total += cnt[r];                                // @look
        cnt[r]++;                                       // @add
    }
    return total;                                       // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = nums(arr)
      const K = int(k, 2, 9, 'k')
      const A = t.array('a', a, { label: 'a' })
      const C = t.array('cnt', Array.from({ length: K }, (_, r) => (r === 0 ? 1 : 0)), { label: 'cnt[r]: prefixes with remainder r' })
      C.role(0, 'write')
      t.step('init', `Remainders run from 0 to ${K - 1}. The empty prefix (sum 0) has remainder 0, counted once.`, { P: 0, total: 0 })
      let P = 0
      let total = 0
      const cnt = Array.from({ length: K }, (_, r) => (r === 0 ? 1 : 0))
      for (let j = 0; j < a.length; j++) {
        P += a[j]
        const r = ((P % K) + K) % K
        A.clear().role(j, 'active').ptr('j', j)
        C.clear()
        if (cnt[r]) C.role(r, 'found')
        total += cnt[r]
        t.step('look', `P = ${P}, remainder ${r}${P < 0 ? ` (${P} mod ${K} made non-negative)` : ''}. ${cnt[r]} earlier prefix${cnt[r] === 1 ? '' : 'es'} share${cnt[r] === 1 ? 's' : ''} it, so ${cnt[r]} subarray${cnt[r] === 1 ? '' : 's'} ending here ${cnt[r] === 1 ? 'is' : 'are'} divisible by ${K}. total = ${total}.`, { j, P, r, total })
        cnt[r]++
        A.clear()
        C.clear().role(r, 'write')
        C.set(r, cnt[r])
        t.step('add', `cnt[${r}] = ${cnt[r]}.`, { j, r, total })
      }
      A.clear().ptr('j', null)
      C.clear()
      t.step('done', `${total} subarray${total === 1 ? '' : 's'} have a sum divisible by ${K}. An array of ${K} counters was enough: no hash map needed when k is small.`, { total })
    }),
}

/* ───────────────────────── Difference array ───────────────────────── */

const updates = (s: unknown, n: number, max = 4) => {
  const us = String(s ?? '')
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => p.split(/[\s,]+/).map(Number))
  if (!us.length || us.length > max) throw new Error(`Give 1 to ${max} updates like "1 3 5; 2 6 -2".`)
  for (const u of us) {
    if (u.length !== 3 || u.some((x) => !Number.isInteger(x))) throw new Error('Each update is three numbers: l r v.')
    if (!(0 <= u[0] && u[0] <= u[1] && u[1] < n)) throw new Error(`Each update needs 0 ≤ l ≤ r < ${n}.`)
    if (Math.abs(u[2]) > 99) throw new Error('Keep each v between −99 and 99.')
  }
  return us as [number, number, number][]
}

export const preDiff: Algorithm = {
  id: 'pre-diff',
  title: 'Difference array: add v to a whole range with two writes',
  blurb: 'D[l] += v starts the change, D[r + 1] −= v stops it. One prefix pass at the end turns D into the final array.',
  legend: { write: 'range starts (+v)', compare: 'range stops (−v)', active: 'running sum' },
  inputs: [
    { name: 'n', label: 'Length', type: 'number', default: '8' },
    { name: 'u', label: 'Updates "l r v; …"', type: 'string', default: '1 4 3; 3 6 2; 0 2 -1' },
  ],
  random: () => {
    const n = rint(6, 9)
    return {
      n: String(n),
      u: Array.from({ length: rint(2, 3) }, () => {
        const l = rint(0, n - 1)
        return `${l} ${rint(l, n - 1)} ${rint(-3, 5) || 1}`
      }).join('; '),
    }
  },
  code: {
    pseudo: `
D ← n + 1 zeros
for each update (l, r, v)
  D[l] ← D[l] + v; D[r + 1] ← D[r + 1] − v      // @update
run ← 0
for i ← 0 to n − 1
  run ← run + D[i]; a[i] ← run                  // @build
return a                                        // @done`,
    cpp: `
vector<long long> D(n + 1, 0);
for (auto [l, r, v] : updates) { D[l] += v; D[r + 1] -= v; }   // @update
vector<long long> a(n);
long long run = 0;
for (int i = 0; i < n; i++) { run += D[i]; a[i] = run; }      // @build
return a;                                                      // @done`,
    java: `
long[] D = new long[n + 1];
for (int[] u : updates) { D[u[0]] += u[2]; D[u[1] + 1] -= u[2]; }  // @update
long[] a = new long[n];
long run = 0;
for (int i = 0; i < n; i++) { run += D[i]; a[i] = run; }      // @build
return a;                                                      // @done`,
    python: `
D = [0] * (n + 1)
for l, r, v in updates:
    D[l] += v; D[r + 1] -= v          # @update
a, run = [], 0
for i in range(n):
    run += D[i]; a.append(run)        # @build
return a                              # @done`,
    js: `
const D = new Array(n + 1).fill(0);
for (const [l, r, v] of updates) { D[l] += v; D[r + 1] -= v; } // @update
const a = [];
let run = 0;
for (let i = 0; i < n; i++) { run += D[i]; a.push(run); }      // @build
return a;                                                      // @done`,
    c: `
long long D[MAXN + 1] = {0};
for (int k = 0; k < m; k++) { D[L[k]] += V[k]; D[R[k] + 1] -= V[k]; }  // @update
long long run = 0;
for (int i = 0; i < n; i++) { run += D[i]; a[i] = run; }      // @build
/* a holds the final array */                                 // @done`,
  },
  run: ({ n, u }) =>
    trace((t) => {
      const N = int(n, 2, 10, 'The length')
      const us = updates(u, N)
      const Dv = new Array(N + 1).fill(0)
      const D = t.array('D', Dv, { label: 'D (difference array, one extra cell)' })
      const A = t.array('a', new Array(N).fill(''), { label: 'a (final array)' })
      for (const [l, r, v] of us) {
        Dv[l] += v
        Dv[r + 1] -= v
        D.clear()
        D.set(l, Dv[l])
        D.set(r + 1, Dv[r + 1])
        D.role(l, 'write').role(r + 1, 'compare')
        D.range([{ from: l, to: r, role: 'window', label: `+${v} here` }])
        t.step('update', `Add ${v} to a[${l}..${r}]: D[${l}] += ${v} starts it, D[${r + 1}] −= ${v} stops it after index ${r}. Two writes, whatever the length of the range.`, { l, r, v })
      }
      D.clear().range([])
      let run = 0
      for (let i = 0; i < N; i++) {
        run += Dv[i]
        D.clear().role(i, 'compare').ptr('i', i)
        A.clear().role(i, 'active')
        A.set(i, run)
        t.step('build', `Running sum: run = run + D[${i}] = ${run - Dv[i]} + ${Dv[i]} = ${run}, so a[${i}] = ${run}.`, { i, run })
      }
      D.clear().ptr('i', null)
      A.clear()
      for (let i = 0; i < N; i++) A.role(i, 'done')
      t.step('done', `${us.length} range updates cost ${2 * us.length} writes plus one pass of ${N}. Adding cell by cell would have cost ${us.reduce((s, [l, r]) => s + r - l + 1, 0)} writes.`)
    }),
}

export const algorithms2 = [preSubarrayK, preLongestK, preBalanceZeroOne, preModK, preDiff]
