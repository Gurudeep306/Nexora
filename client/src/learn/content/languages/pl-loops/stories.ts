import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Loops, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const rupees = (n: number) => `${n} rupee${n === 1 ? '' : 's'}`

/** while: nobody knows the number of days beforehand. */
const rupee = story({
  id: 'pl-loop-story-rupee',
  title: 'One rupee, doubled every day',
  blurb: 'Nobody can say beforehand how many days it takes. So look every day.',
  legend: { active: 'the money today', found: 'enough' },
  inputs: [num('goal', 'Goal in rupees', 100, 1, 500)],
  random: () => ({ goal: String([10, 40, 100, 250, 500][rint(0, 4)]) }),
  plain: [
    ['start', 'begin with 1 rupee, on day 0'],
    ['look', 'is it still less than the goal?'],
    ['grow', '    yes: one more day, and it doubles'],
    ['done', 'no: stop, and say which day it is'],
  ],
  play: (t, v) => {
    const goal = whole(v.goal, 1, 500, 'a goal')
    const M = t.array('money', [1], { label: 'money on each day', bars: true })
    let money = 1
    let day = 0
    M.role(0, 'active')
    t.step('start', `Day 0: 1 rupee. The goal is ${goal}.`, { day, money })
    while (money < goal) {
      t.step('look', `${rupees(money)}. Less than ${goal}? Yes, so wait one more day.`, { day, money })
      money *= 2
      day++
      M.push(money)
      M.clear()
      M.role(day, 'active')
      t.step('grow', `Day ${day}: it doubles to ${money}.`, { day, money })
    }
    M.clear()
    M.role(day, 'found')
    t.step('done', day ? `${money} is not less than ${goal}. Stop: it took ${day} day${day === 1 ? '' : 's'}. Only looking could tell.` : `1 is not less than ${goal}. Stop at once: no day was needed.`, { day, money })
  },
})

/** for: the first line, the last line and the step are known. */
const card = story({
  id: 'pl-loop-story-card',
  title: 'Writing the price card',
  blurb: 'The first line, the last line and what changes between them are known before the pen moves.',
  legend: { write: 'the line being written', done: 'written' },
  inputs: [num('price', 'Price of a plate', 40, 5, 90), num('last', 'Last line', 5, 1, 6)],
  random: () => ({ price: String(rint(1, 9) * 10), last: String(rint(2, 6)) }),
  plain: [
    ['start', 'begin at 1 plate'],
    ['write', 'write the price of that many plates'],
    ['next', 'one plate more, up to the last line'],
    ['done', 'past the last line: the card is ready'],
  ],
  play: (t, v) => {
    const price = whole(v.price, 5, 90, 'a price')
    const last = whole(v.last, 1, 6, 'a last line')
    const cols = Array.from({ length: last }, (_, i) => i + 1)
    const G = t.grid('card', [cols, cols.map(() => '')], { label: 'price card', rowLabels: ['plates', 'price'], colLabels: cols.map(() => '') })
    t.step('start', `The card goes from 1 to ${last}, one plate at a time. All of that is known now.`, { plates: 1 })
    for (let i = 1; i <= last; i++) {
      G.clear()
      for (let k = 1; k < i; k++) G.role(1, k - 1, 'done')
      G.set(1, i - 1, i * price)
      G.role(1, i - 1, 'write')
      t.step('write', `${i} plate${i === 1 ? '' : 's'}: ${i} times ${price} is ${i * price}.`, { plates: i })
      if (i < last) t.step('next', `One plate more: ${i + 1}. That is not past ${last}, so write again.`, { plates: i + 1 })
    }
    G.clear()
    for (let k = 0; k < last; k++) G.role(1, k, 'done')
    t.step('done', `${last + 1} would be past the last line. ${last === 1 ? 'One line is' : `${last} lines are`} written, the number we knew from the start.`)
  },
})

/** for-each: a pile of sheets, taken one by one. */
const pile = story({
  id: 'pl-loop-story-pile',
  title: 'Going through a pile of sheets',
  blurb: 'Take the top sheet, look, put it away. Nobody counts places.',
  legend: { active: 'the sheet in the hand' },
  inputs: [{ name: 'marks', label: 'Marks, top sheet first (2 to 6 numbers)', type: 'array', default: '55 28 71 40', maxLen: 6 }],
  random: () => ({ marks: rarr(rint(3, 6), 10, 99).join(' ') }),
  plain: [
    ['start', 'nobody has passed yet'],
    ['take', 'take the next sheet'],
    ['pass', '    40 or more: one more has passed'],
    ['fail', '    less than 40: the count stays'],
    ['done', 'no sheet left: say the count'],
  ],
  play: (t, v) => {
    const marks = wholes(v.marks, 0, 100, 2, 6)
    const P = t.stack('pile', 'the pile')
    for (const m of [...marks].reverse()) P.push(m)
    const H = t.array('hand', [], { label: 'in the hand', capacity: 1, index: false })
    const N = t.array('passed', [0], { label: 'passed', index: false })
    let passed = 0
    t.step('start', `${marks.length} sheets in the pile. Nobody has passed yet.`, { passed })
    for (const m of marks) {
      P.pop()
      if (H.length) H.set(0, m)
      else H.push(m)
      H.role(0, 'active')
      N.clear()
      t.step('take', `Take the top sheet: ${m} marks.`, { passed })
      if (m >= 40) {
        N.set(0, ++passed)
        t.step('pass', `${m} is 40 or more. That makes ${passed}.`, { passed })
      } else t.step('fail', `${m} is less than 40. The count stays ${passed}.`, { passed })
    }
    H.clear()
    t.step('done', `The pile is empty, so every sheet was seen once. ${passed} of ${marks.length} passed.`, { passed })
  },
})

