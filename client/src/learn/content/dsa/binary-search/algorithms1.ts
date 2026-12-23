import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import type { TArray } from '../../../engine/tracer'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Binary search, part 1: halving a range, searching a sorted array, lower and
 * upper bounds, counting a value, and the "first true" template on a
 * monotone yes/no question.
 */

export const nums = (v: unknown, lo = 1, hi = 12, min = -99, max = 99) => {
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

export const sorted = (a: number[]) => {
  for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) throw new Error('The array must be sorted in increasing order.')
  return a
}

export const sortedRandom = (n: number, lo: number, hi: number) => rarr(n, lo, hi).sort((x, y) => x - y)

/** Grey out everything outside [lo, hi] and mark the live range. */
export function live(A: TArray, lo: number, hi: number, label = 'search space') {
  A.clear()
  for (let i = 0; i < A.length; i++) if (i < lo || i > hi) A.role(i, 'dim')
  A.range(lo <= hi ? [{ from: lo, to: hi, role: 'window', label }] : [])
  return A
}

/* ───────────────────────── Guess the number ───────────────────────── */

export const bsGuess: Algorithm = {
  id: 'bs-guess',
  title: 'Guess the number: halve the range every time',
  blurb: 'A friend thinks of a number from 1 to 31 and answers only "higher" or "lower". Guess the middle every time and each answer throws away half the numbers left: 5 guesses always suffice.',
  legend: { active: 'your guess', dim: 'ruled out' },
  inputs: [{ name: 'target', label: 'Secret number (1 to 31)', type: 'number', default: '23', min: 1, max: 31 }],
  random: () => ({ target: String(rint(1, 31)) }),
  code: {
    pseudo: `
lo ← 1; hi ← 31
while true
  g ← (lo + hi) / 2                                  // @guess
  if g < secret: lo ← g + 1   ("higher")             // @higher
  else if g > secret: hi ← g − 1   ("lower")         // @lower
  else: found it                                     // @found`,
    cpp: `
int lo = 1, hi = 31, guesses = 0;
while (true) {
    int g = (lo + hi) / 2; guesses++;                  // @guess
    if (g < secret) lo = g + 1;                        // @higher
    else if (g > secret) hi = g - 1;                   // @lower
    else break;                                        // @found
}`,
    java: `
int lo = 1, hi = 31, guesses = 0;
while (true) {
    int g = (lo + hi) / 2; guesses++;                  // @guess
    if (g < secret) lo = g + 1;                        // @higher
    else if (g > secret) hi = g - 1;                   // @lower
    else break;                                        // @found
}`,
    python: `
lo, hi, guesses = 1, 31, 0
while True:
    g = (lo + hi) // 2; guesses += 1                  # @guess
    if g < secret: lo = g + 1                         # @higher
    elif g > secret: hi = g - 1                       # @lower
    else: break                                       # @found`,
    js: `
let lo = 1, hi = 31, guesses = 0;
for (;;) {
  const g = (lo + hi) >> 1; guesses++;                 // @guess
  if (g < secret) lo = g + 1;                          // @higher
  else if (g > secret) hi = g - 1;                     // @lower
  else break;                                          // @found
}`,
    c: `
int lo = 1, hi = 31, guesses = 0;
for (;;) {
    int g = (lo + hi) / 2; guesses++;                  // @guess
    if (g < secret) lo = g + 1;                        // @higher
    else if (g > secret) hi = g - 1;                   // @lower
    else break;                                        // @found
}`,
  },
  run: ({ target }) =>
    trace((t) => {
      const s = int(target, 'The secret number', 1, 31)
      const A = t.array('n', Array.from({ length: 31 }, (_, i) => i + 1), { label: 'numbers 1 to 31', dense: true })
      let lo = 1
      let hi = 31
      let guesses = 0
      for (;;) {
        const g = Math.floor((lo + hi) / 2)
        guesses++
        live(A, lo - 1, hi - 1, `${hi - lo + 1} left`).role(g - 1, 'active')
        t.step('guess', `Guess ${guesses}: the middle of ${lo}..${hi} is ${g}.`, { lo, hi, guess: g, guesses })
        if (g < s) {
          lo = g + 1
          live(A, lo - 1, hi - 1, `${hi - lo + 1} left`)
          t.step('higher', `"Higher!" Every number up to ${g} is ruled out: ${hi - lo + 1} left.`, { lo, hi, guesses })
        } else if (g > s) {
          hi = g - 1
          live(A, lo - 1, hi - 1, `${hi - lo + 1} left`)
          t.step('lower', `"Lower!" Every number from ${g} up is ruled out: ${hi - lo + 1} left.`, { lo, hi, guesses })
        } else {
          A.clear().range([])
          for (let i = 0; i < 31; i++) if (i !== g - 1) A.role(i, 'dim')
          A.role(g - 1, 'found')
          t.step('found', `${g} is right, after ${guesses} guess${guesses === 1 ? '' : 'es'}. 31 → 15 → 7 → 3 → 1: never more than 5, because 2⁵ = 32 > 31.`, { guesses })
          break
        }
      }
    }),
}

