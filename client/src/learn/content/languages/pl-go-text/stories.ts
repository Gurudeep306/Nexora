import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf, typed } from '../own'

/* Text, before any code: a name on a parcel, a train with a marker, forms with an age, a bill. */

const NAMES = ['José', 'René', 'Asha', 'Zoé'] as const
const printer = story({
  id: 'pl-go-tx-story-printer',
  title: 'The last two letters of a name',
  blurb: 'The printer has one box for a plain letter. A letter with an accent takes two boxes.',
  legend: { window: 'what is shown' },
  inputs: [{ name: 'name', label: 'Name (José, René, Asha or Zoé)', type: 'string', default: 'José' }],
  random: () => ({ name: NAMES[rint(0, 3)] }),
  plain: [
    ['start', 'the name fills the boxes'],
    ['boxes', 'one way: show the last two boxes'],
    ['letters', 'other way: put letters together first'],
    ['show', 'then show the last two letters'],
  ],
  play: (t, v) => {
    const name = oneOf(v.name, NAMES)
    const letters = [...name]
    const wide = (c: string) => (/[a-z]/i.test(c) ? 1 : 2)
    const cells = letters.flatMap((c) => (wide(c) === 1 ? [c] : [`${c}¹`, `${c}²`]))
    const B = t.array('boxes', cells, { label: 'boxes of the printer' })
    const plain = cells.length === letters.length
    t.step('start', plain ? `${name} has 4 letters in 4 boxes.` : `${name} has ${letters.length} letters, but fills ${cells.length} boxes. The é needs two.`)
    B.range([{ from: cells.length - 2, to: cells.length - 1, role: 'window' }])
    const last = letters[letters.length - 1]
    t.step('boxes', plain ? 'The last two boxes hold the last two letters.' : `The last two boxes hold a single letter, the ${last}. And one box alone would show half of it.`)
    B.range([])
    const L = t.array('letters', letters, { label: 'whole letters' })
    t.step('letters', `Now put together what belongs together: ${letters.length} letters.`)
    L.range([{ from: letters.length - 2, to: letters.length - 1, role: 'window' }])
    t.step('show', `The last two are ${letters.slice(-2).join(' and ')}. ${plain ? 'Both ways agree, as long as every letter is plain.' : 'This is what a person means by “two letters”.'}`)
  },
})

const train = story({
  id: 'pl-go-tx-story-train',
  title: 'Where does the train divide?',
  blurb: 'A red marker hangs between two wagons. Whatever is before it goes to Pune, whatever is behind it to Goa.',
  legend: { active: 'looking here', pick: 'the marker' },
  inputs: [num('at', 'Wagons before the marker', 2, 0, 3)],
  random: () => ({ at: String(rint(0, 3)) }),
  plain: [
    ['start', 'the train stands in the station'],
    ['look', 'walk along and look for the marker'],
    ['found', 'found: divide the train there'],
    ['none', 'no marker: say so, divide nothing'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 0, 3, 'a number')
    const wagons = ['tea', 'oil', 'jam', 'egg']
    const all = at ? [...wagons.slice(0, at), '▮', ...wagons.slice(at)] : wagons
    const T = t.array('train', all, { label: 'the train', index: false })
    t.step('start', 'Four wagons. Nobody knows beforehand where the marker hangs, or whether there is one.')
    for (let i = 0; i < all.length; i++) {
      T.clear()
      const hit = all[i] === '▮'
      T.role(i, hit ? 'pick' : 'active')
      t.step('look', hit ? 'Here it is.' : `The wagon with ${all[i]}. No marker here.`)
      if (hit) break
    }
    T.clear()
    if (at) {
      T.role(at, 'pick')
      t.array('pune', wagons.slice(0, at), { label: 'to Pune', index: false, inline: true })
      t.array('goa', wagons.slice(at), { label: 'to Goa', index: false, inline: true })
      t.step('found', 'Two trains now. The marker belongs to neither of them.')
    } else t.step('none', '“There was no marker.” The train stays in one piece, and everyone knows why.')
  },
})

