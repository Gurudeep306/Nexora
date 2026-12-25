import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf } from '../own'

/*
 * Prototypes, before any code: a question handed on, a note over a notice,
 * biscuits from one cutter, and one manual on the shelf.
 */

const STAFF = ['clerk', 'helper', 'boss']

/** A question that goes on until somebody knows. */
const clerks = story({
  id: 'pl-js-pro-story-clerks',
  title: 'When do you open?',
  blurb: 'Who does not know asks the one behind.',
  legend: { active: 'asked now', dim: 'did not know', pick: 'knows it' },
  inputs: [{ name: 'who', label: 'Who knows it', type: 'string', default: 'boss', hint: 'clerk, helper, boss or nobody' }],
  random: () => ({ who: [...STAFF, 'nobody'][rint(0, 3)] }),
  plain: [
    ['ask', 'a visitor asks the clerk in front'],
    ['on', 'not known here: ask the one behind'],
    ['found', 'known here: the answer goes back'],
    ['end', 'nobody behind: “no idea”'],
  ],
  play: (t, v) => {
    const who = oneOf(v.who, [...STAFF, 'nobody'])
    const at = STAFF.indexOf(who)
    const G = t.grid('g', [STAFF, STAFF.map((_, i) => (i === at ? '9 to 6' : '–'))], { rowLabels: ['asked', 'knows'], colLabels: ['front', 'behind', 'last'], dense: true })
    G.role(0, 0, 'active')
    t.step('ask', '“When do you open?” The visitor asks at the front and nowhere else.')
    for (let i = 0; i < 3; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(0, k, 'dim')
      if (i === at) {
        G.role(0, i, 'pick').role(1, i, 'pick')
        t.step('found', `The ${STAFF[i]} knows it: 9 to 6. ${i ? 'The visitor hears it from the clerk, and does not notice who knew it.' : 'Nobody else is asked.'}`)
        return
      }
      G.role(0, i, i < 2 ? 'active' : 'dim')
      if (i < 2) t.step('on', `The ${STAFF[i]} does not know. The question goes on to the ${STAFF[i + 1]}.`)
    }
    t.step('end', 'The boss does not know either, and nobody stands behind. The visitor hears “no idea”.')
  },
})

/** Your own note, or a scribble on what everybody reads. */
const notice = story({
  id: 'pl-js-pro-story-notice',
  title: 'Lunch at 1',
  blurb: 'One notice for everybody. You want another time. Where do you write it?',
  legend: { active: 'written now', pick: 'read' },
  inputs: [
    { name: 'on', label: 'You write on', type: 'string', default: 'note', hint: 'note (your own), or wall (the notice itself)' },
    num('at', 'Your lunch time', 2, 2, 5),
  ],
  random: () => ({ on: ['note', 'wall'][rint(0, 1)], at: String(rint(2, 5)) }),
  plain: [
    ['start', 'a notice hangs on the wall'],
    ['note', '    you stick a note over it'],
    ['wall', '    or you change the notice'],
    ['you', 'what do you read?'],
    ['others', 'what do the others read?'],
  ],
  play: (t, v) => {
    const note = oneOf(v.on, ['note', 'wall']) === 'note'
    const at = whole(v.at, 2, 5, 'a time')
    const G = t.grid('g', [['1', '1'], ['', '']], { rowLabels: ['notice', 'own note'], colLabels: ['you see', 'others'], dense: true })
    t.step('start', 'Lunch at 1. The notice is the same for everybody, and nobody has a note.')
    if (note) {
      G.set(1, 0, at)
      G.role(1, 0, 'active')
      t.step('note', `At your desk, a note hangs over it: lunch at ${at}.`)
    } else {
      G.set(0, 0, at)
      G.set(0, 1, at)
      G.role(0, 0, 'active').role(0, 1, 'active')
      t.step('wall', `You cross out the 1 on the wall and write ${at}. It is one notice, so it changes for all.`)
    }
    G.clear()
    G.role(note ? 1 : 0, 0, 'pick')
    t.step('you', note ? `You read your note first: ${at}. The notice behind it is hidden from you.` : `You read ${at}, just as you wanted.`)
    G.clear()
    G.role(0, 1, 'pick')
    t.step('others', note ? 'The others have no note. They read the notice: 1, as before.' : `The others read ${at}, too, and come to lunch at the wrong time. Nobody told them.`)
  },
})

