import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint, rarr } from '../../../algorithms/util'

/*
 * Recursion — factorial's frames piling up and unwinding, a list summed as
 * "first + sum of the rest", and the call tree of naive Fibonacci.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Factorial: frames pile up, then unwind ───────────── */

export const recFact: Algorithm = {
  id: 'pl-rec-fact',
  title: 'Factorial, frame by frame',
  blurb: 'fact(n) waits for fact(n - 1), which waits for fact(n - 2), down to the base case. Then the answers come back up, one multiplication per frame.',
  legend: { new: 'the call running now', dim: 'waiting for the call above it', found: 'base case', write: 'returning its answer' },
  inputs: [{ name: 'n', label: 'n (0 to 6)', type: 'number', default: '4', min: 0, max: 6 }],
  random: () => ({ n: String(rint(2, 6)) }),
  code: {
    pseudo: `
function fact(n):
    if n = 0: return 1           // @base
    return n * fact(n - 1)       // @call,ret
print fact(4)                    // @start,done`,
    c: `
int fact(int n) {
    if (n == 0) return 1;        // @base
    return n * fact(n - 1);      // @call,ret
}
printf("%d\\n", fact(4));         // @start,done`,
    java: `
static int fact(int n) {
    if (n == 0) return 1;        // @base
    return n * fact(n - 1);      // @call,ret
}
System.out.println(fact(4));     // @start,done`,
    python: `
def fact(n):
    if n == 0: return 1          # @base
    return n * fact(n - 1)       # @call,ret
print(fact(4))                   # @start,done`,
  },
  run: (inp) => {
    const n = num(inp.n, 4, 0, 6)
    return trace((t) => {
      const S = t.stack('stack', 'call stack')
      const focus = (top: 'new' | 'found' | 'write') => {
        S.clear()
        for (let k = 0; k < S.length - 1; k++) S.role(k, 'dim')
        S.role(S.length - 1, top)
      }
      S.push(`main: print fact(${n})`)
      focus('new')
      t.step('start', `main calls fact(${n}).`, { n })
      for (let k = n; k >= 1; k--) {
        S.push(`fact(${k}): ${k} * fact(${k - 1})`)
        focus('new')
        t.step('call', `fact(${k}): ${k} is not 0, so it needs fact(${k - 1}) first. It calls it and waits; its frame stays on the stack.`, { n: k, depth: S.length - 1 })
      }
      S.push('fact(0): return 1')
      focus('found')
      t.step('base', `fact(0) is the base case: it returns 1 without calling anything. ${n + 1} fact frame${n === 0 ? ' is' : 's are'} on the stack, the deepest point.`, { n: 0, depth: S.length - 1, result: 1 })
      let r = 1
      S.pop()
      for (let k = 1; k <= n; k++) {
        const got = r
        r = k * r
        S.set(S.length - 1, `fact(${k}) = ${k} * ${got} = ${r}`)
        focus('write')
        t.step('ret', `fact(${k - 1}) returned ${got}, so fact(${k}) can finish: ${k} * ${got} = ${r}. It returns, and its frame is wiped.`, { n: k, depth: S.length - 1, result: r })
        S.pop()
      }
      S.set(0, `main: fact(${n}) = ${r}`)
      focus('found')
      t.print(String(r))
      t.step('done', `Back in main with fact(${n}) = ${r}.${n === 0 ? ' fact(0) is the base case, so no multiplication was needed.' : ' Each frame did one multiplication, on the way back up.'}`, { result: r })
    })
  },
}

/* ───────────── Sum of a list: first + sum of the rest ───────────── */

export const recSum: Algorithm = {
  id: 'pl-rec-sum',
  title: 'First plus the sum of the rest',
  blurb: 'sum(from i) = xs[i] + sum(from i + 1). Each call hands a list one shorter to the next, until the empty rest, whose sum is 0.',
  legend: { window: 'the part this call must sum', new: 'the call running now', dim: 'waiting', found: 'base case', write: 'returning its answer' },
  inputs: [{ name: 'xs', label: 'the list', type: 'array', default: '4 7 1 8', maxLen: 6 }],
  random: () => ({ xs: rarr(rint(3, 6), 1, 9).join(' ') }),
  code: {
    pseudo: `
function total(xs, i):
    if i = length of xs: return 0      // @base
    return xs[i] + total(xs, i + 1)    // @call,ret
print total(xs, 0)                     // @start,done`,
    python: `
def total(xs, i):
    if i == len(xs): return 0          # @base
    return xs[i] + total(xs, i + 1)    # @call,ret
print(total(xs, 0))                    # @start,done`,
    java: `
static int total(int[] xs, int i) {
    if (i == xs.length) return 0;          // @base
    return xs[i] + total(xs, i + 1);       // @call,ret
}
System.out.println(total(xs, 0));          // @start,done`,
    js: `
function total(xs, i) {
  if (i === xs.length) return 0;        // @base
  return xs[i] + total(xs, i + 1);      // @call,ret
}
console.log(total(xs, 0));              // @start,done`,
  },
  run: (inp) => {
    const raw = Array.isArray(inp.xs) ? inp.xs.filter((v) => Number.isFinite(v)).slice(0, 6).map((v) => Math.trunc(v)) : []
    const xs = raw.length ? raw : [4, 7, 1, 8]
    const n = xs.length
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs' })
      const S = t.stack('stack', 'call stack')
      const focus = (top: 'new' | 'found' | 'write') => {
        S.clear()
        for (let k = 0; k < S.length - 1; k++) S.role(k, 'dim')
        S.role(S.length - 1, top)
      }
      const rest = (i: number) => (i < n ? A.range([{ from: i, to: n - 1, role: 'window', label: `from ${i}` }]) : A.range([]))
      S.push('main')
      focus('new')
      t.step('start', `total(i) sums the items from index i to the end. main asks for total(0), the sum of all ${n} items.`, { i: 0 })
      for (let i = 0; i < n; i++) {
        rest(i)
        A.ptr('i', i)
        S.push(`total(${i}): ${xs[i]} + total(${i + 1})`)
        focus('new')
        t.step('call', `total(${i}) must sum ${n - i} item${n - i === 1 ? '' : 's'}. It takes the first, ${xs[i]}, and trusts total(${i + 1}) to sum the rest.`, { i, 'xs[i]': xs[i] })
      }
      rest(n)
      A.ptr('i', null)
      S.push(`total(${n}): empty, 0`)
      focus('found')
      t.step('base', `total(${n}): nothing is left. The sum of no items is 0. This base case is what stops the calls.`, { i: n, result: 0 })
      S.pop()
      let r = 0
      for (let i = n - 1; i >= 0; i--) {
        const got = r
        r = xs[i] + got
        rest(i)
        A.ptr('i', i)
        S.set(S.length - 1, `total(${i}) = ${xs[i]} + ${got} = ${r}`)
        focus('write')
        t.step('ret', `The rest summed to ${got}, so total(${i}) returns ${xs[i]} + ${got} = ${r}.`, { i, 'xs[i]': xs[i], result: r })
        S.pop()
      }
      A.range([])
      A.ptr('i', null)
      S.set(0, `main: sum = ${r}`)
      focus('found')
      t.print(String(r))
      t.step('done', `The sum is ${r}. No loop was written: each call did one addition and left the rest to a smaller call.`, { result: r })
    })
  },
}

