import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/*
 * DP II: everyday pictures that come before an algorithm. Their "code" is a
 * plain-words procedure on purpose: the learner has not met the table yet.
 */

/* ───────────── Two ways to turn flaw into lawn ───────────── */

export const dp2TwoEdits: Algorithm = {
  id: 'dp2-two-edits',
  title: 'Two ways to turn flaw into lawn',
  blurb: 'The same change, made with four edits and with two.',
  legend: { swap: 'letter changed', new: 'letter added', removed: 'letter to delete' },
  inputs: [],
  code: {
    pseudo: `
first way: replace letter by letter     // @start,replace
second way: start again from flaw       // @restart
  delete the first letter               // @mark,delete
  add a letter at the end               // @insert
compare the number of edits             // @done`,
  },
  run: () =>
    trace((t) => {
      const A = t.array('word', [...'flaw'], { label: 'the word we are changing' })
      t.array('goal', [...'lawn'], { label: 'the word we want' })
      let edits = 0
      t.step('start', 'We want lawn. First way: fix each letter where it stands.', { edits })
      ;[...'lawn'].forEach((ch, i) => {
        const old = A.get(i)
        A.clear().set(i, ch)
        A.role(i, 'swap')
        edits++
        t.step('replace', `Replace ${old} by ${ch}. That is ${edits} edit${edits > 1 ? 's' : ''}.`, { edits })
      })
      A.clear()
      ;[...'flaw'].forEach((ch, i) => A.set(i, ch))
      edits = 0
      t.step('restart', 'Four edits. Now start again, and notice that law is already inside flaw.', { edits })
      A.role(0, 'removed')
      t.step('mark', 'Only the f is in the way.', { edits })
      A.clear().remove(0)
      edits++
      t.step('delete', 'Delete f. The other three letters slide into place for free.', { edits })
      A.push('n')
      A.role(3, 'new')
      edits++
      t.step('insert', 'Add n at the end. Done with 2 edits.', { edits })
      A.clear()
      t.step('done', 'Two edits, not four. The number we want is the fewest over all ways, so we need a method that considers them all.', { edits })
    }),
}

/* ───────────── The same product, bracketed twice ───────────── */

export const dp2Brackets: Algorithm = {
  id: 'dp2-brackets',
  title: 'The same product, bracketed in two ways',
  blurb: 'Three matrices, one answer, very different amounts of work.',
  legend: { active: 'this multiplication', done: 'finished' },
  inputs: [
    { name: 'p', label: 'A is p × q: p', type: 'number', default: '10', min: 1, max: 200 },
    { name: 'q', label: 'B is q × r: q', type: 'number', default: '100', min: 1, max: 200 },
    { name: 'r', label: 'C is r × s: r', type: 'number', default: '5', min: 1, max: 200 },
    { name: 's', label: 's', type: 'number', default: '50', min: 1, max: 200 },
  ],
  code: {
    pseudo: `
(A · B) · C                                  // @start
  multiply A and B, then the result and C    // @left1,left2
A · (B · C)
  multiply B and C, then A and the result    // @right1,right2
compare the work                             // @done`,
  },
  run: ({ p, q, r, s }) =>
    trace((t) => {
      const [P, Q, R, S] = [p, q, r, s].map(Number)
      const g = t.grid('work', [['', '', ''], ['', '', '']], {
        label: `multiplications needed: A is ${P}×${Q}, B is ${Q}×${R}, C is ${R}×${S}`,
        rowLabels: ['(A·B)·C', 'A·(B·C)'],
        colLabels: ['first', 'second', 'total'],
      })
      t.step('start', 'Multiplying an a × b matrix by a b × c matrix takes a · b · c small multiplications.')
      const l1 = P * Q * R
      const l2 = P * R * S
      const r1 = Q * R * S
      const r2 = P * Q * S
      g.set(0, 0, l1)
      g.role(0, 0, 'active')
      t.step('left1', `A·B first: ${P} · ${Q} · ${R} = ${l1}. The result is a ${P}×${R} matrix.`)
      g.clear().role(0, 0, 'done').set(0, 1, l2)
      g.set(0, 2, l1 + l2)
      g.role(0, 1, 'active')
      t.step('left2', `Then that times C: ${P} · ${R} · ${S} = ${l2}. Total ${l1 + l2}.`)
      g.clear().set(1, 0, r1)
      g.role(1, 0, 'active')
      t.step('right1', `Now B·C first: ${Q} · ${R} · ${S} = ${r1}. The result is a ${Q}×${S} matrix.`)
      g.clear().role(1, 0, 'done').set(1, 1, r2)
      g.set(1, 2, r1 + r2)
      g.role(1, 1, 'active')
      t.step('right2', `Then A times that: ${P} · ${Q} · ${S} = ${r2}. Total ${r1 + r2}.`)
      g.clear().role(0, 2, 'compare').role(1, 2, 'compare')
      const L = l1 + l2
      const T = r1 + r2
      const verdict = L === T ? 'Here both ways cost the same.' : `${L < T ? '(A·B)·C' : 'A·(B·C)'} is cheaper.`
      t.step('done', `The same final matrix, for ${L} or ${T} multiplications. ${verdict} Only the brackets moved.`)
    }),
}

