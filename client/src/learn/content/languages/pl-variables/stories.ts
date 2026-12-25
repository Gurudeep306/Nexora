import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/*
 * Variables, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const apples = story({
  id: 'pl-var-story-apples',
  title: 'How many apples now?',
  blurb: 'One label in the kitchen says how many there are. Everyone reads the label, nobody remembers the number.',
  legend: { active: 'being read', write: 'written anew', dim: 'an old note' },
  inputs: [num('have', 'Apples now', 7, 0, 50), num('buy', 'Apples you buy', 5, 1, 50)],
  random: () => ({ have: String(rint(1, 20)), buy: String(rint(1, 12)) }),
  plain: [
    ['label', 'write the number on the label'],
    ['note', 'someone copies it onto a note'],
    ['read', 'read the label, and add what you bought'],
    ['wipe', 'wipe the label, and write the new number'],
    ['ask', 'how many now? look at the label'],
  ],
  play: (t, v) => {
    const have = whole(v.have, 0, 50, 'a number')
    const buy = whole(v.buy, 1, 50, 'a number')
    const G = t.grid('kitchen', [[have], ['']], { rowLabels: ['label “apples”', 'a note'] })
    G.role(0, 0, 'write')
    t.step('label', `The label says ${have}. You may forget the number now.`)
    G.set(1, 0, have)
    G.clear().role(1, 0, 'write')
    t.step('note', `Someone copies the ${have} onto a note and takes it along.`)
    G.clear().role(0, 0, 'active')
    t.step('read', `You buy ${buy}. The label says ${have}, so there will be ${have} + ${buy}, which is ${have + buy}.`)
    G.set(0, 0, have + buy)
    G.clear().role(0, 0, 'write')
    t.step('wipe', `Wipe the label and write ${have + buy}. The old ${have} is gone from it.`)
    G.clear().role(0, 0, 'active').role(1, 0, 'dim')
    t.step('ask', `How many now? The label knows: ${have + buy}. The note still says ${have}, because nobody told it.`)
  },
})

const glasses = story({
  id: 'pl-var-story-glasses',
  title: 'Tea and juice change places',
  blurb: 'Two full glasses. Try it once with a third glass, and once without.',
  legend: { active: 'just poured', removed: 'spoiled', dim: 'of no use now', found: 'in its new place' },
  inputs: [num('third', 'Is there a third glass? 1 yes, 0 no', 1, 0, 1)],
  random: () => ({ third: String(rint(0, 1)) }),
  plain: [
    ['start', 'tea on the left, juice on the right'],
    ['mix', 'no third glass: pour, and both are mixed'],
    ['save', 'pour the tea into the empty glass'],
    ['over', 'now the left one is free: pour the juice'],
    ['back', 'and the right one is free: pour the tea'],
  ],
  play: (t, v) => {
    const third = whole(v.third, 0, 1, '1 or 0')
    const G = t.grid('table', [['tea'], ['juice'], ...(third ? [['']] : [])], { rowLabels: ['left', 'right', ...(third ? ['third'] : [])] })
    t.step('start', `They should change places. ${third ? 'A third, empty glass stands beside them.' : 'There is no other glass.'}`)
    if (!third) {
      G.set(1, 0, 'a mix')
      G.set(0, 0, '')
      G.clear().role(1, 0, 'removed')
      t.step('mix', 'You pour the tea into the juice. The left glass is free now, but both drinks are spoiled.')
      G.clear().role(1, 0, 'dim')
      t.step('mix', 'Nothing brings the juice back. What you still need has to go somewhere safe first.')
      return
    }
    G.set(2, 0, 'tea')
    G.set(0, 0, '')
    G.clear().role(2, 0, 'active')
    t.step('save', 'First the tea goes into the third glass. It is safe there.')
    G.set(0, 0, 'juice')
    G.set(1, 0, '')
    G.clear().role(0, 0, 'active')
    t.step('over', 'The left glass is free, so the juice can go in. Nothing was lost.')
    G.set(1, 0, 'tea')
    G.set(2, 0, '')
    G.clear().role(0, 0, 'found').role(1, 0, 'found')
    t.step('back', 'The tea goes to the right. Three pours and one helper, for two drinks.')
  },
})

const card = story({
  id: 'pl-var-story-card',
  title: 'What can you do with each line?',
  blurb: 'A shop’s card for one thing. The same request makes sense for one line and none for another.',
  legend: { active: 'the line in question', found: 'it works', removed: 'makes no sense' },
  inputs: [num('price', 'Price', 20, 1, 90), num('pieces', 'Pieces', 3, 1, 9)],
  random: () => ({ price: String(rint(1, 18) * 5), pieces: String(rint(1, 9)) }),
  plain: [
    ['card', 'read the card'],
    ['times', 'price times pieces: a sum of money'],
    ['name', 'name times pieces: there is no such thing'],
    ['letters', 'but a name has a first letter'],
    ['stock', 'in stock: only yes or no'],
    ['done', 'the kind decides what you may ask'],
  ],
  play: (t, v) => {
    const price = whole(v.price, 1, 90, 'a price')
    const pieces = whole(v.pieces, 1, 9, 'a number of pieces')
    const G = t.grid('card', [['price', price], ['pieces', pieces], ['name', 'Pen'], ['in stock', 'yes']], { label: 'the card' })
    t.step('card', 'Four lines on one card. They look alike, but they are four kinds of thing.')
    G.role(0, 1, 'found').role(1, 1, 'found')
    t.step('times', `What do they cost together? ${price} times ${pieces} is ${price * pieces}. Two numbers can be multiplied.`)
    G.clear().role(2, 1, 'removed')
    t.step('name', `“Pen” times ${pieces}? In a shop that means nothing. A name is not an amount.`)
    G.clear().role(2, 1, 'found')
    t.step('letters', 'Its first letter? P. That question fits a name, and it would make no sense for a price.')
    G.clear().role(3, 1, 'active')
    t.step('stock', 'In stock has only two answers, yes and no. Nothing to add up, nothing to spell.')
    G.clear()
    t.step('done', 'So before you use a line, know its kind. The kind says what you can do with it.')
  },
})

const PLACES = ['timetable', 'ticket desk', 'price list']
const seats = story({
  id: 'pl-var-story-seats',
  title: 'A new bus with more seats',
  blurb: 'The same number stands in three places. Which of them do you forget?',
  legend: { write: 'changed', removed: 'still the old number', pick: 'the one notice' },
  inputs: [num('now', 'Seats in the new bus', 50, 41, 90), num('miss', 'The place you forget', 3, 1, 3)],
  random: () => ({ now: String(rint(42, 80)), miss: String(rint(1, 3)) }),
  plain: [
    ['old', 'the number is written in three places'],
    ['change', 'walk to a place, and change it'],
    ['forget', 'one place is forgotten'],
    ['notice', 'better: one notice, and all look there'],
    ['once', 'change the notice, and everything follows'],
  ],
  play: (t, v) => {
    const now = whole(v.now, 41, 90, 'a number of seats')
    const miss = whole(v.miss, 1, 3, 'a place') - 1
    const G = t.grid('places', PLACES.map(() => [40]), { rowLabels: PLACES, dense: true })
    t.step('old', `The bus has 40 seats, and three places say so. The new one has ${now}.`)
    PLACES.forEach((p, i) => {
      if (i === miss) return
      G.set(i, 0, now)
      G.clear().role(i, 0, 'write')
      t.step('change', `Go to the ${p} and write ${now}.`)
    })
    G.clear().role(miss, 0, 'removed')
    t.step('forget', `The ${PLACES[miss]} still says 40. The two others are right, so nobody notices for weeks.`)
    G.clear()
    PLACES.forEach((_, i) => G.set(i, 0, 'notice'))
    const N = t.array('notice', [40], { label: 'notice: seats in the bus', index: false })
    N.role(0, 'pick')
    t.step('notice', 'Now begin again. One notice holds the number, and the three places only point to it.')
    N.set(0, now)
    N.clear()
    N.role(0, 'write')
    t.step('once', `Write ${now} on the notice. One change, and no place can be forgotten.`)
  },
})

const INSIDE = ['books', 'toys', 'coats']
const boxes = story({
  id: 'pl-var-story-boxes',
  title: 'Where are the winter coats?',
  blurb: 'First the boxes are called A, B and C. Then they say what is inside.',
  legend: { active: 'open now', done: 'opened for nothing', found: 'the coats' },
  inputs: [num('at', 'The coats are in box', 3, 1, 3)],
  random: () => ({ at: String(rint(1, 3)) }),
  plain: [
    ['start', 'three boxes: A, B and C'],
    ['open', 'open the next one, and look'],
    ['found', 'there they are'],
    ['name', 'write on each box what is in it'],
    ['straight', 'next winter: read, and open one box'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 1, 3, 'a box') - 1
    const inside = ['books', 'toys']
    inside.splice(at, 0, INSIDE[2])
    const G = t.grid('boxes', [['A', '?'], ['B', '?'], ['C', '?']], { colLabels: ['label', 'inside'] })
    t.step('start', 'You packed them a year ago. The labels were quick to write.')
    for (let i = 0; i <= at; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(k, 1, 'done')
      G.set(i, 1, inside[i])
      G.role(i, 1, i === at ? 'found' : 'active')
      t.step(i === at ? 'found' : 'open', i === at ? `Box ${'ABC'[i]}: the coats. ${i ? `${i + 1} boxes opened for one question.` : 'You were lucky, the label did not help.'}` : `Box ${'ABC'[i]}: ${inside[i]}. Close it again.`)
    }
    G.clear()
    inside.forEach((x, i) => (G.set(i, 0, x), G.set(i, 1, x), G.role(i, 0, 'active')))
    t.step('name', 'Now write on every box what it holds. That takes a few seconds more than one letter.')
    G.clear().role(at, 0, 'found').role(at, 1, 'found')
    t.step('straight', 'Next winter you read the labels and open one box. The box is the same. Only its name got better.')
  },
})

export const stories: Algorithm[] = [apples, glasses, card, seats, boxes]
