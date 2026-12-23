import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Recursion topic — animations, part 1: the call stack, base cases and trust, recursion trees. */

type Frames = { clear(): Frames; role(i: number, r: 'active' | 'done' | null): Frames; length: number }

/** Light the top frame of a call stack (the one running now). */
export const top = (S: Frames) => {
  S.clear()
  if (S.length) S.role(S.length - 1, 'active')
}

const letters = (s: unknown) => String(s ?? '').replace(/[^a-z]/gi, '').toLowerCase()

/* ───────────────────────── 1. Factorial on the call stack ───────────────────────── */

export const recFactStack: Algorithm = {
  id: 'rec-fact-stack',
  title: 'Factorial on the call stack',
  blurb: 'Each call waits for the one below it. The stack grows to the base case, then the answers flow back up.',
  legend: { active: 'running frame', done: 'returned' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '4', min: 1, max: 7 }],
  random: () => ({ n: String(rint(2, 6)) }),
  code: {
    pseudo: `
fact(n):                      // @call
  if n ≤ 1: return 1          // @base
  return n × fact(n − 1)      // @ret`,
    cpp: `
long long fact(int n) {        // @call
    if (n <= 1) return 1;      // @base
    return n * fact(n - 1);    // @ret
}`,
    java: `
static long fact(int n) {      // @call
    if (n <= 1) return 1;      // @base
    return n * fact(n - 1);    // @ret
}`,
    python: `
def fact(n):                   # @call
    if n <= 1: return 1        # @base
    return n * fact(n - 1)     # @ret`,
    js: `
function fact(n) {             // @call
  if (n <= 1) return 1;        // @base
  return n * fact(n - 1);      // @ret
}`,
    c: `
long long fact(int n) {        // @call
    if (n <= 1) return 1;      // @base
    return n * fact(n - 1);    // @ret
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.floor(n as number)
      if (N < 1 || N > 7) throw new Error('Use n from 1 to 7.')
      const S = t.stack('cs', 'call stack (top = running)')
      for (let k = N; k >= 1; k--) {
        S.push(k > 1 ? `fact(${k}): waits for fact(${k - 1})` : `fact(1)`)
        top(S)
        if (k > 1) t.step('call', `fact(${k}) cannot answer yet: it needs fact(${k - 1}). Its frame stays on the stack, waiting, and a new frame starts on top.`, { n: k, frames: S.length })
      }
      S.set(S.length - 1, 'fact(1) = 1')
      top(S)
      t.step('base', `fact(1) is the base case: it returns 1 without calling anyone. The stack is ${S.length} frame${S.length > 1 ? 's' : ''} deep, its deepest point.`, { n: 1, frames: S.length })
      let val = 1
      for (let k = 2; k <= N; k++) {
        S.pop()
        val *= k
        S.set(S.length - 1, `fact(${k}) = ${k} × ${val / k} = ${val}`)
        top(S)
        t.step('ret', `fact(${k - 1}) returned ${val / k} and its frame is gone. fact(${k}) resumes where it stopped: ${k} × ${val / k} = ${val}.`, { n: k, result: val, frames: S.length })
      }
      S.clear().role(0, 'done')
      t.step('ret', `fact(${N}) = ${val}. ${N} calls, ${N} frames at the deepest point: O(n) time and O(n) stack.`, { result: val })
    }),
}

/* ───────────────────────── 2. Before the call, after the call ───────────────────────── */

export const recUpDown: Algorithm = {
  id: 'rec-up-down',
  title: 'Printing before and after the call',
  blurb: 'Code before the recursive call runs on the way down; code after it runs on the way back up, in reverse order.',
  legend: { active: 'running frame', new: 'just printed', done: 'returned' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '3', min: 1, max: 5 }],
  random: () => ({ n: String(rint(2, 5)) }),
  code: {
    pseudo: `
go(n):
  if n = 0: return            // @base
  print n                     // @down
  go(n − 1)
  print n                     // @up`,
    cpp: `
void go(int n) {
    if (n == 0) return;        // @base
    cout << n << ' ';          // @down
    go(n - 1);
    cout << n << ' ';          // @up
}`,
    java: `
static void go(int n) {
    if (n == 0) return;        // @base
    System.out.print(n + " "); // @down
    go(n - 1);
    System.out.print(n + " "); // @up
}`,
    python: `
def go(n):
    if n == 0: return          # @base
    print(n, end=' ')          # @down
    go(n - 1)
    print(n, end=' ')          # @up`,
    js: `
function go(n) {
  if (n === 0) return;         // @base
  out.push(n);                 // @down
  go(n - 1);
  out.push(n);                 // @up
}`,
    c: `
void go(int n) {
    if (n == 0) return;        // @base
    printf("%d ", n);          // @down
    go(n - 1);
    printf("%d ", n);          // @up
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.floor(n as number)
      if (N < 1 || N > 5) throw new Error('Use n from 1 to 5.')
      const S = t.stack('cs', 'call stack')
      const out = t.array('out', [], { label: 'printed so far' })
      const mark = () => {
        out.clear()
        if (out.values().length) out.role(out.values().length - 1, 'new')
      }
      for (let k = N; k >= 1; k--) {
        S.push(`go(${k})`)
        S.clear()
        out.push(k)
        mark()
        t.step('down', `go(${k}) prints ${k} before its call, then calls go(${k - 1}) and waits.`, { n: k })
      }
      S.push('go(0)')
      top(S)
      out.clear()
      t.step('base', 'go(0) returns at once. Now each waiting frame resumes, newest first, and runs its second print.', { n: 0 })
      S.pop()
      for (let k = 1; k <= N; k++) {
        S.clear()
        out.push(k)
        mark()
        t.step('up', `go(${k}) resumes after its call and prints ${k} again, then returns.`, { n: k })
        S.pop()
      }
      out.clear()
      for (let i = 0; i < 2 * N; i++) out.role(i, 'done')
      t.step('up', `Output: ${out.values().join(' ')}. Down the stack in order, back up in reverse: that is why printing after the call reverses things.`, {})
    }),
}

/* ───────────────────────── 3. Base case and trust: summing an array ───────────────────────── */

export const recSumTrust: Algorithm = {
  id: 'rec-sum-trust',
  title: 'Trust the smaller call: the sum of an array',
  blurb: 'sum(i) = a[i] + sum(i + 1). Assume the smaller call is right; only the base case is solved directly.',
  legend: { active: 'running frame', window: 'the part the smaller call handles', compare: 'a[i]', done: 'returned' },
  inputs: [{ name: 'arr', label: 'Array', type: 'array', default: '3 1 4 1 5', maxLen: 7 }],
  random: () => ({ arr: list(rarr(rint(3, 6), 1, 9)) }),
  code: {
    pseudo: `
sum(i):                       // @call
  if i = n: return 0          // @base
  return a[i] + sum(i + 1)    // @ret`,
    cpp: `
long long sum(int i) {                 // @call
    if (i == n) return 0;              // @base
    return a[i] + sum(i + 1);          // @ret
}`,
    java: `
static long sum(int i) {               // @call
    if (i == n) return 0;              // @base
    return a[i] + sum(i + 1);          // @ret
}`,
    python: `
def total(i):                          # @call
    if i == n: return 0                # @base
    return a[i] + total(i + 1)         # @ret`,
    js: `
function sum(i) {                      // @call
  if (i === n) return 0;               // @base
  return a[i] + sum(i + 1);            // @ret
}`,
    c: `
long long sum(int i) {                 // @call
    if (i == n) return 0;              // @base
    return a[i] + sum(i + 1);          // @ret
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = arr as number[]
      const n = a.length
      if (!n) throw new Error('Give at least one number.')
      const A = t.array('a', a, { label: 'a' })
      const S = t.stack('cs', 'call stack')
      for (let i = 0; i < n; i++) {
        S.push(`sum(${i}) = ${a[i]} + sum(${i + 1})`)
        top(S)
        A.clear().role(i, 'compare')
        A.range(i + 1 < n ? [{ from: i + 1, to: n - 1, role: 'window', label: `sum(${i + 1})` }] : [])
        t.step('call', `sum(${i}) = a[${i}] + sum(${i + 1}) = ${a[i]} + (the sum of the rest). Trust sum(${i + 1}) to be right; it is the same question on a shorter part.`, { i })
      }
      S.push(`sum(${n}) = 0`)
      top(S)
      A.clear().range([])
      t.step('base', `sum(${n}) asks for the sum of nothing: 0. This is the base case, answered without another call. Every chain of trust ends here.`, { i: n })
      let acc = 0
      S.pop()
      for (let i = n - 1; i >= 0; i--) {
        acc += a[i]
        S.set(S.length - 1, `sum(${i}) = ${acc}`)
        top(S)
        A.clear()
        for (let k = i; k < n; k++) A.role(k, 'done')
        t.step('ret', `sum(${i}) gets ${acc - a[i]} back and returns ${a[i]} + ${acc - a[i]} = ${acc}.`, { i, result: acc })
        S.pop()
      }
      t.step('ret', `Total ${acc}. ${n + 1} calls and ${n + 1} frames at the deepest point. The base case stops the recursion; trust in the smaller call builds the answer.`, { result: acc })
    }),
}

/* ───────────────────────── 4. Tower of Hanoi ───────────────────────── */

export const recHanoi: Algorithm = {
  id: 'rec-hanoi',
  title: 'Tower of Hanoi',
  blurb: 'Move n − 1 disks out of the way, move the largest, move the n − 1 back on top. 2ⁿ − 1 moves.',
  legend: { active: 'disk just moved' },
  inputs: [{ name: 'n', label: 'disks', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ n: String(rint(2, 4)) }),
  code: {
    pseudo: `
hanoi(n, from, via, to):
  if n = 0: return            // @plan
  hanoi(n − 1, from, to, via)
  move disk n: from → to      // @move
  hanoi(n − 1, via, from, to) // @done`,
    cpp: `
void hanoi(int n, char a, char b, char c) {
    if (n == 0) return;                    // @plan
    hanoi(n - 1, a, c, b);
    cout << a << ' ' << c << '\\n';         // @move
    hanoi(n - 1, b, a, c);                 // @done
}`,
    java: `
static void hanoi(int n, char a, char b, char c) {
    if (n == 0) return;                    // @plan
    hanoi(n - 1, a, c, b);
    out.append(a).append(' ').append(c);   // @move
    hanoi(n - 1, b, a, c);                 // @done
}`,
    python: `
def hanoi(n, a, b, c):
    if n == 0: return                      # @plan
    hanoi(n - 1, a, c, b)
    print(a, c)                            # @move
    hanoi(n - 1, b, a, c)                  # @done`,
    js: `
function hanoi(n, a, b, c) {
  if (n === 0) return;                     // @plan
  hanoi(n - 1, a, c, b);
  out.push(a + ' ' + c);                   // @move
  hanoi(n - 1, b, a, c);                   // @done
}`,
    c: `
void hanoi(int n, char a, char b, char c) {
    if (n == 0) return;                    // @plan
    hanoi(n - 1, a, c, b);
    printf("%c %c\\n", a, c);               // @move
    hanoi(n - 1, b, a, c);                 // @done
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.floor(n as number)
      if (N < 1 || N > 4) throw new Error('Use 1 to 4 disks.')
      const pegs = { A: t.stack('A', 'peg A'), B: t.stack('B', 'peg B'), C: t.stack('C', 'peg C') }
      const size = (d: number) => `disk ${d}`
      for (let d = N; d >= 1; d--) pegs.A.push(size(d))
      t.step('plan', `Move ${N} disk${N > 1 ? 's' : ''} from A to C. Plan: move the top ${N - 1} to B, the largest to C, then the ${N - 1} from B onto it. The ${N - 1}-disk moves are the same puzzle, so trust the recursion.`, { n: N })
      let moves = 0
      const clearAll = () => Object.values(pegs).forEach((p) => p.clear())
      const go = (k: number, from: 'A' | 'B' | 'C', via: 'A' | 'B' | 'C', to: 'A' | 'B' | 'C') => {
        if (k === 0) return
        go(k - 1, from, to, via)
        pegs[from].pop()
        pegs[to].push(size(k))
        moves++
        clearAll()
        pegs[to].role(pegs[to].length - 1, 'active')
        t.step('move', `Move ${moves}: disk ${k} from ${from} to ${to}.${k === N ? ' This is the largest disk’s only move: the other disks are all on the spare peg.' : ''}`, { move: moves, disk: k })
        go(k - 1, via, from, to)
      }
      go(N, 'A', 'B', 'C')
      clearAll()
      t.step('done', `Done in ${moves} moves = 2^${N} − 1. Each extra disk doubles the work plus one: M(n) = 2·M(n − 1) + 1.`, { moves })
    }),
}

/* ───────────────────────── 5. The recursion tree of Fibonacci ───────────────────────── */

export const recFibTree: Algorithm = {
  id: 'rec-fib-tree',
  title: 'The recursion tree of fib(n)',
  blurb: 'Each call makes two more. The same values are computed again and again, and the tree grows exponentially.',
  legend: { active: 'running call', done: 'returned (value in its note)' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '5', min: 1, max: 6 }],
  random: () => ({ n: String(rint(3, 6)) }),
  code: {
    pseudo: `
fib(n):                          // @call
  if n < 2: return n             // @base
  return fib(n − 1) + fib(n − 2) // @ret`,
    cpp: `
long long fib(int n) {                   // @call
    if (n < 2) return n;                 // @base
    return fib(n - 1) + fib(n - 2);      // @ret
}`,
    java: `
static long fib(int n) {                 // @call
    if (n < 2) return n;                 // @base
    return fib(n - 1) + fib(n - 2);      // @ret
}`,
    python: `
def fib(n):                              # @call
    if n < 2: return n                   # @base
    return fib(n - 1) + fib(n - 2)       # @ret`,
    js: `
function fib(n) {                        // @call
  if (n < 2) return n;                   // @base
  return fib(n - 1) + fib(n - 2);        // @ret
}`,
    c: `
long long fib(int n) {                   // @call
    if (n < 2) return n;                 // @base
    return fib(n - 1) + fib(n - 2);      // @ret
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.floor(n as number)
      if (N < 1 || N > 6) throw new Error('Use n from 1 to 6.')
      const T = t.tree('rt', { label: 'recursion tree: one node per call' })
      let calls = 0
      const go = (k: number, parent: string | null): number => {
        const id = T.node(`fib(${k})`)
        if (parent) T.addChild(parent, id)
        else T.setRoot(id)
        calls++
        T.keep('done')
        T.role(id, 'active')
        if (k < 2) {
          T.role(id, 'done').note(id, `= ${k}`)
          t.step('base', `fib(${k}) is a base case: it returns ${k}. That is call number ${calls}.`, { n: k, calls })
          return k
        }
        t.step('call', `fib(${k}) needs fib(${k - 1}) and fib(${k - 2}). Call number ${calls}; it starts with fib(${k - 1}).`, { n: k, calls })
        const a = go(k - 1, id)
        const b = go(k - 2, id)
        T.keep('done')
        T.role(id, 'done').note(id, `= ${a + b}`)
        t.step('ret', `fib(${k}) = ${a} + ${b} = ${a + b}.`, { n: k, result: a + b })
        return a + b
      }
      const r = go(N, null)
      t.step('ret', `fib(${N}) = ${r} after ${calls} calls. The same small values were computed again and again; the call count grows like 1.618ⁿ.`, { result: r, calls })
    }),
}

/* ───────────────────────── 6. Subsets: take it or leave it ───────────────────────── */

export const recSubsets: Algorithm = {
  id: 'rec-subsets',
  title: 'Every subset: take it or leave it',
  blurb: 'At each letter the recursion branches twice: take it or skip it. n letters, 2ⁿ leaves, one per subset.',
  legend: { active: 'deciding now', found: 'a finished subset', done: 'explored' },
  inputs: [{ name: 's', label: 'Letters', type: 'string', default: 'abc', maxLen: 3 }],
  random: () => ({ s: ['ab', 'abc', 'xyz', 'pq'][rint(0, 3)] }),
  code: {
    pseudo: `
go(i, cur):
  if i = n: output cur          // @leaf
  go(i + 1, cur + s[i])         // @take
  go(i + 1, cur)                // @skip`,
    cpp: `
void go(int i, string cur) {
    if (i == n) { out.push_back(cur); return; }   // @leaf
    go(i + 1, cur + s[i]);                         // @take
    go(i + 1, cur);                                // @skip
}`,
    java: `
static void go(int i, String cur) {
    if (i == n) { out.add(cur); return; }          // @leaf
    go(i + 1, cur + s.charAt(i));                  // @take
    go(i + 1, cur);                                // @skip
}`,
    python: `
def go(i, cur):
    if i == n: out.append(cur); return             # @leaf
    go(i + 1, cur + s[i])                          # @take
    go(i + 1, cur)                                 # @skip`,
    js: `
function go(i, cur) {
  if (i === n) { out.push(cur); return; }         // @leaf
  go(i + 1, cur + s[i]);                           // @take
  go(i + 1, cur);                                  // @skip
}`,
    c: `
void go(int i, int len) {
    if (i == n) { cur[len] = 0; puts(cur); return; }   // @leaf
    cur[len] = s[i]; go(i + 1, len + 1);               // @take
    go(i + 1, len);                                    // @skip
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const w = letters(s)
      const n = w.length
      if (n < 1 || n > 3) throw new Error('Use 1 to 3 letters.')
      const T = t.tree('rt', { label: 'decision tree: left = take, right = skip' })
      let leaves = 0
      const go = (i: number, cur: string, parent: string | null, edge: string) => {
        const id = T.node(cur === '' ? '∅' : cur)
        if (parent) T.addChild(parent, id, edge)
        else T.setRoot(id)
        T.keep('done', 'found')
        if (i === n) {
          leaves++
          T.role(id, 'found')
          t.step('leaf', `All ${n} letters decided: subset ${cur === '' ? '∅ (empty)' : `{${cur.split('').join(', ')}}`}. Leaf ${leaves}.`, { subset: cur || '∅', leaves })
          return
        }
        T.role(id, 'active')
        t.step('take', `Letter ${w[i]}: first take it, then (after that branch is finished) skip it.`, { i, cur: cur || '∅' })
        go(i + 1, cur + w[i], id, `+${w[i]}`)
        T.keep('done', 'found')
        T.role(id, 'active')
        t.step('skip', `Back at ${cur === '' ? '∅' : cur}: now skip ${w[i]}.`, { i, cur: cur || '∅' })
        go(i + 1, cur, id, `−${w[i]}`)
        T.role(id, 'done')
      }
      go(0, '', null, '')
      T.keep('found')
      t.step('leaf', `${leaves} leaves = 2^${n}: each letter doubles the tree. Listing all subsets is Θ(2ⁿ), whatever the code looks like.`, { leaves })
    }),
}

/* ───────────────────────── 7. Permutations ───────────────────────── */

export const recPermutations: Algorithm = {
  id: 'rec-permutations',
  title: 'Every ordering: choose, recurse, undo',
  blurb: 'Pick each unused letter for the next place, recurse on the rest, then undo the choice. n! leaves.',
  legend: { active: 'choosing now', found: 'a finished ordering', done: 'explored', dim: 'already used' },
  inputs: [{ name: 's', label: 'Letters', type: 'string', default: 'abc', maxLen: 3 }],
  random: () => ({ s: ['ab', 'abc', 'xyz'][rint(0, 2)] }),
  code: {
    pseudo: `
go(cur):
  if |cur| = n: output cur        // @leaf
  for each unused letter c:
    mark c; go(cur + c)           // @choose
    unmark c                      // @undo`,
    cpp: `
void go(string &cur) {
    if (cur.size() == n) { out.push_back(cur); return; }   // @leaf
    for (int i = 0; i < n; i++) if (!used[i]) {
        used[i] = true; cur += s[i]; go(cur);               // @choose
        cur.pop_back(); used[i] = false;                    // @undo
    }
}`,
    java: `
static void go(StringBuilder cur) {
    if (cur.length() == n) { out.add(cur.toString()); return; }   // @leaf
    for (int i = 0; i < n; i++) if (!used[i]) {
        used[i] = true; cur.append(s.charAt(i)); go(cur);          // @choose
        cur.setLength(cur.length() - 1); used[i] = false;          // @undo
    }
}`,
    python: `
def go(cur):
    if len(cur) == n: out.append(cur); return                # @leaf
    for i in range(n):
        if not used[i]:
            used[i] = True; go(cur + s[i])                   # @choose
            used[i] = False                                  # @undo`,
    js: `
function go(cur) {
  if (cur.length === n) { out.push(cur); return; }          // @leaf
  for (let i = 0; i < n; i++) if (!used[i]) {
    used[i] = true; go(cur + s[i]);                          // @choose
    used[i] = false;                                         // @undo
  }
}`,
    c: `
void go(int len) {
    if (len == n) { cur[len] = 0; puts(cur); return; }       // @leaf
    for (int i = 0; i < n; i++) if (!used[i]) {
        used[i] = 1; cur[len] = s[i]; go(len + 1);           // @choose
        used[i] = 0;                                         // @undo
    }
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const w = letters(s)
      const n = w.length
      if (n < 1 || n > 3) throw new Error('Use 1 to 3 letters.')
      const T = t.tree('rt', { label: 'choice tree: each edge picks the next letter' })
      const U = t.array('used', w.split(''), { label: 'letters (grey = used)' })
      const used = Array(n).fill(false)
      const paint = () => {
        U.clear()
        used.forEach((u, i) => u && U.role(i, 'dim'))
      }
      let leaves = 0
      const go = (cur: string, parent: string | null, edge: string) => {
        const id = T.node(cur === '' ? '·' : cur)
        if (parent) T.addChild(parent, id, edge)
        else T.setRoot(id)
        T.keep('done', 'found')
        paint()
        if (cur.length === n) {
          leaves++
          T.role(id, 'found')
          t.step('leaf', `Every letter placed: ${cur}. Ordering ${leaves}.`, { order: cur, leaves })
          return
        }
        T.role(id, 'active')
        t.step('choose', `${cur === '' ? 'The first place' : `After ${cur}, the next place`}: ${n - cur.length} unused letter${n - cur.length > 1 ? 's' : ''} to try, in order.`, { cur: cur || '·' })
        for (let i = 0; i < n; i++) {
          if (used[i]) continue
          used[i] = true
          go(cur + w[i], id, w[i])
          used[i] = false
          T.keep('done', 'found')
          T.role(id, 'active')
          paint()
          t.step('undo', `Back at ${cur === '' ? 'the start' : cur}: give ${w[i]} back, so the next choice can use it.`, { cur: cur || '·' })
        }
        T.role(id, 'done')
      }
      go('', null, '')
      T.keep('found')
      U.clear()
      t.step('leaf', `${leaves} orderings = ${n}!: ${n} choices, then ${n - 1}, … then 1.`, { leaves })
    }),
}

/* ───────────────────────── 8. Reverse a string ───────────────────────── */

export const recReverse: Algorithm = {
  id: 'rec-reverse',
  title: 'Reverse: swap the ends, recurse on the middle',
  blurb: 'rev(i, j) swaps s[i] and s[j] and calls rev(i + 1, j − 1). It stops when the pointers meet.',
  legend: { compare: 'being swapped', done: 'in its final place', window: 'the smaller problem' },
  inputs: [{ name: 's', label: 'Word', type: 'string', default: 'stressed', maxLen: 8 }],
  random: () => ({ s: ['drawer', 'stressed', 'level', 'abcdefg', 'recur'][rint(0, 4)] }),
  code: {
    pseudo: `
rev(i, j):                      // @start
  if i ≥ j: return              // @base
  swap s[i], s[j]               // @swap
  rev(i + 1, j − 1)`,
    cpp: `
void rev(string &s, int i, int j) {   // @start
    if (i >= j) return;               // @base
    swap(s[i], s[j]);                 // @swap
    rev(s, i + 1, j - 1);
}`,
    java: `
static void rev(char[] s, int i, int j) {   // @start
    if (i >= j) return;                     // @base
    char t = s[i]; s[i] = s[j]; s[j] = t;   // @swap
    rev(s, i + 1, j - 1);
}`,
    python: `
def rev(s, i, j):                     # @start
    if i >= j: return                 # @base
    s[i], s[j] = s[j], s[i]           # @swap
    rev(s, i + 1, j - 1)`,
    js: `
function rev(s, i, j) {               // @start
  if (i >= j) return;                 // @base
  [s[i], s[j]] = [s[j], s[i]];        // @swap
  rev(s, i + 1, j - 1);
}`,
    c: `
void rev(char *s, int i, int j) {     // @start
    if (i >= j) return;               // @base
    char t = s[i]; s[i] = s[j]; s[j] = t;   // @swap
    rev(s, i + 1, j - 1);
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const w = String(s ?? '').trim()
      if (!w.length) throw new Error('Type a word.')
      const chars = w.split('')
      const A = t.array('s', chars, { label: 's' })
      const n = chars.length
      A.ptr('i', 0).ptr('j', n - 1)
      A.range(n > 1 ? [{ from: 0, to: n - 1, role: 'window', label: 'rev(0, ' + (n - 1) + ')' }] : [])
      t.step('start', `rev(0, ${n - 1}) on “${w}”: swap the two ends, then let the call on the middle do the rest.`, { i: 0, j: n - 1 })
      let i = 0
      let j = n - 1
      let swaps = 0
      while (i < j) {
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        for (let k = j + 1; k < n; k++) A.role(k, 'done')
        A.swap(i, j)
        A.role(i, 'compare').role(j, 'compare').ptr('i', i).ptr('j', j)
        A.range(i + 1 < j - 1 ? [{ from: i + 1, to: j - 1, role: 'window', label: `rev(${i + 1}, ${j - 1})` }] : [])
        swaps++
        t.step('swap', `rev(${i}, ${j}): swap ${chars[i]} and ${chars[j]}. Both are now final; rev(${i + 1}, ${j - 1}) handles the middle.`, { i, j, swaps })
        ;[chars[i], chars[j]] = [chars[j], chars[i]]
        i++
        j--
      }
      A.clear().range([])
      for (let k = 0; k < n; k++) A.role(k, 'done')
      A.ptr('i', null).ptr('j', null)
      t.step('base', `rev(${i}, ${j}): i ≥ j, so at most one letter is left and it is already in place. Result “${chars.join('')}” after ${swaps} swap${swaps === 1 ? '' : 's'}: ⌊n/2⌋.`, { i, j, swaps })
    }),
}

export const algorithms1: Algorithm[] = [recFactStack, recUpDown, recSumTrust, recHanoi, recFibTree, recSubsets, recPermutations, recReverse]
