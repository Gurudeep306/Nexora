import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { words } from '../javaInput'

/* Maps, before any code: a cloakroom, a blackboard, visiting cards and a price list. */

const COATS = ['red', 'fur', 'cap', 'bag', 'hat']

/** HashMap: the ticket says which hook. */
const cloak = story({
  id: 'pl-java-map-story-cloak',
  title: 'With and without a ticket',
  blurb: 'Two guests want the same thing back. One has lost the ticket.',
  legend: { active: 'looked at now', done: 'looked at in vain', pick: 'found' },
  inputs: [num('n', 'It hangs on hook', 3, 0, 4)],
  random: () => ({ n: String(rint(0, 4)) }),
  plain: [
    ['start', 'five things on five hooks'],
    ['search', 'no ticket: look at one hook after another'],
    ['there', 'found it, after all these looks'],
    ['go', 'with a ticket: straight to the hook'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 4, 'a hook')
    const H = t.array('hooks', COATS, { label: 'the hooks' })
    t.step('start', `Somebody comes for the ${COATS[n]}. The ticket is lost.`)
    for (let i = 0; i < n; i++) {
      H.clear()
      for (let k = 0; k < i; k++) H.role(k, 'done')
      H.role(i, 'active')
      t.step('search', `Hook ${i}: ${COATS[i]}. No, go on.`)
    }
    H.clear()
    for (let k = 0; k < n; k++) H.role(k, 'done')
    H.role(n, 'pick')
    t.step('there', `Hook ${n}: here it is, after ${n + 1} look${n ? 's' : ''}. With 500 hooks it could be 500.`)
    H.clear()
    H.role(n, 'pick')
    t.step('go', `The next evening the ticket is there, and says ${n}. One look, however many hooks there are.`)
  },
})

/** merge: a new name gets a line, a known one gets a stroke. */
const votes = story({
  id: 'pl-java-map-story-votes',
  title: 'Votes on the blackboard',
  blurb: 'Each slip of paper holds one name. The board needs one line for each name.',
  legend: { new: 'a new line', write: 'one stroke more' },
  inputs: [{ name: 's', label: 'Votes (2 to 7 names)', type: 'string', default: 'Om Ela Om Jay Om', hint: 'names of up to 5 letters' }],
  random: () => ({ s: Array.from({ length: rint(4, 6) }, () => ['Om', 'Ela', 'Jay'][rint(0, 2)]).join(' ') }),
  plain: [
    ['start', 'the board is empty'],
    ['new', 'a new name: a line with one stroke'],
    ['known', 'a known name: one stroke more'],
    ['done', 'all slips are read'],
  ],
  play: (t, v) => {
    const all = words(v.s, 2, 7, 5)
    const B = t.map('board', { label: 'the blackboard' })
    t.step('start', `${all.length} slips in the box, and nothing on the board.`)
    for (const x of all) {
      B.clear()
      if (B.has(x)) {
        B.add(x)
        B.mark(x, 'write')
        t.step('known', `${x} is on the board. One stroke more: ${B.get(x)}.`)
      } else {
        B.set(x, 1)
        B.mark(x, 'new')
        t.step('new', `${x} is not on the board yet. A new line, with one stroke.`)
      }
    }
    B.clear()
    t.step('done', `${all.length} slips, ${B.size} name${B.size === 1 ? '' : 's'}. For each slip there were only two cases: new, or known.`)
  },
})

/** Three orders: the same cards, kept in two ways. */
const cards = story({
  id: 'pl-java-map-story-cards',
  title: 'Two boxes for visiting cards',
  blurb: 'In one box you put each new card at the back. In the other you look for its place.',
  legend: { new: 'the new card' },
  inputs: [{ name: 's', label: 'Cards, as they come (2 to 5 names)', type: 'string', default: 'Ravi Asha Zoya Dev', hint: 'different names of up to 4 letters' }],
  random: () => ({ s: ['Ravi Asha Zoya Dev', 'Om Ela Jay', 'Zoya Om Dev Asha'][rint(0, 2)] }),
  plain: [
    ['start', 'two empty boxes'],
    ['card', 'back of one box, right place in the other'],
    ['done', 'the same cards, in two orders'],
  ],
  snug: true,
  play: (t, v) => {
    const all = words(v.s, 2, 5, 4)
    if (new Set(all).size < all.length) throw new Error('Type each name only once.')
    const A = t.array('came', [], { label: 'as they came', capacity: all.length, index: false })
    const B = t.array('abc', [], { label: 'by the alphabet', capacity: all.length, index: false })
    t.step('start', 'Two people collect the same cards, each in their own way.')
    for (const x of all) {
      A.clear()
      B.clear()
      A.push(x)
      A.role(A.length - 1, 'new')
      const at = B.values().filter((y) => String(y) < x).length
      B.insert(at, x)
      B.role(at, 'new')
      t.step('card', `${x}: to the back in one box. In the other, ${at ? `after ${B.get(at - 1)}` : 'to the front'}.`)
    }
    A.clear()
    B.clear()
    t.step('done', 'Both boxes hold every card. The first tells who came when, the second is quick to look through by name.')
  },
})

const FROM = [0, 5, 10, 20]
const COST = [40, 60, 90, 150]
/** TreeMap: the step that a weight has reached. */
const parcel = story({
  id: 'pl-java-map-story-parcel',
  title: 'What does this parcel cost?',
  blurb: 'The list names only the weights where the price changes.',
  legend: { active: 'reached?', done: 'reached', pick: 'your price' },
  inputs: [num('kg', 'Your parcel in kg', 7, 0, 30)],
  random: () => ({ kg: String(rint(0, 30)) }),
  plain: [
    ['start', 'the price list has four steps'],
    ['up', 'heavy enough for this step: climb it'],
    ['stop', 'not heavy enough: stay where you are'],
    ['done', 'the last step you reached is your price'],
  ],
  play: (t, v) => {
    const kg = whole(v.kg, 0, 30, 'a weight')
    const G = t.grid('list', [FROM, COST], { label: 'price list', rowLabels: ['from kg', 'price'], colLabels: ['', '', '', ''], dense: true })
    t.step('start', `Your parcel weighs ${kg} kg.${FROM.includes(kg) ? '' : ` No price is written for ${kg}.`}`)
    let at = 0
    for (let i = 0; i < 4; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(0, k, 'done')
      G.role(0, i, 'active')
      if (kg < FROM[i]) {
        t.step('stop', `From ${FROM[i]} kg? No, ${kg} is less. No need to look further.`)
        break
      }
      at = i
      t.step('up', `From ${FROM[i]} kg? Yes, ${kg} has reached that.`)
    }
    G.clear()
    G.role(0, at, 'done')
    G.role(1, at, 'pick')
    t.step('done', `The last step you reached starts at ${FROM[at]} kg. The price is ${COST[at]}.`)
  },
})

export const stories: Algorithm[] = [cloak, votes, cards, parcel]
