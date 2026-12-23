import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Complexity topic — animations, part 6: the lesson-format-2 openers (the race of growth rates, a Big-O witness, the time budget, three cases of one search). */

/** A step count as people read it: exact while small, then 4.3e9. */
const show = (x: number) => (!Number.isFinite(x) || x >= 1e300 ? 'huge' : x < 1e6 ? String(Math.round(x * 10) / 10) : x.toExponential(1).replace('e+', 'e'))
const BUDGET = 1e8

/* ───────────────────────── 1. The race ───────────────────────── */

const RACE = [
  { id: 'c1', name: 'O(1)', f: () => 1 },
  { id: 'log', name: 'O(log n)', f: (n: number) => Math.max(1, Math.log2(n)) },
  { id: 'lin', name: 'O(n)', f: (n: number) => n },
  { id: 'nlogn', name: 'O(n log n)', f: (n: number) => n * Math.max(1, Math.log2(n)) },
  { id: 'sq', name: 'O(n²)', f: (n: number) => n * n },
  { id: 'exp', name: 'O(2ⁿ)', f: (n: number) => 2 ** n },
]

export const cxRace: Algorithm = {
  id: 'cx-race',
  title: 'The race — six running times, the same n',
  blurb: 'Fill the table one cell at a time: how many steps each kind of algorithm needs as n doubles.',
  legend: { done: 'fits in about 10⁸ steps (1 second)', dim: 'too slow for 1 second', active: 'being worked out' },
  inputs: [{ name: 'ns', label: 'Values of n', type: 'array', default: '8 16 32 64', maxLen: 6, min: 1, max: 1000000 }],
  random: () => {
    const n = rint(2, 12)
    return { ns: list([n, 2 * n, 4 * n, 8 * n]) }
  },
  code: {
    pseudo: `
for each n                // @start
  O(1):       1           // @c1
  O(log n):   log₂ n      // @log
  O(n):       n           // @lin
  O(n log n): n · log₂ n  // @nlogn
  O(n²):      n · n       // @sq
  O(2ⁿ):      2ⁿ          // @exp
// 10⁸ steps ≈ 1 second   // @end`,
    cpp: `
for (double n : ns) {                       // @start
    double c1 = 1;                          // @c1
    double lg = max(1.0, log2(n));          // @log
    double lin = n;                         // @lin
    double nlg = n * lg;                    // @nlogn
    double sq = n * n;                      // @sq
    double ex = pow(2, n);                  // @exp
    printf("%g %g %g %g %g %g\\n", c1, lg, lin, nlg, sq, ex);
}
// 1e8 simple steps take about one second   // @end`,
    java: `
for (double n : ns) {                                    // @start
    double c1 = 1;                                       // @c1
    double lg = Math.max(1, Math.log(n) / Math.log(2));  // @log
    double lin = n;                                      // @lin
    double nlg = n * lg;                                 // @nlogn
    double sq = n * n;                                   // @sq
    double ex = Math.pow(2, n);                          // @exp
    System.out.println(c1 + " " + lg + " " + lin + " " + nlg + " " + sq + " " + ex);
}
// 1e8 simple steps take about one second   // @end`,
    python: `
from math import log2
for n in ns:                    # @start
    c1 = 1                      # @c1
    lg = max(1, log2(n))        # @log
    lin = n                     # @lin
    nlg = n * lg                # @nlogn
    sq = n * n                  # @sq
    ex = 2 ** n                 # @exp
    print(c1, lg, lin, nlg, sq, ex)
# 1e8 simple steps take about one second   # @end`,
    js: `
for (const n of ns) {                     // @start
  const c1 = 1;                           // @c1
  const lg = Math.max(1, Math.log2(n));   // @log
  const lin = n;                          // @lin
  const nlg = n * lg;                     // @nlogn
  const sq = n * n;                       // @sq
  const ex = 2 ** n;                      // @exp
  console.log(c1, lg, lin, nlg, sq, ex);
}
// 1e8 simple steps take about one second   // @end`,
    c: `
for (int k = 0; k < m; k++) {               // @start
    double n = ns[k];
    double c1 = 1;                          // @c1
    double lg = fmax(1.0, log2(n));         // @log
    double lin = n;                         // @lin
    double nlg = n * lg;                    // @nlogn
    double sq = n * n;                      // @sq
    double ex = pow(2, n);                  // @exp
    printf("%g %g %g %g %g %g\\n", c1, lg, lin, nlg, sq, ex);
}
// 1e8 simple steps take about one second   // @end`,
  },
  run: ({ ns }) =>
    trace((t) => {
      const vals = [...new Set(ns as number[])].filter((n) => n >= 1).sort((a, b) => a - b)
      if (vals.length < 2) throw new Error('Give at least two values of n, for example 8 16 32 64.')
      const g = t.grid('race', RACE.map(() => ['', '', '']), {
        label: 'Steps needed',
        rowLabels: RACE.map((r) => r.name),
        colLabels: [`n = ${vals[0]}`, `n = ${vals[1]}`, 'grew ×'],
      })
      t.step('start', `Six algorithms race. For each, we work out the steps at n = ${vals[0]}, then at the next n, and how many times bigger it got. A computer does about 10⁸ simple steps per second.`, {})
      for (let c = 1; c < vals.length; c++) {
        const [p, n] = [vals[c - 1], vals[c]]
        g.opts.colLabels = [`n = ${p}`, `n = ${n}`, 'grew ×']
        for (let row = 0; row < RACE.length; row++) for (let k = 0; k < 3; k++) g.set(row, k, '')
        g.clear()
        RACE.forEach((r, row) => {
          const [x0, x1] = [r.f(p), r.f(n)]
          g.set(row, 0, show(x0))
          g.set(row, 1, show(x1))
          g.set(row, 2, show(x1 / x0))
          for (let q = 0; q < row; q++) g.role(q, 1, RACE[q].f(n) > BUDGET ? 'dim' : 'done')
          g.role(row, 1, 'active')
          const verdict = x1 > BUDGET ? ' That is over 10⁸: too slow for one second.' : ''
          t.step(r.id, `${r.name}: ${show(x0)} step${x0 === 1 ? '' : 's'} at n = ${p}, ${show(x1)} at n = ${n}, so it grew ×${show(x1 / x0)}.${verdict}`, { n, steps: show(x1) })
        })
        g.role(RACE.length - 1, 1, RACE[RACE.length - 1].f(n) > BUDGET ? 'dim' : 'done')
      }
      t.step('end', 'n doubled each time. O(1) stayed put, O(log n) gained one step, O(n) doubled, O(n²) quadrupled, and O(2ⁿ) squared, leaving the 10⁸ budget before n reached 30. How fast the count grows decides what is possible, not the speed of the computer.', {})
    }),
}

