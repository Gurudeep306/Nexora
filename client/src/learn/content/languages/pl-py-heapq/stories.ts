import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* heapq and bisect, before any code: a pile of cards, a waiting room, a thick book, a post office. */

const pile = story({
  id: 'pl-py-heap-story-desk',
  title: 'The most urgent card on top',
  blurb: 'Keeping the top right is easy while cards come in. Watch what happens when it is taken.',
  legend: { best: 'on top', compare: 'looked at' },
  inputs: [{ name: 'a', label: 'Cards, 1 is most urgent (3 to 6 numbers)', type: 'array', default: '4 7 2 9 5', maxLen: 6 }],
  random: () => ({ a: Array.from({ length: rint(4, 6) }, () => rint(1, 9)).join(' ') }),
  plain: [
    ['first', 'the first card is on top'],
    ['top', 'more urgent than the top: goes on top'],
    ['under', 'not more urgent: somewhere below'],
    ['take', 'the top card is taken'],
    ['look', 'look at all the others for the next one'],
    ['done', 'how many looks was that?'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, 1, 9, 3, 6)
    const P = t.array('cards', [], { label: 'cards on the desk', index: false, capacity: a.length })
    let best = 0
    a.forEach((x, i) => {
      P.clear()
      P.push(x)
      if (!i) {
        P.role(0, 'best')
        t.step('first', `Card ${x}. It is the only one, so it is next.`)
        return
      }
      const up = x < a[best]
      const old = a[best]
      if (up) best = i
      P.role(best, 'best')
      t.step(up ? 'top' : 'under', up ? `Card ${x} is more urgent than ${old}. One look, and it is next.` : `Card ${x} is not more urgent than ${old}. One look, and the top stays.`)
    })
    P.clear()
    P.remove(best)
    const rest = a.filter((_, i) => i !== best)
    t.step('take', `Card ${a[best]} is taken. Which one is next? Nobody has kept track of the others.`, { looks: 0 })
    let m = 0
    rest.forEach((x, i) => {
      if (x < rest[m]) m = i
      P.clear().role(m, 'best')
      if (i !== m) P.role(i, 'compare')
      t.step('look', `Look at ${x}. The most urgent so far is ${rest[m]}.`, { looks: i + 1 })
    })
    P.clear().role(m, 'best')
    t.step('done', `${rest[m]} is next, after ${rest.length} looks. With a thousand cards it would be 999. A little order below the top would save most of them.`, { looks: rest.length })
  },
})

const waiting = story({
  id: 'pl-py-heap-story-room',
  title: 'Colour first, then the ticket',
  blurb: 'Two people with the same colour. The number from the door decides.',
  legend: { active: 'goes in now', compare: 'the same colour', dim: 'has been in' },
  inputs: [{ name: 'p', label: 'Colours: 1 red, 2 yellow, 3 green (4 numbers)', type: 'array', default: '2 1 2 3', maxLen: 4 }],
  random: () => ({ p: Array.from({ length: 4 }, () => rint(1, 3)).join(' ') }),
  plain: [
    ['start', 'everyone has a colour and a ticket'],
    ['colour', 'one has the most urgent colour'],
    ['ticket', 'the same colour: the lower ticket'],
    ['done', 'the room is empty'],
  ],
  play: (t, v) => {
    const p = wholes(v.p, 1, 3, 4, 4)
    const NAME = ['', 'red', 'yellow', 'green']
    const G = t.grid('room', [p.map((x) => NAME[x]), [1, 2, 3, 4]], { label: 'waiting room', rowLabels: ['colour', 'ticket'], colLabels: ['Asha', 'Om', 'Ravi', 'Zoya'] })
    const who = ['Asha', 'Om', 'Ravi', 'Zoya']
    const gone = new Set<number>()
    t.step('start', 'The ticket says who came first. The colour says how urgent it is.')
    for (let k = 0; k < 4; k++) {
      const left = [0, 1, 2, 3].filter((i) => !gone.has(i))
      const top = Math.min(...left.map((i) => p[i]))
      const same = left.filter((i) => p[i] === top)
      G.clear()
      for (const i of gone) G.role(0, i, 'dim').role(1, i, 'dim')
      const now = same[0]
      G.role(same.length > 1 ? 1 : 0, now, 'active')
      if (same.length > 1) G.role(1, same[1], 'compare')
      t.step(same.length > 1 ? 'ticket' : 'colour', same.length > 1 ? `${same.length} people have ${NAME[top]}. Ticket ${now + 1} is the lowest, so ${who[now]} goes in.` : `Only ${who[now]} has ${NAME[top]}. No need to look at the ticket.`)
      gone.add(now)
    }
    G.clear()
    t.step('done', 'Colour and ticket together always give one answer. No two people have the same ticket.')
  },
})

