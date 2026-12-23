import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Elementary sorts, part 1: why sorted data helps (equal values side by side,
 * checking order), bubble sort (one pass, the full sort with an early exit,
 * swaps = inversions) and selection sort (the full sort, the k smallest).
 */

export const nums = (v: unknown, lo = 2, hi = 10, min = -99, max = 99) => {
  const a = v as number[]
  if (!Array.isArray(a) || a.length < lo || a.length > hi) throw new Error(`Give ${lo} to ${hi} numbers.`)
  if (a.some((x) => !Number.isInteger(x) || x < min || x > max)) throw new Error(`Use whole numbers between ${min} and ${max}.`)
  return a
}

export const int = (v: unknown, name: string, lo: number, hi: number) => {
  const x = Number(v)
  if (!Number.isInteger(x) || x < lo || x > hi) throw new Error(`${name} must be a whole number from ${lo} to ${hi}.`)
  return x
}

/** Pairs (i, j) with i < j and a[i] > a[j]: how far the array is from sorted. */
export const inversions = (a: number[]) => {
  let c = 0
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) c++
  return c
}

type Arr = { role: (i: number, r: 'done' | null) => unknown }
/** Re-mark the cells already in their final place (clear() wipes roles every step). */
const settle = (A: Arr, from: number, to: number) => {
  for (let i = from; i <= to; i++) A.role(i, 'done')
}

/* ───────────────────────── Why sort: equal values sit together ───────────────────────── */

