import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * DP III: everyday pictures that come before an algorithm. Their "code" is a
 * plain-words procedure on purpose: the learner has not met the DP yet.
 */

/* ───────────── A set as a row of switches ───────────── */

export const dp3Switches: Algorithm = {
  id: 'dp3-switches',
  title: 'A set of shops as one number',
  blurb: 'One switch per shop: 1 for visited, 0 for not yet.',
  legend: { active: 'switched on now', done: 'visited' },
  inputs: [{ name: 'order', label: 'Visit shops in this order (0 to 4)', type: 'array', default: '0 3 1', maxLen: 5 }],
  code: {
    pseudo: `
every switch is off: no shop visited      // @start
when a shop is visited
  turn its switch on                      // @visit
read the switches as one binary number    // @read
the same shops in another order           // @again,same`,
  },
  run: ({ order }) =>
    trace((t) => {
      const a = (order as number[]).map(Number)
      if (!a.length || a.some((x) => !Number.isInteger(x) || x < 0 || x > 4) || new Set(a).size !== a.length) throw new Error('Give different shop numbers from 0 to 4.')
      const N = 5
      const g = t.grid('switches', [Array(N).fill(0), Array.from({ length: N }, (_, i) => 2 ** (N - 1 - i))], {
        label: 'one switch per shop',
        rowLabels: ['visited?', 'worth'],
        colLabels: Array.from({ length: N }, (_, i) => `shop ${N - 1 - i}`),
      })
      let S = 0
      const visit = (x: number) => {
        S += 2 ** x
        g.clear()
        for (let i = 0; i < N; i++) if (S & (1 << i)) g.role(0, N - 1 - i, 'done')
        g.set(0, N - 1 - x, 1)
        g.role(0, N - 1 - x, 'active')
      }
      const bits = () => S.toString(2).padStart(N, '0')
      t.step('start', 'Five switches, all off. Shop 0 is on the right, as the ones digit is in a number.', { number: S })
      for (const x of a) {
        visit(x)
        t.step('visit', `Visit shop ${x}: its switch goes on and adds ${2 ** x}.`, { number: S })
      }
      const first = S
      t.step('read', `The switches read ${bits()}, which is the number ${S}. One number now stands for the whole set.`, { number: S })
      if (a.length > 1) {
        S = 0
        g.clear()
        for (let i = 0; i < N; i++) g.set(0, i, 0)
        t.step('again', 'Now visit the same shops in the opposite order.', { number: S })
        for (const x of [...a].reverse()) {
          visit(x)
          t.step('visit', `Visit shop ${x}: add ${2 ** x}.`, { number: S })
        }
        g.clear()
        t.step('same', `${first} again. The number remembers which shops, and forgets the order. That is exactly what we want.`, { number: S })
      }
    }),
}

/* ───────────── Counting up to a limit, box by box ───────────── */

