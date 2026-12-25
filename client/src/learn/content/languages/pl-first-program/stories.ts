import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Your first program, before any code: the everyday problem of each page,
 * played out. One picture for every language, with the method in plain words.
 */

/** The translator's book: a shopping list for a shopkeeper who reads only Spanish. */
const BOOK: Record<string, string> = { bread: 'pan', salt: 'sal', water: 'agua', milk: 'leche', rice: 'arroz', fish: 'pescado' }

const letter = story({
  id: 'pl-run-story-list',
  title: 'A list for a shopkeeper abroad',
  blurb: 'You write English. The shopkeeper reads only Spanish. Someone with a word book stands between you.',
  legend: { active: 'being translated', done: 'translated', removed: 'not in the book', found: 'on the counter' },
  inputs: [{ name: 'list', label: `Your list (1 to 4 of: ${Object.keys(BOOK).join(', ')})`, type: 'string', default: 'bread salt water' }],
  random: () => ({ list: [['milk', 'rice'], ['fish', 'salt', 'bread'], ['water', 'tea']][rint(0, 2)].join(' ') }),
  plain: [
    ['write', 'write the list in your own words'],
    ['look', 'look the next word up in the book'],
    ['stop', '    not in the book: stop and say so'],
    ['give', 'hand over the translated list'],
  ],
  play: (t, v) => {
    const list = String(v.list ?? '').toLowerCase().split(/[\s,]+/).filter(Boolean)
    if (list.length < 1 || list.length > 4 || list.some((w) => w.length > 8)) throw new Error('Use 1 to 4 short words.')
    const G = t.grid('list', list.map((w) => [w, '']), { colLabels: ['you wrote', 'they read'] })
    t.step('write', 'You write what you want. The shopkeeper can’t read a word of it yet.')
    for (let i = 0; i < list.length; i++) {
      const word = BOOK[list[i]]
      G.clear()
      for (let k = 0; k < i; k++) G.role(k, 1, 'done')
      if (!word) {
        G.role(i, 0, 'removed')
        t.step('stop', `“${list[i]}” is not in the book. The translator doesn’t guess: the list goes back to you, and nothing is sold.`)
        return
      }
      G.set(i, 1, word)
      G.role(i, 0, 'active').role(i, 1, 'active')
      t.step('look', `“${list[i]}” is “${word}” in the book. Write that beside it.`)
    }
    G.clear()
    for (let k = 0; k < list.length; k++) G.role(k, 1, 'found')
    t.step('give', 'Now the shopkeeper can act on it. You never learned Spanish, and they never learned English.')
  },
})

const SLIPS = ['Express', 'From Pune', 'To Mumbai']
const ticket = story({
  id: 'pl-run-story-ticket',
  title: 'Three slips, one ticket',
  blurb: 'A helper copies the slips onto the ticket in exactly the order you hand them over.',
  legend: { active: 'in the hand', done: 'on the ticket' },
  inputs: [{ name: 'order', label: 'Order of the slips (1, 2 and 3, each once)', type: 'array', default: '3 1 2', maxLen: 3 }],
  random: () => ({ order: ['1 2 3', '2 1 3', '3 2 1', '2 3 1'][rint(0, 3)] }),
  plain: [
    ['start', 'hand over the slips in your order'],
    ['copy', 'copy the next slip onto the next line'],
    ['done', 'no slip left: the ticket is ready'],
  ],
  play: (t, v) => {
    const order = wholes(v.order, 1, 3, 3, 3)
    if (new Set(order).size !== 3) throw new Error('Use 1, 2 and 3, each once.')
    const S = t.grid('slips', [order.map((n) => SLIPS[n - 1])], { label: 'the slips, as you hand them over', dense: true })
    const G = t.grid('ticket', [[''], [''], ['']], { label: 'the ticket', rowLabels: ['line 1', 'line 2', 'line 3'] })
    t.step('start', 'Slip 1 is the train, slip 2 where it starts, slip 3 where it goes. The helper reads none of that.')
    order.forEach((n, i) => {
      S.clear().role(0, i, 'active')
      G.clear()
      G.set(i, 0, SLIPS[n - 1])
      G.role(i, 0, 'active')
      t.step('copy', `The next slip says “${SLIPS[n - 1]}”. It goes on line ${i + 1}, whatever it says.`)
    })
    S.clear()
    G.clear()
    for (let k = 0; k < 3; k++) G.role(k, 0, 'done')
    const right = order.join() === '1,2,3'
    t.step('done', right ? 'A ticket anyone can read, because you handed the slips over in the right order.' : 'Every slip was copied without a mistake, and the ticket is still confusing. The order was yours.')
  },
})

