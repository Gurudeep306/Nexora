import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/*
 * Your next language, before any code: the everyday problem of each page,
 * played out. One picture for every language, with the method in plain words.
 */

/** Numbers: give out whole sweets, or cut the last one. */
const sweets = story({
  id: 'pl-next-story-sweets',
  title: 'Sweets for the children',
  blurb: 'Give out whole ones and keep the rest, or cut the last ones into pieces.',
  legend: { write: 'given out', pick: 'left over' },
  inputs: [num('sweets', 'Sweets', 7, 1, 12), num('children', 'Children', 2, 2, 4)],
  random: () => ({ sweets: String(rint(5, 12)), children: String(rint(2, 4)) }),
  plain: [
    ['start', 'nobody has any yet'],
    ['round', 'enough for all? one sweet for each child'],
    ['whole', 'not enough for all: say the whole number, and the rest'],
    ['cut', 'or cut the rest into equal pieces'],
    ['done', 'two questions, two right answers'],
  ],
  play: (t, v) => {
    const s = whole(v.sweets, 1, 12, 'a number of sweets')
    const c = whole(v.children, 2, 4, 'a number of children')
    const K = t.array('children', Array.from({ length: c }, () => 0), { label: 'sweets of each child', index: false })
    const B = t.array('bag', [s], { label: 'in the bag', index: false })
    let bag = s
    let each = 0
    t.step('start', `${s} sweet${s === 1 ? '' : 's'} for ${c} children.`, { bag, each })
    while (bag >= c) {
      bag -= c
      each++
      for (let i = 0; i < c; i++) {
        K.set(i, each)
        K.role(i, 'write')
      }
      B.set(0, bag)
      t.step('round', `One for each. Now everybody has ${each}, and ${bag} ${bag === 1 ? 'is' : 'are'} left in the bag.`, { bag, each })
    }
    K.clear()
    B.role(0, 'pick')
    t.step('whole', bag ? `${bag} can’t go round. The first answer: ${each} each, and a rest of ${bag}.` : `The bag is empty. The first answer: ${each} each, and a rest of 0.`, { bag, each })
    B.clear()
    const exact = s / c
    const shown = Number.isInteger(exact * 100) ? String(exact) : exact.toFixed(2)
    if (bag) {
      for (let i = 0; i < c; i++) {
        K.set(i, shown)
        K.role(i, 'write')
      }
      B.set(0, 0)
    }
    t.step('cut', bag ? `Or take a knife and share the rest too. The second answer: ${Number.isInteger(exact * 100) ? '' : 'about '}${shown} each, and nothing left.` : `Nothing to cut. The second answer is ${shown} too.`, { bag: 0, each: shown })
    K.clear()
    t.step('done', bag ? 'Sweets can be cut, and children can’t. Which answer you want depends on what you are sharing out.' : 'Both answers are the same here, so this example can’t show the difference. Try 7 sweets for 2.', { bag: 0, each: shown })
  },
})

/** Shared or copied: the list, or a photo of it. */
const photo = story({
  id: 'pl-next-story-photo',
  title: 'The list, or a photo of it?',
  blurb: 'A friend crosses one thing out. Does it still stand on your list?',
  legend: { removed: 'crossed out', found: 'still on your list' },
  inputs: [num('item', 'Your friend crosses out number', 2, 1, 4)],
  random: () => ({ item: String(rint(1, 4)) }),
  plain: [
    ['start', 'you have a shopping list'],
    ['hand', 'first way: hand over the list itself'],
    ['cross', 'your friend crosses something out'],
    ['mine', 'look at your own list'],
    ['photo', 'second way: send a photo'],
  ],
  play: (t, v) => {
    const at = whole(v.item, 1, 4, 'a number') - 1
    const things = ['tea', 'milk', 'rice', 'soap']
    const L = t.array('list', [...things], { label: 'your list', index: false })
    const P = t.array('photo', things.map(() => ''), { label: 'the photo', index: false })
    t.step('start', `${things.join(', ')}. A friend wants to help.`)
    t.step('hand', 'You say: “It’s on the kitchen table, use it.” Now two people look at one sheet of paper.')
    L.set(at, '—')
    L.role(at, 'removed')
    t.step('cross', `Your friend has ${things[at]} at home and crosses it out.`)
    t.step('mine', `You look at your list, and the ${things[at]} is gone. You didn’t do that. There is only one list.`)
    L.clear()
    L.set(at, things[at])
    things.forEach((x, i) => P.set(i, x))
    t.step('photo', 'The next week you send a photo. Now there are two, and they look the same.')
    P.set(at, '—')
    P.role(at, 'removed')
    t.ask({ q: `Your friend crosses out ${things[at]} on the photo. What is on your list?`, answer: things.join(', '), wrong: [things.filter((_, i) => i !== at).join(', ')], why: 'A pen on the photo doesn’t touch the paper.' })
    t.step('cross', `Your friend crosses out ${things[at]} on the photo.`)
    P.clear()
    L.role(at, 'found')
    t.step('mine', `Your own list still says ${things[at]}. Before anyone starts to cross out: ask which of the two they have.`)
  },
})

