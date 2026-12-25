import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Construct, copy, move, destroy, before any code: the everyday problem of each page, played out. */

/** The light follows the people. */
const corridor = story({
  id: 'pl-cpp-lif-story-corridor',
  title: 'The light in the corridor',
  blurb: 'Stepping in switches it on. Leaving switches it off, by whichever door.',
  legend: { active: 'you are here', pick: 'the light is on', dim: 'passed over' },
  inputs: [num('leave', 'Leave after door number', 2, 1, 4)],
  random: () => ({ leave: String(rint(1, 4)) }),
  plain: [
    ['out', 'the corridor is empty and dark'],
    ['in', 'you step in: the light goes on'],
    ['walk', 'walk on to the next door'],
    ['leave', 'you leave: the light goes off'],
  ],
  play: (t, v) => {
    const leave = whole(v.leave, 1, 4, 'a door')
    const C = t.array('corridor', [1, 2, 3, 4], { label: 'four doors to leave by', index: false })
    const L = t.array('light', ['off'], { label: 'the light', index: false })
    t.step('out', 'Nobody is in the corridor, and the light is off.')
    L.set(0, 'on')
    L.role(0, 'pick')
    C.role(0, 'active')
    t.step('in', 'You step in at door 1. The light goes on. You didn’t touch a switch.')
    for (let d = 2; d <= leave; d++) {
      C.clear()
      C.role(d - 1, 'active')
      t.step('walk', `You walk on to door ${d}.`)
    }
    C.clear()
    for (let d = leave + 1; d <= 4; d++) C.role(d - 1, 'dim')
    L.set(0, 'off')
    L.clear()
    t.step('leave', `You leave by door ${leave}. The light goes off. It would have done so at any of the four.`)
  },
})

/** Two pages, two lives. */
const notes = story({
  id: 'pl-cpp-lif-story-notes',
  title: 'A photocopy of your notes',
  blurb: 'Once with a photocopy, once with a shared page. Who sees the new line?',
  legend: { new: 'just written', pick: 'on your page too' },
  inputs: [{ name: 'word', label: 'Your friend writes (up to 3 letters)', type: 'string', default: 'fun' }],
  random: () => ({ word: ['fun', 'wow', 'hm'][rint(0, 2)] }),
  plain: [
    ['mine', 'you have a page with notes'],
    ['copy', 'make a photocopy for your friend'],
    ['write', 'your friend writes on the copy'],
    ['share', 'or: you both use your own page'],
    ['shared', 'your friend writes on it'],
  ],
  play: (t, v) => {
    const word = String(v.word ?? '').trim()
    if (!/^[A-Za-z]{1,3}$/.test(word)) throw new Error('Use one to three letters.')
    const A = t.array('mine', ['a', 'b', 'c'], { label: 'your page', capacity: 4, index: false })
    t.step('mine', 'Your page has three lines: a, b and c.')
    const B = t.array('theirs', ['a', 'b', 'c'], { label: 'the photocopy', capacity: 4, index: false })
    t.step('copy', 'Every line is copied. Now there are two pages.')
    B.push(word)
    B.role(3, 'new')
    t.step('write', `Your friend adds “${word}”. Your own page still has three lines.`)
    t.drop(B)
    t.step('share', 'Now without a photocopy. Both of you use your page.')
    A.push(word)
    A.role(3, 'pick')
    t.step('shared', `Your friend adds “${word}”, and it is on your page. Good if you wanted that, bad if you didn’t.`)
  },
})

/** The keys weigh the same. */
const house = story({
  id: 'pl-cpp-lif-story-house',
  title: 'Taking over a house',
  blurb: 'Buy everything a second time and carry it in, or take the keys?',
  legend: { new: 'bought and carried', pick: 'has the keys' },
  inputs: [num('things', 'Things in the house', 4, 1, 5)],
  random: () => ({ things: String(rint(2, 5)) }),
  plain: [
    ['before', 'Om lives there and is moving out'],
    ['carry', 'way 1: buy each thing once more'],
    ['throw', '    and throw the old ones away'],
    ['keys', 'way 2: Om hands Zoe the keys'],
    ['after', '    Om has no house. count the work'],
  ],
  play: (t, v) => {
    const n = whole(v.things, 1, 5, 'a number of things')
    const all = ['bed', 'cup', 'pan', 'rug', 'fan'].slice(0, n)
    const H = t.array('house', all, { label: 'Om’s house', capacity: n, index: false })
    t.step('before', `Om’s house has ${n} thing${n === 1 ? '' : 's'} in it. Om is leaving, and Zoe would like exactly such a house.`)
    const Z = t.array('second', [], { label: 'a second house for Zoe', capacity: n, index: false })
    all.forEach((x, i) => {
      Z.clear()
      Z.push(x)
      Z.role(i, 'new')
      t.step('carry', `Buy another ${x} and carry it in.`)
    })
    Z.clear()
    t.step('throw', `${n} thing${n === 1 ? '' : 's'} carried. And Om’s old one${n === 1 ? ' is' : 's are'} thrown away. What a waste.`)
    t.drop(Z)
    const K = t.array('keys', ['Zoe'], { label: 'who has the keys', index: false })
    K.role(0, 'pick')
    t.step('keys', 'The other way: Om gives Zoe the keys. Nothing in the house is touched.')
    t.step('after', 'One step, however full the house is. Om is still there, only without a house.')
  },
})

