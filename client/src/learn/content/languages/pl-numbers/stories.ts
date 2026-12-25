import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/*
 * Numbers, before any code: the everyday problem of each page, played out. The
 * page about division has none: its own animation already packs the sweets.
 */

const four = (n: number) => [...String(n).padStart(4, '0')]

const counter = story({
  id: 'pl-num-story-counter',
  title: 'A counter with four wheels',
  blurb: 'Each person who walks in turns the last wheel by one. A wheel that passes 9 pushes its neighbour.',
  legend: { active: 'turned just now', removed: 'back to 0' },
  inputs: [num('shows', 'The counter shows', 9998, 0, 9999), num('people', 'People who walk in', 3, 1, 6)],
  random: () => ({ shows: String([9996, 9998, 1099, 199, 9999][rint(0, 4)]), people: String(rint(2, 4)) }),
  plain: [
    ['start', 'read the four wheels'],
    ['turn', 'one more person: the last wheel turns'],
    ['push', '    past 9: back to 0, and push the next'],
    ['over', '    no wheel left to push: all show 0'],
    ['done', 'read the wheels again'],
  ],
  play: (t, v) => {
    const from = whole(v.shows, 0, 9999, 'a number')
    const people = whole(v.people, 1, 6, 'a number of people')
    const W = t.array('wheels', four(from), { label: 'the wheels', index: false })
    let n = from
    let over = false
    t.step('start', `The counter shows ${four(n).join('')}. It has four wheels, and there is no room for a fifth.`)
    for (let p = 1; p <= people; p++) {
      const old = four(n)
      n = (n + 1) % 10000
      const now = four(n)
      W.clear()
      now.forEach((d, i) => {
        if (d === old[i]) return
        W.set(i, d)
        W.role(i, d === '0' ? 'removed' : 'active')
      })
      if (n === 0) {
        over = true
        t.step('over', 'All four wheels pass 9 together, and the last push finds no wheel. The counter shows 0000.')
      } else if (now[3] === '0') t.step('push', `The last wheel goes from 9 to 0 and pushes its neighbour: ${now.join('')}.`)
      else t.step('turn', `One more person: ${now.join('')}.`)
    }
    W.clear()
    t.step('done', over ? `It says ${n}, but ${from + people} people came. The counter isn’t broken. It ran out of wheels.` : `It says ${n}, and that is right. There was still room on the wheels.`)
  },
})

const third = story({
  id: 'pl-num-story-third',
  title: 'One third, on a strip of paper',
  blurb: 'The threes never end, and the paper does. Then add three such thirds.',
  legend: { write: 'written now', removed: 'not quite 1' },
  inputs: [num('room', 'Digits that fit on the paper', 4, 1, 6)],
  random: () => ({ room: String(rint(2, 6)) }),
  plain: [
    ['start', 'write 1 divided by 3 as a decimal'],
    ['three', 'the next digit is 3, and something is left'],
    ['end', 'the paper ends: stop here'],
    ['add', 'add three of these thirds'],
    ['gap', 'how far is that from 1?'],
  ],
  play: (t, v) => {
    const room = whole(v.room, 1, 6, 'a number of digits')
    const P = t.array('third', ['0.'], { label: 'one third', index: false, dense: true, capacity: room + 1 })
    t.step('start', `One third as a decimal. The paper has room for ${room} digit${room === 1 ? '' : 's'} after the point.`)
    for (let i = 1; i <= room; i++) {
      P.push('3')
      P.clear()
      P.role(i, 'write')
      if (i <= 3 || i === room) t.step('three', i === 1 ? '10 divided by 3 is 3, and 1 is left. So the next digit will be 3 as well.' : `Again 3, and again 1 is left. That is digit ${i}.`)
    }
    P.clear()
    t.step('end', 'The threes would go on for ever. The paper doesn’t, so the number on it is a little too small.')
    const S = t.array('sum', ['0.', ...Array(room).fill('9')], { label: 'three of them together', index: false, dense: true })
    t.step('add', `Three times 0.${'3'.repeat(room)} is 0.${'9'.repeat(room)}. Every digit was added without a mistake.`)
    S.role(room, 'removed')
    t.step('gap', `It should be 1, and 0.${'0'.repeat(room - 1)}1 is missing. More room makes the gap smaller, never zero.`)
  },
})

