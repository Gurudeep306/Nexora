import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * Text, patterns and dates: a number that is dressed for its field, a pattern
 * that walks along a text, its groups, and days that run over the month's end.
 */

/* ───────────── A number in its field ───────────── */

export const field: Algorithm = {
  id: 'pl-py-txt-format',
  title: 'What :>10,.2f does',
  blurb: 'The part behind the colon is a list of wishes: decimals, commas, width, side.',
  legend: { window: 'added now' },
  inputs: [{ name: 'x', label: 'x', type: 'string', default: '1234.5', hint: 'a number below 100000' }],
  random: () => ({ x: String([1234.5, 99.999, 7, 48210.25, 0.5][rint(0, 4)]) }),
  code: {},
  run: (inp) => {
    const text = typed(inp.x, /^(0|[1-9]\d{0,4})(\.\d{1,3})?$/, 'Type a number below 100000, with at most 3 decimals.')
    const x = Number(text)
    // Python writes a float with its point, also when nothing stands behind it.
    const plain = text.includes('.') && Number.isInteger(x) ? `${x}.0` : String(x)
    // Exactly in the middle, Python rounds to the even digit: 0.125 becomes 0.12.
    const tie = Number.isInteger(x * 8) && !Number.isInteger(x * 4)
    const two = (tie ? (Math.floor(x * 100) + (Math.floor(x * 100) % 2)) / 100 : x).toFixed(2)
    const [w, d] = two.split('.')
    const comma = `${w.replace(/\B(?=(\d{3})+$)/g, ',')}.${d}`
    const full = comma.padStart(10, ' ')
    return trace((t) => {
      const show = (s: string) => [...s].map((c) => (c === ' ' ? '␣' : c))
      let A = t.array('a', show(plain), { label: 'the text', index: false, dense: true, capacity: 10 })
      const put = (s: string) => {
        const next = t.array('a', show(s), { label: 'the text', index: false, dense: true, capacity: 10 })
        t.drop(A)
        A = next
      }
      t.print(plain)
      t.step('plain', `Without wishes, x is printed as it is: ${plain}.`)
      put(two)
      A.range([{ from: two.length - 3, to: two.length - 1, role: 'window' }])
      t.print(two)
      t.step('point', `.2f: always two digits after the point. ${Number(two) === x ? 'Nothing is lost here.' : 'It is rounded, only for printing.'}`)
      put(comma)
      const at = comma.indexOf(',')
      if (at >= 0) A.range([{ from: at, to: at, role: 'window' }])
      t.print(comma)
      t.step('comma', at >= 0 ? 'The comma: groups of three digits, counted from the point.' : 'The comma: groups of three digits. This number is too small for one.')
      const gap = 10 - comma.length
      t.ask({ q: `The field is 10 wide. How many spaces come in front?`, answer: String(gap), wrong: [String(gap + 1), String(gap + 3), '10'].filter((o) => o !== String(gap)), why: `The text has ${comma.length} characters: the point${at >= 0 ? ' and the comma count' : ' counts'}, too.` })
      put(full)
      if (gap) A.range([{ from: 0, to: gap - 1, role: 'window', label: `${gap}` }])
      t.print(`|${full}|`)
      t.step('pad', `>10: at least 10 wide, text on the right. ${gap} space${gap === 1 ? '' : 's'} fill${gap === 1 ? 's' : ''} the left.`)
      A.range([])
      t.step('after', 'Print a whole column this way, and all the points stand below each other.')
    })
  },
}

/* ───────────── Searching for a pattern ───────────── */