export const dp3DigitBoxes: Algorithm = {
  id: 'dp3-digit-boxes',
  title: 'Counting up to a limit without listing',
  blurb: 'Every number from 0 to the limit, counted in blocks.',
  legend: { active: 'box being decided', done: 'copied from the limit', window: 'free: any digit' },
  inputs: [{ name: 'n', label: 'Limit', type: 'number', default: '352', min: 10, max: 99999 }],
  random: () => ({ n: String(rint(100, 9999)) }),
  code: {
    pseudo: `
write the limit in boxes                       // @start
for each box, from the left
  a smaller digit here leaves the rest free    // @block
  then copy the limit's own digit and go on    // @copy
the limit itself is one more number            // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      const d = String(N).split('').map(Number)
      const L = d.length
      t.array('limit', d, { label: 'the limit' })
      const B = t.array('boxes', d.map(() => ''), { label: 'the numbers we are counting' })
      let count = 0
      t.step('start', `How many numbers go from 0 to ${N}? Fill the boxes from the left.`, { count })
      for (let i = 0; i < L; i++) {
        const free = L - 1 - i
        const paint = () => {
          B.clear()
          for (let j = 0; j < i; j++) B.role(j, 'done')
          B.range(free > 0 ? [{ from: i + 1, to: L - 1, role: 'window' }] : [])
        }
        const add = d[i] * 10 ** free
        count += add
        for (let j = i + 1; j < L; j++) B.set(j, 'any')
        B.set(i, d[i] > 1 ? `0–${d[i] - 1}` : d[i] === 1 ? 0 : 'none')
        paint()
        B.role(i, 'active')
        t.step(
          'block',
          d[i] === 0
            ? 'The limit has a 0 here, so no smaller digit exists. Nothing to add.'
            : free
              ? `A digit below ${d[i]} here: ${d[i]} choice${d[i] > 1 ? 's' : ''}, and the ${free} box${free > 1 ? 'es' : ''} after it can hold anything. That is ${d[i]} × ${10 ** free} = ${add} numbers.`
              : `Last box: ${d[i]} smaller digit${d[i] > 1 ? 's' : ''}, so ${add} more.`,
          { count },
        )
        for (let j = i + 1; j < L; j++) B.set(j, '')
        B.set(i, d[i])
        B.clear().range([])
        for (let j = 0; j <= i; j++) B.role(j, 'done')
        if (free) t.step('copy', `Now put the limit's own ${d[i]} in this box. We are still level with the limit, so the next box is limited too.`, { count })
      }
      count++
      t.step('done', `Add the limit itself: ${count} numbers, counted in ${L} blocks and never listed.`, { count })
    }),
}

/* ───────────── Three taxi plans ───────────── */

const PLANS = [
  { name: 'A', base: 10, rate: 9 },
  { name: 'B', base: 30, rate: 5 },
  { name: 'C', base: 60, rate: 2 },
]

export const dp3Taxi: Algorithm = {
  id: 'dp3-taxi',
  title: 'Which taxi plan is cheapest?',
  blurb: 'Three plans, each a fixed charge plus a rate per km, compared as the trip gets longer.',
  legend: { done: 'cheapest plan', active: 'cheapest now' },
  inputs: [],
  code: {
    pseudo: `
for each distance, short to long           // @start
  fare of a plan ← fixed charge + rate × km
  mark the cheapest plan                   // @km
the winner only moves to smaller rates     // @done`,
  },
  run: () =>
    trace((t) => {
      const kms = [2, 4, 7, 9, 12, 15]
      const g = t.grid('fares', PLANS.map(() => kms.map(() => '')), {
        label: 'fare in ₹ for each distance',
        rowLabels: PLANS.map((p) => `${p.name}: ${p.base} + ${p.rate}/km`),
        colLabels: kms.map((k) => `${k} km`),
      })
      t.step('start', 'Plan A starts cheap but charges most per km. Plan C starts dear but charges least per km.')
      const won: number[] = []
      kms.forEach((k, c) => {
        const fares = PLANS.map((p) => p.base + p.rate * k)
        const w = fares.indexOf(Math.min(...fares))
        g.clear()
        won.forEach((r, j) => g.role(r, j, 'done'))
        fares.forEach((f, r) => g.set(r, c, f))
        g.role(w, c, 'active')
        const moved = c > 0 && won[c - 1] !== w
        won.push(w)
        t.step('km', `${k} km: ${PLANS.map((p, r) => `${p.name} costs ${fares[r]}`).join(', ')}. ${moved ? `The winner moves to ${PLANS[w].name}` : `${PLANS[w].name} is cheapest`}.`, { km: k, cheapest: PLANS[w].name })
      })
      g.clear()
      won.forEach((r, j) => g.role(r, j, 'done'))
      t.step('done', 'The winner went A, B, C and never came back. For a longer trip we never need to look at an earlier plan again.')
    }),
}

export const algorithmsIntro = [dp3Switches, dp3DigitBoxes, dp3Taxi]
