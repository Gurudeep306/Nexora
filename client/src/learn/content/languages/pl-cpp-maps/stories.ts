import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Maps and sets, before any code: the everyday problem of each page, played out. */

const BOOK = ['Ali', 'Ben', 'Eva', 'Joe', 'Mia', 'Raj', 'Zoe']

/** Open in the middle, forget a half. */
const phone = story({
  id: 'pl-cpp-map-story-phone',
  title: 'One name in the phone book',
  blurb: 'Open the book in the middle. One look, and half of the names are out.',
  legend: { active: 'this page', dim: 'ruled out', pick: 'found' },
  inputs: [num('who', 'Look for name number', 5, 1, 7)],
  random: () => ({ who: String(rint(1, 7)) }),
  plain: [
    ['start', 'the names are in order'],
    ['open', 'open what is left in the middle'],
    ['before', '    your name is earlier: forget the rest'],
    ['after', '    your name is later: forget what was'],
    ['found', '    this is the name: read the number'],
  ],
  play: (t, v) => {
    const who = whole(v.who, 1, 7, 'a name')
    const name = BOOK[who - 1]
    const B = t.array('book', BOOK.map((x) => x[0]), { label: 'the phone book, by first letter', index: false, dense: true })
    t.step('start', `You need ${name}’s number. Seven names, from A to Z.`)
    let [lo, hi, looks] = [0, 6, 0]
    const paint = () => {
      B.clear()
      for (let k = 0; k < 7; k++) if (k < lo || k > hi) B.role(k, 'dim')
    }
    for (;;) {
      const mid = (lo + hi) >> 1
      looks++
      paint()
      B.role(mid, 'active')
      t.step('open', `Open it in the middle of what is left: ${BOOK[mid]}.`)
      if (mid === who - 1) {
        paint()
        B.role(mid, 'pick')
        t.step('found', `That is it, after ${looks} look${looks === 1 ? '' : 's'}. The number stands beside the name.`)
        return
      }
      const early = who - 1 < mid
      if (early) hi = mid - 1
      else lo = mid + 1
      paint()
      t.step(early ? 'before' : 'after', `${name} comes ${early ? 'before' : 'after'} ${BOOK[mid]}. ${BOOK[mid]} and all names ${early ? 'after' : 'before'} it are out.`)
    }
  },
})

/** A line is made for a new name. */
const votes = story({
  id: 'pl-cpp-map-story-votes',
  title: 'Counting votes on a sheet',
  blurb: 'Known name: add a stroke. New name: write it down first.',
  legend: { new: 'a new line', active: 'one stroke more' },
  inputs: [{ name: 'votes', label: 'Votes (Om, Ali or Zoe, up to 6)', type: 'string', default: 'Zoe Om Zoe Ali Zoe' }],
  random: () => ({ votes: Array.from({ length: 5 }, () => ['Om', 'Ali', 'Zoe'][rint(0, 2)]).join(' ') }),
  plain: [
    ['start', 'the sheet is empty'],
    ['line', 'a new name: write it down, with 0'],
    ['stroke', 'add one stroke to its line'],
    ['done', 'no vote left: read the sheet'],
  ],
  play: (t, v) => {
    const said = String(v.votes ?? '').split(/[\s,]+/).filter(Boolean)
    if (!said.length || said.length > 6 || said.some((n) => !['Om', 'Ali', 'Zoe'].includes(n))) throw new Error('Use one to six votes for Om, Ali or Zoe.')
    const G = t.grid('sheet', [['', '', ''], ['', '', '']], { label: 'the sheet', rowLabels: ['name', 'strokes'] })
    const names: string[] = []
    const strokes: number[] = []
    t.step('start', `${said.length} vote${said.length === 1 ? '' : 's'} will be read out. No name is on the sheet yet.`)
    for (const n of said) {
      G.clear()
      let i = names.indexOf(n)
      if (i < 0) {
        i = names.push(n) - 1
        strokes.push(0)
        G.set(0, i, n)
        G.set(1, i, 0)
        G.role(0, i, 'new')
        t.step('line', `“${n}”. This name is not on the sheet. Write it down, with no stroke yet.`)
        G.clear()
      }
      const now = ++strokes[i]
      G.set(1, i, now)
      G.role(1, i, 'active')
      t.step('stroke', `One stroke for ${n}. That makes ${now}.`)
    }
    G.clear()
    t.step('done', `All votes are read, and ${names.length === 1 ? 'one name is' : `${names.length} names are`} on the sheet. Nobody had to list them beforehand.`)
  },
})

