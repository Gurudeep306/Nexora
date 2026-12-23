import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { int, live, nums, sortedRandom } from './algorithms1'

/*
 * Binary search, part 2: rotated sorted arrays (the minimum, searching), a
 * peak element, and binary search on the answer (integer square root,
 * shipping within D days, placing cows as far apart as possible).
 */

const rotate = (a: number[], k: number) => a.slice(k).concat(a.slice(0, k))

const distinctRotated = () => {
  const a = [...new Set(sortedRandom(rint(6, 11), 1, 60))]
  return rotate(a, rint(0, a.length - 1))
}

const checkRotated = (a: number[]) => {
  if (new Set(a).size !== a.length) throw new Error('Use different values.')
  let drops = 0
  for (let i = 0; i < a.length; i++) if (a[i] > a[(i + 1) % a.length]) drops++
  if (a.length > 1 && drops !== 1) throw new Error('Give a sorted array that has been rotated, like 4 5 6 1 2 3.')
  return a
}

/* ───────────────────────── Minimum of a rotated array ───────────────────────── */

export const bsRotatedMin: Algorithm = {
  id: 'bs-rotated-min',
  title: 'The minimum of a rotated sorted array',
  blurb: 'A sorted array was cut and its two parts swapped, like 30 40 50 10 20. Compare a[mid] with the last value: if it is bigger, mid is in the left run and the minimum is to its right; otherwise the minimum is at mid or to its left.',
  legend: { active: 'a[mid]', compare: 'a[hi]', found: 'the minimum' },
  inputs: [{ name: 'arr', label: 'A rotated sorted array (different values)', type: 'array', default: '15 18 22 27 31 3 6 9 12', maxLen: 12 }],
  random: () => ({ arr: list(distinctRotated()) }),
  code: {
    pseudo: `
lo ← 0; hi ← n − 1
while lo < hi
  mid ← lo + (hi − lo) / 2
  if a[mid] > a[hi]: lo ← mid + 1   (min is right of mid)  // @right
  else: hi ← mid                    (min is mid or left)   // @left
return a[lo]                                         // @done`,
    cpp: `
int findMin(const vector<int>& a) {
    int lo = 0, hi = a.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > a[hi]) lo = mid + 1;              // @right
        else hi = mid;                                 // @left
    }
    return a[lo];                                      // @done
}`,
    java: `
static int findMin(int[] a) {
    int lo = 0, hi = a.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > a[hi]) lo = mid + 1;              // @right
        else hi = mid;                                 // @left
    }
    return a[lo];                                      // @done
}`,
    python: `
def find_min(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] > a[hi]: lo = mid + 1               # @right
        else: hi = mid                                # @left
    return a[lo]                                      # @done`,
    js: `
function findMin(a) {
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] > a[hi]) lo = mid + 1;                  // @right
    else hi = mid;                                     // @left
  }
  return a[lo];                                        // @done
}`,
    c: `
int find_min(const int *a, int n) {
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > a[hi]) lo = mid + 1;              // @right
        else hi = mid;                                 // @left
    }
    return a[lo];                                      // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = checkRotated(nums(arr, 2, 12))
      const A = t.array('a', a, { label: 'a (rotated)', bars: true })
      let lo = 0
      let hi = a.length - 1
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2)
        live(A, lo, hi).ptr('lo', lo).ptr('hi', hi).ptr('mid', mid).role(mid, 'active').role(hi, 'compare')
        const last = a[hi]
        if (a[mid] > last) {
          lo = mid + 1
          t.step('right', `a[mid] = ${a[mid]} > a[hi] = ${last}: mid is in the higher run, so the drop (the minimum) is right of mid. lo = ${lo}.`, { lo, hi, mid })
        } else {
          hi = mid
          t.step('left', `a[mid] = ${a[mid]} ≤ a[hi] = ${last}: a[mid..hi] is sorted, so the minimum is mid or left of it. hi = ${hi}.`, { lo, hi, mid })
        }
      }
      live(A, lo, lo, 'minimum').ptr('lo', lo).ptr('hi', null).ptr('mid', null).role(lo, 'found')
      t.step('done', `lo = hi = ${lo}: the minimum is ${a[lo]}, and the array was rotated by ${lo}.`, { index: lo, min: a[lo] })
    }),
}

/* ───────────────────────── Search in a rotated array ───────────────────────── */

export const bsRotatedSearch: Algorithm = {
  id: 'bs-rotated-search',
  title: 'Search a rotated sorted array',
  blurb: 'Cut a rotated array at mid and at least one half is sorted. Check whether the target lies inside that sorted half: if yes, search there; if not, it must be in the other half.',
  legend: { active: 'a[mid]', found: 'the target', window: 'the sorted half' },
  inputs: [
    { name: 'arr', label: 'A rotated sorted array (different values)', type: 'array', default: '30 34 41 47 2 5 9 14 20 26', maxLen: 12 },
    { name: 'target', label: 'Target', type: 'number', default: '9' },
  ],
  random: () => {
    const a = distinctRotated()
    return { arr: list(a), target: String(Math.random() < 0.8 ? a[rint(0, a.length - 1)] : rint(1, 60)) }
  },
  code: {
    pseudo: `
lo ← 0; hi ← n − 1
while lo ≤ hi
  mid ← lo + (hi − lo) / 2
  if a[mid] = x: return mid                          // @found
  if a[lo] ≤ a[mid]:                 (left half sorted)
    if a[lo] ≤ x < a[mid]: hi ← mid − 1 else lo ← mid + 1  // @lefthalf
  else:                              (right half sorted)
    if a[mid] < x ≤ a[hi]: lo ← mid + 1 else hi ← mid − 1  // @righthalf
return −1                                            // @missing`,
    cpp: `
int searchRotated(const vector<int>& a, int x) {
    int lo = 0, hi = a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;                   // @found
        if (a[lo] <= a[mid]) {
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;  // @lefthalf
        } else {
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;  // @righthalf
        }
    }
    return -1;                                         // @missing
}`,
    java: `
static int searchRotated(int[] a, int x) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;                   // @found
        if (a[lo] <= a[mid]) {
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;  // @lefthalf
        } else {
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;  // @righthalf
        }
    }
    return -1;                                         // @missing
}`,
    python: `
def search_rotated(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid                    # @found
        if a[lo] <= a[mid]:
            if a[lo] <= x < a[mid]: hi = mid - 1      # @lefthalf
            else: lo = mid + 1
        else:
            if a[mid] < x <= a[hi]: lo = mid + 1      # @righthalf
            else: hi = mid - 1
    return -1                                         # @missing`,
    js: `
function searchRotated(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === x) return mid;                      // @found
    if (a[lo] <= a[mid]) {
      if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;  // @lefthalf
    } else {
      if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;  // @righthalf
    }
  }
  return -1;                                           // @missing
}`,
    c: `
int search_rotated(const int *a, int n, int x) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;                   // @found
        if (a[lo] <= a[mid]) {
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;  // @lefthalf
        } else {
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;  // @righthalf
        }
    }
    return -1;                                         // @missing
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = checkRotated(nums(arr, 2, 12))
      const x = int(target, 'The target', -99, 99)
      const A = t.array('a', a, { label: 'a (rotated)', bars: true })
      let lo = 0
      let hi = a.length - 1
      while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2)
        if (a[mid] === x) {
          live(A, lo, hi).range([]).ptr('lo', null).ptr('hi', null).ptr('mid', mid).role(mid, 'found')
          t.step('found', `a[${mid}] = ${x}: found.`, { index: mid })
          return
        }
        live(A, lo, hi).ptr('lo', lo).ptr('hi', hi).ptr('mid', mid).role(mid, 'active')
        if (a[lo] <= a[mid]) {
          const inside = a[lo] <= x && x < a[mid]
          A.range([{ from: lo, to: mid, role: 'window', label: 'sorted' }])
          t.step('lefthalf', `a[${lo}..${mid}] = ${a[lo]}..${a[mid]} is sorted. ${x} is ${inside ? '' : 'not '}inside it, so search the ${inside ? 'left' : 'right'} side.`, { lo, hi, mid })
          if (inside) hi = mid - 1
          else lo = mid + 1
        } else {
          const inside = a[mid] < x && x <= a[hi]
          A.range([{ from: mid, to: hi, role: 'window', label: 'sorted' }])
          t.step('righthalf', `a[${mid}..${hi}] = ${a[mid]}..${a[hi]} is sorted. ${x} is ${inside ? '' : 'not '}inside it, so search the ${inside ? 'right' : 'left'} side.`, { lo, hi, mid })
          if (inside) lo = mid + 1
          else hi = mid - 1
        }
      }
      A.clear().range([]).ptr('lo', null).ptr('hi', null).ptr('mid', null)
      for (let i = 0; i < a.length; i++) A.role(i, 'dim')
      t.step('missing', `The search space is empty: ${x} is not in the array.`, { index: -1 })
    }),
}

/* ───────────────────────── A peak element ───────────────────────── */

export const bsPeak: Algorithm = {
  id: 'bs-peak',
  title: 'Find a peak by walking uphill',
  blurb: 'A peak is bigger than its neighbours. Compare a[mid] with a[mid + 1]: if the right one is bigger, the slope goes up to the right, and a peak must exist there. Otherwise a peak is at mid or to its left. The array is not sorted at all.',
  legend: { active: 'a[mid]', compare: 'a[mid + 1]', found: 'a peak' },
  inputs: [{ name: 'arr', label: 'Values (neighbours differ)', type: 'array', default: '1 3 2 4 6 9 7 5 8', maxLen: 12 }],
  random: () => {
    const a = [rint(1, 20)]
    while (a.length < rint(6, 12)) {
      let x = rint(1, 20)
      while (x === a[a.length - 1]) x = rint(1, 20)
      a.push(x)
    }
    return { arr: list(a) }
  },
  code: {
    pseudo: `
lo ← 0; hi ← n − 1
while lo < hi
  mid ← lo + (hi − lo) / 2
  if a[mid] < a[mid + 1]: lo ← mid + 1   (uphill to the right)  // @up
  else: hi ← mid                         (a peak at mid or left) // @down
return lo                                            // @done`,
    cpp: `
int findPeak(const vector<int>& a) {
    int lo = 0, hi = a.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1;         // @up
        else hi = mid;                                 // @down
    }
    return lo;                                         // @done
}`,
    java: `
static int findPeak(int[] a) {
    int lo = 0, hi = a.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1;         // @up
        else hi = mid;                                 // @down
    }
    return lo;                                         // @done
}`,
    python: `
def find_peak(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < a[mid + 1]: lo = mid + 1          # @up
        else: hi = mid                                # @down
    return lo                                         # @done`,
    js: `
function findPeak(a) {
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] < a[mid + 1]) lo = mid + 1;             // @up
    else hi = mid;                                     // @down
  }
  return lo;                                           // @done
}`,
    c: `
int find_peak(const int *a, int n) {
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1;         // @up
        else hi = mid;                                 // @down
    }
    return lo;                                         // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 1, 12)
      for (let i = 1; i < a.length; i++) if (a[i] === a[i - 1]) throw new Error('Neighbouring values must differ.')
      const A = t.array('a', a, { label: 'a', bars: true })
      let lo = 0
      let hi = a.length - 1
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2)
        live(A, lo, hi).ptr('lo', lo).ptr('hi', hi).ptr('mid', mid).role(mid, 'active').role(mid + 1, 'compare')
        if (a[mid] < a[mid + 1]) {
          lo = mid + 1
          t.step('up', `a[mid] = ${a[mid]} < a[mid + 1] = ${a[mid + 1]}: uphill to the right. Keep climbing and you must reach a peak in a[${lo}..${hi}].`, { lo, hi, mid })
        } else {
          hi = mid
          t.step('down', `a[mid] = ${a[mid]} > a[mid + 1] = ${a[mid + 1]}: downhill to the right, so a peak is at mid or left of it. hi = ${hi}.`, { lo, hi, mid })
        }
      }
      live(A, lo, lo, 'peak').ptr('lo', lo).ptr('hi', null).ptr('mid', null).role(lo, 'found')
      t.step('done', `lo = hi = ${lo}: a[${lo}] = ${a[lo]} is a peak, bigger than ${lo > 0 ? `${a[lo - 1]} on its left` : 'the left edge'} and ${lo < a.length - 1 ? `${a[lo + 1]} on its right` : 'the right edge'}. Other peaks may exist; one is enough.`, { index: lo })
    }),
}

/* ───────────────────────── Search on the answer: square root ───────────────────────── */

export const bsSqrt: Algorithm = {
  id: 'bs-sqrt',
  title: 'Integer square root: binary search on the answer',
  blurb: 'There is no array here. The candidates 0, 1, 2, … are "sorted" by the question "is r² ≤ x?", which is yes up to the answer and no after it. Binary search finds the last yes.',
  legend: { active: 'candidate r', done: 'r² ≤ x', dim: 'r² > x', found: '⌊√x⌋' },
  inputs: [{ name: 'x', label: 'x (0 to 200)', type: 'number', default: '90', min: 0, max: 200 }],
  random: () => ({ x: String(rint(0, 200)) }),
  code: {
    pseudo: `
lo ← 0; hi ← x            // the answer is in [lo, hi]
while lo < hi
  mid ← lo + (hi − lo + 1) / 2     (round up)
  if mid · mid ≤ x: lo ← mid       (mid works)       // @yes
  else: hi ← mid − 1               (too big)         // @no
return lo                                            // @done`,
    cpp: `
long long isqrt(long long x) {
    long long lo = 0, hi = x;
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2;        // round up, or lo = mid loops
        if (mid <= x / mid) lo = mid;                  // @yes
        else hi = mid - 1;                             // @no
    }
    return lo;                                         // @done
}`,
    java: `
static long isqrt(long x) {
    long lo = 0, hi = x;
    while (lo < hi) {
        long mid = lo + (hi - lo + 1) / 2;
        if (mid <= x / mid) lo = mid;                  // @yes
        else hi = mid - 1;                             // @no
    }
    return lo;                                         // @done
}`,
    python: `
def isqrt(x):
    lo, hi = 0, x
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if mid * mid <= x: lo = mid                   # @yes
        else: hi = mid - 1                            # @no
    return lo                                         # @done`,
    js: `
function isqrt(x) {
  let lo = 0, hi = x;
  while (lo < hi) {
    const mid = lo + Math.ceil((hi - lo) / 2);
    if (mid * mid <= x) lo = mid;                      // @yes
    else hi = mid - 1;                                 // @no
  }
  return lo;                                           // @done
}`,
    c: `
long long isqrt(long long x) {
    long long lo = 0, hi = x;
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2;
        if (mid <= x / mid) lo = mid;                  // @yes
        else hi = mid - 1;                             // @no
    }
    return lo;                                         // @done
}`,
  },
  run: ({ x: xs }) =>
    trace((t) => {
      const x = int(xs, 'x', 0, 200)
      const top = Math.min(x, 15)
      const A = t.array('r', Array.from({ length: top + 1 }, (_, i) => i), { label: x > 15 ? 'candidates r = 0 … 15 (r ≥ 15 is already too big)' : `candidates r = 0 … ${x}`, dense: true })
      let lo = 0
      let hi = top
      const show = () => {
        A.clear().range(lo <= hi ? [{ from: lo, to: hi, role: 'window', label: 'answer is here' }] : [])
        for (let i = 0; i < lo; i++) A.role(i, 'done')
        for (let i = hi + 1; i <= top; i++) A.role(i, 'dim')
      }
      if (x > 15) {
        show()
        t.step('no', `Start with lo = 0 and hi = x = ${x}. Every r ≥ 15 has r² ≥ 225 > ${x}, so only 0 … 14 can be the answer.`, { lo: 0, hi: x })
        hi = 14
      }
      while (lo < hi) {
        const mid = lo + Math.ceil((hi - lo) / 2)
        show()
        A.role(mid, 'active')
        if (mid * mid <= x) {
          lo = mid
          t.step('yes', `${mid}² = ${mid * mid} ≤ ${x}: ${mid} works, and so does everything below it. lo = ${mid}.`, { lo, hi, mid })
        } else {
          hi = mid - 1
          t.step('no', `${mid}² = ${mid * mid} > ${x}: ${mid} is too big, and so is everything above it. hi = ${hi}.`, { lo, hi, mid })
        }
      }
      show()
      A.role(lo, 'found')
      t.step('done', `lo = hi = ${lo}: ⌊√${x}⌋ = ${lo}, since ${lo}² = ${lo * lo} ≤ ${x} < ${(lo + 1) * (lo + 1)} = ${lo + 1}². Each step halved the candidates.`, { answer: lo })
    }),
}

