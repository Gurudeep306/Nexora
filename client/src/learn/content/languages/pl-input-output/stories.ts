import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Input and output, before any code: the everyday problem of each page, played
 * out. One picture for every language, with the method in plain words beside it.
 */

const wordsOf = (v: unknown, min: number, max: number, longest: number) => {
  const a = String(v ?? '').split(/[\s,]+/).filter(Boolean)
  if (a.length < min || a.length > max || a.some((w) => w.length > longest)) throw new Error(`Use ${min} to ${max} words of at most ${longest} letters.`)
  return a
}

const machine = story({
  id: 'pl-io-story-machine',
  title: 'The ticket machine at the station',
  blurb: 'The machine never changes. What the traveller presses does.',
  legend: { active: 'pressed now', write: 'printed', done: 'gone' },
  inputs: [{ name: 'cities', label: 'Where they want to go (1 to 4 cities)', type: 'string', default: 'Pune Goa Delhi' }],
  random: () => ({ cities: [['Agra', 'Pune'], ['Goa', 'Goa', 'Surat'], ['Delhi']][rint(0, 2)].join(' ') }),
  plain: [
    ['wait', 'ask “Where to?”, and wait'],
    ['press', 'someone presses a city: remember it'],
    ['print', 'print a ticket with that city'],
    ['done', 'nobody is waiting: ask all the same'],
  ],
  play: (t, v) => {
    const cities = wordsOf(v.cities, 1, 4, 9)
    const G = t.grid('day', cities.map(() => ['', '']), { colLabels: ['pressed', 'ticket says'], rowLabels: cities.map((_, i) => `person ${i + 1}`) })
    cities.forEach((c, i) => {
      if (!i) t.step('wait', '“Where to?” The machine stands still. It is not broken: it waits for a person.')
      G.clear()
      for (let k = 0; k < i; k++) G.role(k, 1, 'done')
      G.set(i, 0, c)
      G.role(i, 0, 'active')
      t.step('press', `Person ${i + 1} presses ${c}. The machine could not know that before.`)
      G.set(i, 1, `to ${c}`)
      G.role(i, 1, 'write')
      t.step('print', `It prints a ticket to ${c}, and asks again.`)
    })
    G.clear()
    t.step('done', `${cities.length} ${cities.length === 1 ? 'person' : 'people'}, one machine. Nobody opened it to put a city in.`)
  },
})

const clerk = story({
  id: 'pl-io-story-clerk',
  title: 'The clerk copies a form',
  blurb: 'One long strip of keys came in. A mark shows where each line ends.',
  legend: { active: 'being copied', done: 'copied', removed: 'the end of a line' },
  inputs: [{ name: 'name', label: 'First name and surname (up to 5 letters each)', type: 'string', default: 'Asha Rao' }],
  random: () => ({ name: ['Ravi Das', 'Om Shah', 'Meena Pal'][rint(0, 2)] }),
  plain: [
    ['strip', 'the keys arrive in one long strip'],
    ['copy', 'copy up to the next mark'],
    ['mark', 'the mark ends the line: don’t copy it'],
    ['done', 'each line has its own place now'],
  ],
  play: (t, v) => {
    const names = wordsOf(v.name, 2, 2, 5)
    const strip = names.flatMap((n) => [...n, '⏎'])
    const S = t.array('strip', strip, { label: 'the keys, as they came in', index: false, dense: true })
    const G = t.grid('form', [[''], ['']], { rowLabels: ['first name', 'surname'] })
    t.step('strip', 'Someone typed two lines, with Enter after each. The clerk sees one strip, and ⏎ where Enter was pressed.')
    let at = 0
    names.forEach((n, r) => {
      S.clear()
      for (let k = 0; k < at; k++) S.role(k, 'done')
      for (let k = 0; k < n.length; k++) S.role(at + k, 'active')
      G.set(r, 0, n)
      G.clear().role(r, 0, 'active')
      t.step('copy', `${r ? 'Go on where the last look stopped' : 'Start at the left'}. Copy up to the mark: ${n}.`)
      at += n.length
      S.role(at, 'removed')
      t.step('mark', 'The mark only says that the line is over. It is not a letter of the name.')
      at++
    })
    S.clear()
    G.clear()
    t.step('done', 'Two looks, two lines, each in its own place. The clerk never had to know how long a name is.')
  },
})

const NAMES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const phone = story({
  id: 'pl-io-story-phone',
  title: 'Two weights over the phone',
  blurb: 'Your friend hears single digits. A pause tells them that a number is over.',
  legend: { active: 'heard now', write: 'the number so far', found: 'added' },
  inputs: [num('a', 'First weight', 12, 1, 99), num('b', 'Second weight', 30, 1, 99)],
  random: () => ({ a: String(rint(5, 99)), b: String(rint(5, 99)) }),
  plain: [
    ['start', 'the phone rings, the paper is empty'],
    ['digit', 'a digit: ten times the old, plus the new'],
    ['pause', 'a pause: this number is finished'],
    ['add', 'now there are two weights to add'],
  ],
  play: (t, v) => {
    const n = [whole(v.a, 1, 99, 'a weight'), whole(v.b, 1, 99, 'a weight')]
    const heard = [...String(n[0]), 'pause', ...String(n[1])]
    const H = t.array('heard', heard.map(() => ''), { label: 'what is heard', index: false })
    const G = t.grid('paper', [[''], ['']], { rowLabels: ['weight 1', 'weight 2'] })
    t.step('start', 'You read the scale aloud, one digit after another.')
    let r = 0
    let now = 0
    heard.forEach((x, i) => {
      H.set(i, x)
      H.clear()
      H.role(i, 'active')
      if (x === 'pause') {
        G.clear()
        t.step('pause', `A pause. So the first weight is ${now}, and the next digit begins a new number.`)
        r = 1
        now = 0
        return
      }
      const old = now
      now = now * 10 + Number(x)
      G.set(r, 0, now)
      G.clear().role(r, 0, 'write')
      t.step('digit', old ? `“${NAMES[Number(x)]}”. The ${old} moves up to the tens: ${old * 10} + ${x} is ${now}.` : `“${NAMES[Number(x)]}”. So far the number is ${now}.`)
    })
    H.clear()
    G.clear().role(0, 0, 'found').role(1, 0, 'found')
    t.step('add', `${n[0]} + ${n[1]} is ${n[0] + n[1]}. The sounds could not be added. The two numbers can.`)
  },
})

