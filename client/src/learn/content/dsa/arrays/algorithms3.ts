import { trace } from '../../../engine/tracer'
import type { Algorithm, Range } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Arrays — k-sum, water problems, window counting and the monotonic deque.
 */

/* ───────────────────────── Exactly K = atMost(K) − atMost(K − 1) ───────────────────────── */

export const arrAtMostK: Algorithm = {
  id: 'arr-at-most-k',
  title: 'Exactly k odd numbers — count "at most k", subtract "at most k − 1"',
  blurb: 'A window can count subarrays with at most k odds (each right end adds hi − lo + 1). Exactly k is the difference of two such counts.',
  legend: { window: 'valid window', active: 'hi', removed: 'dropped from the left', found: 'odd' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '1 1 2 1 1', maxLen: 10 },
    { name: 'k', label: 'k (odd numbers)', type: 'number', default: '3', min: 1, max: 6 },
  ],
  random: () => ({ arr: list(rarr(rint(5, 8), 1, 6)), k: String(rint(1, 3)) }),
  code: {
    pseudo: `
function atMost(a, n, k)                 // subarrays with ≤ k odd numbers
  lo ← 0; odd ← 0; count ← 0
  for hi ← 0 to n − 1
    odd ← odd + (a[hi] is odd)           // @add
    while odd > k                        // @shrink
      odd ← odd − (a[lo] is odd); lo ← lo + 1
    count ← count + (hi − lo + 1)        // every start in [lo, hi] works   @count
  return count
function exactly(a, n, k)
  return atMost(a, n, k) − atMost(a, n, k − 1)   // @combine`,
    cpp: `
long long atMost(const vector<int>& a, int k) {
    long long count = 0; int lo = 0, odd = 0;
    for (int hi = 0; hi < (int)a.size(); hi++) {
        odd += a[hi] & 1;                                  // @add
        while (odd > k) odd -= a[lo++] & 1;                // @shrink
        count += hi - lo + 1;                              // @count
    }
    return count;
}
long long exactly(const vector<int>& a, int k) {
    return atMost(a, k) - atMost(a, k - 1);                // @combine
}`,
    java: `
static long atMost(int[] a, int k) {
    long count = 0; int lo = 0, odd = 0;
    for (int hi = 0; hi < a.length; hi++) {
        odd += a[hi] & 1;                                  // @add
        while (odd > k) odd -= a[lo++] & 1;                // @shrink
        count += hi - lo + 1;                              // @count
    }
    return count;
}
static long exactly(int[] a, int k) {
    return atMost(a, k) - atMost(a, k - 1);                // @combine
}`,
    python: `
def at_most(a, k):
    count = lo = odd = 0
    for hi, x in enumerate(a):
        odd += x & 1                                       # @add
        while odd > k:                                     # @shrink
            odd -= a[lo] & 1                               # @shrink
            lo += 1                                        # @shrink
        count += hi - lo + 1                               # @count
    return count

def exactly(a, k):
    return at_most(a, k) - at_most(a, k - 1)               # @combine`,
    js: `
function atMost(a, k) {
  let count = 0, lo = 0, odd = 0;
  for (let hi = 0; hi < a.length; hi++) {
    odd += a[hi] & 1;                                      // @add
    while (odd > k) odd -= a[lo++] & 1;                    // @shrink
    count += hi - lo + 1;                                  // @count
  }
  return count;
}
const exactly = (a, k) => atMost(a, k) - atMost(a, k - 1); // @combine`,
    c: `
long long at_most(const int *a, int n, int k) {
    long long count = 0; int lo = 0, odd = 0;
    for (int hi = 0; hi < n; hi++) {
        odd += a[hi] & 1;                                  // @add
        while (odd > k) odd -= a[lo++] & 1;                // @shrink
        count += hi - lo + 1;                              // @count
    }
    return count;
}
long long exactly(const int *a, int n, int k) {
    return at_most(a, n, k) - at_most(a, n, k - 1);       // @combine
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const v = arr as number[]
      const K = k as number
      const a = t.array('a', v, { label: 'a (odd values highlighted)' })
      const results: number[] = []
      for (const kk of [K, K - 1]) {
        let lo = 0
        let odd = 0
        let count = 0
        const paintOdd = () => {
          for (let i = 0; i < v.length; i++) if (Math.abs(v[i]) % 2 === 1 && a.roles[i] === undefined) a.role(i, 'found')
        }
        for (let hi = 0; hi < v.length; hi++) {
          odd += Math.abs(v[hi]) % 2
          a.clear().ptr('lo', lo).ptr('hi', hi).role(hi, 'active').range([{ from: lo, to: hi, role: 'window', label: `${odd} odd` }])
          paintOdd()
          t.step('add', `Pass "at most ${kk}": add a[${hi}] = ${v[hi]}${v[hi] % 2 ? ' (odd)' : ''} → window has ${odd} odd.`, { pass: `≤ ${kk}`, lo, hi, odd, count })
          if (odd > kk) {
            while (odd > kk) {
              odd -= Math.abs(v[lo]) % 2
              a.role(lo, 'removed')
              lo++
            }
            a.ptr('lo', lo).range([{ from: lo, to: hi, role: 'window', label: `${odd} odd` }])
            t.step('shrink', `More than ${kk} odd: drop from the left until valid — lo = ${lo}. Any window starting earlier would also be invalid, so lo never needs to move back.`, { pass: `≤ ${kk}`, lo, hi, odd, count })
          }
          count += hi - lo + 1
          a.clear().ptr('lo', lo).ptr('hi', hi).range([{ from: lo, to: hi, role: 'window', label: `+${hi - lo + 1}` }])
          paintOdd()
          t.step('count', `Every subarray ending at ${hi} and starting in [${lo}, ${hi}] has ≤ ${kk} odd numbers: add ${hi - lo + 1} → ${count}.`, { pass: `≤ ${kk}`, lo, hi, odd, count })
        }
        results.push(count)
        a.clear().ptr('lo', null).ptr('hi', null).range([])
      }
      t.step('combine', `atMost(${K}) − atMost(${K - 1}) = ${results[0]} − ${results[1]} = ${results[0] - results[1]} subarrays with exactly ${K} odd numbers. "Exactly" is not monotone, but "at most" is — so count two monotone things and subtract.`, { 'at most k': results[0], 'at most k−1': results[1], exactly: results[0] - results[1] })
    }),
}

/* ───────────────────────── Longest subarray with at most K distinct values ───────────────────────── */

export const arrKDistinct: Algorithm = {
  id: 'arr-k-distinct',
  title: 'Longest subarray with at most k distinct values',
  blurb: 'A count map knows how many distinct values the window holds. When it exceeds k, shrink until some value’s count drops to zero.',
  legend: { window: 'window', best: 'best so far', active: 'entering', removed: 'leaving', new: 'count changed' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '1 2 1 2 3 3 2 2 4 1', maxLen: 12 },
    { name: 'k', label: 'k', type: 'number', default: '2', min: 1, max: 5 },
  ],
  random: () => ({ arr: list(rarr(rint(7, 11), 1, 4)), k: String(rint(1, 3)) }),
  code: {
    pseudo: `
function longestKDistinct(a, n, k)
  cnt ← empty map; lo ← 0; best ← 0
  for hi ← 0 to n − 1
    cnt[a[hi]] ← cnt[a[hi]] + 1                     // @add
    while size(cnt) > k                             // @shrink
      cnt[a[lo]] ← cnt[a[lo]] − 1
      if cnt[a[lo]] = 0: delete cnt[a[lo]]
      lo ← lo + 1
    best ← max(best, hi − lo + 1)                   // @best
  return best                                       // @done`,
    cpp: `
int longestKDistinct(const vector<int>& a, int k) {
    unordered_map<int, int> cnt; int lo = 0, best = 0;
    for (int hi = 0; hi < (int)a.size(); hi++) {
        cnt[a[hi]]++;                                         // @add
        while ((int)cnt.size() > k) {                         // @shrink
            if (--cnt[a[lo]] == 0) cnt.erase(a[lo]);
            lo++;
        }
        best = max(best, hi - lo + 1);                        // @best
    }
    return best;                                              // @done
}`,
    java: `
static int longestKDistinct(int[] a, int k) {
    HashMap<Integer, Integer> cnt = new HashMap<>(); int lo = 0, best = 0;
    for (int hi = 0; hi < a.length; hi++) {
        cnt.merge(a[hi], 1, Integer::sum);                    // @add
        while (cnt.size() > k) {                              // @shrink
            if (cnt.merge(a[lo], -1, Integer::sum) == 0) cnt.remove(a[lo]);
            lo++;
        }
        best = Math.max(best, hi - lo + 1);                   // @best
    }
    return best;                                              // @done
}`,
    python: `
def longest_k_distinct(a, k):
    cnt, lo, best = {}, 0, 0
    for hi, x in enumerate(a):
        cnt[x] = cnt.get(x, 0) + 1                            # @add
        while len(cnt) > k:                                   # @shrink
            cnt[a[lo]] -= 1                                   # @shrink
            if cnt[a[lo]] == 0:
                del cnt[a[lo]]
            lo += 1
        best = max(best, hi - lo + 1)                         # @best
    return best                                               # @done`,
    js: `
function longestKDistinct(a, k) {
  const cnt = new Map(); let lo = 0, best = 0;
  for (let hi = 0; hi < a.length; hi++) {
    cnt.set(a[hi], (cnt.get(a[hi]) ?? 0) + 1);               // @add
    while (cnt.size > k) {                                    // @shrink
      const c = cnt.get(a[lo]) - 1;
      if (c === 0) cnt.delete(a[lo]); else cnt.set(a[lo], c);
      lo++;
    }
    best = Math.max(best, hi - lo + 1);                       // @best
  }
  return best;                                                // @done
}`,
    c: `
/* values in 0..MAXV: a counting array replaces the map */
int longest_k_distinct(const int *a, int n, int k, int *cnt /* zeroed, size MAXV+1 */) {
    int lo = 0, best = 0, distinct = 0;
    for (int hi = 0; hi < n; hi++) {
        if (cnt[a[hi]]++ == 0) distinct++;                    // @add
        while (distinct > k) {                                // @shrink
            if (--cnt[a[lo]] == 0) distinct--;
            lo++;
        }
        if (hi - lo + 1 > best) best = hi - lo + 1;           // @best
    }
    return best;                                              // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const v = arr as number[]
      const K = k as number
      const M = 5
      const a = t.array('a', v, { label: 'a' })
      const H = t.hash('cnt', M, { label: 'cnt: value → count in window (value mod 5)' })
      const cnt = new Map<number, number>()
      const bucket = (x: number) => ((x % M) + M) % M
      const show = (x: number, role: 'new' | 'removed') => {
        const b = bucket(x)
        const at = H.buckets[b].findIndex((c) => String(c.v).startsWith(`${x}:`))
        const c = cnt.get(x) ?? 0
        if (c === 0) {
          if (at >= 0) H.remove(b, at)
          H.role(b, null, role)
        } else if (at >= 0) {
          H.set(b, at, `${x}:${c}`)
          H.role(b, at, role)
        } else H.role(b, H.insert(b, `${x}:${c}`), role)
      }
      let lo = 0
      let best = 0
      let bestR: Range | null = null
      for (let hi = 0; hi < v.length; hi++) {
        cnt.set(v[hi], (cnt.get(v[hi]) ?? 0) + 1)
        H.clear()
        show(v[hi], 'new')
        a.clear().ptr('lo', lo).ptr('hi', hi).role(hi, 'active').range([{ from: lo, to: hi, role: 'window', label: `${cnt.size} distinct` }, ...(bestR ? [bestR] : [])])
        t.step('add', `Add a[${hi}] = ${v[hi]} → its count is ${cnt.get(v[hi])}; the window holds ${cnt.size} distinct value${cnt.size > 1 ? 's' : ''}.`, { lo, hi, distinct: cnt.size, best })
        if (cnt.size > K) {
          while (cnt.size > K) {
            const x = v[lo]
            cnt.set(x, cnt.get(x)! - 1)
            if (cnt.get(x) === 0) cnt.delete(x)
            H.clear()
            show(x, 'removed')
            lo++
            a.clear().ptr('lo', lo).ptr('hi', hi).role(lo - 1, 'removed').range([{ from: lo, to: hi, role: 'window', label: `${cnt.size} distinct` }])
            t.step('shrink', cnt.has(x) ? `Too many distinct values: drop a[${lo - 1}] = ${x}. Its count falls to ${cnt.get(x)} — it is still inside, so still ${cnt.size} distinct; keep shrinking.` : `Drop a[${lo - 1}] = ${x}: its count reaches 0, so it leaves the map — ${cnt.size} distinct now.`, { lo, hi, distinct: cnt.size, best })
          }
        }
        if (hi - lo + 1 > best) {
          best = hi - lo + 1
          bestR = { from: lo, to: hi, role: 'best', label: `best ${best}` }
        }
        H.clear()
        a.clear().ptr('lo', lo).ptr('hi', hi).range(bestR && bestR.from === lo && bestR.to === hi ? [bestR] : [{ from: lo, to: hi, role: 'window', label: `len ${hi - lo + 1}` }, ...(bestR ? [bestR] : [])])
        t.step('best', `Window a[${lo}..${hi}] is valid, length ${hi - lo + 1}. Best = ${best}.`, { lo, hi, distinct: cnt.size, best })
      }
      a.clear().ptr('lo', null).ptr('hi', null).range(bestR ? [bestR] : [])
      t.step('done', `Longest subarray with at most ${K} distinct values: ${best}. Both pointers only move right — O(n) map operations.`, { best })
    }),
}

/* ───────────────────────── Sliding window maximum (monotonic deque) ───────────────────────── */

export const arrSlidingMax: Algorithm = {
  id: 'arr-sliding-max',
  title: 'Sliding window maximum — a deque of candidates',
  blurb: 'Keep indices whose values decrease from front to back. The front is always the window’s maximum; a new value evicts every smaller one behind it.',
  legend: { window: 'window', active: 'entering', removed: 'evicted (can never be max)', found: 'window max' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '1 3 -1 -3 5 3 6 7', maxLen: 12 },
    { name: 'k', label: 'Window size k', type: 'number', default: '3', min: 1, max: 6 },
  ],
  random: () => ({ arr: list(rarr(rint(7, 11), -5, 9)), k: String(rint(2, 4)) }),
  code: {
    pseudo: `
function windowMax(a, n, k)
  dq ← empty deque of indices; out ← []
  for i ← 0 to n − 1
    while dq not empty and a[dq.back] ≤ a[i]: dq.pop_back()   // @pop-back
    dq.push_back(i)                                           // @push
    if dq.front ≤ i − k: dq.pop_front()                       // slid out   @pop-front
    if i ≥ k − 1: out.append(a[dq.front])                     // @emit
  return out`,
    cpp: `
vector<int> windowMax(const vector<int>& a, int k) {
    deque<int> dq; vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();   // @pop-back
        dq.push_back(i);                                            // @push
        if (dq.front() <= i - k) dq.pop_front();                    // @pop-front
        if (i >= k - 1) out.push_back(a[dq.front()]);               // @emit
    }
    return out;
}`,
    java: `
