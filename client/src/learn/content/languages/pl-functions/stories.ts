import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Functions, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const metres = (n: number) => `${n} metre${n === 1 ? '' : 's'}`
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

/** Defining and calling: the way of working hangs on the wall, only the side changes. */
const tiles = story({
  id: 'pl-fn-story-tiles',
  title: 'One card on the wall',
  blurb: 'The way to work it out is written down once. Every customer only brings a number.',
  legend: { active: 'the customer now', write: 'tiles just laid', done: 'finished' },
  inputs: [num('a', 'First room, metres a side', 3, 1, 5), num('b', 'Second room, metres a side', 4, 1, 5)],
  random: () => ({ a: String(rint(1, 5)), b: String(rint(1, 5)) }),
  plain: [
    ['card', 'write the way of working on a card, once'],
    ['ask', 'a customer brings one number: the side'],
    ['work', '    follow the card with that number'],
    ['back', '    the answer goes back to the customer'],
    ['done', 'the card stays, ready for the next one'],
  ],
  play: (t, v) => {
    const sides = [whole(v.a, 1, 5, 'a side'), whole(v.b, 1, 5, 'a side')]
    const C = t.grid('customers', sides.map((s) => [s, '']), { label: 'customers', rowLabels: ['first', 'second'], colLabels: ['metres a side', 'tiles'] })
    t.step('card', 'On the card: “As many rows as the side is long, and as many tiles in each row.” Nothing has been worked out yet.')
    sides.forEach((s, i) => {
      C.clear()
      C.role(i, 0, 'active')
      if (i) C.role(0, 1, 'done')
      t.step('ask', `The ${i ? 'second' : 'first'} customer says: ${metres(s)} a side. That is all we need to know.`, { side: s })
      const F = t.grid('floor', Array.from({ length: s }, () => Array.from({ length: s }, () => '▪')), { label: 'the floor' })
      t.step('work', `${many(s, 'row')} with ${many(s, 'tile')} in each. That makes ${s * s}.`, { side: s })
      C.clear()
      C.set(i, 1, s * s)
      C.role(i, 1, 'write')
      if (i) C.role(0, 1, 'done')
      t.step('back', `“${s * s}”, says the shop. What the customer does with it is not our business.`, { side: s })
      t.drop(F)
    })
    C.clear()
    C.role(0, 1, 'done').role(1, 1, 'done')
    t.step('done', 'Two rooms, and the card was written once. A third customer would need no new card.')
  },
})

/** Two in, two out: sharing laddus out into boxes. */
const laddus = story({
  id: 'pl-fn-story-laddus',
  title: 'Packing laddus',
  blurb: 'Two numbers go in. When the packing is over, two answers are there at once.',
  legend: { write: 'the box just filled', done: 'full', pick: 'left over' },
  inputs: [num('all', 'Laddus', 17, 0, 24), num('size', 'Laddus in a box', 5, 2, 6)],
  random: () => {
    const size = rint(3, 6)
    return { all: String(rint(size, size * 4)), size: String(size) }
  },
  plain: [
    ['start', 'you are told two things: how many, and the box size'],
    ['enough', 'are there enough left for a whole box?'],
    ['fill', '    yes: fill one more box'],
    ['rest', 'no: what still lies there is left over'],
    ['done', 'hand over both: the full boxes and the rest'],
  ],
  play: (t, v) => {
    const all = whole(v.all, 0, 24, 'a number of laddus')
    const size = whole(v.size, 2, 6, 'a box size')
    const L = t.array('left', [all], { label: 'on the table', index: false })
    const B = t.array('boxes', [], { label: 'full boxes', capacity: Math.max(1, Math.floor(all / size)), index: false })
    let left = all
    t.step('start', `${many(all, 'laddu')}, and boxes for ${size}. Say them in that order: ${size} laddus in boxes of ${all} would be another job.`, { boxes: 0, left })
    let boxes = 0
    while (left >= size) {
      if (boxes < 2) {
        B.clear()
        t.step('enough', `${left} on the table. Enough for a box of ${size}? Yes.`, { boxes, left })
      }
      left -= size
      boxes++
      L.set(0, left)
      B.push(size)
      B.clear()
      for (let k = 0; k < boxes - 1; k++) B.role(k, 'done')
      B.role(boxes - 1, 'write')
      t.step('fill', `Box ${boxes} is full. ${left} ${left === 1 ? 'is' : 'are'} left on the table.`, { boxes, left })
    }
    B.clear()
    for (let k = 0; k < boxes; k++) B.role(k, 'done')
    L.role(0, 'pick')
    t.step('rest', `${left} ${left === 1 ? 'is' : 'are'} not enough for a box. So ${left} left over.`, { boxes, left })
    t.step('done', `Full boxes: ${boxes}. Left over: ${left}. Both were found by the same packing, so hand over both.`, { boxes, left })
  },
})

