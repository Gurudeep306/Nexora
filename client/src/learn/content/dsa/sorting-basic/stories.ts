import type { Algorithm } from '../../../engine/types'
import { scene } from '../fixed-scene'

/* Elementary sorts: one everyday scene for each lesson, shown before its algorithm. */

const layers = scene(
  'sb-layers',
  'A drawing with six layers, two of them moved',
  'The picture is drawn from the back (1) to the front (6). After a small move, two pairs of neighbours are the wrong way round.',
  { compare: 'two neighbours', swap: 'change places', done: 'checked in this walk' },
  `
walk along the layers
  neighbours in the wrong order?
    let them change places               // @swap
    otherwise leave them                 // @fine
a walk without a change: finished        // @done`,
  (t) => {
    const a = [1, 3, 2, 4, 6, 5]
    const A = t.array('layers', a, { label: 'layers, back to front' })
    let walk = 0
    let looks = 0
    for (;;) {
      walk++
      let changes = 0
      for (let i = 0; i + 1 < a.length; i++) {
        const x = A.get(i) as number
        const y = A.get(i + 1) as number
        looks++
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.role(i, 'compare').role(i + 1, 'compare')
        if (x > y) {
          changes++
          t.step('swap', `Walk ${walk}: ${x} stands before ${y}. Wrong way round, so they change places.`, { walk, looks })
          A.swap(i, i + 1)
        } else if (walk === 1) t.step('fine', `Walk ${walk}: ${x} before ${y} is right. Leave them.`, { walk, looks })
      }
      if (!changes) break
    }
    A.clear()
    for (let k = 0; k < a.length; k++) A.role(k, 'done')
    t.step('done', `Walk ${walk} finds nothing to change. Every neighbour pair is right, so the whole order is right. The list was nearly sorted, so two walks were enough.`, { walk, looks })
  },
)

const boxes = scene(
  'sb-boxes',
  'Five heavy boxes: creep or carry?',
  'Two workers put the same boxes in order, lightest first. One swaps neighbours only. The other looks first and then carries.',
  { done: 'in its final place', active: 'just carried' },
  `
worker 1: swap wrong neighbours          // @creep
worker 2: find the lightest box left,
  swap it with the first place left      // @carry
compare the swaps                        // @done`,
  (t) => {
    const a = [50, 40, 30, 20, 10]
    const n = a.length
    const A = t.array('one', a, { label: 'worker 1: neighbours only (kg)' })
    const M = t.meter('m1', 'swaps of worker 1')
    const B = t.array('two', a, { label: 'worker 2: looks first (kg)' })
    const N = t.meter('m2', 'swaps of worker 2')
    M.role = 'dim'
    N.role = 'done'
    for (let r = 0; r < n - 1; r++) {
      const before = M.value
      for (let i = 0; i + 1 < n - r; i++)
        if ((A.get(i) as number) > (A.get(i + 1) as number)) {
          A.swap(i, i + 1)
          M.add()
        }
      A.clear()
      for (let i = n - 1 - r; i < n; i++) A.role(i, 'done')
      t.step('creep', `Worker 1, round ${r + 1}: ${A.get(n - 1 - r)} creeps to its place with ${M.value - before} swap${M.value - before > 1 ? 's' : ''}.`, { creep: M.value, carry: N.value })
      let m = r
      for (let i = r + 1; i < n; i++) if ((B.get(i) as number) < (B.get(m) as number)) m = i
      const x = B.get(m)
      B.clear()
      for (let i = 0; i < r; i++) B.role(i, 'done')
      if (m !== r) {
        B.swap(r, m)
        N.add()
      }
      B.role(r, 'active')
      t.step('carry', `Worker 2, round ${r + 1}: the lightest box left is ${x}. ${m === r ? 'It already stands in the right place.' : 'One swap, straight to its final place.'}`, { creep: M.value, carry: N.value })
    }
    A.clear()
    B.clear()
    t.step('done', `${M.value} swaps against ${N.value}. Both had to look just as often. Worker 2 looked first and moved later.`, { creep: M.value, carry: N.value })
  },
)

const scores = scene(
  'sb-scores',
  'One player climbs the leaderboard',
  'Six players, best first. The last one wins 35 points. Does the whole table have to be sorted again?',
  { active: 'the new score', compare: 'must it move down?', done: 'in order' },
  `
hold the new score                       // @hold
while the row above is smaller
  move that row down                     // @shift
a larger row: stop                       // @stop
put the score into the gap               // @drop`,
  (t) => {
    const a = [90, 80, 70, 60, 50, 40]
    const A = t.array('table', a, { label: 'leaderboard, best first' })
    for (let i = 0; i < 5; i++) A.role(i, 'done')
    A.role(5, 'active')
    t.step('hold', 'The last player goes from 40 to 75. The five rows above are still in order.')
    const key = 75
    A.set(5, key)
    let j = 5
    let moved = 0
    const paint = () => {
      A.clear()
      for (let i = 0; i < 6; i++) if (i !== j) A.role(i, 'done')
      A.role(j, 'active')
    }
    while (j > 0 && (A.get(j - 1) as number) < key) {
      paint()
      A.role(j - 1, 'compare')
      moved++
      t.step('shift', `${A.get(j - 1)} is less than 75. That row moves down by one.`, { moved })
      A.swap(j - 1, j)
      j--
    }
    paint()
    A.role(j - 1, 'compare')
    t.step('stop', `${A.get(j - 1)} is more than 75. Stop here. Everyone further up is larger still, so nobody else is asked.`, { moved })
    paint()
    t.step('drop', `Place 3. Only ${moved} rows moved, and four looks were enough. The order that was there did the rest.`, { moved })
  },
)