export const search: Algorithm = {
  id: 'pl-py-txt-search',
  title: 'The pattern walks along the text',
  blurb: '\\d+ means: one digit or more. search tries every place, from left to right.',
  legend: { compare: 'looked at', window: 'the match', dim: 'no match starts here' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'bus 42b', hint: 'up to 10 characters' }],
  random: () => ({ s: ['bus 42b', 'room7', 'no digits', 'a1b22', 'gate 603'][rint(0, 4)] }),
  code: {},
  run: (inp) => {
    const s = [...typed(inp.s, /^[ !#-[\]-~]{1,10}$/, 'Type 1 to 10 plain characters, without quotes.')]
    const digit = (c?: string) => !!c && /[0-9]/.test(c)
    return trace((t) => {
      const A = t.array('s', s.map((c) => (c === ' ' ? '␣' : c)), { label: 'the text', dense: true })
      t.step('start', 'The pattern begins at place 0.')
      let i = 0
      const paint = (from: number, to: number, look: number | null) => {
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'dim')
        A.range(to > from ? [{ from, to: to - 1, role: 'window' }] : [])
        if (look !== null && look < s.length) A.role(look, 'compare')
      }
      while (i < s.length && !digit(s[i])) {
        paint(0, 0, i)
        t.step('try', `Place ${i}: ${s[i] === ' ' ? 'a space' : s[i]} is no digit. Try the next place.`)
        i++
      }
      if (i === s.length) {
        paint(0, 0, null)
        t.ask({ q: 'No place fits. What does search give?', answer: 'None', wrong: ['An empty text', 'An error', '-1'], why: 'None means: nothing found. Using it as if it were a match is the error.' })
        t.print('None')
        t.step('none', 'No digit anywhere, so search gives None.')
        return
      }
      let j = i + 1
      paint(i, j, null)
      t.step('hit', `Place ${i}: ${s[i]} is a digit. A match begins.`)
      while (digit(s[j])) j++
      const m = s.slice(i, j).join('')
      t.ask({ q: 'Where does the match end?', answer: j === s.length ? 'At the end of the text' : `Before place ${j}`, wrong: [j === i + 1 ? `Before place ${j + 1}` : `Before place ${i + 1}`, j === s.length ? `Before place ${i}` : 'At the end of the text'].slice(0, 2), why: '+ is greedy: it takes as many digits as it can get.' })
      paint(i, j, j < s.length ? j : null)
      t.step('more', `+ takes every digit that follows. ${j < s.length ? `${s[j] === ' ' ? 'A space' : s[j]} is none, so it ends there.` : 'Then the text is over.'}`)
      paint(i, j, null)
      t.print(m)
      t.step('done', `m.group() is "${m}". What comes later is not looked at any more.`)
    })
  },
}

/* ───────────── Groups ───────────── */

export const groups: Algorithm = {
  id: 'pl-py-txt-groups',
  title: 'Brackets cut out the parts',
  blurb: 'Each pair of brackets in a pattern remembers what it matched.',
  legend: { window: 'this group' },
  inputs: [{ name: 's', label: 'Date', type: 'string', default: '2026-12-23', hint: 'year-month-day' }],
  random: () => ({ s: `20${rint(10, 40)}-${String(rint(1, 12)).padStart(2, '0')}-${rint(10, 28)}` }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^\d{4}-\d\d-\d\d$/, 'Type a date like 2026-12-23.')
    const p = s.split('-')
    return trace((t) => {
      const A = t.array('s', [...s], { label: 'the text', dense: true, index: false })
      t.step('start', 'The whole text fits the pattern: four digits, two, and two.')
      ;[[0, 3], [5, 6], [8, 9]].forEach(([from, to], k) => {
        A.range([{ from, to, role: 'window', label: `group ${k + 1}` }])
        t.step('group', `Group ${k + 1} is ${p[k]}: ${['the first', 'the second', 'the third'][k]} pair of brackets.`)
      })
      t.ask({ q: 'The new text is \\3/\\2/\\1. What comes first?', answer: p[2], wrong: [p[0], p[1]].filter((x) => x !== p[2]), why: '\\3 stands for group 3.' })
      const from = [[8, 9], [5, 6], [0, 3]]
      ;[2, 1, 0].forEach((g, k) => {
        A.range([{ from: from[k][0], to: from[k][1], role: 'window', label: `group ${g + 1}` }])
        t.step('put', `\\${g + 1} is group ${g + 1}. The new text so far: ${[2, 1, 0].slice(0, k + 1).map((x) => p[x]).join('/')}`)
      })
      A.range([])
      t.print(`${p[2]}/${p[1]}/${p[0]}`)
      t.step('after', 'The same parts in a new order. No cutting and counting by hand.')
    })
  },
}