static int[] windowMax(int[] a, int k) {
    ArrayDeque<Integer> dq = new ArrayDeque<>();
    int[] out = new int[a.length - k + 1];
    for (int i = 0; i < a.length; i++) {
        while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();   // @pop-back
        dq.addLast(i);                                              // @push
        if (dq.peekFirst() <= i - k) dq.pollFirst();                // @pop-front
        if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];         // @emit
    }
    return out;
}`,
    python: `
from collections import deque
def window_max(a, k):
    dq, out = deque(), []
    for i, x in enumerate(a):
        while dq and a[dq[-1]] <= x:                  # @pop-back
            dq.pop()                                  # @pop-back
        dq.append(i)                                  # @push
        if dq[0] <= i - k:                            # @pop-front
            dq.popleft()                              # @pop-front
        if i >= k - 1:
            out.append(a[dq[0]])                      # @emit
    return out`,
    js: `
function windowMax(a, k) {
  const dq = new Array(a.length); let head = 0, tail = 0;     // array-backed deque
  const out = [];
  for (let i = 0; i < a.length; i++) {
    while (tail > head && a[dq[tail - 1]] <= a[i]) tail--;    // @pop-back
    dq[tail++] = i;                                           // @push
    if (dq[head] <= i - k) head++;                            // @pop-front
    if (i >= k - 1) out.push(a[dq[head]]);                    // @emit
  }
  return out;
}`,
    c: `
