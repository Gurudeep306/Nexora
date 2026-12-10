import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Booleans and conditions — a truth table that proves De Morgan's laws,
 * short-circuit evaluation step by step, and what Python and JavaScript
 * each treat as false.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const tf = (b: boolean) => (b ? 'T' : 'F')

/* ───────────── De Morgan's laws, row by row ───────────── */

export const deMorgan: Algorithm = {
  id: 'pl-cond-demorgan',
  title: "De Morgan's laws in a truth table",
  blurb: 'not (A and B) is the same as (not A) or (not B), for every pair of values. A truth table checks all four.',
  legend: { active: 'the row being worked out', found: 'the two sides agree' },
  inputs: [{ name: 'law', label: 'Which law: and / or', type: 'string', default: 'and' }],
  random: () => ({ law: pick(['and', 'or']) }),
  code: {
    pseudo: `
for each A in (F, T), B in (F, T)        // @start
    left  ← not (A and B)                // @row
    right ← (not A) or (not B)
the two columns are equal on every row   // @same`,
    c: `
for (int a = 0; a <= 1; a++)            // @start
    for (int b = 0; b <= 1; b++)
        printf("%d %d\\n", !(a && b), !a || !b);   // @row
// the columns match: De Morgan            @same`,
    python: `
for a in (False, True):                 # @start
    for b in (False, True):
        print(not (a and b), (not a) or (not b))   # @row
# the columns match: De Morgan            @same`,
  },
  run: (inp) => {
    const isOr = typeof inp.law === 'string' && inp.law.trim().toLowerCase().startsWith('o')
    const op = isOr ? 'or' : 'and'
    const flip = isOr ? 'and' : 'or'
    return trace((t) => {
      const rows: [boolean, boolean][] = [
        [false, false],
        [false, true],
        [true, false],
        [true, true],
      ]
      const g = t.grid('tt', rows.map(() => ['', '', '', '']), { label: 'Truth table', colLabels: ['A', 'B', 'left', 'right'] })
      t.step('start', `Two booleans have only four combinations, so we can check a law completely by trying all of them. The claim: the left column, not (A ${op} B), always equals the right column, (not A) ${flip} (not B).`, { A: '', B: '' })
      rows.forEach(([a, b], i) => {
        const inner = isOr ? a || b : a && b
        const left = !inner
        const right = isOr ? !a && !b : !a || !b
        g.clear()
        ;[tf(a), tf(b), tf(left), tf(right)].forEach((v, c) => {
          g.set(i, c, v)
          g.role(i, c, 'active')
        })
        t.step('row', `A = ${a}, B = ${b}: A ${op} B is ${inner}, so the left side is ${left}. not A is ${!a}, not B is ${!b}, and ${!a} ${flip} ${!b} is ${right}. Same.`, { A: a, B: b, left, right })
      })
      g.clear()
      for (let i = 0; i < 4; i++) {
        g.role(i, 2, 'found')
        g.role(i, 3, 'found')
      }
      t.step('same', `The two columns agree on all four rows, so the law always holds. In words: ${isOr ? '"not either" means "neither"' : '"not both" means "at least one is not"'}. Use it to move a not inside brackets: !(x > 0 && x < 10) becomes x <= 0 || x >= 10.`, { A: '', B: '' })
    })
  },
}

/* ───────────── Short-circuit evaluation ───────────── */

export const shortCircuit: Algorithm = {
  id: 'pl-cond-short',
  title: 'Short-circuit evaluation',
  blurb: 'In A && B, if A is false the answer is already false, so B is never run. That makes guards like x != 0 && 10 / x >= 2 safe.',
  legend: { active: 'being evaluated', found: 'true', removed: 'false', dim: 'never evaluated' },
  inputs: [{ name: 'x', label: 'x', type: 'number', default: '0', min: -20, max: 20 }],
  random: () => ({ x: String(pick([0, 0, 2, 4, 5, -3])) }),
  code: {
    pseudo: `
evaluate x != 0               // @start,left
if it is false: stop, false   // @skip
else evaluate 10 / x >= 2      // @right
the whole is the right side   // @done`,
    c: `
if (x != 0 && 10 / x >= 2)     // @start,left,skip,right
    puts("big");              // @done`,
    java: `
if (x != 0 && 10 / x >= 2)     // @start,left,skip,right
    System.out.println("big"); // @done`,
    python: `
if x != 0 and 10 / x >= 2:     # @start,left,skip,right
    print("big")              # @done`,
    js: `
if (x !== 0 && 10 / x >= 2)    // @start,left,skip,right
    console.log("big");       // @done`,
  },
  run: (inp) => {
    const x = Math.max(-20, Math.min(20, Math.trunc(typeof inp.x === 'number' ? inp.x : 0)))
    return trace((t) => {
      const g = t.graph(
        'expr',
        [
          { id: 'and', label: '&&', x: 50, y: 20 },
          { id: 'l', label: 'x != 0', x: 22, y: 75 },
          { id: 'r', label: '10 / x >= 2', x: 78, y: 75 },
        ],
        [
          { from: 'and', to: 'l' },
          { from: 'and', to: 'r' },
        ],
        { label: `x != 0 && 10 / x >= 2, with x = ${x}`, directed: true },
      )
      t.step('start', `The condition has two parts joined by && (and). The left part is a guard: it checks that dividing by x is safe.`, { x })
      g.role('l', 'active')
      const left = x !== 0
      t.step('left', `Evaluate the left side first: x != 0 is ${x} != 0, which is ${left}.`, { x, left })
      if (!left) {
        g.clear()
        g.role('l', 'removed')
        g.role('r', 'dim')
        g.role('and', 'removed')
        t.step('skip', 'false && anything is false, so the right side is never evaluated. That is short-circuiting, and it is why 10 / x never runs with x = 0: no division by zero.', { x, left, result: false })
        t.step('done', 'The whole condition is false, and the body is skipped. Swap the two sides (10 / x >= 2 && x != 0) and the division runs first: in C that is undefined behaviour, in Java and Python a crash.', { x, result: false })
        return
      }
      g.clear()
      g.role('l', 'found')
      g.role('r', 'active')
      const q = 10 / x
      const r = q >= 2
      t.step('right', `The left side is true, so the answer depends on the right side. Evaluate it: 10 / ${x} is ${Number.isInteger(q) ? q : `${q.toFixed(2)} (${Math.trunc(q)} with integers)`}, and that is ${r ? 'at least 2' : 'less than 2'}: ${r}.`, { x, left, right: r })
      g.clear()
      g.role('l', 'found')
      g.role('r', r ? 'found' : 'removed')
      g.role('and', r ? 'found' : 'removed')
      t.step('done', `true && ${r} is ${r}${r ? ', so the body runs' : ', so the body is skipped'}. Both sides were evaluated because the left one could not decide the answer alone.`, { x, result: r })
    })
  },
}

