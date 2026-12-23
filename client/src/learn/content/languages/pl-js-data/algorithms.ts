import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, typed, whole } from '../own'

/*
 * Data as text: what survives JSON, what a date does with a day that is not
 * there, and how a pattern walks over a text and picks its groups.
 */

/* ───────────── JSON ───────────── */

/** What the reader may put into x: in the picture, in the text, and after reading it back. */
const KINDS = {
  'new Date(0)': { cell: 'a Date', text: '"1970-01-01T00:00:00.000Z"', short: '"1970…"', back: '1970-01-01T00:00:00.000Z', backCell: '"1970…"', say: 'JSON has no dates, so a Date becomes a text.' },
  NaN: { cell: 'NaN', text: 'null', short: 'null', back: 'null', backCell: 'null', say: 'JSON has no NaN, so null is written.' },
  undefined: { cell: 'undefined', text: '', short: '', back: 'undefined', backCell: '', say: 'A field that is undefined is left out.' },
  'new Set([1])': { cell: 'a Set', text: '{}', short: '{}', back: '{}', backCell: '{}', say: 'A Set turns into an empty object. Its items are lost.' },
  true: { cell: 'true', text: 'true', short: 'true', back: 'true', backCell: 'true', say: 'true and false look the same in JSON.' },
  null: { cell: 'null', text: 'null', short: 'null', back: 'null', backCell: 'null', say: 'null is the same in JSON.' },
} as const
const NAMES = Object.keys(KINDS) as (keyof typeof KINDS)[]

export const json: Algorithm = {
  id: 'pl-js-data-json',
  title: 'Out as a text, and back',
  blurb: 'JSON knows texts, numbers, true, false, null, lists and objects. What about the others?',
  legend: { compare: 'read now', active: 'written now' },
  inputs: [{ name: 'x', label: 'x is', type: 'string', default: 'new Date(0)', hint: 'new Date(0), NaN, undefined, new Set([1]), true or null' }],
  random: () => ({ x: NAMES[rint(0, NAMES.length - 1)] }),
  code: {},
  run: (inp) => {
    const x = oneOf(inp.x, NAMES)
    const k = KINDS[x]
    return trace((t) => {
      const G = t.grid('g', [['"Om"', '', ''], [k.cell, '', '']], { rowLabels: ['name', 'x'], colLabels: ['o', 'text', 'back'], dense: true })
      const move = (r: number, c: number, v: string) => {
        G.clear().role(r, c - 1, 'compare')
        G.set(r, c, v)
        G.role(r, c, 'active')
      }
      t.step('start', 'An object with two fields. We turn it into a text.')
      move(0, 1, '"Om"')
      t.step('text', 'A text is written in double quotes. Names of fields, too.')
      const wrong = { 'new Date(0)': ['A date', 'Nothing at all'], NaN: ['The number 0', 'Nothing at all'], undefined: ['null', 'An empty text'], 'new Set([1])': ['A list: [1]', 'Nothing at all'], true: ['The text "true"', 'The number 1'], null: ['Nothing at all', 'The text "null"'] }[x]
      const answer = { 'new Date(0)': 'A text', NaN: 'null', undefined: 'Nothing at all', 'new Set([1])': 'An empty object', true: 'true', null: 'null' }[x]
      t.ask({ q: x === 'undefined' ? 'x has no value. What does the text say for x?' : x === 'NaN' ? 'x is not a number. What does the text say for x?' : `x is ${k.cell}. What does the text say for x?`, answer, wrong, why: k.say })
      if (k.text) move(1, 1, k.short)
      else G.clear().role(1, 0, 'compare')
      t.print(k.text ? `{"name":"Om","x":${k.text}}` : '{"name":"Om"}')
      t.step('text', k.text ? k.say : 'A field that is undefined is left out. Not even its name is there.')
      G.clear()
      G.set(0, 2, '"Om"')
      G.set(1, 2, k.backCell)
      t.step('parse', k.text ? 'JSON.parse reads the text and builds a new object from it.' : 'JSON.parse builds a new object. It has only the field name.')
      if (k.backCell) G.role(1, 2, 'active')
      t.print(k.back)
      t.step('after', { 'new Date(0)': 'back.x is a text. If you want a date, build it: new Date(back.x).', NaN: 'What was NaN is now null. Nobody warns you.', undefined: 'back has no x, so reading it gives undefined.', 'new Set([1])': 'The 1 is gone. Write [...set] into the object instead.', true: 'Here nothing was lost.', null: 'Here nothing was lost.' }[x])
    })
  },
}

