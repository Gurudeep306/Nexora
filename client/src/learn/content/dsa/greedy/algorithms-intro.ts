import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/*
 * Greedy: everyday pictures that come before an algorithm. Their "code" is a
 * plain-words procedure on purpose: the learner has not met the algorithm yet.
 */

/* ───────────── Fixed-length codes against short codes for common letters ───────────── */

const LETTERS = [
  { ch: 'A', times: 45, code: '0' },
  { ch: 'B', times: 13, code: '101' },
  { ch: 'C', times: 12, code: '100' },
  { ch: 'D', times: 16, code: '111' },
  { ch: 'E', times: 9, code: '1101' },
  { ch: 'F', times: 5, code: '1100' },
]

export const grBitBill: Algorithm = {
  id: 'gr-bit-bill',
  title: 'What each letter costs',
  blurb: 'The same file, paid for with equal codes and with codes of different lengths.',
  legend: { active: 'letter being paid for', done: 'paid' },
  inputs: [],
  code: {
    pseudo: `
for each letter
  equal bill ← equal bill + times × 3             // @pay
  mixed bill ← mixed bill + times × its own code length   // @pay
compare the two bills                            // @start,done`,
  },
  run: () =>
    trace((t) => {
      const g = t.grid(
        'bill',
        LETTERS.map((l) => [l.times, 3, '', l.code, '']),
        { label: 'bits used by each letter', rowLabels: LETTERS.map((l) => l.ch), colLabels: ['times', 'equal', 'bits', 'code', 'bits'] },
      )
      let equal = 0
      let mixed = 0
      t.step('start', 'Left: every letter costs 3 bits. Right: common letters get short codes, rare ones get long codes.', { equal, mixed })
      LETTERS.forEach((l, i) => {
        const a = l.times * 3
        const b = l.times * l.code.length
        equal += a
        mixed += b
        g.clear()
        for (let j = 0; j < i; j++) for (const c of [2, 4]) g.role(j, c, 'done')
        g.set(i, 2, a)
        g.set(i, 4, b)
        g.role(i, 4, 'active')
        const how = b < a ? `saves ${a - b}` : b > a ? `costs ${b - a} more` : 'costs the same'
        t.step('pay', `${l.ch} appears ${l.times} times: ${l.times} × 3 = ${a} bits, or ${l.times} × ${l.code.length} = ${b} with its own code. It ${how}.`, { equal, mixed })
      })
      g.clear()
      t.step('done', `The bill falls from ${equal} bits to ${mixed}. The rare letters lost a little; the common letter A won a lot.`, { equal, mixed })
    }),
}

/* ───────────── A near-sighted driver ───────────── */

export const grNearRoad: Algorithm = {
  id: 'gr-near-road',
  title: 'The near-sighted driver',
  blurb: 'Always taking the shortest next road, against looking at the whole trip.',
  legend: { active: 'where we are', done: 'road taken', dim: 'the road we refused' },
  inputs: [],
  code: {
    pseudo: `
stand at Home                                // @start
until we reach the Office
  look only at the roads leaving this place  // @look
  take the shortest one                      // @take
add up the whole trip                        // @total
now try the road we refused                  // @other`,
  },
  run: () =>
    trace((t) => {
      const G = t.graph(
        'map',
        [
          { id: 'Home', x: 8, y: 50 },
          { id: 'Market', x: 50, y: 12 },
          { id: 'Bridge', x: 50, y: 88 },
          { id: 'Office', x: 92, y: 50 },
        ],
        [
          { from: 'Home', to: 'Market', w: 2 },
          { from: 'Home', to: 'Bridge', w: 4 },
          { from: 'Market', to: 'Office', w: 12 },
          { from: 'Bridge', to: 'Office', w: 3 },
        ],
        { label: 'roads, in km', directed: true },
      )
      G.role('Home', 'active')
      t.step('start', 'We drive from Home to the Office, and we can only see the roads right in front of us.', { km: 0 })
      G.edgeRole('Home', 'Market', 'compare').edgeRole('Home', 'Bridge', 'compare')
      t.step('look', 'From Home: 2 km to the Market, or 4 km to the Bridge.', { km: 0 })
      G.clear().edgeRole('Home', 'Market', 'done').edgeRole('Home', 'Bridge', 'dim').role('Home', 'done').role('Market', 'active')
      t.step('take', '2 is less than 4, so we go to the Market. It looks like a good choice.', { km: 2 })
      G.edgeRole('Market', 'Office', 'compare')
      t.step('look', 'From the Market there is only one road, and it is 12 km long. We could not see it from Home.', { km: 2 })
      G.edgeRole('Market', 'Office', 'done').role('Market', 'done').role('Office', 'active')
      t.step('total', 'We arrive after 2 + 12 = 14 km.', { km: 14 })
      G.clear().edgeRole('Home', 'Market', 'dim').edgeRole('Market', 'Office', 'dim').edgeRole('Home', 'Bridge', 'done').edgeRole('Bridge', 'Office', 'done').role('Office', 'active')
      t.step('other', 'The road we refused gives 4 + 3 = 7 km, half as long. The first step looked worse, but the whole trip is better.', { km: 7 })
    }),
}

export const algorithmsIntro = [grBitBill, grNearRoad]