const mails = scene(
  'sb-mails',
  'Five mails, sorted by sender',
  'Ravi (R) and Asha (A) wrote mails between 9 and 13 o’clock. The mailbox groups them by sender. What happens to the times?',
  { dim: 'mails from Asha' },
  `
mails in the order they arrived          // @start
program 1: sort by sender,
  equal senders keep their order         // @keep
program 2: sort by sender,
  equal senders in any order             // @any
compare the two lists                    // @same`,
  (t) => {
    const a = ['R9', 'A10', 'R11', 'A12', 'R13']
    const paint = (X: { length: number; get(i: number): unknown; role(i: number, r: 'dim' | null): unknown }) => {
      for (let i = 0; i < X.length; i++) X.role(i, String(X.get(i))[0] === 'R' ? null : 'dim')
    }
    const S = t.array('in', a, { label: 'arrived: sender and hour' })
    const P = t.array('p1', a.map(() => ''), { label: 'program 1' })
    const Q = t.array('p2', a.map(() => ''), { label: 'program 2' })
    paint(S)
    t.step('start', 'The mails are in time order: Ravi at 9, Asha at 10, and so on. Now group them by sender.')
    const stable = a.map((x, i) => ({ x, i })).sort((p, q) => (p.x[0] < q.x[0] ? -1 : p.x[0] > q.x[0] ? 1 : p.i - q.i))
    stable.forEach((v, i) => P.set(i, v.x))
    paint(P)
    t.step('keep', 'Program 1: Asha first, then Ravi. Ravi’s mails still stand at 9, 11, 13. You can read them as one conversation.')
    const b = [...a]
    for (let i = 0; i < b.length; i++) {
      let m = i
      for (let k = i + 1; k < b.length; k++) if (b[k][0] < b[m][0]) m = k
      ;[b[i], b[m]] = [b[m], b[i]]
    }
    b.forEach((v, i) => Q.set(i, v))
    paint(Q)
    t.step('any', `Program 2 uses long swaps. The senders are right too, but Ravi’s mails now stand at ${b.filter((x) => x[0] === 'R').map((x) => x.slice(1)).join(', ')}. The answer comes before the question.`)
    t.step('same', 'Both lists are correctly sorted by sender. Only the first one also kept the order that was there before.')
  },
)

const shop = scene(
  'sb-shop',
  'One shop, three buttons',
  'Four products. The buttons are "cheapest", "best rated" and "fastest". The sorting stays the same; only one question changes.',
  { dim: 'not asked now', compare: 'the second question, for a tie' },
  `
products as typed in                     // @start
does x come before y?
  cheapest: smaller price?
    equal: better rating?                // @price
  best rated: larger rating?             // @rating
  fastest: fewer days?                   // @days`,
  (t) => {
    type Row = [string, number, number, number]
    const items: Row[] = [
      ['bag', 500, 4.5, 3],
      ['cap', 200, 4.1, 1],
      ['mug', 200, 4.8, 5],
      ['pen', 50, 3.9, 2],
    ]
    const G = t.grid('shop', items.map((r) => r.map(String)) as unknown as (string | number)[][], { label: 'products', colLabels: ['item', 'price', 'stars', 'days'] })
    t.step('start', 'The products as they were typed in. No order yet.')
    const show = (by: (x: Row, y: Row) => number, col: number) => {
      const s = [...items].sort(by)
      G.clear()
      s.forEach((r, i) => {
        r.forEach((v, c) => {
          G.set(i, c, String(v))
          if (c > 0 && c !== col) G.role(i, c, 'dim')
        })
      })
      return s.map((r) => r[0])
    }
    const p = show((x, y) => x[1] - y[1] || y[2] - x[2], 1)
    G.role(1, 2, 'compare')
    G.role(2, 2, 'compare')
    t.step('price', `Cheapest: ${p.join(', ')}. The cap and the mug both cost ₹200, a tie. So ask the second question: the mug has more stars.`)
    const r = show((x, y) => y[2] - x[2], 2)
    t.step('rating', `Best rated: ${r.join(', ')}. The same sorting, but now the question is "more stars?".`)
    const d = show((x, y) => x[3] - y[3], 3)
    t.step('days', `Fastest: ${d.join(', ')}. The question is "fewer days?". Nobody had to write a new sorting program.`)
  },
)

export const stories: Algorithm[] = [layers, boxes, scores, mails, shop]
