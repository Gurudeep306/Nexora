import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Exceptions and error values, before any code: the everyday problem of each
 * page, played out. One picture for every language, with the method in plain
 * words beside it.
 */

/** Catch: one smudged line is no reason to throw the list away. */
const smudge = story({
  id: 'pl-err-story-smudge',
  title: 'A list with a smudged line',
  blurb: 'Give up at the smudge, or deal with that one line and go on?',
  legend: { active: 'being read', removed: 'can’t be read', done: 'added' },
  inputs: [
    { name: 'prices', label: 'Prices on the list (3 to 6 numbers)', type: 'array', default: '40 25 60 15', maxLen: 6 },
    num('bad', 'The smudged line, 0 for none', 2, 0, 6),
  ],
  random: () => ({ prices: rarr(5, 5, 90).join(' '), bad: String(rint(1, 5)) }),
  plain: [
    ['start', 'add up a paper list'],
    ['give', 'first try: at a smudge, give up'],
    ['add', 'second try: a line you can read, add it'],
    ['skip', 'a line you can’t read: count it, go on'],
    ['done', 'say the sum, and how many are missing'],
  ],
  play: (t, v) => {
    const xs = wholes(v.prices, 0, 500, 3, 6)
    const bad = whole(v.bad, 0, 6, 'a line') - 1
    const ok = bad < 0 || bad >= xs.length
    const P = t.array('list', xs.map((x, i) => (i === bad ? '?' : x)), { label: 'the paper list', index: false })
    let sum = 0
    let missing = 0
    t.step('start', ok ? `${xs.length} lines, and all of them can be read.` : `${xs.length} lines, and one of them is smudged.`, { sum, missing })
    if (!ok) {
      for (let i = 0; i < bad; i++) P.role(i, 'done')
      P.role(bad, 'removed')
      t.step('give', `Line ${bad + 1} can’t be read. Give up here, and ${xs.length - bad - 1 === 1 ? 'one good line is' : `${xs.length - bad - 1} good lines are`} never looked at. You go home with nothing.`, { sum, missing })
    }
    P.clear()
    xs.forEach((x, i) => {
      P.clear()
      for (let k = 0; k < i; k++) P.role(k, k === bad ? 'removed' : 'done')
      if (i === bad) {
        missing++
        P.role(i, 'removed')
        t.step('skip', `Line ${i + 1} can’t be read. Don’t guess: note one missing, and go on with the next.`, { sum, missing })
      } else {
        sum += x
        P.role(i, 'active')
        t.step('add', `Line ${i + 1} says ${x}. The sum is ${sum}.`, { sum, missing })
      }
    })
    P.clear()
    xs.forEach((_, k) => P.role(k, k === bad ? 'removed' : 'done'))
    t.step('done', missing ? `${sum}, and one line is missing. Whoever hears that knows what the ${sum} is worth.` : `${sum}, and nothing is missing.`, { sum, missing })
  },
})

/** The way of an error: up, to the one who can decide. */
const cafe = story({
  id: 'pl-err-story-cafe',
  title: 'No cake left',
  blurb: 'The order goes to the kitchen. Who decides what happens when there is no cake?',
  legend: { active: 'has the order', removed: 'can’t do it, and can’t decide', found: 'can decide', done: 'served' },
  inputs: [num('cakes', 'Cakes left in the kitchen', 0, 0, 3)],
  random: () => ({ cakes: String(rint(0, 1)) }),
  plain: [
    ['order', 'the guest orders, the waiter passes it on'],
    ['look', 'the cook looks for a cake'],
    ['none', 'none left: the cook sends the news back'],
    ['pass', 'the waiter can’t choose either: pass it on'],
    ['choose', 'the guest chooses something else'],
    ['serve', 'there is one: it goes to the table'],
  ],
  play: (t, v) => {
    const cakes = whole(v.cakes, 0, 3, 'a number of cakes')
    const G = t.grid('cafe', [['cake', '', ''], ['', '', '']], { label: 'the café', rowLabels: ['order', 'answer'], colLabels: ['guest', 'waiter', 'cook'] })
    G.role(0, 0, 'active')
    t.step('order', 'The guest at the table orders a cake.', { cakes })
    G.clear()
    G.set(0, 1, 'cake')
    G.role(0, 1, 'active')
    t.step('order', 'The waiter takes the order to the kitchen.', { cakes })
    G.clear()
    G.set(0, 2, 'cake')
    G.role(0, 2, 'active')
    t.step('look', `The cook opens the fridge: ${cakes === 0 ? 'no cake' : cakes === 1 ? 'one cake' : `${cakes} cakes`}.`, { cakes })
    G.clear()
    if (cakes) {
      G.set(1, 2, 'cake')
      G.set(1, 1, 'cake')
      G.set(1, 0, 'cake')
      G.role(1, 0, 'done')
      t.step('serve', 'The cake goes from the cook to the waiter to the table. Nobody had to decide anything.', { cakes: cakes - 1 })
      return
    }
    t.ask({ q: 'There is no cake. What should the cook do?', answer: 'Tell the waiter', wrong: ['Send an empty plate', 'Send a samosa'], why: 'An empty plate would land on the bill, and a samosa may not be what the guest wants.' })
    G.set(1, 2, 'none')
    G.role(1, 2, 'removed')
    t.step('none', 'The cook knows what is wrong, but not what the guest would like instead. So: “No cake.”', { cakes })
    G.clear()
    G.set(1, 1, 'none')
    G.role(1, 1, 'removed')
    t.step('pass', 'The waiter can’t choose for the guest either, and carries the news on.', { cakes })
    G.clear()
    G.set(1, 0, 'none')
    G.role(1, 0, 'found')
    t.step('choose', 'The guest can: a samosa, then, or only tea. The news stopped at the first one who could decide.', { cakes })
  },
})

