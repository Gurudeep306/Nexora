import { trace, type Tracer } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Dynamic programming I, part 1: from recursion to DP, states and
 * transitions, memo or table. The current cell is the one being worked out;
 * the cells it reads are compared (at most two);
 * finished cells settle.
 */

export const nums = (v: unknown) => (v as number[]).map((x) => Math.trunc(Number(x)))
export const need = (ok: boolean, msg: string) => {
  if (!ok) throw new Error(msg)
}
export const DOT = '·'

/** A recursion tree that grows as calls happen. Exactly one node is current. */
export function callTree(t: Tracer, label: string) {
  const T = t.tree('calls', { label })
  let cur: string | null = null
  const focus = (id: string) => {
    if (cur && T.roles[cur] === 'active') T.role(cur, null)
    cur = id
    T.role(id, 'active')
  }
  const call = (parent: string | null, v: Scalar) => {
    const id = T.node(v)
    if (parent) T.addChild(parent, id)
    else T.addRoot(id)
    focus(id)
    return id
  }
  /** The call returned: it settles with the given role (no longer current). */
  const settle = (id: string, role: 'done' | 'dim') => {
    T.role(id, role)
    if (cur === id) cur = null
  }
  return { T, call, settle, focus }
}

/* ───────────────────────── 1. Plain recursion repeats work ───────────────────────── */