/* ───────────────────────── 2. A Big-O witness ───────────────────────── */

export const cxBound: Algorithm = {
  id: 'cx-bound',
  title: 'Proving 3n + 5 = O(n): find c and n₀',
  blurb: 'Big-O asks for one constant c and one starting point n₀ after which f(n) never goes above c·g(n).',
  legend: { done: 'f(n) ≤ c·n holds', removed: 'f(n) > c·n here', active: 'row being checked' },
  inputs: [
    { name: 'a', label: 'a (f = a·n + b)', type: 'number', default: '3', min: 1, max: 20 },
    { name: 'b', label: 'b', type: 'number', default: '5', min: 0, max: 50 },
    { name: 'c', label: 'c', type: 'number', default: '4', min: 1, max: 40 },
    { name: 'm', label: 'Rows (n = 1 … m)', type: 'number', default: '11', min: 3, max: 14 },
  ],
  random: () => {
    const a = rint(1, 6)
    return { a: String(a), b: String(rint(1, 12)), c: String(a + rint(1, 3)), m: '11' }
  },
  code: {
    pseudo: `
// is a·n + b = O(n)?
for n ← 1 to m                       // @row
  holds ← (a·n + b ≤ c·n)            // @test
n₀ ← where it starts to hold   // @n0`,
    cpp: `
int n0 = -1;
for (long long n = 1; n <= m; n++) {           // @row
    bool holds = a * n + b <= c * n;           // @test
    if (!holds) n0 = -1;
    else if (n0 == -1) n0 = n;                 // @n0
}`,
    java: `
long n0 = -1;
for (long n = 1; n <= m; n++) {                // @row
    boolean holds = a * n + b <= c * n;        // @test
    if (!holds) n0 = -1;
    else if (n0 == -1) n0 = n;                 // @n0
}`,
    python: `
n0 = None
for n in range(1, m + 1):          # @row
    holds = a * n + b <= c * n     # @test
    if not holds:
        n0 = None
    elif n0 is None:
        n0 = n                     # @n0`,
    js: `
let n0 = null;
for (let n = 1; n <= m; n++) {                 // @row
  const holds = a * n + b <= c * n;            // @test
  if (!holds) n0 = null;
  else if (n0 === null) n0 = n;                // @n0
}`,
    c: `
long long n0 = -1;
for (long long n = 1; n <= m; n++) {           // @row
    int holds = a * n + b <= c * n;            // @test
    if (!holds) n0 = -1;
    else if (n0 == -1) n0 = n;                 // @n0
}`,
  },
  run: ({ a, b, c, m }) =>
    trace((t) => {
      const A = a as number, B = b as number, C = c as number, M = m as number
      const rows = Array.from({ length: M }, (_, i) => [i + 1, '', '', ''] as (string | number)[])
      const g = t.grid('table', rows, { label: `f(n) = ${A}n + ${B}, c·n = ${C}n`, colLabels: ['n', 'f(n)', 'c·n', 'ok?'] })
      let n0: number | null = null
      for (let n = 1; n <= M; n++) {
        const f = A * n + B, cg = C * n
        g.set(n - 1, 1, f)
        g.set(n - 1, 2, cg)
        for (let r = 0; r < n - 1; r++) g.role(r, 3, g.rows[r][3] === 'yes' ? 'done' : 'dim')
        g.role(n - 1, 1, 'active')
        t.step('row', `n = ${n}: f(${n}) = ${A}·${n} + ${B} = ${f}, and c·n = ${C}·${n} = ${cg}.`, { n, f, cn: cg })
        const ok = f <= cg
        g.set(n - 1, 3, ok ? 'yes' : 'no')
        g.role(n - 1, 1, null)
        g.role(n - 1, 3, ok ? 'done' : 'removed')
        if (!ok) n0 = null
        else if (n0 === null) n0 = n
        t.step('test', ok ? `${f} ≤ ${cg}: it holds.${n0 === n ? ' From here on, the gap only grows.' : ''}` : `${f} > ${cg}: not yet. A small n is allowed to break the bound.`, { n, f, cn: cg })
      }
      for (let r = 0; r < M; r++) g.role(r, 3, g.rows[r][3] === 'yes' ? 'done' : 'dim')
      if (C <= A) {
        t.step('n0', `With c = ${C} ≤ a = ${A}, c·n never catches up: each step adds ${A} to f but only ${C} to c·n. This c is no witness; pick a larger one.`, {})
      } else {
        const proof = Math.max(1, Math.ceil(B / (C - A)))
        t.step('n0', `Witness found: c = ${C}, n₀ = ${proof}. For every n ≥ ${proof}, ${A}n + ${B} ≤ ${C}n (because ${B} ≤ ${C - A === 1 ? '' : C - A}n). So ${A}n + ${B} = O(n).`, { c: C, n0: proof })
      }
    }),
}