/** Refuse: look into the box before you take anything out. */
const box = story({
  id: 'pl-err-story-box',
  title: 'More than there is in the cash box',
  blurb: 'Take first and look later, or look first?',
  legend: { active: 'the box', removed: 'half done', done: 'paid out' },
  inputs: [num('have', 'Rupees in the box', 100, 0, 500), num('want', 'The first person wants', 120, 1, 500), num('next', 'The next person wants', 50, 1, 500)],
  random: () => ({ have: String(rint(5, 15) * 10), want: String(rint(5, 25) * 10), next: String(rint(1, 6) * 10) }),
  plain: [
    ['take', 'first try: take out what there is, then look'],
    ['mess', 'it isn’t enough'],
    ['check', 'second try: look first'],
    ['no', 'not enough: say why, touch nothing'],
    ['pay', 'enough: now take it out'],
    ['done', 'look into the box'],
  ],
  play: (t, v) => {
    const have = whole(v.have, 0, 500, 'an amount')
    const want = whole(v.want, 1, 500, 'an amount')
    const next = whole(v.next, 1, 500, 'an amount')
    const B = t.array('box', [have], { label: 'in the box', index: false })
    const H = t.array('hand', [0], { label: 'in your hand', index: false })
    if (want > have) {
      B.set(0, 0)
      H.set(0, have)
      B.role(0, 'removed')
      H.role(0, 'removed')
      t.step('take', `Someone wants ${want}. You take out what there is and count: ${have}.`, { box: 0 })
      t.step('mess', `${want - have} are missing. The box is empty, the notes are in your hand, and the next person is waiting. Now you must undo it all.`, { box: 0 })
    } else {
      t.step('take', `Someone wants ${want}, and there are ${have}. This time taking first would go well. Next time it may not.`, { box: have })
    }
    B.set(0, have)
    H.set(0, 0)
    let now = have
    for (const w of [want, next]) {
      B.clear()
      H.clear()
      H.set(0, 0)
      B.role(0, 'active')
      t.step('check', `Someone wants ${w}. Your hands stay still. Are there ${w}? There are ${now}.`, { box: now })
      B.clear()
      if (w > now) t.step('no', `“I can’t give ${w}, there are only ${now}.” The box is as it was.`, { box: now })
      else {
        now -= w
        B.set(0, now)
        H.set(0, w)
        H.role(0, 'done')
        t.step('pay', `Enough. Take out ${w}, and ${now} stay.`, { box: now })
      }
    }
    B.clear()
    H.clear()
    H.set(0, 0)
    B.role(0, 'active')
    t.step('done', `${now} in the box, and at no moment was anything half done.`, { box: now })
  },
})

/** Quiet: a made-up 0 is worse than a gap. */
const sheets = story({
  id: 'pl-err-story-sheets',
  title: 'The average with a blank sheet',
  blurb: 'Write 0 for the blank one, or leave it out and say so?',
  legend: { removed: 'made up', active: 'counted', dim: 'left out' },
  inputs: [num('first', 'First mark', 80, 0, 100), num('blank', 'Blank sheets between them', 1, 0, 3), num('last', 'Last mark', 90, 0, 100)],
  random: () => ({ first: String(rint(60, 95)), blank: String(rint(1, 3)), last: String(rint(60, 95)) }),
  plain: [
    ['start', 'work out the average mark'],
    ['zero', 'first try: write 0 on a blank sheet'],
    ['low', 'divide by all the sheets'],
    ['leave', 'second try: put the blank ones aside'],
    ['done', 'divide by the real marks, and say what is missing'],
  ],
  play: (t, v) => {
    const a = whole(v.first, 0, 100, 'a mark')
    const n = whole(v.blank, 0, 3, 'a number of sheets')
    const b = whole(v.last, 0, 100, 'a mark')
    const cells = [a, ...Array.from({ length: n }, () => '–'), b]
    const S = t.array('sheets', cells, { label: 'exam sheets', index: false })
    const show = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1))
    t.step('start', n ? `Two sheets have a mark, and ${n === 1 ? 'one is' : `${n} are`} blank.` : 'Two sheets, two marks, nothing blank.', { average: '–' })
    if (n) {
      for (let i = 1; i <= n; i++) {
        S.set(i, 0)
        S.role(i, 'removed')
      }
      t.step('zero', `Write 0 on ${n === 1 ? 'the blank sheet' : 'each blank sheet'}. Now it looks like someone who knew nothing.`, { average: '–' })
      const low = (a + b) / (n + 2)
      t.step('low', `${a + b} divided by ${n + 2} is about ${show(low)}. ${low < Math.min(a, b) ? 'Lower than every real mark, and nobody can see why.' : 'Nobody can see that a mark was made up.'}`, { average: show(low) })
      S.clear()
      for (let i = 1; i <= n; i++) {
        S.set(i, '–')
        S.role(i, 'dim')
      }
      S.role(0, 'active')
      S.role(n + 1, 'active')
      t.step('leave', `Go back. A blank sheet is not a 0. It is no mark at all, so put it aside, and remember that there ${n === 1 ? 'was one' : `were ${n}`}.`, { average: '–' })
    }
    S.role(0, 'active')
    S.role(n + 1, 'active')
    t.step('done', `${a + b} divided by 2 is ${show((a + b) / 2)}${n ? `, and ${n} left out. Both parts belong to the answer.` : '. Nothing was left out.'}`, { average: show((a + b) / 2) })
  },
})

export const stories: Algorithm[] = [smudge, cafe, box, sheets]
