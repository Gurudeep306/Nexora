import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Arrays and lists, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const people = (n: number) => (n === 1 ? 'one person' : `${n} people`)

/** A row of days: the number of a day is how many days to skip. */
const days = story({
  id: 'pl-arr-story-days',
  title: 'Correcting one day of five',
  blurb: 'The number under a day says how many days to skip on the way to it.',
  legend: { dim: 'skipped', active: 'the day you want', write: 'corrected' },
  inputs: [
    { name: 'parcels', label: 'Parcels on each day (3 to 7 numbers)', type: 'array', default: '3 1 4 1 5', maxLen: 7 },
    num('day', 'Which day is wrong? The first is 1', 3, 1, 7),
    num('right', 'The right count', 9, 0, 99),
  ],
  random: () => ({ parcels: rarr(5, 1, 20).join(' '), day: String(rint(1, 5)), right: String(rint(21, 40)) }),
  plain: [
    ['start', 'the days hang side by side, the first one here'],
    ['skip', 'skip the days before the one you want'],
    ['there', 'here it is'],
    ['write', 'cross out the old count, write the right one'],
  ],
  play: (t, v) => {
    const parcels = wholes(v.parcels, 0, 99, 3, 7)
    const day = whole(v.day, 1, parcels.length, 'a day')
    const right = whole(v.right, 0, 99, 'a count')
    const skip = day - 1
    const D = t.array('days', parcels, { label: 'parcels, day by day' })
    t.step('start', `${parcels.length} days in a row. You stand at the first one.`)
    for (let k = 0; k < skip; k++) D.role(k, 'dim')
    t.step('skip', skip ? `For day ${day}, skip the ${skip === 1 ? 'one day' : `${skip} days`} before it.` : 'The first day is right here. There is nothing to skip.', { skipped: skip })
    D.role(skip, 'active')
    t.step('there', `${skip} skipped, and so the number ${skip} stands under it. That is why the first day has a 0.`, { skipped: skip })
    const old = parcels[skip]
    D.set(skip, right)
    D.role(skip, 'write')
    t.step('write', `Cross out ${old}, write ${right}. No other day has moved.`, { skipped: skip })
  },
})

/** Two questions at the door: not before the first seat, not past the last. */
const usher = story({
  id: 'pl-arr-story-usher',
  title: 'The usher looks at your ticket',
  blurb: 'Two questions, and nobody ever looks for a seat that isn’t there.',
  legend: { found: 'your seat' },
  inputs: [num('ticket', 'Number on the ticket', 5, -2, 7)],
  random: () => ({ ticket: String(rint(-1, 6)) }),
  plain: [
    ['start', 'five seats, with the numbers 0 to 4'],
    ['low', 'is the number below 0?'],
    ['high', 'is it past the last seat?'],
    ['seat', 'neither: go to that seat'],
    ['stop', 'else: stay outside, there is no such seat'],
  ],
  play: (t, v) => {
    const ticket = whole(v.ticket, -2, 7, 'a ticket')
    const S = t.array('seats', ['free', 'free', 'free', 'free', 'free'], { label: 'the row' })
    const vars = { ticket }
    t.step('start', `Five seats, so the last one is number 4. Your ticket says ${ticket}.`, vars)
    t.step('low', ticket < 0 ? `Is ${ticket} below 0? Yes. The row begins at 0.` : `Is ${ticket} below 0? No. Good so far.`, vars)
    if (ticket >= 0) t.step('high', ticket > 4 ? `Is ${ticket} past the last seat, 4? Yes. ${ticket === 5 ? 'Just one too far, and still too far.' : 'Much too far.'}` : `Is ${ticket} past the last seat, 4? No.`, vars)
    if (ticket >= 0 && ticket <= 4) {
      S.set(ticket, 'you')
      S.role(ticket, 'found')
      t.step('seat', `Both answers were no, so seat ${ticket} exists. Sit down.`, vars)
    } else t.step('stop', `Nobody walks in to look for seat ${ticket}. You hear at the door that it doesn’t exist.`, vars)
  },
})

