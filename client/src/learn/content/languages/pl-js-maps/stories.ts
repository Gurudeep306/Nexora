import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf } from '../own'

/*
 * Map, Set and WeakMap, before any code: labels on drawers, two girls with
 * one name, two guest lists, and notes about parcels.
 */

const PARTS = ['nut', 'cap', 'pin', 'key', 'fan']

/** Look it up by its label. */
const drawers = story({
  id: 'pl-js-map-story-drawers',
  title: 'Where are the small parts?',
  blurb: 'Five drawers. How many must be opened to find one part?',
  legend: { done: 'opened for nothing', pick: 'found' },
  inputs: [
    { name: 'want', label: 'You need', type: 'string', default: 'key', hint: PARTS.join(', ') },
    { name: 'labels', label: 'Labels on the drawers', type: 'string', default: 'no', hint: 'yes or no' },
  ],
  random: () => ({ want: PARTS[rint(0, 4)], labels: ['yes', 'no'][rint(0, 1)] }),
  plain: [
    ['start', 'you know the name of the part'],
    ['open', '    no labels: open the next drawer'],
    ['read', '    labels: read the right one'],
    ['found', 'take the part'],
  ],
  play: (t, v) => {
    const want = oneOf(v.want, PARTS)
    const labels = oneOf(v.labels, ['yes', 'no']) === 'yes'
    const at = PARTS.indexOf(want)
    const D = t.grid('shelf', [PARTS.map((p) => (labels ? p : '')), PARTS.map(() => '?')], { label: 'the shelf', rowLabels: ['label', 'inside'], colLabels: PARTS.map(() => ''), dense: true })
    t.step('start', `You need a ${want}. ${labels ? 'Each drawer says what is in it.' : 'The drawers all look the same.'}`)
    if (labels) {
      D.role(0, at, 'pick')
      t.step('read', `The label “${want}” is there. No other drawer has to be opened.`)
    } else
      for (let i = 0; i < at; i++) {
        D.set(1, i, PARTS[i])
        D.role(1, i, 'done')
        t.step('open', `In this one is a ${PARTS[i]}. Shut it, and try the next.`)
      }
    D.set(1, at, want)
    D.role(1, at, 'pick')
    const n = labels ? 1 : at + 1
    t.step('found', `The ${want}. ${n === 1 ? 'One drawer' : `${n} drawers`} opened.${labels ? ' With 100 drawers it would still be one.' : ' With 100 drawers it could be 100.'}`)
  },
})

/** Two girls, one name. */
const two = story({
  id: 'pl-js-map-story-two',
  title: 'Two girls called Asha',
  blurb: 'Both have earned points. Under what do you write them down?',
  legend: { active: 'written now', pick: 'the answer' },
  inputs: [
    { name: 'by', label: 'Write by', type: 'string', default: 'name', hint: 'name or girl' },
    num('a', 'Points at the window', 9, 0, 20),
    num('b', 'Points at the door', 4, 0, 20),
  ],
  random: () => ({ by: ['name', 'girl'][rint(0, 1)], a: String(rint(5, 20)), b: String(rint(0, 4)) }),
  plain: [
    ['start', 'an empty page for the points'],
    ['first', 'write down the first girl’s points'],
    ['second', 'write down the second girl’s'],
    ['ask', 'how many has the one at the window?'],
  ],
  play: (t, v) => {
    const name = oneOf(v.by, ['name', 'girl']) === 'name'
    const a = whole(v.a, 0, 20, 'points')
    const b = whole(v.b, 0, 20, 'points')
    const B = t.grid('book', [['', ''], ['', '']], { label: 'the notes', colLabels: [name ? 'name' : 'girl', 'points'], dense: true })
    t.step('start', 'One Asha sits at the window, the other at the door.')
    B.set(0, 0, name ? 'Asha' : 'window')
    B.set(0, 1, a)
    B.role(0, 1, 'active')
    t.step('first', name ? `Asha has ${a}.` : `This girl has ${a}. The note is hers, whatever she is called.`)
    B.clear()
    const r = name ? 0 : 1
    B.set(r, 0, name ? 'Asha' : 'door')
    B.set(r, 1, b)
    B.role(r, 1, 'active')
    t.step('second', name ? `Asha has ${b}. There is a line for Asha already, so the ${a} is written over.` : `Another girl, so another line: ${b}.`)
    B.clear()
    B.role(0, 1, 'pick')
    t.step('ask', name ? (a === b ? `The page says ${b}. Right, but only because both have the same.` : `The page says ${b}. She had ${a}. Two girls became one line.`) : `Her own line says ${a}. The same name does no harm.`)
  },
})

