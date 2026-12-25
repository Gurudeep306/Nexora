import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Functions as values, before any code: the everyday problem of each page,
 * played out. One picture for every language, with the method in plain words
 * beside it.
 */

/** Values: one button in a photo app, and a filter you hand to it. */
const filters = story({
  id: 'pl-fn-story-filters',
  title: 'One button, any filter',
  blurb: 'The button goes through the photos. What happens to each one is up to the filter you give it.',
  legend: { active: 'photo being changed', pick: 'the filter handed over', done: 'finished' },
  inputs: [
    { name: 'photos', label: 'Brightness of the photos (1 to 4 numbers)', type: 'array', default: '30 50 80', maxLen: 4 },
    num('more', 'The first filter adds', 10, 1, 50),
  ],
  random: () => ({ photos: rarr(rint(2, 4), 2, 90).join(' '), more: String(rint(1, 4) * 10) }),
  plain: [
    ['start', 'photos, and one button for all'],
    ['give', 'give the button a filter'],
    ['apply', '  each photo: do what it says'],
    ['done', 'the button never changed'],
  ],
  play: (t, v) => {
    const photos = wholes(v.photos, 0, 99, 1, 4)
    const more = whole(v.more, 1, 50, 'a number to add')
    const cards: [string, string, (x: number) => number][] = [
      [`+${more}`, `“make it brighter by ${more}”`, (x) => x + more],
      ['÷2', '“half as bright”', (x) => Math.floor(x / 2)],
    ]
    const P = t.array('photos', photos, { label: 'the photos, and how bright they are', index: false })
    const F = t.array('filter', [''], { label: 'the filter', index: false, inline: true })
    t.step('start', 'The app has one button: “Apply to all”. It knows how to go from photo to photo, and nothing about filters.')
    const now = [...photos]
    cards.forEach(([short, long, f], c) => {
      P.clear()
      F.clear()
      F.set(0, short)
      F.role(0, 'pick')
      t.step('give', c === 0 ? `You hand over a filter: ${long}. Nothing has happened to a photo yet.` : `The same button, another filter: ${long}. Nobody had to build a second button.`)
      now.forEach((x, i) => {
        P.clear()
        for (let k = 0; k < i; k++) P.role(k, 'done')
        now[i] = f(x)
        P.set(i, now[i])
        P.role(i, 'active')
        t.step('apply', `Photo ${i + 1}: the button asks the filter what becomes of ${x}. Answer: ${now[i]}.`)
      })
    })
    P.clear()
    F.clear()
    t.step('done', 'The button does the walking, the filter does the changing. Next year’s filters will work with it too.')
  },
})

/** Lambdas: a helper who can line people up, and a rule said on the spot. */
const line = story({
  id: 'pl-fn-story-line',
  title: 'Line up, by what?',
  blurb: 'The helper can put children in a line. Only you know what decides who comes first.',
  legend: { compare: 'who comes first?', write: 'changed places', dim: 'does not count now' },
  inputs: [
    { name: 'ages', label: 'Ages (3 numbers)', type: 'array', default: '9 7 8', maxLen: 3 },
    { name: 'heights', label: 'Heights in cm (3 numbers)', type: 'array', default: '128 131 122', maxLen: 3 },
  ],
  random: () => ({ ages: rarr(3, 5, 12).join(' '), heights: rarr(3, 105, 150).join(' ') }),
  plain: [
    ['start', 'three children, one helper'],
    ['rule', 'say the rule: one short sentence'],
    ['ask', '  two neighbours: who is first?'],
    ['swap', '  wrong way round? change places'],
    ['done', 'same helper, another rule'],
  ],
  play: (t, v) => {
    const ages = wholes(v.ages, 1, 99, 3, 3)
    const heights = wholes(v.heights, 50, 220, 3, 3)
    const kids = ages.map((a, i) => [a, heights[i]])
    const G = t.grid('kids', [kids.map((k) => k[0]), kids.map((k) => k[1])], { label: 'the line, one child per column', rowLabels: ['age', 'cm'] })
    const paint = (r: number) => {
      G.clear()
      for (let c = 0; c < 3; c++) {
        G.set(0, c, kids[c][0])
        G.set(1, c, kids[c][1])
        G.role(1 - r, c, 'dim')
      }
    }
    t.step('start', 'The helper knows how to line people up: ask about two neighbours, change places, go on. But by what?')
    for (const r of [0, 1]) {
      paint(r)
      t.step('rule', r === 0 ? 'You say it in a few words: “the younger one first”. You don’t write it down or give it a name.' : 'Now you want something else: “the smaller one first”. The helper starts again, in just the same way.')
      for (const i of [0, 1, 0]) {
        const [a, b] = [kids[i][r], kids[i + 1][r]]
        paint(r)
        G.role(r, i, 'compare').role(r, i + 1, 'compare')
        t.step('ask', `${a} or ${b}: who comes first? Your rule answers: ${a <= b ? `${a}. They stay.` : `${b}.`}`)
        if (a > b) {
          ;[kids[i], kids[i + 1]] = [kids[i + 1], kids[i]]
          paint(r)
          G.role(r, i, 'write')
          t.step('swap', `So they change places. ${b} stands in front of ${a}.`)
        }
      }
    }
    G.clear()
    t.step('done', 'The long part, lining up, was there already. You only said the short part, and only where you needed it.')
  },
})