/* ───────────────────────── 3. The time budget ───────────────────────── */

const BUDGET_CLASSES = [
  { name: 'n!', f: (n: number) => { let p = 1; for (let i = 2; i <= n && p < 1e300; i++) p *= i; return p } },
  { name: '2ⁿ', f: (n: number) => 2 ** n },
  { name: 'n³', f: (n: number) => n ** 3 },
  { name: 'n²', f: (n: number) => n * n },
  { name: 'n√n', f: (n: number) => n * Math.sqrt(n) },
  { name: 'n log n', f: (n: number) => n * Math.max(1, Math.log2(n)) },
  { name: 'n', f: (n: number) => n },
  { name: 'log n', f: (n: number) => Math.max(1, Math.log2(n)) },
]

export const cxBudget: Algorithm = {
  id: 'cx-budget',
  title: 'Reading constraints — which running time fits?',
  blurb: 'For each n, try running times from slowest to fastest until one fits in about 10⁸ steps.',
  legend: { dim: 'too slow', found: 'slowest that fits', active: 'being tried' },
  inputs: [{ name: 'ns', label: 'Values of n (the constraint)', type: 'array', default: '12 20 400 5000 200000 1000000000', maxLen: 7, min: 1, max: 1e18 }],
  random: () => ({ ns: list([rint(8, 20), rint(300, 500), rint(2000, 9000), rint(100000, 1000000)]) }),
  code: {
    pseudo: `
budget ← 10⁸ steps      // @start
for each n
  for each T, slowest   // @try
    if T(n) ≤ budget    // @pick
      use T; stop
// read limits first    // @end`,
    cpp: `
const double budget = 1e8;                    // about one second   @start
for (double n : ns)
    for (auto& [name, T] : kinds)             // slowest first   @try
        if (T(n) <= 1e8) { cout << n << ": " << name << "\\n"; break; }   // @pick
// the constraint names the expected running time   // @end`,
    java: `
final double budget = 1e8;                    // about one second   @start
for (double n : ns)
    for (Kind k : kinds)                      // slowest first   @try
        if (k.steps(n) <= 1e8) { System.out.println(n + ": " + k.name); break; }   // @pick
// the constraint names the expected running time   // @end`,
    python: `
budget = 10**8                                # about one second   @start
for n in ns:
    for name, T in kinds:                     # slowest first   @try
        if T(n) <= 1e8:                       # @pick
            print(n, name); break
# the constraint names the expected running time   # @end`,
    js: `
const budget = 1e8;                           // about one second   @start
for (const n of ns)
  for (const [name, T] of kinds) {            // slowest first   @try
    if (T(n) <= 1e8) { console.log(n, name); break; }   // @pick
  }
// the constraint names the expected running time   // @end`,
    c: `
const double budget = 1e8;                    /* about one second */   // @start
for (int i = 0; i < m; i++)
    for (int k = 0; k < K; k++)               /* slowest first */   // @try
        if (steps[k](ns[i]) <= 1e8) { printf("%g: %s\\n", ns[i], names[k]); break; }   // @pick
/* the constraint names the expected running time */   // @end`,
  },
  run: ({ ns }) =>
    trace((t) => {
      const vals = (ns as number[]).filter((n) => n >= 1)
      if (!vals.length) throw new Error('Give at least one n of 1 or more.')
      const tries = t.grid('tries', BUDGET_CLASSES.map(() => ['', '']), {
        label: `n = ${show(vals[0])}`,
        rowLabels: BUDGET_CLASSES.map((k) => k.name),
        colLabels: ['steps', 'fits?'],
      })
      const answer = t.grid('answer', vals.map(() => ['']), { label: 'Slowest that fits', rowLabels: vals.map((n) => `n = ${show(n)}`), colLabels: ['running time'] })
      t.step('start', 'A judge gives about one second: roughly 10⁸ simple steps. For each n, try running times from the slowest down until one fits.', {})
      vals.forEach((n, r) => {
        tries.opts.label = `n = ${show(n)}`
        for (let k = 0; k < BUDGET_CLASSES.length; k++) {
          tries.set(k, 0, '')
          tries.set(k, 1, '')
        }
        tries.clear()
        answer.clear()
        for (let q = 0; q < r; q++) answer.role(q, 0, 'done')
        for (const [k, cls] of BUDGET_CLASSES.entries()) {
          const x = cls.f(n)
          tries.set(k, 0, show(x))
          if (x <= BUDGET) {
            tries.set(k, 1, 'yes')
            tries.role(k, 1, 'found')
            answer.set(r, 0, `O(${cls.name})`)
            answer.role(r, 0, 'found')
            t.step('pick', `n = ${show(n)}: ${cls.name} = ${show(x)} steps fits${x > BUDGET / 2 ? ', only just' : ''}. So an O(${cls.name}) algorithm is fast enough, and anything slower is not.`, { n: show(n), fits: cls.name })
            break
          }
          tries.set(k, 1, 'no')
          tries.role(k, 0, 'active')
          t.step('try', `n = ${show(n)}: ${cls.name} = ${show(x) === 'huge' ? 'an astronomical number of' : show(x)} steps. Over 10⁸, too slow.`, { n: show(n), steps: show(x) })
          tries.role(k, 0, 'dim')
          tries.role(k, 1, 'dim')
        }
      })
      tries.clear()
      answer.clear()
      vals.forEach((_, q) => answer.role(q, 0, 'done'))
      t.step('end', 'Read the constraint first: it tells you the running time the problem setter expects, before you write any code.', {})
    }),
}

