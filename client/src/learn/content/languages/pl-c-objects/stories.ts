import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Object style in C, before any code: the everyday problem, played out. */

const WHO = ['Asha', 'Ravi', 'Meena']
/** methods: one clerk, one rule, three passbooks. */
const clerk = story({
  id: 'pl-c-obj-story-clerk',
  title: 'One clerk, many passbooks',
  blurb: 'The clerk does the same thing for everybody. The passbook on the desk says for whom.',
  legend: { active: 'on the desk', write: 'changed' },
  inputs: [{ name: 'rs', label: 'Paid in by Asha, Ravi, Meena, Asha … (1 to 4 numbers)', type: 'array', default: '50 20 30', maxLen: 4 }],
  random: () => ({ rs: rarr(rint(2, 4), 1, 9).map((x) => x * 10).join(' ') }),
  plain: [
    ['start', 'one rule: add what is paid in'],
    ['book', 'the next customer puts a passbook down'],
    ['add', 'the rule is used on this passbook'],
    ['done', 'one rule served them all'],
  ],
  play: (t, v) => {
    const rs = wholes(v.rs, 1, 900, 1, 4)
    const has = [100, 100, 100]
    const G = t.grid('g', WHO.map((w, i) => [w, has[i]]), { colLabels: ['passbook', 'rupees'] })
    t.step('start', 'Three passbooks with 100 rupees each. The clerk has learned one rule only: add what is paid in.')
    rs.forEach((x, i) => {
      const k = i % 3
      G.clear().role(k, 0, 'active')
      t.step('book', `${WHO[k]} puts the passbook on the desk and pays in ${x}.`)
      has[k] += x
      G.clear()
      G.set(k, 1, has[k])
      G.role(k, 1, 'write')
      t.step('add', `The same rule as always, on this passbook: ${has[k] - x} + ${x} is ${has[k]}. The others stay in their pockets.`)
    })
    G.clear()
    t.step('done', 'A new customer needs a new passbook, but no new clerk and no new rule.')
  },
})

/** hide: a ticket machine, repaired overnight. */
const machine = story({
  id: 'pl-c-obj-story-machine',
  title: 'The ticket machine, repaired overnight',
  blurb: 'Everybody uses the buttons. Nobody knows the gears.',
  legend: { active: 'used now', write: 'replaced' },
  inputs: [num('n', 'Tickets sold on each day', 2, 1, 3)],
  random: () => ({ n: String(rint(1, 3)) }),
  plain: [
    ['start', 'buttons outside, the works inside'],
    ['press', 'press “ticket”, a ticket comes out'],
    ['night', 'at night: open it, replace the works'],
    ['done', 'did any customer have to learn something?'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 3, 'a number of tickets')
    const F = t.array('front', ['ticket', 'cancel'], { label: 'outside: two buttons', index: false })
    const I = t.array('in', ['belt', 'motor', 'gears'], { label: 'inside: behind a locked door', index: false })
    let sold = 0
    t.step('start', 'Two buttons are all that a customer sees. The rest is behind a door with a lock.', { sold })
    const day = () => {
      for (let i = 0; i < n; i++) {
        F.clear().role(0, 'active')
        t.step('press', 'A customer presses “ticket”, and a ticket comes out. How? The customer need not know.', { sold: ++sold })
      }
      F.clear()
    }
    day()
    const parts = ['chip', 'motor', 'roll']
    parts.forEach((p, k) => {
      if (p !== I.get(k)) {
        I.set(k, p)
        I.role(k, 'write')
      }
    })
    t.step('night', 'At night a mechanic opens the door. The belt and the gears go, a chip and a roll come in.', { sold })
    I.clear()
    day()
    t.step('done', 'The same button, on both days. Because nobody could reach inside, nobody had to be told.', { sold })
  },
})

const THINGS = ['table', 'cloth', 'shelf', 'goods', 'sign']
/** life: a stall in the morning and in the evening. */
const stall = story({
  id: 'pl-c-obj-story-stall',
  title: 'The stall, morning and evening',
  blurb: 'What was put down last stands on all the rest.',
  legend: { active: 'the last one', done: 'standing' },
  inputs: [num('n', 'Things to set up', 3, 2, 5)],
  random: () => ({ n: String(rint(2, 5)) }),
  plain: [
    ['start', 'an empty place on the market'],
    ['up', 'morning: put the next thing on top'],
    ['open', 'the stall is ready'],
    ['down', 'evening: take away the top one'],
    ['done', 'the place is empty again'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 2, 5, 'a number of things')
    const S = t.stack('stall', 'the stall, bottom to top')
    t.step('start', 'An empty place on the market.', { there: 0 })
    for (let i = 0; i < n; i++) {
      S.push(THINGS[i])
      S.clear()
      S.role(i, 'active')
      t.step('up', `The ${THINGS[i]}.${i ? ` It needs the ${THINGS[i - 1]} under it.` : ' Everything else will stand on it.'}`, { there: i + 1 })
    }
    S.clear()
    t.step('open', 'Ready. Nobody could have begun with the last thing.', { there: n })
    for (let i = n - 1; i >= 0; i--) {
      S.pop()
      S.clear()
      t.step('down', i ? `Off goes the ${THINGS[i]}, the top one. Pull at the ${THINGS[i - 1]} first, and all falls down.` : `The ${THINGS[0]} is the last to go.`, { there: i })
    }
    t.step('done', `${n} things came, ${n} things went, in the opposite order. The place is as you found it.`, { there: 0 })
  },
})

const DOES: Record<string, string> = { lamp: 'shines', fan: 'turns', radio: 'plays' }
/** table: one button, many devices. */
const button = story({
  id: 'pl-c-obj-story-button',
  title: 'The button “on”',
  blurb: 'One finger, one kind of button, and every device does its own thing.',
  legend: { active: 'pressed now', done: 'running' },
  inputs: [{ name: 's', label: 'Devices in the room', type: 'string', default: 'lamp fan radio', hint: 'one to three of lamp, fan, radio' }],
  random: () => ({ s: ['lamp fan radio', 'fan lamp', 'radio fan', 'lamp radio'][rint(0, 3)] }),
  plain: [
    ['start', 'a row of devices, each with a button'],
    ['press', 'press the button of the next one'],
    ['does', 'it does what is built into it'],
    ['done', 'the finger learned nothing new'],
  ],
  play: (t, v) => {
    const w = String(v.s ?? '').toLowerCase().split(/[\s,]+/).filter((x) => x in DOES).slice(0, 3)
    const d = w.length ? w : ['lamp', 'fan', 'radio']
    const G = t.grid('g', d.map((x) => [x, 'on', '']), { colLabels: ['device', 'button', 'what it does'] })
    t.step('start', 'All the buttons look the same. What is behind them does not.')
    d.forEach((x, i) => {
      G.clear().role(i, 1, 'active')
      t.step('press', 'Press “on”. The finger does not ask what kind of device this is.')
      G.clear()
      G.set(i, 2, DOES[x])
      G.role(i, 2, 'done')
      t.step('does', `The ${x} ${DOES[x]}. Nobody told the finger. It was built into the ${x}.`)
    })
    G.clear()
    t.step('done', 'Bring a new device tomorrow. If it has the button, you can use it at once.')
  },
})

export const stories: Algorithm[] = [clerk, machine, stall, button]