const DRAWERS = ['empty', 'socks', 'empty', 'key', 'pens', 'empty']
/** break and continue: drawers, and a key in one of them. */
const drawers = story({
  id: 'pl-loop-story-drawers',
  title: 'Which drawer holds the key?',
  blurb: 'An empty drawer ends one look. The key ends the whole search.',
  legend: { active: 'open now', done: 'looked at', found: 'the key', dim: 'never opened' },
  inputs: [num('at', 'The key is in drawer', 3, 0, 5)],
  random: () => ({ at: String(rint(0, 5)) }),
  plain: [
    ['start', 'every drawer is shut'],
    ['open', 'open the next drawer'],
    ['empty', '    empty: on to the next at once'],
    ['search', '    full: search it'],
    ['found', '    the key: stop looking'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 0, 5, 'a drawer')
    const inside = DRAWERS.map((x) => (x === 'key' ? 'cups' : x))
    inside[at] = 'key'
    const D = t.array('drawers', inside.map(() => '?'), { label: 'drawers' })
    t.step('start', 'Six drawers, all shut. The key is in one of them.')
    for (let i = 0; i <= at; i++) {
      D.clear()
      for (let k = 0; k < i; k++) D.role(k, 'done')
      D.role(i, 'active')
      D.set(i, inside[i])
      t.step('open', `Open drawer ${i}: ${inside[i] === 'empty' ? 'it is empty' : `there ${inside[i] === 'key' ? 'is something small' : `are ${inside[i]}`} in it`}.`, { drawer: i })
      if (inside[i] === 'empty') t.step('empty', 'Nothing to search here. Skip the searching and take the next drawer.', { drawer: i })
      else if (inside[i] !== 'key') t.step('search', `Search among the ${inside[i]}. No key.`, { drawer: i })
    }
    D.clear()
    for (let k = 0; k < at; k++) D.role(k, 'done')
    D.role(at, 'found')
    for (let k = at + 1; k < 6; k++) D.role(k, 'dim')
    const shut = 5 - at
    t.step('found', shut ? `The key. Stop: ${shut === 1 ? 'one drawer stays' : `${shut} drawers stay`} shut, and nothing in there could change the answer.` : 'The key, in the very last drawer. Every one had to be opened.', { drawer: at })
  },
})

/** Invariants: one person to remember while walking along the queue. */
const queue = story({
  id: 'pl-loop-story-queue',
  title: 'The tallest in the queue',
  blurb: 'Remember one person only: the tallest you have passed so far.',
  legend: { best: 'the tallest so far', compare: 'standing in front of you', done: 'passed' },
  inputs: [{ name: 'cm', label: 'Heights in cm (2 to 7 numbers)', type: 'array', default: '152 168 160 175 171', maxLen: 7 }],
  random: () => ({ cm: rarr(rint(4, 6), 145, 190).join(' ') }),
  plain: [
    ['start', 'remember the first person'],
    ['look', 'step to the next person'],
    ['taller', '    taller: remember them instead'],
    ['same', '    not taller: remember the same one'],
    ['done', 'end of the queue: you remember the tallest of all'],
  ],
  play: (t, v) => {
    const cm = wholes(v.cm, 50, 250, 2, 7)
    const Q = t.array('queue', cm, { label: 'the queue, in cm', bars: true })
    let best = 0
    const paint = (seen: number, now?: number) => {
      Q.clear()
      for (let k = 0; k < seen; k++) Q.role(k, 'done')
      Q.role(best, 'best')
      if (now !== undefined) Q.role(now, 'compare')
    }
    paint(1)
    t.step('start', `You have passed one person, ${cm[0]} cm. The tallest so far, of course.`, { tallest: cm[0] })
    for (let i = 1; i < cm.length; i++) {
      paint(i, i)
      t.step('look', `Next: ${cm[i]} cm. Taller than ${cm[best]}?`, { tallest: cm[best] })
      const taller = cm[i] > cm[best]
      if (taller) best = i
      paint(i + 1)
      if (taller) t.step('taller', `Yes. Forget the other one: ${cm[i]} is the tallest so far.`, { tallest: cm[best] })
      else t.step('same', `No. ${cm[best]} is still the tallest so far.`, { tallest: cm[best] })
    }
    paint(cm.length)
    t.step('done', `Nobody is left, so “so far” now means everyone: ${cm[best]} cm.`, { tallest: cm[best] })
  },
})

export const stories: Algorithm[] = [rupee, card, pile, drawers, queue]
