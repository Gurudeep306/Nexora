import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { oneOf } from '../own'

/*
 * Array methods, before any code: the everyday problem of each page, played out.
 */

const LIST = ['egg', 'tea', 'jam', 'oil', 'nut']

/** Change it, or copy it: one list on the fridge that everybody reads. */
const fridge = story({
  id: 'pl-js-arr-story-fridge',
  title: 'One shopping list on the fridge',
  blurb: 'You need two of its lines. Tear them off, or copy them?',
  legend: { pick: 'your two lines', compare: 'read by the next one' },
  inputs: [
    { name: 'how', label: 'How', type: 'string', default: 'tear', hint: 'tear or copy' },
    num('line', 'Your first line', 2, 1, 4),
  ],
  random: () => ({ how: ['tear', 'copy'][rint(0, 1)], line: String(rint(1, 4)) }),
  plain: [
    ['start', 'one list, read by everybody'],
    ['choose', 'you need two of its lines'],
    ['tear', '    tear them off: they are yours'],
    ['copy', '    or copy them to a new sheet'],
    ['look', 'the next one reads the list'],
  ],
  play: (t, v) => {
    const tear = oneOf(v.how, ['tear', 'copy']) === 'tear'
    const at = whole(v.line, 1, 4, 'a line') - 1
    const two = LIST.slice(at, at + 2)
    const F = t.array('fridge', LIST, { label: 'on the fridge', index: false })
    t.step('start', 'Five things to buy. The whole family reads this one sheet.')
    F.role(at, 'pick').role(at + 1, 'pick')
    t.step('choose', `You are going for ${two.join(' and ')}.`)
    const H = t.array('hand', [], { label: 'in your hand', index: false, capacity: 2 })
    F.clear()
    if (tear) {
      F.remove(at)
      F.remove(at)
    }
    two.forEach((x) => H.push(x))
    t.step(tear ? 'tear' : 'copy', tear ? 'Torn off. You have both lines, and the sheet is shorter now.' : 'Written on a sheet of your own. The one on the fridge is untouched.')
    F.values().forEach((_, i) => F.role(i, 'compare'))
    t.step('look', tear ? `Your sister reads ${F.values().join(', ')}. She can’t know that anything is missing.` : 'Your sister reads all five lines, as if you had never been there.')
  },
})

/** Order needs a rule: house numbers filed like words, and the walk they cost. */
const houses = story({
  id: 'pl-js-arr-story-houses',
  title: 'House numbers filed like words',
  blurb: 'Letters are filed by their first sign. Then the postman walks in that order.',
  legend: { write: 'filed now', active: 'the postman', done: 'delivered' },
  inputs: [{ name: 'no', label: 'House numbers (3 to 5)', type: 'array', default: '9 10 1 2', maxLen: 5 }],
  random: () => ({ no: [...new Set(rarr(5, 1, 20))].concat(21, 3, 30).slice(0, 4).join(' ') }),
  plain: [
    ['start', 'an empty drawer'],
    ['file', 'file each letter like a word'],
    ['walk', 'walk to the next house in the drawer'],
    ['done', 'compare with the way of the street'],
  ],
  play: (t, v) => {
    const no = wholes(v.no, 1, 99, 3, 5)
    const words = [...no].sort()
    const far = (a: number[]) => a.slice(1).reduce((s, x, i) => s + Math.abs(x - a[i]), 0)
    const D = t.array('drawer', [], { label: 'the drawer, front to back', bars: true, index: false, capacity: no.length })
    t.step('start', `${no.length} letters: for the houses ${no.join(', ')}.`)
    const held: number[] = []
    for (const x of no) {
      held.push(x)
      held.sort()
      const at = held.lastIndexOf(x)
      D.clear()
      D.insert(at, x)
      D.role(at, 'write')
      t.step('file', held.length === 1 ? `${x} goes in first.` : at ? `${x} is filed behind ${held[at - 1]}: as a word, it comes later.` : `${x} goes to the front: as a word, it comes first.`)
    }
    for (let i = 1; i < words.length; i++) {
      D.clear()
      for (let k = 0; k < i; k++) D.role(k, 'done')
      D.role(i, 'active')
      t.step('walk', `From house ${words[i - 1]} to house ${words[i]}: ${Math.abs(words[i] - words[i - 1])} house numbers ${words[i] < words[i - 1] ? 'back' : 'on'}.`)
    }
    D.clear()
    for (let k = 0; k < words.length; k++) D.role(k, 'done')
    const [is, best] = [far(words), far([...no].sort((a, b) => a - b))]
    t.step('done', is === best ? `${is} house numbers in all. This time, words and numbers have the same order.` : `${is} house numbers in all. In the order of the street, it would have been ${best}.`)
  },
})

