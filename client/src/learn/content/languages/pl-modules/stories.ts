import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/*
 * Modules and packages, before any code: the everyday problem of each page,
 * played out. One picture for every language, with the method in plain words.
 */

const THINGS = ['spoon', 'screw', 'stamp', 'plaster', 'nail', 'fork', 'pen', 'bandage', 'knife']
const BOXES: [string, string[]][] = [
  ['kitchen', ['spoon', 'fork', 'knife']],
  ['tools', ['screw', 'nail', '']],
  ['desk', ['stamp', 'pen', '']],
  ['first aid', ['plaster', 'bandage', '']],
]

/** Splitting: one drawer for everything, or boxes with a name. */
const drawer = story({
  id: 'pl-mod-story-drawer',
  title: 'Where are the plasters?',
  blurb: 'The same nine things: loose in one drawer, then in four boxes with a name.',
  legend: { active: 'in your hand', dim: 'not this one', found: 'found', pick: 'the right box' },
  inputs: [num('want', 'Which thing you need (1 is the first in the drawer)', 8, 1, 9)],
  random: () => ({ want: String(rint(4, 9)) }),
  plain: [
    ['start', 'first try: everything in one drawer'],
    ['rummage', 'take the next thing and look at it'],
    ['found', 'that is it'],
    ['sort', 'second try: a box for each kind, with its name on it'],
    ['name', 'read the names, open one box'],
    ['done', 'look only inside that box'],
  ],
  play: (t, v) => {
    const at = whole(v.want, 1, 9, 'a number') - 1
    const want = THINGS[at]
    const D = t.grid('drawer', [THINGS.slice(0, 3), THINGS.slice(3, 6), THINGS.slice(6, 9)], { label: 'the drawer', rowLabels: ['', '', ''], colLabels: ['', '', ''] })
    t.step('start', `You need a ${want}. The drawer holds nine things, in no order.`, { looked: 0 })
    for (let i = 0; i < at; i++) {
      D.clear()
      for (let k = 0; k < i; k++) D.role(Math.floor(k / 3), k % 3, 'dim')
      D.role(Math.floor(i / 3), i % 3, 'active')
      t.step('rummage', `A ${THINGS[i]}. Not that.`, { looked: i + 1 })
    }
    D.clear()
    for (let k = 0; k < at; k++) D.role(Math.floor(k / 3), k % 3, 'dim')
    D.role(Math.floor(at / 3), at % 3, 'found')
    t.step('found', `There: the ${want}, after ${at + 1} thing${at ? 's' : ''}. With 2,000 things in the drawer you would still be looking.`, { looked: at + 1 })
    THINGS.forEach((_, k) => D.set(Math.floor(k / 3), k % 3, ''))
    D.clear()
    const B = t.grid('boxes', BOXES.map(([, xs]) => [...xs]), { label: 'four boxes', rowLabels: BOXES.map(([n]) => n), colLabels: ['', '', ''] })
    t.step('sort', 'Empty the drawer. What belongs together goes into one box, and its name goes on the outside.', { looked: 0 })
    const row = BOXES.findIndex(([, xs]) => xs.includes(want))
    const inBox = BOXES[row][1].filter(Boolean)
    t.ask({ q: `You need a ${want}. Which box do you open?`, answer: BOXES[row][0], wrong: BOXES.filter((_, i) => i !== row).slice(0, 2).map(([n]) => n), why: 'The name on the box says what kind of things are inside.' })
    inBox.forEach((_, c) => B.role(row, c, 'active'))
    t.step('name', `Four names to read. A ${want} belongs to “${BOXES[row][0]}”. The other boxes stay shut.`, { looked: 0 })
    B.clear()
    B.role(row, inBox.indexOf(want), 'found')
    t.step('done', `The ${want} is one of ${inBox.length} things in there. And whoever puts something new away knows where it goes.`, { looked: inBox.indexOf(want) + 1 })
  },
})

/** Open and closed names: the menu and the kitchen. */
const menu = story({
  id: 'pl-mod-story-menu',
  title: 'The menu and the kitchen',
  blurb: 'A guest who takes soup from “the second pot”, and the day the cook moves the pots.',
  legend: { active: 'taken from', found: 'soup', removed: 'not soup', swap: 'moved' },
  inputs: [num('to', 'The soup moves to pot', 3, 1, 3)],
  random: () => ({ to: String([1, 3][rint(0, 1)]) }),
  plain: [
    ['walk', 'first try: walk into the kitchen, take from pot 2'],
    ['move', 'the cook puts the soup into another pot'],
    ['wrong', 'take from pot 2 again'],
    ['order', 'second try: order “soup” from the menu'],
    ['cook', 'the cook knows which pot it is'],
    ['done', 'the guest never learns about pots'],
  ],
  play: (t, v) => {
    const to = whole(v.to, 1, 3, 'a pot') - 1
    const K = t.array('kitchen', ['rice', 'soup', 'dal'], { label: 'the kitchen: pots 1, 2, 3', index: false })
    const M = t.array('menu', ['soup', 'rice', 'dal'], { label: 'the menu', index: false })
    K.role(1, 'active')
    t.step('walk', 'A guest walks into the kitchen and looks: soup is in pot 2. From now on, the guest takes from pot 2 every day.')
    K.clear()
    if (to !== 1) {
      K.swap(1, to)
      K.role(1, 'swap')
      K.role(to, 'swap')
    }
    t.step('move', to === 1 ? 'Today the cook leaves the pots where they are. Lucky guest.' : `A new day. The cook has moved the soup to pot ${to + 1}. It is the cook’s kitchen, after all.`)
    K.clear()
    const got = K.get(1)
    K.role(1, got === 'soup' ? 'found' : 'removed')
    t.step('wrong', got === 'soup' ? 'Pot 2 still has soup. But that is luck, not a promise.' : `The guest takes from pot 2 and gets ${got}. Nobody told the cook that a guest counts on that pot.`)
    K.clear()
    M.role(0, 'active')
    t.step('order', 'Now the kitchen door is shut. The guest reads the menu and orders “soup”.')
    K.role(to, 'found')
    t.step('cook', `The cook takes it from pot ${to + 1}. Tomorrow it may be another one.`)
    M.clear()
    K.clear()
    t.step('done', 'The guest needs one word, and the cook may change everything behind the door. Only the menu is a promise.')
  },
})

