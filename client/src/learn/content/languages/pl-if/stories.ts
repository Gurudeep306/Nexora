import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Choosing, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const bus = story({
  id: 'pl-if-story-bus',
  title: 'The ticket machine on the bus',
  blurb: 'One question at the door. Each passenger takes one of two ways, and then all of them sit down.',
  legend: { active: 'at the machine', write: 'what happens to them', done: 'on the bus' },
  inputs: [{ name: 'ages', label: 'Ages of the passengers (1 to 4 numbers)', type: 'array', default: '34 3 5', maxLen: 4 }],
  random: () => ({ ages: [rint(1, 4), rint(5, 70), rint(1, 9)].join(' ') }),
  plain: [
    ['ask', 'the next passenger: under 5?'],
    ['free', '    yes: wave them through'],
    ['pay', '    no: charge 20'],
    ['on', 'either way, they get on'],
    ['done', 'count the money'],
  ],
  play: (t, v) => {
    const ages = wholes(v.ages, 0, 110, 1, 4)
    const G = t.grid('stop', ages.map((a) => [a, '', '']), { colLabels: ['age', 'pays', 'on the bus'] })
    let till = 0
    ages.forEach((a, i) => {
      G.clear().role(i, 0, 'active')
      for (let k = 0; k < i; k++) G.role(k, 2, 'done')
      t.step('ask', `Age ${a}. Under 5? ${a < 5 ? 'Yes' : a === 5 ? 'No, exactly 5 is not under 5' : 'No'}.`, { till })
      G.set(i, 1, a < 5 ? 'free' : 20)
      G.role(i, 1, 'write')
      if (a < 5) t.step('free', 'So “free”, and the line about 20 is not for them.', { till })
      else {
        till += 20
        t.step('pay', 'So 20, and the line about “free” is not for them.', { till })
      }
      G.set(i, 2, 'yes')
      G.clear().role(i, 2, 'done')
      t.step('on', 'Whichever way it went, the passenger gets on.', { till })
    })
    G.clear()
    t.step('done', `${till} in the till. Everyone went exactly one of the two ways: never both, never neither.`, { till })
  },
})

const FARES: [string, number, number][] = [['under 5', 5, 0], ['under 18', 18, 10], ['under 60', 60, 20], ['anyone else', Infinity, 10]]
const fares = story({
  id: 'pl-if-story-fares',
  title: 'Four fares, one passenger',
  blurb: 'Read the board from the top. The first line that fits is yours, and you stop reading.',
  legend: { active: 'read now', dim: 'doesn’t fit', found: 'your fare' },
  inputs: [num('age', 'Your age', 30, 0, 110)],
  random: () => ({ age: String([3, 5, 12, 18, 40, 60, 72][rint(0, 6)]) }),
  plain: [
    ['start', 'start at the top of the board'],
    ['read', 'does this line fit?'],
    ['fits', '    yes: pay this, and stop reading'],
    ['done', 'the lines below were never read'],
  ],
  play: (t, v) => {
    const age = whole(v.age, 0, 110, 'an age')
    const G = t.grid('board', FARES.map(([who, , fare]) => [who, fare ? fare : 'free']), { label: 'the board', colLabels: ['who', 'fare'] })
    t.step('start', `You are ${age}. The board has four lines, and you pay one fare.`)
    const mine = FARES.findIndex(([, under]) => age < under)
    for (let i = 0; i <= mine; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(k, 0, 'dim').role(k, 1, 'dim')
      G.role(i, 0, i === mine ? 'found' : 'active')
      if (i < mine) t.step('read', `${FARES[i][0][0].toUpperCase()}${FARES[i][0].slice(1)}? No. Go one line down.`)
      else {
        G.role(i, 1, 'found')
        t.step('fits', i === 3 ? `Nothing fitted, so the last line takes you: ${FARES[i][2]}.` : `${FARES[i][0][0].toUpperCase()}${FARES[i][0].slice(1)}? Yes. Your fare is ${FARES[i][2] || 'nothing at all'}. Stop reading.`)
      }
    }
    const also = FARES.slice(mine + 1, 3).length
    t.step('done', also ? `${also === 1 ? 'One line' : 'Two lines'} further down would have fitted too. You never read ${also === 1 ? 'it' : 'them'}, so you pay once.` : 'Every line above was read first, and said no. That is how you know this one is yours.')
  },
})