export const sbDupes: Algorithm = {
  id: 'sb-dupes',
  title: 'After sorting, equal values sit side by side',
  blurb: 'Unsorted, finding repeats means comparing every pair. Sorted, each value only needs a look at its left neighbour: one pass counts the distinct values.',
  legend: { compare: 'neighbours compared', active: 'a repeat' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '7 3 9 3 1 7 4 9 7', maxLen: 10 }],
  random: () => ({ arr: list(rarr(rint(6, 10), 1, 6)) }),
  code: {
    pseudo: `
function countDistinct(a)
  // unsorted: equal values can be anywhere            // @start
  sort(a)                                             // @sort
  distinct ← 1
  for i ← 1 to n − 1
    if a[i] = a[i − 1]: it repeats, skip              // @dup
    else distinct ← distinct + 1                      // @new
  return distinct                                     // @done`,
    cpp: `
int countDistinct(vector<int> a) {
    // unsorted: equal values can be anywhere           // @start
    sort(a.begin(), a.end());                          // @sort
    int distinct = 1;
    for (int i = 1; i < (int)a.size(); i++) {
        if (a[i] == a[i - 1]) continue;                // @dup
        distinct++;                                    // @new
    }
    return distinct;                                   // @done
}`,
    java: `
static int countDistinct(int[] a) {
    // unsorted: equal values can be anywhere           // @start
    Arrays.sort(a);                                    // @sort
    int distinct = 1;
    for (int i = 1; i < a.length; i++) {
        if (a[i] == a[i - 1]) continue;                // @dup
        distinct++;                                    // @new
    }
    return distinct;                                   // @done
}`,
    python: `
def count_distinct(a):
    # unsorted: equal values can be anywhere          # @start
    a = sorted(a)                                     # @sort
    distinct = 1
    for i in range(1, len(a)):
        if a[i] == a[i - 1]:
            continue                                  # @dup
        distinct += 1                                 # @new
    return distinct                                   # @done`,
    js: `
function countDistinct(a) {
  // unsorted: equal values can be anywhere             // @start
  a = [...a].sort((x, y) => x - y);                    // @sort
  let distinct = 1;
  for (let i = 1; i < a.length; i++) {
    if (a[i] === a[i - 1]) continue;                   // @dup
    distinct++;                                        // @new
  }
  return distinct;                                     // @done
}`,
    c: `
int count_distinct(int *a, int n) {
    // unsorted: equal values can be anywhere           // @start
    qsort(a, n, sizeof(int), cmp_int);                 // @sort
    int distinct = 1;
    for (int i = 1; i < n; i++) {
        if (a[i] == a[i - 1]) continue;                // @dup
        distinct++;                                    // @new
    }
    return distinct;                                   // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 10)
      const n = a.length
      const A = t.array('a', a, { label: 'a' })
      t.step('start', `Unsorted, the copies of a value can be anywhere. Checking every pair for repeats would take n(n − 1)/2 = ${(n * (n - 1)) / 2} comparisons.`, { n, 'pair checks': (n * (n - 1)) / 2 })
      const s = [...a].sort((x, y) => x - y)
      // Move each cell to its sorted place, keeping identities so the values glide.
      const cells = A.cells.map((c) => c)
      const order = cells.map((c, i) => ({ c, v: a[i], i })).sort((x, y) => x.v - y.v || x.i - y.i)
      order.forEach((o, k) => (A.cells[k] = o.c))
      t.step('sort', `Sorted: ${s.join(' ')}. Every copy of a value now sits right next to the others.`, { n })
      let distinct = 1
      let checks = 0
      for (let i = 1; i < n; i++) {
        checks++
        A.clear().ptr('i', i)
        if (s[i] === s[i - 1]) {
          A.role(i - 1, 'compare').role(i, 'active')
          t.step('dup', `a[${i}] = ${s[i]} equals its left neighbour: a repeat, not a new value.`, { i, distinct, checks })
        } else {
          distinct++
          A.role(i - 1, 'compare').role(i, 'compare')
          t.step('new', `a[${i}] = ${s[i]} differs from a[${i - 1}] = ${s[i - 1]}: a new value. distinct = ${distinct}.`, { i, distinct, checks })
        }
      }
      A.clear().ptr('i', null)
      t.step('done', `${distinct} distinct value${distinct === 1 ? '' : 's'} with ${checks} neighbour checks, against ${(n * (n - 1)) / 2} pair checks unsorted.`, { distinct, checks })
    }),
}

/* ───────────────────────── Is it sorted? ───────────────────────── */

export const sbIsSorted: Algorithm = {
  id: 'sb-is-sorted',
  title: 'Is the array sorted? Check each neighbour pair once',
  blurb: 'An array is sorted when every value is at most the one after it. n − 1 neighbour checks decide it, and the first pair out of order ends the search.',
  legend: { compare: 'pair being checked', removed: 'pair out of order' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '2 4 4 7 9 8 11', maxLen: 10 }],
  random: () => {
    const a = rarr(rint(5, 9), 1, 20).sort((x, y) => x - y)
    if (rint(0, 1)) {
      const i = rint(0, a.length - 2)
      ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
    }
    return { arr: list(a) }
  },
  code: {
    pseudo: `
function isSorted(a)
  for i ← 1 to n − 1
    compare a[i − 1] and a[i]                        // @check
    if a[i − 1] > a[i]: return false                 // @descent
  return true                                        // @done`,
    cpp: `
bool isSorted(const vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        bool ok = a[i - 1] <= a[i];                    // @check
        if (!ok) return false;                         // @descent
    }
    return true;                                       // @done
}`,
    java: `
static boolean isSorted(int[] a) {
    for (int i = 1; i < a.length; i++) {
        boolean ok = a[i - 1] <= a[i];                 // @check
        if (!ok) return false;                         // @descent
    }
    return true;                                       // @done
}`,
    python: `
def is_sorted(a):
    for i in range(1, len(a)):
        ok = a[i - 1] <= a[i]                         # @check
        if not ok:
            return False                              # @descent
    return True                                       # @done`,
    js: `
function isSorted(a) {
  for (let i = 1; i < a.length; i++) {
    const ok = a[i - 1] <= a[i];                       // @check
    if (!ok) return false;                             // @descent
  }
  return true;                                         // @done
}`,
    c: `
int is_sorted(const int *a, int n) {
    for (int i = 1; i < n; i++) {
        int ok = a[i - 1] <= a[i];                     // @check
        if (!ok) return 0;                             // @descent
    }
    return 1;                                          // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 10)
      const A = t.array('a', a, { label: 'a', bars: true })
      for (let i = 1; i < a.length; i++) {
        A.clear().ptr('i', i)
        if (a[i - 1] > a[i]) {
          A.role(i - 1, 'compare').role(i, 'removed')
          t.step('descent', `a[${i - 1}] = ${a[i - 1]} > a[${i}] = ${a[i]}: out of order. The array is not sorted, and nothing after this pair needs checking.`, { i, sorted: false, checks: i })
          return
        }
        A.role(i - 1, 'compare').role(i, 'compare')
        t.step('check', `a[${i - 1}] = ${a[i - 1]} ≤ a[${i}] = ${a[i]}: this pair is in order.`, { i, checks: i })
      }
      A.clear().ptr('i', null)
      settle(A, 0, a.length - 1)
      t.step('done', `All ${a.length - 1} neighbour pairs are in order, so the whole array is sorted. Equal neighbours are fine: sorted means non-decreasing.`, { sorted: true, checks: a.length - 1 })
    }),
}

/* ───────────────────────── Bubble sort: one pass ───────────────────────── */

export const sbBubblePass: Algorithm = {
  id: 'sb-bubble-pass',
  title: 'One pass of bubble sort carries the largest value to the end',
  blurb: 'Walk left to right swapping any neighbour pair out of order. The largest value is swapped along at every step, so after one pass it sits in the last cell.',
  legend: { compare: 'pair being compared', done: 'in its final place' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '5 1 4 2 8 3', maxLen: 9 }],
  random: () => ({ arr: list(rarr(rint(5, 8), 1, 20)) }),
  code: {
    pseudo: `
function bubblePass(a)
  for j ← 0 to n − 2
    compare a[j] and a[j + 1]                        // @cmp
    if a[j] > a[j + 1]: swap them                    // @swap
  // the largest value is now a[n − 1]               // @done`,
    cpp: `
void bubblePass(vector<int>& a) {
    for (int j = 0; j + 1 < (int)a.size(); j++) {
        bool out = a[j] > a[j + 1];                    // @cmp
        if (out) swap(a[j], a[j + 1]);                 // @swap
    }
    // the largest value is now a.back()               // @done
}`,
    java: `
static void bubblePass(int[] a) {
    for (int j = 0; j + 1 < a.length; j++) {
        boolean out = a[j] > a[j + 1];                 // @cmp
        if (out) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; } // @swap
    }
    // the largest value is now a[n - 1]               // @done
}`,
    python: `
def bubble_pass(a):
    for j in range(len(a) - 1):
        out = a[j] > a[j + 1]                         # @cmp
        if out:
            a[j], a[j + 1] = a[j + 1], a[j]           # @swap
    # the largest value is now a[-1]                  # @done`,
    js: `
function bubblePass(a) {
  for (let j = 0; j + 1 < a.length; j++) {
    const out = a[j] > a[j + 1];                       // @cmp
    if (out) [a[j], a[j + 1]] = [a[j + 1], a[j]];      // @swap
  }
  // the largest value is now a[n - 1]                 // @done
}`,
    c: `
void bubble_pass(int *a, int n) {
    for (int j = 0; j + 1 < n; j++) {
        int out = a[j] > a[j + 1];                     // @cmp
        if (out) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; } // @swap
    }
    // the largest value is now a[n - 1]               // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 9)]
      const n = a.length
      const A = t.array('a', a, { label: 'a', bars: true })
      let swaps = 0
      for (let j = 0; j + 1 < n; j++) {
        A.clear().ptr('j', j).role(j, 'compare').role(j + 1, 'compare')
        if (a[j] > a[j + 1]) {
          t.step('cmp', `a[${j}] = ${a[j]} > a[${j + 1}] = ${a[j + 1]}: out of order.`, { j, swaps })
          ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
          A.swap(j, j + 1)
          swaps++
          t.step('swap', `Swap them. The larger value, ${a[j + 1]}, moves one cell right.`, { j, swaps })
        } else {
          t.step('cmp', `a[${j}] = ${a[j]} ≤ a[${j + 1}] = ${a[j + 1]}: in order, leave them.`, { j, swaps })
        }
      }
      A.clear().ptr('j', null).role(n - 1, 'done')
      t.step('done', `One pass, ${n - 1} comparisons, ${swaps} swap${swaps === 1 ? '' : 's'}. The largest value, ${a[n - 1]}, has bubbled to the last cell and never moves again.`, { comparisons: n - 1, swaps })
    }),
}

/* ───────────────────────── Bubble sort: the whole sort ───────────────────────── */

export const sbBubble: Algorithm = {
  id: 'sb-bubble',
  title: 'Bubble sort with an early exit',
  blurb: 'Pass after pass, each one fixes the largest value left. If a pass makes no swap, every neighbour pair is in order and the sort stops early.',
  legend: { compare: 'pair being compared', done: 'in its final place' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '4 1 3 2 5 6', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(5, 7), 1, 20)) }),
  code: {
    pseudo: `
function bubbleSort(a)
  for i ← 0 to n − 2
    swapped ← false
    for j ← 0 to n − 2 − i
      compare a[j] and a[j + 1]                      // @cmp
      if a[j] > a[j + 1]
        swap a[j], a[j + 1]; swapped ← true          // @swap
    a[n − 1 − i] is final                            // @pass
    if not swapped: stop, the array is sorted        // @early
  return a                                           // @done`,
    cpp: `
void bubbleSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i + 1 < n; i++) {
        bool swapped = false;
        for (int j = 0; j + 1 < n - i; j++) {
            bool out = a[j] > a[j + 1];                // @cmp
            if (out) { swap(a[j], a[j + 1]); swapped = true; } // @swap
        }
        // a[n - 1 - i] is final                       // @pass
        if (!swapped) break;                           // @early
    }
}                                                      // @done`,
    java: `
static void bubbleSort(int[] a) {
    int n = a.length;
    for (int i = 0; i + 1 < n; i++) {
        boolean swapped = false;
        for (int j = 0; j + 1 < n - i; j++) {
            boolean out = a[j] > a[j + 1];             // @cmp
            if (out) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = true; } // @swap
        }
        // a[n - 1 - i] is final                       // @pass
        if (!swapped) break;                           // @early
    }
}                                                      // @done`,
    python: `
def bubble_sort(a):
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            out = a[j] > a[j + 1]                     # @cmp
            if out:
                a[j], a[j + 1] = a[j + 1], a[j]; swapped = True  # @swap
        # a[n - 1 - i] is final                       # @pass
        if not swapped:
            break                                     # @early
    return a                                          # @done`,
    js: `
function bubbleSort(a) {
  const n = a.length;
  for (let i = 0; i + 1 < n; i++) {
    let swapped = false;
    for (let j = 0; j + 1 < n - i; j++) {
      const out = a[j] > a[j + 1];                     // @cmp
      if (out) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swapped = true; } // @swap
    }
    // a[n - 1 - i] is final                           // @pass
    if (!swapped) break;                               // @early
  }
  return a;                                            // @done
}`,
    c: `
void bubble_sort(int *a, int n) {
    for (int i = 0; i + 1 < n; i++) {
        int swapped = 0;
        for (int j = 0; j + 1 < n - i; j++) {
            int out = a[j] > a[j + 1];                 // @cmp
            if (out) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = 1; } // @swap
        }
        // a[n - 1 - i] is final                       // @pass
        if (!swapped) break;                           // @early
    }
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 8)]
      const n = a.length
      const A = t.array('a', a, { label: 'a', bars: true })
      let comparisons = 0
      let swaps = 0
      let fixedFrom = n
      for (let i = 0; i + 1 < n; i++) {
        let swapped = false
        for (let j = 0; j + 1 < n - i; j++) {
          comparisons++
          A.clear().ptr('j', j).role(j, 'compare').role(j + 1, 'compare')
          settle(A, fixedFrom, n - 1)
          if (a[j] > a[j + 1]) {
            ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
            A.swap(j, j + 1)
            swaps++
            swapped = true
            t.step('swap', `Pass ${i + 1}: ${a[j + 1]} > ${a[j]}, so swap. ${a[j + 1]} moves right.`, { pass: i + 1, j, comparisons, swaps })
          } else {
            t.step('cmp', `Pass ${i + 1}: ${a[j]} ≤ ${a[j + 1]}, in order.`, { pass: i + 1, j, comparisons, swaps })
          }
        }
        fixedFrom = n - 1 - i
        A.clear().ptr('j', null)
        if (!swapped) {
          settle(A, 0, n - 1)
          t.step('early', `Pass ${i + 1} made no swap: every neighbour pair is in order, so the array is sorted. Stop after ${i + 1} pass${i ? 'es' : ''} instead of ${n - 1}.`, { pass: i + 1, comparisons, swaps })
          t.step('done', `Sorted with ${comparisons} comparisons and ${swaps} swaps. On already sorted input the early exit makes bubble sort O(n).`, { comparisons, swaps })
          return
        }
        settle(A, fixedFrom, n - 1)
        t.step('pass', `End of pass ${i + 1}: ${a[n - 1 - i]} is in its final place. The next pass can stop one cell earlier.`, { pass: i + 1, comparisons, swaps })
      }
      A.clear()
      settle(A, 0, n - 1)
      t.step('done', `Sorted with ${comparisons} comparisons and ${swaps} swaps. In the worst case that is n(n − 1)/2 = ${(n * (n - 1)) / 2} comparisons: O(n²).`, { comparisons, swaps })
    }),
}

/* ───────────────────────── Bubble sort: every swap fixes one inversion ───────────────────────── */

export const sbInversions: Algorithm = {
  id: 'sb-inversions',
  title: 'Every bubble swap removes exactly one inversion',
  blurb: 'An inversion is a pair in the wrong order. Swapping two neighbours fixes that one pair and leaves every other pair as it was, so bubble sort makes exactly as many swaps as there are inversions.',
  legend: { compare: 'neighbours just swapped', done: 'in its final place' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '3 5 1 4 2', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(4, 7), 1, 9)) }),
  code: {
    pseudo: `
function bubbleSwaps(a)
  inv ← pairs i < j with a[i] > a[j]                 // @start
  repeat passes of bubble sort
    on each swap of a[j], a[j + 1]: inv ← inv − 1    // @swap
  // inv = 0 exactly when a is sorted                // @done`,
    cpp: `
long long bubbleSwaps(vector<int> a) {
    long long swaps = 0;                               // @start
    for (int i = 0; i + 1 < (int)a.size(); i++)
        for (int j = 0; j + 1 < (int)a.size() - i; j++)
            if (a[j] > a[j + 1]) { swap(a[j], a[j + 1]); swaps++; } // @swap
    return swaps;  // = number of inversions           // @done
}`,
    java: `
static long bubbleSwaps(int[] a) {
    long swaps = 0;                                    // @start
    for (int i = 0; i + 1 < a.length; i++)
        for (int j = 0; j + 1 < a.length - i; j++)
            if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swaps++; } // @swap
    return swaps;  // = number of inversions           // @done
}`,
    python: `
def bubble_swaps(a):
    a = a[:]; swaps = 0                               # @start
    for i in range(len(a) - 1):
        for j in range(len(a) - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]; swaps += 1  # @swap
    return swaps  # = number of inversions            # @done`,
    js: `
function bubbleSwaps(a) {
  a = [...a]; let swaps = 0;                           // @start
  for (let i = 0; i + 1 < a.length; i++)
    for (let j = 0; j + 1 < a.length - i; j++)
      if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swaps++; } // @swap
  return swaps;  // = number of inversions             // @done
}`,
    c: `
long long bubble_swaps(int *a, int n) {
    long long swaps = 0;                               // @start
    for (int i = 0; i + 1 < n; i++)
        for (int j = 0; j + 1 < n - i; j++)
            if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swaps++; } // @swap
    return swaps;  // = number of inversions           // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 8)]
      const n = a.length
      const A = t.array('a', a, { label: 'a', bars: true })
      const start = inversions(a)
      t.step('start', `${start} inversion${start === 1 ? '' : 's'}: pairs (i, j) with i < j and a[i] > a[j]. A sorted array has none.`, { inversions: start, swaps: 0 })
      let swaps = 0
      for (let i = 0; i + 1 < n; i++) {
        for (let j = 0; j + 1 < n - i; j++) {
          if (a[j] > a[j + 1]) {
            ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
            A.swap(j, j + 1)
            swaps++
            A.clear().ptr('j', j).role(j, 'compare').role(j + 1, 'compare')
            settle(A, n - i, n - 1)
            t.step('swap', `Swap ${a[j + 1]} and ${a[j]}. Only the pair (${a[j + 1]}, ${a[j]}) changes order; every other value keeps its side of both. Inversions left: ${inversions(a)}.`, { inversions: inversions(a), swaps })
          }
        }
      }
      A.clear().ptr('j', null)
      settle(A, 0, n - 1)
      t.step('done', `${swaps} swap${swaps === 1 ? '' : 's'}, exactly the ${start} inversion${start === 1 ? '' : 's'} counted at the start. Insertion sort's shifts obey the same rule.`, { inversions: 0, swaps })
    }),
}