const bill = story({
  id: 'pl-io-story-bill',
  title: 'A bill on squared paper',
  blurb: 'One digit in each square, and the last digit always in the last square.',
  legend: { active: 'the longest', write: 'written now', done: 'written' },
  inputs: [{ name: 'prices', label: 'Prices (2 to 4 numbers, up to 9999)', type: 'array', default: '7 42 365', maxLen: 4 }],
  random: () => ({ prices: [rint(1, 9), rint(10, 99), rint(100, 9999)].join(' ') }),
  plain: [
    ['wide', 'find the longest price: that many squares'],
    ['write', 'write the next one, last digit at the right'],
    ['done', 'ones stand under ones'],
  ],
  play: (t, v) => {
    const prices = wholes(v.prices, 0, 9999, 2, 4)
    const width = Math.max(...prices.map((p) => String(p).length))
    const G = t.grid('paper', prices.map(() => Array(width).fill('')), { label: 'the bill', dense: true })
    t.step('wide', `The longest price is ${Math.max(...prices)}. It needs ${width} square${width === 1 ? '' : 's'}, so every line gets ${width}.`)
    prices.forEach((p, r) => {
      const d = String(p)
      const free = width - d.length
      G.clear()
      for (let y = 0; y < r; y++) for (let x = 0; x < width; x++) if (G.rows[y][x] !== '') G.role(y, x, 'done')
      ;[...d].forEach((c, k) => (G.set(r, free + k, c), G.role(r, free + k, 'write')))
      t.step('write', free ? `${p} has ${d.length} digit${d.length === 1 ? '' : 's'}. Leave ${free} square${free === 1 ? '' : 's'} empty, then write it.` : `${p} fills the whole line.`)
    })
    G.clear()
    for (let r = 0; r < prices.length; r++) G.role(r, width - 1, 'done')
    t.step('done', `The last digits stand in one column, so anyone can add them up: ${prices.reduce((a, b) => a + b, 0)}.`)
  },
})

const bricks = story({
  id: 'pl-io-story-bricks',
  title: 'Bricks across the road',
  blurb: 'The bricks weigh nothing in this story. Only the walking takes time.',
  legend: { active: 'on the cart', found: 'on the other side' },
  inputs: [num('bricks', 'Bricks', 10, 1, 20), num('cart', 'The cart holds', 4, 1, 10)],
  random: () => ({ bricks: String(rint(6, 20)), cart: String(rint(3, 8)) }),
  plain: [
    ['start', 'all bricks lie on this side'],
    ['load', 'fill the cart'],
    ['walk', 'walk across once, and empty it'],
    ['last', 'the last load may be half empty: go anyway'],
    ['done', 'count the trips'],
  ],
  play: (t, v) => {
    const bricks = whole(v.bricks, 1, 20, 'a number of bricks')
    const cart = whole(v.cart, 1, 10, 'a number')
    if (bricks / cart > 7) throw new Error('That is more than 7 trips. Take fewer bricks or a larger cart.')
    const G = t.grid('road', [[bricks, 0, 0]], { colLabels: ['here', 'cart', 'there'], label: 'bricks' })
    let here = bricks
    let there = 0
    let trips = 0
    t.step('start', `${bricks} bricks. With your hands, one at a time, that is ${bricks} trip${bricks === 1 ? '' : 's'}.`, { trips })
    while (here > 0) {
      const load = Math.min(cart, here)
      here -= load
      G.set(0, 0, here)
      G.set(0, 1, load)
      G.clear().role(0, 1, 'active')
      if (load < cart) t.step('last', `Only ${load} left for the cart. Don’t wait for more: what stays on the cart never arrives.`, { trips })
      else t.step('load', `Put ${load} on the cart. That is done standing still.`, { trips })
      there += load
      trips++
      G.set(0, 1, 0)
      G.set(0, 2, there)
      G.clear().role(0, 2, 'found')
      t.step('walk', `Walk across. ${there} of ${bricks} are there after ${trips} trip${trips === 1 ? '' : 's'}.`, { trips })
    }
    t.step('done', trips < bricks ? `${trips} trip${trips === 1 ? '' : 's'} and not ${bricks}. The same bricks, and far less walking.` : `${trips} trip${trips === 1 ? '' : 's'}: the cart saved nothing here. It pays off only when there is a lot to carry.`, { trips })
  },
})

export const stories: Algorithm[] = [machine, clerk, phone, bill, bricks]
