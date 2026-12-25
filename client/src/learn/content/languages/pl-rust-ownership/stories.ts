import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Ownership, before any code: lockers whose keys walk away, and a scooter that is sold. */

const GUESTS = ['Asha', 'Om', 'Ravi', 'Tara', 'Zoya']
/** A key that isn't handed in blocks its locker for good. */
const lockers = story({
  id: 'pl-rust-own-story-lockers',
  title: 'Three lockers, five guests',
  blurb: 'Each guest takes a locker, and leaves later. Some forget to hand in the key.',
  legend: { active: 'in use now', dim: 'locked, and no key' },
  inputs: [num('n', 'Guests who forget the key', 2, 0, 5)],
  random: () => ({ n: String(rint(0, 5)) }),
  plain: [
    ['start', 'three lockers are free'],
    ['in', 'a guest takes a free locker'],
    ['back', '    leaves, and hands in the key'],
    ['lost', '    leaves with the key: blocked'],
    ['none', 'no free locker left'],
    ['done', 'all the guests have been'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 5, 'a number of guests')
    const L = t.array('lockers', ['', '', ''], { label: 'the lockers', dense: true })
    const G = t.array('guest', ['–'], { label: 'the guest', dense: true, index: false })
    let lost = 0
    const paint = () => {
      L.clear()
      for (let k = 0; k < lost; k++) L.role(k, 'dim')
    }
    t.step('start', n === 0 ? 'Suppose leaving itself hands in the key, so nobody can forget it.' : `${n === 1 ? 'One guest' : n === 5 ? 'All five guests' : `${n} of the guests`} will forget the key today.`)
    for (let i = 0; i < GUESTS.length; i++) {
      paint()
      G.set(0, GUESTS[i])
      if (lost === 3) {
        t.step('none', `${GUESTS[i]} stands there with a suitcase. Three lockers, nobody uses them, and none can be had.`)
        return
      }
      L.set(lost, 'full')
      L.role(lost, 'active')
      t.step('in', `${GUESTS[i]} takes locker ${lost}.`)
      if (i < n) {
        L.set(lost, 'gone')
        lost++
        paint()
        t.step('lost', `${GUESTS[i]} leaves with the key in a pocket. Nobody can use locker ${lost - 1} any more.`)
      } else {
        L.set(lost, '')
        paint()
        t.step('back', `${GUESTS[i]} leaves and hands in the key. Locker ${lost} is free for the next one.`)
      }
    }
    paint()
    G.set(0, '–')
    t.step('done', lost ? `${lost === 1 ? 'One locker is' : `${lost} lockers are`} lost for good. Every day it could be more, until nothing is left.` : 'Five guests, and all three lockers are free again. Nobody had to think of it.')
  },
})

const OWNERS = ['Asha', 'Om', 'Ravi', 'Tara']
/** The papers change hands; the scooter stays where it is. */
const scooter = story({
  id: 'pl-rust-own-story-scooter',
  title: 'The scooter is sold',
  blurb: 'The scooter stands in the yard. Whoever holds the papers owns it.',
  legend: { active: 'holds the papers', dim: 'has sold it' },
  inputs: [num('n', 'Times it is sold', 2, 1, 3)],
  random: () => ({ n: String(rint(1, 3)) }),
  plain: [
    ['start', 'Asha has the papers'],
    ['sell', 'the papers go to the next person'],
    ['ask', 'may the last seller still sell it?'],
    ['end', 'the end: the owner scraps it, once'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 3, 'a number of sales')
    const P = t.grid('people', [OWNERS, OWNERS.map((_, i) => (i ? '' : 'yes'))], { label: 'who has the papers?', rowLabels: ['who', 'papers'], colLabels: ['1', '2', '3', '4'], dense: true })
    const Y = t.array('yard', ['', 'bike', ''], { label: 'the yard', dense: true, index: false })
    P.role(1, 0, 'active')
    t.step('start', 'The scooter stands in the middle of the yard. Asha has the only papers.')
    for (let k = 1; k <= n; k++) {
      P.clear()
      for (let j = 0; j < k; j++) P.role(1, j, 'dim')
      P.set(1, k - 1, '')
      P.set(1, k, 'yes')
      P.role(1, k, 'active')
      t.step('sell', `${OWNERS[k - 1]} sells it to ${OWNERS[k]}. One sheet of paper changes hands, and the scooter hasn’t moved.`)
    }
    t.step('ask', `Could ${OWNERS[n - 1]} sell it once more? No: no papers, no sale.`)
    Y.set(1, '')
    P.set(1, n, '')
    P.clear()
    t.step('end', `One day ${OWNERS[n]} has it scrapped. Only one person could, so it was done once, and never twice.`)
  },
})

export const stories: Algorithm[] = [lockers, scooter]