/* ───────────────────────── Classic binary search ───────────────────────── */

export const bsClassic: Algorithm = {
  id: 'bs-classic',
  title: 'Binary search in a sorted array',
  blurb: 'Compare the target with the middle value. If the middle is smaller, the target can only be on the right; if bigger, only on the left. Each comparison halves the search space.',
  legend: { active: 'a[mid]', found: 'the target', dim: 'ruled out' },
  inputs: [
    { name: 'arr', label: 'Sorted values', type: 'array', default: '2 5 8 12 16 23 38 56 72 91', maxLen: 12 },
    { name: 'target', label: 'Target', type: 'number', default: '23' },
  ],
  random: () => {
    const a = [...new Set(sortedRandom(rint(7, 12), 1, 99))]
    return { arr: list(a), target: String(Math.random() < 0.8 ? a[rint(0, a.length - 1)] : rint(1, 99)) }
  },
  code: {
    pseudo: `
lo ← 0; hi ← n − 1
while lo ≤ hi
  mid ← lo + (hi − lo) / 2                           // @mid
  if a[mid] = x: return mid                          // @found
  if a[mid] < x: lo ← mid + 1                        // @right
  else: hi ← mid − 1                                 // @left
return −1   (not present)                            // @missing`,
    cpp: `
int search(const vector<int>& a, int x) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;                  // @mid
        if (a[mid] == x) return mid;                   // @found
        if (a[mid] < x) lo = mid + 1;                  // @right
        else hi = mid - 1;                             // @left
    }
    return -1;                                         // @missing
}`,
    java: `
static int search(int[] a, int x) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;                  // @mid
        if (a[mid] == x) return mid;                   // @found
        if (a[mid] < x) lo = mid + 1;                  // @right
        else hi = mid - 1;                             // @left
    }
    return -1;                                         // @missing
}`,
    python: `
def search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2                          # @mid
        if a[mid] == x: return mid                    # @found
        if a[mid] < x: lo = mid + 1                   # @right
        else: hi = mid - 1                            # @left
    return -1                                         # @missing`,
    js: `
function search(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);                 // @mid
    if (a[mid] === x) return mid;                      // @found
    if (a[mid] < x) lo = mid + 1;                      // @right
    else hi = mid - 1;                                 // @left
  }
  return -1;                                           // @missing
}`,
    c: `
int search(const int *a, int n, int x) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;                  // @mid
        if (a[mid] == x) return mid;                   // @found
        if (a[mid] < x) lo = mid + 1;                  // @right
        else hi = mid - 1;                             // @left
    }
    return -1;                                         // @missing
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = sorted(nums(arr, 1, 12))
      const x = int(target, 'The target', -99, 99)
      const n = a.length
      const A = t.array('a', a, { label: 'a (sorted)' })
      let lo = 0
      let hi = n - 1
      let steps = 0
      while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2)
        steps++
        live(A, lo, hi).ptr('lo', lo).ptr('hi', hi).ptr('mid', mid).role(mid, 'active')
        t.step('mid', `lo = ${lo}, hi = ${hi}: mid = ${mid}, a[mid] = ${a[mid]}. Compare with ${x}.`, { lo, hi, mid, x, comparisons: steps })
        if (a[mid] === x) {
          A.clear().range([]).ptr('lo', null).ptr('hi', null).role(mid, 'found')
          t.step('found', `a[${mid}] = ${x}: found after ${steps} comparison${steps === 1 ? '' : 's'}. A linear scan would have needed ${mid + 1}.`, { index: mid, comparisons: steps })
          return
        }
        if (a[mid] < x) {
          lo = mid + 1
          live(A, lo, hi).ptr('lo', lo).ptr('hi', hi).ptr('mid', null)
          t.step('right', `${a[mid]} < ${x}: the target can only be right of mid. lo = ${lo}; ${Math.max(0, hi - lo + 1)} cell${hi - lo + 1 === 1 ? '' : 's'} left.`, { lo, hi })
        } else {
          hi = mid - 1
          live(A, lo, hi).ptr('lo', lo).ptr('hi', hi >= 0 ? hi : null).ptr('mid', null)
          t.step('left', `${a[mid]} > ${x}: the target can only be left of mid. hi = ${hi}; ${Math.max(0, hi - lo + 1)} cell${hi - lo + 1 === 1 ? '' : 's'} left.`, { lo, hi })
        }
      }
      A.clear().range([]).ptr('mid', null).ptr('hi', null).ptr('lo', lo < n ? lo : null)
      for (let i = 0; i < n; i++) A.role(i, 'dim')
      t.step('missing', `lo > hi: the search space is empty, so ${x} is not in the array. lo = ${lo} is where it would be inserted.`, { insertAt: lo, comparisons: steps })
    }),
}

/* ───────────────────────── Lower and upper bound ───────────────────────── */

function boundRun(kind: 'lower' | 'upper') {
  return ({ arr, target }: Record<string, unknown>) =>
    trace((t) => {
      const a = sorted(nums(arr, 1, 12))
      const x = int(target, 'x', -99, 99)
      const n = a.length
      const A = t.array('a', a, { label: 'a (sorted)' })
      const goRight = (v: number) => (kind === 'lower' ? v < x : v <= x)
      const rule = kind === 'lower' ? `< ${x}` : `≤ ${x}`
      let lo = 0
      let hi = n
      const show = () => {
        live(A, lo, hi - 1, 'unknown').ptr('lo', lo < n ? lo : null).ptr('hi', hi < n ? hi : null)
        for (let i = 0; i < lo; i++) A.role(i, 'dim')
        for (let i = hi; i < n; i++) A.role(i, 'done')
      }
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2)
        show()
        A.ptr('mid', mid).role(mid, 'active')
        t.step('mid', `Search a[${lo}..${hi - 1}]${hi === n ? ' (hi = n, one past the end)' : ''}: mid = ${mid}, a[mid] = ${a[mid]}.`, { lo, hi, mid, x })
        if (goRight(a[mid])) {
          lo = mid + 1
          show()
          A.ptr('mid', null)
          t.step('right', `a[mid] = ${a[mid]} is ${rule}: the answer is right of mid. lo = ${lo}.`, { lo, hi })
        } else {
          hi = mid
          show()
          A.ptr('mid', null)
          t.step('left', `a[mid] = ${a[mid]} is not ${rule}: mid could be the answer, so keep it. hi = ${hi}.`, { lo, hi })
        }
      }
      A.clear().range([]).ptr('mid', null).ptr('hi', null).ptr('lo', lo < n ? lo : null)
      for (let i = 0; i < lo; i++) A.role(i, 'dim')
      if (lo < n) A.role(lo, 'found')
      const what = kind === 'lower' ? `the first value ≥ ${x}` : `the first value > ${x}`
      t.step('done', lo < n ? `lo = hi = ${lo}: a[${lo}] = ${a[lo]} is ${what}. ${lo} values come before it.` : `lo = hi = n = ${n}: no value is ${kind === 'lower' ? `≥ ${x}` : `> ${x}`}, so the answer is n, one past the end.`, { answer: lo })
    })
}

const boundCode = (kind: 'lower' | 'upper') => {
  const c = kind === 'lower' ? '<' : '<='
  const pc = kind === 'lower' ? '<' : '≤'
  const name = kind === 'lower' ? 'lowerBound' : 'upperBound'
  const py = kind === 'lower' ? 'lower_bound' : 'upper_bound'
  return {
    pseudo: `
lo ← 0; hi ← n          // answer is in [lo, hi]; hi = n means "none"
while lo < hi
  mid ← lo + (hi − lo) / 2                           // @mid
  if a[mid] ${pc} x: lo ← mid + 1                         // @right
  else: hi ← mid                                     // @left
return lo                                            // @done`,
    cpp: `
int ${name}(const vector<int>& a, int x) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;                  // @mid
        if (a[mid] ${c} x) lo = mid + 1;${c === '<' ? ' ' : ''}                 // @right
        else hi = mid;                                 // @left
    }
    return lo;   // same as std::${py}                 // @done
}`,
    java: `
static int ${name}(int[] a, int x) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;                  // @mid
        if (a[mid] ${c} x) lo = mid + 1;${c === '<' ? ' ' : ''}                 // @right
        else hi = mid;                                 // @left
    }
    return lo;                                         // @done
}`,
    python: `
def ${py}(a, x):          # same as bisect.${kind === 'lower' ? 'bisect_left' : 'bisect_right'}
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2                          # @mid
        if a[mid] ${c} x: lo = mid + 1${c === '<' ? ' ' : ''}                  # @right
        else: hi = mid                                # @left
    return lo                                         # @done`,
    js: `
function ${name}(a, x) {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;                       // @mid
    if (a[mid] ${c} x) lo = mid + 1;${c === '<' ? ' ' : ''}                   // @right
    else hi = mid;                                     // @left
  }
  return lo;                                           // @done
}`,
    c: `
int ${py}(const int *a, int n, int x) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;                  // @mid
        if (a[mid] ${c} x) lo = mid + 1;${c === '<' ? ' ' : ''}                 // @right
        else hi = mid;                                 // @left
    }
    return lo;                                         // @done
}`,
  }
}