/** Four steps for each piece, and only the last one is yours. */
const biscuits = story({
  id: 'pl-js-pro-story-biscuits',
  title: 'Biscuits from one cutter',
  blurb: 'The same steps for each. Only the topping is different.',
  legend: { active: 'this step', done: 'on the tray' },
  inputs: [num('n', 'Biscuits', 2, 1, 3)],
  random: () => ({ n: String(rint(1, 3)) }),
  plain: [
    ['dough', 'take a piece of dough'],
    ['shape', 'press the cutter: it gets the shape'],
    ['top', 'put the topping on'],
    ['tray', 'lay it on the tray'],
    ['done', 'the cutter is as it was'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 3, 'a number of biscuits')
    const tops = ['nut', 'jam', 'mint']
    const G = t.grid('g', [['', ''], ['', ''], ['', '']].slice(0, n), { rowLabels: ['1st', '2nd', '3rd'].slice(0, n), colLabels: ['shape', 'topping'], dense: true })
    for (let i = 0; i < n; i++) {
      const paint = () => {
        G.clear()
        for (let k = 0; k < i; k++) G.role(k, 0, 'done').role(k, 1, 'done')
      }
      paint()
      G.set(i, 0, 'lump')
      G.role(i, 0, 'active')
      t.step('dough', `Biscuit ${i + 1}: a lump of dough, with nothing on it.`)
      G.set(i, 0, 'star')
      t.step('shape', 'The cutter gives it the shape. You don’t have to draw a star.')
      paint()
      G.set(i, 1, tops[i])
      G.role(i, 1, 'active')
      t.step('top', `The topping: ${tops[i]}. This is the only thing you had to say.`)
      paint()
      G.role(i, 0, 'done').role(i, 1, 'done')
      t.step('tray', 'Finished. It is handed over.')
    }
    t.step('done', `${n === 1 ? 'One biscuit' : `${n} biscuits`}, one cutter. ${n === 1 ? 'It can make forty more.' : 'They have the shape in common, and each has a topping of its own.'}`)
  },
})

/** A book for each helper, or one on the shelf. */
const manual = story({
  id: 'pl-js-pro-story-manual',
  title: 'A mistake on page 7',
  blurb: 'Every helper must read the right page. How many books have to be corrected?',
  legend: { active: 'corrected now', done: 'right', compare: 'still wrong' },
  inputs: [
    { name: 'way', label: 'Books', type: 'string', default: 'own', hint: 'own (one each), or shelf (one for all)' },
    num('n', 'Helpers', 4, 1, 5),
  ],
  random: () => ({ way: ['own', 'shelf'][rint(0, 1)], n: String(rint(2, 5)) }),
  plain: [
    ['start', 'page 7 is wrong'],
    ['fix', 'correct one book'],
    ['check', 'does every helper read it right?'],
  ],
  play: (t, v) => {
    const own = oneOf(v.way, ['own', 'shelf']) === 'own'
    const n = whole(v.n, 1, 5, 'a number of helpers')
    const books = own ? n : 1
    const B = t.array('b', Array.from({ length: books }, () => 'old'), { label: own ? 'a book for each helper' : 'one book on the shelf', index: false })
    for (let i = 0; i < books; i++) B.role(i, 'compare')
    t.step('start', `${n === 1 ? 'One helper' : `${n} helpers`}, ${books === 1 ? 'one book' : `${books} books`}. Page 7 says something wrong.`)
    for (let i = 0; i < books; i++) {
      B.clear()
      for (let k = 0; k < i; k++) B.role(k, 'done')
      for (let k = i + 1; k < books; k++) B.role(k, 'compare')
      B.set(i, 'new')
      B.role(i, 'active')
      t.step('fix', own ? `Find helper ${i + 1} and correct the book. ${i + 1 < books ? `${books - i - 1} still wrong.` : 'That was the last one.'}` : 'Correct the book on the shelf.')
    }
    B.clear()
    for (let k = 0; k < books; k++) B.role(k, 'done')
    t.step('check', own ? `Yes, after ${books === 1 ? 'one correction' : `${books} corrections`}. With a hundred helpers, it would be a hundred.` : `Yes, all of them, after one correction. ${n === 1 ? 'A second helper' : 'One more helper'} would need no book at all.`)
  },
})

export const stories: Algorithm[] = [clerks, notice, biscuits, manual]
