import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint, sorted } from '../../../algorithms/util'
import { top } from './algorithms1'

/* Recursion topic — animations, part 2: arrays and strings, divide and conquer, tail calls, memoisation, an explicit stack. */

/* ───────────────────────── 1. Palindrome ───────────────────────── */

export const recPalindrome: Algorithm = {
  id: 'rec-palindrome',
  title: 'Palindrome: ends equal, middle a palindrome',
  blurb: 'pal(i, j) compares the two ends and asks the same question about the middle.',
  legend: { compare: 'the two ends', done: 'matched', removed: 'mismatch', window: 'the middle' },
  inputs: [{ name: 's', label: 'Word', type: 'string', default: 'racecar', maxLen: 9 }],
  random: () => ({ s: ['racecar', 'level', 'abca', 'noon', 'rotator', 'abcdba'][rint(0, 5)] }),
  code: {
    pseudo: `
pal(i, j):                      // @start
  if i ≥ j: return true         // @yes
  if s[i] ≠ s[j]: return false  // @no
  return pal(i + 1, j − 1)      // @cmp`,
    cpp: `
bool pal(int i, int j) {                  // @start
    if (i >= j) return true;              // @yes
    if (s[i] != s[j]) return false;       // @no
    return pal(i + 1, j - 1);             // @cmp
}`,
    java: `
static boolean pal(int i, int j) {        // @start
    if (i >= j) return true;              // @yes
    if (s.charAt(i) != s.charAt(j)) return false;   // @no
    return pal(i + 1, j - 1);             // @cmp
}`,
    python: `
def pal(i, j):                            # @start
    if i >= j: return True                # @yes
    if s[i] != s[j]: return False         # @no
    return pal(i + 1, j - 1)              # @cmp`,
    js: `
function pal(i, j) {                      // @start
  if (i >= j) return true;                // @yes
  if (s[i] !== s[j]) return false;        // @no
  return pal(i + 1, j - 1);               // @cmp
}`,
    c: `
int pal(int i, int j) {                   // @start
    if (i >= j) return 1;                 // @yes
    if (s[i] != s[j]) return 0;           // @no
    return pal(i + 1, j - 1);             // @cmp
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const w = String(s ?? '').trim()
      if (!w.length) throw new Error('Type a word.')
      const n = w.length
      const A = t.array('s', w.split(''), { label: 's' })
      const S = t.stack('cs', 'call stack')
      S.push(`pal(0, ${n - 1})`)
      top(S)
      t.step('start', `pal(0, ${n - 1}): is “${w}” a palindrome? Compare the ends; if they match, the answer is whatever the middle’s answer is.`, { i: 0, j: n - 1 })
      let i = 0
      let j = n - 1
      let cmps = 0
      while (i < j) {
        cmps++
        A.clear().ptr('i', i).ptr('j', j)
        for (let k = 0; k < i; k++) A.role(k, 'done')
        for (let k = j + 1; k < n; k++) A.role(k, 'done')
        if (w[i] !== w[j]) {
          A.role(i, 'removed')
          t.step('no', `s[${i}] = ${w[i]} but s[${j}] = ${w[j]}: the ends differ, so pal(${i}, ${j}) returns false, and every waiting frame passes false up. ${cmps} comparison${cmps > 1 ? 's' : ''}.`, { i, j, cmps })
          return
        }
        A.role(i, 'compare').role(j, 'compare')
        A.range(i + 1 < j - 1 ? [{ from: i + 1, to: j - 1, role: 'window', label: `pal(${i + 1}, ${j - 1})` }] : [])
        S.push(`pal(${i + 1}, ${j - 1})`)
        top(S)
        t.step('cmp', `s[${i}] = s[${j}] = ${w[i]}: the ends match. The answer is now pal(${i + 1}, ${j - 1}).`, { i, j, cmps })
        A.range([])
        i++
        j--
      }
      A.clear().ptr('i', null).ptr('j', null)
      for (let k = 0; k < n; k++) A.role(k, 'done')
      t.step('yes', `pal(${i}, ${j}): i ≥ j, at most one letter left, which reads the same both ways. True, after ${cmps} comparison${cmps === 1 ? '' : 's'} (⌊n/2⌋).`, { i, j, cmps })
    }),
}

/* ───────────────────────── 2. Binary search, recursively ───────────────────────── */

export const recBinarySearch: Algorithm = {
  id: 'rec-binary-search',
  title: 'Binary search as a recursion',
  blurb: 'Compare with the middle, then search only the half that can hold the value. Each call halves the range.',
  legend: { active: 'running call', compare: 'the middle', window: 'range still searched', found: 'found', dim: 'thrown away' },
  inputs: [
    { name: 'arr', label: 'Sorted array', type: 'array', default: '2 5 8 12 16 23 38 56 72 91', maxLen: 12 },
    { name: 'x', label: 'Search for', type: 'number', default: '23' },
  ],
  random: () => {
    const a = sorted([...new Set(rarr(rint(6, 10), 1, 99))])
    return { arr: list(a), x: String(Math.random() < 0.7 ? a[rint(0, a.length - 1)] : rint(1, 99)) }
  },
  code: {
    pseudo: `
find(lo, hi):                       // @start
  if lo > hi: return −1             // @miss
  mid ← (lo + hi) / 2               // @call
  if a[mid] = x: return mid         // @found
  if x < a[mid]: return find(lo, mid − 1)   // @left
  return find(mid + 1, hi)          // @right`,
    cpp: `
int find(int lo, int hi) {                    // @start
    if (lo > hi) return -1;                   // @miss
    int mid = lo + (hi - lo) / 2;             // @call
    if (a[mid] == x) return mid;              // @found
    if (x < a[mid]) return find(lo, mid - 1); // @left
    return find(mid + 1, hi);                 // @right
}`,
    java: `
static int find(int lo, int hi) {             // @start
    if (lo > hi) return -1;                   // @miss
    int mid = lo + (hi - lo) / 2;             // @call
    if (a[mid] == x) return mid;              // @found
    if (x < a[mid]) return find(lo, mid - 1); // @left
    return find(mid + 1, hi);                 // @right
}`,
    python: `
def find(lo, hi):                             # @start
    if lo > hi: return -1                     # @miss
    mid = (lo + hi) // 2                      # @call
    if a[mid] == x: return mid                # @found
    if x < a[mid]: return find(lo, mid - 1)   # @left
    return find(mid + 1, hi)                  # @right`,
    js: `
function find(lo, hi) {                       // @start
  if (lo > hi) return -1;                     // @miss
  const mid = (lo + hi) >> 1;                 // @call
  if (a[mid] === x) return mid;               // @found
  if (x < a[mid]) return find(lo, mid - 1);   // @left
  return find(mid + 1, hi);                   // @right
}`,
    c: `
int find(int lo, int hi) {                    // @start
    if (lo > hi) return -1;                   // @miss
    int mid = lo + (hi - lo) / 2;             // @call
    if (a[mid] == x) return mid;              // @found
    if (x < a[mid]) return find(lo, mid - 1); // @left
    return find(mid + 1, hi);                 // @right
}`,
  },
  run: ({ arr, x }) =>
    trace((t) => {
      const v = sorted(arr as number[])
      const X = x as number
      const n = v.length
      if (!n) throw new Error('The array is empty.')
      const A = t.array('a', v, { label: `a (sorted), looking for ${X}` })
      const S = t.stack('cs', 'call stack')
      let lo = 0
      let hi = n - 1
      let calls = 0
      const paint = () => {
        A.clear()
        for (let i = 0; i < n; i++) if (i < lo || i > hi) A.role(i, 'dim')
        A.range(lo <= hi ? [{ from: lo, to: hi, role: 'window', label: `find(${lo}, ${hi})` }] : [])
      }
      paint()
      t.step('start', `Search for ${X} among ${n} sorted values: find(0, ${n - 1}).`, { lo, hi, x: X })
      for (;;) {
        S.push(`find(${lo}, ${hi})`)
        top(S)
        calls++
        paint()
        if (lo > hi) {
          A.ptr('mid', null)
          t.step('miss', `find(${lo}, ${hi}): the range is empty, so ${X} is not in the array. Return −1 after ${calls} calls.`, { lo, hi, calls })
          return
        }
        const mid = (lo + hi) >> 1
        A.role(mid, 'compare').ptr('mid', mid)
        t.step('call', `find(${lo}, ${hi}): the middle is a[${mid}] = ${v[mid]}.`, { lo, hi, mid, calls })
        if (v[mid] === X) {
          A.clear().role(mid, 'found')
          t.step('found', `a[${mid}] = ${X}: found in call ${calls}. The answer ${mid} passes back up through every waiting frame.`, { mid, calls })
          return
        }
        if (X < v[mid]) {
          hi = mid - 1
          t.step('left', `${X} < ${v[mid]}: it can only be to the left. Call find(${lo}, ${hi}).`, { lo, hi })
        } else {
          lo = mid + 1
          t.step('right', `${X} > ${v[mid]}: it can only be to the right. Call find(${lo}, ${hi}).`, { lo, hi })
        }
      }
    }),
}

