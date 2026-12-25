import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* The sequence containers, before any code: the everyday problem of each page, played out. */

/** A full book is replaced by one twice as thick. */
const book = story({
  id: 'pl-cpp-seq-story-book',
  title: 'The order book is full',
  blurb: 'Every full book costs an evening of copying. How thick should the next one be?',
  legend: { new: 'just written', done: 'copied over' },
  inputs: [num('orders', 'Orders today', 5, 1, 8)],
  random: () => ({ orders: String(rint(3, 8)) }),
  plain: [
    ['start', 'begin with a book of one page'],
    ['copy', 'full: buy one twice as thick, copy all'],
    ['write', 'write the order on the next page'],
    ['done', 'the day is over: count the copying'],
  ],
  play: (t, v) => {
    const orders = whole(v.orders, 1, 8, 'a number of orders')
    const B = t.array('book', [], { label: 'the book, one order a page', capacity: 1, index: false, dense: true })
    const C = t.array('copied', [0], { label: 'pages copied so far', index: false })
    let room = 1
    let copied = 0
    t.step('start', 'A new shop, and a book with one page.')
    for (let i = 1; i <= orders; i++) {
      B.clear()
      if (B.length === room) {
        room *= 2
        copied += B.length
        B.capacity = room
        for (let k = 0; k < B.length; k++) B.role(k, 'done')
        C.set(0, copied)
        t.step('copy', `The book is full. The new one has ${room} pages, and ${B.length} order${B.length === 1 ? ' is' : 's are'} copied over.`)
        B.clear()
      }
      B.push(i)
      B.role(i - 1, 'new')
      t.step('write', `Order ${i} goes on the next free page.`)
    }
    B.clear()
    t.step('done', copied ? `${orders} orders, and ${copied} pages copied. That is less than two for each order.` : 'One order, and nothing had to be copied.')
  },
})

/** Sitting down in the middle. */
const bench = story({
  id: 'pl-cpp-seq-story-bench',
  title: 'A seat in the middle',
  blurb: 'Whoever sits behind the place has to move up. Whoever sits in front stays.',
  legend: { active: 'moving up', pick: 'the free seat', done: 'has moved' },
  inputs: [num('seat', 'Mia wants seat', 1, 0, 4)],
  random: () => ({ seat: String(rint(0, 4)) }),
  plain: [
    ['ask', 'someone wants a seat on the bench'],
    ['move', 'from the back: move up by one'],
    ['sit', 'the seat is free: sit down'],
  ],
  play: (t, v) => {
    const seat = whole(v.seat, 0, 4, 'a seat')
    const B = t.array('bench', ['Om', 'Ali', 'Zoe', 'Raj', '–'], { label: 'the bench' })
    const M = t.array('moves', [0], { label: 'moves so far', index: false })
    let moves = 0
    t.step('ask', `Mia wants seat ${seat}. ${seat === 4 ? 'It is the free one at the end.' : 'Someone sits there, and the free one is at the end.'}`)
    for (let i = 3; i >= seat; i--) {
      const who = B.get(i)
      B.swap(i, i + 1)
      B.clear()
      for (let k = i + 2; k < 5; k++) B.role(k, 'done')
      B.role(i + 1, 'active')
      M.set(0, ++moves)
      t.step('move', `${who} moves from seat ${i} to seat ${i + 1}.`)
    }
    B.clear()
    B.set(seat, 'Mia')
    B.role(seat, 'pick')
    t.step('sit', moves ? `Seat ${seat} is free, and Mia sits down. ${moves} ${moves === 1 ? 'person' : 'people'} had to move for one.` : 'Mia sits down. Nobody is behind that seat, so nobody had to move.')
  },
})

/** Groups on a pavement: space at both ends. */
const stop = story({
  id: 'pl-cpp-seq-story-stop',
  title: 'Two ends at the bus stop',
  blurb: 'People stand in groups of three. A new group can start before the first one or after the last.',
  legend: { new: 'just joined' },
  inputs: [num('babies', 'People let in at the front', 2, 1, 3)],
  random: () => ({ babies: String(rint(1, 3)) }),
  plain: [
    ['wait', 'some people are waiting'],
    ['back', 'one joins at the back'],
    ['group', 'no space in front: start a group there'],
    ['front', 'one is let in at the front'],
    ['done', 'count who had to step back'],
  ],
  play: (t, v) => {
    const babies = whole(v.babies, 1, 3, 'a number of people')
    const G = t.grid('line', [['–', '–', '–'], ['Om', 'Ali', 'Zoe'], ['Raj', '–', '–']], { label: 'the line, from top to bottom', rowLabels: ['', 'group', 'group'], colLabels: ['', '', ''] })
    t.step('wait', 'Four people wait, in groups of three. Om is first, Raj is last.')
    G.set(2, 1, 'Mia')
    G.role(2, 1, 'new')
    t.step('back', 'Mia joins at the back. There is space beside Raj.')
    G.clear()
    t.step('group', 'Someone with a baby may go to the front. No space before Om, so a new group starts in front.')
    const names = ['Eva', 'Ben', 'Joe']
    for (let i = 0; i < babies; i++) {
      G.clear()
      G.set(0, 2 - i, names[i])
      G.role(0, 2 - i, 'new')
      t.step('front', `${names[i]} is let in at the front${i ? `, before ${names[i - 1]}` : ', right before Om'}.`)
    }
    G.clear()
    t.step('done', `${babies + 1} people joined, at both ends. Nobody who was waiting took a single step.`)
  },
})