/* ───────────── What counts as false ───────────── */

const VALUES: { label: string; py: boolean; js: boolean; why: string }[] = [
  { label: '0', py: false, js: false, why: 'Zero is false in both.' },
  { label: '""', py: false, js: false, why: 'The empty string is false in both.' },
  { label: '"0"', py: true, js: true, why: 'A string holding the character 0 is not empty, so it is true in both. (PHP is the language where it is false.)' },
  { label: '"False"', py: true, js: true, why: 'Any non-empty string is true, even one that spells False.' },
  { label: '[]', py: false, js: true, why: 'An empty list is false in Python, but an empty array is true in JavaScript: every object is true there.' },
  { label: 'None, null', py: false, js: false, why: 'The "no value" value (None in Python, null and undefined in JavaScript) is false in both.' },
  { label: 'NaN', py: true, js: false, why: "Python's float('nan') is true (it is not zero); JavaScript's NaN is one of its few false values." },
]

export const falsy: Algorithm = {
  id: 'pl-cond-falsy',
  title: 'What counts as false',
  blurb: 'Python and JavaScript let any value stand in an if. Most agree on what is false; a few surprises do not.',
  legend: { active: 'the value being tested', removed: 'counts as false', found: 'counts as true', compare: 'the two languages disagree' },
  inputs: [],
  code: {
    pseudo: `
for each value v                 // @start
    Python: bool(v)               // @test,differ
    JavaScript: Boolean(v)
the false ones are short lists    // @done`,
    python: `
for v in [0, "", "0", "False", [], None, float("nan")]:   # @start
    print(repr(v), bool(v))                              # @test,differ`,
    js: `
for (const v of [0, "", "0", "False", [], null, NaN])   // @start
    console.log(v, Boolean(v));                         // @test,differ`,
  },
  run: () =>
    trace((t) => {
      const g = t.grid('tf', VALUES.map(() => ['', '', '']), { label: 'Is it true?', colLabels: ['value', 'Python', 'JavaScript'] })
      t.step('start', 'Python and JavaScript let you write if (value) with any value. The value is converted to true or false; values that become false are called falsy.', { value: '' })
      const mark = (i: number) => {
        const v = VALUES[i]
        g.role(i, 1, v.py ? 'found' : 'removed')
        g.role(i, 2, v.js ? 'found' : 'removed')
        if (v.py !== v.js) g.role(i, 0, 'compare')
      }
      VALUES.forEach((v, i) => {
        g.clear()
        g.set(i, 0, v.label)
        g.set(i, 1, tf(v.py))
        g.set(i, 2, tf(v.js))
        for (let j = 0; j < i; j++) mark(j)
        mark(i)
        if (v.py === v.js) g.role(i, 0, 'active')
        const differ = v.py !== v.js
        t.step(differ ? 'differ' : 'test', `${v.label}: ${differ ? `Python says ${v.py}, JavaScript says ${v.js}. ` : ''}${v.why}`, { value: v.label, python: v.py, javascript: v.js })
      })
      g.clear()
      VALUES.forEach((_, j) => mark(j))
      t.step('done', "Python's false values: False, None, zero, and empty strings and containers. JavaScript's: false, 0, -0, 0n, \"\", null, undefined and NaN, and nothing else. When it matters, write the test out: if len(items) > 0, if (items.length > 0).", { value: '' })
    }),
}

export const algorithms: Algorithm[] = [deMorgan, shortCircuit, falsy]