/* ───────────────────────── 3. Merge sort ───────────────────────── */

export const recMergeSort: Algorithm = {
  id: 'rec-merge-sort',
  title: 'Merge sort: split, trust, merge',
  blurb: 'Sort each half recursively, then merge the two sorted halves by repeatedly taking the smaller front element.',
  legend: { window: 'the call’s range', write: 'just merged', done: 'sorted range' },
  inputs: [{ name: 'arr', label: 'Array', type: 'array', default: '38 27 43 3 9 82 10', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(4, 8), 1, 99)) }),
  code: {
    pseudo: `
sort(lo, hi):                    // @split
  if hi − lo ≤ 1: return         // @base
  mid ← (lo + hi) / 2
  sort(lo, mid); sort(mid, hi)
  merge the two halves           // @merge`,
    cpp: `
void msort(int lo, int hi) {              // @split
    if (hi - lo <= 1) return;             // @base
    int mid = (lo + hi) / 2;
    msort(lo, mid); msort(mid, hi);
    merge(lo, mid, hi);                   // @merge
}`,
    java: `
static void msort(int lo, int hi) {       // @split
    if (hi - lo <= 1) return;             // @base
    int mid = (lo + hi) >>> 1;
    msort(lo, mid); msort(mid, hi);
    merge(lo, mid, hi);                   // @merge
}`,
    python: `
def msort(lo, hi):                        # @split
    if hi - lo <= 1: return               # @base
    mid = (lo + hi) // 2
    msort(lo, mid); msort(mid, hi)
    merge(lo, mid, hi)                    # @merge`,
    js: `
function msort(lo, hi) {                  // @split
  if (hi - lo <= 1) return;               // @base
  const mid = (lo + hi) >> 1;
  msort(lo, mid); msort(mid, hi);
  merge(lo, mid, hi);                     // @merge
}`,
    c: `
void msort(int lo, int hi) {              // @split
    if (hi - lo <= 1) return;             // @base
    int mid = (lo + hi) / 2;
    msort(lo, mid); msort(mid, hi);
    merge(lo, mid, hi);                   // @merge
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...(arr as number[])]
      const n = a.length
      if (n < 2) throw new Error('Give at least 2 numbers.')
      const A = t.array('a', a, { label: 'a' })
      let calls = 0
      const go = (lo: number, hi: number) => {
        calls++
        A.clear()
        A.range([{ from: lo, to: hi - 1, role: 'window', label: `sort(${lo}, ${hi})` }])
        if (hi - lo <= 1) {
          t.step('base', `sort(${lo}, ${hi}) holds one element, ${a[lo]}: already sorted. Call ${calls}.`, { lo, hi, calls })
          return
        }
        const mid = (lo + hi) >> 1
        t.step('split', `sort(${lo}, ${hi}): ${hi - lo} elements. Split at ${mid}; sort [${lo}, ${mid}) and [${mid}, ${hi}) first, trusting the recursion. Call ${calls}.`, { lo, mid, hi, calls })
        go(lo, mid)
        go(mid, hi)
        const merged: number[] = []
        let i = lo
        let j = mid
        while (i < mid || j < hi) merged.push(j >= hi || (i < mid && a[i] <= a[j]) ? a[i++] : a[j++])
        for (let k = lo; k < hi; k++) {
          a[k] = merged[k - lo]
          A.set(k, a[k])
        }
        A.clear()
        A.range([{ from: lo, to: hi - 1, role: 'done', label: 'merged' }])
        t.step('merge', `Both halves of [${lo}, ${hi}) are sorted. Merge them by taking the smaller front element each time: ${merged.join(' ')}. That costs ${hi - lo} steps.`, { lo, hi })
      }
      go(0, n)
      A.clear().range([])
      for (let k = 0; k < n; k++) A.role(k, 'done')
      t.step('merge', `Sorted after ${calls} calls (2n − 1 = ${2 * n - 1}). Each level of calls merges n elements in all, and there are about log₂ n levels: O(n log n).`, { calls })
    }),
}

/* ───────────────────────── 4. Power by halving ───────────────────────── */

export const recPower: Algorithm = {
  id: 'rec-power',
  title: 'Power by halving',
  blurb: 'xⁿ = (x^(n/2))², times x when n is odd. One recursive call, used twice, so only about log₂ n calls.',
  legend: { active: 'running frame', done: 'returned' },
  inputs: [
    { name: 'x', label: 'x', type: 'number', default: '3', min: 2, max: 5 },
    { name: 'n', label: 'n', type: 'number', default: '13', min: 1, max: 20 },
  ],
  random: () => ({ x: String(rint(2, 3)), n: String(rint(5, 20)) }),
  code: {
    pseudo: `
pw(x, n):                        // @call
  if n = 0: return 1             // @base
  h ← pw(x, n / 2)
  return n even ? h·h : h·h·x    // @ret`,
    cpp: `
long long pw(long long x, long long n) {   // @call
    if (n == 0) return 1;                  // @base
    long long h = pw(x, n / 2);
    return n % 2 ? h * h * x : h * h;      // @ret
}`,
    java: `
static long pw(long x, long n) {           // @call
    if (n == 0) return 1;                  // @base
    long h = pw(x, n / 2);
    return n % 2 == 1 ? h * h * x : h * h; // @ret
}`,
    python: `
def pw(x, n):                              # @call
    if n == 0: return 1                    # @base
    h = pw(x, n // 2)
    return h * h * x if n % 2 else h * h   # @ret`,
    js: `
function pw(x, n) {                        // @call
  if (n === 0) return 1;                   // @base
  const h = pw(x, Math.floor(n / 2));
  return n % 2 ? h * h * x : h * h;        // @ret
}`,
    c: `
long long pw(long long x, long long n) {   // @call
    if (n == 0) return 1;                  // @base
    long long h = pw(x, n / 2);
    return n % 2 ? h * h * x : h * h;      // @ret
}`,
  },
  run: ({ x, n }) =>
    trace((t) => {
      const X = Math.floor(x as number)
      const N = Math.floor(n as number)
      if (X < 2 || X > 5 || N < 1 || N > 20) throw new Error('Use x from 2 to 5 and n from 1 to 20.')
      const S = t.stack('cs', 'call stack')
      const ns: number[] = []
      for (let k = N; ; k = Math.floor(k / 2)) {
        ns.push(k)
        S.push(`pw(${X}, ${k})`)
        top(S)
        if (k === 0) break
        t.step('call', `pw(${X}, ${k}) needs h = pw(${X}, ${Math.floor(k / 2)}), then ${k % 2 ? 'h · h · x (n is odd)' : 'h · h (n is even)'}. One call, not two.`, { n: k, frames: S.length })
      }
      S.set(S.length - 1, `pw(${X}, 0) = 1`)
      top(S)
      t.step('base', `pw(${X}, 0) = 1, the base case. ${ns.length} calls in all: n was halved each time.`, { calls: ns.length })
      let h = 1
      for (let idx = ns.length - 2; idx >= 0; idx--) {
        const k = ns[idx]
        S.pop()
        const r = k % 2 ? h * h * X : h * h
        S.set(S.length - 1, `pw(${X}, ${k}) = ${r}`)
        top(S)
        t.step('ret', `pw(${X}, ${k}) = ${h}·${h}${k % 2 ? `·${X}` : ''} = ${r}.`, { n: k, result: r })
        h = r
      }
      S.clear().role(0, 'done')
      t.step('ret', `${X}^${N} = ${h} with ${ns.length - 1} multiplying steps instead of ${N - 1}. Calling pw(x, n/2) twice would rebuild a tree of n leaves: keep the result in h.`, { result: h })
    }),
}