export const bsLower: Algorithm = {
  id: 'bs-lower',
  title: 'Lower bound: the first value ≥ x',
  blurb: 'Search the half-open range [lo, hi). If a[mid] < x, the answer is to the right; otherwise mid might be the answer, so keep it with hi = mid. When lo meets hi, it is the first position whose value is at least x.',
  legend: { active: 'a[mid]', dim: 'known < x', done: 'known ≥ x', found: 'the answer' },
  inputs: [
    { name: 'arr', label: 'Sorted values', type: 'array', default: '1 3 3 5 5 5 8 9', maxLen: 12 },
    { name: 'target', label: 'x', type: 'number', default: '5' },
  ],
  random: () => {
    const a = sortedRandom(rint(6, 12), 1, 12)
    return { arr: list(a), target: String(rint(0, 13)) }
  },
  code: boundCode('lower'),
  run: boundRun('lower'),
}

export const bsUpper: Algorithm = {
  id: 'bs-upper',
  title: 'Upper bound: the first value > x',
  blurb: 'The same loop with one character changed: move right while a[mid] ≤ x. It stops at the first value strictly greater than x, one past the last copy of x.',
  legend: { active: 'a[mid]', dim: 'known ≤ x', done: 'known > x', found: 'the answer' },
  inputs: [
    { name: 'arr', label: 'Sorted values', type: 'array', default: '1 3 3 5 5 5 8 9', maxLen: 12 },
    { name: 'target', label: 'x', type: 'number', default: '5' },
  ],
  random: () => {
    const a = sortedRandom(rint(6, 12), 1, 12)
    return { arr: list(a), target: String(rint(0, 13)) }
  },
  code: boundCode('upper'),
  run: boundRun('upper'),
}

