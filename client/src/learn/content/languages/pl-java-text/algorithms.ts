import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * Text in Java: which strings are one object, a StringBuilder that changes in
 * place, a format that fills a field, and a pattern that walks along a text.
 */

const WORDS = ['tea', 'milk', 'egg', 'rice', 'salt', 'fig']

/* ───────────── The pool ───────────── */

export const pool: Algorithm = {
  id: 'pl-java-tx-pool',
  title: 'Same text, same object?',
  blurb: '== asks: is it one object? equals asks: is it the same text?',
  legend: { active: 'now' },
  inputs: [
    { name: 's', label: 'a', type: 'string', default: 'tea' },
    { name: 'k', label: 'b', type: 'string', default: 'tea' },
  ],
  random: () => {
    const w = WORDS[rint(0, 5)]
    return { s: w, k: rint(0, 2) ? w : WORDS[rint(0, 5)] }
  },
  code: {},
  run: (inp: Inputs) => {
    const a = typed(inp.s, /^[^\s"\\]{1,6}$/, 'Type one word of 1 to 6 letters.')
    const b = typed(inp.k, /^[^\s"\\]{1,6}$/, 'Type one word of 1 to 6 letters.')
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { a: '', b: '', c: '' })
      S.object('p', 'in the pool', { text: a })
      S.ref('a', 'p').role('a', 'active')
      t.step('a', `A text in quotes lives in the string pool. a points to "${a}".`)
      const one = a === b
      S.clear()
      if (!one) S.object('q', 'in the pool', { text: b })
      S.ref('b', one ? 'p' : 'q').role('b', 'active')
      t.step('b', one ? 'The same text in quotes again: Java takes the one it has.' : `"${b}" is another text, so it gets an object of its own.`)
      S.clear().object('c', 'a new String', { text: a })
      S.ref('c', 'c').role('c', 'active')
      t.step('c', 'new always makes a new object. The same goes for text you read in.')
      t.ask({ q: 'What will a == c say?', answer: 'false', wrong: ['true', 'It does not compile'], why: 'Two arrows to two objects. == compares the arrows.' })
      S.clear().role('a', 'compare')
      S.role('c', 'compare')
      t.print(String(one))
      t.print('false')
      t.step('same', `a == b is ${one}: ${one ? 'one object' : 'two objects'}. a == c is false: two objects.`)
      S.clear()
      t.print('true')
      t.step('equals', 'a.equals(c) is true: it reads the letters. That is what you want.')
    })
  },
}

/* ───────────── StringBuilder ───────────── */

export const builder: Algorithm = {
  id: 'pl-java-tx-builder',
  title: 'A text you can change',
  blurb: 'A String never changes. A StringBuilder is a row of letters you can work on.',
  legend: { active: 'changed now' },
  inputs: [{ name: 's', label: 'Start with', type: 'string', default: 'tae' }],
  random: () => ({ s: WORDS[rint(0, 5)] }),
  code: {},
  run: (inp: Inputs) => {
    const w = typed(inp.s, /^[^\s"\\]{1,5}$/, 'Type one word of 1 to 5 letters.')
    return trace((t) => {
      const A = t.array('sb', [...w], { label: 'sb' })
      t.step('start', `One object, with the letters of "${w}".`)
      A.push('s')
      A.role(A.length - 1, 'active')
      t.step('append', 'append puts something at the end. It is still the same object.')
      A.clear().insert(0, '1')
      A.role(0, 'active')
      t.step('insert', 'insert(0, 1): the others move one place. A number becomes a letter.')
      A.clear().set(1, w[0].toUpperCase())
      A.role(1, 'active')
      t.step('set', 'setCharAt changes one letter in place.')
      const now = A.values().join('')
      const back = [...now].reverse().join('')
      t.ask({ q: 'What will reverse() do to sb?', answer: `sb is ${back}`, wrong: [`sb stays ${now}`, 'It gives a second object'], why: 'A StringBuilder works on itself. A String would hand you a new one.' })
      A.clear()
      for (let i = 0, j = A.length - 1; i < j; i++, j--) A.swap(i, j)
      t.step('reverse', 'reverse turns it round, in place.')
      t.step('after', 'toString() makes a String of it, when you are done.')
    })
  },
}

/* ───────────── Fields ───────────── */

export const fields: Algorithm = {
  id: 'pl-java-tx-fields',
  title: 'A field with a fixed width',
  blurb: 'The number after % is the width. The text goes to the right, or with a minus to the left.',
  legend: { active: 'the number', dim: 'filled up' },
  inputs: [
    { name: 'n', label: 'Number', type: 'number', default: '42', min: -999, max: 99999 },
    { name: 'w', label: 'Width', type: 'number', default: '5', min: 1, max: 6 },
  ],
  random: () => ({ n: String(rint(1, 9999)), w: String(rint(4, 6)) }),
  code: {},
  run: (inp: Inputs) => {
    const n = whole(inp.n, -999, 99999)
    const w = whole(inp.w, 1, 6)
    const s = String(n)
    const cols = Math.max(w, s.length)
    const zero = n < 0 ? `-${s.slice(1).padStart(w - 1, '0')}` : s.padStart(w, '0')
    return trace((t) => {
      const G = t.grid('g', Array.from({ length: 3 }, () => Array.from({ length: cols }, () => '')), { rowLabels: [`%${w}d`, `%-${w}d`, `%0${w}d`] })
      const show = (row: number, text: string, from: number) => {
        G.clear()
        ;[...text].forEach((c, i) => {
          G.set(row, i, c)
          G.role(row, i, i >= from && i < from + s.length ? 'done' : 'dim')
        })
      }
      t.step('start', `${n} has ${s.length} character${s.length === 1 ? '' : 's'}. The field has ${w}.`)
      show(0, s.padStart(w), cols - s.length)
      t.step('right', w > s.length ? `%${w}d: spaces in front, so numbers line up on the right.` : `%${w}d: no room to spare. Nothing is ever cut off.`)
      t.ask({ q: `What does the minus in %-${w}d change?`, answer: 'It stands on the left', wrong: ['The number is negative', 'One place less'], why: 'The minus is about the side, not about the number.' })
      show(1, s.padEnd(w), 0)
      t.step('left', `%-${w}d: the spaces come behind it. Good for names.`)
      show(2, zero, cols - s.length)
      t.step('zero', `%0${w}d: zeros instead of spaces, as in 007.`)
      G.clear()
      t.step('after', 'Give each line of a table the same format, and the columns line up.')
    })
  },
}

/* ───────────── find ───────────── */

export const find: Algorithm = {
  id: 'pl-java-tx-find',
  title: 'find walks on to the next match',
  blurb: '\\d+ means: one digit or more. Each find goes on where the last one ended.',
  legend: { window: 'this match', dim: 'has been passed' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'a12b345' }],
  random: () => ({ s: `${'abx'[rint(0, 2)]}${rint(1, 99)}${'cde'[rint(0, 2)]}${rint(1, 999)}`.slice(0, 7) }),
  code: {},
  run: (inp: Inputs) => {
    const s = typed(inp.s, /^[^\s"\\]{1,9}$/, 'Type 1 to 9 letters and digits, without a space.')
    const hits = [...s.matchAll(/\d+/g)]
    return trace((t) => {
      const A = t.array('s', [...s], { label: 'text' })
      t.step('start', 'The matcher stands at the start. Nothing has happened yet.')
      hits.forEach((h, i) => {
        if (!i) t.ask({ q: 'What will the first match be?', answer: h[0], wrong: [...new Set([h[0][0], s, hits.map((x) => x[0]).join('')])].filter((x) => x !== h[0]).slice(0, 2).concat(s === h[0] && h[0].length === 1 ? ['nothing'] : []), why: '+ takes as many digits as it can get.' })
        A.clear()
        for (let j = 0; j < h.index; j++) A.role(j, 'dim')
        A.range([{ from: h.index, to: h.index + h[0].length - 1, role: 'window' }])
        t.print(h[0])
        t.step('find', `find gives true. group() is "${h[0]}", from place ${h.index} on.`)
      })
      A.clear()
      A.range([])
      if (!hits.length) t.ask({ q: 'Is there a match?', answer: 'No', wrong: ['Yes'], why: 'There is no digit in it.' })
      for (let j = 0; j < s.length; j++) A.role(j, 'dim')
      t.step('after', `No more digits: find gives false, and the loop ends.`)
    })
  },
}

export const algorithms: Algorithm[] = [...stories, pool, builder, fields, find]
