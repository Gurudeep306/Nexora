import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Loops: the ring (test, body, update), the ring with its test at the end,
 * counting, walking a list, leaving early, a loop in a loop, and "largest so
 * far". The code beside each, and the code inside the ring, are the reader's
 * own (in/<language>.ts); these are the steps.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (inp: Inputs, d: number[], max: number) => (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, max) : d)
/** The language's own words over plain ones, with {n} filled in. */
const say = (own: Record<string, string>, plain: Record<string, string>, n?: number) =>
  Object.fromEntries(Object.entries({ ...plain, ...own }).map(([k, v]) => [k, v.replaceAll('{n}', String(n))])) as Record<string, string>
const passes = (n: number) => `${n} pass${n === 1 ? '' : 'es'}`

/* ───────────── while: test, body, update ───────────── */

export const ring: Algorithm = {
  id: 'pl-loop-ring',
  title: 'A loop is a ring',
  blurb: 'Test, body, update, and back to the test. The only way out is a test that says no.',
  legend: { active: 'running now' },
  inputs: [{ name: 'n', label: 'Start at', type: 'number', default: '3', min: 0, max: 6 }],
  random: () => ({ n: String(rint(0, 6)) }),
  code: {},
  run: (inp, _lang, words = {}) => {
    let n = num(inp.n, 3, 0, 6)
    const w = say(words, { before: 'n = {n}', test: 'n > 0', body: 'print(n)', step: 'n = n - 1', after: 'print("go!")' }, n)
    return trace((t) => {
      const R = t.loop('ring', { parts: [{ id: 'test', text: w.test, job: 'test' }, { id: 'body', text: w.body, job: 'body' }, { id: 'step', text: w.step, job: 'update' }], before: w.before, after: w.after, counter: 'n' })
      R.go('in').count(n)
      t.step('start', `n starts at ${n}.`, { n })
      let pass = 0
      for (;;) {
        R.pass(n > 0 ? pass + 1 : null).go('test')
        // Belief to meet: the body runs once more, or at least once.
        if (n <= 0)
          t.ask(
            pass
              ? { q: `n is now ${n}. Does the body run again?`, answer: 'No', wrong: ['Yes, once', 'Yes, forever'] }
              : { q: `n is ${n} before the first test. How many times does the body run?`, answer: '0', wrong: ['1', '2'] },
          )
        if (n <= 0) {
          t.step('stop', `Is ${n} above 0? No. Leave the loop.`, { n })
          break
        }
        t.step('test', `Is ${n} above 0? Yes, so go in.`, { n })
        pass++
        R.go('body')
        t.print(String(n))
        t.step('body', `Print ${n}.`, { n })
        n--
        R.go('step').count(n)
        t.step('step', `One less: n is now ${n}. Back to the test.`, { n })
      }
      R.go('out')
      t.print('go!')
      t.step('after', pass ? `The program goes on after ${passes(pass)}.` : 'The first test said no, so the body never ran.', { n })
    })
  },
}

/* ───────────── do-while: the test comes last ───────────── */

export const doRing: Algorithm = {
  id: 'pl-loop-do',
  title: 'The test comes last',
  blurb: 'The body runs before anyone asks, so there is always at least one pass.',
  legend: { active: 'running now' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '0', min: 0, max: 9999 }],
  random: () => ({ n: String([0, 7, 47, 305][rint(0, 3)]) }),
  code: {},
  run: (inp, lang, words = {}) => {
    let n = num(inp.n, 0, 0, 9999)
    // Go and Rust have no loop with its test at the end: theirs asks when to break.
    const leaves = lang === 'go' || lang === 'rust'
    const w = say(words, { before: 'count = 0', body: 'count += 1', step: 'n = n // 10', test: 'n > 0', after: 'print(count)' })
    return trace((t) => {
      const R = t.loop('ring', {
        parts: [{ id: 'body', text: w.body, job: 'body' }, { id: 'step', text: w.step, job: 'update' }, { id: 'test', text: w.test, job: 'test' }],
        before: w.before,
        after: w.after,
        counter: 'n',
        yes: '',
        jumps: [{ from: 'test', to: 'out', label: leaves ? 'true' : 'false' }],
      })
      let count = 0
      R.go('in').count(n)
      t.step('start', `Count the digits of ${n}.`, { n, count })
      const digits = String(n).length
      t.ask({ q: `n is ${n}. How many times will the body run?`, answer: String(digits), wrong: [String(digits - 1), String(digits + 1)] })
      for (;;) {
        count++
        R.pass(count).go('body')
        t.step('body', count === 1 ? 'Straight into the body. Nobody has asked yet. count is 1.' : `One more digit: count is ${count}.`, { n, count })
        n = Math.trunc(n / 10)
        R.go('step').count(n)
        t.step('step', `Drop the last digit: n is ${n}.`, { n, count })
        R.go('test')
        if (n <= 0) {
          t.step('test', leaves ? `Is ${n} equal to 0? Yes: break.` : `Is ${n} above 0? No. Leave.`, { n, count })
          break
        }
        t.step('test', leaves ? `Is ${n} equal to 0? No, go round again.` : `Is ${n} above 0? Yes, go round again.`, { n, count })
      }
      R.go('out')
      t.print(String(count))
      t.step('after', `${count} digit${count === 1 ? '' : 's'}. Even 0 gets counted.`, { n, count })
    })
  },
}

