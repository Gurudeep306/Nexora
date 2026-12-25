import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf, typed } from '../own'

/*
 * JSON, dates and patterns, before any code: a cake by post, the rent after
 * 31 January, the shape of a PIN, and the two halves of a ticket.
 */

const THIRD = {
  candle: { here: 'lit', there: 'out', say: 'The candle is there, but it does not burn. It arrived as something else.' },
  music: { here: 'on', there: '', say: 'No music. It did not fit into the box, and no note says that it was missing.' },
  plate: { here: 'yes', there: 'yes', say: 'The plate is there as well. A plain thing travels well.' },
}
const THINGS = Object.keys(THIRD) as (keyof typeof THIRD)[]

/** Only what fits into the box arrives. */
const cake = story({
  id: 'pl-js-data-story-cake',
  title: 'A cake by post',
  blurb: 'What is on your table, what is in the box, and what arrives?',
  legend: { active: 'just now', compare: 'not what it was' },
  inputs: [{ name: 'x', label: 'Beside the cake', type: 'string', default: 'candle', hint: 'candle, music or plate' }],
  random: () => ({ x: THINGS[rint(0, 2)] }),
  plain: [
    ['start', 'on your table'],
    ['pack', 'pack what fits into the box'],
    ['open', 'far away, someone unpacks it'],
    ['look', 'compare it with your table'],
  ],
  play: (t, v) => {
    const x = oneOf(v.x, THINGS)
    const k = THIRD[x]
    const G = t.grid('g', [['yes', '', ''], [k.here, '', '']], { rowLabels: ['cake', x], colLabels: ['table', 'box', 'there'], dense: true })
    t.step('start', { candle: 'A cake with a burning candle.', music: 'A cake, and music is playing.', plate: 'A cake, and a plate for it.' }[x])
    G.set(0, 1, 'yes')
    G.set(1, 1, k.there)
    G.role(0, 1, 'active').role(1, 1, k.there === k.here ? 'active' : 'compare')
    t.step('pack', { candle: 'The cake goes in. So does the candle, but nobody can post a flame.', music: 'The cake goes in. Music is nothing you can put into a box.', plate: 'Both go in just as they are.' }[x])
    G.clear()
    G.set(0, 2, 'yes')
    G.set(1, 2, k.there)
    G.role(0, 2, 'active')
    t.step('open', 'The box is opened. The cake is as it was.')
    G.clear()
    G.role(1, 0, 'compare').role(1, 2, 'compare')
    t.step('look', k.say)
  },
})

const LINE = ['26', '27', '28', '1', '2', '3']
/** One month after a day that February may not have. */
const rent = story({
  id: 'pl-js-data-story-rent',
  title: 'The rent, one month later',
  blurb: 'Paid in January, due on the same day in February. If there is such a day.',
  legend: { active: 'counting', compare: 'past the end of February', pick: 'due' },
  inputs: [num('d', 'Paid on this day of January', 31, 26, 31)],
  random: () => ({ d: String(rint(26, 31)) }),
  plain: [
    ['paid', 'paid on a day in January'],
    ['count', 'look for this day in February'],
    ['over', '    no such day: count on in March'],
    ['due', 'this is where the count ends'],
  ],
  play: (t, v) => {
    const d = whole(v.d, 26, 31, 'a day')
    const C = t.array('c', LINE, { label: 'end of February, then March', index: false, dense: true })
    t.step('paid', `Paid on ${d} January. The next rent is due on day ${d} of February.`)
    for (let day = 26; day <= d; day++) {
      const i = day - 26
      C.clear()
      C.role(i, day > 28 ? 'compare' : 'active')
      t.step(day > 28 ? 'over' : 'count', day > 28 ? `Day ${day}? February is over. Counting on, it falls on ${day - 28} March.` : `Day ${day} of February is there.`)
    }
    C.clear()
    C.role(d - 26, 'pick')
    t.step('due', d > 28 ? `The count says ${d - 28} March. Many people would say 28 February. Both are rules, and you must know which one is used.` : `Due on ${d} February, as everybody expects.`)
  },
})

