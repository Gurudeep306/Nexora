import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { typed } from '../own'

/* Text, patterns and dates, before any code: a bill on squared paper, amounts in a letter, a date on a form, a library book. */

const bill = story({
  id: 'pl-py-txt-story-bill',
  title: 'A bill on squared paper',
  blurb: 'One digit in each square. Where must a short number begin?',
  legend: { active: 'the last digit', done: 'written' },
  inputs: [{ name: 'a', label: 'Prices in rupees (2 to 4 numbers)', type: 'array', default: '5 120 48', maxLen: 4 }],
  random: () => ({ a: Array.from({ length: rint(3, 4) }, () => [rint(1, 9), rint(10, 99), rint(100, 999), rint(1000, 9999)][rint(0, 3)]).join(' ') }),
  plain: [
    ['wide', 'find the longest number: so many squares'],
    ['put', 'write from the right, leave the rest empty'],
    ['done', 'ones under ones, tens under tens'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, 0, 9999, 2, 4)
    const w = Math.max(...a.map((x) => String(x).length))
    const G = t.grid('bill', a.map(() => Array.from({ length: w }, () => '')), { label: 'the bill', dense: true })
    t.step('wide', `The longest number has ${w} digit${w === 1 ? '' : 's'}. So every line gets ${w} square${w === 1 ? '' : 's'}.`)
    a.forEach((x, r) => {
      const s = String(x)
      ;[...s].forEach((d, i) => G.set(r, w - s.length + i, d))
      G.clear()
      G.role(r, w - 1, 'active')
      const gap = w - s.length
      t.step('put', gap ? `${x}: the last digit goes into the last square. ${gap} square${gap === 1 ? ' stays' : 's stay'} empty on the left.` : `${x}: it fills the whole line.`)
    })
    G.clear()
    t.step('done', `Now the column can be added up: ${a.reduce((x, y) => x + y, 0)} rupees. The width was needed before the first number was written.`)
  },
})

const amounts = story({
  id: 'pl-py-txt-story-amounts',
  title: 'Find the amount in the letter',
  blurb: 'You don’t know which number it is. You only know what an amount looks like.',
  legend: { active: 'the finger is here', found: 'the amount', dim: 'read' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'pay 250 ok', hint: 'up to 10 small letters, digits, spaces' }],
  random: () => ({ s: ['pay 250 ok', 'at 9 or 10', 'no money', 'rs 75 only', '12 mangos'][rint(0, 4)] }),
  plain: [
    ['read', 'no digit: move the finger on'],
    ['begin', 'a digit: an amount begins here'],
    ['more', '    one more digit: it goes on'],
    ['end', '    something else: it has ended'],
    ['none', 'the text is over: no amount'],
  ],
  play: (t, v) => {
    const s = [...typed(v.s, /^[a-z0-9 ]{1,10}$/, 'Type 1 to 10 small letters, digits and spaces.')]
    const L = t.array('letter', s, { label: 'the letter', index: false, dense: true })
    const digit = (c: string) => c >= '0' && c <= '9'
    let i = 0
    while (i < s.length && !digit(s[i])) {
      L.clear()
      for (let k = 0; k < i; k++) L.role(k, 'dim')
      L.role(i, 'active')
      t.step('read', s[i] === ' ' ? 'A gap. Not a digit, so go on.' : `“${s[i]}” is not a digit. Go on.`)
      i++
    }
    if (i === s.length) {
      L.clear()
      t.step('none', 'The text is over, and no digit came. “Nothing found” is an answer too.')
      return
    }
    const from = i
    let got = ''
    while (i < s.length && digit(s[i])) {
      got += s[i]
      L.clear()
      for (let k = 0; k < from; k++) L.role(k, 'dim')
      L.role(i, 'active')
      t.step(i === from ? 'begin' : 'more', i === from ? `“${s[i]}” is a digit. An amount begins here.` : `“${s[i]}” is a digit too. So far: ${got}.`, { amount: got })
      i++
    }
    L.clear()
    for (let k = 0; k < from; k++) L.role(k, 'dim')
    L.role(from, 'found')
    t.step('end', `${i < s.length ? 'No digit any more' : 'The text is over'}, so the amount is ${got}. Its shape was enough: one digit or more, side by side.`, { amount: got })
  },
})