/* ───────────── for: the counter kept by the loop ───────────── */

export const forRing: Algorithm = {
  id: 'pl-loop-for',
  title: 'A for loop does the counting',
  blurb: 'The start runs once. Then the question, the body and the step take turns.',
  legend: { active: 'running now' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '3', min: 0, max: 5 }],
  random: () => ({ n: String(rint(0, 5)) }),
  code: {},
  run: (inp, lang, words = {}) => {
    const n = num(inp.n, 3, 0, 5)
    // Python and Rust hand out the next number of a range; the others test and step a counter.
    const range = lang === 'python' || lang === 'rust'
    const w = say(words, { before: 'i = 0', test: 'i < {n}', body: 'print(i)', step: 'i = i + 1', after: 'the next line' }, n)
    return trace((t) => {
      const body = { id: 'body', text: w.body, job: 'body' }
      const R = t.loop('ring', {
        parts: range ? [{ id: 'test', text: w.test, job: 'next number?' }, body] : [{ id: 'test', text: w.test, job: 'test' }, body, { id: 'step', text: w.step, job: 'step' }],
        before: w.before,
        after: w.after,
        counter: 'i',
        ...(range ? { yes: 'yes', jumps: [{ from: 'test', to: 'out', label: 'no' }] } : {}),
      })
      R.go('in')
      if (!range) R.count(0)
      t.step('start', range ? `The range holds ${n ? Array.from({ length: n }, (_, k) => k).join(', ') : 'no numbers'}. ${n} is not in it.` : 'The start runs once: i is 0.', range ? { n } : { i: 0, n })
      let i = 0
      for (; i < n; i++) {
        R.pass(i + 1).go('test')
        if (range) {
          R.count(i)
          t.step('test', `The next number is ${i}. i gets it.`, { i, n })
        } else t.step('test', `Is ${i} less than ${n}? Yes, go in.`, { i, n })
        R.go('body')
        t.print(String(i))
        t.step('body', `Print ${i}.`, { i, n })
        if (!range) {
          R.go('step').count(i + 1)
          t.step('step', `Then the step: i is ${i + 1}.`, { i: i + 1, n })
        }
      }
      R.pass(null).go('test')
      // Belief to meet: the end counts too.
      t.ask(
        range
          ? { q: n ? `What does the range give after ${n - 1}?` : 'What does the range give first?', answer: 'Nothing', wrong: [String(n), n ? '0' : '1'] }
          : { q: `i is ${n}. Does the body run?`, answer: 'No', wrong: ['Yes', 'Yes, from 0'] },
      )
      t.step('exit', range ? 'No number is left. Leave.' : `Is ${n} less than ${n}? No. Leave.`, range ? { n } : { i, n })
      R.go('out')
      t.step('after', `${passes(n)}, and ${n + 1} question${n ? 's' : ''}: the last one said no.`, { n })
    })
  },
}

/* ───────────── for-each: the item is handed over ───────────── */