export const dp1FibTree: Algorithm = {
  id: 'dp1-fib-tree',
  title: 'Plain recursion solves the same problem again and again',
  blurb: 'fib(n) = fib(n − 1) + fib(n − 2). Watch how often the same smaller call is worked out from scratch.',
  legend: { active: 'the call running now', done: 'returned: the first time this value was worked out', dim: 'returned, but this value had been worked out before: wasted work' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '5', min: 1, max: 6 }],
  random: () => ({ n: String(rint(4, 6)) }),
  code: {
    pseudo: `
function fib(k)                           // @call
  if k < 2
    return k                              // @base
  return fib(k − 1) + fib(k − 2)          // @add
fib(n)                                    // @done`,
    cpp: `
long long fib(int k) {                            // @call
    if (k < 2)
        return k;                                 // @base
    return fib(k - 1) + fib(k - 2);               // @add
}
// fib(n);                                       // @done`,
    java: `
static long fib(int k) {                          // @call
    if (k < 2)
        return k;                                 // @base
    return fib(k - 1) + fib(k - 2);               // @add
}
// fib(n);                                       // @done`,
    python: `
def fib(k):                             # @call
    if k < 2:
        return k                        # @base
    return fib(k - 1) + fib(k - 2)      # @add

fib(n)                                  # @done`,
    js: `
function fib(k) {                                 // @call
  if (k < 2)
    return k;                                     // @base
  return fib(k - 1) + fib(k - 2);                 // @add
}
fib(n);                                           // @done`,
    c: `
long long fib(int k) {                            // @call
    if (k < 2)
        return k;                                 // @base
    return fib(k - 1) + fib(k - 2);               // @add
}
/* fib(n); */                                     // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 6, 'Pick n from 1 to 6.')
      const C = callTree(t, 'calls (each node is one call of fib)')
      const seen = new Set<number>()
      let calls = 0
      let repeats = 0
      const go = (k: number, parent: string | null): number => {
        calls++
        const me = C.call(parent, `f(${k})`)
        t.step('call', seen.has(k) ? `Call fib(${k}) again. Its answer is already known somewhere in the tree, but plain recursion does not remember it.` : `Call fib(${k}).`, { k, calls, repeats })
        let v: number
        if (k < 2) {
          v = k
          C.T.set(me, `f(${k})=${v}`)
          t.step('base', `fib(${k}) = ${k}: a base case, no more calls.`, { k, calls, repeats })
        } else {
          const a = go(k - 1, me)
          const b = go(k - 2, me)
          v = a + b
          C.focus(me)
          C.T.set(me, `f(${k})=${v}`)
          t.step('add', `Back in fib(${k}): ${a} + ${b} = ${v}.`, { k, calls, repeats })
        }
        if (seen.has(k)) repeats++
        C.settle(me, seen.has(k) ? 'dim' : 'done')
        seen.add(k)
        return v
      }
      const v = go(N, null)
      t.step('done', `fib(${N}) = ${v} took ${calls} calls, but only ${N + 1} different values exist (fib(0) to fib(${N})). ${repeats} calls redid work already done.`, { k: N, calls, repeats })
    }),
}

/* ───────────────────────── 2. Memoisation ───────────────────────── */

export const dp1FibMemo: Algorithm = {
  id: 'dp1-fib-memo',
  title: 'Memoisation: remember every answer',
  blurb: 'Same recursion, plus a memo table. Before working out fib(k), look it up; after working it out, write it down.',
  legend: { active: 'the call running now', done: 'worked out once and written to the memo', dim: 'answered from the memo: no calls below it', compare: 'the memo slot just read' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '6', min: 1, max: 9 }],
  random: () => ({ n: String(rint(5, 9)) }),
  code: {
    pseudo: `
memo ← array of n + 1 empty slots
function fib(k)                           // @call
  if memo[k] is filled
    return memo[k]                        // @hit
  if k < 2
    memo[k] ← k                           // @base
  else
    memo[k] ← fib(k − 1) + fib(k − 2)     // @store
  return memo[k]
fib(n)                                    // @done`,
    cpp: `
vector<long long> memo;   // memo.assign(n + 1, -1)
long long fib(int k) {                            // @call
    if (memo[k] != -1)
        return memo[k];                           // @hit
    if (k < 2)
        memo[k] = k;                              // @base
    else
        memo[k] = fib(k - 1) + fib(k - 2);        // @store
    return memo[k];
}
// fib(n);                                       // @done`,
    java: `
static long[] memo;       // memo = new long[n + 1]; Arrays.fill(memo, -1)
static long fib(int k) {                          // @call
    if (memo[k] != -1)
        return memo[k];                           // @hit
    if (k < 2)
        memo[k] = k;                              // @base
    else
        memo[k] = fib(k - 1) + fib(k - 2);        // @store
    return memo[k];
}
// fib(n);                                       // @done`,
    python: `
memo = {}
def fib(k):                             # @call
    if k in memo:
        return memo[k]                  # @hit
    if k < 2:
        memo[k] = k                     # @base
    else:
        memo[k] = fib(k - 1) + fib(k - 2)   # @store
    return memo[k]

fib(n)                                  # @done`,
    js: `
const memo = new Map();
function fib(k) {                                 // @call
  if (memo.has(k))
    return memo.get(k);                           // @hit
  if (k < 2)
    memo.set(k, k);                               // @base
  else
    memo.set(k, fib(k - 1) + fib(k - 2));         // @store
  return memo.get(k);
}
fib(n);                                           // @done`,
    c: `
long long memo[100];      /* every slot set to -1 first */
long long fib(int k) {                            // @call
    if (memo[k] != -1)
        return memo[k];                           // @hit
    if (k < 2)
        memo[k] = k;                              // @base
    else
        memo[k] = fib(k - 1) + fib(k - 2);        // @store
    return memo[k];
}
/* fib(n); */                                     // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 9, 'Pick n from 1 to 9.')
      const C = callTree(t, 'calls (each node is one call of fib)')
      const M = t.array('memo', Array(N + 1).fill(DOT), { label: 'memo[k] (· = not known yet)' })
      const memo: (number | null)[] = Array(N + 1).fill(null)
      let calls = 0
      const go = (k: number, parent: string | null): number => {
        calls++
        const me = C.call(parent, `f(${k})`)
        M.clear().ptr('k', k)
        for (let i = 0; i <= N; i++) if (memo[i] != null) M.role(i, 'done')
        t.step('call', `Call fib(${k}). First look at memo[${k}].`, { k, calls })
        if (memo[k] != null) {
          M.role(k, 'compare')
          C.T.set(me, `f(${k})=${memo[k]}`)
          C.settle(me, 'dim')
          t.step('hit', `memo[${k}] = ${memo[k]} is already there. Return it at once: no calls below this one.`, { k, calls })
          return memo[k] as number
        }
        if (k < 2) {
          memo[k] = k
        } else {
          const a = go(k - 1, me)
          const b = go(k - 2, me)
          memo[k] = a + b
          C.focus(me)
        }
        M.set(k, memo[k] as number)
        M.clear().ptr('k', k)
        for (let i = 0; i <= N; i++) if (memo[i] != null) M.role(i, 'done')
        C.T.set(me, `f(${k})=${memo[k]}`)
        if (k < 2) t.step('base', `Base case: memo[${k}] = ${k}.`, { k, calls })
        else t.step('store', `fib(${k}) = ${memo[k - 1]} + ${memo[k - 2]} = ${memo[k]}. Write it to memo[${k}] before returning.`, { k, calls })
        C.settle(me, 'done')
        return memo[k] as number
      }
      const v = go(N, null)
      M.clear().ptr('k', null)
      for (let i = 0; i <= N; i++) M.role(i, 'done')
      t.step('done', `fib(${N}) = ${v} with ${calls} calls instead of thousands: each value is worked out once, every other request is a lookup. That is dynamic programming.`, { k: N, calls })
    }),
}

/* ───────────────────────── 3. Climbing stairs ───────────────────────── */

export const dp1Stairs: Algorithm = {
  id: 'dp1-stairs',
  title: 'Climbing stairs: one state, one transition',
  blurb: 'ways[i] = number of ways to reach step i taking 1 or 2 steps at a time. The last move came from step i − 1 or step i − 2.',
  legend: { active: 'the step being worked out', compare: 'the two steps it comes from', done: 'finished' },
  inputs: [{ name: 'n', label: 'Steps n', type: 'number', default: '6', min: 1, max: 12 }],
  random: () => ({ n: String(rint(4, 12)) }),
  code: {
    pseudo: `
ways ← array of n + 1 numbers
ways[0] ← 1; ways[1] ← 1                  // @base
for i from 2 to n
  ways[i] ← ways[i − 1] + ways[i − 2]     // @fill
return ways[n]                            // @done`,
    cpp: `
vector<long long> ways(n + 1);
ways[0] = 1; ways[1] = 1;                         // @base
for (int i = 2; i <= n; i++)
    ways[i] = ways[i - 1] + ways[i - 2];          // @fill
return ways[n];                                   // @done`,
    java: `
long[] ways = new long[n + 1];
ways[0] = 1; ways[1] = 1;                         // @base
for (int i = 2; i <= n; i++)
    ways[i] = ways[i - 1] + ways[i - 2];          // @fill
return ways[n];                                   // @done`,
    python: `
ways = [0] * (n + 1)
ways[0] = ways[1] = 1                   # @base
for i in range(2, n + 1):
    ways[i] = ways[i - 1] + ways[i - 2] # @fill
return ways[n]                          # @done`,
    js: `
const ways = new Array(n + 1).fill(0);
ways[0] = 1; ways[1] = 1;                         // @base
for (let i = 2; i <= n; i++)
  ways[i] = ways[i - 1] + ways[i - 2];            // @fill
return ways[n];                                   // @done`,
    c: `
long long ways[64];
ways[0] = 1; ways[1] = 1;                         // @base
for (int i = 2; i <= n; i++)
    ways[i] = ways[i - 1] + ways[i - 2];          // @fill
return ways[n];                                   // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 12, 'Pick n from 1 to 12.')
      const W = t.array('ways', Array(N + 1).fill(DOT), { label: 'ways[i] = ways to reach step i' })
      const w: number[] = Array(N + 1).fill(0)
      w[0] = 1
      w[1] = 1
      W.set(0, 1)
      W.set(1, 1)
      W.role(0, 'done').role(1, 'done')
      t.step('base', 'ways[0] = 1 (stand still: one way) and ways[1] = 1 (one single step).', { i: 1, 'ways[i]': 1 })
      for (let i = 2; i <= N; i++) {
        w[i] = w[i - 1] + w[i - 2]
        W.set(i, w[i])
        W.clear()
        for (let j = 0; j < i - 2; j++) W.role(j, 'done')
        W.role(i - 1, 'compare').role(i - 2, 'compare').role(i, 'active')
        t.step('fill', `The last move into step ${i} was 1 step (from ${i - 1}) or 2 steps (from ${i - 2}): ways[${i}] = ${w[i - 1]} + ${w[i - 2]} = ${w[i]}.`, { i, 'ways[i]': w[i] })
      }
      W.clear()
      for (let j = 0; j <= N; j++) W.role(j, 'done')
      t.step('done', `ways[${N}] = ${w[N]}. Each cell was filled once from two earlier cells: O(n) time instead of exponential.`, { i: N, 'ways[i]': w[N] })
    }),
}

/* ───────────────────────── 4. Min cost climbing stairs ───────────────────────── */

export const dp1MinCost: Algorithm = {
  id: 'dp1-min-cost',
  title: 'Cheapest way up: a minimum over two choices',
  blurb: 'Stepping on step i costs cost[i]. Start on step 0 or 1 and reach the top, just past the last step, moving 1 or 2 steps at a time.',
  legend: { active: 'the step being worked out', compare: 'the ways in (after the choice: the cheaper one)', done: 'finished; at the end, on the cheapest route', dim: 'not on the cheapest route' },
  inputs: [{ name: 'cost', label: 'Costs', type: 'array', default: '10 15 20 5 25 10', maxLen: 9, min: 0, max: 99 }],
  random: () => ({ cost: Array.from({ length: rint(5, 9) }, () => rint(1, 30)).join(' ') }),
  code: {
    pseudo: `
best ← array of n + 1 numbers  // best[i] = cheapest way to stand on i
best[0] ← 0; best[1] ← 0                   // @base
for i from 2 to n
  one ← best[i − 1] + cost[i − 1]
  two ← best[i − 2] + cost[i − 2]          // @options
  best[i] ← min(one, two)                  // @pick
return best[n]                             // @done`,
    cpp: `
vector<int> best(n + 1, 0);                       // @base
for (int i = 2; i <= n; i++) {
    int one = best[i - 1] + cost[i - 1];
    int two = best[i - 2] + cost[i - 2];          // @options
    best[i] = min(one, two);                      // @pick
}
return best[n];                                   // @done`,
    java: `
int[] best = new int[n + 1];                      // @base
for (int i = 2; i <= n; i++) {
    int one = best[i - 1] + cost[i - 1];
    int two = best[i - 2] + cost[i - 2];          // @options
    best[i] = Math.min(one, two);                 // @pick
}
return best[n];                                   // @done`,
    python: `
best = [0] * (n + 1)                    # @base
for i in range(2, n + 1):
    one = best[i - 1] + cost[i - 1]
    two = best[i - 2] + cost[i - 2]     # @options
    best[i] = min(one, two)             # @pick
return best[n]                          # @done`,
    js: `
const best = new Array(n + 1).fill(0);            // @base
for (let i = 2; i <= n; i++) {
  const one = best[i - 1] + cost[i - 1];
  const two = best[i - 2] + cost[i - 2];          // @options
  best[i] = Math.min(one, two);                   // @pick
}
return best[n];                                   // @done`,
    c: `
int best[64] = {0};                               // @base
for (int i = 2; i <= n; i++) {
    int one = best[i - 1] + cost[i - 1];
    int two = best[i - 2] + cost[i - 2];          // @options
    best[i] = one < two ? one : two;              // @pick
}
return best[n];                                   // @done`,
  },
  run: ({ cost }) =>
    trace((t) => {
      const c = nums(cost)
      const n = c.length
      need(n >= 2 && n <= 9, 'Give 2 to 9 costs.')
      need(c.every((x) => x >= 0 && x <= 99), 'Costs go from 0 to 99.')
      const Cst = t.array('cost', [...c], { label: 'cost[i] (pay it when you leave step i)' })
      const B = t.array('best', Array(n + 1).fill(DOT), { label: 'best[i] = cheapest way to stand on step i (step n is the top)' })
      const best: number[] = Array(n + 1).fill(0)
      const from: number[] = Array(n + 1).fill(-1)
      B.set(0, 0)
      B.set(1, 0)
      B.role(0, 'done').role(1, 'done')
      t.step('base', 'You may start on step 0 or step 1 for free: best[0] = best[1] = 0.', { i: 1, one: '-', two: '-' })
      for (let i = 2; i <= n; i++) {
        const one = best[i - 1] + c[i - 1]
        const two = best[i - 2] + c[i - 2]
        B.clear()
        for (let j = 0; j < i - 2; j++) B.role(j, 'done')
        B.role(i, 'active').role(i - 1, 'compare').role(i - 2, 'compare')
        Cst.clear().ptr('i − 1', i - 1).ptr('i − 2', i - 2)
        t.step('options', `Into ${i === n ? 'the top' : `step ${i}`}: from step ${i - 1} costs ${best[i - 1]} + ${c[i - 1]} = ${one}; from step ${i - 2} costs ${best[i - 2]} + ${c[i - 2]} = ${two}.`, { i, one, two })
        best[i] = Math.min(one, two)
        from[i] = one <= two ? i - 1 : i - 2
        B.set(i, best[i])
        B.clear()
        for (let j = 0; j < i; j++) B.role(j, 'done')
        B.role(i, 'active').role(from[i], 'compare')
        B.arrow(from[i], i)
        t.step('pick', `Keep the cheaper: best[${i}] = ${best[i]}, coming from step ${from[i]}.`, { i, one, two })
      }
      Cst.ptr('i − 1', null).ptr('i − 2', null)
      B.clear()
      for (let j = 0; j <= n; j++) B.role(j, 'dim')
      for (let j = 0; j < n; j++) Cst.role(j, 'dim')
      const route: number[] = []
      for (let i = from[n]; i >= 0; i = i >= 2 ? from[i] : -1) {
        route.push(i)
        B.role(i, 'done')
        Cst.role(i, 'done')
      }
      B.role(n, 'done')
      t.step('done', `The top costs ${best[n]}. Following the cheaper arrows back gives the route: steps ${route.reverse().join(', ')}.`, { i: n, one: '-', two: '-' })
    }),
}