int window_max(const int *a, int n, int k, int *dq, int *out) {
    int head = 0, tail = 0, m = 0;
    for (int i = 0; i < n; i++) {
        while (tail > head && a[dq[tail - 1]] <= a[i]) tail--;    // @pop-back
        dq[tail++] = i;                                           // @push
        if (dq[head] <= i - k) head++;                            // @pop-front
        if (i >= k - 1) out[m++] = a[dq[head]];                   // @emit
    }
    return m;
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const v = arr as number[]
      const K = k as number
      if (K > v.length) throw new Error('k cannot exceed the array length.')
      const a = t.array('a', v, { label: 'a' })
      const Q = t.queue('dq', 'deque of indices (front = window max)')
      const out = t.array('out', [], { label: 'window maxima', capacity: v.length - K + 1 })
      const dq: number[] = []
      const sync = () => {
        Q.items = []
        for (const i of dq) Q.push(`${i}: ${v[i]}`)
      }
      for (let i = 0; i < v.length; i++) {
        const lo = Math.max(0, i - K + 1)
        a.clear().ptr('i', i).role(i, 'active').range([{ from: lo, to: i, role: 'window', label: `window` }])
        let popped = 0
        while (dq.length && v[dq[dq.length - 1]] <= v[i]) {
          const j = dq.pop()!
          a.role(j, 'removed')
          popped++
        }
        if (popped) {
          sync()
          t.step('pop-back', `a[${i}] = ${v[i]} arrives. ${popped} smaller-or-equal value${popped > 1 ? 's' : ''} at the back can never be a maximum again (${v[i]} is newer and at least as big) — evict ${popped > 1 ? 'them' : 'it'}.`, { i })
        }
        dq.push(i)
        sync()
        Q.clear().role(Q.length - 1, 'new')
        t.step('push', `Push index ${i}. Values in the deque still decrease from front to back.`, { i })
        Q.clear()
        if (dq[0] <= i - K) {
          const j = dq.shift()!
          sync()
          a.role(j, 'dim')
          t.step('pop-front', `Front index ${j} is outside the window [${i - K + 1}, ${i}] — drop it.`, { i })
        }
        if (i >= K - 1) {
          out.push(v[dq[0]])
          out.clear().role(out.length - 1, 'new')
          a.role(dq[0], 'found')
          Q.clear().role(0, 'found')
          t.step('emit', `Window a[${i - K + 1}..${i}]: the maximum is the front, a[${dq[0]}] = ${v[dq[0]]}.`, { i, max: v[dq[0]] })
          out.clear()
          Q.clear()
        }
      }
      a.clear().ptr('i', null).range([])
      t.step('emit', `Maxima: ${out.values().join(' ')}. Each index is pushed and popped at most once: O(n) total, versus O(n·k) for rescanning every window.`, {})
    }),
}

export const algorithms3: Algorithm[] = [arrAtMostK, arrKDistinct, arrSlidingMax]
