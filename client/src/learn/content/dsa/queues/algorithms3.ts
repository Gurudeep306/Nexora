import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { ints, num } from './algorithms1'

/* Queues — animations, part 3: sliding windows and monotonic queues. */

const popBack = (Q: { items: unknown[] }) => Q.items.pop()

/* ───────────────────────── Sliding window maximum ───────────────────────── */

export const queWindowMax: Algorithm = {
  id: 'que-window-max',
  title: 'Sliding window maximum: a deque of candidates, falling front to back',
  blurb: 'A new value throws out every older value it beats: they can never be a maximum again. The front is the window’s maximum.',
  legend: { window: 'the window', compare: 'the back, beaten', removed: 'left the window', new: 'just pushed', found: 'window maximum' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '1 3 -1 -3 5 3 6 7', maxLen: 12 },
    { name: 'k', label: 'Window size k', type: 'number', default: '3', min: 1, max: 6 },
  ],
  random: () => ({ arr: list(rarr(rint(8, 10), -5, 9)), k: String(rint(2, 4)) }),
  code: {
    pseudo: `
for i ← 0 to n − 1
  while deque not empty and a[back] ≤ a[i]: popBack     // beaten for ever   @beat
  pushBack i                                            // @push
  if front ≤ i − k: popFront                            // left the window   @expire
  if i ≥ k − 1: print a[front]                          // @max`,
    cpp: `
deque<int> d;                                     // indices, values falling
for (int i = 0; i < n; i++) {
    while (!d.empty() && a[d.back()] <= a[i]) d.pop_back();   // @beat
    d.push_back(i);                                           // @push
    if (d.front() <= i - k) d.pop_front();                    // @expire
    if (i >= k - 1) out.push_back(a[d.front()]);              // @max
}`,
    java: `
ArrayDeque<Integer> d = new ArrayDeque<>();
for (int i = 0; i < n; i++) {
    while (!d.isEmpty() && a[d.peekLast()] <= a[i]) d.pollLast();   // @beat
    d.addLast(i);                                                   // @push
    if (d.peekFirst() <= i - k) d.pollFirst();                      // @expire
    if (i >= k - 1) out.add(a[d.peekFirst()]);                      // @max
}`,
    python: `
d = deque()                                       # indices, values falling
for i, x in enumerate(a):
    while d and a[d[-1]] <= x: d.pop()            # @beat
    d.append(i)                                   # @push
    if d[0] <= i - k: d.popleft()                 # @expire
    if i >= k - 1: out.append(a[d[0]])            # @max`,
    js: `
for (let i = 0; i < n; i++) {
  while (h < t && a[d[t - 1]] <= a[i]) t--;       // @beat
  d[t++] = i;                                     // @push
  if (d[h] <= i - k) h++;                         // @expire
  if (i >= k - 1) out.push(a[d[h]]);              // @max
}`,
    c: `
for (int i = 0; i < n; i++) {
    while (h < t && a[d[t - 1]] <= a[i]) t--;     // @beat
    d[t++] = i;                                   // @push
    if (d[h] <= i - k) h++;                       // @expire
    if (i >= k - 1) out[i - k + 1] = a[d[h]];     // @max
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = ints(arr, 'Array', -99, 99, 12)
      const K = num(k, 'k', 1, Math.min(6, a.length))
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      const D = t.queue('d', 'deque: index:value, values falling (front on the left)')
      const d: number[] = []
      const out: number[] = []
      const paint = (i: number) => {
        A.clear().ptr('i', i)
        A.range([{ from: Math.max(0, i - K + 1), to: i, role: 'window' }])
        for (let j = i + 1; j < n; j++) A.role(j, 'dim')
        D.clear()
      }
      for (let i = 0; i < n; i++) {
        while (d.length && a[d[d.length - 1]] <= a[i]) {
          const j = d[d.length - 1]
          paint(i)
          D.role(d.length - 1, 'compare')
          t.step('beat', `${a[i]} ≥ ${a[j]} at the back. ${a[j]} is older and not bigger, so it can never be a maximum again. Pop it from the back.`, { i, k: K, max: out.join(' ') })
          d.pop()
          popBack(D)
        }
        d.push(i)
        D.push(`${i}:${a[i]}`)
        paint(i)
        D.role(d.length - 1, 'new')
        t.step('push', d.length > 1 ? `Push ${i}:${a[i]} at the back. The deque still falls from front to back.` : `Push ${i}:${a[i]}. It beat everything before it, so it is alone.`, { i, k: K, max: out.join(' ') })
        if (d[0] <= i - K) {
          paint(i)
          D.role(0, 'removed')
          t.step('expire', `The front, index ${d[0]}, is outside the window [${i - K + 1}, ${i}]. Pop it from the front.`, { i, k: K, max: out.join(' ') })
          d.shift()
          D.pop()
        }
        if (i >= K - 1) {
          out.push(a[d[0]])
          paint(i)
          D.role(0, 'found')
          t.step('max', `The window [${i - K + 1}, ${i}] is full. Its maximum is the front: ${a[d[0]]}.`, { i, k: K, max: out.join(' ') })
        }
      }
      A.clear()
      D.clear()
      t.step('max', `Maximums: ${out.join(' ')}. Each index was pushed once and popped at most once: O(n), whatever k is.`, { max: out.join(' ') })
    }),
}

/* ───────────────────────── First negative in every window ───────────────────────── */

export const queFirstNegative: Algorithm = {
  id: 'que-first-negative',
  title: 'First negative in every window: a queue of negatives only',
  blurb: 'Only negative numbers can be the answer. Queue their indices; the front is the leftmost one still inside.',
  legend: { window: 'the window', new: 'negative joined', removed: 'left the window', found: 'first negative' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '12 -1 -7 8 -15 30 16 28', maxLen: 12 },
    { name: 'k', label: 'Window size k', type: 'number', default: '3', min: 1, max: 6 },
  ],
  random: () => ({ arr: list(rarr(rint(8, 10), -9, 9)), k: String(rint(2, 4)) }),
  code: {
    pseudo: `
for i ← 0 to n − 1
  if a[i] < 0: enqueue i                        // @neg
  if front ≤ i − k: dequeue                     // @expire
  if i ≥ k − 1: print a[front], or 0            // @answer`,
    cpp: `
for (int i = 0; i < n; i++) {
    if (a[i] < 0) q.push(i);                              // @neg
    if (!q.empty() && q.front() <= i - k) q.pop();        // @expire
    if (i >= k - 1) out.push_back(q.empty() ? 0 : a[q.front()]);   // @answer
}`,
    java: `
for (int i = 0; i < n; i++) {
    if (a[i] < 0) q.addLast(i);                                   // @neg
    if (!q.isEmpty() && q.peekFirst() <= i - k) q.pollFirst();    // @expire
    if (i >= k - 1) out.add(q.isEmpty() ? 0 : a[q.peekFirst()]);  // @answer
}`,
    python: `
for i, x in enumerate(a):
    if x < 0: q.append(i)                         # @neg
    if q and q[0] <= i - k: q.popleft()           # @expire
    if i >= k - 1: out.append(a[q[0]] if q else 0)   # @answer`,
    js: `
for (let i = 0; i < n; i++) {
  if (a[i] < 0) q[t++] = i;                       // @neg
  if (h < t && q[h] <= i - k) h++;                // @expire
  if (i >= k - 1) out.push(h < t ? a[q[h]] : 0);  // @answer
}`,
    c: `
for (int i = 0; i < n; i++) {
    if (a[i] < 0) q[t++] = i;                     // @neg
    if (h < t && q[h] <= i - k) h++;              // @expire
    if (i >= k - 1) out[i - k + 1] = h < t ? a[q[h]] : 0;   // @answer
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = ints(arr, 'Array', -99, 99, 12)
      const K = num(k, 'k', 1, Math.min(6, a.length))
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      const Q = t.queue('q', 'indices of negatives in the window (front on the left)')
      const q: number[] = []
      const out: number[] = []
      const paint = (i: number) => {
        A.clear().ptr('i', i)
        A.range([{ from: Math.max(0, i - K + 1), to: i, role: 'window' }])
        for (let j = i + 1; j < n; j++) A.role(j, 'dim')
        Q.clear()
      }
      for (let i = 0; i < n; i++) {
        if (a[i] < 0) {
          q.push(i)
          Q.push(`${i}:${a[i]}`)
          paint(i)
          Q.role(q.length - 1, 'new')
          t.step('neg', `${a[i]} is negative: enqueue index ${i}.`, { i, out: out.join(' ') })
        }
        if (q.length && q[0] <= i - K) {
          paint(i)
          Q.role(0, 'removed')
          t.step('expire', `Index ${q[0]} slid out of the window: dequeue it.`, { i, out: out.join(' ') })
          q.shift()
          Q.pop()
        }
        if (i >= K - 1) {
          out.push(q.length ? a[q[0]] : 0)
          paint(i)
          if (q.length) Q.role(0, 'found')
          t.step('answer', q.length ? `Window [${i - K + 1}, ${i}]: the front, ${a[q[0]]}, is its first negative.` : `Window [${i - K + 1}, ${i}] has no negative: 0.`, { i, out: out.join(' ') })
        }
      }
      A.clear()
      Q.clear()
      t.step('answer', `Answers: ${out.join(' ')}. O(n): each index joins and leaves at most once.`, { out: out.join(' ') })
    }),
}

/* ───────────────────────── Shortest subarray with sum ≥ k ───────────────────────── */

export const queShortestSum: Algorithm = {
  id: 'que-shortest-sum',
  title: 'Shortest subarray with sum at least k: a deque of prefix sums',
  blurb: 'Starts whose prefix sums rise. A start that found its partner leaves the front; a start beaten by a later, smaller one leaves the back.',
  legend: { found: 'answer recorded', removed: 'beaten: later and no larger', new: 'just pushed', best: 'best so far' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '2 -1 2 3 -4 1 5', maxLen: 10 },
    { name: 'k', label: 'k', type: 'number', default: '5', min: 1, max: 99 },
  ],
  random: () => ({ arr: list(rarr(rint(6, 9), -4, 6)), k: String(rint(4, 9)) }),
  code: {
    pseudo: `
P[0] ← 0; P[i + 1] ← P[i] + a[i]
for j ← 0 to n
  while deque and P[j] − P[front] ≥ k
    best ← min(best, j − front); popFront           // @found
  while deque and P[back] ≥ P[j]: popBack           // @beaten
  pushBack j                                        // @push`,
    cpp: `
for (int j = 0; j <= n; j++) {
    while (!d.empty() && P[j] - P[d.front()] >= k) {
        best = min(best, j - d.front()); d.pop_front();   // @found
    }
    while (!d.empty() && P[d.back()] >= P[j]) d.pop_back();   // @beaten
    d.push_back(j);                                           // @push
}`,
    java: `
for (int j = 0; j <= n; j++) {
    while (!d.isEmpty() && P[j] - P[d.peekFirst()] >= k)
        best = Math.min(best, j - d.pollFirst());              // @found
    while (!d.isEmpty() && P[d.peekLast()] >= P[j]) d.pollLast();   // @beaten
    d.addLast(j);                                              // @push
}`,
    python: `
for j in range(n + 1):
    while d and P[j] - P[d[0]] >= k:
        best = min(best, j - d.popleft())         # @found
    while d and P[d[-1]] >= P[j]: d.pop()         # @beaten
    d.append(j)                                   # @push`,
    js: `
for (let j = 0; j <= n; j++) {
  while (h < t && P[j] - P[d[h]] >= k) best = Math.min(best, j - d[h++]);   // @found
  while (h < t && P[d[t - 1]] >= P[j]) t--;                                 // @beaten
  d[t++] = j;                                                               // @push
}`,
    c: `
for (int j = 0; j <= n; j++) {
    while (h < t && P[j] - P[d[h]] >= k) { if (j - d[h] < best) best = j - d[h]; h++; }   // @found
    while (h < t && P[d[t - 1]] >= P[j]) t--;                                          // @beaten
    d[t++] = j;                                                                        // @push
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = ints(arr, 'Array', -20, 20, 10)
      const K = num(k, 'k', 1, 99)
      const n = a.length
      const P = [0]
      for (const x of a) P.push(P[P.length - 1] + x)
      const PA = t.array('P', P, { label: 'prefix sums P[0..n]' })
      const D = t.queue('d', 'deque of starts j:P[j], rising (front on the left)')
      const d: number[] = []
      let best = Infinity
      let bestAt: [number, number] | null = null
      const paint = (j: number) => {
        PA.clear().ptr('j', j)
        for (let x = j + 1; x <= n; x++) PA.role(x, 'dim')
        if (bestAt) PA.range([{ from: bestAt[0], to: bestAt[1], role: 'best', label: `best ${best}` }])
        D.clear()
      }
      for (let j = 0; j <= n; j++) {
        while (d.length && P[j] - P[d[0]] >= K) {
          const s = d[0]
          if (j - s < best) {
            best = j - s
            bestAt = [s, j]
          }
          paint(j)
          D.role(0, 'found')
          t.step('found', `P[${j}] − P[${s}] = ${P[j]} − ${P[s]} = ${P[j] - P[s]} ≥ ${K}: the subarray of length ${j - s} works. Any later end is farther from ${s}, so ${s} is finished: pop it.`, { j, best: best === Infinity ? '−' : best })
          d.shift()
          D.pop()
        }
        while (d.length && P[d[d.length - 1]] >= P[j]) {
          const s = d[d.length - 1]
          paint(j)
          D.role(d.length - 1, 'removed')
          t.step('beaten', `P[${s}] = ${P[s]} ≥ P[${j}] = ${P[j]}. Start ${j} is later (shorter) and its sum is no smaller, so ${s} can never win. Pop it from the back.`, { j, best: best === Infinity ? '−' : best })
          d.pop()
          popBack(D)
        }
        d.push(j)
        D.push(`${j}:${P[j]}`)
        paint(j)
        D.role(d.length - 1, 'new')
        t.step('push', `Push start ${j} (P = ${P[j]}). The deque's prefix sums still rise.`, { j, best: best === Infinity ? '−' : best })
      }
      paint(n)
      t.step('push', best === Infinity ? `No subarray reaches ${K}: −1. Every index entered and left once: O(n).` : `Shortest length: ${best}. Every index entered and left once: O(n), even with negative numbers.`, { best: best === Infinity ? -1 : best })
    }),
}