/* ───────────── A trader is always in one of three situations ───────────── */

const DAYS: { price: number; act: 'wait' | 'buy' | 'sell' }[] = [
  { price: 5, act: 'wait' },
  { price: 2, act: 'buy' },
  { price: 4, act: 'wait' },
  { price: 6, act: 'sell' },
  { price: 3, act: 'wait' },
  { price: 1, act: 'buy' },
  { price: 4, act: 'sell' },
]

export const dp2DayStates: Algorithm = {
  id: 'dp2-day-states',
  title: 'Three situations, one per night',
  blurb: 'One trader’s week, as moves between resting, holding a share and having just sold.',
  legend: { active: 'tonight' },
  inputs: [],
  code: {
    pseudo: `
start with no share: rest             // @start
each day follow one arrow
  buy: rest → hold                    // @buy
  sell: hold → sold                   // @sell
  do nothing: hold → hold, rest → rest, sold → rest   // @wait
the profit is what we earned minus what we paid   // @done`,
  },
  run: () =>
    trace((t) => {
      const G = t.graph(
        'states',
        [
          { id: 'rest', x: 10, y: 50 },
          { id: 'hold', x: 55, y: 12 },
          { id: 'sold', x: 90, y: 78 },
        ],
        [
          { from: 'rest', to: 'hold', w: 'buy' },
          { from: 'hold', to: 'sold', w: 'sell' },
          { from: 'sold', to: 'rest', w: 'wait' },
        ],
        { label: 'the only situations, and the moves between them', directed: true },
      )
      const P = t.array('prices', DAYS.map((d) => d.price), { label: 'price each day' })
      let at = 'rest'
      let money = 0
      G.role(at, 'active')
      t.step('start', 'We own nothing, so we are resting. The rule: after a sale, wait one day before buying again.', { money })
      DAYS.forEach((d, i) => {
        const from = at
        if (d.act === 'buy') {
          at = 'hold'
          money -= d.price
        } else if (d.act === 'sell') {
          at = 'sold'
          money += d.price
        } else if (at === 'sold') at = 'rest'
        G.clear().role(at, 'active')
        P.clear().role(i, 'active')
        if (from !== at) G.edgeRole(from, at, 'active')
        const note =
          d.act === 'buy'
            ? `Day ${i + 1}: buy at ${d.price}. Tonight we hold a share.`
            : d.act === 'sell'
              ? `Day ${i + 1}: sell at ${d.price}. Tonight we have just sold.`
              : from === 'sold'
                ? `Day ${i + 1}: the waiting day. Tonight we are free to buy again.`
                : `Day ${i + 1}: do nothing. We stay in "${at}".`
        t.step(d.act, note, { money })
      })
      G.clear()
      P.clear()
      t.step('done', `This week made ${money}. A plan can be anything, but every night it stands in one of these three places.`, { money })
    }),
}

export const algorithmsIntro = [dp2TwoEdits, dp2Brackets, dp2DayStates]