/** Capture: two gates, two hand counters. */
const gates = story({
  id: 'pl-fn-story-gates',
  title: 'A counter for each gate',
  blurb: 'Two people count visitors with a click counter in the hand. Each counter remembers its own number.',
  legend: { active: 'click', dim: 'nobody touches it' },
  inputs: [{ name: 'came', label: 'Gate of each visitor (1 or 2)', type: 'array', default: '1 1 2 1', maxLen: 6 }],
  random: () => ({ came: rarr(rint(4, 6), 1, 2).join(' ') }),
  plain: [
    ['one', 'gate 1 gets a counter: 0'],
    ['two', 'gate 2 gets its own: 0'],
    ['click', 'a visitor: click at that gate'],
    ['done', 'each counter knows its gate'],
  ],
  play: (t, v) => {
    const came = wholes(v.came, 1, 2, 1, 6)
    const n = [0, 0]
    const G = t.array('counters', [0, ''], { label: 'the counters at gate 1 and gate 2', index: false })
    G.role(0, 'active')
    t.step('one', 'The guard at gate 1 is given a counter. It says 0. The person who handed it out goes home.')
    G.set(1, 0)
    G.clear()
    G.role(1, 'active').role(0, 'dim')
    t.step('two', 'The guard at gate 2 gets one of the same kind, with a 0 of its own.')
    came.forEach((g, k) => {
      const i = g - 1
      if (k === came.indexOf(2) && n[0] > 0) t.ask({ q: 'The first visitor at gate 2. What does the counter there say?', answer: '1', wrong: [String(n[0] + 1), '0'] })
      n[i]++
      G.set(i, n[i])
      G.clear()
      G.role(i, 'active').role(1 - i, 'dim')
      t.step('click', `A visitor at gate ${g}. Click: ${n[i] - 1} becomes ${n[i]}. The other counter stays at ${n[1 - i]}.`)
    })
    G.clear()
    t.step('done', `Gate 1: ${n[0]}. Gate 2: ${n[1]}. The guards remember nothing. The number travels with the counter.`)
  },
})