/* ───────────── Fibonacci: the call tree ───────────── */

export const recFib: Algorithm = {
  id: 'pl-rec-fib',
  title: 'The call tree of fib',
  blurb: 'fib(n) calls fib(n - 1) and fib(n - 2), and each of those calls two more. Watch the same small calls being worked out again and again.',
  legend: { active: 'running now', done: 'returned', compare: 'returned, but it was worked out before', dim: 'not called yet' },
  inputs: [{ name: 'n', label: 'n (1 to 5)', type: 'number', default: '4', min: 1, max: 5 }],
  random: () => ({ n: String(rint(3, 5)) }),
  code: {
    pseudo: `
function fib(n):
    if n < 2: return n                  // @base
    return fib(n - 1) + fib(n - 2)      // @call,ret
print fib(4)                            // @start,done`,
    python: `
def fib(n):
    if n < 2: return n                  # @base
    return fib(n - 1) + fib(n - 2)      # @call,ret
print(fib(4))                           # @start,done`,
    c: `
int fib(int n) {
    if (n < 2) return n;                 // @base
    return fib(n - 1) + fib(n - 2);      // @call,ret
}
printf("%d\\n", fib(4));                  // @start,done`,
  },
  run: (inp) => {
    const n = num(inp.n, 4, 1, 5)
    return trace((t) => {
      const T = t.tree('calls', { label: `the calls made by fib(${n})` })
      const ns = new Map<string, number>()
      const build = (k: number): string => {
        const id = T.node(`f(${k})`)
        ns.set(id, k)
        if (k >= 2) {
          T.addChild(id, build(k - 1))
          T.addChild(id, build(k - 2))
        }
        return id
      }
      const root = build(n)
      T.setRoot(root)
      for (const id of ns.keys()) T.role(id, 'dim')
      const known = new Set<number>()
      let calls = 0
      let repeats = 0
      t.step('start', `fib(${n}) will make ${ns.size} calls in all: the whole tree. None has run yet.`, { n, calls })
      const run = (id: string): number => {
        const k = ns.get(id) ?? 0
        calls++
        T.role(id, 'active')
        const parent = T.parent(id)
        if (parent) T.edgeRole(parent, id, 'active')
        if (k < 2) {
          T.set(id, `f(${k})=${k}`)
          T.role(id, known.has(k) ? 'compare' : 'done')
          if (known.has(k)) repeats++
          known.add(k)
          if (parent) T.edgeRole(parent, id, 'done')
          t.step('base', `fib(${k}) is a base case: it returns ${k} at once.`, { n: k, calls, returns: k })
          return k
        }
        t.step('call', `fib(${k}) needs fib(${k - 1}) and fib(${k - 2}). It calls fib(${k - 1}) first and waits.`, { n: k, calls })
        const [a, b] = T.children(id)
        const x = run(a)
        T.role(id, 'active')
        t.step('call', `fib(${k - 1}) gave ${x}. Now fib(${k}) calls fib(${k - 2}).`, { n: k, calls })
        const y = run(b)
        const r = x + y
        T.set(id, `f(${k})=${r}`)
        const again = known.has(k)
        if (again) repeats++
        known.add(k)
        T.role(id, again ? 'compare' : 'done')
        if (parent) T.edgeRole(parent, id, 'done')
        t.step('ret', `fib(${k}) = ${x} + ${y} = ${r}.${again ? ` fib(${k}) was already worked out once before: all of this subtree was done twice.` : ''}`, { n: k, calls, returns: r })
        return r
      }
      const r = run(root)
      t.print(String(r))
      t.step('done', `fib(${n}) = ${r}, after ${calls} call${calls === 1 ? '' : 's'}${repeats ? `, ${repeats} of them repeats of work already done` : ''}. The count grows about 1.6 times with each step up in n: fib(30) makes over 2.6 million calls. Remembering answers (memoisation) or a plain loop needs only ${n - 1} addition${n - 1 === 1 ? '' : 's'}.`, { result: r, calls })
    })
  },
}

export const algorithms: Algorithm[] = [recFact, recSum, recFib]