/** Notes that name the next place. */
const hunt = story({
  id: 'pl-cpp-seq-story-hunt',
  title: 'One more stop in the treasure hunt',
  blurb: 'Every note names the place of the next one. A new stop changes one old note.',
  legend: { pick: 'the new note', active: 'the note that is changed', done: 'passed' },
  inputs: [num('after', 'New stop after note', 2, 1, 3)],
  random: () => ({ after: String(rint(1, 3)) }),
  plain: [
    ['start', 'every note names the next place'],
    ['walk', 'follow the notes to the right one'],
    ['write', 'the new note names what came next'],
    ['change', 'the old note names the new place'],
    ['done', 'all other notes stay as they are'],
  ],
  play: (t, v) => {
    const after = whole(v.after, 1, 3, 'a note')
    const house = [4, 9, 7]
    const G = t.grid('notes', [[...house, ''], [9, 7, 'end', '']], { label: 'the notes', rowLabels: ['house', 'next'] })
    t.step('start', 'Three hidden notes, at house 4, 9 and 7. Each one names the next house.')
    for (let i = 0; i < after; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(1, k, 'done')
      G.role(1, i, 'active')
      t.step('walk', i ? `The note before leads to house ${house[i]}. Read the note there.` : 'Only the first place is known: house 4. Begin there.')
    }
    const next = after < 3 ? house[after] : 'end'
    G.clear()
    G.set(0, 3, 12)
    G.set(1, 3, next)
    G.role(1, 3, 'pick')
    t.step('write', after < 3 ? `A new note is hidden at house 12, wherever that is. It says: next, house ${next}.` : 'A new note is hidden at house 12, wherever that is. It is the last one now, so it says: end.')
    G.clear()
    G.set(1, after - 1, 12)
    G.role(1, after - 1, 'active')
    t.step('change', `Now the note at house ${house[after - 1]} is changed. It says: next, house 12.`)
    G.clear()
    G.role(1, 3, 'pick')
    t.step('done', 'One new note and one changed note. No other note was touched, and none had to move.')
  },
})

/** How often, times how dear. */
const pack = story({
  id: 'pl-cpp-seq-story-pack',
  title: 'Which bag for this trip?',
  blurb: 'The bag opens at once but holds little. The case is slow to open, and is carried home in one go.',
  legend: { active: 'being worked out', pick: 'the better one' },
  inputs: [num('reach', 'Times you reach in', 9, 0, 20)],
  random: () => ({ reach: String(rint(0, 20)) }),
  plain: [
    ['ask', 'how often will you do each thing?'],
    ['reach', 'reaching in: times × minutes'],
    ['carry', 'carrying: walks × minutes'],
    ['sum', 'add up each column'],
    ['choose', 'take the smaller sum'],
  ],
  play: (t, v) => {
    const reach = whole(v.reach, 0, 20, 'a number')
    const G = t.grid('cost', [['–', '–'], ['–', '–'], ['–', '–']], { label: 'minutes', rowLabels: ['reach in', 'carry', 'sum'], colLabels: ['bag', 'case'] })
    t.step('ask', `You will reach in ${reach} time${reach === 1 ? '' : 's'}. And everything has to be carried home once.`)
    G.set(0, 0, reach)
    G.set(0, 1, reach * 4)
    t.step('reach', `Reaching in takes 1 minute with the bag, 4 with the case. That makes ${reach} and ${reach * 4}.`)
    G.set(1, 0, 20)
    G.set(1, 1, 5)
    t.step('carry', 'The bag is small, so you walk four times: 20 minutes. The case goes in one walk: 5.')
    const [b, c] = [reach + 20, reach * 4 + 5]
    G.set(2, 0, b)
    G.set(2, 1, c)
    t.step('sum', `Together: ${b} minutes with the bag, ${c} with the case.`)
    if (b !== c) G.role(2, b < c ? 0 : 1, 'pick')
    t.step('choose', b === c ? 'The same. Take the one you like.' : `For this trip the ${b < c ? 'bag' : 'case'} is better. For another trip it may be the other one.`)
  },
})

export const stories: Algorithm[] = [book, bench, stop, hunt, pack]