/* ───────────── Dates ───────────── */

export const month: Algorithm = {
  id: 'pl-js-data-month',
  title: 'One month later',
  blurb: 'February has no 31. What does a Date do?',
  legend: { active: 'written now', compare: 'one day too many' },
  inputs: [{ name: 'd', label: 'Day in January', type: 'number', default: '31', min: 1, max: 31 }],
  random: () => ({ d: String(rint(26, 31)) }),
  code: {},
  run: (inp) => {
    const d = whole(inp.d, 1, 31)
    const over = Math.max(0, d - 28)
    return trace((t) => {
      const G = t.grid('g', [[2026, 0, d], ['', '', ''], ['', '', '']], { rowLabels: ['made', 'asked', 'd now'], colLabels: ['year', 'month', 'day'], dense: true })
      const A = t.array('a', ['28', '1', '2', '3'], { label: '28 Feb, then March', index: false, dense: true })
      t.step('make', `${d} January 2026. Months count from 0, days from 1.`)
      G.set(1, 0, 2026)
      G.set(1, 1, 1)
      G.set(1, 2, d)
      G.role(1, 1, 'active')
      t.step('next', 'Only the month is raised by one: 1 is February.')
      G.clear()
      t.ask({ q: 'Which day comes out?', answer: over ? `${over} March` : `${d} February`, wrong: over ? ['28 February', 'An error'] : [`${d} March`, 'An error'], why: over ? 'February has only 28 days. The rest runs on into March.' : 'That day exists, so nothing has to give way.' })
      for (let i = 1; i <= over; i++) {
        A.clear()
        A.role(i, 'compare')
        t.step('next', `${28 + i} February is not there. Counting on, it is ${i} March.`)
      }
      A.clear()
      ;[2026, over ? 2 : 1, over || d].forEach((v, c) => G.set(2, c, v))
      if (!over) t.step('next', `February has a day ${d}. It stays as asked.`)
      t.print(over ? `2026-03-0${over}` : `2026-02-${String(d).padStart(2, '0')}`)
      t.step('after', over ? 'No error, no warning: the date was moved. In the text, months count from 1.' : 'Now try 31. In the text, months count from 1.')
    })
  },
}

/* ───────────── A pattern walks ───────────── */

