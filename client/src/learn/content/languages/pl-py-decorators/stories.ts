import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { typed } from '../own'

/* Decorators, before any code: a gift in paper, a bag for anything, a wish at the counter, a shirt and a coat. */

const gift = story({
  id: 'pl-py-dec-story-gift',
  title: 'The tag goes on the parcel',
  blurb: 'The gift stays what it is. What do people get when they ask for it by name?',
  legend: { write: 'new', active: 'here is the tag' },
  inputs: [{ name: 'g', label: 'The gift', type: 'string', default: 'book', hint: 'up to 6 letters' }],
  random: () => ({ g: ['book', 'ball', 'cup', 'scarf'][rint(0, 3)] }),
  plain: [
    ['gift', 'a gift, with a name tag on it'],
    ['wrap', 'put paper around it'],
    ['tag', 'move the tag to the parcel'],
    ['ask', 'someone asks for it by its name'],
    ['open', 'paper off, and there is the gift'],
  ],
  play: (t, v) => {
    const g = typed(v.g, /^[a-z]{1,6}$/i, 'Type a word of 1 to 6 English letters.')
    const P = t.array('parcel', ['', g, ''], { label: 'on the counter', index: false })
    P.ptr('for Om', 1)
    t.step('gift', `A ${g}. The tag “for Om” hangs on it.`)
    P.set(0, 'paper')
    P.set(2, 'ribbon')
    P.role(0, 'write')
    t.step('wrap', `Paper before it, a ribbon behind. The ${g} itself was not touched.`)
    P.clear()
    P.ptr('for Om', 0)
    P.role(0, 'active')
    t.step('tag', 'The tag moves to the outside. This is the step that is easily overlooked.')
    t.step('ask', '“Something for Om, please.” Whoever asks by name gets the parcel now, not the bare gift.')
    P.clear().role(1, 'active')
    t.step('open', `First comes the paper, then the ${g}, then the ribbon. Om didn’t have to ask in another way.`)
  },
})

const THINGS = ['book', 'ball', 'cup', 'pen']
const bag = story({
  id: 'pl-py-dec-story-bag',
  title: 'A bag for whatever comes',
  blurb: 'The shop doesn’t know what you will buy. The bag has to fit anyway.',
  legend: { write: 'put in now', active: 'taken out now' },
  inputs: [num('n', 'Things you buy', 3, 0, 4)],
  random: () => ({ n: String(rint(0, 4)) }),
  plain: [
    ['start', 'one bag, for nobody in particular'],
    ['pack', 'put in whatever comes, in this order'],
    ['carry', 'carry the bag, without looking inside'],
    ['unpack', 'take everything out, in the same order'],
    ['done', 'nothing is missing, nothing changed'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 4, 'a number of things')
    const B = t.array('bag', [], { label: 'in the bag', index: false, capacity: 4 })
    const T = t.array('table', [], { label: 'on the table at home', index: false, capacity: 4 })
    t.step('start', 'A box would have to be made for one thing. A bag takes one, four, or none at all.')
    for (let i = 0; i < n; i++) {
      B.clear()
      B.push(THINGS[i])
      B.role(i, 'write')
      t.step('pack', `In goes the ${THINGS[i]}.`)
    }
    B.clear()
    t.step('carry', n ? `${n} thing${n === 1 ? '' : 's'} in the bag. The one who carries it doesn’t need to know what they are.` : 'You bought nothing. The empty bag works just as well.')
    for (let i = 0; i < n; i++) {
      T.clear()
      B.remove(0)
      T.push(THINGS[i])
      T.role(i, 'active')
      t.step('unpack', `Out comes the ${THINGS[i]}.`)
    }
    T.clear()
    t.step('done', 'What arrives at home is exactly what was bought. So one kind of bag is enough for the whole shop.')
  },
})

const wish = story({
  id: 'pl-py-dec-story-wish',
  title: '“Three sheets, please”',
  blurb: 'Your wish, the gift, the unwrapping. Three moments, one after the other.',
  legend: { active: 'now', done: 'over' },
  inputs: [num('k', 'Sheets of paper', 3, 1, 4)],
  random: () => ({ k: String(rint(1, 4)) }),
  plain: [
    ['wish', 'you say how many sheets'],
    ['ready', 'someone who can wrap like this is found'],
    ['give', 'only now do you hand over the gift'],
    ['sheet', 'later, at home: one sheet comes off'],
    ['done', 'the number was still known'],
  ],
  play: (t, v) => {
    const k = whole(v.k, 1, 4, 'a number of sheets')
    const M = t.array('moments', ['the wish', 'the gift', 'at home'], { label: 'three moments', index: false })
    M.role(0, 'active')
    t.step('wish', `At the counter: “${k} sheet${k === 1 ? '' : 's'}, please.” There is no gift on the table yet.`)
    t.step('ready', `The shop calls someone who wraps with ${k}. Your wish has turned into a person who can do it.`)
    M.clear().role(0, 'done').role(1, 'active')
    t.step('give', 'You hand over the gift, and get a parcel back. Nothing is unwrapped yet.')
    M.clear().role(0, 'done').role(1, 'done').role(2, 'active')
    for (let i = 1; i <= k; i++) t.step('sheet', `At home, sheet ${i} of ${k} comes off.`, { sheets: i })
    M.clear().role(0, 'done').role(1, 'done').role(2, 'done')
    t.step('done', `${k}, as you had said at the counter, long before. The parcel has kept your wish.`)
  },
})

const coat = story({
  id: 'pl-py-dec-story-coat',
  title: 'Shirt first, then the coat',
  blurb: 'You put things on from the inside out. What do people see?',
  legend: { write: 'put on now', active: 'seen from outside', removed: 'taken off' },
  inputs: [{ name: 'o', label: 'Order of putting on', type: 'string', default: 'shirt coat', hint: 'shirt coat, or coat shirt' }],
  random: () => ({ o: ['shirt coat', 'coat shirt'][rint(0, 1)] }),
  plain: [
    ['you', 'you, and nothing on yet'],
    ['inner', 'put on the first one'],
    ['outer', 'put on the second one, over it'],
    ['look', 'people look: they see the last one'],
    ['off', 'to undress, begin with the last one'],
  ],
  play: (t, v) => {
    const o = typed(v.o, /^(shirt\s+coat|coat\s+shirt)$/, 'Type shirt coat, or coat shirt.').split(/\s+/)
    const L = t.array('layers', ['', '', 'you', '', ''], { label: 'seen from above', index: false })
    t.step('you', 'You stand in the middle. Everything goes around you.')
    L.set(1, o[0])
    L.set(3, o[0])
    L.role(1, 'write')
    t.step('inner', `First the ${o[0]}. It is next to you, on both sides.`)
    L.clear()
    L.set(0, o[1])
    L.set(4, o[1])
    L.role(0, 'write')
    t.step('outer', `Then the ${o[1]}. It goes around you and the ${o[0]}.`)
    L.clear()
    L.role(0, 'active')
    t.step('look', o[1] === 'coat' ? 'People see the coat. That is what you want when it rains.' : 'People see a shirt over a coat. Nothing is missing, but the order is wrong.')
    L.clear()
    L.role(0, 'removed')
    t.step('off', `To get to you, one has to pass the ${o[1]} first, then the ${o[0]}. The last one on is the first one met.`)
  },
})

export const stories: Algorithm[] = [gift, bag, wish, coat]
