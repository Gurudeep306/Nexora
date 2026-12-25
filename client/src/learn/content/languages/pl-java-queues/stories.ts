import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Queues, before any code: a bank, a canteen, an emergency room and a talent show. */

/** ArrayDeque: nobody moves, only the sign does. */
const bank = story({
  id: 'pl-java-q-story-bank',
  title: 'Now serving …',
  blurb: 'Everyone sits down with a number. Only the sign on the wall changes.',
  legend: { active: 'called now', dim: 'served' },
  inputs: [num('k', 'Customers served', 3, 1, 5)],
  random: () => ({ k: String(rint(1, 5)) }),
  plain: [
    ['start', 'five people sit, each with a number'],
    ['call', 'the sign goes on to the next number'],
    ['done', 'how often did anyone move up?'],
  ],
  play: (t, v) => {
    const k = whole(v.k, 1, 5, 'a number')
    const S = t.array('seats', [11, 12, 13, 14, 15], { label: 'people in their seats', index: false })
    const W = t.array('sign', ['–'], { label: 'now serving', index: false })
    t.step('start', 'Numbers 11 to 15 sit and wait. The counter opens.')
    for (let i = 0; i < k; i++) {
      S.clear()
      for (let j = 0; j < i; j++) S.role(j, 'dim')
      S.role(i, 'active')
      W.set(0, 11 + i)
      t.step('call', `The sign says ${11 + i}. That one goes to the counter, and all the others stay seated.`)
    }
    S.clear()
    for (let j = 0; j < k; j++) S.role(j, 'dim')
    let moves = 0
    for (let i = 0; i < k; i++) moves += 4 - i
    t.step('done', `${k} served, and nobody changed seats. In a line that moves up, people would have made ${moves} moves.`)
  },
})

/** Stack or queue: the same three, taken from two ends. */
const canteen = story({
  id: 'pl-java-q-story-canteen',
  title: 'Plates and people',
  blurb: 'Three plates are piled up, and three people line up. In both, 1 came first and 3 came last.',
  legend: { pick: 'goes next' },
  inputs: [num('k', 'How many go', 2, 1, 3)],
  random: () => ({ k: String(rint(1, 3)) }),
  plain: [
    ['start', '1 came first, then 2, then 3'],
    ['pile', 'from the pile: the one on top'],
    ['line', 'from the line: the one in front'],
    ['done', 'compare the two orders'],
  ],
  snug: true,
  play: (t, v) => {
    const k = whole(v.k, 1, 3, 'a number')
    const P = t.array('pile', [3, 2, 1], { label: 'pile of plates, the top one on the left', index: false })
    const L = t.array('line', [1, 2, 3], { label: 'line of people, the front on the left', index: false })
    const gone: [number[], number[]] = [[], []]
    t.step('start', 'Both began with 1, and ended with 3. A plate is taken from the top, a person from the front.')
    for (let i = 0; i < k; i++) {
      for (const [A, step, k2] of [[P, 'pile', 0], [L, 'line', 1]] as const) {
        P.clear()
        L.clear()
        A.role(0, 'pick')
        const x = Number(A.get(0))
        t.step(step, k2 ? `Next in line is person ${x}, the one who has waited longest.` : `The next plate is ${x}, the one put down last.`)
        A.remove(0)
        gone[k2].push(x)
      }
    }
    P.clear()
    L.clear()
    t.step('done', `From the pile: ${gone[0].join(', ')}. From the line: ${gone[1].join(', ')}. The newest goes first, or the oldest.`)
  },
})

/** PriorityQueue: always the most urgent of those who are there. */
const urgent = story({
  id: 'pl-java-q-story-urgent',
  title: 'Who sees the doctor next?',
  blurb: 'A smaller number is more urgent. When a doctor is free, only one question counts.',
  legend: { pick: 'the most urgent one' },
  inputs: [{ name: 'a', label: 'Urgency, as they came (2 to 5 numbers, 1 to 9)', type: 'array', default: '4 2 5 1', maxLen: 5 }],
  random: () => ({ a: rarr(rint(3, 5), 1, 9).join(' ') }),
  plain: [
    ['start', 'they sit as they came'],
    ['next', 'a doctor is free: find the most urgent'],
    ['done', 'the room is empty'],
  ],
  snug: true,
  play: (t, v) => {
    const a = wholes(v.a, 1, 9, 2, 5)
    const R = t.array('room', a, { label: 'waiting, as they came', index: false })
    const D = t.array('seen', [], { label: 'seen by a doctor, in this order', capacity: a.length, index: false })
    t.step('start', `${a.length} patients. 1 is the most urgent there can be.`)
    while (R.length) {
      const now = R.values().map(Number)
      const best = now.indexOf(Math.min(...now))
      R.clear()
      R.role(best, 'pick')
      t.step('next', `A doctor is free. The most urgent one here is ${now[best]}.${best ? ' Others came earlier, and have to wait.' : ''}`)
      R.clear()
      R.remove(best)
      D.push(now[best])
    }
    t.step('done', 'At each call, only the most urgent one mattered. Nobody ever had to sort the whole room.')
  },
})

/** Top k: the weakest of the best gives up the chair. */
const show = story({
  id: 'pl-java-q-story-show',
  title: 'Three chairs for the best',
  blurb: 'Singers come one by one. Only three chairs are there.',
  legend: { active: 'on stage', compare: 'the weakest in a chair', new: 'just sat down' },
  inputs: [{ name: 'a', label: 'Points, one singer after another (3 to 6 numbers)', type: 'array', default: '6 9 4 7 3 8', maxLen: 6 }],
  random: () => ({ a: rarr(rint(4, 6), 1, 10).join(' ') }),
  plain: [
    ['start', 'three empty chairs'],
    ['sit', 'a chair is free: sit down'],
    ['swap', 'better than the weakest one: take that chair'],
    ['home', 'not better: go home'],
    ['done', 'the best three are left'],
  ],
  snug: true,
  play: (t, v) => {
    const a = wholes(v.a, 0, 99, 3, 6)
    const S = t.array('stage', a, { label: 'the singers, in order', index: false, dense: true })
    const C = t.array('chairs', [], { label: 'the chairs', capacity: 3, index: false })
    t.step('start', `${a.length} singers, three chairs. Who comes later, nobody knows yet.`)
    a.forEach((x, i) => {
      S.clear()
      C.clear()
      S.role(i, 'active')
      if (C.length < 3) {
        C.push(x)
        C.role(C.length - 1, 'new')
        t.step('sit', `${x} points. There is a free chair.`)
        return
      }
      const now = C.values().map(Number)
      const worst = now.indexOf(Math.min(...now))
      if (x > now[worst]) {
        C.set(worst, x)
        C.role(worst, 'new')
        t.step('swap', `${x} points. The weakest in a chair has ${now[worst]}, and has to go.`)
      } else {
        C.role(worst, 'compare')
        t.step('home', `${x} points. Even the weakest in a chair has ${now[worst]}. No chair for ${x}.`)
      }
    })
    S.clear()
    C.clear()
    t.step('done', 'The best three sit here. Each time, one look was enough: at the weakest of the three.')
  },
})

export const stories: Algorithm[] = [bank, canteen, urgent, show]
