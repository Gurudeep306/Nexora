import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Reading errors and debugging, before any code: the everyday problem of each
 * page, played out. One picture for every language, with the method in plain
 * words beside it.
 */

/** The message: where it stopped is not where it went wrong. */
const names = story({
  id: 'pl-dbg-story-names',
  title: 'Three names to look up',
  blurb: 'One of them is not on the list. Where does the work stop, and where is the mistake?',
  legend: { active: 'being looked up', done: 'answered', removed: 'stopped here', write: 'repaired' },
  inputs: [num('gone', 'Which of the three is missing from the list', 2, 1, 3)],
  random: () => ({ gone: String(rint(1, 3)) }),
  plain: [
    ['start', 'three students want their mark'],
    ['find', 'on the list: tell the mark'],
    ['stop', 'not on the list: the work stops here'],
    ['read', 'say what happened, and where'],
    ['back', 'go back to where the list was written'],
    ['done', 'repair it there, and start again'],
  ],
  play: (t, v) => {
    const gone = whole(v.gone, 1, 3, 'a number') - 1
    const who = ['Asha', 'Ravi', 'Zoya']
    const marks = [82, 67, 91]
    const L = t.grid('list', [who.filter((_, i) => i !== gone), marks.filter((_, i) => i !== gone)], { label: 'the list from Monday', rowLabels: ['name', 'mark'], colLabels: ['', ''] })
    const Q = t.grid('asked', [[...who], ['', '', '']], { label: 'today', rowLabels: ['asks', 'answer'], colLabels: ['', '', ''] })
    t.step('start', `${who.join(', ')} stand at the desk. The teacher looks them up one by one.`)
    for (let i = 0; i < gone; i++) {
      Q.clear()
      L.clear()
      L.role(0, i, 'active')
      Q.set(1, i, marks[i])
      Q.role(1, i, 'done')
      t.step('find', `${who[i]} is on the list: ${marks[i]}.`)
    }
    Q.clear()
    L.clear()
    Q.role(0, gone, 'removed')
    t.step('stop', `${who[gone]} is not there. No mark can be told, and the work stops.`)
    const after = 2 - gone
    t.step('read', `What happened: a name was not found. Where: at student ${gone + 1}. ${after ? `${after === 1 ? 'One student behind has' : 'Two students behind have'} no answer, though nothing is wrong with ${after === 1 ? 'that name' : 'those names'}.` : 'The ones before were answered.'}`)
    t.ask({ q: `The teacher stopped at ${who[gone]}. Where is the mistake?`, answer: 'In Monday’s list', wrong: [`With ${who[gone]}`, 'With the teacher today'], why: 'The teacher only found it. The name was left out when the list was written.' })
    t.step('back', `Why is ${who[gone]} not there? The name was left out on Monday. It stopped here, but it went wrong there.`)
    Q.clear()
    const R = t.grid('repaired', [[who[gone]], [marks[gone]]], { label: 'added to the list', rowLabels: ['name', 'mark'], colLabels: [''] })
    R.role(0, 0, 'write')
    R.role(1, 0, 'write')
    who.forEach((_, i) => {
      Q.set(1, i, marks[i])
      Q.role(1, i, 'done')
    })
    t.step('done', 'Add the name to the list. Now all three get their mark. Skipping the student would only have hidden it.')
  },
})

/** Repeat: halve the input until the mistake stands alone. */
const phones = story({
  id: 'pl-dbg-story-phones',
  title: 'The cheapest phone costs 0 rupees',
  blurb: 'Throw half of the prices away, again and again, as long as the answer stays wrong.',
  legend: { active: 'kept', removed: 'thrown away', found: 'the smallest case' },
  inputs: [{ name: 'prices', label: 'Prices (2 to 8 numbers from 1)', type: 'array', default: '900 750 820 610 990 700 880 640', maxLen: 8 }],
  random: () => ({ prices: rarr(rint(5, 8), 30, 99).map((x) => x * 10).join(' ') }),
  plain: [
    ['start', 'the machine is asked for the cheapest'],
    ['cut', 'throw half of the prices away'],
    ['ask', 'still wrong? then that half didn’t matter'],
    ['one', 'one price is left, and it is still wrong'],
    ['done', 'now look for the cause'],
  ],
  play: (t, v) => {
    let prices = wholes(v.prices, 1, 999, 2, 8)
    const all = prices.length
    const P = t.array('prices', [...prices], { label: 'prices', index: false })
    const A = t.array('answer', [0], { label: 'the machine says', index: false })
    t.step('start', `${all} prices. The machine says 0, and the cheapest is ${Math.min(...prices)}. Which of them confuses it?`, { left: all, wanted: Math.min(...prices) })
    while (prices.length > 1) {
      const keep = Math.ceil(prices.length / 2)
      P.clear()
      for (let i = keep; i < prices.length; i++) P.role(i, 'removed')
      t.step('cut', `Keep ${keep}, and throw ${prices.length - keep} away.`, { left: prices.length, wanted: Math.min(...prices) })
      while (P.length > keep) P.remove(P.length - 1)
      prices = prices.slice(0, keep)
      P.clear()
      for (let i = 0; i < keep; i++) P.role(i, 'active')
      if (keep > 1) t.step('ask', `Ask again: 0. It should be ${Math.min(...prices)}. Still wrong, so the others had nothing to do with it.`, { left: keep, wanted: Math.min(...prices) })
    }
    P.clear()
    P.role(0, 'found')
    A.role(0, 'removed')
    t.step('one', `One price, ${prices[0]}, and the machine still says 0.`, { left: 1, wanted: prices[0] })
    t.ask({ q: `The only price is ${prices[0]}. Where can the 0 come from?`, answer: 'It was there from the start', wrong: ['From the price', 'From a phone that is free'], why: 'Nothing on the list is 0. So the machine began with it.' })
    t.step('done', 'No price is 0. So the 0 was there before the first price: the machine starts with 0 as its cheapest, and nothing is below 0.', { left: 1, wanted: prices[0] })
  },
})