/* ───────────────────────── Search on the answer: shipping ───────────────────────── */

function daysNeeded(w: number[], cap: number) {
  let days = 1
  let load = 0
  const dayOf: number[] = []
  for (const x of w) {
    if (load + x > cap) {
      days++
      load = 0
    }
    load += x
    dayOf.push(days)
  }
  return { days, dayOf }
}

export const bsShip: Algorithm = {
  id: 'bs-ship',
  title: 'Ship within D days: search the capacity',
  blurb: 'Packages leave in order; each day the truck carries as many as fit in its capacity. A bigger truck never needs more days, so "can capacity c finish in D days?" is no, no, …, yes, yes. Binary search finds the smallest yes.',
  legend: { window: 'one day’s load', found: 'the answer' },
  inputs: [
    { name: 'arr', label: 'Package weights', type: 'array', default: '3 2 2 4 1 4 6 2', maxLen: 10 },
    { name: 'd', label: 'Days D', type: 'number', default: '3', min: 1, max: 10 },
  ],
  random: () => {
    const w = rarr(rint(5, 10), 1, 9)
    return { arr: list(w), d: String(rint(2, Math.min(5, w.length))) }
  },
  code: {
    pseudo: `
lo ← max(w); hi ← sum(w)    // capacity lo might work; hi always works
while lo < hi
  c ← lo + (hi − lo) / 2
  if days(c) ≤ D: hi ← c          (c works: try smaller)   // @fits
  else: lo ← c + 1                (too small)              // @short
return lo                                            // @done`,
    cpp: `
int days(const vector<int>& w, int cap) {
    int d = 1, load = 0;
    for (int x : w) { if (load + x > cap) { d++; load = 0; } load += x; }
    return d;
}
int shipWithin(const vector<int>& w, int D) {
    int lo = *max_element(w.begin(), w.end()), hi = accumulate(w.begin(), w.end(), 0);
    while (lo < hi) {
        int c = lo + (hi - lo) / 2;
        if (days(w, c) <= D) hi = c;                   // @fits
        else lo = c + 1;                               // @short
    }
    return lo;                                         // @done
}`,
    java: `
static int days(int[] w, int cap) {
    int d = 1, load = 0;
    for (int x : w) { if (load + x > cap) { d++; load = 0; } load += x; }
    return d;
}
static int shipWithin(int[] w, int D) {
    int lo = 0, hi = 0;
    for (int x : w) { lo = Math.max(lo, x); hi += x; }
    while (lo < hi) {
        int c = lo + (hi - lo) / 2;
        if (days(w, c) <= D) hi = c;                   // @fits
        else lo = c + 1;                               // @short
    }
    return lo;                                         // @done
}`,
    python: `
def days(w, cap):
    d, load = 1, 0
    for x in w:
        if load + x > cap: d, load = d + 1, 0
        load += x
    return d

def ship_within(w, D):
    lo, hi = max(w), sum(w)
    while lo < hi:
        c = (lo + hi) // 2
        if days(w, c) <= D: hi = c                    # @fits
        else: lo = c + 1                              # @short
    return lo                                         # @done`,
    js: `
function days(w, cap) {
  let d = 1, load = 0;
  for (const x of w) { if (load + x > cap) { d++; load = 0; } load += x; }
  return d;
}
function shipWithin(w, D) {
  let lo = Math.max(...w), hi = w.reduce((s, x) => s + x, 0);
  while (lo < hi) {
    const c = (lo + hi) >> 1;
    if (days(w, c) <= D) hi = c;                       // @fits
    else lo = c + 1;                                   // @short
  }
  return lo;                                           // @done
}`,
    c: `
int days(const int *w, int n, int cap) {
    int d = 1, load = 0;
    for (int i = 0; i < n; i++) { if (load + w[i] > cap) { d++; load = 0; } load += w[i]; }
    return d;
}
int ship_within(const int *w, int n, int D) {
    int lo = 0, hi = 0;
    for (int i = 0; i < n; i++) { if (w[i] > lo) lo = w[i]; hi += w[i]; }
    while (lo < hi) {
        int c = lo + (hi - lo) / 2;
        if (days(w, n, c) <= D) hi = c;                // @fits
        else lo = c + 1;                               // @short
    }
    return lo;                                         // @done
}`,
  },
  run: ({ arr, d }) =>
    trace((t) => {
      const w = nums(arr, 1, 10, 1, 50)
      const D = int(d, 'D', 1, 10)
      const A = t.array('w', w, { label: 'packages, in order' })
      let lo = Math.max(...w)
      let hi = w.reduce((s, x) => s + x, 0)
      const groups = (dayOf: number[]) => {
        const rs: { from: number; to: number; role: 'window'; label: string }[] = []
        let s = 0
        for (let i = 1; i <= dayOf.length; i++) {
          if (i === dayOf.length || dayOf[i] !== dayOf[s]) {
            rs.push({ from: s, to: i - 1, role: 'window', label: `day ${dayOf[s]}` })
            s = i
          }
        }
        return rs
      }
      while (lo < hi) {
        const c = lo + Math.floor((hi - lo) / 2)
        const { days, dayOf } = daysNeeded(w, c)
        A.clear().range(groups(dayOf))
        if (days <= D) {
          t.step('fits', `Capacity range ${lo}..${hi}; try c = ${c}: it needs ${days} day${days === 1 ? '' : 's'} ≤ ${D}. It works, so the answer is ${c} or smaller: hi = ${c}.`, { lo, hi: c, c, days })
          hi = c
        } else {
          t.step('short', `Capacity range ${lo}..${hi}; try c = ${c}: it needs ${days} days > ${D}. Too small, and so is anything smaller: lo = ${c + 1}.`, { lo: c + 1, hi, c, days })
          lo = c + 1
        }
      }
      const { days, dayOf } = daysNeeded(w, lo)
      A.clear().range(groups(dayOf))
      t.step('done', `lo = hi = ${lo}: the smallest capacity that ships everything in ${D} days (it uses ${days}). Each test costs O(n), and there are about log₂(sum) tests.`, { answer: lo })
    }),
}