/* ───────────────────────── 5. Top-down: memo fills in call order ───────────────────────── */

const tribIn = [{ name: 'n', label: 'Steps n', type: 'number' as const, default: '5', min: 1, max: 7 }]

export const dp1TopDown: Algorithm = {
  id: 'dp1-topdown',
  title: 'Top-down: start at the question, recurse, remember',
  blurb: 'Ways to climb n steps taking 1, 2 or 3 at a time. The memo version starts at n and only asks for what it needs.',
  legend: { active: 'the call on top of the stack', done: 'known', compare: 'read straight from the memo' },
  inputs: tribIn,
  random: () => ({ n: String(rint(4, 7)) }),
  code: {
    pseudo: `
function ways(k)                          // @call
  if k < 0: return 0
  if k = 0: return 1                      // @base
  if memo[k] is filled: return memo[k]    // @hit
  memo[k] ← ways(k − 1) + ways(k − 2) + ways(k − 3)   // @store
  return memo[k]
ways(n)                                   // @done`,
    cpp: `
long long ways(int k) {                           // @call
    if (k < 0) return 0;
    if (k == 0) return 1;                         // @base
    if (memo[k] != -1) return memo[k];            // @hit
    memo[k] = ways(k - 1) + ways(k - 2) + ways(k - 3);   // @store
    return memo[k];
}
// ways(n);                                      // @done`,
    java: `
static long ways(int k) {                         // @call
    if (k < 0) return 0;
    if (k == 0) return 1;                         // @base
    if (memo[k] != -1) return memo[k];            // @hit
    memo[k] = ways(k - 1) + ways(k - 2) + ways(k - 3);   // @store
    return memo[k];
}
// ways(n);                                      // @done`,
    python: `
def ways(k):                            # @call
    if k < 0: return 0
    if k == 0: return 1                 # @base
    if k in memo: return memo[k]        # @hit
    memo[k] = ways(k - 1) + ways(k - 2) + ways(k - 3)   # @store
    return memo[k]

ways(n)                                 # @done`,
    js: `
function ways(k) {                                // @call
  if (k < 0) return 0;
  if (k === 0) return 1;                          // @base
  if (memo.has(k)) return memo.get(k);            // @hit
  memo.set(k, ways(k - 1) + ways(k - 2) + ways(k - 3));   // @store
  return memo.get(k);
}
ways(n);                                          // @done`,
    c: `
long long ways(int k) {                           // @call
    if (k < 0) return 0;
    if (k == 0) return 1;                         // @base
    if (memo[k] != -1) return memo[k];            // @hit
    memo[k] = ways(k - 1) + ways(k - 2) + ways(k - 3);   // @store
    return memo[k];
}
/* ways(n); */                                    // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 7, 'Pick n from 1 to 7.')
      const S = t.stack('stack', 'call stack (top = running)')
      const M = t.array('memo', [1, ...Array(N).fill(DOT)], { label: 'memo[k] = ways to climb k steps' })
      const memo: (number | null)[] = [1, ...Array(N).fill(null)]
      let filled = 0
      const paint = (k: number, role: 'compare' | null) => {
        M.clear().ptr('k', k >= 0 ? k : null)
        for (let i = 0; i <= N; i++) if (memo[i] != null) M.role(i, 'done')
        if (role && k >= 0) M.role(k, role)
        if (S.length) S.role(S.length - 1, 'active')
      }
      const go = (k: number): number => {
        S.push(`ways(${k})`)
        if (S.length > 1) S.role(S.length - 2, null)
        paint(k, null)
        t.step('call', `Call ways(${k}).`, { k, depth: S.length, filled })
        let v: number
        if (k <= 0) {
          v = k === 0 ? 1 : 0
          paint(k, null)
          t.step('base', k === 0 ? 'ways(0) = 1: standing at the top already is one way.' : `ways(${k}) = 0: overshot the top.`, { k, depth: S.length, filled })
        } else if (memo[k] != null) {
          v = memo[k] as number
          paint(k, 'compare')
          t.step('hit', `memo[${k}] = ${v} is known: return it without recursing.`, { k, depth: S.length, filled })
        } else {
          v = go(k - 1) + go(k - 2) + go(k - 3)
          memo[k] = v
          filled++
          M.set(k, v)
          paint(k, null)
          t.step('store', `ways(${k}) = ways(${k - 1}) + ways(${k - 2}) + ways(${k - 3}) = ${v}. Store it in memo[${k}].`, { k, depth: S.length, filled })
        }
        S.role(S.length - 1, null)
        S.pop()
        if (S.length) S.role(S.length - 1, 'active')
        return v
      }
      const v = go(N)
      paint(-1, null)
      t.step('done', `ways(${N}) = ${v}. The memo filled from small k up, but only because the calls went down to k = 0 first. The stack grew to depth ${N + 1}.`, { k: N, depth: 0, filled })
    }),
}

/* ───────────────────────── 6. Bottom-up: the table in order ───────────────────────── */

export const dp1BottomUp: Algorithm = {
  id: 'dp1-bottomup',
  title: 'Bottom-up: fill the table smallest first',
  blurb: 'The same recurrence as a loop. Order the states so that everything a cell reads is already filled.',
  legend: { active: 'the cell being filled', compare: 'the cell it adds', done: 'filled' },
  inputs: tribIn,
  random: () => ({ n: String(rint(4, 7)) }),
  code: {
    pseudo: `
ways[0] ← 1                               // @base
for k from 1 to n
  ways[k] ← 0
  for step in [1, 2, 3]
    if k − step ≥ 0
      ways[k] ← ways[k] + ways[k − step]  // @add
return ways[n]                            // @done`,
    cpp: `
vector<long long> ways(n + 1, 0);
ways[0] = 1;                                      // @base
for (int k = 1; k <= n; k++)
    for (int step = 1; step <= 3; step++)
        if (k - step >= 0)
            ways[k] += ways[k - step];            // @add
return ways[n];                                   // @done`,
    java: `
long[] ways = new long[n + 1];
ways[0] = 1;                                      // @base
for (int k = 1; k <= n; k++)
    for (int step = 1; step <= 3; step++)
        if (k - step >= 0)
            ways[k] += ways[k - step];            // @add
return ways[n];                                   // @done`,
    python: `
ways = [0] * (n + 1)
ways[0] = 1                             # @base
for k in range(1, n + 1):
    for step in (1, 2, 3):
        if k - step >= 0:
            ways[k] += ways[k - step]   # @add
return ways[n]                          # @done`,
    js: `
const ways = new Array(n + 1).fill(0);
ways[0] = 1;                                      // @base
for (let k = 1; k <= n; k++)
  for (let step = 1; step <= 3; step++)
    if (k - step >= 0)
      ways[k] += ways[k - step];                  // @add
return ways[n];                                   // @done`,
    c: `
long long ways[64] = {0};
ways[0] = 1;                                      // @base
for (int k = 1; k <= n; k++)
    for (int step = 1; step <= 3; step++)
        if (k - step >= 0)
            ways[k] += ways[k - step];            // @add
return ways[n];                                   // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 7, 'Pick n from 1 to 7.')
      const W = t.array('ways', [1, ...Array(N).fill(DOT)], { label: 'ways[k] = ways to climb k steps' })
      const w: number[] = [1, ...Array(N).fill(0)]
      W.role(0, 'done')
      t.step('base', 'ways[0] = 1. Everything else starts at 0 and is built from smaller k.', { k: 0, step: '-', 'ways[k]': 1 })
      for (let k = 1; k <= N; k++) {
        for (let s = 1; s <= 3; s++) {
          if (k - s < 0) continue
          w[k] += w[k - s]
          W.set(k, w[k])
          W.clear()
          for (let j = 0; j < k; j++) W.role(j, 'done')
          W.role(k, 'active').role(k - s, 'compare')
          t.step('add', `ways[${k}] += ways[${k - s}] (the last move was ${s} step${s > 1 ? 's' : ''}): now ${w[k]}.`, { k, step: s, 'ways[k]': w[k] })
        }
      }
      W.clear()
      for (let j = 0; j <= N; j++) W.role(j, 'done')
      t.step('done', `ways[${N}] = ${w[N]}. No recursion and no stack: a plain loop in an order where every cell's inputs come first.`, { k: N, step: '-', 'ways[k]': w[N] })
    }),
}