/* ───────────────────────── Longest window with a small spread ───────────────────────── */

export const queLimit: Algorithm = {
  id: 'que-limit',
  title: 'Longest window with max − min ≤ limit: two deques',
  blurb: 'A falling deque gives the maximum, a rising one the minimum. When they are too far apart, the left end steps in.',
  legend: { window: 'the window', new: 'just pushed', removed: 'left the window', best: 'longest so far' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '8 2 4 7 5 9 6', maxLen: 10 },
    { name: 'limit', label: 'limit', type: 'number', default: '4', min: 0, max: 20 },
  ],
  random: () => ({ arr: list(rarr(rint(7, 9), 1, 12)), limit: String(rint(2, 5)) }),
  code: {
    pseudo: `
for hi ← 0 to n − 1
  push hi into mx (falling) and mn (rising)               // @push
  while a[mx.front] − a[mn.front] > limit
    lo ← lo + 1; drop fronts that are < lo                // @shrink
  best ← max(best, hi − lo + 1)                           // @measure`,
    cpp: `
for (int hi = 0; hi < n; hi++) {
    while (!mx.empty() && a[mx.back()] <= a[hi]) mx.pop_back();
    while (!mn.empty() && a[mn.back()] >= a[hi]) mn.pop_back();
    mx.push_back(hi); mn.push_back(hi);                   // @push
    while (a[mx.front()] - a[mn.front()] > lim) {
        lo++;                                             // @shrink
        if (mx.front() < lo) mx.pop_front();
        if (mn.front() < lo) mn.pop_front();
    }
    best = max(best, hi - lo + 1);                        // @measure
}`,
    java: `
for (int hi = 0; hi < n; hi++) {
    while (!mx.isEmpty() && a[mx.peekLast()] <= a[hi]) mx.pollLast();
    while (!mn.isEmpty() && a[mn.peekLast()] >= a[hi]) mn.pollLast();
    mx.addLast(hi); mn.addLast(hi);                       // @push
    while (a[mx.peekFirst()] - a[mn.peekFirst()] > lim) {
        lo++;                                             // @shrink
        if (mx.peekFirst() < lo) mx.pollFirst();
        if (mn.peekFirst() < lo) mn.pollFirst();
    }
    best = Math.max(best, hi - lo + 1);                   // @measure
}`,
    python: `
for hi, x in enumerate(a):
    while mx and a[mx[-1]] <= x: mx.pop()
    while mn and a[mn[-1]] >= x: mn.pop()
    mx.append(hi); mn.append(hi)                  # @push
    while a[mx[0]] - a[mn[0]] > lim:
        lo += 1                                   # @shrink
        if mx[0] < lo: mx.popleft()
        if mn[0] < lo: mn.popleft()
    best = max(best, hi - lo + 1)                 # @measure`,
    js: `
for (let hi = 0; hi < n; hi++) {
  while (xh < xt && a[mx[xt - 1]] <= a[hi]) xt--;
  while (nh < nt && a[mn[nt - 1]] >= a[hi]) nt--;
  mx[xt++] = hi; mn[nt++] = hi;                   // @push
  while (a[mx[xh]] - a[mn[nh]] > lim) {
    lo++;                                         // @shrink
    if (mx[xh] < lo) xh++;
    if (mn[nh] < lo) nh++;
  }
  best = Math.max(best, hi - lo + 1);             // @measure
}`,
    c: `
for (int hi = 0; hi < n; hi++) {
    while (xh < xt && a[mx[xt - 1]] <= a[hi]) xt--;
    while (nh < nt && a[mn[nt - 1]] >= a[hi]) nt--;
    mx[xt++] = hi; mn[nt++] = hi;                 // @push
    while (a[mx[xh]] - a[mn[nh]] > lim) {
        lo++;                                     // @shrink
        if (mx[xh] < lo) xh++;
        if (mn[nh] < lo) nh++;
    }
    if (hi - lo + 1 > best) best = hi - lo + 1;   // @measure
}`,
  },
  run: ({ arr, limit }) =>
    trace((t) => {
      const a = ints(arr, 'Array', 0, 99, 10)
      const lim = num(limit, 'limit', 0, 99)
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      const MX = t.queue('mx', 'max deque (values falling)')
      const MN = t.queue('mn', 'min deque (values rising)')
      const mx: number[] = []
      const mn: number[] = []
      let lo = 0
      let best = 0
      let bestAt: [number, number] = [0, 0]
      const paint = (hi: number) => {
        A.clear().ptr('lo', lo).ptr('hi', hi)
        A.range([{ from: lo, to: hi, role: 'window' }])
        for (let j = hi + 1; j < n; j++) A.role(j, 'dim')
        MX.clear()
        MN.clear()
      }
      for (let hi = 0; hi < n; hi++) {
        while (mx.length && a[mx[mx.length - 1]] <= a[hi]) {
          mx.pop()
          popBack(MX)
        }
        while (mn.length && a[mn[mn.length - 1]] >= a[hi]) {
          mn.pop()
          popBack(MN)
        }
        mx.push(hi)
        mn.push(hi)
        MX.push(`${hi}:${a[hi]}`)
        MN.push(`${hi}:${a[hi]}`)
        paint(hi)
        MX.role(mx.length - 1, 'new')
        t.step('push', `Add ${a[hi]}. Each deque drops the values it beats, then takes ${hi}. Max = ${a[mx[0]]}, min = ${a[mn[0]]}.`, { lo, hi, spread: a[mx[0]] - a[mn[0]], best })
        while (a[mx[0]] - a[mn[0]] > lim) {
          const spread = a[mx[0]] - a[mn[0]]
          const out = lo
          lo++
          if (mx[0] < lo) {
            mx.shift()
            MX.pop()
          }
          if (mn[0] < lo) {
            mn.shift()
            MN.pop()
          }
          paint(hi)
          A.role(out, 'removed')
          t.step('shrink', `${spread} > ${lim}: too wide. Index ${out} leaves; any deque whose front was ${out} drops it. Now max − min = ${a[mx[0]] - a[mn[0]]}.`, { lo, hi, spread: a[mx[0]] - a[mn[0]], best })
        }
        if (hi - lo + 1 > best) {
          best = hi - lo + 1
          bestAt = [lo, hi]
        }
        paint(hi)
        t.step('measure', `Window [${lo}, ${hi}] has spread ${a[mx[0]] - a[mn[0]]} ≤ ${lim}: length ${hi - lo + 1}. Best ${best}.`, { lo, hi, spread: a[mx[0]] - a[mn[0]], best })
      }
      A.clear().range([{ from: bestAt[0], to: bestAt[1], role: 'best', label: `best ${best}` }])
      MX.clear()
      MN.clear()
      t.step('measure', `Longest: ${best}. lo and hi each moved n times, and every index entered each deque once: O(n).`, { best })
    }),
}