export const walk: Algorithm = {
  id: 'pl-js-data-walk',
  title: 'The pattern walks over the text',
  blurb: String.raw`\d+ means: one digit or more, one after the other.`,
  legend: { compare: 'tried now', active: 'fits', window: 'found so far' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'bus 42b', hint: 'up to 9 letters, digits and spaces' }],
  random: () => ({ s: ['room 7', 'a12b34', '2026', 'no digit', 'bus 505', 'x9'][rint(0, 5)] }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[A-Za-z0-9 ]{1,9}$/, 'Type up to 9 letters, digits and spaces.')
    const hit = s.match(/\d+/)
    const digit = (c: string) => c >= '0' && c <= '9'
    return trace((t) => {
      const A = t.array('a', [...s].map((c) => (c === ' ' ? '␣' : c)), { label: 'text', dense: true })
      t.step('start', 'The pattern asks for digits. The search begins at place 0.')
      const at = hit ? hit.index! : s.length
      for (let i = 0; i < at; i++) {
        A.clear()
        A.role(i, 'compare')
        t.step('try', `${s[i] === ' ' ? 'A space' : s[i]} is no digit. One place further.`)
      }
      if (hit) {
        const end = at + hit[0].length
        A.clear()
        A.role(at, 'active')
        t.step('try', `${s[at]} is a digit. From here on, it fits.`)
        t.ask({ q: 'How much will be found?', answer: hit[0], wrong: [hit[0].length > 1 ? s[at] : `${hit[0]}${s[at + 1] === undefined ? '0' : s[at + 1] === ' ' ? ' and a space' : s[at + 1]}`, 'The whole text'].filter((x) => !(x === 'The whole text' && hit[0] === s)), why: '+ takes as many digits as it can get, but nothing else.' })
        if (end - at > 1) {
          A.clear()
          A.range([{ from: at, to: end - 1, role: 'window' }])
          t.step('try', `The + goes on as long as digits come: ${hit[0]}.`)
        }
        A.clear()
        A.range([{ from: at, to: end - 1, role: 'window' }])
        if (end < s.length) {
          A.role(end, 'compare')
          t.step('try', `${s[end] === ' ' ? 'The space' : s[end]} is no digit, so the piece ends before it.`)
          A.clear()
        }
        t.print(`${hit[0]} ${at}`)
        t.step('after', `Found: the text ${hit[0]}, at place ${at}. The search stops at the first piece.`)
      } else {
        A.clear()
        t.print('null')
        t.step('after', 'The end, and nothing found. Then match gives null.')
      }
    })
  },
}

/* ───────────── Groups ───────────── */

export const groups: Algorithm = {
  id: 'pl-js-data-groups',
  title: 'Brackets pick the pieces',
  blurb: 'One bracket for the letter, one for the number. Both are kept.',
  legend: { window: 'fits', active: 'picked' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'a=7 x b=12', hint: 'up to 11 small letters, digits, = and spaces' }],
  random: () => ({ s: ['a=1 b=2', 'x=40 y', 'p=5,q=66', 'no pair', 'k=9 = z=8'][rint(0, 4)] }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[a-z0-9=, ]{1,11}$/, 'Type up to 11 small letters, digits, = and spaces.')
    const hits = [...s.matchAll(/([a-z])=(\d+)/g)]
    return trace((t) => {
      const A = t.array('a', [...s].map((c) => (c === ' ' ? '␣' : c)), { label: 'text', dense: true, index: false })
      const G = t.grid('g', [['', '', '']], { colLabels: ['m[0]', 'm[1]', 'm[2]'], dense: true })
      t.step('start', 'We look for: a letter, then =, then digits. Two pairs of brackets mark what we want to have.')
      t.ask({ q: 'How many times will the loop run?', answer: String(hits.length), wrong: [String(hits.length + 1), hits.length === 1 ? '0' : '1'], why: 'Once for each place that fits the whole pattern.' })
      hits.forEach((m, n) => {
        G.clear()
        A.range([{ from: m.index!, to: m.index! + m[0].length - 1, role: 'window' }])
        G.set(0, 0, m[0])
        G.set(0, 1, '')
        G.set(0, 2, '')
        t.step('find', n ? `The search goes on behind the last piece, and finds ${m[0]}.` : `Here everything fits: ${m[0]}. That is m[0].`)
        G.set(0, 1, m[1])
        G.set(0, 2, m[2])
        G.role(0, 1, 'active')
        t.print(`${m[1]} ${m[2]}`)
        t.step('print', `The first bracket held ${m[1]}, the second one ${m[2]}.`)
      })
      G.clear()
      A.range([])
      t.step('find', hits.length ? 'No other piece fits, so the loop is over.' : 'No piece fits. The loop does not run at all.')
    })
  },
}

export const algorithms: Algorithm[] = [json, month, walk, groups]