export const each: Algorithm = {
  id: 'pl-loop-each',
  title: 'The loop hands you each item',
  blurb: 'No counting, no brackets: a new item in the same variable on every pass.',
  legend: { active: 'the item of this pass', done: 'already seen' },
  inputs: [{ name: 'a', label: 'marks', type: 'array', default: '72 35 90 58', maxLen: 7 }],
  random: () => ({ a: rarr(rint(3, 6), 10, 99).join(' ') }),
  code: {},
  run: (inp, lang) => {
    const a = list(inp, [72, 35, 90, 58], 7)
    const counted = lang === 'c'
    return trace((t) => {
      const A = t.array('marks', a, { label: 'marks' })
      const M = t.array('m', [], { label: 'm', capacity: 1, index: false })
      const S = t.array('total', [0], { label: 'total', index: false })
      let total = 0
      t.step('start', `${a.length} mark${a.length === 1 ? '' : 's'}, and a total of 0.`, { total })
      a.forEach((v, i) => {
        // Belief to meet: the name holds a position.
        if (i === 1) t.ask({ q: 'What will m be on the second pass?', answer: String(v), wrong: ['1', String(a[0])] })
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.role(i, 'active')
        if (counted) A.ptr('i', i)
        if (M.length) M.set(0, v)
        else M.push(v)
        S.clear()
        t.step('next', counted ? `i is ${i}, so m is marks[${i}]: ${v}.` : i ? `Next pass: m is now ${v}.` : `m gets the first item, ${v}.`, counted ? { i, m: v, total } : { m: v, total })
        A.role(i, 'done')
        total += v
        S.set(0, total)
        S.role(0, 'active')
        t.step('add', `Add it: ${total - v} + ${v} = ${total}.`, counted ? { i, m: v, total } : { m: v, total })
      })
      A.clear()
      S.clear()
      for (let k = 0; k < a.length; k++) A.role(k, 'done')
      if (counted) A.ptr('i', null)
      t.print(String(total))
      t.step('after', `No items left. The total is ${total}.`, { total })
    })
  },
}

/* ───────────── break and continue ───────────── */

export const jump: Algorithm = {
  id: 'pl-loop-jump',
  title: 'Two ways to cut a pass short',
  blurb: 'continue goes back for the next item. break goes out.',
  legend: { active: 'running now', done: 'already taken', removed: 'the rest of the pass is skipped' },
  inputs: [{ name: 'a', label: 'values', type: 'array', default: '4 0 7 -2 5', maxLen: 7 }],
  random: () => ({ a: [rint(1, 9), 0, rint(1, 9), -rint(1, 9), rint(1, 9)].slice(0, rint(3, 5)).join(' ') }),
  code: {},
  run: (inp, _lang, words = {}) => {
    const a = list(inp, [4, 0, 7, -2, 5], 7)
    const w = say(words, { before: 'total = 0', next: 'v in values', look: 'v ?', add: 'total += v', after: 'print(total)' })
    return trace((t) => {
      const A = t.array('values', a, { label: 'values', inline: true })
      const R = t.loop('ring', {
        parts: [{ id: 'next', text: w.next, job: 'next' }, { id: 'look', text: w.look, job: 'check' }, { id: 'add', text: w.add, job: 'body' }],
        before: w.before,
        after: w.after,
        counter: 'total',
        yes: '',
        jumps: [{ from: 'look', to: 'out', label: 'break' }, { from: 'look', to: 'next', label: 'continue', dashed: true }],
      })
      let total = 0
      R.go('in').count(0)
      t.step('start', 'total starts at 0.', { total })
      let broke = false
      let asked = false
      for (let i = 0; i < a.length; i++) {
        const v = a[i]
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.role(i, 'active')
        R.pass(i + 1).go('next')
        t.step('next', `The next value is ${v}.`, { v, total })
        A.clear()
        for (let k = 0; k <= i; k++) A.role(k, 'done')
        if (v === 0) {
          R.go('look', 'removed')
          t.step('skip', 'It is 0: continue. Skip the rest of this pass and take the next value.', { v, total })
          if (!asked && i < a.length - 1) {
            asked = true
            t.ask({ q: 'That was continue. What runs next?', answer: 'The next pass', wrong: ['The add', 'The print'] })
          }
          continue
        }
        if (v < 0) {
          R.go('look', 'removed')
          t.step('stop', `${v} is below 0: break. Leave the loop now.`, { v, total })
          broke = true
          break
        }
        R.go('look')
        t.step('look', `${v} is not 0 and not below 0, so carry on.`, { v, total })
        total += v
        R.go('add').count(total)
        t.step('add', `Add ${v}: total is ${total}.`, { v, total })
      }
      A.clear()
      R.go('out')
      t.print(String(total))
      const left = broke ? a.length - 1 - a.findIndex((v) => v < 0) : 0
      t.step('after', left ? `The total is ${total}. ${left === 1 ? 'One value was' : `${left} values were`} never looked at.` : `The total is ${total}.`, { total })
    })
  },
}

/* ───────────── A loop in a loop ───────────── */