const ASHA = ['Om', 'Raj', 'Ila', 'Zoe']
const KNOWN = ['Raj', 'Eva', 'Zoe', 'Max']
/** Two guest lists: one look for each name. */
const lists = story({
  id: 'pl-js-map-story-lists',
  title: 'Who is on both lists?',
  blurb: 'Take a name from the first list and look for it on the second.',
  legend: { active: 'looked for now', compare: 'the same name', pick: 'kept' },
  inputs: [{ name: 'q', label: 'Who?', type: 'string', default: 'both', hint: 'both, or only (only on Asha’s list)' }],
  random: () => ({ q: ['both', 'only'][rint(0, 1)] }),
  plain: [
    ['start', 'two lists, and an empty sheet'],
    ['yes', 'next name: it is on the other list'],
    ['no', 'next name: it is not there'],
    ['done', 'no name left: read the sheet'],
  ],
  play: (t, v) => {
    const both = oneOf(v.q, ['both', 'only']) === 'both'
    const A = t.array('a', ASHA, { label: 'Asha invites', index: false, dense: true })
    const R = t.array('r', KNOWN, { label: 'Ravi invites', index: false, dense: true })
    const S = t.array('s', [], { label: both ? 'on both' : 'only on Asha’s', index: false, dense: true, capacity: 2 })
    t.step('start', both ? 'Who is invited by both of them?' : 'Who is invited by Asha alone?')
    ASHA.forEach((x, i) => {
      A.clear()
      R.clear()
      S.clear()
      A.role(i, 'active')
      const at = KNOWN.indexOf(x)
      if (at >= 0) R.role(at, 'compare')
      const keep = at >= 0 === both
      if (keep) {
        S.push(x)
        S.role(S.length - 1, 'pick')
      }
      t.step(at >= 0 ? 'yes' : 'no', `${x}: ${at >= 0 ? 'on Ravi’s list, too' : 'not on Ravi’s list'}. ${keep ? 'Onto the sheet.' : 'Leave it out.'}`)
    })
    A.clear()
    R.clear()
    S.clear()
    t.step('done', `${S.values().join(' and ')}. ${both ? 'For “only Asha”, you would keep the others.' : 'For “both”, you would keep the others.'} The looking is the same.`)
  },
})

/** Notes that pile up, or notes that leave with the parcel. */
const parcels = story({
  id: 'pl-js-map-story-parcels',
  title: 'Notes about parcels',
  blurb: 'Each parcel gets a note. What is left when the parcels have gone?',
  legend: { active: 'new', dim: 'its parcel is gone' },
  inputs: [
    { name: 'where', label: 'Notes', type: 'string', default: 'book', hint: 'book, or parcel (stuck to it)' },
    num('n', 'Parcels', 3, 1, 4),
  ],
  random: () => ({ where: ['book', 'parcel'][rint(0, 1)], n: String(rint(2, 4)) }),
  plain: [
    ['start', 'an empty desk'],
    ['come', 'a parcel comes: write a note on it'],
    ['go', 'the parcel leaves'],
    ['done', 'evening: which notes are left?'],
  ],
  play: (t, v) => {
    const book = oneOf(v.where, ['book', 'parcel']) === 'book'
    const n = whole(v.n, 1, 4, 'a number of parcels')
    const D = t.array('desk', [''], { label: 'on the desk', index: false })
    const B = t.array('notes', Array.from({ length: n }, () => ''), { label: book ? 'the book' : 'notes on the desk', index: false, dense: true })
    t.step('start', book ? 'Notes go into a book beside the desk.' : 'Notes are stuck to the parcels.')
    for (let i = 0; i < n; i++) {
      D.set(0, `P${i + 1}`)
      D.role(0, 'active')
      const at = book ? i : 0
      B.set(at, `P${i + 1} ok`)
      B.role(at, 'active')
      t.step('come', `Parcel ${i + 1} comes, with the note “ok”. ${book ? `The book has ${i + 1} line${i ? 's' : ''}.` : 'The note sticks to it.'}`)
      D.set(0, '')
      D.clear()
      B.clear()
      if (book) for (let k = 0; k <= i; k++) B.role(k, 'dim')
      else B.set(at, '')
      t.step('go', book ? `Parcel ${i + 1} is gone. Its line stays, and nobody tells the clerk.` : `Parcel ${i + 1} is gone, and its note with it.`)
    }
    t.step('done', book ? `${n} line${n > 1 ? 's' : ''} about parcels that are not here any more. After a year, the book is full.` : 'None. Nobody had to tidy up, and there is room for tomorrow.')
  },
})

export const stories: Algorithm[] = [drawers, two, lists, parcels]