/** Building: chop once, use it many times. */
const onions = story({
  id: 'pl-mod-story-onions',
  title: 'Three dishes, and all need onions',
  blurb: 'Chop for each dish, or chop once and share the bowl?',
  legend: { write: 'work', done: 'taken from the bowl', pick: 'the bowl' },
  inputs: [num('dishes', 'Dishes', 3, 1, 4), num('minutes', 'Minutes to chop the onions', 6, 1, 15)],
  random: () => ({ dishes: String(rint(2, 4)), minutes: String(rint(3, 12)) }),
  plain: [
    ['each', 'first try: chop onions for this dish'],
    ['sum', 'add up the minutes'],
    ['once', 'second try: chop once, into a bowl'],
    ['take', 'the next dish takes from the bowl'],
    ['done', 'compare the minutes'],
  ],
  play: (t, v) => {
    const n = whole(v.dishes, 1, 4, 'a number of dishes')
    const m = whole(v.minutes, 1, 15, 'a number of minutes')
    const dishes = ['soup', 'salad', 'rice', 'dal'].slice(0, n)
    const G = t.grid('dishes', [[...dishes], dishes.map(() => '')], { label: 'minutes of chopping', rowLabels: ['dish', 'minutes'], colLabels: dishes.map(() => '') })
    let sum = 0
    dishes.forEach((d, i) => {
      sum += m
      G.clear()
      G.set(1, i, m)
      G.role(1, i, 'write')
      t.step('each', `For the ${d}: take onions, chop, clean the board. ${m} minute${m === 1 ? '' : 's'}.`, { minutes: sum })
    })
    G.clear()
    t.step('sum', n > 1 ? `${sum} minutes, and ${n} times the very same onions.` : `${sum} minutes. With one dish, it makes no difference yet.`, { minutes: sum })
    dishes.forEach((_, i) => G.set(1, i, ''))
    const B = t.array('bowl', ['onions'], { label: 'the bowl in the middle', index: false })
    B.role(0, 'pick')
    t.step('once', `Again. Chop once, for everybody: ${m} minute${m === 1 ? '' : 's'}. Put the bowl where all can reach it.`, { minutes: m })
    B.clear()
    dishes.forEach((d, i) => {
      G.clear()
      G.set(1, i, 0)
      G.role(1, i, 'done')
      t.step('take', `The ${d} takes from the bowl. No knife, no board.`, { minutes: m })
    })
    G.clear()
    t.step('done', `${m} instead of ${sum}. Chop again only when the onions themselves change.`, { minutes: m })
  },
})

/** Layout: two keys, each locked in by the other. */
const keys = story({
  id: 'pl-mod-story-keys',
  title: 'Each key is locked in somewhere',
  blurb: 'To open one, you need another one first. Follow it round.',
  legend: { active: 'you want to open this', removed: 'here you have been before', found: 'can be opened now', done: 'open' },
  inputs: [num('n', 'Locked things', 2, 2, 4)],
  random: () => ({ n: String(rint(2, 4)) }),
  plain: [
    ['want', 'to open this, you need its key'],
    ['circle', 'you have come back to where you began'],
    ['hook', 'hang one key on a hook that needs no key'],
    ['open', 'take the key, open the next one'],
    ['done', 'everything is open'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 2, 4, 'a number')
    const things = ['cupboard', 'box', 'drawer', 'safe'].slice(0, n)
    const where = things.map((_, i) => things[(i + 1) % n])
    const G = t.grid('keys', things.map((x, i) => [x, where[i]]), { label: 'where is each key?', rowLabels: things.map(() => ''), colLabels: ['to open', 'key is in'] })
    things.forEach((x, i) => {
      G.clear()
      for (let k = 0; k < i; k++) G.role(k, 0, 'dim')
      G.role(i, 0, 'active')
      G.role(i, 1, 'active')
      t.step('want', `You want to open the ${x}. Its key is in the ${where[i]}, and that is locked too.`)
    })
    G.clear()
    G.role(0, 0, 'removed')
    G.role(n - 1, 1, 'removed')
    t.step('circle', `The ${things[0]}? That is where you began. There is no first one, so nothing can ever be opened.`)
    G.clear()
    G.set(n - 1, 1, 'hook')
    G.role(n - 1, 1, 'found')
    t.step('hook', `Hang the key of the ${things[n - 1]} on a hook at the door. A hook needs no key, so now there is a first one.`)
    for (let i = n - 1; i >= 0; i--) {
      G.clear()
      for (let k = n - 1; k > i; k--) G.role(k, 0, 'done')
      G.role(i, 0, 'found')
      t.step('open', i === n - 1 ? `Take the key from the hook and open the ${things[i]}. In it lies the next key.` : `With that key, open the ${things[i]}.`)
    }
    G.clear()
    things.forEach((_, k) => G.role(k, 0, 'done'))
    t.step('done', 'All open. Nothing had to be thrown away: one thing moved to a third place, and the circle became a line.')
  },
})

export const stories: Algorithm[] = [drawer, menu, onions, keys]