/* ───────────────────────── 5. A tail call needs no new frame ───────────────────────── */

export const recTailFact: Algorithm = {
  id: 'rec-tail-fact',
  title: 'Tail calls: the frame can be reused',
  blurb: 'fact(n, acc) calls itself as its last action, carrying the answer so far. Nothing waits, so one frame is enough.',
  legend: { active: 'the one frame, updated in place', done: 'finished' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '5', min: 1, max: 10 }],
  random: () => ({ n: String(rint(3, 8)) }),
  code: {
    pseudo: `
fact(n, acc):                    // @call
  if n ≤ 1: return acc           // @done
  return fact(n − 1, acc × n)    // @reuse`,
    cpp: `
long long fact(int n, long long acc) {   // @call
    if (n <= 1) return acc;              // @done
    return fact(n - 1, acc * n);         // @reuse
}`,
    java: `
static long fact(int n, long acc) {      // @call
    if (n <= 1) return acc;              // @done
    return fact(n - 1, acc * n);         // @reuse
}`,
    python: `
def fact(n, acc=1):                      # @call
    if n <= 1: return acc                # @done
    return fact(n - 1, acc * n)          # @reuse`,
    js: `
function fact(n, acc = 1) {              // @call
  if (n <= 1) return acc;                // @done
  return fact(n - 1, acc * n);           // @reuse
}`,
    c: `
long long fact(int n, long long acc) {   // @call
    if (n <= 1) return acc;              // @done
    return fact(n - 1, acc * n);         // @reuse
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.floor(n as number)
      if (N < 1 || N > 10) throw new Error('Use n from 1 to 10.')
      const S = t.stack('cs', 'call stack, with the frame reused')
      let k = N
      let acc = 1
      S.push(`fact(${k}, acc = ${acc})`)
      top(S)
      t.step('call', `fact(${N}, 1). The accumulator carries the product so far, so no frame has to wait for an answer to multiply by.`, { n: k, acc })
      while (k > 1) {
        acc *= k
        k--
        S.set(0, `fact(${k}, acc = ${acc})`)
        top(S)
        t.step('reuse', `The call fact(${k}, ${acc}) is the last thing the function does. Its result is our result, so the old frame is not needed: overwrite it with the new arguments. Still 1 frame.`, { n: k, acc, frames: 1 })
      }
      S.clear().role(0, 'done')
      t.step('done', `n = 1: return acc = ${acc}. A tail call is a loop in disguise: n and acc are the loop variables. Without reuse the stack would grow to ${N} frames.`, { result: acc })
    }),
}

/* ───────────────────────── 6. Memoised Fibonacci ───────────────────────── */

export const recFibMemo: Algorithm = {
  id: 'rec-fib-memo',
  title: 'Memoisation: compute each value once',
  blurb: 'Before computing fib(k), look in the memo. A repeated question becomes a lookup, and the tree collapses to a path.',
  legend: { active: 'running call', found: 'answered from the memo', done: 'computed and stored' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '6', min: 2, max: 9 }],
  random: () => ({ n: String(rint(4, 8)) }),
  code: {
    pseudo: `
fib(k):                          // @call
  if k < 2: return k             // @base
  if k in memo: return memo[k]   // @hit
  memo[k] ← fib(k−1) + fib(k−2)  // @store
  return memo[k]`,
    cpp: `
long long fib(int k) {                         // @call
    if (k < 2) return k;                       // @base
    if (memo[k] != -1) return memo[k];         // @hit
    return memo[k] = fib(k - 1) + fib(k - 2);  // @store
}`,
    java: `
static long fib(int k) {                       // @call
    if (k < 2) return k;                       // @base
    if (memo[k] != -1) return memo[k];         // @hit
    return memo[k] = fib(k - 1) + fib(k - 2);  // @store
}`,
    python: `
def fib(k):                                    # @call
    if k < 2: return k                         # @base
    if k in memo: return memo[k]               # @hit
    memo[k] = fib(k - 1) + fib(k - 2)          # @store
    return memo[k]`,
    js: `
function fib(k) {                              // @call
  if (k < 2) return k;                         // @base
  if (memo.has(k)) return memo.get(k);         // @hit
  memo.set(k, fib(k - 1) + fib(k - 2));        // @store
  return memo.get(k);
}`,
    c: `
long long fib(int k) {                         // @call
    if (k < 2) return k;                       // @base
    if (memo[k] != -1) return memo[k];         // @hit
    return memo[k] = fib(k - 1) + fib(k - 2);  // @store
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.floor(n as number)
      if (N < 2 || N > 9) throw new Error('Use n from 2 to 9.')
      const T = t.tree('rt', { label: 'calls made (leaves on the right are memo lookups)' })
      const M = t.map('memo', { label: 'memo' })
      const memo = new Map<number, number>()
      let calls = 0
      const go = (k: number, parent: string | null): number => {
        const id = T.node(`fib(${k})`)
        if (parent) T.addChild(parent, id)
        else T.setRoot(id)
        calls++
        T.keep('done', 'found')
        if (k < 2) {
          T.role(id, 'done').note(id, `= ${k}`)
          t.step('base', `fib(${k}) = ${k}, a base case. Call ${calls}.`, { k, calls })
          return k
        }
        if (memo.has(k)) {
          T.role(id, 'found').note(id, `= ${memo.get(k)}`)
          t.step('hit', `fib(${k}) is already in the memo: ${memo.get(k)}. No new calls below it. Call ${calls}.`, { k, calls })
          return memo.get(k) as number
        }
        T.role(id, 'active')
        t.step('call', `fib(${k}) is not in the memo yet: compute fib(${k - 1}) + fib(${k - 2}). Call ${calls}.`, { k, calls })
        const v = go(k - 1, id) + go(k - 2, id)
        memo.set(k, v)
        M.set(k, v)
        T.role(id, 'done').note(id, `= ${v}`)
        t.step('store', `fib(${k}) = ${v}, stored in the memo so the next request is a lookup.`, { k, result: v })
        return v
      }
      const r = go(N, null)
      t.step('store', `fib(${N}) = ${r} after ${calls} calls (2n − 1). Without the memo it takes ${[1, 1, 3, 5, 9, 15, 25, 41, 67, 109][N]} calls, and the gap grows exponentially.`, { result: r, calls })
    }),
}