/** Look: what it should be, beside what it is. */
const exams = story({
  id: 'pl-dbg-story-exams',
  title: 'The longest row without a fail',
  blurb: 'Your own count stands beside the machine’s. The first difference shows the mistake.',
  legend: { active: 'this exam', done: 'the same', removed: 'the first difference' },
  inputs: [{ name: 'exams', label: 'Exams, 1 for passed and 0 for failed (3 to 6)', type: 'array', default: '1 1 0 1 1 1', maxLen: 6 }],
  random: () => ({ exams: Array.from({ length: 6 }, (_, i) => (i === 2 ? 0 : rint(0, 3) ? 1 : 0)).join(' ') }),
  plain: [
    ['start', 'count the passes in a row, by hand and by machine'],
    ['same', 'both counts agree: go on'],
    ['differ', 'they differ: stop, look here'],
    ['done', 'say what the machine did wrong at that exam'],
    ['fine', 'no difference: this list can’t show the mistake'],
  ],
  play: (t, v) => {
    const xs = wholes(v.exams, 0, 1, 3, 6)
    const G = t.grid('exams', [xs.map((x) => (x ? '✓' : '✗')), xs.map(() => ''), xs.map(() => '')], { label: 'passes in a row', rowLabels: ['exam', 'by hand', 'machine'], colLabels: xs.map((_, i) => String(i + 1)) })
    t.step('start', 'First say what the count should be after each exam. Then look at the machine’s.')
    let hand = 0
    let machine = 0
    for (let i = 0; i < xs.length; i++) {
      hand = xs[i] ? hand + 1 : 0
      if (xs[i]) machine++
      G.clear()
      G.set(1, i, hand)
      G.set(2, i, machine)
      G.role(0, i, 'active')
      if (hand !== machine) {
        G.role(2, i, 'removed')
        t.step('differ', `Exam ${i + 1} failed. By hand the count goes back to 0, but the machine still says ${machine}. Stop here.`, { hand, machine })
        t.step('done', 'The machine doesn’t start again after a fail. One look at the first difference told us, and no later exam was needed.', { hand, machine })
        return
      }
      G.role(2, i, 'done')
      t.step('same', `Exam ${i + 1} ${xs[i] ? 'passed' : 'failed'}. Both say ${hand}.`, { hand, machine })
    }
    G.clear()
    t.step('fine', 'The two never differ here. Put a fail after a pass, and look again.', { hand, machine })
  },
})