/** One book, three wishes. */
const cookbook = story({
  id: 'pl-cpp-lif-story-book',
  title: 'Can I have your cookbook?',
  blurb: 'It depends on what your friend wants to do with it.',
  legend: { active: 'being read', write: 'changed', new: 'copied' },
  inputs: [num('grams', 'Your friend’s better amount of sugar', 80, 10, 99)],
  random: () => ({ grams: String(rint(1, 9) * 10) }),
  plain: [
    ['mine', 'your book: grams in each recipe'],
    ['look', '“what does the cake need?” show it'],
    ['change', '“that is wrong!” correct it in yours'],
    ['own', '“I’d like to try things.” copy it'],
    ['tried', 'your own book stays as it is'],
  ],
  play: (t, v) => {
    const g = whole(v.grams, 10, 99, 'an amount')
    const M = t.array('mine', [50, 95, 30], { label: 'your book: sugar in three recipes', index: false })
    t.step('mine', 'Your cookbook has three recipes. The cake is the second.')
    M.role(1, 'active')
    t.step('look', 'Your friend only wants to look. You open your own book. Nothing is copied.')
    M.clear()
    M.set(1, g)
    M.role(1, 'write')
    t.step('change', `Your friend corrects the cake for you: ${g} grams. It has to be written into your book.`)
    M.clear()
    const C = t.array('copy', [50, g, 30], { label: 'your friend’s copy', index: false })
    t.step('own', 'Your friend wants to try things out. So they get a copy: every page once more.')
    C.set(0, 5)
    C.role(0, 'write')
    t.step('tried', 'They try 5 grams in the first recipe. Your book still says 50.')
  },
})

/** Two keys, one locker. */
const locker = story({
  id: 'pl-cpp-lif-story-locker',
  title: 'Two keys to one locker',
  blurb: 'Everyone with a key clears the locker out at the end. That goes well once.',
  legend: { active: 'clearing out', removed: 'nothing there any more', done: 'went well' },
  inputs: [num('people', 'People with a key', 2, 1, 3)],
  random: () => ({ people: String(rint(1, 3)) }),
  plain: [
    ['start', 'one locker, and your key'],
    ['key', 'someone gets a copy of the key'],
    ['clear', 'at the end: clear the locker out'],
    ['nothing', '    it is empty already: trouble'],
    ['own', 'better: a locker for each'],
  ],
  play: (t, v) => {
    const n = whole(v.people, 1, 3, 'a number of people')
    const names = ['you', 'Om', 'Zoe']
    const L = t.array('locker', ['cap', 'bag'], { label: 'the locker', capacity: 2, index: false })
    const K = t.array('keys', ['you'], { label: 'who has a key', capacity: 3, index: false })
    t.step('start', 'There is one locker with a cap and a bag. You have the key.')
    for (let i = 1; i < n; i++) {
      K.push(names[i])
      t.step('key', `${names[i]} gets a copy of the key. A second key, but still one locker.`)
    }
    for (let i = 0; i < n; i++) {
      K.clear()
      for (let k = 0; k < i; k++) K.role(k, k ? 'dim' : 'done')
      if (!i) {
        L.set(0, '–')
        L.set(1, '–')
        K.role(0, 'active')
        t.step('clear', 'The end. You clear the locker out, as the owner should.')
      } else {
        K.role(i, 'removed')
        t.step('nothing', `${names[i]} comes to clear it out as well. It is not theirs any more: perhaps someone else has it by now.`)
      }
    }
    K.clear()
    t.step('own', n === 1 ? 'One key, one owner. That went well.' : 'If each had got a locker of their own, with a cap and a bag in it, all would have gone well.')
  },
})

export const stories: Algorithm[] = [corridor, notes, house, cookbook, locker]