/** A queue: who has to move when someone comes or goes? */
const queue = story({
  id: 'pl-arr-story-queue',
  title: 'Who has to move?',
  blurb: 'Someone squeezes in, someone leaves, someone joins. Count the people who take a step.',
  legend: { new: 'just came', window: 'had to take a step' },
  inputs: [
    { name: 'names', label: 'The queue (2 to 4 names)', type: 'string', default: 'Asha Ravi Meena' },
    num('behind', 'Your friend squeezes in behind how many?', 1, 0, 4),
  ],
  random: () => ({ names: 'Asha Ravi Meena', behind: String(rint(0, 3)) }),
  plain: [
    ['start', 'the queue, first person on the left'],
    ['squeeze', 'a friend squeezes in: all behind step back'],
    ['leave', 'the first is served: all others step up'],
    ['join', 'someone joins at the end: nobody moves'],
    ['done', 'add up the steps'],
  ],
  play: (t, v) => {
    const names = String(v.names ?? '').split(/[\s,]+/).filter(Boolean)
    if (names.length < 2 || names.length > 4 || names.some((w) => [...w].length > 6)) throw new Error('Use 2 to 4 names of up to 6 letters.')
    const at = whole(v.behind, 0, names.length, 'a number')
    const Q = t.array('queue', names, { label: 'the queue' })
    let steps = 0
    t.step('start', `${people(names.length)} in the queue.`, { steps })
    const back = names.length - at
    Q.insert(at, 'Tom')
    for (let k = at + 1; k <= names.length; k++) Q.role(k, 'window')
    Q.role(at, 'new')
    steps += back
    t.step('squeeze', back ? `Tom squeezes in behind ${at === 0 ? 'nobody, right at the front' : people(at)}. ${back === 1 ? 'One person has' : `${back} people have`} to step back.` : 'Tom stands at the very end. Nobody has to step back.', { steps })
    const gone = Q.get(0)
    Q.clear()
    Q.remove(0)
    const up = Q.length
    for (let k = 0; k < up; k++) Q.role(k, 'window')
    steps += up
    t.step('leave', `${gone} is served and leaves. All the others, ${up} of them, take a step.`, { steps })
    Q.clear()
    Q.push('Zoya')
    Q.role(up, 'new')
    t.step('join', 'Zoya joins at the end. Nobody takes a step.', { steps })
    Q.clear()
    t.step('done', `${steps} steps in all, and none of them for the one who joined at the end. The front is what costs.`, { steps })
  },
})

/** Moving house with books: one place longer, or twice as long? */
const shelf = story({
  id: 'pl-arr-story-shelf',
  title: 'The shelf that is always too short',
  blurb: 'Books arrive one by one. When the shelf is full, you buy a longer one and carry them all.',
  legend: { new: 'the new book', window: 'carried over' },
  inputs: [num('books', 'Books that arrive', 6, 1, 8), num('plan', 'A new shelf is: 1 = one place longer, 2 = twice as long', 2, 1, 2)],
  random: () => ({ books: String(rint(5, 8)), plan: String(rint(1, 2)) }),
  plain: [
    ['start', 'a shelf with room for 2 books'],
    ['move', 'full: buy a longer one, carry all books over'],
    ['put', 'put the new book in the free place'],
    ['done', 'how many books did you carry?'],
  ],
  play: (t, v) => {
    const books = whole(v.books, 1, 8, 'a number of books')
    const twice = whole(v.plan, 1, 2, 'a plan') === 2
    const longer = (room: number, double: boolean) => (double ? room * 2 : room + 1)
    const S = t.array('shelf', [], { label: 'your shelf', capacity: 2, index: false })
    let room = 2
    let carried = 0
    t.step('start', `An empty shelf with room for 2. ${books === 1 ? 'One book is' : `${books} books are`} on the way.`, { room, carried })
    for (let k = 1; k <= books; k++) {
      S.clear()
      if (S.length === room) {
        room = longer(room, twice)
        S.capacity = room
        carried += S.length
        for (let i = 0; i < S.length; i++) S.role(i, 'window')
        t.step('move', `Full. Buy a shelf for ${room}, and carry all ${S.length} books over.`, { room, carried })
        S.clear()
      }
      S.push(k)
      S.role(k - 1, 'new')
      t.step('put', `Book ${k} goes into the free place.`, { room, carried })
    }
    S.clear()
    let other = 0
    for (let r = 2, k = 1; k <= books; k++) if (k - 1 === r) {
      other += r
      r = longer(r, !twice)
    }
    const end = carried === other ? 'With so few books, both plans cost the same.' : twice ? `One place longer each time would have been ${other}.` : `Twice as long each time would have been only ${other}.`
    t.step('done', `You carried ${carried} book${carried === 1 ? '' : 's'}. ${end}`, { room, carried })
  },
})

export const stories: Algorithm[] = [days, usher, queue, shelf]