/* ───────────────────────── 7. Keep only what you still need ───────────────────────── */

export const dp1Rolling: Algorithm = {
  id: 'dp1-rolling',
  title: 'Keep only the last two values',
  blurb: 'Climbing stairs reads only the two previous cells. Everything older can be forgotten, so two variables are enough.',
  legend: { active: 'the value being worked out', window: 'the two values still kept', dim: 'forgotten: never read again' },
  inputs: [{ name: 'n', label: 'Steps n', type: 'number', default: '7', min: 2, max: 12 }],
  random: () => ({ n: String(rint(4, 12)) }),
  code: {
    pseudo: `
prev2 ← 1; prev1 ← 1      // ways[0], ways[1]   // @base
for i from 2 to n
  cur ← prev1 + prev2                     // @add
  prev2 ← prev1; prev1 ← cur              // @slide
return prev1                              // @done`,
    cpp: `
long long prev2 = 1, prev1 = 1;                   // @base
for (int i = 2; i <= n; i++) {
    long long cur = prev1 + prev2;                // @add
    prev2 = prev1; prev1 = cur;                   // @slide
}
return prev1;                                     // @done`,
    java: `
long prev2 = 1, prev1 = 1;                        // @base
for (int i = 2; i <= n; i++) {
    long cur = prev1 + prev2;                     // @add
    prev2 = prev1; prev1 = cur;                   // @slide
}
return prev1;                                     // @done`,
    python: `
prev2, prev1 = 1, 1                     # @base
for i in range(2, n + 1):
    cur = prev1 + prev2                 # @add
    prev2, prev1 = prev1, cur           # @slide
return prev1                            # @done`,
    js: `
let prev2 = 1, prev1 = 1;                         // @base
for (let i = 2; i <= n; i++) {
  const cur = prev1 + prev2;                      // @add
  prev2 = prev1; prev1 = cur;                     // @slide
}
return prev1;                                     // @done`,
    c: `
long long prev2 = 1, prev1 = 1;                   // @base
for (int i = 2; i <= n; i++) {
    long long cur = prev1 + prev2;                // @add
    prev2 = prev1; prev1 = cur;                   // @slide
}
return prev1;                                     // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 2 && N <= 12, 'Pick n from 2 to 12.')
      const W = t.array('ways', [1, 1, ...Array(N - 1).fill(DOT)], { label: 'ways[i] as the full table would hold it' })
      const w: number[] = [1, 1]
      W.role(0, 'window').role(1, 'window').ptr('prev2', 0).ptr('prev1', 1)
      t.step('base', 'prev2 = ways[0] = 1, prev1 = ways[1] = 1. Only these two are kept.', { prev2: 1, prev1: 1, cur: '-' })
      for (let i = 2; i <= N; i++) {
        w[i] = w[i - 1] + w[i - 2]
        W.set(i, w[i])
        W.clear()
        for (let j = 0; j < i - 2; j++) W.role(j, 'dim')
        W.role(i - 2, 'window').role(i - 1, 'window').role(i, 'active')
        t.step('add', `cur = prev1 + prev2 = ${w[i - 1]} + ${w[i - 2]} = ${w[i]}.`, { prev2: w[i - 2], prev1: w[i - 1], cur: w[i] })
        W.clear()
        for (let j = 0; j < i - 1; j++) W.role(j, 'dim')
        W.role(i - 1, 'window').role(i, 'window').ptr('prev2', i - 1).ptr('prev1', i)
        t.step('slide', `Slide: prev2 = ${w[i - 1]}, prev1 = ${w[i]}. ways[${i - 2}] will never be read again, so it is dropped.`, { prev2: w[i - 1], prev1: w[i], cur: w[i] })
      }
      t.step('done', `ways[${N}] = ${w[N]} using O(1) memory: two numbers instead of a table of ${N + 1}.`, { prev2: w[N - 1], prev1: w[N], cur: w[N] })
    }),
}

export const algorithms1: Algorithm[] = [dp1FibTree, dp1FibMemo, dp1Stairs, dp1MinCost, dp1TopDown, dp1BottomUp, dp1Rolling]
