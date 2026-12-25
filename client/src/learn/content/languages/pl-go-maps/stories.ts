import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { typed } from '../own'

/* Maps, before any code: a price list, boxes for words, cards in a box, a photocopy. */

const PRICES: [string, number][] = [['tea', 20], ['jam', 0], ['oil', 90]]

const price = story({
  id: 'pl-go-mp-story-price',
  title: 'What does it cost?',
  blurb: 'The shopkeeper says two things: the price, and whether it is sold here at all.',
  legend: { compare: 'looking here', pick: 'found' },
  inputs: [{ name: 'thing', label: 'You ask for (tea, jam, oil or something else)', type: 'string', default: 'jam' }],
  random: () => ({ thing: ['tea', 'jam', 'oil', 'egg'][rint(0, 3)] }),
  plain: [
    ['start', 'the price list hangs on the wall'],
    ['look', 'look for the name'],
    ['yes', 'found: “sold here”, and the price'],
    ['no', 'not found: “we don’t sell that”'],
  ],
  play: (t, v) => {
    const thing = typed(v.thing, /^[a-z]{1,8}$/i, 'Type one word, such as jam or egg.').toLowerCase()
    const G = t.grid('list', [PRICES.map(([n]) => n), PRICES.map(([, p]) => p)], { label: 'price list', rowLabels: ['name', 'price'], colLabels: ['', '', ''] })
    t.step('start', `Jam is free today, so its price is 0. You ask for ${thing}.`)
    const at = PRICES.findIndex(([n]) => n === thing)
    if (at >= 0) {
      G.role(0, at, 'compare')
      t.step('look', `Is ${thing} on the list? Yes, here.`)
      G.clear()
      G.role(1, at, 'pick')
      t.step('yes', PRICES[at][1] ? `“We sell that. It costs ${PRICES[at][1]}.”` : '“We sell that. It costs 0.” You may take it: it is really free.')
    } else {
      t.step('look', `Is ${thing} on the list? No name fits.`)
      t.step('no', `“We don’t sell that.” Had we heard only “0”, we would think that ${thing} is free.`)
    }
  },
})

const boxes = story({
  id: 'pl-go-mp-story-boxes',
  title: 'A box for each length',
  blurb: 'If there is no box yet, act as if there were an empty one.',
  legend: { active: 'the word in the hand', write: 'just put in' },
  inputs: [{ name: 'words', label: 'Words (2 to 5, up to 3 letters each)', type: 'string', default: 'tea go egg up oil' }],
  random: () => ({ words: ['tea go egg up oil', 'a we cat I sun', 'red to blu'][rint(0, 2)] }),
  plain: [
    ['start', 'words on the table, no box yet'],
    ['take', 'take a word and count its letters'],
    ['put', 'put it into the box of that length'],
    ['done', 'no word left'],
  ],
  play: (t, v) => {
    const words = typed(v.words, /^[a-z]{1,3}( [a-z]{1,3}){1,4}$/i, 'Type 2 to 5 short words with spaces between them.').split(' ')
    const W = t.array('words', words, { label: 'words', index: false })
    const at: Record<number, ReturnType<typeof t.array>> = {}
    t.step('start', `${words.length} words, and no box on the shelf.`)
    words.forEach((w, i) => {
      const n = w.length
      const s = n === 1 ? '' : 's'
      W.clear()
      for (let k = 0; k < i; k++) W.role(k, 'dim')
      W.role(i, 'active')
      for (const b of Object.values(at)) b.clear()
      t.step('take', at[n] ? `${w} has ${n} letter${s}. There is a box for that.` : `${w} has ${n} letter${s}. No box yet: that is as good as an empty one.`)
      const fresh = !at[n]
      if (fresh) at[n] = t.array(`box${n}`, [w], { label: `box ${n}`, index: false, inline: true })
      else at[n].push(w)
      at[n].role(at[n].length - 1, 'write')
      W.role(i, 'dim')
      t.step('put', fresh ? `${w} goes in, and box ${n} goes on the shelf.` : `${w} goes in, behind the others.`)
    })
    for (const b of Object.values(at)) b.clear()
    t.step('done', 'Every word took the same two steps. Nobody prepared a box beforehand.')
  },
})