const form = story({
  id: 'pl-py-txt-story-form',
  title: 'The same date, in another order',
  blurb: 'Three pieces, three boxes on the form.',
  legend: { active: 'the piece in your hand', write: 'written now' },
  inputs: [{ name: 'd', label: 'Date', type: 'string', default: '2026-12-23', hint: 'year-month-day' }],
  random: () => ({ d: `${rint(2020, 2030)}-${String(rint(1, 12)).padStart(2, '0')}-${String(rint(1, 28)).padStart(2, '0')}` }),
  plain: [
    ['see', 'see three pieces, with lines between them'],
    ['name', 'give each piece a name'],
    ['put', 'write the piece with this name into its box'],
    ['done', 'nothing was changed, only moved'],
  ],
  play: (t, v) => {
    const p = typed(v.d, /^\d{4}-\d\d-\d\d$/, 'Type a date like 2026-12-23.').split('-')
    const A = t.grid('date', [p], { label: 'what you have', colLabels: ['', '', ''] })
    const F = t.grid('form', [['', '', '']], { label: 'the form', colLabels: ['day', 'month', 'year'] })
    t.step('see', 'Four digits, two digits, two digits. The lines between them show where to cut.')
    A.opts.colLabels = ['year', 'month', 'day']
    t.step('name', 'The first piece is the year, then the month, then the day.')
    ;['day', 'month', 'year'].forEach((n, i) => {
      A.clear()
      F.clear()
      F.set(0, i, p[2 - i])
      F.role(0, i, 'write')
      t.step('put', `The form wants the ${n} ${['first', 'next', 'last'][i]}: ${p[2 - i]}.`)
    })
    F.clear()
    t.step('done', `${p[2]}/${p[1]}/${p[0]}. With names for the pieces, any order is possible.`)
  },
})

const loan = story({
  id: 'pl-py-txt-story-loan',
  title: 'When is the book due?',
  blurb: 'Count the days of a loan that begins in February 2026, which has 28 days.',
  legend: { active: 'changes now', found: 'the answer' },
  inputs: [num('d', 'Borrowed on day', 20, 1, 28), num('n', 'Days', 14, 1, 30)],
  random: () => ({ d: String(rint(1, 28)), n: String([7, 14, 21][rint(0, 2)]) }),
  plain: [
    ['start', 'the day and the number of days'],
    ['left', 'how many days are left in February?'],
    ['fits', 'enough: just add'],
    ['cross', 'not enough: use them up'],
    ['rest', '    the rest goes into March'],
  ],
  play: (t, v) => {
    const d = whole(v.d, 1, 28, 'a day')
    const n = whole(v.n, 1, 30, 'a number of days')
    const M = t.map('desk', { label: 'on the slip' })
    M.set('borrowed', `${d} Feb`).set('days to go', n)
    t.step('start', `Borrowed on ${d} February, for ${n} days.`)
    const left = 28 - d
    M.set('left in Feb', left).mark('left in Feb', 'active')
    t.step('left', `February ends on the 28th. ${left} day${left === 1 ? ' is' : 's are'} left after the ${d}${d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th'}.`)
    M.clear()
    if (n <= left) {
      M.set('due', `${d + n} Feb`).mark('due', 'found')
      t.step('fits', `${n} days fit. ${d} plus ${n} is ${d + n}: due on ${d + n} February.`)
      return
    }
    M.set('days to go', n - left).mark('days to go', 'active')
    t.step('cross', `${n} days don’t fit. Use up the ${left}, and ${n - left} are still to go.`)
    M.clear()
    M.set('due', `${n - left} Mar`).mark('due', 'found')
    t.step('rest', `March begins at 1, so it is due on ${n - left} March. In a leap year it would be one day earlier. That is easy to forget.`)
  },
})

export const stories: Algorithm[] = [bill, amounts, form, loan]