/* ───────────────────────── Search on the answer: aggressive cows ───────────────────────── */

function place(pos: number[], gap: number) {
  const chosen = [0]
  let last = pos[0]
  for (let i = 1; i < pos.length; i++) {
    if (pos[i] - last >= gap) {
      chosen.push(i)
      last = pos[i]
    }
  }
  return chosen
}

export const bsCows: Algorithm = {
  id: 'bs-cows',
  title: 'Place k cows as far apart as possible',
  blurb: 'Stalls stand at sorted positions. Can every pair of k cows be at least g apart? Place greedily from the left and see. A smaller g is always easier, so the answers are yes, yes, …, no: binary search finds the largest yes.',
  legend: { found: 'a stall with a cow' },
  inputs: [
    { name: 'arr', label: 'Stall positions', type: 'array', default: '1 2 4 8 9 12 15', maxLen: 10 },
    { name: 'k', label: 'Cows k', type: 'number', default: '3', min: 2, max: 10 },
  ],
  random: () => {
    const p = [...new Set(sortedRandom(rint(5, 10), 0, 40))]
    return { arr: list(p), k: String(rint(2, Math.min(4, p.length))) }
  },
  code: {
    pseudo: `
sort(pos)
lo ← 1; hi ← pos[n−1] − pos[0]    // the answer is in [lo, hi]
while lo < hi
  g ← lo + (hi − lo + 1) / 2       (round up)
  if greedy places k cows with gap ≥ g: lo ← g        // @yes
  else: hi ← g − 1                                    // @no
return lo                                            // @done`,
    cpp: `
bool fits(const vector<int>& p, int k, int g) {
    int cnt = 1, last = p[0];
    for (int x : p) if (x - last >= g) { cnt++; last = x; }
    return cnt >= k;
}
int largestGap(vector<int> p, int k) {
    sort(p.begin(), p.end());
    int lo = 1, hi = p.back() - p[0];
    while (lo < hi) {
        int g = lo + (hi - lo + 1) / 2;
        if (fits(p, k, g)) lo = g;                     // @yes
        else hi = g - 1;                               // @no
    }
    return lo;                                         // @done
}`,
    java: `
static boolean fits(int[] p, int k, int g) {
    int cnt = 1, last = p[0];
    for (int x : p) if (x - last >= g) { cnt++; last = x; }
    return cnt >= k;
}
static int largestGap(int[] p, int k) {
    Arrays.sort(p);
    int lo = 1, hi = p[p.length - 1] - p[0];
    while (lo < hi) {
        int g = lo + (hi - lo + 1) / 2;
        if (fits(p, k, g)) lo = g;                     // @yes
        else hi = g - 1;                               // @no
    }
    return lo;                                         // @done
}`,
    python: `
def fits(p, k, g):
    cnt, last = 1, p[0]
    for x in p:
        if x - last >= g: cnt, last = cnt + 1, x
    return cnt >= k

def largest_gap(p, k):
    p = sorted(p)
    lo, hi = 1, p[-1] - p[0]
    while lo < hi:
        g = (lo + hi + 1) // 2
        if fits(p, k, g): lo = g                      # @yes
        else: hi = g - 1                              # @no
    return lo                                         # @done`,
    js: `
function fits(p, k, g) {
  let cnt = 1, last = p[0];
  for (const x of p) if (x - last >= g) { cnt++; last = x; }
  return cnt >= k;
}
function largestGap(p, k) {
  p = [...p].sort((x, y) => x - y);
  let lo = 1, hi = p[p.length - 1] - p[0];
  while (lo < hi) {
    const g = lo + Math.ceil((hi - lo) / 2);
    if (fits(p, k, g)) lo = g;                         // @yes
    else hi = g - 1;                                   // @no
  }
  return lo;                                           // @done
}`,
    c: `
int fits(const int *p, int n, int k, int g) {
    int cnt = 1, last = p[0];
    for (int i = 1; i < n; i++) if (p[i] - last >= g) { cnt++; last = p[i]; }
    return cnt >= k;
}
int largest_gap(int *p, int n, int k) {         /* p sorted */
    int lo = 1, hi = p[n - 1] - p[0];
    while (lo < hi) {
        int g = lo + (hi - lo + 1) / 2;
        if (fits(p, n, k, g)) lo = g;                  // @yes
        else hi = g - 1;                               // @no
    }
    return lo;                                         // @done
}`,
  },
  run: ({ arr, k: ks }) =>
    trace((t) => {
      const p = [...nums(arr, 2, 10, 0, 99)].sort((x, y) => x - y)
      if (new Set(p).size !== p.length) throw new Error('Stall positions must be different.')
      const k = int(ks, 'k', 2, p.length)
      const A = t.array('p', p, { label: 'stall positions (sorted)' })
      let lo = 1
      let hi = p[p.length - 1] - p[0]
      const show = (chosen: number[]) => {
        A.clear()
        for (const i of chosen) A.role(i, 'found')
      }
      while (lo < hi) {
        const g = lo + Math.ceil((hi - lo) / 2)
        const chosen = place(p, g)
        show(chosen.slice(0, Math.max(k, chosen.length)))
        if (chosen.length >= k) {
          t.step('yes', `Gap range ${lo}..${hi}; try g = ${g}: placing from the left fits ${chosen.length} cow${chosen.length === 1 ? '' : 's'} ≥ ${k}. A gap of ${g} works: lo = ${g}.`, { lo: g, hi, g, placed: chosen.length })
          lo = g
        } else {
          t.step('no', `Gap range ${lo}..${hi}; try g = ${g}: only ${chosen.length} cow${chosen.length === 1 ? '' : 's'} fit. Too greedy: hi = ${g - 1}.`, { lo, hi: g - 1, g, placed: chosen.length })
          hi = g - 1
        }
      }
      show(place(p, lo).slice(0, k))
      t.step('done', `lo = hi = ${lo}: the largest possible smallest gap for ${k} cows. Placing each cow at the first stall far enough away is never worse than any other choice.`, { answer: lo })
    }),
}