const STRIPS = ['TEA', '...', 'HOT']
const typewriter = story({
  id: 'pl-run-story-typewriter',
  title: 'Three pieces on a typewriter',
  blurb: 'Each piece lands where the last one ended. Only the lever begins a new line.',
  legend: { write: 'just typed', done: 'typed before' },
  inputs: [num('lever', 'Pull the lever after piece', 0, 0, 2)],
  random: () => ({ lever: String(rint(0, 2)) }),
  plain: [
    ['start', 'the tip stands at the top left'],
    ['type', 'type the next piece where the tip stands'],
    ['lever', 'pull the lever: a new line, from the left'],
    ['done', 'read what is on the paper'],
  ],
  play: (t, v) => {
    const lever = whole(v.lever, 0, 2, 'a piece')
    const G = t.grid('paper', [Array(9).fill(''), Array(9).fill('')], { label: 'the paper', rowLabels: ['line 1', 'line 2'], dense: true })
    let r = 0
    let c = 0
    t.step('start', 'Three pieces to type: TEA, three dots, HOT. The tip stands at the top left.')
    STRIPS.forEach((text, i) => {
      for (let y = 0; y < 2; y++) for (let x = 0; x < 9; x++) if (G.rows[y][x] !== '') G.role(y, x, 'done')
      const from = c + 1
      for (const ch of text) {
        G.set(r, c, ch)
        G.role(r, c++, 'write')
      }
      t.step('type', `${text === '...' ? 'The three dots start' : `${text} starts`} at place ${from} of line ${r + 1}. The tip stops right behind.`)
      if (lever === i + 1) {
        G.clear()
        r++
        c = 0
        t.step('lever', 'Pull the lever. The tip jumps to the left end of the next line.')
      }
    })
    G.clear()
    t.step('done', lever ? 'Two lines, because the lever was pulled once.' : 'One line. Three pieces, but nobody pulled the lever.')
  },
})

const STOPS = ['Pune', 'Lonavala', 'Panvel', 'Mumbai']
const bus = story({
  id: 'pl-run-story-stops',
  title: 'A stop crossed out',
  blurb: 'The driver goes down the list. A crossed-out line is passed over, and it can still be read.',
  legend: { active: 'the bus stops', done: 'been there', dim: 'crossed out', removed: 'passed over' },
  inputs: [num('out', 'Cross out stop', 2, 1, 4)],
  random: () => ({ out: String(rint(1, 4)) }),
  plain: [
    ['cross', 'cross the stop out, and write why'],
    ['stop', 'an ordinary line: stop there'],
    ['pass', 'a crossed-out line: drive on'],
    ['done', 'the end of the list'],
  ],
  play: (t, v) => {
    const out = whole(v.out, 1, 4, 'a stop') - 1
    const G = t.grid('list', STOPS.map((s, i) => [s, i === out ? 'road closed' : '']), { label: 'the driver’s list', colLabels: ['stop', 'note'] })
    G.role(out, 0, 'dim').role(out, 1, 'dim')
    t.step('cross', `${STOPS[out]} is crossed out. The note beside it is for people: it says why.`)
    for (let i = 0; i < 4; i++) {
      G.clear().role(out, 0, 'dim').role(out, 1, 'dim')
      for (let k = 0; k < i; k++) if (k !== out) G.role(k, 0, 'done')
      if (i === out) {
        G.role(i, 0, 'removed')
        t.step('pass', `${STOPS[i]} is crossed out. The bus drives on as if the line were not there.`)
      } else {
        G.role(i, 0, 'active')
        t.step('stop', `${STOPS[i]}: the bus stops.`)
      }
    }
    G.clear()
    for (let k = 0; k < 4; k++) G.role(k, 0, k === out ? 'dim' : 'done')
    t.step('done', `Three stops were made. When the road opens again, ${STOPS[out]} is one stroke away, not forgotten.`)
  },
})

const till = story({
  id: 'pl-run-story-change',
  title: 'The wrong change',
  blurb: 'Every step at the till is done carefully. Only one of them is the wrong step.',
  legend: { active: 'the last result', removed: 'wrong', found: 'checked by hand' },
  inputs: [num('paid', 'You pay', 100, 50, 500), num('one', 'First price', 30, 1, 40), num('two', 'Second price', 20, 1, 40)],
  random: () => ({ paid: String(rint(1, 5) * 100), one: String(rint(1, 8) * 5), two: String(rint(1, 8) * 5) }),
  plain: [
    ['start', 'you hand over the money'],
    ['minus', 'take the first price away'],
    ['plus', 'add the second price'],
    ['quiet', 'hand over the change'],
    ['check', 'work it out by hand, and compare'],
  ],
  play: (t, v) => {
    const paid = whole(v.paid, 50, 500, 'an amount')
    const one = whole(v.one, 1, 40, 'a price')
    const two = whole(v.two, 1, 40, 'a price')
    const M = t.array('till', [paid], { label: 'at the till', index: false })
    M.role(0, 'active')
    t.step('start', `You pay ${paid} for two things, at ${one} and ${two}.`)
    M.push(paid - one)
    M.clear()
    M.role(1, 'active')
    t.step('minus', `${paid} − ${one} is ${paid - one}. Right so far.`)
    const said = paid - one + two
    M.push(said)
    M.clear()
    M.role(2, 'active')
    t.step('plus', `${paid - one} + ${two} is ${said}. The sum itself is right. It is the wrong sum.`)
    M.clear()
    t.step('quiet', `You get ${said}. No bell rings, nobody frowns. It looks like any other number.`)
    const H = t.array('hand', [paid - one - two], { label: 'by hand', index: false })
    H.role(0, 'found')
    M.role(2, 'removed')
    t.step('check', `By hand: ${one} + ${two} is ${one + two}, and ${paid} − ${one + two} is ${paid - one - two}. Only this check shows the mistake.`)
  },
})

export const stories: Algorithm[] = [letter, ticket, typewriter, bus, till]