/** Stop as soon as it is sure: one question for each guest. */
const guests = story({
  id: 'pl-js-arr-story-guests',
  title: 'Is anybody allergic to nuts?',
  blurb: 'The cook needs a yes or a no. So how many guests must be asked?',
  legend: { active: 'asked now', done: 'said no', pick: 'said yes', dim: 'never asked' },
  inputs: [num('who', 'Allergic guest, 0 for nobody', 3, 0, 5)],
  random: () => ({ who: String(rint(0, 5)) }),
  plain: [
    ['start', 'nobody has been asked yet'],
    ['no', 'ask the next guest: no, so go on'],
    ['yes', 'ask the next guest: yes, so stop'],
    ['none', 'no guest left: now a no is sure'],
  ],
  play: (t, v) => {
    const who = whole(v.who, 0, 5, 'a guest')
    const G = t.array('guests', Array.from({ length: 5 }, () => '?'), { label: 'guests, 1 to 5', index: false })
    t.step('start', 'Five guests. The cook wants one word: yes or no.')
    for (let i = 1; i <= 5; i++) {
      G.clear()
      for (let k = 1; k < i; k++) G.role(k - 1, 'done')
      if (i === who) {
        G.set(i - 1, 'yes')
        G.role(i - 1, 'pick')
        for (let k = i; k < 5; k++) G.role(k, 'dim')
        t.step('yes', i === 5 ? 'Guest 5 says yes, the very last one. All five had to be asked.' : `Guest ${i} says yes. That is the answer. ${5 - i === 1 ? 'One guest is' : `${5 - i} guests are`} never asked.`)
        return
      }
      G.set(i - 1, 'no')
      G.role(i - 1, 'active')
      t.step('no', `Guest ${i} says no. ${i < 5 ? 'The next one could still say yes.' : 'That was the last one.'}`)
    }
    G.clear()
    t.step('none', 'Nobody. A no is sure only after every guest was asked.')
  },
})

/** One number in mind, from line to line. */
const bill = story({
  id: 'pl-js-arr-story-bill',
  title: 'Adding up a long bill',
  blurb: 'The shopkeeper keeps one number in mind, and each line changes it.',
  legend: { compare: 'this line', active: 'the number in mind', done: 'added' },
  inputs: [{ name: 'bill', label: 'Lines of the bill (1 to 5 numbers)', type: 'array', default: '20 5 45 10', maxLen: 5 }],
  random: () => ({ bill: Array.from({ length: rint(3, 5) }, () => rint(1, 12) * 5).join(' ') }),
  plain: [
    ['start', 'before the first line, think 0'],
    ['add', 'number in mind + this line'],
    ['done', 'no line left: say the number'],
  ],
  play: (t, v) => {
    const lines = wholes(v.bill, 0, 99, 1, 5)
    const B = t.array('bill', lines, { label: 'the bill', index: false })
    const M = t.array('mind', [0], { label: 'in mind', index: false })
    M.role(0, 'active')
    let sum = 0
    t.step('start', 'Nothing is added up yet, so the number in mind is 0.')
    lines.forEach((x, i) => {
      B.clear()
      for (let k = 0; k < i; k++) B.role(k, 'done')
      B.role(i, 'compare')
      M.set(0, sum + x)
      t.step('add', `${sum} in mind, and ${x} on this line: now think ${sum + x}.${i ? '' : ' The 0 can be forgotten.'}`)
      sum += x
    })
    B.clear()
    lines.forEach((_, i) => B.role(i, 'done'))
    t.step('done', `${lines.length === 1 ? 'One line' : `${lines.length} lines`}, one number: ${sum}. More than that was never kept in mind.`)
  },
})

export const stories: Algorithm[] = [fridge, houses, guests, bill]