/** The clerk looks at the shape, sign by sign. */
const pin = story({
  id: 'pl-js-data-story-pin',
  title: 'Does it look like a PIN?',
  blurb: 'Four boxes. In each one belongs exactly one digit.',
  legend: { active: 'checked now', done: 'fits', compare: 'does not fit' },
  inputs: [{ name: 'pin', label: 'Typed', type: 'string', default: '12a4', hint: '1 to 6 letters or digits' }],
  random: () => ({ pin: ['12a4', '123', '12345', '4711', '0000', 'x123'][rint(0, 5)] }),
  plain: [
    ['start', 'expected: a digit in each box'],
    ['fits', 'next box: a digit, so go on'],
    ['no', 'next box: no digit, so give it back'],
    ['more', 'signs left over: give it back'],
    ['ok', 'all four fit, nothing left: fine'],
  ],
  play: (t, v) => {
    const s = typed(v.pin, /^[A-Za-z0-9]{1,6}$/, 'Type 1 to 6 letters or digits.')
    const B = t.array('b', ['', '', '', ''], { label: 'four boxes', index: false })
    const R = t.array('r', [...s], { label: 'typed, still to look at', index: false, dense: true })
    t.step('start', `Somebody typed ${s}. The clerk does not care which number it is.`)
    for (let i = 0; i < 4; i++) {
      B.clear()
      for (let k = 0; k < i; k++) B.role(k, 'done')
      const c = s[i]
      if (c === undefined) {
        B.role(i, 'compare')
        t.step('no', `Box ${i + 1} stays empty. ${s.length === 1 ? 'One sign is' : `${s.length} signs are`} too few.`)
        return
      }
      R.remove(0)
      B.set(i, c)
      if (!/\d/.test(c)) {
        B.role(i, 'compare')
        t.step('no', `“${c}” in box ${i + 1} is no digit. No need to look any further.`)
        return
      }
      B.role(i, 'active')
      t.step('fits', `${c} is a digit. Box ${i + 1} is right.`)
    }
    B.clear()
    for (let k = 0; k < 4; k++) B.role(k, 'done')
    if (R.length) {
      R.values().forEach((_, i) => R.role(i, 'compare'))
      t.step('more', `Four good digits, but ${R.values().join('')} is left over. A PIN has nothing behind it.`)
    } else t.step('ok', 'Four digits, and nothing before or after them. The shape is right.')
  },
})

/** Two halves of a ticket, divided by what stands there and not by counting. */
const ticket = story({
  id: 'pl-js-data-story-ticket',
  title: 'Day and month on a ticket',
  blurb: 'Read from the left. The dash says where the day ends.',
  legend: { compare: 'read now', active: 'kept', dim: 'read already' },
  inputs: [{ name: 's', label: 'Ticket', type: 'string', default: '14-03', hint: 'day-month, such as 14-03 or 5-12' }],
  random: () => ({ s: `${rint(1, 28)}-${String(rint(1, 12)).padStart(rint(1, 2), '0')}` }),
  plain: [
    ['start', 'a ticket, and two empty boxes'],
    ['day', 'digits before the dash: the day'],
    ['dash', 'the dash: now comes the month'],
    ['month', 'digits after the dash: the month'],
    ['turn', 'write the month first'],
  ],
  play: (t, v) => {
    const s = typed(v.s, /^\d{1,2}-\d{1,2}$/, 'Type a day, a dash and a month: 14-03.')
    const [day, month] = s.split('-')
    const T = t.array('t', [...s], { label: 'the ticket', index: false, dense: true })
    const G = t.grid('g', [['', '']], { colLabels: ['day', 'month'], dense: true })
    const dash = day.length
    const paint = (from: number, to: number) => {
      T.clear()
      G.clear()
      for (let i = 0; i < from; i++) T.role(i, 'dim')
      for (let i = from; i < to; i++) T.role(i, 'compare')
    }
    t.step('start', `The ticket says ${s}. Which part is which?`)
    paint(0, dash)
    G.set(0, 0, day)
    G.role(0, 0, 'active')
    t.step('day', `${day.length === 1 ? 'One digit' : 'Two digits'}, then no digit any more. The day is ${day}.`)
    paint(dash, dash + 1)
    t.step('dash', 'The dash belongs to neither. It only divides them.')
    paint(dash + 1, s.length)
    G.set(0, 1, month)
    G.role(0, 1, 'active')
    t.step('month', `After the dash: ${month}. That is the month.`)
    T.clear()
    G.clear()
    t.step('turn', `Now it can be written in any order: ${month}.${day}. Nobody had to count positions.`)
  },
})

export const stories: Algorithm[] = [cake, rent, pin, ticket]
