import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Structs, before any code: the counter of a bank, and doors that are closed in reverse. */

/** One door with a check: the rule can't be broken. */
const counter = story({
  id: 'pl-rust-sct-story-counter',
  title: 'The counter in front of the safe',
  blurb: 'There is money in the safe. Customers hand in slips. Only the counter opens the safe, and it checks first.',
  legend: { active: 'the slip at the counter', done: 'paid out', dim: 'refused' },
  inputs: [
    num('m', 'Money in the safe', 80, 0, 99),
    { name: 'a', label: 'Slips: how much each wants (1 to 4 numbers)', type: 'array', default: '30 90 20', maxLen: 4 },
  ],
  random: () => ({ m: String(rint(4, 9) * 10), a: Array.from({ length: rint(2, 4) }, () => rint(1, 9) * 10).join(' ') }),
  plain: [
    ['start', 'the safe is shut'],
    ['ask', 'the counter reads the next slip'],
    ['pay', '    enough there: pay, write it down'],
    ['no', '    not enough: refuse, touch nothing'],
    ['done', 'evening: does it still add up?'],
  ],
  play: (t, v) => {
    const had = whole(v.m, 0, 99, 'an amount')
    const a = wholes(v.a, 1, 99, 1, 4)
    let m = had
    const S = t.array('safe', [m], { label: 'in the safe', index: false })
    const Q = t.array('slips', a, { label: 'slips', index: false })
    const paid: boolean[] = []
    const paint = () => {
      Q.clear()
      paid.forEach((ok, k) => Q.role(k, ok ? 'done' : 'dim'))
    }
    t.step('start', `${m} in the safe. The rule: it never goes below 0. No customer gets to the safe.`)
    a.forEach((n, i) => {
      paint()
      Q.role(i, 'active')
      t.step('ask', `This slip wants ${n}. In the safe there are ${m}.`)
      const ok = n <= m
      if (ok) m -= n
      S.set(0, m)
      paid.push(ok)
      paint()
      if (ok) t.step('pay', `Enough. Pay ${n}, and write down what is left: ${m}.`)
      else t.step('no', `Not enough. The slip is refused, and the ${m} stay as they are.`)
    })
    t.step('done', `${m} left, and never below 0. Everyone came through one door, so the check had to stand in one place only.`)
  },
})

const DOORS = ['gate', 'hall', 'room', 'safe']
/** In reverse: the last one opened is the first one closed. */
const doors = story({
  id: 'pl-rust-sct-story-doors',
  title: 'In through every door, and out again',
  blurb: 'You go in through one door after another. On the way out, you shut each one behind you.',
  legend: { active: 'the door in your hand', done: 'shut again' },
  inputs: [num('n', 'Doors', 3, 1, 4)],
  random: () => ({ n: String(rint(2, 4)) }),
  plain: [
    ['start', 'all are shut, and you are outside'],
    ['open', 'open the next door, go in'],
    ['shut', 'on the way out: shut the last one'],
    ['done', 'outside again, all are shut'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 4, 'a number of doors')
    const names = DOORS.slice(0, n)
    const G = t.grid('doors', [names, names.map(() => 'shut')], { label: 'from outside to inside', rowLabels: ['door', 'is'], colLabels: names.map((_, i) => String(i + 1)), dense: true })
    t.step('start', `${n} door${n === 1 ? '' : 's'}, one behind the other.`)
    for (let i = 0; i < n; i++) {
      G.clear()
      G.set(1, i, 'open')
      G.role(1, i, 'active')
      t.step('open', `Open the ${names[i]} and go through.`)
    }
    for (let i = n - 1; i >= 0; i--) {
      G.clear()
      for (let k = i + 1; k < n; k++) G.role(1, k, 'done')
      G.set(1, i, 'shut')
      G.role(1, i, 'active')
      t.step('shut', i === n - 1 ? `You stand behind the ${names[i]}, so it comes first: shut it.` : `Now the ${names[i]}.`)
    }
    G.clear()
    for (let k = 0; k < n; k++) G.role(1, k, 'done')
    t.step('done', n === 1 ? 'One door: opened once, shut once.' : 'Opened last, shut first. You could not shut the outer door while you were still further in.')
  },
})

export const stories: Algorithm[] = [counter, doors]
