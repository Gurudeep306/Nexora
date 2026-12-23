import { trace } from '../../../engine/tracer'
import type { Tracer } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { int, nums } from './algorithms1'

/*
 * Merge, quick and counting sort, part 2: partitioning (Lomuto, Hoare,
 * three-way), quick sort with its worst case and the median-of-three fix,
 * and quickselect.
 */

const ord = (k: number) => `${k}${k % 100 >= 11 && k % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] ?? 'th'}`

/** Lomuto partition of a[lo..hi] around a[hi]; returns the pivot's final index. */
function lomuto(a: number[], lo: number, hi: number, onSwap?: (i: number, j: number) => void) {
  const p = a[hi]
  let i = lo - 1
  let comparisons = 0
  for (let j = lo; j < hi; j++) {
    comparisons++
    if (a[j] <= p) {
      i++
      ;[a[i], a[j]] = [a[j], a[i]]
      onSwap?.(i, j)
    }
  }
  ;[a[i + 1], a[hi]] = [a[hi], a[i + 1]]
  onSwap?.(i + 1, hi)
  return { at: i + 1, comparisons }
}

/* ───────────────────────── Lomuto partition ───────────────────────── */

export const saLomuto: Algorithm = {
  id: 'sa-lomuto',
  title: 'Lomuto partition: pivot last, grow the “≤ pivot” zone',
  blurb: 'The last value is the pivot. Scan left to right; every value ≤ pivot is swapped into a growing zone at the front. Finally the pivot is swapped in right after that zone, into its final place.',
  legend: { pivot: 'the pivot', compare: 'value compared with the pivot', window: 'values ≤ pivot' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '7 2 1 8 6 3 5 4', maxLen: 9 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 20)) }),
  code: {
    pseudo: `
function partition(a, lo, hi)
  p ← a[hi]; i ← lo − 1                              // i ends the "≤ p" zone
  for j ← lo to hi − 1
    compare a[j] with p                              // @cmp
    if a[j] ≤ p: i ← i + 1; swap a[i], a[j]          // @swap
  swap a[i + 1], a[hi]; return i + 1                 // @place
// left of p: ≤ p; right of p: > p                   // @done`,
    cpp: `
int partition(vector<int>& a, int lo, int hi) {
    int p = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++) {
        bool small = a[j] <= p;                        // @cmp
        if (small) swap(a[++i], a[j]);                 // @swap
    }
    swap(a[i + 1], a[hi]);                             // @place
    return i + 1;                                      // @done
}`,
    java: `
static int partition(int[] a, int lo, int hi) {
    int p = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++) {
        boolean small = a[j] <= p;                     // @cmp
        if (small) { i++; int t = a[i]; a[i] = a[j]; a[j] = t; } // @swap
    }
    int t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;     // @place
    return i + 1;                                      // @done
}`,
    python: `
def partition(a, lo, hi):
    p, i = a[hi], lo - 1
    for j in range(lo, hi):
        small = a[j] <= p                             # @cmp
        if small:
            i += 1; a[i], a[j] = a[j], a[i]           # @swap
    a[i + 1], a[hi] = a[hi], a[i + 1]                 # @place
    return i + 1                                      # @done`,
    js: `
function partition(a, lo, hi) {
  const p = a[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    const small = a[j] <= p;                           // @cmp
    if (small) { i++; [a[i], a[j]] = [a[j], a[i]]; }   // @swap
  }
  [a[i + 1], a[hi]] = [a[hi], a[i + 1]];               // @place
  return i + 1;                                        // @done
}`,
    c: `
int partition(int *a, int lo, int hi) {
    int p = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++) {
        int small = a[j] <= p;                         // @cmp
        if (small) { i++; int t = a[i]; a[i] = a[j]; a[j] = t; } // @swap
    }
    int t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;     // @place
    return i + 1;                                      // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 9, 0, 99)]
      const n = a.length
      const A = t.array('a', a, { label: 'a', bars: true })
      const p = a[n - 1]
      let i = -1
      const zone = () => (i >= 0 ? [{ from: 0, to: i, role: 'window' as const, label: '≤ pivot' }] : [])
      for (let j = 0; j < n - 1; j++) {
        A.clear().ptr('i', i >= 0 ? i : null).ptr('j', j).role(n - 1, 'pivot').role(j, 'compare').range(zone())
        if (a[j] <= p) {
          t.step('cmp', `a[${j}] = ${a[j]} ≤ pivot ${p}: it belongs in the front zone.`, { pivot: p, i, j })
          i++
          ;[a[i], a[j]] = [a[j], a[i]]
          A.swap(i, j)
          A.clear().ptr('i', i).ptr('j', j).role(n - 1, 'pivot').role(i, 'compare').range(zone())
          if (i !== j) A.role(j, 'compare')
          t.step('swap', i === j ? `i moves to ${i}; a[${i}] is already in place.` : `i moves to ${i}; swap a[${i}] and a[${j}]. The zone grows to a[0..${i}].`, { pivot: p, i, j })
        } else {
          t.step('cmp', `a[${j}] = ${a[j]} > pivot ${p}: leave it; it stays right of the zone.`, { pivot: p, i, j })
        }
      }
      ;[a[i + 1], a[n - 1]] = [a[n - 1], a[i + 1]]
      A.swap(i + 1, n - 1)
      A.clear().ptr('i', null).ptr('j', null).role(i + 1, 'done').range(zone())
      t.step('place', `Swap the pivot into a[${i + 1}], just after the zone. It is now in its final sorted place.`, { pivot: p, at: i + 1 })
      A.clear().role(i + 1, 'done').range([
        ...(i >= 0 ? [{ from: 0, to: i, role: 'window' as const, label: '≤ pivot' }] : []),
        ...(i + 2 <= n - 1 ? [{ from: i + 2, to: n - 1, role: 'window' as const, label: '> pivot' }] : []),
      ])
      t.step('done', `Partitioned in ${n - 1} comparisons: ${i + 1} value${i + 1 === 1 ? '' : 's'} ≤ ${p} on the left, ${n - 2 - i} bigger on the right. Each side can now be sorted on its own.`, { pivot: p, at: i + 1 })
    }),
}

/* ───────────────────────── Hoare partition ───────────────────────── */

export const saHoare: Algorithm = {
  id: 'sa-hoare',
  title: 'Hoare partition: two pointers walk towards each other',
  blurb: 'i stops at a value ≥ pivot, j stops at a value ≤ pivot; swap them and continue. When the pointers cross, everything up to j is ≤ pivot and everything after is ≥ pivot. About three times fewer swaps than Lomuto.',
  legend: { compare: 'where i and j stopped', window: 'finished sides' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '5 3 8 4 9 1 6 2 7', maxLen: 9 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 20)) }),
  code: {
    pseudo: `
function hoare(a, lo, hi)
  p ← a[lo]; i ← lo − 1; j ← hi + 1
  loop
    do i ← i + 1 while a[i] < p
    do j ← j − 1 while a[j] > p                      // @stop
    if i ≥ j: return j                               // @cross
    swap a[i], a[j]                                  // @swap
// a[lo..j] ≤ p ≤ a[j + 1..hi]                       // @done`,
    cpp: `
int hoare(vector<int>& a, int lo, int hi) {
    int p = a[lo], i = lo - 1, j = hi + 1;
    while (true) {
        do i++; while (a[i] < p);
        do j--; while (a[j] > p);                      // @stop
        if (i >= j) return j;                          // @cross
        swap(a[i], a[j]);                              // @swap
    }
}                                                      // @done`,
    java: `
static int hoare(int[] a, int lo, int hi) {
    int p = a[lo], i = lo - 1, j = hi + 1;
    while (true) {
        do i++; while (a[i] < p);
        do j--; while (a[j] > p);                      // @stop
        if (i >= j) return j;                          // @cross
        int t = a[i]; a[i] = a[j]; a[j] = t;           // @swap
    }
}                                                      // @done`,
    python: `
def hoare(a, lo, hi):
    p, i, j = a[lo], lo - 1, hi + 1
    while True:
        i += 1
        while a[i] < p: i += 1
        j -= 1
        while a[j] > p: j -= 1                        # @stop
        if i >= j: return j                           # @cross
        a[i], a[j] = a[j], a[i]                       # @swap
# a[lo..j] <= p <= a[j+1..hi]                         # @done`,
    js: `
function hoare(a, lo, hi) {
  const p = a[lo];
  let i = lo - 1, j = hi + 1;
  while (true) {
    do i++; while (a[i] < p);
    do j--; while (a[j] > p);                          // @stop
    if (i >= j) return j;                              // @cross
    [a[i], a[j]] = [a[j], a[i]];                       // @swap
  }
}                                                      // @done`,
    c: `
int hoare(int *a, int lo, int hi) {
    int p = a[lo], i = lo - 1, j = hi + 1;
    for (;;) {
        do i++; while (a[i] < p);
        do j--; while (a[j] > p);                      // @stop
        if (i >= j) return j;                          // @cross
        int t = a[i]; a[i] = a[j]; a[j] = t;           // @swap
    }
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 9, 0, 99)]
      const n = a.length
      const A = t.array('a', a, { label: 'a', bars: true })
      const p = a[0]
      let i = -1
      let j = n
      let swaps = 0
      for (;;) {
        do i++
        while (a[i] < p)
        do j--
        while (a[j] > p)
        A.clear().ptr('i', i).ptr('j', j).role(i, 'compare').role(j, 'compare')
        if (i >= j) {
          t.step('stop', `i stops at a[${i}] = ${a[i]} (≥ ${p}), j stops at a[${j}] = ${a[j]} (≤ ${p}). They have met or crossed.`, { pivot: p, i, j, swaps })
          break
        }
        t.step('stop', `i stops at a[${i}] = ${a[i]}, not smaller than the pivot ${p}; j stops at a[${j}] = ${a[j]}, not bigger. Both are on the wrong side.`, { pivot: p, i, j, swaps })
        ;[a[i], a[j]] = [a[j], a[i]]
        A.swap(i, j)
        swaps++
        A.clear().ptr('i', i).ptr('j', j).role(i, 'compare').role(j, 'compare')
        t.step('swap', `Swap them: ${a[i]} goes left, ${a[j]} goes right.`, { pivot: p, i, j, swaps })
      }
      A.clear().ptr('i', null).ptr('j', null).range([
        { from: 0, to: j, role: 'window', label: `≤ ${p}` },
        ...(j + 1 <= n - 1 ? [{ from: j + 1, to: n - 1, role: 'window' as const, label: `≥ ${p}` }] : []),
      ])
      t.step('cross', `Return j = ${j}: a[0..${j}] is ≤ ${p} and a[${j + 1}..${n - 1}] is ≥ ${p}. The pivot is not necessarily at j; quick sort recurses on a[0..j] and a[j + 1..n − 1].`, { pivot: p, split: j, swaps })
      t.step('done', `${swaps} swap${swaps === 1 ? '' : 's'}. Values equal to the pivot can land on either side, which keeps the split balanced when there are many duplicates.`, { swaps })
    }),
}

/* ───────────────────────── Quick sort ───────────────────────── */

function quickFrames(id: 'sa-quick-sort' | 'sa-quick-worst') {
  return (t: Tracer, a: number[], median3: boolean) => {
    const n = a.length
    const A = t.array('a', a, { label: 'a', bars: true })
    const fixed = new Set<number>()
    let comparisons = 0
    let maxDepth = 0
    const paint = () => {
      for (const x of fixed) A.role(x, 'done')
    }
    const rec = (lo: number, hi: number, depth: number) => {
      if (lo > hi) return
      maxDepth = Math.max(maxDepth, depth)
      if (lo === hi) {
        fixed.add(lo)
        return
      }
      if (median3) {
        const mid = (lo + hi) >> 1
        const cand = [lo, mid, hi].sort((x, y) => a[x] - a[y])
        const m = cand[1]
        A.clear().range([{ from: lo, to: hi, role: 'window', label: `depth ${depth}` }]).role(lo, 'compare').role(hi, 'compare').role(mid, 'pivot')
        paint()
        if (m !== mid) A.role(mid, 'compare').role(m, 'pivot')
        t.step('choose', `Median of three: a[${lo}] = ${a[lo]}, a[${mid}] = ${a[mid]}, a[${hi}] = ${a[hi]}. The middle value, ${a[m]}, becomes the pivot and moves to the end.`, { lo, hi, depth, comparisons })
        ;[a[m], a[hi]] = [a[hi], a[m]]
        A.swap(m, hi)
      }
      const r = lomuto(a, lo, hi, (x, y) => A.swap(x, y))
      comparisons += r.comparisons
      fixed.add(r.at)
      A.clear().range([
        ...(r.at - 1 >= lo ? [{ from: lo, to: r.at - 1, role: 'window' as const, label: `${r.at - lo}` }] : []),
        ...(r.at + 1 <= hi ? [{ from: r.at + 1, to: hi, role: 'window' as const, label: `${hi - r.at}` }] : []),
      ])
      paint()
      const left = r.at - lo
      const right = hi - r.at
      const note = id === 'sa-quick-worst' && !median3
        ? `Pivot ${a[r.at]} lands at ${r.at}. Split ${left} | ${right}${left === 0 || right === 0 ? ': one side is empty, so the problem only shrinks by one.' : '.'}`
        : `Partition a[${lo}..${hi}] around ${a[r.at]}: it lands at ${r.at}, with ${left} value${left === 1 ? '' : 's'} left and ${right} right.`
      t.step('partition', note, { lo, hi, depth, comparisons })
      rec(lo, r.at - 1, depth + 1)
      rec(r.at + 1, hi, depth + 1)
    }
    rec(0, n - 1, 0)
    A.clear().range([])
    for (let x = 0; x < n; x++) A.role(x, 'done')
    return { comparisons, maxDepth }
  }
}

export const saQuickSort: Algorithm = {
  id: 'sa-quick-sort',
  title: 'Quick sort: partition, then sort each side',
  blurb: 'Each partition puts its pivot in its final place with smaller values left and bigger values right. Recurse on the two sides. With good pivots that is log₂ n levels of O(n) work.',
  legend: { done: 'pivot in its final place', window: 'sides still to sort' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '7 2 1 8 6 3 5 4', maxLen: 9 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 30)) }),
  code: {
    pseudo: `
function quickSort(a, lo, hi)
  if lo ≥ hi: return
  p ← partition(a, lo, hi)      // pivot now final   // @partition
  quickSort(a, lo, p − 1); quickSort(a, p + 1, hi)
// every value has been a pivot or a single cell     // @done`,
    cpp: `
void quickSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);                      // @partition
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}                                                      // @done`,
    java: `
static void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);                      // @partition
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}                                                      // @done`,
    python: `
def quick_sort(a, lo, hi):
    if lo >= hi:
        return
    p = partition(a, lo, hi)                          # @partition
    quick_sort(a, lo, p - 1)
    quick_sort(a, p + 1, hi)
# every value has been a pivot or a single cell      # @done`,
    js: `
function quickSort(a, lo, hi) {
  if (lo >= hi) return;
  const p = partition(a, lo, hi);                      // @partition
  quickSort(a, lo, p - 1);
  quickSort(a, p + 1, hi);
}                                                      // @done`,
    c: `
void quick_sort(int *a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);                      // @partition
    quick_sort(a, lo, p - 1);
    quick_sort(a, p + 1, hi);
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 9, 0, 99)]
      const r = quickFrames('sa-quick-sort')(t, a, false)
      t.step('done', `Sorted with ${r.comparisons} comparisons and recursion depth ${r.maxDepth}. Quick sort sorts in place; its speed depends on how evenly the pivots split.`, { comparisons: r.comparisons, depth: r.maxDepth })
    }),
}

export const saQuickWorst: Algorithm = {
  id: 'sa-quick-worst',
  title: 'Quick sort’s worst case, and the median-of-three fix',
  blurb: 'With the last value as pivot, sorted input gives the worst split every time: n levels and n²/2 comparisons. Choosing the median of the first, middle and last values splits sorted input evenly.',
  legend: { pivot: 'chosen pivot', compare: 'candidates', done: 'final place' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '1 2 3 4 5 6 7 8', maxLen: 9 },
    { name: 'm3', label: 'Median of three (0 = off, 1 = on)', type: 'number', default: '0', min: 0, max: 1 },
  ],
  random: () => ({ arr: list(Array.from({ length: rint(6, 9) }, (_, i) => i + 1)), m3: String(rint(0, 1)) }),
  code: {
    pseudo: `
function quickSort(a, lo, hi)
  if lo ≥ hi: return
  if median of three: move median(a[lo], a[mid], a[hi]) to hi  // @choose
  p ← partition(a, lo, hi)                           // @partition
  quickSort(a, lo, p − 1); quickSort(a, p + 1, hi)
// sorted input: last pivot O(n²), median of three O(n log n)  // @done`,
    cpp: `
void quickSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;                           // median of three
    if (a[mid] < a[lo]) swap(a[mid], a[lo]);
    if (a[hi] < a[lo]) swap(a[hi], a[lo]);
    if (a[mid] < a[hi]) swap(a[mid], a[hi]);           // @choose
    int p = partition(a, lo, hi);                      // @partition
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}                                                      // @done`,
    java: `
static void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) >>> 1;
    if (a[mid] < a[lo]) swap(a, mid, lo);
    if (a[hi] < a[lo]) swap(a, hi, lo);
    if (a[mid] < a[hi]) swap(a, mid, hi);              // @choose
    int p = partition(a, lo, hi);                      // @partition
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}                                                      // @done`,
    python: `
def quick_sort(a, lo, hi):
    if lo >= hi:
        return
    mid = (lo + hi) // 2
    m = sorted([lo, mid, hi], key=lambda x: a[x])[1]
    a[m], a[hi] = a[hi], a[m]                         # @choose
    p = partition(a, lo, hi)                          # @partition
    quick_sort(a, lo, p - 1)
    quick_sort(a, p + 1, hi)
# sorted input now splits evenly                     # @done`,
    js: `
function quickSort(a, lo, hi) {
  if (lo >= hi) return;
  const mid = (lo + hi) >> 1;
  const m = [lo, mid, hi].sort((x, y) => a[x] - a[y])[1];
  [a[m], a[hi]] = [a[hi], a[m]];                       // @choose
  const p = partition(a, lo, hi);                      // @partition
  quickSort(a, lo, p - 1);
  quickSort(a, p + 1, hi);
}                                                      // @done`,
    c: `
void quick_sort(int *a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    if (a[mid] < a[lo]) swap(&a[mid], &a[lo]);
    if (a[hi] < a[lo]) swap(&a[hi], &a[lo]);
    if (a[mid] < a[hi]) swap(&a[mid], &a[hi]);         // @choose
    int p = partition(a, lo, hi);                      // @partition
    quick_sort(a, lo, p - 1);
    quick_sort(a, p + 1, hi);
}                                                      // @done`,
  },
  run: ({ arr, m3 }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 9, 0, 99)]
      const on = int(m3, 'Median of three', 0, 1) === 1
      const n = a.length
      const r = quickFrames('sa-quick-worst')(t, a, on)
      const worst = (n * (n - 1)) / 2
      t.step('done', on
        ? `Median of three: ${r.comparisons} comparisons, depth ${r.maxDepth}. Set it to 0 on the same input to see the last-value pivot.`
        : `Last-value pivot: ${r.comparisons} comparisons (the worst case is n(n − 1)/2 = ${worst}) and depth ${r.maxDepth}. Turn median of three on to compare.`, { comparisons: r.comparisons, depth: r.maxDepth })
    }),
}