const JOBS: [name: string, need: string][] = [
  ['letter', ''],
  ['phone call', 'The phone rings. Somebody asks for a date.'],
  ['calendar', 'The date is in the calendar. Go and look.'],
  ['glasses', 'The writing is too small. Fetch the glasses.'],
  ['light', 'It is dark where the glasses are. Switch on the light.'],
]
/** The call stack: jobs that interrupt each other. */
const letter = story({
  id: 'pl-fn-story-letter',
  title: 'A letter, interrupted',
  blurb: 'Every interruption goes on top. Only the top one can be finished.',
  legend: { active: 'what you are doing', dim: 'waiting' },
  inputs: [num('times', 'Interruptions', 2, 1, 4)],
  random: () => ({ times: String(rint(1, 4)) }),
  plain: [
    ['start', 'begin with the letter'],
    ['stop', 'something else is needed first: leave this as it is, put the new job on top'],
    ['finish', 'the job on top is finished: take it away'],
    ['on', '    go on with the one below, exactly where you stopped'],
    ['done', 'the letter, started first, is finished last'],
  ],
  play: (t, v) => {
    const times = whole(v.times, 1, 4, 'a number of interruptions')
    const P = t.stack('pile', 'what you have started')
    const paint = () => {
      P.clear()
      for (let i = 0; i < P.length; i++) P.role(i, i === P.length - 1 ? 'active' : 'dim')
    }
    P.push('letter')
    paint()
    t.step('start', 'You write a letter. Nothing else is going on.')
    for (let i = 1; i <= times; i++) {
      P.push(JOBS[i][0])
      paint()
      t.step('stop', `${JOBS[i][1]} The ${JOBS[i - 1][0]} has to wait.`, { waiting: i })
    }
    for (let i = times; i >= 1; i--) {
      if (i === times) t.ask({ q: 'The job on top is finished now. What do you go on with?', answer: JOBS[i - 1][0], wrong: ['something new', ...(i > 1 ? ['letter'] : ['nothing'])].filter((x) => x !== JOBS[i - 1][0]) })
      P.pop()
      paint()
      t.step(i === times ? 'finish' : 'on', `The ${JOBS[i][0]} is done and off the pile. Back to the ${JOBS[i - 1][0]}, at the place where you left it.`, { waiting: i - 1 })
    }
    P.pop()
    t.step('done', `The letter is finished too. It was started first and finished last.`, { waiting: 0 })
  },
})

