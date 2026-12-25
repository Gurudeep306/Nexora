import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* From many files to one program, before any code: the everyday problem, played out. */

const GUESTS = ['Asha', 'Ravi', 'Meena', 'Om']
/** macros: one letter, many names. */
const letters = story({
  id: 'pl-c-bld-story-letters',
  title: 'One invitation, many guests',
  blurb: 'A helper replaces one word by another. The helper does not read the letter.',
  legend: { active: 'the word to replace', write: 'replaced' },
  inputs: [num('n', 'Guests', 3, 1, 4)],
  random: () => ({ n: String(rint(2, 4)) }),
  plain: [
    ['write', 'write the letter once, with NAME in it'],
    ['copy', 'take a fresh copy of the letter'],
    ['swap', 'cross out NAME, write the guest there'],
    ['print', 'only now is it printed and read'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 4, 'a number of guests')
    const L = t.array('letter', ['Dear', 'NAME', 'come', 'at 7'], { label: 'the letter', index: false })
    t.step('write', 'You write it once. Where the name belongs, you write NAME.', { ready: 0 })
    for (let i = 0; i < n; i++) {
      L.clear()
      L.set(1, 'NAME')
      L.role(1, 'active')
      t.step('copy', 'A fresh copy. The helper looks for the four letters NAME, and for nothing else.', { ready: i })
      L.clear()
      L.set(1, GUESTS[i])
      L.role(1, 'write')
      t.step('swap', `NAME becomes ${GUESTS[i]}. Whether that makes sense, the helper does not ask.`, { ready: i + 1 })
    }
    L.clear()
    t.step('print', `Now ${n === 1 ? 'one letter goes' : `${n} letters go`} to the printer. In what is printed, the word NAME does not exist any more.`, { ready: n })
  },
})

/** linking: a dish on many menus, cooked in one kitchen. */
const kitchens = story({
  id: 'pl-c-bld-story-kitchens',
  title: 'Many menus, one kitchen',
  blurb: 'Three branches have dosa on the menu. Before opening day, somebody looks who cooks it.',
  legend: { active: 'looked at now', found: 'cooks it', removed: 'a problem' },
  inputs: [num('k', 'Kitchens that cook dosa', 1, 0, 2)],
  random: () => ({ k: String(rint(0, 2)) }),
  plain: [
    ['menus', 'every branch puts it on the menu'],
    ['look', 'look into every kitchen'],
    ['none', 'nobody cooks it: do not open'],
    ['one', 'just one cooks it: send all orders there'],
    ['two', 'two cook it: do not open'],
  ],
  play: (t, v) => {
    const k = whole(v.k, 0, 2, 'a number of kitchens')
    const M = t.array('menus', ['dosa', 'dosa', 'dosa'], { label: 'on the menu in three branches', index: false })
    const K = t.array('kitchens', ['?', '?'], { label: 'cooked in kitchen A and B', index: false })
    t.step('menus', 'The menus only say that there is dosa. They say nothing about who makes it, and that is fine.')
    for (let i = 0; i < 2; i++) {
      K.clear()
      K.set(i, i < k ? 'dosa' : 'no dosa')
      K.role(i, 'active')
      t.step('look', `Look into kitchen ${'AB'[i]}: ${i < k ? 'dosa is made here' : 'no dosa here'}.`)
    }
    K.clear()
    M.clear()
    if (k === 0) {
      for (let i = 0; i < 3; i++) M.role(i, 'removed')
      t.step('none', 'Three menus promise it, and nobody makes it. The doors stay shut until that is settled.')
    } else if (k === 1) {
      K.role(0, 'found')
      t.step('one', 'Three menus, one kitchen. Every order has just one place to go. Open the doors.')
    } else {
      for (let i = 0; i < 2; i++) K.role(i, 'removed')
      t.step('two', 'Two kitchens, perhaps two recipes. Which one is meant? Nobody may guess, so the doors stay shut.')
    }
  },
})

const SHIRTS = ['red', 'blue', 'white', 'green']
/** make: which shirts must be ironed again? */
const shirts = story({
  id: 'pl-c-bld-story-shirts',
  title: 'Which shirts must be ironed?',
  blurb: 'Nobody remembers what was done to each shirt. The two times say it.',
  legend: { compare: 'compared now', active: 'ironed again', done: 'left alone' },
  inputs: [num('w', 'Shirts washed today', 1, 0, 4)],
  random: () => ({ w: String(rint(0, 4)) }),
  plain: [
    ['start', 'a note on each shirt: washed, ironed'],
    ['look', 'compare the two times'],
    ['iron', '    washed later: iron it, note the time'],
    ['skip', '    ironed later: leave it'],
    ['done', 'count the work'],
  ],
  play: (t, v) => {
    const w = whole(v.w, 0, 4, 'a number of shirts')
    const G = t.grid('g', SHIRTS.map((c, i) => [c, i < w ? 'day 9' : 'day 2', 'day 3']), { colLabels: ['shirt', 'washed', 'ironed'] })
    let ironed = 0
    t.step('start', 'Today is day 9. Four shirts, and on each a note with two days.', { ironed })
    SHIRTS.forEach((c, i) => {
      G.clear()
      G.role(i, 1, 'compare').role(i, 2, 'compare')
      t.step('look', i < w ? `The ${c} one: washed on day 9, ironed on day 3.` : `The ${c} one: washed on day 2, ironed on day 3.`, { ironed })
      G.clear()
      if (i < w) {
        G.set(i, 2, 'day 9')
        G.role(i, 2, 'active')
        t.step('iron', 'Washed after it was ironed. So the ironing is out of date: do it again.', { ironed: ++ironed })
      } else {
        G.role(i, 2, 'done')
        t.step('skip', 'Ironed after it was washed. Nothing to do.', { ironed })
      }
    })
    G.clear()
    t.step('done', `${ironed} of 4 ironed. ${ironed === 4 ? 'This time all of them needed it.' : 'The others were good, and looking at two times was enough to know it.'}`, { ironed })
  },
})

export const stories: Algorithm[] = [letters, kitchens, shirts]