export const nested: Algorithm = {
  id: 'pl-loop-grid',
  title: 'A loop inside a loop',
  blurb: 'For every row, the inner loop runs from its start again. break leaves the inner loop only.',
  legend: { active: 'looking here', pick: 'found: break', done: 'looked at', dim: 'never looked at' },
  inputs: [{ name: 'x', label: 'Look for', type: 'number', default: '8', min: 1, max: 9 }],
  random: () => ({ x: String(rint(1, 9)) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 8, 1, 9)
    const grid = [[1, 8, 3], [4, 5, 6], [7, 8, 9]]
    return trace((t) => {
      const G = t.grid('grid', grid, { label: 'grid', rowLabels: ['r 0', 'r 1', 'r 2'], colLabels: ['c 0', 'c 1', 'c 2'] })
      t.step('start', `Look for ${x} in every row.`)
      let seen = 0
      let hit = false
      let asked = false
      let foundAt: [number, number] | null = null
      for (let r = 0; r < 3; r++) {
        if (hit && !asked) {
          asked = true
          t.ask({ q: 'That was break. Where does it go on?', answer: `Row ${r}`, wrong: ['After both loops', 'The next box'] })
        }
        // One box stands out at a time: the last one found.
        if (foundAt) G.role(...foundAt, 'done')
        foundAt = null
        t.step('row', r ? `Next row: r is ${r}, and c starts at 0 again.` : 'The outer loop takes row 0.', { r })
        for (let c = 0; c < 3; c++) {
          seen++
          G.role(r, c, 'active')
          t.step('look', `Is ${grid[r][c]} equal to ${x}?`, { r, c })
          if (grid[r][c] === x) {
            G.role(r, c, 'pick')
            foundAt = [r, c]
            for (let k = c + 1; k < 3; k++) G.role(r, k, 'dim')
            hit = true
            t.print(String(r))
            t.step('hit', c < 2 ? 'Yes: break. The rest of this row is skipped, not the rows below.' : 'Yes: break. This row was over anyway.', { r, c })
            break
          }
          G.role(r, c, 'done')
        }
      }
      t.step('after', `Both loops are done. ${seen} of the 9 boxes were looked at.`)
    })
  },
}

/* ───────────── The sentence that stays true ───────────── */

export const largest: Algorithm = {
  id: 'pl-loop-max',
  title: 'Largest so far',
  blurb: 'One sentence is true after every pass: best is the largest of the items looked at.',
  legend: { window: 'looked at', pick: 'best so far', compare: 'being compared' },
  inputs: [{ name: 'a', label: 'Numbers', type: 'array', default: '31 74 12 90 55', maxLen: 8 }],
  random: () => ({ a: rarr(rint(4, 7), 1, 99).join(' ') }),
  code: {},
  run: (inp, lang) => {
    const raw = list(inp, [31, 74, 12, 90, 55], 8)
    // C walks by position, from the second item; the others are handed every item, the first one too.
    const counted = lang === 'c'
    return trace((t) => {
      const A = t.array('a', raw, { label: 'a' })
      let at = 0
      const paint = (upto: number, cmp?: number) => {
        A.clear()
        A.range(upto ? [{ from: 0, to: upto - 1, role: 'window', label: 'looked at' }] : [])
        A.role(at, 'pick')
        if (cmp != null) A.role(cmp, 'compare')
      }
      const vars = (i: number): Record<string, number> => (counted ? { best: raw[at], i } : { best: raw[at], x: raw[i] })
      paint(1)
      A.ptr('best', at)
      t.step('start', `One item looked at. best is ${raw[0]}, the largest so far. True.`, { best: raw[0] })
      const asked = Math.min(2, raw.length - 1)
      for (let i = counted ? 1 : 0; i < raw.length; i++) {
        paint(Math.max(i, 1), i)
        A.ptr(counted ? 'i' : 'x', i)
        t.step('cmp', `Is ${raw[i]} larger than ${raw[at]}?`, vars(i))
        if (i === asked && i) t.ask({ q: `best is ${raw[at]}. What is it after this pass?`, answer: String(Math.max(raw[at], raw[i])), wrong: [String(Math.min(raw[at], raw[i])), String(raw[at] + raw[i])] })
        if (raw[i] > raw[at]) {
          at = i
          paint(i + 1)
          A.ptr('best', at)
          t.step('new', `Yes. best is now ${raw[i]}: the largest so far. Still true.`, vars(i))
        } else {
          paint(i + 1)
          t.step('hold', `No. best stays ${raw[at]}: the largest so far. Still true.`, vars(i))
        }
      }
      paint(raw.length)
      A.ptr(counted ? 'i' : 'x', null)
      t.print(String(raw[at]))
      t.step('done', `Every item is looked at, so ${raw[at]} is the largest of them all.`, { best: raw[at] })
    })
  },
}

export const algorithms: Algorithm[] = [...stories, ring, doRing, forRing, each, jump, nested, largest]