/** Overloading: what you are given tells which sum it is. */
const rooms = story({
  id: 'pl-fn-story-rooms',
  title: 'One question, two sums',
  blurb: 'Every customer asks “How many tiles?”. The numbers they bring decide which sum is right.',
  legend: { compare: 'does it fit?', active: 'this one', dim: 'not this one' },
  inputs: [{ name: 'room', label: 'The room: one number, or two', type: 'array', default: '6 4', maxLen: 2 }],
  random: () => ({ room: rint(0, 1) ? String(rint(2, 9)) : `${rint(2, 9)} ${rint(2, 9)}` }),
  plain: [
    ['ask', 'the customer asks for tiles and names the room'],
    ['count', 'how many numbers did they say?'],
    ['one', '    one: the side, times itself'],
    ['two', '    two: length times width'],
    ['done', 'the same question, answered with the sum that fits'],
  ],
  play: (t, v) => {
    const room = wholes(v.room, 1, 20, 1, 2)
    const R = t.array('room', room, { label: 'what the customer says, in metres', index: false })
    const S = t.grid('sums', [['one number', 'side × side'], ['two numbers', 'length × width']], { label: 'two sums we know', colLabels: ['given', 'the sum'] })
    t.step('ask', `“How many tiles for ${room.length === 1 ? `a room of ${room[0]}` : `a room of ${room[0]} by ${room[1]}`}?”`)
    S.role(0, 0, 'compare').role(1, 0, 'compare')
    t.step('count', `The question does not say which sum to use. The numbers do: there ${room.length === 1 ? 'is one' : 'are two'}.`)
    S.clear()
    const at = room.length - 1
    S.role(at, 1, 'active').role(1 - at, 0, 'dim').role(1 - at, 1, 'dim')
    const [a, b = a] = room
    t.step(at ? 'two' : 'one', at ? `So it is length times width: ${a} × ${b} = ${a * b}.` : `So all sides are equal: ${a} × ${a} = ${a * a}.`)
    R.clear()
    t.step('done', `${a * b} tiles. ${at ? 'With one number' : 'With two numbers'} the same question would have led to the other sum.`)
  },
})

/** Defaults: the usual tax, unless the label says something else. */
const tax = story({
  id: 'pl-fn-story-tax',
  title: 'The usual tax',
  blurb: 'Most labels say nothing about tax. Then the till takes the usual percent.',
  legend: { active: 'read from the label', pick: 'the usual one steps in', done: 'paid' },
  inputs: [num('usual', 'The usual percent', 18, 0, 40), num('special', 'Percent on the milk label', 0, 0, 40)],
  random: () => ({ usual: String([5, 12, 18, 28][rint(0, 3)]), special: String([0, 5][rint(0, 1)]) }),
  plain: [
    ['start', 'write the usual percent in one place: on the till'],
    ['look', 'does the label say a percent?'],
    ['usual', '    nothing there: take the usual one'],
    ['own', '    something there: take that, even if it is 0'],
    ['done', 'every label is read, and nobody typed the usual percent'],
  ],
  play: (t, v) => {
    const usual = whole(v.usual, 0, 40, 'a percent')
    const special = whole(v.special, 0, 40, 'a percent')
    const goods: [string, number, number | null][] = [['soap', 100, null], ['milk', 200, special], ['pens', 300, null]]
    const G = t.grid('goods', goods.map(([, price, own]) => [price, own ?? '', '', '']), { label: 'on the counter', rowLabels: goods.map(([n]) => n), colLabels: ['price', 'on the label', 'percent', 'to pay'] })
    t.step('start', `The usual percent is ${usual}. It stands on the till, once.`, { usual })
    goods.forEach(([name, price, own], i) => {
      G.clear()
      for (let k = 0; k < i; k++) G.role(k, 3, 'done')
      G.role(i, 1, 'active')
      t.step('look', own === null ? `The ${name}: the label says nothing about tax.` : `The ${name}: the label says ${own} percent.`, { usual })
      const p = own ?? usual
      G.set(i, 2, p)
      G.set(i, 3, price + (price * p) / 100)
      G.role(i, 1, null)
      G.role(i, 2, own === null ? 'pick' : 'active')
      t.step(own === null ? 'usual' : 'own', own === null ? `Nothing was said, so the usual ${usual} steps in. To pay: ${price + (price * p) / 100}.` : own === 0 ? `0 was said, and 0 is an answer. No tax: ${price} to pay.` : `${own} was said, so ${own} it is, and not the usual one. To pay: ${price + (price * p) / 100}.`, { usual })
    })
    G.clear()
    for (let k = 0; k < goods.length; k++) G.role(k, 3, 'done')
    t.step('done', `If the usual percent changes, one number on the till changes. No label, and no cashier, has to know.`, { usual })
  },
})

export const stories: Algorithm[] = [tiles, laddus, letter, rooms, tax]
