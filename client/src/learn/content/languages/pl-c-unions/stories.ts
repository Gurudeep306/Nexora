import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Enums and unions, before any code: the everyday problem, played out. */

const list = (v: unknown, from: string[], d: string[], max: number) => {
  const w = String(v ?? '').toLowerCase().split(/[\s,]+/).filter(Boolean)
  if (!w.length) return d
  if (w.length > max || w.some((x) => !from.includes(x))) throw new Error(`Use up to ${max} of: ${from.join(', ')}.`)
  return w
}

/** enum: numbers written down by hand, and a new name in the middle. */
const menu = story({
  id: 'pl-c-uni-story-menu',
  title: 'The menu with numbers',
  blurb: 'Waiters shout numbers to the kitchen. Then a new dish comes into the middle of the card.',
  legend: { write: 'new', removed: 'has another number now', done: 'still right' },
  inputs: [num('at', 'The new dish goes to place', 1, 0, 3)],
  random: () => ({ at: String(rint(0, 3)) }),
  plain: [
    ['start', 'the card, and the note in the kitchen'],
    ['new', 'print a new card, with one dish more'],
    ['check', 'compare it with the old note'],
    ['names', 'shout the names, not the numbers'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 0, 3, 'a place')
    const old = ['dosa', 'idli', 'vada']
    const now = [...old.slice(0, at), 'upma', ...old.slice(at)]
    const G = t.grid('g', [0, 1, 2, 3].map((i) => [old[i] ?? '', old[i] ?? '']), { colLabels: ['the card', 'kitchen’s note'], rowLabels: ['0', '1', '2', '3'] })
    t.step('start', 'Three dishes, numbered from 0. The kitchen has a note with the same numbers.')
    now.forEach((d, i) => G.set(i, 0, d))
    G.role(at, 0, 'write')
    t.step('new', `Upma comes on the card, at number ${at}. Nobody thinks of the note in the kitchen.`)
    G.clear()
    let wrong = 0
    old.forEach((d, i) => {
      const ok = now[i] === d
      if (!ok) wrong++
      G.role(i, 1, ok ? 'done' : 'removed')
    })
    t.step('check', wrong ? `${wrong === 1 ? 'One number means' : `${wrong} numbers mean`} something else now. Shout “${at}” for upma, and the kitchen makes ${old[at]}.` : 'At the very end it does no harm to the others. But the kitchen has no number 3 at all.')
    G.clear()
    now.forEach((d, i) => G.set(i, 1, d))
    t.step('names', 'Let everybody say the names. One list turns names into numbers, and it is printed anew for all at once.')
  },
})

const ROAD = ['car', 'scooter', 'cart']
/** union: one parking space. */
const parking = story({
  id: 'pl-c-uni-story-parking',
  title: 'One parking space',
  blurb: 'As large as the largest that may come. Room for one at a time.',
  legend: { active: 'came just now', removed: 'had to leave' },
  inputs: [{ name: 's', label: 'Who comes', type: 'string', default: 'car scooter cart', hint: 'one to four of car, scooter, cart' }],
  random: () => ({ s: Array.from({ length: rint(2, 4) }, () => ROAD[rint(0, 2)]).join(' ') }),
  plain: [
    ['start', 'one space, large enough for a car'],
    ['come', 'someone comes, and the space is theirs'],
    ['done', 'who is in the space now?'],
  ],
  play: (t, v) => {
    const w = list(v.s, ROAD, ['car', 'scooter', 'cart'], 4)
    const P = t.array('space', ['free'], { label: 'the space', index: false })
    const G = t.array('gone', [''], { label: 'had to leave', index: false })
    t.step('start', 'A car is the largest that may come. So the space has the length of a car, and not of all three together.')
    w.forEach((x, i) => {
      G.clear()
      P.clear()
      if (i) {
        G.set(0, w[i - 1])
        G.role(0, 'removed')
      }
      P.set(0, x)
      P.role(0, 'active')
      t.step('come', i ? `A ${x} comes. The ${w[i - 1]} has to leave, for there is only one space.` : `A ${x} comes, and parks here.${x === 'car' ? '' : ' Some room stays free, and that is fine.'}`)
    })
    P.clear()
    G.clear()
    t.step('done', `The ${w[w.length - 1]}, whoever came last. Whoever looks for one of the others finds the wrong thing.`)
  },
})

const INSIDE = ['shoes', 'plates']
/** tagged: closed boxes, with a label on each. */
const labels = story({
  id: 'pl-c-uni-story-labels',
  title: 'Boxes that all look the same',
  blurb: 'Shoes may be thrown on the van. Plates may not.',
  legend: { compare: 'read first', active: 'then handled' },
  inputs: [{ name: 's', label: 'What is in the boxes', type: 'string', default: 'shoes plates shoes', hint: 'one to four of shoes, plates' }],
  random: () => ({ s: Array.from({ length: rint(2, 4) }, () => INSIDE[rint(0, 1)]).join(' ') }),
  plain: [
    ['start', 'closed boxes, a label on each'],
    ['read', 'read the label of the next box'],
    ['throw', '    shoes: throw it on the van'],
    ['carry', '    plates: carry it with both hands'],
    ['done', 'nothing broken'],
  ],
  play: (t, v) => {
    const w = list(v.s, INSIDE, ['shoes', 'plates', 'shoes'], 4)
    const G = t.grid('g', w.map((x) => [x, 'closed', '']), { colLabels: ['label', 'box', 'what you do'] })
    t.step('start', 'From outside, every box is just a box. The label is the only difference.')
    w.forEach((x, i) => {
      G.clear().role(i, 0, 'compare')
      t.step('read', `Box ${i + 1}. First the label: ${x}.`)
      G.clear()
      G.set(i, 2, x === 'shoes' ? 'throw' : 'carry')
      G.role(i, 2, 'active')
      t.step(x === 'shoes' ? 'throw' : 'carry', x === 'shoes' ? 'Shoes don’t mind. Throw it.' : 'Plates. Both hands, and slowly.')
    })
    G.clear()
    t.step('done', 'No box had to be opened, and nothing broke. All of that hangs on one thing: the labels must be right.')
  },
})

export const stories: Algorithm[] = [menu, parking, labels]