/* ───────────────────────── Selection sort ───────────────────────── */

export const sbSelection: Algorithm = {
  id: 'sb-selection',
  title: 'Selection sort: find the smallest, put it next',
  blurb: 'Scan the unsorted part for its smallest value and swap it to the front of that part. The sorted prefix grows by one each round, with at most one swap per round.',
  legend: { compare: 'value compared with the smallest so far', active: 'smallest so far', done: 'sorted prefix' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '29 10 14 37 13', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(4, 7), 1, 50)) }),
  code: {
    pseudo: `
function selectionSort(a)
  for i ← 0 to n − 2
    m ← i
    for j ← i + 1 to n − 1
      compare a[j] with a[m]                         // @scan
      if a[j] < a[m]: m ← j                          // @newmin
    swap a[i], a[m]                                  // @swap
  return a                                           // @done`,
    cpp: `
void selectionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i + 1 < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) {
            bool smaller = a[j] < a[m];                // @scan
            if (smaller) m = j;                        // @newmin
        }
        swap(a[i], a[m]);                              // @swap
    }
}                                                      // @done`,
    java: `
static void selectionSort(int[] a) {
    int n = a.length;
    for (int i = 0; i + 1 < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) {
            boolean smaller = a[j] < a[m];             // @scan
            if (smaller) m = j;                        // @newmin
        }
        int t = a[i]; a[i] = a[m]; a[m] = t;           // @swap
    }
}                                                      // @done`,
    python: `
def selection_sort(a):
    n = len(a)
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            smaller = a[j] < a[m]                     # @scan
            if smaller:
                m = j                                 # @newmin
        a[i], a[m] = a[m], a[i]                       # @swap
    return a                                          # @done`,
    js: `
function selectionSort(a) {
  const n = a.length;
  for (let i = 0; i + 1 < n; i++) {
    let m = i;
    for (let j = i + 1; j < n; j++) {
      const smaller = a[j] < a[m];                     // @scan
      if (smaller) m = j;                              // @newmin
    }
    [a[i], a[m]] = [a[m], a[i]];                       // @swap
  }
  return a;                                            // @done
}`,
    c: `
void selection_sort(int *a, int n) {
    for (int i = 0; i + 1 < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) {
            int smaller = a[j] < a[m];                 // @scan
            if (smaller) m = j;                        // @newmin
        }
        int t = a[i]; a[i] = a[m]; a[m] = t;           // @swap
    }
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 8)]
      const n = a.length
      const A = t.array('a', a, { label: 'a', bars: true })
      let comparisons = 0
      let swaps = 0
      for (let i = 0; i + 1 < n; i++) {
        let m = i
        for (let j = i + 1; j < n; j++) {
          comparisons++
          A.clear().ptr('i', i).ptr('j', j).ptr('min', m)
          settle(A, 0, i - 1)
          if (a[j] < a[m]) {
            m = j
            A.ptr('min', m).role(m, 'active')
            t.step('newmin', `a[${j}] = ${a[j]} is smaller than the smallest so far: it becomes the new minimum.`, { i, j, min: a[m], comparisons, swaps })
          } else {
            A.role(m, 'active').role(j, 'compare')
            t.step('scan', `a[${j}] = ${a[j]} is not smaller than ${a[m]}: the minimum stays.`, { i, j, min: a[m], comparisons, swaps })
          }
        }
        A.clear().ptr('j', null).ptr('min', null)
        settle(A, 0, i - 1)
        if (m !== i) {
          ;[a[i], a[m]] = [a[m], a[i]]
          A.swap(i, m)
          swaps++
          A.role(i, 'compare').role(m, 'compare')
          t.step('swap', `Swap the minimum ${a[i]} into a[${i}]. a[0..${i}] now holds the ${i + 1} smallest values, in order.`, { i, comparisons, swaps })
        } else {
          A.role(i, 'compare')
          t.step('swap', `${a[i]} is already the minimum and already in a[${i}]: no swap needed.`, { i, comparisons, swaps })
        }
      }
      A.clear().ptr('i', null)
      settle(A, 0, n - 1)
      t.step('done', `Sorted: ${comparisons} comparisons, always n(n − 1)/2 whatever the input, but only ${swaps} swap${swaps === 1 ? '' : 's'} (at most n − 1).`, { comparisons, swaps })
    }),
}

/* ───────────────────────── Selection: just the k smallest ───────────────────────── */

export const sbSelectK: Algorithm = {
  id: 'sb-select-k',
  title: 'Stop selection sort early: the k smallest in k rounds',
  blurb: 'Each round of selection sort fixes the next smallest value for good. Stopping after k rounds gives the k smallest in order, in O(n · k), with the rest untouched.',
  legend: { window: 'part still scanned', active: 'its minimum', done: 'fixed for good' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '8 3 9 1 7 4 6 2', maxLen: 10 },
    { name: 'k', label: 'k smallest', type: 'number', default: '3', min: 1, max: 5 },
  ],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 30)), k: String(rint(2, 4)) }),
  code: {
    pseudo: `
function kSmallest(a, k)
  for i ← 0 to k − 1
    m ← index of the smallest in a[i..n − 1]         // @pick
    swap a[i], a[m]                                  // @place
  return a[0..k − 1]                                 // @done`,
    cpp: `
vector<int> kSmallest(vector<int> a, int k) {
    for (int i = 0; i < k; i++) {
        int m = min_element(a.begin() + i, a.end()) - a.begin(); // @pick
        swap(a[i], a[m]);                              // @place
    }
    return vector<int>(a.begin(), a.begin() + k);      // @done
}`,
    java: `
static int[] kSmallest(int[] a, int k) {
    for (int i = 0; i < k; i++) {
        int m = i;
        for (int j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j; // @pick
        int t = a[i]; a[i] = a[m]; a[m] = t;           // @place
    }
    return Arrays.copyOf(a, k);                        // @done
}`,
    python: `
def k_smallest(a, k):
    a = a[:]
    for i in range(k):
        m = min(range(i, len(a)), key=lambda j: a[j])  # @pick
        a[i], a[m] = a[m], a[i]                       # @place
    return a[:k]                                      # @done`,
    js: `
function kSmallest(a, k) {
  a = [...a];
  for (let i = 0; i < k; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j; // @pick
    [a[i], a[m]] = [a[m], a[i]];                       // @place
  }
  return a.slice(0, k);                                // @done
}`,
    c: `
void k_smallest(int *a, int n, int k) {
    for (int i = 0; i < k; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) if (a[j] < a[m]) m = j; // @pick
        int t = a[i]; a[i] = a[m]; a[m] = t;           // @place
    }
}  // a[0..k-1] hold the k smallest, in order       // @done`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 10)]
      const n = a.length
      const K = int(k, 'k', 1, n)
      const A = t.array('a', a, { label: 'a', bars: true })
      let work = 0
      for (let i = 0; i < K; i++) {
        let m = i
        for (let j = i + 1; j < n; j++) if (a[j] < a[m]) m = j
        work += n - 1 - i
        A.clear().ptr('i', i).ptr('min', m).role(m, 'active').range([{ from: i, to: n - 1, role: 'window', label: 'scan' }])
        settle(A, 0, i - 1)
        t.step('pick', `Round ${i + 1}: the smallest of a[${i}..${n - 1}] is ${a[m]}, found with ${n - 1 - i} comparisons.`, { round: i + 1, min: a[m], comparisons: work })
        ;[a[i], a[m]] = [a[m], a[i]]
        A.swap(i, m)
        A.clear().ptr('min', null).range([])
        settle(A, 0, i)
        t.step('place', `Swap it into a[${i}]. The ${i + 1} smallest value${i ? 's are' : ' is'} now fixed: ${a.slice(0, i + 1).join(' ')}.`, { round: i + 1, comparisons: work })
      }
      A.clear().ptr('i', null)
      settle(A, 0, K - 1)
      t.step('done', `The ${K} smallest, in order: ${a.slice(0, K).join(' ')}. That took ${work} comparisons instead of ${(n * (n - 1)) / 2} for the full sort.`, { k: K, comparisons: work })
    }),
}