/* ───────────────────────── Count occurrences ───────────────────────── */

export const bsCount: Algorithm = {
  id: 'bs-count',
  title: 'Count a value with two bounds',
  blurb: 'All copies of x sit together in a sorted array, from lower_bound(x) up to upper_bound(x) − 1. Two binary searches count them in O(log n), however many copies there are.',
  legend: { active: 'a[mid]', found: 'the copies of x' },
  inputs: [
    { name: 'arr', label: 'Sorted values', type: 'array', default: '2 4 4 4 4 7 9 9 11', maxLen: 12 },
    { name: 'target', label: 'x', type: 'number', default: '4' },
  ],
  random: () => {
    const a = sortedRandom(rint(7, 12), 1, 8)
    return { arr: list(a), target: String(a[rint(0, a.length - 1)]) }
  },
  code: {
    pseudo: `
L ← lower_bound(a, x)     // first index with a[i] ≥ x  // @lower
R ← upper_bound(a, x)     // first index with a[i] > x  // @upper
count ← R − L                                        // @count`,
    cpp: `
int countOf(const vector<int>& a, int x) {
    auto L = lower_bound(a.begin(), a.end(), x);       // @lower
    auto R = upper_bound(a.begin(), a.end(), x);       // @upper
    return R - L;                                      // @count
}`,
    java: `
static int countOf(int[] a, int x) {
    int L = lowerBound(a, x);                          // @lower
    int R = upperBound(a, x);                          // @upper
    return R - L;                                      // @count
}`,
    python: `
from bisect import bisect_left, bisect_right
def count_of(a, x):
    L = bisect_left(a, x)                             # @lower
    R = bisect_right(a, x)                            # @upper
    return R - L                                      # @count`,
    js: `
function countOf(a, x) {
  const L = lowerBound(a, x);                          // @lower
  const R = upperBound(a, x);                          // @upper
  return R - L;                                        // @count
}`,
    c: `
int count_of(const int *a, int n, int x) {
    int L = lower_bound(a, n, x);                      // @lower
    int R = upper_bound(a, n, x);                      // @upper
    return R - L;                                      // @count
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = sorted(nums(arr, 1, 12))
      const x = int(target, 'x', -99, 99)
      const n = a.length
      const A = t.array('a', a, { label: 'a (sorted)' })
      const bound = (strict: boolean, step: string) => {
        let lo = 0
        let hi = n
        while (lo < hi) {
          const mid = lo + Math.floor((hi - lo) / 2)
          live(A, lo, hi - 1, strict ? 'upper bound search' : 'lower bound search').ptr('mid', mid).role(mid, 'active')
          const right = strict ? a[mid] <= x : a[mid] < x
          if (right) lo = mid + 1
          else hi = mid
          t.step(step, `${strict ? 'Upper' : 'Lower'} bound: a[${mid}] = ${a[mid]} is ${right ? (strict ? `≤ ${x}, go right` : `< ${x}, go right`) : strict ? `> ${x}, keep it and go left` : `≥ ${x}, keep it and go left`}.`, { lo, hi, mid })
        }
        return lo
      }
      const L = bound(false, 'lower')
      const R = bound(true, 'upper')
      A.clear().range(R > L ? [{ from: L, to: R - 1, role: 'found', label: `${R - L} × ${x}` }] : []).ptr('mid', null)
      for (let i = 0; i < n; i++) if (i < L || i >= R) A.role(i, 'dim')
      t.step('count', R > L ? `lower_bound = ${L}, upper_bound = ${R}: ${x} appears ${R} − ${L} = ${R - L} time${R - L === 1 ? '' : 's'}.` : `lower_bound = upper_bound = ${L}: ${x} does not appear.`, { L, R, count: R - L })
    }),
}

/* ───────────────────────── First true: the template ───────────────────────── */

export const bsFirstBad: Algorithm = {
  id: 'bs-first-bad',
  title: 'The template: find the first "yes"',
  blurb: 'Versions 1 to n are good up to some point and bad after it. Asking "is version mid bad?" splits the range: bad means the first bad one is at mid or before; good means it is after. Nothing needs to be sorted, only the yes/no answers.',
  legend: { active: 'version being tested', found: 'the first bad version' },
  inputs: [
    { name: 'n', label: 'Number of versions (2 to 16)', type: 'number', default: '12', min: 2, max: 16 },
    { name: 'bad', label: 'First bad version', type: 'number', default: '9', min: 1, max: 16 },
  ],
  random: () => {
    const n = rint(6, 16)
    return { n: String(n), bad: String(rint(1, n)) }
  },
  code: {
    pseudo: `
lo ← 1; hi ← n            // the first bad version is in [lo, hi]
while lo < hi
  mid ← lo + (hi − lo) / 2
  if isBad(mid): hi ← mid      (mid or earlier)      // @bad
  else: lo ← mid + 1           (after mid)           // @good
return lo                                            // @done`,
    cpp: `
int firstBad(int n) {
    int lo = 1, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (isBad(mid)) hi = mid;                      // @bad
        else lo = mid + 1;                             // @good
    }
    return lo;                                         // @done
}`,
    java: `
static int firstBad(int n) {
    int lo = 1, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (isBad(mid)) hi = mid;                      // @bad
        else lo = mid + 1;                             // @good
    }
    return lo;                                         // @done
}`,
    python: `
def first_bad(n):
    lo, hi = 1, n
    while lo < hi:
        mid = (lo + hi) // 2
        if is_bad(mid): hi = mid                      # @bad
        else: lo = mid + 1                            # @good
    return lo                                         # @done`,
    js: `
function firstBad(n) {
  let lo = 1, hi = n;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (isBad(mid)) hi = mid;                          // @bad
    else lo = mid + 1;                                 // @good
  }
  return lo;                                           // @done
}`,
    c: `
int first_bad(int n) {
    int lo = 1, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (is_bad(mid)) hi = mid;                     // @bad
        else lo = mid + 1;                             // @good
    }
    return lo;                                         // @done
}`,
  },
  run: ({ n: nn, bad }) =>
    trace((t) => {
      const n = int(nn, 'n', 2, 16)
      const b = int(bad, 'The first bad version', 1, n)
      const shown: Scalar[] = Array.from({ length: n }, () => '?')
      const A = t.array('v', shown, { label: 'versions 1 to n: ? = not tested yet', dense: true })
      let lo = 1
      let hi = n
      let tests = 0
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2)
        tests++
        const isBad = mid >= b
        A.set(mid - 1, isBad ? 'bad' : 'ok')
        live(A, lo - 1, hi - 1, `first bad is in ${lo}..${hi}`).role(mid - 1, 'active')
        if (isBad) {
          hi = mid
          t.step('bad', `Test version ${mid}: bad. The first bad one is ${mid} or earlier, so hi = ${mid}.`, { lo, hi, mid, tests })
        } else {
          lo = mid + 1
          t.step('good', `Test version ${mid}: ok. Everything up to ${mid} is ok, so the first bad one is later: lo = ${lo}.`, { lo, hi, mid, tests })
        }
      }
      live(A, lo - 1, lo - 1, 'the answer').role(lo - 1, 'found')
      t.step('done', `lo = hi = ${lo}: version ${lo} is the first bad one, found with ${tests} test${tests === 1 ? '' : 's'} out of ${n}. The loop never needs to test the answer itself: the range shrank to it.`, { answer: lo, tests })
    }),
}