const WORDS: { said: string; signs: string[]; need: number[] }[] = [
  { said: 'Anna', signs: ['A', 'n', 'n', 'a'], need: [1, 1, 1, 1] },
  { said: 'José', signs: ['J', 'o', 's', 'é'], need: [1, 1, 1, 2] },
  { said: 'नमस्ते', signs: ['न', 'म', 'स्', 'ते'], need: [3, 3, 6, 6] },
]

/** Text: a form with ten small boxes. */
const form = story({
  id: 'pl-next-story-form',
  title: 'A form with ten small boxes',
  blurb: 'A letter from a to z takes one box. Others need more.',
  legend: { active: 'being filled in', done: 'fits', removed: 'no room left' },
  inputs: [num('word', '1 is Anna, 2 is José, 3 is नमस्ते', 3, 1, 3)],
  random: () => ({ word: String(rint(1, 3)) }),
  plain: [
    ['read', 'read the word: count what you see'],
    ['fill', 'fill in the next one, box by box'],
    ['full', 'no box is left'],
    ['done', 'everything is in'],
  ],
  play: (t, v) => {
    const w = WORDS[whole(v.word, 1, 3, 'a number') - 1]
    const G = t.grid('word', [[...w.signs], w.signs.map(() => '')], { label: 'the word', rowLabels: ['you read', 'boxes'], colLabels: w.signs.map(() => '') })
    const F = t.array('form', [0], { label: 'boxes used, of 10', index: false })
    t.step('read', `${w.said}: you read ${w.signs.length}. The form has 10 boxes, so there is plenty of room. Is there?`, { used: 0 })
    let used = 0
    const all = w.need.reduce((a, b) => a + b, 0)
    for (let i = 0; i < w.signs.length; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(1, k, 'done')
      G.set(1, i, w.need[i])
      if (used + w.need[i] > 10) {
        G.role(1, i, 'removed')
        t.step('full', `${w.signs[i]} needs ${w.need[i]} boxes, and only ${10 - used} are free. The whole word would need ${all}. You count ${w.signs.length}, the form counts boxes, and both count right.`, { used })
        return
      }
      used += w.need[i]
      F.set(0, used)
      G.role(1, i, 'active')
      t.step('fill', `${w.signs[i]} takes ${w.need[i]} box${w.need[i] === 1 ? '' : 'es'}. That makes ${used}.`, { used })
    }
    G.clear()
    w.need.forEach((_, k) => G.role(1, k, 'done'))
    t.step('done', used === w.signs.length ? `${used} letters, ${used} boxes. With such a word nobody would notice that there are two ways to count.` : `You read ${w.signs.length}, and the form used ${used} boxes. Both numbers are right.`, { used })
  },
})

/** Missing: sold out, or never sold? */
const shop = story({
  id: 'pl-next-story-shop',
  title: 'None left, or never sold?',
  blurb: 'Two customers hear the same “0”, and only one of them should come back.',
  legend: { active: 'asked for', removed: 'no such label', found: 'the label is there' },
  inputs: [num('pens', 'Pens on the shelf', 4, 1, 9)],
  random: () => ({ pens: String(rint(1, 9)) }),
  plain: [
    ['shelf', 'each thing has a label with a number'],
    ['zero', 'first try: always answer with a number'],
    ['label', 'second try: look for the label first'],
    ['count', 'it is there: say its number'],
    ['never', 'it isn’t there: say so'],
    ['done', 'every answer means one thing'],
  ],
  play: (t, v) => {
    const pens = whole(v.pens, 1, 9, 'a number of pens')
    const S = t.map('shelf', { label: 'the shelf' })
    S.set('pens', pens)
    S.set('cups', 0)
    t.step('shelf', `${pens} pen${pens === 1 ? '' : 's'}, and the cups are sold out. Their label still hangs there.`)
    t.step('zero', 'Someone asks for cups: “0.” Someone asks for kites: “0.” Both come back tomorrow, and one of them comes in vain for ever.')
    S.mark('cups', 'found')
    t.step('label', 'Again. Cups? First look for the label. It is there.')
    t.step('count', '“0, all sold.” That means: come back when new ones are in.')
    S.clear()
    t.ask({ q: 'Now someone asks for kites. What do you look at first?', answer: 'Whether there is a label', wrong: ['The number of kites', 'The cups'], why: 'Without a label there is no number to read.' })
    t.step('label', 'Kites? Go along all the labels. None of them says kites.')
    t.step('never', '“We don’t sell kites.” That is not 0. It is another answer.')
    S.mark('pens', 'found')
    t.step('label', 'Pens? The label is there.')
    t.step('count', `“${pens}.” An easy one.`)
    S.clear()
    t.step('done', 'First: is it there at all? Then: how many? Two questions, and nobody misunderstands.')
  },
})

export const stories: Algorithm[] = [sweets, photo, form, shop]