/* ───────────────────────── 4. One search, three cases ───────────────────────── */

export const cxThreeCases: Algorithm = {
  id: 'cx-three-cases',
  title: 'Best, typical and worst case — one search, three targets',
  blurb: 'The same linear search on the same array, run three times: the target first, in the middle, and missing.',
  legend: { compare: 'being compared', found: 'found', dim: 'already checked' },
  inputs: [{ name: 'arr', label: 'Array', type: 'array', default: '12 7 30 42 19 8 25 3 16 21', maxLen: 12 }],
  random: () => ({ arr: list([...new Set(rarr(rint(7, 11), 1, 60))]) }),
  code: {
    pseudo: `
function search(arr, x)              // @start
  for i ← 0 to n − 1
    if arr[i] = x                    // @cmp
      return i                       // @found
  return −1                          // @miss
// best 1, worst n        @end`,
    cpp: `
int search(const vector<int>& a, int x) {   // @start
    for (int i = 0; i < (int)a.size(); i++)
        if (a[i] == x)                      // @cmp
            return i;                       // @found
    return -1;                              // @miss
}   // best 1, worst n comparisons          // @end`,
    java: `
static int search(int[] a, int x) {         // @start
    for (int i = 0; i < a.length; i++)
        if (a[i] == x)                      // @cmp
            return i;                       // @found
    return -1;                              // @miss
}   // best 1, worst n comparisons          // @end`,
    python: `
def search(a, x):                 # @start
    for i in range(len(a)):
        if a[i] == x:             # @cmp
            return i              # @found
    return -1                     # @miss
# best 1, worst n comparisons     # @end`,
    js: `
function search(a, x) {                     // @start
  for (let i = 0; i < a.length; i++)
    if (a[i] === x)                         // @cmp
      return i;                             // @found
  return -1;                                // @miss
}   // best 1, worst n comparisons          // @end`,
    c: `
int search(const int *a, int n, int x) {    // @start
    for (int i = 0; i < n; i++)
        if (a[i] == x)                      // @cmp
            return i;                       // @found
    return -1;                              // @miss
}   /* best 1, worst n comparisons */       // @end`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const v = arr as number[]
      const n = v.length
      if (n < 3) throw new Error('Give at least 3 values.')
      const missing = Math.max(...v) + 1
      const runs = [
        { name: 'the best case', x: v[0] },
        { name: 'a typical case', x: v[Math.floor(n / 2)] },
        { name: 'the worst case', x: missing },
      ]
      const a = t.array('arr', v, { label: `arr (n = ${n})` })
      const tab = t.grid('cost', runs.map((r) => [r.x, '']), { label: 'Comparisons', rowLabels: ['best', 'typical', 'worst'], colLabels: ['find', 'cost'] })
      runs.forEach((r, k) => {
        a.clear().ptr('i', null)
        tab.clear()
        for (let q = 0; q < k; q++) tab.role(q, 1, 'done')
        t.step('start', k === 2 ? `Now search for ${r.x}, which is not in the array (${r.name}).` : `Search for ${r.x} (${r.name}).`, { x: r.x })
        let cmp = 0
        for (let i = 0; i < n; i++) {
          for (let q = 0; q < i; q++) a.role(q, 'dim')
          a.ptr('i', i).role(i, 'compare')
          cmp++
          tab.set(k, 1, cmp)
          t.step('cmp', `Compare arr[${i}] = ${v[i]} with ${r.x}: ${v[i] === r.x ? 'equal' : 'not equal'}.`, { i, comparisons: cmp })
          if (v[i] === r.x) {
            a.role(i, 'found')
            tab.role(k, 1, 'done')
            t.step('found', `Found after ${cmp} comparison${cmp === 1 ? '' : 's'}: ${r.name}.`, { comparisons: cmp })
            break
          }
          a.role(i, 'dim')
          if (i === n - 1) {
            a.ptr('i', null)
            tab.role(k, 1, 'done')
            t.step('miss', `Not found after all ${n} comparisons: the worst case.`, { comparisons: cmp })
          }
        }
      })
      a.clear().ptr('i', null)
      tab.clear()
      for (let q = 0; q < 3; q++) tab.role(q, 1, 'done')
      t.step('end', `Same code, same n = ${n}: 1, ${Math.floor(n / 2) + 1} and ${n} comparisons. When we say "linear search is O(n)" we mean the worst case.`, {})
    }),
}

export const algorithms6: Algorithm[] = [cxRace, cxBound, cxBudget, cxThreeCases]
