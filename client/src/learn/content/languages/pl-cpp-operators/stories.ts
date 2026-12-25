import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Operators, before any code: the everyday problem of each page, played out. */

/** Two parts that belong together, added by one rule. */
const till = story({
  id: 'pl-cpp-ope-story-till',
  title: 'Two price tags at the till',
  blurb: 'Rupees and paise are added in one go. A hundred paise become a rupee.',
  legend: { active: 'added now', write: 'carried over', done: 'the sum' },
  inputs: [num('first', 'Paise on the first tag', 70, 0, 99), num('second', 'Paise on the second tag', 80, 0, 99)],
  random: () => ({ first: String(rint(1, 9) * 10), second: String(rint(1, 9) * 10) }),
  plain: [
    ['tags', 'two tags: rupees and paise on each'],
    ['small', 'add the paise'],
    ['carry', '    100 or more: that is one more rupee'],
    ['none', '    under 100: nothing to carry'],
    ['big', 'add the rupees'],
    ['sum', 'the sum is a price again'],
  ],
  play: (t, v) => {
    const a = whole(v.first, 0, 99, 'paise')
    const b = whole(v.second, 0, 99, 'paise')
    const G = t.grid('tags', [[2, a], [1, b], ['', '']], { label: 'at the till', rowLabels: ['tag 1', 'tag 2', 'sum'], colLabels: ['rupees', 'paise'] })
    t.step('tags', `One thing costs 2 rupees ${a}, the other 1 rupee ${b}.`)
    const p = a + b
    G.set(2, 1, p)
    G.role(2, 1, 'active')
    t.step('small', `The paise first: ${a} and ${b} make ${p}.`)
    G.clear()
    const over = p >= 100 ? 1 : 0
    if (over) {
      G.set(2, 1, p - 100)
      G.set(2, 0, 1)
      G.role(2, 0, 'write')
      t.step('carry', `That is more than a rupee holds. One rupee is carried over, and ${p - 100} paise stay.`)
    } else t.step('none', 'Under a hundred, so nothing is carried.')
    G.clear()
    G.set(2, 0, 3 + over)
    G.role(2, 0, 'active')
    t.step('big', `Now the rupees: 2 and 1${over ? ', and the one carried over' : ''}. That makes ${3 + over}.`)
    G.clear()
    G.role(2, 0, 'done')
    G.role(2, 1, 'done')
    t.step('sum', `${3 + over} rupees ${p - 100 * over}. The sum is a price, just like the two tags. You could add a third to it.`)
  },
})

/** A form is agreed on once. */
const letters = story({
  id: 'pl-cpp-ope-story-letters',
  title: 'Where is the town?',
  blurb: 'Everybody writes an address in their own way. Then there is a form.',
  legend: { active: 'read now', done: 'the town', pick: 'one look is enough' },
  inputs: [num('letters', 'Letters to sort', 3, 1, 4)],
  random: () => ({ letters: String(rint(2, 4)) }),
  plain: [
    ['mess', 'each sender has an order of their own'],
    ['hunt', 'read a letter until you find the town'],
    ['form', 'now with a form: name, street, town'],
    ['look', 'the town is always the third line'],
  ],
  play: (t, v) => {
    const n = whole(v.letters, 1, 4, 'a number of letters')
    const names = ['Om', 'Zoe', 'Ali', 'Mia'].slice(0, n)
    const towns = ['Goa', 'Ulm', 'Goa', 'Ulm']
    const at = [1, 0, 2, 1]
    const own = names.map((x, i) => {
      const rest: (string | number)[] = [x, 11 + i]
      rest.splice(at[i], 0, towns[i])
      return rest
    })
    const G = t.grid('letters', [0, 1, 2].map((r) => own.map((l) => l[r])), { label: 'letters, line by line', rowLabels: ['line 1', 'line 2', 'line 3'] })
    t.step('mess', `${n} letter${n === 1 ? '' : 's'}, sorted by town. Every sender wrote the lines in an order of their own.`)
    let reads = 0
    for (let c = 0; c < n; c++)
      for (let r = 0; r <= at[c]; r++) {
        reads++
        G.keep('done')
        G.role(r, c, r === at[c] ? 'done' : 'active')
        t.step('hunt', r === at[c] ? `${own[c][r]} is a town. Letter ${c + 1} is sorted.` : `${own[c][r]}: that is ${own[c][r] === names[c] ? 'a name' : 'a house number'}. Read on.`)
      }
    t.drop(G)
    const F = t.grid('form', [names, names.map((_, i) => 11 + i), towns.slice(0, n)], { label: 'the same letters on a form', rowLabels: ['name', 'street', 'town'] })
    t.step('form', `${reads} line${reads === 1 ? '' : 's'} read. Now the post office prints a form, once, and everybody fills it in.`)
    for (let c = 0; c < n; c++) F.role(2, c, 'done')
    t.step('look', `The town is always the third line: ${n} look${n === 1 ? '' : 's'} for ${n} letter${n === 1 ? '' : 's'}. And if the form changes one day, it changes in one place.`)
  },
})