/** Halve: look in the middle of the steps. */
const bill = story({
  id: 'pl-dbg-story-bill',
  title: 'Which step spoils the bill?',
  blurb: 'Four steps, one of them forgotten. Look in the middle first.',
  legend: { active: 'looked at', done: 'surely right', removed: 'the wrong step' },
  inputs: [
    { name: 'price', label: 'Price in rupees (100, 200, … 900)', type: 'number', default: '200', min: 100, max: 900 },
    num('bad', 'The step that is forgotten', 3, 1, 4),
  ],
  random: () => ({ price: String(rint(1, 9) * 100), bad: String(rint(1, 4)) }),
  plain: [
    ['start', 'work out by hand what each step should give'],
    ['middle', 'look after step 2, in the middle'],
    ['half', 'look once more, inside the half that is left'],
    ['done', 'one step is left: that is the one'],
  ],
  play: (t, v) => {
    const price = whole(v.price, 100, 900, 'a price')
    if (price % 100) throw new Error('Use a price of whole hundreds, such as 200.')
    const bad = whole(v.bad, 1, 4, 'a step')
    const steps: ((x: number) => number)[] = [(x) => (x * 9) / 10, (x) => x + 40, (x) => (x * 11) / 10, (x) => x - 20]
    const should: number[] = []
    const is: number[] = []
    let a = price
    let b = price
    steps.forEach((f, i) => {
      a = f(a)
      if (i + 1 !== bad) b = f(b)
      should.push(a)
      is.push(b)
    })
    const G = t.grid('bill', [[...should], ['', '', '', is[3]]], { label: `a bill of ${price} rupees`, rowLabels: ['should be', 'is'], colLabels: ['−10%', '+40', '+10%', '−20'] })
    t.step('start', `10% off, 40 for delivery, 10% tax, a voucher of 20. It should end at ${should[3]}, and it says ${is[3]}.`)
    t.ask({ q: 'Four steps, and you may look at one place. Where?', answer: 'After step 2', wrong: ['After step 1', 'After step 4'], why: 'In the middle, either answer rules out two steps. At the end you know already that it is wrong.' })
    G.set(1, 1, is[1])
    G.role(1, 1, 'active')
    const early = bad <= 2
    t.step('middle', is[1] === should[1] ? `After step 2 it says ${is[1]}. Right! So steps 1 and 2 are good, and the mistake comes later.` : `After step 2 it says ${is[1]}, not ${should[1]}. So it has happened already, in step 1 or 2.`, { looks: 1 })
    G.clear()
    const c = early ? 0 : 2
    G.set(1, c, is[c])
    G.role(1, c, 'active')
    t.step('half', is[c] === should[c] ? `After step ${c + 1} it says ${is[c]}. Right, so it can only be the step behind it.` : `After step ${c + 1} it says ${is[c]}, not ${should[c]}. The step before was fine, so it is this one.`, { looks: 2 })
    G.clear()
    G.role(1, bad - 1, 'removed')
    t.step('done', `Step ${bad} was forgotten. Two looks for four steps. With eight steps it would take three.`, { looks: 2 })
  },
})

/** Tests: a repair for one age breaks another. */
const tickets = story({
  id: 'pl-dbg-story-tickets',
  title: 'One repair, and one new mistake',
  blurb: 'The same six ages are asked after every change.',
  legend: { done: 'right', removed: 'wrong', write: 'the change' },
  inputs: [num('own', 'An age of your own', 40, 18, 64)],
  random: () => ({ own: String(rint(19, 63)) }),
  plain: [
    ['write', 'write down the right price for each age'],
    ['run', 'ask the clerk for every age'],
    ['change', 'change one thing in the clerk’s rule'],
    ['done', 'every age is right: finished'],
  ],
  play: (t, v) => {
    const own = whole(v.own, 18, 64, 'an age')
    const ages = [4, 5, 17, 18, 65, own]
    const right = (a: number) => (a < 5 ? 0 : a <= 17 ? 50 : a <= 64 ? 100 : 70)
    const G = t.grid('ages', [ages.map(right), ages.map(() => '')], { label: 'the price for each age', rowLabels: ['right', 'clerk'], colLabels: ages.map(String) })
    const R = t.array('rule', ['50 up to 16'], { label: 'the clerk’s rule for children', index: false })
    t.step('write', 'Work out the right prices yourself, on both sides of each border: 4 and 5, 17 and 18.')
    const ask = (last: number, note: string) => {
      R.clear()
      G.clear()
      ages.forEach((a, i) => {
        const p = a < 5 ? 0 : a <= last ? 50 : a <= 64 ? 100 : 70
        G.set(1, i, p)
        G.role(1, i, p === right(a) ? 'done' : 'removed')
      })
      t.step('run', note)
    }
    const change = (rule: string, note: string) => {
      G.clear()
      ages.forEach((_, i) => G.set(1, i, ''))
      R.set(0, rule)
      R.role(0, 'write')
      t.step('change', note)
    }
    ask(16, 'The clerk asks 100 from someone of 17. The others are right.')
    change('50 up to 18', 'Change the rule: 50 rupees up to 18. That should do it.')
    t.ask({ q: '17 is right now. Do you have to ask for the other ages again?', answer: 'Yes, all of them', wrong: ['No, only 17 was wrong'], why: 'The change touched the rule, and other ages use that rule too.' })
    ask(18, '17 is right now. But 18 is wrong, and it was right before! Asking only for 17, you would never know.')
    change('50 up to 17', 'Change it once more: up to 17.')
    ask(17, 'Ask for all six again.')
    G.clear()
    t.step('done', 'All six are right. Every change was followed by every question, the old ones too.')
  },
})

export const stories: Algorithm[] = [names, phones, exams, bill, tickets]