const NAMES = ['mia', 'om', 'ali', 'eva']
const POINTS: Record<string, number> = { mia: 12, om: 7, ali: 9, eva: 15 }

const cards = story({
  id: 'pl-go-mp-story-cards',
  title: 'From the box to the wall',
  blurb: 'The cards come out in any order. Put the names in order first, then look up the points.',
  legend: { active: 'taken now', dim: 'done' },
  inputs: [num('first', 'The hand meets card', 1, 1, 4)],
  random: () => ({ first: String(rint(1, 4)) }),
  plain: [
    ['start', 'the cards are in the box'],
    ['pull', 'pull out the names, as they come'],
    ['sort', 'put the names in order'],
    ['write', 'for each name, look up the points'],
    ['done', 'the list hangs on the wall'],
  ],
  play: (t, v) => {
    const first = whole(v.first, 1, 4, 'a card')
    const pulled = NAMES.map((_, i) => NAMES[(i + first - 1) % 4])
    const sorted = [...pulled].sort()
    const N = t.array('names', ['', '', '', ''], { label: 'names on the table', index: false })
    t.step('start', 'Four cards in a box, in no order that anyone knows.')
    pulled.forEach((n, i) => N.set(i, n))
    t.step('pull', `They come out as ${pulled.join(', ')}. Tomorrow it may be another order.`)
    const at = [...pulled]
    sorted.forEach((n, i) => {
      const j = at.indexOf(n)
      if (j !== i) {
        N.swap(i, j)
        ;[at[i], at[j]] = [at[j], at[i]]
      }
    })
    t.step('sort', `Names can be put in order: ${sorted.join(', ')}.`)
    const L = t.grid('wall', [sorted.map(() => ''), sorted.map(() => '')], { label: 'on the wall', rowLabels: ['name', 'points'], colLabels: sorted.map(() => '') })
    sorted.forEach((n, i) => {
      N.clear()
      for (let k = 0; k < i; k++) N.role(k, 'dim')
      N.role(i, 'active')
      L.set(0, i, n)
      L.set(1, i, POINTS[n])
      t.step('write', `${n}: the box gives the card at once, ${POINTS[n]} points.`)
    })
    N.clear()
    t.step('done', 'However the cards came out, the wall always looks like this.')
  },
})

const copy = story({
  id: 'pl-go-mp-story-copy',
  title: 'A stamp on the photocopy',
  blurb: 'What you take home is a copy. The shop only knows what lies in its drawer.',
  legend: { active: 'just changed' },
  inputs: [num('stamps', 'Stamps on the card', 3, 0, 9)],
  random: () => ({ stamps: String(rint(0, 9)) }),
  plain: [
    ['start', 'the card lies in the drawer'],
    ['take', 'get a photocopy of it'],
    ['stamp', 'put a stamp on the photocopy'],
    ['look', 'look into the drawer'],
    ['back', 'put the new one into the drawer'],
  ],
  play: (t, v) => {
    const n = whole(v.stamps, 0, 9, 'a number')
    const D = t.array('drawer', [n], { label: 'card in the drawer', index: false })
    t.step('start', `The card of Asha has ${n} stamp${n === 1 ? '' : 's'}.`)
    const H = t.array('hand', [n], { label: 'photocopy in your hand', index: false })
    t.step('take', 'You get a photocopy. It looks exactly the same.')
    H.set(0, n + 1)
    H.role(0, 'active')
    t.step('stamp', `One more stamp on it: ${n + 1}.`)
    H.clear()
    t.step('look', `In the drawer it still says ${n}. Nobody has touched that card.`)
    D.set(0, n + 1)
    D.role(0, 'active')
    t.step('back', `Put yours into the drawer, in place of the old one. Now the shop knows it, too: ${n + 1}.`)
  },
})

export const stories: Algorithm[] = [price, boxes, cards, copy]