/** Binding: a note that points to the board, and a note with the price on it. */
const board = story({
  id: 'pl-fn-story-board',
  title: 'See the board, or write it down?',
  blurb: 'Two notes about the price of a lunch. Then the price changes.',
  legend: { write: 'new', active: 'read now', pick: 'the board' },
  inputs: [num('first', 'Price in the morning', 10, 1, 99), num('later', 'Price at noon', 20, 1, 99)],
  random: () => ({ first: String(rint(1, 5) * 10), later: String(rint(6, 9) * 10) }),
  plain: [
    ['board', 'the price is on the board'],
    ['point', 'note 1: “see the board”'],
    ['copy', 'note 2: the price, written down'],
    ['change', 'the board gets a new price'],
    ['read', 'now read both notes'],
    ['done', 'the way to it, or a copy'],
  ],
  play: (t, v) => {
    const a = whole(v.first, 1, 99, 'a price')
    const b = whole(v.later, 1, 99, 'a price')
    const B = t.array('board', [a], { label: 'the board', index: false, inline: true })
    const N = t.array('notes', ['', ''], { label: 'note 1 and note 2', index: false })
    B.role(0, 'write')
    t.step('board', `Morning. The board in the canteen says ${a}.`)
    B.clear()
    N.set(0, '↑')
    N.role(0, 'write')
    t.step('point', 'Note 1 only says “see the board”. There is no number on it.')
    N.clear()
    N.set(1, a)
    N.role(1, 'write')
    t.step('copy', `On note 2 somebody writes the price down: ${a}.`)
    N.clear()
    B.set(0, b)
    B.role(0, 'write')
    t.step('change', `Noon. The board now says ${b}. Nobody touches the notes.`)
    if (a !== b) t.ask({ q: 'You follow note 1. What do you pay?', answer: String(b), wrong: [String(a), String(a + b)] })
    B.clear()
    B.role(0, 'pick')
    N.role(0, 'active')
    t.step('read', `Note 1 sends you to the board, and you look now: ${b}.`)
    B.clear()
    N.clear()
    N.role(1, 'active')
    t.step('read', `Note 2 has its own number: ${a}. ${a === b ? 'The price is the same, so you see no difference.' : 'It knows nothing about noon.'}`)
    N.clear()
    t.step('done', 'Neither note is wrong. One gives you the price of today, the other the price of that morning.')
  },
})

/** Higher: a pile of tickets and three helpers with one small job each. */
const tickets = story({
  id: 'pl-fn-story-tickets',
  title: 'What did the bus cost?',
  blurb: 'A pile of receipts from a trip. One helper picks, one copies the price, one adds up.',
  legend: { active: 'in hand', done: 'passed on', removed: 'put aside', write: 'written' },
  inputs: [{ name: 'prices', label: 'Prices of bus, tea, bus, tea', type: 'array', default: '20 15 30 10', maxLen: 4 }],
  random: () => ({ prices: rarr(4, 5, 60).join(' ') }),
  plain: [
    ['start', 'how much went on the bus?'],
    ['keep', 'helper 1: bus? pass it on'],
    ['aside', '          tea? put it aside'],
    ['copy', 'helper 2: write only the price'],
    ['add', 'helper 3: add it to the total'],
    ['done', 'one number is left'],
  ],
  play: (t, v) => {
    const p = wholes(v.prices, 0, 999, 1, 4)
    const kind = p.map((_, i) => (i % 2 ? 'tea' : 'bus'))
    const G = t.grid('pile', [kind, p], { label: 'the receipts', rowLabels: ['what', 'price'] })
    t.step('start', 'Doing it all in one go is easy to get wrong. So three helpers take one small job each.')
    const kept: number[] = []
    kind.forEach((k, i) => {
      G.clear()
      for (let c = 0; c < i; c++) if (c % 2 === 0) G.role(0, c, 'done')
      if (k === 'bus') {
        kept.push(p[i])
        G.role(0, i, 'active')
        t.step('keep', 'Helper 1 sees “bus” and passes it on.')
      } else {
        G.role(0, i, 'removed')
        t.step('aside', 'Helper 1 sees “tea” and puts it aside. The others will never see it.')
      }
    })
    G.clear()
    const L = t.array('list', kept.map(() => ''), { label: 'helper 2 writes', index: false })
    kept.forEach((x, k) => {
      G.clear()
      G.role(1, k * 2, 'active')
      L.set(k, x)
      L.clear()
      t.step('copy', `Helper 2 writes down ${x}, without the date, the shop or the number of the bus.`)
    })
    G.clear()
    const T = t.array('total', [0], { label: 'helper 3 adds', index: false, inline: true })
    let sum = 0
    kept.forEach((x, k) => {
      const was = sum
      sum += x
      L.clear()
      L.role(k, 'active')
      T.set(0, sum)
      t.step('add', `Helper 3: ${was} and ${x} make ${sum}.`)
    })
    L.clear()
    t.step('done', `${sum} for the bus. Want the tea instead? Tell helper 1, and the other two go on as before.`)
  },
})

export const stories: Algorithm[] = [filters, line, gates, board, tickets]
