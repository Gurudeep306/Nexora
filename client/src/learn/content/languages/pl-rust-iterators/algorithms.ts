import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { wholes } from '../own'
import { stories } from './stories'

/*
 * Iterators: one call to next at a time, a chain in which every number goes the
 * whole way before the next one starts, the three ways to go through a list,
 * and a fold that carries one value along.
 */

/* ───────────── One at a time ───────────── */

export const next: Algorithm = {
  id: 'pl-rust-it-next',
  title: 'One at a time',
  blurb: 'An iterator can do one thing: hand over the next one, or say that there is none.',
  legend: { active: 'handed over', done: 'behind it' },
  inputs: [{ name: 'a', label: 'v', type: 'array', default: '4 7 9', maxLen: 4 }],
  random: () => ({ a: rarr(rint(2, 4), 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 2, 4, -99, 99)
    return trace((t) => {
      const V = t.array('v', a, { label: 'v' })
      V.ptr('it', 0)
      t.step('make', 'it stands before the first number. Nothing was read yet.')
      const R = t.array('r', [' '], { label: 'next() gives', index: false })
      a.forEach((x, i) => {
        V.clear()
        for (let j = 0; j < i; j++) V.role(j, 'done')
        V.role(i, 'active')
        V.ptr('it', i + 1 < a.length ? i + 1 : null)
        R.set(0, `Some(&${x})`)
        R.role(0, null)
        t.step('some', i === 0 ? `One call, one number: a & to ${x}. The iterator moves on.` : `The next call gives ${x}.`)
      })
      t.ask({ q: 'There is no number left. What does next() give now?', answer: 'None', wrong: ['The first one again', 'An error'], why: 'None is how an iterator says that it is done.' })
      V.clear()
      a.forEach((_, i) => V.role(i, 'done'))
      R.set(0, 'None')
      R.role(0, null)
      t.step('none', 'None. This is where a for loop stops.')
      t.step('after', 'A for loop is just this: call next until None comes.')
    }, { snug: true })
  },
}

/* ───────────── Nobody works ahead ───────────── */

export const lazy: Algorithm = {
  id: 'pl-rust-it-lazy',
  title: 'Nobody works ahead',
  blurb: 'Square them, keep those above 10, and take two. Who does how much?',
  legend: { active: 'now', compare: 'taken', dim: 'turned away' },
  inputs: [{ name: 'a', label: 'v', type: 'array', default: '1 4 2 5 3', maxLen: 5 }],
  random: () => ({ a: rarr(rint(4, 5), 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 4, 5, 0, 9)
    return trace((t) => {
      const G = t.grid('g', a.map((x) => [x, ' ', ' ']), { colLabels: ['v', 'map', 'filter'], dense: true })
      t.step('chain', 'The chain is written down, and nothing has run. It waits for someone to ask.')
      let got = 0
      let i = 0
      for (; i < a.length && got < 2; i++) {
        const sq = a[i] * a[i]
        G.keep('compare', 'dim')
        G.set(i, 1, sq)
        G.role(i, 1, 'active')
        t.step('map', i === 0 ? `collect asks for one. So the first number is fetched and squared: ${sq}.` : `The next one is fetched: ${a[i]} becomes ${sq}.`)
        G.keep('compare', 'dim')
        if (sq > 10) {
          got++
          G.set(i, 2, sq)
          G.role(i, 2, 'compare')
          t.step('filter', got === 2 ? `${sq} passes. That is the second one.` : `${sq} passes, and is the first one taken.`)
        } else {
          G.role(i, 1, 'dim')
          t.step('filter', `${sq} is not above 10. It is turned away, and the next one is asked for.`)
        }
      }
      G.keep('compare', 'dim')
      const rest = a.length - i
      t.ask({ q: `How many numbers were squared in all?`, answer: String(i), wrong: [String(i - 1), String(i === a.length ? i + 1 : a.length)], why: got === 2 ? 'take has its two, so nobody asks for more.' : 'Two were never found, so it went on to the end.' })
      t.step('take', rest ? `take(2) is content, so the last ${rest === 1 ? 'number was' : `${rest} were`} never touched.` : 'It took all of them. Had the second one come sooner, it would have stopped there.')
      t.step('after', 'Each number goes the whole way before the next one starts. No list is made in between.')
    })
  },
}

/* ───────────── Look, change, take ───────────── */

export const ways: Algorithm = {
  id: 'pl-rust-it-ways',
  title: 'Look, change, take',
  blurb: 'Three loops over the same list. They differ in what you get, and in what is left.',
  legend: { active: 'now', done: 'changed', dim: 'gone' },
  inputs: [{ name: 'a', label: 'v', type: 'array', default: '3 5 8', maxLen: 4 }],
  random: () => ({ a: rarr(3, 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 2, 4, 0, 99)
    const sum = a.reduce((x, y) => x + y, 0)
    return trace((t) => {
      const V = t.array('v', a, { label: 'v', index: false })
      t.step('make', 'v owns its numbers.')
      let s = 0
      a.forEach((x, i) => {
        V.clear()
        V.role(i, 'active')
        s += x
        t.step('look', `&v lends them one by one. ${x} is only read.`, { sum: s })
      })
      a.forEach((x, i) => {
        V.clear()
        for (let j = 0; j < i; j++) V.role(j, 'done')
        V.set(i, x * 2)
        V.role(i, 'active')
        t.step('change', `&mut v lets you change it in place: ${x} becomes ${x * 2}.`, { sum })
      })
      V.clear()
      t.ask({ q: 'for n in v, without a &: what is left of v after the loop?', answer: 'Nothing, it is gone', wrong: ['All of it', 'An empty list'], why: 'v was given to the loop, and the loop hands out its numbers.' })
      a.forEach((_, i) => V.role(i, 'dim'))
      t.step('take', `v itself goes into the loop. Each number is yours, and v cannot be used again.`)
      t.step('after', 'So: & to read, &mut to change, and neither if you want to keep the parts.')
    }, { snug: true })
  },
}

/* ───────────── One value carried along ───────────── */

export const fold: Algorithm = {
  id: 'pl-rust-it-fold',
  title: 'One value carried along',
  blurb: 'fold starts with a value and lets every digit change it.',
  legend: { active: 'now', compare: 'this digit', done: 'used' },
  inputs: [{ name: 'a', label: 'Digits', type: 'array', default: '4 0 7', maxLen: 5 }],
  random: () => ({ a: rarr(rint(3, 5), 0, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 2, 5, 0, 9)
    return trace((t) => {
      const V = t.array('v', a, { label: 'digits', index: false })
      const A = t.array('acc', [0], { label: 'acc', index: false })
      A.role(0, 'active')
      t.step('start', 'acc begins with the first argument of fold: 0.')
      let acc = 0
      a.forEach((d, i) => {
        V.clear()
        for (let j = 0; j < i; j++) V.role(j, 'done')
        V.role(i, 'compare')
        const now = acc * 10 + d
        if (i === 1) t.ask({ q: `acc is ${acc} and the digit is ${d}. What is acc next?`, answer: String(now), wrong: [String(acc + d) === String(now) ? String(now + 1) : String(acc + d), String(now + 10)], why: `${acc} times 10, plus ${d}.` })
        A.set(0, now)
        A.role(0, 'active')
        t.step('carry', `${acc} · 10 + ${d} is ${now}. That goes to the next digit.`)
        acc = now
      })
      V.clear()
      A.clear()
      t.print(String(acc))
      t.step('after', 'sum, max and count are folds too. They have names because everyone needs them.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, next, lazy, ways, fold]
