import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { Sheet, typed } from '../own'

/* Properties and dataclasses, before any code: a sign in a garden, a guard at a door, printed forms, shopping bags. */

const garden = story({
  id: 'pl-py-dat-story-garden',
  title: 'The sign in the garden',
  blurb: 'The garden is 4 metres long. Someone makes it wider. Who thinks of the sign?',
  legend: { write: 'changed now', removed: 'no longer true', found: 'worked out' },
  inputs: [num('a', 'Width at first', 5, 1, 9), num('b', 'Width later', 7, 1, 9)],
  random: () => ({ a: String(rint(2, 5)), b: String(rint(6, 9)) }),
  plain: [
    ['sign', 'measure, multiply, write a sign'],
    ['widen', 'the garden changes'],
    ['lie', 'the sign still says the old area'],
    ['rule', 'take the sign away, keep the rule'],
    ['ask', 'someone asks: work it out now'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 1, 9, 'a width')
    const b = whole(v.b, 1, 9, 'a width')
    const M = new Sheet(t, 'garden', { label: 'the garden' })
    M.set('width', a).set('length', 4).set('sign', a * 4)
    t.step('sign', `${a} times 4 is ${a * 4}. That goes on the sign.`)
    M.set('width', b).mark('width', 'write')
    t.step('widen', a === b ? `Someone measures again: ${b}. Nothing has changed.` : `Someone moves the fence. The width is ${b} now.`)
    M.clear()
    if (a !== b) M.mark('sign', 'removed')
    t.step('lie', a === b ? 'So the sign is still right. That was luck.' : `The sign still says ${a * 4}. It should be ${b * 4}. Nobody did anything wrong, only forgot.`)
    M.clear()
    M.set('sign', 'w · l')
    t.step('rule', 'Take the number away. Write down how one gets it: width times length.')
    M.set('sign', b * 4).mark('sign', 'found')
    t.step('ask', `Someone asks for the area. Work it out now: ${b} times 4 is ${b * 4}. It can’t be out of date.`)
  },
})

const guard = story({
  id: 'pl-py-dat-story-guard',
  title: 'The guard at the door',
  blurb: 'Every reading comes in through one door. Nothing below −273 is let in.',
  legend: { active: 'let in', removed: 'sent back' },
  inputs: [{ name: 'a', label: 'Readings (1 to 4 numbers)', type: 'array', default: '25 -300 31', maxLen: 4 }],
  random: () => ({ a: Array.from({ length: 3 }, () => [rint(-20, 45), rint(-20, 45), rint(-900, -274)][rint(0, 2)]).join(' ') }),
  plain: [
    ['start', 'one door, one guard, one place inside'],
    ['come', 'a reading comes to the door'],
    ['in', '    possible: it goes to the place inside'],
    ['out', '    impossible: sent back at once'],
    ['done', 'what is inside can be trusted'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, -999, 999, 1, 4)
    const say = (x: number) => String(x).replace('-', '−')
    const D = t.array('door', [''], { label: 'at the door', index: false })
    const I = t.array('inside', ['–'], { label: 'inside', index: false })
    t.step('start', 'There is no other way in. So one guard is enough.')
    for (const x of a) {
      D.clear()
      I.clear()
      D.set(0, x)
      t.step('come', `${say(x)} wants to go in. Is it colder than −273?`)
      if (x < -273) {
        D.role(0, 'removed')
        t.step('out', 'Yes, and nothing can be that cold. It is sent back, and whoever brought it hears about it now.')
      } else {
        D.set(0, '')
        I.set(0, x)
        I.role(0, 'active')
        t.step('in', 'No. It goes in, and takes the place of the old one.')
      }
    }
    D.clear()
    I.clear()
    D.set(0, '')
    t.step('done', 'Nobody inside has to check again. The question was asked once, at the door.')
  },
})

const forms = story({
  id: 'pl-py-dat-story-forms',
  title: 'Say the fields, get the form',
  blurb: 'You name what has to be filled in. The printer does all the rest.',
  legend: { write: 'filled in now', compare: 'compared' },
  inputs: [num('p', 'Price of the first pen', 10, 1, 99), num('q', 'Price of the second pen', 10, 1, 99)],
  random: () => ({ p: String(rint(1, 2) * 10), q: String(rint(1, 2) * 10) }),
  plain: [
    ['name', 'you say only: name and price'],
    ['fill', 'fill in one form'],
    ['fill2', 'and another one'],
    ['same', 'are they the same? compare each field'],
    ['done', 'you never described how to do that'],
  ],
  play: (t, v) => {
    const p = whole(v.p, 1, 99, 'a price')
    const q = whole(v.q, 1, 99, 'a price')
    const G = t.grid('forms', [['', ''], ['', '']], { label: 'two forms', rowLabels: ['name', 'price'], colLabels: ['first', 'second'] })
    t.step('name', 'You tell the printer two words, “name” and “price”. Empty forms come out, lines and boxes included.')
    G.set(0, 0, 'pen')
    G.set(1, 0, p)
    G.role(1, 0, 'write')
    t.step('fill', `Fill in the first one: pen, ${p}.`)
    G.clear()
    G.set(0, 1, 'pen')
    G.set(1, 1, q)
    G.role(1, 1, 'write')
    t.step('fill2', `And the second one: pen, ${q}.`)
    G.clear()
    G.role(1, 0, 'compare').role(1, 1, 'compare')
    t.step('same', p === q ? `The names agree, and ${p} is ${q}. So the two say the same.` : `The names agree, but ${p} is not ${q}. So they are not the same.`)
    G.clear()
    t.step('done', 'Filling in, reading out, comparing: it works alike for every form. The fields are all that differs.')
  },
})

const bags = story({
  id: 'pl-py-dat-story-bags',
  title: 'One bag, or one for each?',
  blurb: 'Asha puts something into the bag. What does Om find?',
  legend: { write: 'put in now', removed: 'not Om’s' },
  inputs: [{ name: 'x', label: 'Asha puts in', type: 'string', default: 'milk', hint: 'up to 5 letters' }],
  random: () => ({ x: ['milk', 'rice', 'tea', 'eggs'][rint(0, 3)] }),
  plain: [
    ['one', 'the shop has one bag and hands it to all'],
    ['put', 'Asha puts something in'],
    ['oh', 'Om looks into “the” bag'],
    ['fresh', 'better: take a new bag for each'],
    ['put2', 'Asha puts something in'],
    ['done', 'Om’s bag is still empty'],
  ],
  play: (t, v) => {
    const x = typed(v.x, /^[a-z]{1,5}$/i, 'Type a word of 1 to 5 English letters.')
    const M = new Sheet(t, 'bags', { label: 'who finds what in the bag' })
    M.set('Asha', '–').set('Om', '–')
    t.step('one', 'The shop shows both to the same bag. It is empty, so nobody notices.')
    M.set('Asha', x).set('Om', x).mark('Asha', 'write')
    t.step('put', `Asha puts ${x} into it.`)
    M.clear().mark('Om', 'removed')
    t.step('oh', `Om looks in and finds ${x}. There was only ever one bag.`)
    M.clear()
    M.set('Asha', '–').set('Om', '–')
    t.step('fresh', 'So the shop doesn’t keep a bag, but a roll of bags. Each customer gets one torn off, new.')
    M.set('Asha', x).mark('Asha', 'write')
    t.step('put2', `Asha puts ${x} into the first one.`)
    M.clear()
    t.step('done', 'Om has another bag, and it is empty. The shop hands out a way to get a bag, not a bag.')
  },
})

export const stories: Algorithm[] = [garden, guard, forms, bags]