/* ───────────────────────── Best score jumping at most k ───────────────────────── */

export const queJump: Algorithm = {
  id: 'que-jump',
  title: 'Best score jumping at most k: DP with a sliding maximum',
  blurb: 'best[i] = a[i] + the largest best among the k cells before i. That maximum slides, so a deque keeps it.',
  legend: { window: 'cells that can jump to i', write: 'best[i] written', found: 'the best one to come from', removed: 'out of reach' },
  inputs: [
    { name: 'arr', label: 'Cells', type: 'array', default: '1 -1 -2 4 -7 3', maxLen: 10 },
    { name: 'k', label: 'Longest jump k', type: 'number', default: '2', min: 1, max: 5 },
  ],
  random: () => ({ arr: list(rarr(rint(6, 9), -8, 8)), k: String(rint(2, 3)) }),
  code: {
    pseudo: `
for i ← 0 to n − 1
  if front < i − k: popFront                      // too far back   @reach
  best[i] ← a[i] + best[front] (0 when empty)     // @best
  while best[back] ≤ best[i]: popBack; pushBack i // @push
return best[n − 1]`,
    cpp: `
for (int i = 0; i < n; i++) {
    if (!d.empty() && d.front() < i - k) d.pop_front();          // @reach
    best[i] = a[i] + (d.empty() ? 0 : best[d.front()]);          // @best
    while (!d.empty() && best[d.back()] <= best[i]) d.pop_back();
    d.push_back(i);                                              // @push
}`,
    java: `
for (int i = 0; i < n; i++) {
    if (!d.isEmpty() && d.peekFirst() < i - k) d.pollFirst();    // @reach
    best[i] = a[i] + (d.isEmpty() ? 0 : best[d.peekFirst()]);    // @best
    while (!d.isEmpty() && best[d.peekLast()] <= best[i]) d.pollLast();
    d.addLast(i);                                                // @push
}`,
    python: `
for i in range(n):
    if d and d[0] < i - k: d.popleft()            # @reach
    best[i] = a[i] + (best[d[0]] if d else 0)     # @best
    while d and best[d[-1]] <= best[i]: d.pop()
    d.append(i)                                   # @push`,
    js: `
for (let i = 0; i < n; i++) {
  if (h < t && d[h] < i - k) h++;                 // @reach
  best[i] = a[i] + (h < t ? best[d[h]] : 0);      // @best
  while (h < t && best[d[t - 1]] <= best[i]) t--;
  d[t++] = i;                                     // @push
}`,
    c: `
for (int i = 0; i < n; i++) {
    if (h < t && d[h] < i - k) h++;               // @reach
    best[i] = a[i] + (h < t ? best[d[h]] : 0);    // @best
    while (h < t && best[d[t - 1]] <= best[i]) t--;
    d[t++] = i;                                   // @push
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = ints(arr, 'Cells', -99, 99, 10)
      const K = num(k, 'k', 1, 5)
      const n = a.length
      const A = t.array('a', a, { label: 'cell values' })
      const B = t.array('best', Array(n).fill(null), { label: 'best score ending on each cell' })
      const D = t.queue('d', 'deque: index:best, falling (front on the left)')
      const d: number[] = []
      const best: number[] = []
      const paint = (i: number) => {
        A.clear().ptr('i', i)
        B.clear()
        if (i > 0) B.range([{ from: Math.max(0, i - K), to: i - 1, role: 'window' }])
        D.clear()
      }
      for (let i = 0; i < n; i++) {
        if (d.length && d[0] < i - K) {
          paint(i)
          D.role(0, 'removed')
          t.step('reach', `Index ${d[0]} is more than ${K} cells behind ${i}: out of reach. Pop it from the front.`, { i })
          d.shift()
          D.pop()
        }
        best[i] = a[i] + (d.length ? best[d[0]] : 0)
        paint(i)
        B.set(i, best[i])
        B.role(i, 'write')
        if (d.length) D.role(0, 'found')
        t.step('best', d.length ? `The front ${d[0]} has the largest best (${best[d[0]]}) in reach. best[${i}] = ${a[i]} + ${best[d[0]]} = ${best[i]}.` : `Cell 0 is the start: best[0] = ${a[0]}.`, { i, best: best[i] })
        while (d.length && best[d[d.length - 1]] <= best[i]) {
          d.pop()
          popBack(D)
        }
        d.push(i)
        D.push(`${i}:${best[i]}`)
        paint(i)
        D.role(d.length - 1, 'new')
        t.step('push', `Push ${i}, after dropping every back entry with best ≤ ${best[i]}: they are older and no better.`, { i, best: best[i] })
      }
      paint(n - 1)
      B.clear().role(n - 1, 'found')
      t.step('push', `Answer: best[${n - 1}] = ${best[n - 1]}. O(n) instead of O(nk).`, { answer: best[n - 1] })
    }),
}

export const algorithms3: Algorithm[] = [queWindowMax, queFirstNegative, queShortestSum, queLimit, queJump]