/* ───────────────────────── Quickselect ───────────────────────── */

export const saQuickselect: Algorithm = {
  id: 'sa-quickselect',
  title: 'Quickselect: partition, then keep only the side that holds k',
  blurb: 'After a partition the pivot sits at its sorted index p. If p = k it is the answer; otherwise only one side can contain index k. One side per step: O(n) on average.',
  legend: { window: 'part still searched', done: 'pivot in its final place', found: 'the k-th smallest' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '9 4 7 1 8 2 6 3 5', maxLen: 9 },
    { name: 'k', label: 'k (1 = smallest)', type: 'number', default: '4', min: 1, max: 9 },
  ],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 30)), k: String(rint(1, 6)) }),
  code: {
    pseudo: `
function quickselect(a, k)               // k-th smallest, k from 0
  lo ← 0; hi ← n − 1
  loop
    p ← partition(a, lo, hi)                         // @partition
    if p = k: return a[p]                            // @found
    if k < p: hi ← p − 1                             // @left
    else: lo ← p + 1                                 // @right
// average O(n): n + n/2 + n/4 + …                   // @done`,
    cpp: `
int quickselect(vector<int>& a, int k) {
    int lo = 0, hi = a.size() - 1;
    while (true) {
        int p = partition(a, lo, hi);                  // @partition
        if (p == k) return a[p];                       // @found
        if (k < p) hi = p - 1;                         // @left
        else lo = p + 1;                               // @right
    }
}                                                      // @done`,
    java: `
static int quickselect(int[] a, int k) {
    int lo = 0, hi = a.length - 1;
    while (true) {
        int p = partition(a, lo, hi);                  // @partition
        if (p == k) return a[p];                       // @found
        if (k < p) hi = p - 1;                         // @left
        else lo = p + 1;                               // @right
    }
}                                                      // @done`,
    python: `
def quickselect(a, k):
    lo, hi = 0, len(a) - 1
    while True:
        p = partition(a, lo, hi)                      # @partition
        if p == k:
            return a[p]                               # @found
        if k < p:
            hi = p - 1                                # @left
        else:
            lo = p + 1                                # @right
# average O(n): n + n/2 + n/4 + ...                  # @done`,
    js: `
function quickselect(a, k) {
  let lo = 0, hi = a.length - 1;
  while (true) {
    const p = partition(a, lo, hi);                    // @partition
    if (p === k) return a[p];                          // @found
    if (k < p) hi = p - 1;                             // @left
    else lo = p + 1;                                   // @right
  }
}                                                      // @done`,
    c: `
int quickselect(int *a, int n, int k) {
    int lo = 0, hi = n - 1;
    for (;;) {
        int p = partition(a, lo, hi);                  // @partition
        if (p == k) return a[p];                       // @found
        if (k < p) hi = p - 1;                         // @left
        else lo = p + 1;                               // @right
    }
}                                                      // @done`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 9, 0, 99)]
      const n = a.length
      const K = int(k, 'k', 1, n) - 1
      const A = t.array('a', a, { label: 'a', bars: true })
      let lo = 0
      let hi = n - 1
      let comparisons = 0
      const fixed: number[] = []
      for (;;) {
        if (lo === hi) {
          A.clear().ptr('k', K).range([]).role(lo, 'found')
          t.step('found', `Only a[${lo}] is left, so it is the ${ord(K + 1)} smallest: ${a[lo]}.`, { k: K + 1, answer: a[lo], comparisons })
          break
        }
        const r = lomuto(a, lo, hi, (x, y) => A.swap(x, y))
        comparisons += r.comparisons
        const p = r.at
        fixed.push(p)
        A.clear().ptr('k', K).range([{ from: lo, to: hi, role: 'window', label: 'searched' }])
        for (const f of fixed) A.role(f, 'done')
        t.step('partition', `Partition a[${lo}..${hi}] around ${a[p]}: it lands at index ${p}.`, { lo, hi, p, k: K + 1, comparisons })
        if (p === K) {
          A.clear().ptr('k', K).range([]).role(p, 'found')
          t.step('found', `p = ${p} is index ${K}: the pivot ${a[p]} is the ${ord(K + 1)} smallest. The values left of it are smaller but still unsorted, and that is fine.`, { k: K + 1, answer: a[p], comparisons })
          break
        }
        if (K < p) {
          hi = p - 1
          A.clear().ptr('k', K).range([{ from: lo, to: hi, role: 'window', label: 'keep' }])
          for (const f of fixed) A.role(f, 'done')
          t.step('left', `Index ${K} < ${p}: the answer is on the left. Drop a[${p}..] for good.`, { lo, hi, k: K + 1, comparisons })
        } else {
          lo = p + 1
          A.clear().ptr('k', K).range([{ from: lo, to: hi, role: 'window', label: 'keep' }])
          for (const f of fixed) A.role(f, 'done')
          t.step('right', `Index ${K} > ${p}: the answer is on the right. Drop a[..${p}] for good.`, { lo, hi, k: K + 1, comparisons })
        }
      }
      A.clear().ptr('k', null)
      t.step('done', `${comparisons} comparisons, against about ${Math.round(n * Math.log2(n))} for sorting first. Quickselect averages O(n) because each step keeps only one side.`, { comparisons })
    }),
}