/** A list in order that refuses repeats. */
const guests = story({
  id: 'pl-cpp-map-story-guests',
  title: 'The guest list',
  blurb: 'Every name goes to its place in the alphabet. A name that is there already is not written again.',
  legend: { new: 'just written', compare: 'there already', pick: 'the next one' },
  inputs: [{ name: 'calls', label: 'Who calls (up to 6 of Ben, Eva, Joe, Mia, Zoe)', type: 'string', default: 'Mia Ben Zoe Mia Eva' }],
  random: () => ({ calls: Array.from({ length: 5 }, () => ['Ben', 'Eva', 'Joe', 'Mia', 'Zoe'][rint(0, 4)]).join(' ') }),
  plain: [
    ['start', 'the list is empty'],
    ['write', 'new name: put it in its place'],
    ['known', 'known name: change nothing'],
    ['next', 'who comes first from K on?'],
  ],
  play: (t, v) => {
    const calls = String(v.calls ?? '').split(/[\s,]+/).filter(Boolean)
    if (!calls.length || calls.length > 6 || calls.some((n) => !['Ben', 'Eva', 'Joe', 'Mia', 'Zoe'].includes(n))) throw new Error('Use one to six of the names Ben, Eva, Joe, Mia, Zoe.')
    const L = t.array('list', [], { label: 'the guest list', capacity: 5, index: false })
    t.step('start', 'The phone rings. People say that they are coming.')
    for (const n of calls) {
      L.clear()
      const at = L.values().indexOf(n)
      if (at >= 0) {
        L.role(at, 'compare')
        t.step('known', `${n} calls again. The name is on the list already, so nothing is written.`)
        continue
      }
      let i = L.values().findIndex((x) => String(x) > n)
      if (i < 0) i = L.length
      L.insert(i, n)
      L.role(i, 'new')
      t.step('write', `${n} is new, and goes to the place the alphabet gives.`)
    }
    L.clear()
    const i = L.values().findIndex((x) => String(x) >= 'K')
    if (i >= 0) L.role(i, 'pick')
    t.step('next', i < 0 ? 'Who is the first from K on? Nobody: the list ends before that.' : `Who is the first from K on? ${L.get(i)}. The order answers that at once.`)
  },
})

/** The ticket says which hook. */
const coats = story({
  id: 'pl-cpp-map-story-coats',
  title: 'Straight to the hook',
  blurb: 'Five hooks. Divide the ticket by 5, and the rest says which one.',
  legend: { new: 'just hung up', active: 'looking here', found: 'your coat' },
  inputs: [num('mine', 'Your ticket', 23, 10, 99)],
  random: () => ({ mine: String(rint(10, 99)) }),
  plain: [
    ['hang', 'ticket ÷ 5, take the rest: that hook'],
    ['go', 'later: the same sum, the same hook'],
    ['look', 'look only at the coats there'],
  ],
  play: (t, v) => {
    const mine = whole(v.mine, 10, 99, 'a ticket')
    const others = [12, 18, 31].filter((x) => x !== mine)
    const coats = [...others, mine]
    const most = Math.max(...[0, 1, 2, 3, 4].map((h) => coats.filter((x) => x % 5 === h).length))
    const H = t.grid('hooks', Array.from({ length: most }, () => ['', '', '', '', '']), { label: 'the hooks', colLabels: ['0', '1', '2', '3', '4'] })
    const at = [0, 0, 0, 0, 0]
    for (const x of coats) {
      const h = x % 5
      H.clear()
      H.set(at[h], h, x)
      H.role(at[h]++, h, 'new')
      t.step('hang', `${x === mine ? 'Your coat' : 'A coat'}, ticket ${x}. ${x} divided by 5 leaves ${h}: hook ${h}.`)
    }
    const h = mine % 5
    H.clear()
    H.role(0, h, 'active')
    t.step('go', `You come back with ticket ${mine}. The same sum gives ${h} again. Go straight to hook ${h}.`)
    H.clear()
    H.role(at[h] - 1, h, 'found')
    t.step('look', at[h] === 1 ? 'One coat hangs there, and it is yours. Nobody looked at the others.' : `${at[h]} coats share this hook. Compare their tickets, and here is yours. The other hooks were never looked at.`)
  },
})

/** Row first, seat second. */
const tickets = story({
  id: 'pl-cpp-map-story-tickets',
  title: 'Which ticket comes first?',
  blurb: 'Row first. Only when the rows are equal, look at the seat.',
  legend: { compare: 'being compared', pick: 'comes first' },
  inputs: [num('row', 'Your row', 4, 1, 9), num('seat', 'Your seat', 7, 1, 9)],
  random: () => ({ row: String(rint(3, 5)), seat: String(rint(1, 9)) }),
  plain: [
    ['start', 'two tickets side by side'],
    ['row', 'compare the rows'],
    ['seat', '    equal rows: compare the seats'],
    ['first', 'the smaller one comes first'],
    ['same', 'neither is smaller: the same place'],
  ],
  play: (t, v) => {
    const me = [whole(v.row, 1, 9, 'a row'), whole(v.seat, 1, 9, 'a seat')]
    const her = [4, 2]
    const G = t.grid('tickets', [me, her], { label: 'two tickets', rowLabels: ['yours', 'Zoe’s'], colLabels: ['row', 'seat'] })
    t.step('start', `Yours says row ${me[0]}, seat ${me[1]}. Zoe’s says row 4, seat 2.`)
    for (const c of [0, 1]) {
      G.clear()
      G.role(0, c, 'compare')
      G.role(1, c, 'compare')
      const what = c ? 'seat' : 'row'
      const equal = me[c] === her[c]
      t.step(what, `${c ? 'Seat' : 'Row'} ${me[c]} against ${what} ${her[c]}. ${equal ? (c ? 'Equal again.' : 'Equal, so the rows settle nothing.') : `They differ, and that settles it${c ? '.' : '. The seats don’t matter.'}`}`)
      if (equal) continue
      const mine = me[c] < her[c]
      G.clear()
      G.role(mine ? 0 : 1, c, 'pick')
      t.step('first', `${mine ? 'Your ticket' : 'Zoe’s ticket'} comes first.`)
      return
    }
    G.clear()
    t.step('same', 'Neither comes before the other. By this rule they are the same place.')
  },
})

export const stories: Algorithm[] = [phone, votes, guests, coats, tickets]