/* ───────────── Over the month's end ───────────── */

const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const days: Algorithm = {
  id: 'pl-py-txt-days',
  title: 'Five days later',
  blurb: 'A date knows how long its month is. You add days, and it does the rest.',
  legend: { active: 'the new date', compare: 'the first day', dim: 'passed' },
  inputs: [
    { name: 's', label: 'From', type: 'string', default: '2028-02-26', hint: 'year-month-day' },
    { name: 'n', label: 'Days', type: 'number', default: '5', min: 1, max: 6 },
  ],
  random: () => ({ s: ['2028-02-26', '2027-02-26', '2026-12-29', '2026-04-28'][rint(0, 3)], n: String(rint(3, 6)) }),
  code: {},
  run: (inp) => {
    const say = 'Type a real date, like 2028-02-26.'
    const s = typed(inp.s, /^(19|20)\d\d-\d\d-\d\d$/, say)
    const d0 = new Date(`${s}T00:00:00Z`)
    if (Number.isNaN(d0.getTime()) || d0.toISOString().slice(0, 10) !== s) throw new Error(say)
    const n = whole(inp.n, 1, 6)
    const at = (k: number) => new Date(d0.getTime() + k * 864e5)
    const all = Array.from({ length: n + 1 }, (_, k) => at(k))
    const turn = all.findIndex((d) => d.getUTCMonth() !== d0.getUTCMonth())
    const iso = (d: Date) => d.toISOString().slice(0, 10)
    const name = (d: Date) => MON[d.getUTCMonth()]
    return trace((t) => {
      const A = t.array('a', all.map((d) => d.getUTCDate()), { label: 'days', index: false })
      const months = turn < 0 ? [{ from: 0, to: n, role: 'window' as const, label: name(d0) }] : [{ from: 0, to: turn - 1, role: 'window' as const, label: name(d0) }, { from: turn, to: n, role: 'window' as const, label: name(all[turn]) }]
      A.role(0, 'compare')
      A.cells.forEach((_, i) => i && A.set(i, ''))
      t.step('start', `${iso(d0)} is a ${DAY[d0.getUTCDay()]}.`)
      const last = new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + 1, 0)).getUTCDate()
      for (let k = 1; k <= n; k++) {
        if (k === (turn < 0 ? 1 : turn)) {
          const right = String(all[k].getUTCDate())
          t.ask({ q: `What comes after ${all[k - 1].getUTCDate()} ${name(all[k - 1])} ${all[k - 1].getUTCFullYear()}?`, answer: right, wrong: [String(all[k - 1].getUTCDate() + 1), right === '1' ? '2' : '1', '30'].filter((x) => x !== right).slice(0, 2), why: turn < 0 ? 'The month goes on.' : `This ${name(d0)} has ${last} days.` })
        }
        A.clear()
        for (let j = 0; j < k; j++) A.role(j, 'dim')
        A.set(k, all[k].getUTCDate())
        A.role(k, 'active')
        A.range(months.filter((r) => r.from <= k).map((r) => ({ ...r, to: Math.min(r.to, k) })))
        t.step('day', k === turn ? `${name(d0)} is over after ${last} days. ${name(all[k])} begins.` : `One more day: ${all[k].getUTCDate()} ${name(all[k])}.`)
      }
      t.print(iso(all[n]))
      t.step('after', `${iso(all[n])}, a ${DAY[all[n].getUTCDay()]}. Python does this in one step, leap years too.`)
    })
  },
}

export const algorithms: Algorithm[] = [...stories, field, search, groups, days]