const forms = story({
  id: 'pl-go-tx-story-forms',
  title: 'Reading the box for the age',
  blurb: 'The clerk writes down a number, or a note that there was none.',
  legend: { active: 'reading', write: 'number', removed: 'no number' },
  inputs: [{ name: 'said', label: 'What people wrote (2 to 4, up to 3 signs)', type: 'string', default: '12 ten 7 x5' }],
  random: () => ({ said: ['12 ten 7 x5', '9 ? 15 8', 'two 4 1O 30'][rint(0, 2)] }),
  plain: [
    ['start', 'a pile of forms'],
    ['read', 'read what stands in the box'],
    ['good', '    only digits: write the number'],
    ['bad', '    anything else: write “no number”'],
    ['done', 'send letters, but look at the notes'],
  ],
  play: (t, v) => {
    const said = typed(v.said, /^\S{1,3}( \S{1,3}){1,3}$/, 'Type 2 to 4 entries of up to 3 signs, with spaces between them.').split(' ')
    const G = t.grid('forms', [said, said.map(() => ''), said.map(() => '')], { label: 'the forms', rowLabels: ['written', 'age', 'note'], dense: true })
    t.step('start', `${said.length} forms, each with a box for the age.`)
    said.forEach((s, i) => {
      G.clear()
      G.role(0, i, 'active')
      t.step('read', `This box says ${s}.`)
      G.clear()
      if (/^\d+$/.test(s)) {
        G.set(1, i, Number(s))
        G.set(2, i, '✓')
        G.role(1, i, 'write')
        t.step('good', `Only digits. The age is ${Number(s)}, and the note says ✓.`)
      } else {
        G.set(2, i, '✗')
        G.role(2, i, 'removed')
        t.step('bad', 'Not only digits. Don’t write 0, write a note: ✗.')
      }
    })
    G.clear()
    const bad = said.filter((s) => !/^\d+$/.test(s)).length
    t.step('done', bad ? `Ask those with a ✗ again: ${bad} of ${said.length}. Nobody is taken for a child of 0 years.` : 'All were numbers. The notes say so, and nobody has to guess.')
  },
})

const bill = story({
  id: 'pl-go-tx-story-bill',
  title: 'A bill with straight columns',
  blurb: 'Write the price right behind the name, and then once more with fixed gaps.',
  legend: { window: 'the prices', write: 'the prices' },
  inputs: [num('price', 'Price of the tea', 5, 0, 999)],
  random: () => ({ price: String([5, 40, 120][rint(0, 2)]) }),
  plain: [
    ['start', 'three goods, three prices'],
    ['loose', 'price right behind the name'],
    ['gaps', 'draw gaps: name left, price right'],
    ['fill', 'fill in the gaps, line by line'],
  ],
  play: (t, v) => {
    const goods: [string, number][] = [['tea', whole(v.price, 0, 999, 'a price')], ['oil', 90], ['ju', 7]]
    const W = 7
    const G = t.grid('bill', goods.map(() => Array(W).fill('')), { label: 'the bill, one box for each letter', dense: true })
    const put = (r: number, text: string) => [...text.padEnd(W)].forEach((c, k) => G.set(r, k, c.trim()))
    t.step('start', `Tea costs ${goods[0][1]}, oil 90, and ju, a sweet, costs 7.`)
    goods.forEach(([n, p], r) => {
      put(r, `${n} ${p}`)
      ;[...String(p)].forEach((_, k) => G.role(r, n.length + 1 + k, 'write'))
    })
    t.step('loose', 'The prices begin where the names end. Try to add them up: ones stand under tens.')
    G.clear()
    goods.forEach((_, r) => put(r, ''))
    t.step('gaps', 'So plan the line first: 3 boxes for the name, 1 between, 3 for the price.')
    goods.forEach(([n, p], r) => {
      put(r, n.padEnd(4) + String(p).padStart(3))
      G.clear()
      ;[...String(p)].forEach((_, k) => G.role(r, W - 1 - k, 'write'))
      t.step('fill', `${n} to the left, ${p} to the right. The empty boxes fill themselves with spaces.`)
    })
  },
})

export const stories: Algorithm[] = [printer, train, forms, bill]