const SHELVES = ['weekday', 'weekday', 'weekday', 'weekday', 'weekday', 'weekend', 'weekend']
const shelves = story({
  id: 'pl-if-story-shelves',
  title: 'A shelf for every number',
  blurb: 'A card with a number goes to the shelf with that number. No question about the others.',
  legend: { active: 'the shelf', found: 'its sign', removed: 'no such shelf' },
  inputs: [{ name: 'cards', label: 'Numbers on the cards (1 to 4 numbers, 1 to 9)', type: 'array', default: '6 2 9', maxLen: 4 }],
  random: () => ({ cards: [rint(6, 7), rint(1, 5), rint(1, 9)].join(' ') }),
  plain: [
    ['start', 'seven shelves, and a box for the rest'],
    ['go', 'read the number, go to that shelf'],
    ['rest', 'no such shelf: the box for the rest'],
    ['done', 'no card is left over'],
  ],
  play: (t, v) => {
    const cards = wholes(v.cards, 1, 9, 1, 4)
    const G = t.grid('shelves', [...SHELVES.map((s, i) => [i + 1, s]), ['rest', 'not a day']], { colLabels: ['shelf', 'sign'], dense: true })
    t.step('start', 'Shelves 1 to 5 share one sign, 6 and 7 share another. A box waits for everything else.')
    for (const c of cards) {
      const r = c <= 7 ? c - 1 : 7
      G.clear().role(r, 0, c <= 7 ? 'active' : 'removed').role(r, 1, 'found')
      if (c <= 7) t.step('go', `A card says ${c}. Go to shelf ${c}: ${SHELVES[r]}. Nobody asked “is it 1? is it 2?” on the way.`)
      else t.step('rest', `A card says ${c}. There is no shelf ${c}, so it goes into the box: not a day.`)
    }
    G.clear()
    t.step('done', 'Every card found a place, also the one that made no sense. That is what the box is for.')
  },
})

const cart = story({
  id: 'pl-if-story-cart',
  title: '“1 items in your cart”',
  blurb: 'The whole sentence is printed. Only one word waits for a choice.',
  legend: { active: 'the number', write: 'the word chosen' },
  inputs: [{ name: 'counts', label: 'Items in the cart (1 to 4 numbers)', type: 'array', default: '3 1 0', maxLen: 4 }],
  random: () => ({ counts: [1, rint(2, 9), rint(0, 2)].join(' ') }),
  plain: [
    ['start', 'the sentence has one open place'],
    ['one', 'exactly one? take “item”'],
    ['many', 'otherwise take “items”'],
    ['done', 'one sentence, two words to choose from'],
  ],
  play: (t, v) => {
    const counts = wholes(v.counts, 0, 99, 1, 4)
    const G = t.grid('signs', counts.map((n) => [n, '', 'in your cart']), { dense: true })
    t.step('start', 'The number is there, and so is the end of the sentence. The word between them is missing.')
    counts.forEach((n, i) => {
      const word = n === 1 ? 'item' : 'items'
      G.set(i, 1, word)
      G.clear().role(i, 0, 'active').role(i, 1, 'write')
      t.step(n === 1 ? 'one' : 'many', `${n}: exactly one? ${n === 1 ? 'Yes' : 'No'}. The word is “${word}”: ${n} ${word} in your cart.${n === 0 ? ' Zero takes the same word as many.' : ''}`)
    })
    G.clear()
    t.step('done', 'The question chose a word, and the word fell into its place. Nobody wrote the sentence twice.')
  },
})

const PEOPLE: [string, boolean, number][] = [['Ravi', false, 25], ['Meena', true, 12], ['Asha', true, 30]]
const cinema = story({
  id: 'pl-if-story-cinema',
  title: 'At the cinema door',
  blurb: 'First the ticket. Only those who have one are asked for their age.',
  legend: { active: 'asked now', dim: 'never asked', found: 'comes in', removed: 'does not come in' },
  inputs: [num('from', 'The film is for ages from', 18, 6, 18)],
  random: () => ({ from: String([6, 12, 16, 18][rint(0, 3)]) }),
  plain: [
    ['start', 'three people at the door'],
    ['ticket', 'do you have a ticket?'],
    ['desk', '    no: “buy a ticket”'],
    ['young', '    yes, but too young: “sorry”'],
    ['enter', '    yes, and old enough: “come in”'],
    ['done', 'three ways it can end, three sentences'],
  ],
  play: (t, v) => {
    const from = whole(v.from, 6, 18, 'an age')
    const G = t.grid('door', PEOPLE.map(([p]) => [p, '', '', '']), { colLabels: ['who', 'ticket', 'age', 'they hear'], dense: true })
    t.step('start', `Tonight’s film is for ages from ${from}.`)
    PEOPLE.forEach(([name, has, age], i) => {
      G.set(i, 1, has ? 'yes' : 'no')
      G.clear().role(i, 1, 'active')
      t.step('ticket', `${name}: do you have a ticket? ${has ? 'Yes.' : 'No.'}`)
      if (!has) {
        G.set(i, 3, 'buy one')
        G.clear().role(i, 2, 'dim').role(i, 3, 'removed')
        t.step('desk', '“Buy a ticket, please.” Nobody asks for an age: it would change nothing.')
        return
      }
      const ok = age >= from
      G.set(i, 2, age)
      G.set(i, 3, ok ? 'come in' : 'too young')
      G.clear().role(i, 2, 'active').role(i, 3, ok ? 'found' : 'removed')
      if (ok) t.step('enter', `Now the age: ${age}. That is ${from} or more: “come in”.`)
      else t.step('young', `Now the age: ${age}. That is below ${from}: “sorry, too young”. Another ticket would not help.`)
    })
    G.clear()
    t.step('done', 'Two people can be turned away for two different reasons, and each hears the right one.')
  },
})

export const stories: Algorithm[] = [bus, fares, shelves, cart, cinema]