const delivery = story({
  id: 'pl-num-story-delivery',
  title: 'Two people read the same bill',
  blurb: 'Delivery, plus a price, times a number of books. One line, two answers.',
  legend: { active: 'worked out first', removed: 'not what you pay', found: 'what you pay' },
  inputs: [num('fee', 'Delivery', 25, 1, 60), num('price', 'Price of a book', 40, 1, 90), num('books', 'Books', 2, 2, 9)],
  random: () => ({ fee: String(rint(1, 10) * 5), price: String(rint(2, 16) * 5), books: String(rint(2, 6)) }),
  plain: [
    ['bill', 'one line: delivery + price × books'],
    ['left', 'the first reader starts at the left'],
    ['wrong', '    and multiplies the delivery as well'],
    ['times', 'the second multiplies first'],
    ['right', '    then adds the delivery, once'],
    ['rule', 'agree on a rule, and write it down'],
  ],
  play: (t, v) => {
    const fee = whole(v.fee, 1, 60, 'a fee')
    const price = whole(v.price, 1, 90, 'a price')
    const books = whole(v.books, 2, 9, 'a number of books')
    const B = t.array('bill', [fee, '+', price, '×', books], { label: 'the bill', index: false, dense: true })
    const G = t.grid('readers', [['', ''], ['', '']], { rowLabels: ['from the left', '× first'], colLabels: ['first', 'then'] })
    t.step('bill', `Delivery is ${fee}, and you buy ${books} books at ${price}. What do you pay?`)
    B.role(0, 'active').role(2, 'active')
    G.set(0, 0, fee + price)
    G.role(0, 0, 'active')
    t.step('left', `The first reader starts at the left: ${fee} + ${price} is ${fee + price}.`)
    G.set(0, 1, (fee + price) * books)
    G.clear().role(0, 1, 'removed')
    B.clear()
    t.step('wrong', `Times ${books} is ${(fee + price) * books}. Now the delivery was paid ${books} times.`)
    B.role(2, 'active').role(4, 'active')
    G.set(1, 0, price * books)
    G.role(1, 0, 'active')
    t.step('times', `The second reader works out the books first: ${price} × ${books} is ${price * books}.`)
    G.set(1, 1, fee + price * books)
    G.clear().role(0, 1, 'removed').role(1, 1, 'found')
    B.clear()
    t.step('right', `Then the delivery, once: ${fee + price * books}. That is what you pay.`)
    t.step('rule', 'Both can add and multiply. They only disagree on what goes first, so there has to be a rule.')
  },
})

const coins = story({
  id: 'pl-num-story-rupees',
  title: 'A bill without small coins',
  blurb: 'The shop has no paise left. It can cut the paise off, or go to the nearest rupee.',
  legend: { active: 'on the bill', removed: 'cut off', found: 'what you pay' },
  inputs: [num('rupees', 'Rupees', 72, 0, 99), num('paise', 'Paise', 80, 0, 99)],
  random: () => ({ rupees: String(rint(5, 95)), paise: String([10, 25, 49, 50, 75, 99][rint(0, 5)]) }),
  plain: [
    ['bill', 'read the bill: rupees and paise'],
    ['cut', 'one way: cross the paise out'],
    ['near', 'the other: which full rupee is nearer?'],
    ['pay', 'say which way you use'],
  ],
  play: (t, v) => {
    const r = whole(v.rupees, 0, 99, 'rupees')
    const p = whole(v.paise, 0, 99, 'paise')
    const near = p >= 50 ? r + 1 : r
    const B = t.array('bill', [r, p], { label: 'rupees and paise', index: false })
    B.role(0, 'active').role(1, 'active')
    t.step('bill', `The bill says ${r} rupees and ${p} paise. The till only has full rupees.`)
    const G = t.grid('ways', [[''], ['']], { rowLabels: ['cut', 'nearest'] })
    B.clear()
    B.role(1, 'removed')
    G.set(0, 0, r)
    G.role(0, 0, 'found')
    t.step('cut', `Cross out the ${p} paise: ${r}. ${p >= 50 ? 'Even though it was almost one rupee more.' : 'Quick, and nobody has to think.'}`)
    B.clear()
    B.role(1, 'active')
    G.set(1, 0, near)
    G.clear().role(1, 0, 'found')
    const away = p === 50 ? 'Exactly in the middle, and by habit the middle goes up' : `Down it is ${p} paise away, up it is ${100 - p}`
    t.step('near', `${away}. So the nearest is ${near}.`)
    B.clear()
    G.clear()
    t.step('pay', near === r ? `Both ways say ${r} this time. With 80 paise they would not.` : `${r} or ${near}: both are full rupees, and both are fair rules. You have to say which one you mean.`)
  },
})

export const stories: Algorithm[] = [counter, third, delivery, coins]