/* ───────────────────────── 7. An explicit stack: prefix notation ───────────────────────── */

export const recExplicitStack: Algorithm = {
  id: 'rec-explicit-stack',
  title: 'Your own stack instead of the call stack',
  blurb: 'Evaluate a prefix expression from the right: push numbers, let each operator pop two. No recursion, any depth.',
  legend: { active: 'token being read', done: 'read', new: 'just pushed' },
  inputs: [{ name: 'e', label: 'Prefix expression', type: 'string', default: '* + 2 3 - 9 4', maxLen: 30 }],
  random: () => ({ e: ['* + 2 3 - 9 4', '+ 1 * 2 3', '- * 4 5 + 1 2', '* 2 + 3 4', '+ + 1 2 + 3 4'][rint(0, 4)] }),
  code: {
    pseudo: `
for token from right to left:     // @start
  if number: push it              // @push
  else: a ← pop; b ← pop
        push a op b               // @apply
answer ← the one value left       // @done`,
    cpp: `
for (int i = t.size() - 1; i >= 0; i--) {          // @start
    if (isNumber(t[i])) st.push_back(stoll(t[i])); // @push
    else { long long a = pop(), b = pop();
           st.push_back(apply(t[i], a, b)); }      // @apply
}
return st.back();                                  // @done`,
    java: `
for (int i = t.length - 1; i >= 0; i--) {          // @start
    if (isNumber(t[i])) st.push(Long.parseLong(t[i]));   // @push
    else { long a = st.pop(), b = st.pop();
           st.push(apply(t[i], a, b)); }           // @apply
}
return st.pop();                                   // @done`,
    python: `
for tok in reversed(tokens):                       # @start
    if tok not in '+-*': st.append(int(tok))       # @push
    else: a, b = st.pop(), st.pop()
          st.append(apply(tok, a, b))              # @apply
return st[0]                                       # @done`,
    js: `
for (let i = t.length - 1; i >= 0; i--) {          // @start
  if (!'+-*'.includes(t[i])) st.push(Number(t[i])); // @push
  else { const a = st.pop(), b = st.pop();
         st.push(apply(t[i], a, b)); }             // @apply
}
return st[0];                                      // @done`,
    c: `
for (int i = n - 1; i >= 0; i--) {                 // @start
    if (isnum(t[i])) st[top++] = atoll(t[i]);      // @push
    else { long long a = st[--top], b = st[--top];
           st[top++] = apply(t[i][0], a, b); }     // @apply
}
return st[0];                                      // @done`,
  },
  run: ({ e }) =>
    trace((t) => {
      const toks = String(e ?? '').trim().split(/\s+/).filter(Boolean)
      if (!toks.length) throw new Error('Type an expression.')
      if (toks.some((x) => !/^(\d{1,3}|[+*-])$/.test(x))) throw new Error('Use + − * and whole numbers below 1000, separated by spaces.')
      const ops = toks.filter((x) => '+-*'.includes(x)).length
      if (toks.length !== 2 * ops + 1) throw new Error('Each operator needs exactly two operands.')
      const A = t.array('t', toks, { label: 'tokens (read from the right)' })
      const S = t.stack('st', 'value stack')
      const st: number[] = []
      t.step('start', `A recursive evaluator would call itself for each operator and could nest as deep as the expression. Read from the right instead: an operator’s two operands are then already values on a stack.`, {})
      for (let i = toks.length - 1; i >= 0; i--) {
        const x = toks[i]
        A.clear()
        for (let k = i + 1; k < toks.length; k++) A.role(k, 'done')
        A.role(i, 'active')
        S.clear()
        if (!'+-*'.includes(x)) {
          st.push(Number(x))
          S.push(Number(x))
          t.step('push', `${x} is a number: push it.`, { token: x, depth: st.length })
          continue
        }
        if (st.length < 2) throw new Error('Each operator needs exactly two operands.')
        const a = st.pop() as number
        const b = st.pop() as number
        S.pop()
        S.pop()
        const r = x === '+' ? a + b : x === '-' ? a - b : a * b
        st.push(r)
        S.push(r)
        t.step('apply', `${x}: pop ${a} (first operand, on top) and ${b}, push ${a} ${x === '*' ? '×' : x === '-' ? '−' : '+'} ${b} = ${r}.`, { token: x, result: r })
      }
      if (st.length !== 1) throw new Error('Each operator needs exactly two operands.')
      A.clear()
      for (let k = 0; k < toks.length; k++) A.role(k, 'done')
      S.clear()
      t.step('done', `One value is left: ${st[0]}. The stack did the job of the call stack, and its size is limited only by memory, not by the language’s recursion limit.`, { result: st[0] })
    }),
}

export const algorithms2: Algorithm[] = [recPalindrome, recBinarySearch, recMergeSort, recPower, recTailFact, recFibMemo, recExplicitStack]