/* ───────────────────────── Three-way partition ───────────────────────── */

export const saThreeWay: Algorithm = {
  id: 'sa-three-way',
  title: 'Three-way partition: less, equal and greater in one pass',
  blurb: 'With many repeats, a two-way partition wastes work on values equal to the pivot. Keep three zones instead: < v, = v and > v. The equal zone is finished and never touched again.',
  legend: { compare: 'value being classified', window: 'zones' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '4 9 4 4 1 9 4 4 9 1', maxLen: 10 }],
  random: () => ({ arr: list(rarr(rint(7, 10), 1, 4)) }),
  code: {
    pseudo: `
function threeWay(a, lo, hi)
  v ← a[lo]; lt ← lo; i ← lo; gt ← hi
  while i ≤ gt
    if a[i] < v: swap a[lt], a[i]; lt++, i++         // @less
    else if a[i] > v: swap a[i], a[gt]; gt−−         // @greater
    else: i++                                        // @equal
// a[lo..lt−1] < v = a[lt..gt] < a[gt+1..hi]         // @done`,
    cpp: `
void threeWay(vector<int>& a, int lo, int hi, int& lt, int& gt) {
    int v = a[lo], i = lo;
    lt = lo; gt = hi;
    while (i <= gt) {
        if (a[i] < v) swap(a[lt++], a[i++]);           // @less
        else if (a[i] > v) swap(a[i], a[gt--]);        // @greater
        else i++;                                      // @equal
    }
}                                                      // @done`,
    java: `
static int[] threeWay(int[] a, int lo, int hi) {
    int v = a[lo], lt = lo, i = lo, gt = hi;
    while (i <= gt) {
        if (a[i] < v) swap(a, lt++, i++);              // @less
        else if (a[i] > v) swap(a, i, gt--);           // @greater
        else i++;                                      // @equal
    }
    return new int[] { lt, gt };                       // @done
}`,
    python: `
def three_way(a, lo, hi):
    v, lt, i, gt = a[lo], lo, lo, hi
    while i <= gt:
        if a[i] < v:
            a[lt], a[i] = a[i], a[lt]; lt += 1; i += 1  # @less
        elif a[i] > v:
            a[i], a[gt] = a[gt], a[i]; gt -= 1        # @greater
        else:
            i += 1                                    # @equal
    return lt, gt                                     # @done`,
    js: `
function threeWay(a, lo, hi) {
  const v = a[lo];
  let lt = lo, i = lo, gt = hi;
  while (i <= gt) {
    if (a[i] < v) { [a[lt], a[i]] = [a[i], a[lt]]; lt++; i++; } // @less
    else if (a[i] > v) { [a[i], a[gt]] = [a[gt], a[i]]; gt--; } // @greater
    else i++;                                          // @equal
  }
  return [lt, gt];                                     // @done
}`,
    c: `
void three_way(int *a, int lo, int hi, int *plt, int *pgt) {
    int v = a[lo], lt = lo, i = lo, gt = hi;
    while (i <= gt) {
        if (a[i] < v) { int t = a[lt]; a[lt++] = a[i]; a[i++] = t; } // @less
        else if (a[i] > v) { int t = a[i]; a[i] = a[gt]; a[gt--] = t; } // @greater
        else i++;                                      // @equal
    }
    *plt = lt; *pgt = gt;                              // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 10, 0, 99)]
      const n = a.length
      const A = t.array('a', a, { label: 'a', bars: true })
      const v = a[0]
      let lt = 0
      let i = 0
      let gt = n - 1
      const zones = () => [
        ...(lt > 0 ? [{ from: 0, to: lt - 1, role: 'window' as const, label: `< ${v}` }] : []),
        ...(i > lt ? [{ from: lt, to: i - 1, role: 'window' as const, label: `= ${v}` }] : []),
        ...(gt < n - 1 ? [{ from: gt + 1, to: n - 1, role: 'window' as const, label: `> ${v}` }] : []),
      ]
      while (i <= gt) {
        const x = a[i]
        if (x < v) {
          ;[a[lt], a[i]] = [a[i], a[lt]]
          A.swap(lt, i)
          lt++
          i++
          A.clear().ptr('lt', lt).ptr('i', i <= gt ? i : null).ptr('gt', gt).role(lt - 1, 'compare').range(zones())
          t.step('less', `${x} < ${v}: swap it to the end of the "<" zone. lt and i move on.`, { v, lt, i, gt })
        } else if (x > v) {
          ;[a[i], a[gt]] = [a[gt], a[i]]
          A.swap(i, gt)
          gt--
          A.clear().ptr('lt', lt).ptr('i', i <= gt ? i : null).ptr('gt', gt).role(gt + 1, 'compare').range(zones())
          t.step('greater', `${x} > ${v}: swap it to the front of the ">" zone; gt moves left. i stays: the value swapped in is not checked yet.`, { v, lt, i, gt })
        } else {
          i++
          A.clear().ptr('lt', lt).ptr('i', i <= gt ? i : null).ptr('gt', gt).role(i - 1, 'compare').range(zones())
          t.step('equal', `${x} = ${v}: it already sits in the "=" zone. i moves on.`, { v, lt, i, gt })
        }
      }
      A.clear().ptr('lt', null).ptr('i', null).ptr('gt', null).range(zones())
      for (let x = lt; x <= gt; x++) A.role(x, 'done')
      t.step('done', `${gt - lt + 1} copies of ${v} are in their final places at once. Quick sort only recurses on the "<" and ">" zones, so an array of all equal values takes one pass.`, { v, equal: gt - lt + 1 })
    }),
}