/** One look tells the order, and the order tells everything else. */
const SUIT = ['♣', '♦', '♥', '♠']
const cards = story({
  id: 'pl-cpp-ope-story-cards',
  title: 'Which card is higher?',
  blurb: 'Rank first. The suit is looked at only when the ranks are equal.',
  legend: { compare: 'compared', done: 'the higher one', dim: 'not looked at' },
  inputs: [num('first', 'Rank of your card', 9, 2, 10), num('second', 'Rank of Zoe’s card', 9, 2, 10), num('suit', 'Zoe’s suit, 1 is ♣ and 4 is ♠', 4, 1, 4)],
  random: () => {
    const r = rint(2, 10)
    return { first: String(r), second: String(rint(0, 1) ? r : rint(2, 10)), suit: String(rint(1, 4)) }
  },
  plain: [
    ['start', 'your card and Zoe’s card'],
    ['rank', 'compare the ranks'],
    ['skip', '    they differ: the suit doesn’t matter'],
    ['suit', '    equal: compare the suits'],
    ['all', 'one answer settles every question'],
  ],
  play: (t, v) => {
    const a = whole(v.first, 2, 10, 'a rank')
    const b = whole(v.second, 2, 10, 'a rank')
    const s = whole(v.suit, 1, 4, 'a suit')
    const mine = [a, SUIT[1]]
    const zoe = [b, SUIT[s - 1]]
    const O = t.array('order', SUIT, { label: 'suits, from low to high', index: false })
    const G = t.grid('cards', [mine, zoe], { label: 'the two cards', rowLabels: ['yours', 'Zoe’s'], colLabels: ['rank', 'suit'] })
    t.step('start', `You have ${mine.join('')}, Zoe has ${zoe.join('')}. Who wins?`)
    G.role(0, 0, 'compare')
    G.role(1, 0, 'compare')
    t.step('rank', `First the ranks: ${a} and ${b}. ${a === b ? 'They are equal.' : 'They differ.'}`)
    G.clear()
    let d = Math.sign(a - b)
    if (d) {
      G.role(0, 1, 'dim')
      G.role(1, 1, 'dim')
      t.step('skip', 'That settles it. Nobody looks at the suits.')
    } else {
      d = Math.sign(2 - s)
      G.role(0, 1, 'compare')
      G.role(1, 1, 'compare')
      t.step('suit', `Now the suits decide: ${SUIT[1]} and ${zoe[1]}. ${d ? `${d > 0 ? SUIT[1] : zoe[1]} stands further right in the order.` : 'They are equal too.'}`)
    }
    t.drop(O)
    G.clear()
    if (d) for (const c of [0, 1]) G.role(d > 0 ? 0 : 1, c, 'done')
    const word = d > 0 ? 'higher' : d ? 'lower' : 'equal'
    t.step('all', `Your card is ${word}. That one word answers it all. Is it the same card? ${d ? 'No' : 'Yes'}. Is yours higher? ${d > 0 ? 'Yes' : 'No'}. At least as high? ${d < 0 ? 'No' : 'Yes'}.`)
  },
})

/** Row and seat, turned into one number. */
const cinema = story({
  id: 'pl-cpp-ope-story-cinema',
  title: 'Find your seat',
  blurb: 'The seats are numbered straight through. Your ticket has a row and a seat.',
  legend: { dim: 'whole rows passed', active: 'walking', pick: 'your seat' },
  inputs: [num('row', 'Row on the ticket', 1, 0, 2), num('seat', 'Seat on the ticket', 2, 0, 3)],
  random: () => ({ row: String(rint(0, 2)), seat: String(rint(0, 3)) }),
  plain: [
    ['ticket', 'your ticket says a row and a seat'],
    ['row', 'pass a whole row: four seats'],
    ['seat', 'then go along the row, seat by seat'],
    ['sit', 'that is your number: sit down'],
  ],
  play: (t, v) => {
    const r = whole(v.row, 0, 2, 'a row')
    const s = whole(v.seat, 0, 3, 'a seat')
    const G = t.grid('hall', [0, 1, 2].map((i) => [0, 1, 2, 3].map((k) => i * 4 + k)), { label: 'numbers on the seats', rowLabels: ['row 0', 'row 1', 'row 2'] })
    t.step('ticket', `Your ticket says row ${r}, seat ${s}. The seats only show one number each.`)
    for (let i = 0; i < r; i++) {
      for (let k = 0; k < 4; k++) G.role(i, k, 'dim')
      t.step('row', `Row ${i} is passed. That makes ${4 * (i + 1)} seats behind you.`)
    }
    for (let k = 0; k < s; k++) {
      G.keep('dim')
      G.role(r, k, 'active')
      t.step('seat', `Along row ${r}, past seat number ${r * 4 + k}.`)
    }
    G.keep('dim')
    G.role(r, s, 'pick')
    t.step('sit', `${r} row${r === 1 ? '' : 's'} of 4, and ${s} more: number ${r * 4 + s}. An usher does this sum for every guest, so that nobody else needs to know it.`)
  },
})

export const stories: Algorithm[] = [till, letters, cards, cinema]