const PAGES = [1, 40, 85, 120, 170, 210, 260, 312]
const book = story({
  id: 'pl-py-heap-story-book',
  title: 'Which chapter is this page in?',
  blurb: 'Open the book in the middle. One look, and half of it is out.',
  legend: { active: 'opened here', dim: 'ruled out', found: 'the chapter' },
  inputs: [num('p', 'Page', 190, 1, 350)],
  random: () => ({ p: String(rint(1, 350)) }),
  plain: [
    ['start', 'the whole book is possible'],
    ['open', 'open it in the middle of what is left'],
    ['back', '    too far: forget this and all after it'],
    ['on', '    not too far: forget all before it'],
    ['done', 'one chapter is left'],
  ],
  play: (t, v) => {
    const p = whole(v.p, 1, 350, 'a page')
    const B = t.array('book', PAGES, { label: 'first page of each chapter', index: false, dense: true })
    let lo = 0
    let hi = PAGES.length
    let looks = 0
    const paint = () => {
      B.clear()
      PAGES.forEach((_, i) => (i < lo || i >= hi) && B.role(i, 'dim'))
    }
    t.step('start', `Page ${p} is in one of ${PAGES.length} chapters. The chapters stand in order, and that is all we need.`, { looks })
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      paint()
      B.role(mid, 'active')
      t.step('open', `Open it here: page ${PAGES[mid]}. Is ${p} before that?`, { looks: ++looks })
      const back = p < PAGES[mid]
      if (back) hi = mid
      else lo = mid
      paint()
      t.step(back ? 'back' : 'on', back ? `Yes. This chapter and all after it are out.` : `No. All chapters before this one are out.`, { looks })
    }
    paint()
    B.role(lo, 'found')
    t.step('done', `Page ${p} is in chapter ${lo + 1}, after ${looks} looks. For 16 chapters it would be 4: twice the book, one look more.`, { looks })
  },
})

const LIMIT = [20, 50, 100]
const PRICE = [5, 10, 20, 40]
const post = story({
  id: 'pl-py-heap-story-post',
  title: 'What does this letter cost?',
  blurb: 'The clerk’s table: limits above, prices below. How many limits has the letter passed?',
  legend: { compare: 'this limit?', dim: 'passed', found: 'the price' },
  inputs: [num('g', 'Weight in grams', 65, 1, 150)],
  random: () => ({ g: String([12, 20, 35, 50, 80, 130][rint(0, 5)]) }),
  plain: [
    ['start', 'put the letter on the scale'],
    ['past', 'heavier than this limit: go on'],
    ['stop', 'not heavier: this is the column'],
    ['last', 'heavier than all: the last column'],
    ['done', 'read the price below'],
  ],
  play: (t, v) => {
    const g = whole(v.g, 1, 150, 'a weight')
    const T = t.grid('table', [[...LIMIT, 'more'], [...PRICE]], { label: 'the table', rowLabels: ['up to', 'price'], colLabels: ['', '', '', ''] })
    t.step('start', `The letter weighs ${g} grams.`, { passed: 0 })
    let i = 0
    while (i < 3 && g > LIMIT[i]) {
      T.clear()
      for (let k = 0; k < i; k++) T.role(0, k, 'dim')
      T.role(0, i, 'compare')
      i++
      t.step('past', `${g} is more than ${LIMIT[i - 1]}. One limit passed.`, { passed: i })
    }
    T.clear()
    for (let k = 0; k < i; k++) T.role(0, k, 'dim')
    T.role(0, i, 'compare')
    t.step(i < 3 ? 'stop' : 'last', i < 3 ? `${g} is not more than ${LIMIT[i]}. Stop here.` : 'All three limits are passed. Only “more” is left.', { passed: i })
    T.role(0, i, null)
    T.role(1, i, 'found')
    t.step('done', `${i} limit${i === 1 ? '' : 's'} passed, so column ${i}, counted from 0: ${PRICE[i]} rupees. A new price needs a new column, not a new rule.`, { passed: i })
  },
})

export const stories: Algorithm[] = [pile, waiting, book, post]
