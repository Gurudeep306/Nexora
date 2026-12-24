import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../story'

/*
 * DP I: everyday pictures that come before an algorithm. Their "code" is a
 * plain-words procedure on purpose: the learner has not met a DP table yet.
 */

/* ───────────── Running totals: add again, or remember ───────────── */

export const dp1Passbook: Algorithm = {
  id: 'dp1-passbook',
  title: 'Add it all again, or write it down',
  blurb: 'The total sales so far, every evening, worked out in two ways.',
  story: true,
  legend: { active: 'today', window: 'added again', new: 'written down' },
  inputs: [{ name: 'sales', label: 'Sales per day', type: 'array', default: '4 7 2 6 3', maxLen: 7 }],
  random: () => ({ sales: list(rarr(5, 1, 9)) }),
  code: {
    pseudo: `
without a notebook, each evening
  add up every day from day 1        // @start,again
with a notebook, each evening        // @switch
  read yesterday's total
  add today's sales and write it down   // @write
compare the additions                // @done`,
  },
  run: ({ sales }) =>
    trace((t) => {
      const a = (sales as number[]).map((x) => Math.trunc(Number(x)))
      if (a.length < 2) throw new Error('Give at least two days.')
      const S = t.array('sales', a, { label: 'sales each day' })
      let slow = 0
      let fast = 0
      t.step('start', 'Every evening we want the total so far. First, without writing any total down.', { 'numbers read': slow })
      let sum = 0
      a.forEach((x, i) => {
        sum += x
        slow += i + 1
        S.clear().range(i ? [{ from: 0, to: i - 1, role: 'window' }] : []).role(i, 'active')
        t.step('again', i ? `Day ${i + 1}: read all ${i + 1} days again to get ${sum}. We already read ${i} of them yesterday.` : `Day 1: read 1 number. The total is ${sum}.`, { 'numbers read': slow })
      })
      const T = t.array('totals', a.map(() => ''), { label: 'notebook: total so far' })
      S.clear().range([])
      t.step('switch', 'Now the same days with a notebook. Each evening we write the total down.', { 'numbers read': fast })
      sum = 0
      a.forEach((x, i) => {
        fast += i ? 2 : 1
        const before = sum
        sum += x
        S.clear().role(i, 'active')
        T.clear().set(i, sum)
        T.role(i, 'new')
        t.step('write', i ? `Day ${i + 1}: yesterday's ${before} plus today's ${x} is ${sum}. Two numbers read, however long the month is.` : `Day 1: write down ${sum}.`, { 'numbers read': fast })
      })
      S.clear()
      T.clear()
      t.step('done', `${slow} numbers read without the notebook, ${fast} with it. The gap grows every day.`, { 'without notebook': slow, 'with notebook': fast })
    }),
}

/* ───────────── Every possible bag ───────────── */

export const dp1KnapAll: Algorithm = {
  id: 'dp1-knap-all',
  title: 'Packing the bag in every possible way',
  blurb: 'Each item is in or out. Try every bag, and see how much repeats.',
  story: true,
  legend: { active: 'bag being packed', dim: 'too heavy', best: 'best so far' },
  inputs: [
    { name: 'w', label: 'Weights (kg)', type: 'array', default: '1 3 4', maxLen: 3 },
    { name: 'v', label: 'Values', type: 'array', default: '1 4 5', maxLen: 3 },
    { name: 'cap', label: 'Bag holds (kg)', type: 'number', default: '4', min: 1, max: 30 },
  ],
  code: {
    pseudo: `
for every way to say in or out for each item   // @start
  add up the weight and the value
  if it is too heavy, throw this bag away      // @heavy
  else keep it if it is the best so far        // @fits
one more item doubles the number of bags       // @done`,
  },
  run: ({ w, v, cap }) =>
    trace((t) => {
      const W = (w as number[]).map(Number)
      const V = (v as number[]).map(Number)
      const C = Number(cap)
      if (!W.length || W.length !== V.length) throw new Error('Give one value for each weight.')
      if ([...W, ...V].some((x) => !(x > 0))) throw new Error('Weights and values must be positive.')
      const n = W.length
      const total = 2 ** n
      const g = t.grid('bags', Array.from({ length: total }, () => Array.from({ length: n + 2 }, () => '')), {
        label: `every bag (it holds ${C} kg; the items are worth ${V.join(', ')})`,
        rowLabels: Array.from({ length: total }, (_, i) => `bag ${i + 1}`),
        colLabels: [...W.map((x) => `${x} kg`), 'weight', 'value'],
      })
      let best = 0
      let bestRow = 0
      const heavy: number[] = []
      t.step('start', `${n} items, and each is in or out: ${Array(n).fill(2).join(' × ')} = ${total} different bags.`, { best })
      for (let m = 0; m < total; m++) {
        let kg = 0
        let worth = 0
        for (let i = 0; i < n; i++) {
          const inBag = Boolean(m & (1 << i))
          g.set(m, i, inBag ? 'in' : '·')
          if (inBag) {
            kg += W[i]
            worth += V[i]
          }
        }
        g.set(m, n, kg)
        g.set(m, n + 1, worth)
        g.clear()
        for (const r of heavy) for (let c = 0; c < n + 2; c++) g.role(r, c, 'dim')
        if (kg > C) {
          heavy.push(m)
          for (let c = 0; c < n + 2; c++) g.role(m, c, 'dim')
          t.step('heavy', `Bag ${m + 1} weighs ${kg} kg, but only ${C} kg fits. Throw it away.`, { best })
        } else {
          const better = worth > best
          if (better) {
            best = worth
            bestRow = m
          }
          g.role(m, n + 1, 'active')
          t.step('fits', better ? `Bag ${m + 1} weighs ${kg} kg and is worth ${worth}: the best so far.` : `Bag ${m + 1} weighs ${kg} kg and is worth ${worth}. The best stays ${best}.`, { best })
        }
      }
      g.clear()
      for (const r of heavy) for (let c = 0; c < n + 2; c++) g.role(r, c, 'dim')
      g.role(bestRow, n + 1, 'best')
      t.step('done', `The best bag is worth ${best}. It works, but every new item doubles the list: 20 items would make over a million bags.`, { best })
    }),
}

/* ───────────── All routes up the stairs, sorted by the last move ───────────── */

export const dp1StairRoutes = story({
  id: 'dp1-stair-routes',
  title: 'All routes up, sorted by the last move',
  blurb: 'List every way to climb a few stairs with moves of 1 or 2. Then look only at how each route ends.',
  legend: { window: 'the last move of a route' },
  inputs: [num('n', 'Stairs', 4, 2, 5)],
  plain: [
    ['start', 'list every route'],
    ['one', 'mark the routes that end with a move of 1'],
    ['two', 'mark the routes that end with a move of 2'],
    ['done', 'add the two groups'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 2, 5, 'a number of stairs')
    const routes = (k: number): number[][] => (k < 0 ? [] : k === 0 ? [[]] : [...routes(k - 1).map((r) => [...r, 1]), ...routes(k - 2).map((r) => [...r, 2])])
    const all = routes(N)
    const ones = all.filter((r) => r[r.length - 1] === 1).length
    const g = t.grid('routes', all.map((r) => Array.from({ length: N }, (_, i) => r[i] ?? '')), { label: `ways to climb ${N} stairs`, rowLabels: all.map((_, i) => String(i + 1)), colLabels: Array.from({ length: N }, (_, i) => `move ${i + 1}`) })
    const mark = (x: number) => {
      g.clear()
      all.forEach((r, i) => r[r.length - 1] === x && g.role(i, r.length - 1, 'window'))
    }
    t.step('start', `Here is every way to climb ${N} stairs: ${all.length} routes. Counting them is easy now. Finding them all was the hard part.`, { routes: all.length })
    mark(1)
    t.step('one', `Look only at the end. ${ones} route${ones > 1 ? 's end' : ' ends'} with a move of 1. Before that move, each of them stood on stair ${N - 1}.`, { 'end with 1': ones })
    mark(2)
    t.step('two', `The other ${all.length - ones} end${all.length - ones > 1 ? '' : 's'} with a move of 2. Before it, they stood on ${N === 2 ? 'the ground' : `stair ${N - 2}`}.`, { 'end with 1': ones, 'end with 2': all.length - ones })
    g.clear()
    t.step('done', `${ones} + ${all.length - ones} = ${all.length}. So the answer for ${N} stairs is the answer for ${N - 1} plus the answer for ${N - 2}. No list was needed.`, { routes: all.length })
  },
})

/* ───────────── Homework: only what is needed, or everything in order ───────────── */

const NEEDS: Record<number, number[]> = { 6: [4, 2], 4: [2] }

export const dp1Homework = story({
  id: 'dp1-homework',
  title: 'Six exercises, and only the last one is due',
  blurb: 'Exercise 6 uses the results of 4 and 2, and exercise 4 uses 2. Do them from the top, then from the bottom.',
  legend: { active: 'working on this one', compare: 'waiting for another result', window: 'result written down' },
  inputs: [],
  plain: [
    ['start', 'exercise 6 is due'],
    ['open', 'from the top: open an exercise, and first open what it needs'],
    ['solve', 'when its needs are ready, write its result'],
    ['reuse', 'a result that is already written is just read'],
    ['order', 'from the bottom: do 1, 2, 3 … in order'],
    ['done', 'compare the two'],
  ],
  play: (t) => {
    const a = t.array('ex', [1, 2, 3, 4, 5, 6], { label: 'exercises' })
    const desk = t.stack('desk', 'open on the desk')
    const done = new Set<number>()
    const open: number[] = []
    let worked = 0
    const paint = () => {
      a.clear()
      done.forEach((k) => a.role(k - 1, 'window'))
      open.forEach((k, i) => a.role(k - 1, i === open.length - 1 ? 'active' : 'compare'))
    }
    t.step('start', 'Only exercise 6 must be handed in. It uses the results of 4 and 2. Exercise 4 uses 2.', { worked })
    const go = (k: number) => {
      open.push(k)
      desk.push(k)
      paint()
      const needs = NEEDS[k] ?? []
      t.step('open', `Open ${k}. ${needs.length ? `It needs ${needs.join(' and ')}, so it has to wait.` : 'It needs nothing.'}`, { worked })
      for (const m of needs) {
        if (done.has(m)) t.step('reuse', `${k} also needs ${m}. Its result is already written: just read it.`, { worked })
        else go(m)
      }
      worked++
      open.pop()
      desk.pop()
      done.add(k)
      paint()
      t.step('solve', `${needs.length ? 'Everything it needs is ready. ' : ''}Write the result of ${k} and close it.`, { worked })
    }
    go(6)
    const top = worked
    t.drop(desk)
    done.clear()
    worked = 0
    for (let k = 1; k <= 6; k++) {
      open.push(k)
      paint()
      worked++
      t.step('order', `${k === 1 ? 'Now from the bottom. ' : ''}Do ${k}.${NEEDS[k] ? ` ${NEEDS[k].join(' and ')} ${NEEDS[k].length > 1 ? 'are' : 'is'} already on the page.` : ''}`, { worked })
      open.pop()
      done.add(k)
    }
    paint()
    t.step('done', `From the top: ${top} exercises, with up to 3 open at once. From the bottom: ${worked} exercises, one at a time. The result of 6 is the same.`, { 'from the top': top, 'from the bottom': worked })
  },
})

/* ───────────── The best offer first ───────────── */

export const dp1BestOffer = story({
  id: 'dp1-best-offer',
  title: 'Take the best offer first?',
  blurb: 'Offers for each day, never two days in a row. Take the largest again and again, then compare with the best plan.',
  legend: { window: 'days we sell', dim: 'blocked: next to a day we sold' },
  inputs: [{ name: 'a', label: 'Offer for each day', type: 'array', default: '2 7 9 8 1', maxLen: 7 }],
  random: () => ({ a: list(rarr(6, 1, 9)) }),
  plain: [
    ['start', 'no two days in a row may be sold'],
    ['take', 'sell the largest offer that is still open, and block its neighbours'],
    ['total', 'add up'],
    ['best', 'compare with the best plan of all'],
  ],
  play: (t, { a: input }) => {
    const a = wholes(input, 0, 99, 3, 7)
    const n = a.length
    const A = t.array('days', a, { label: 'offer for each day' })
    const state = a.map(() => '')
    const paint = () => {
      A.clear()
      state.forEach((x, i) => x && A.role(i, x === 'sold' ? 'window' : 'dim'))
    }
    let sum = 0
    t.step('start', 'We may sell any days we like, but never two in a row. The tempting plan: always take the best offer that is left.', { sum })
    while (state.includes('')) {
      const i = a.reduce((b, x, k) => (state[k] === '' && (b < 0 || x > a[b]) ? k : b), -1)
      state[i] = 'sold'
      sum += a[i]
      for (const j of [i - 1, i + 1]) if (state[j] === '') state[j] = 'blocked'
      paint()
      t.step('take', `The best open offer is ${a[i]}, on day ${i + 1}. Sell it. ${[i, i + 2].filter((d) => d >= 1 && d <= n).map((d) => `Day ${d}`).join(' and ').replace('and Day', 'and day')} can no longer be sold.`, { sum })
    }
    t.step('total', `This plan earns ${sum}.`, { sum })
    let best = -1
    let plan = 0
    for (let m = 0; m < 1 << n; m++) {
      if (m & (m << 1)) continue
      const v = a.reduce((s, x, i) => s + (m & (1 << i) ? x : 0), 0)
      if (v > best) [best, plan] = [v, m]
    }
    a.forEach((_, i) => (state[i] = plan & (1 << i) ? 'sold' : ''))
    paint()
    t.step('best', best > sum ? `But ${a.filter((_, i) => plan & (1 << i)).join(' + ')} = ${best} earns more. One big offer blocked two good ones. The value of a day depends on what it blocks.` : `The best plan of all also earns ${best}. This time the tempting plan was right, but try 2 7 9 8 1.`, { 'best offer first': sum, 'best plan': best })
  },
})

/* ───────────── Every route of a robot ───────────── */

export const dp1RobotRoutes = story({
  id: 'dp1-robot-routes',
  title: 'Draw every route of the robot',
  blurb: 'Only right and down. Draw all routes to the far corner, and count how many of them use each square.',
  legend: { window: 'this route' },
  inputs: [num('r', 'Rows', 3, 2, 3), num('c', 'Columns', 3, 2, 4)],
  plain: [
    ['start', 'stand in the top left corner'],
    ['route', 'draw one more route, and count the squares it uses'],
    ['done', 'look at the squares near the end'],
  ],
  play: (t, v) => {
    const R = whole(v.r, 2, 3, 'rows')
    const C = whole(v.c, 2, 4, 'columns')
    const used = Array.from({ length: R }, () => Array<number>(C).fill(0))
    const g = t.grid('floor', used.map((x) => [...x]), { label: 'how many routes use this square' })
    const all: [number, number][][] = []
    const go = (p: [number, number][]) => {
      const [r, c] = p[p.length - 1]
      if (r === R - 1 && c === C - 1) return void all.push(p)
      if (c + 1 < C) go([...p, [r, c + 1]])
      if (r + 1 < R) go([...p, [r + 1, c]])
    }
    go([[0, 0]])
    t.step('start', 'The robot starts at the top left and wants the bottom right corner. It moves only right or down.', { routes: 0 })
    all.forEach((p, i) => {
      g.clear()
      for (const [r, c] of p) {
        g.set(r, c, ++used[r][c])
        g.role(r, c, 'window')
      }
      const word = p.slice(1).map(([r], k) => (r > p[k][0] ? 'down' : 'right')).join(', ')
      t.step('route', `Route ${i + 1}: ${word}.`, { routes: i + 1 })
    })
    g.clear()
    const up = used[R - 2][C - 1]
    const left = used[R - 1][C - 2]
    g.role(R - 2, C - 1, 'window').role(R - 1, C - 2, 'window')
    t.step('done', `${all.length} routes. Each one enters the corner from above (${up}) or from the left (${left}), and ${up} + ${left} = ${all.length}. The two squares before the corner already knew the answer.`, { routes: all.length })
  },
})

/* ───────────── What was the last coin? ───────────── */

export const dp1LastCoin = story({
  id: 'dp1-last-coin',
  title: 'What was the last coin?',
  blurb: 'Coins of 1, 5 and 8. First pay with the largest coin that fits. Then ask what the last coin of a best payment can be.',
  legend: { active: 'total with this last coin', window: 'the fewest coins' },
  inputs: [num('amount', 'Amount to pay', 10, 8, 30)],
  plain: [
    ['greedy', 'pay with the largest coin that fits, again and again'],
    ['ask', 'a best payment has some last coin'],
    ['try', 'take that coin away: how few coins pay the rest?'],
    ['best', 'keep the smallest total'],
  ],
  play: (t, { amount }) => {
    const A = whole(amount, 8, 30, 'an amount')
    const coins = [1, 5, 8]
    const few = [0]
    for (let x = 1; x <= A; x++) few[x] = 1 + Math.min(...coins.filter((c) => c <= x).map((c) => few[x - c]))
    const pile: number[] = []
    for (let left = A; left; left -= pile[pile.length - 1]) pile.push(Math.max(...coins.filter((c) => c <= left)))
    const g = t.grid('last', coins.map((c) => [c, '', '', '']), { label: `the last coin of a payment of ${A}`, rowLabels: ['1', '2', '3'], colLabels: ['coin', 'left', 'for it', 'total'] })
    t.step('greedy', `Largest coin first pays ${A} as ${pile.join(' + ')}: ${pile.length} coins. Is that the fewest?`, { 'largest first': pile.length })
    t.step('ask', 'We do not know the best payment. But we know it has a last coin, and that coin is 1, 5 or 8.')
    coins.forEach((c, r) => {
      g.clear()
      g.set(r, 1, A - c)
      g.set(r, 2, few[A - c])
      g.set(r, 3, few[A - c] + 1)
      g.role(r, 3, 'active')
      t.step('try', `If the last coin is ${c}, then ${A - c} was paid before it. The fewest coins for ${A - c} is ${few[A - c]}, so the total is ${few[A - c] + 1}.`)
    })
    g.clear()
    const w = coins.findIndex((c) => few[A - c] + 1 === few[A])
    for (let k = 0; k < 4; k++) g.role(w, k, 'window')
    t.step('best', `The smallest total is ${few[A]}${few[A] < pile.length ? `, better than the ${pile.length} of largest first` : ', the same as largest first this time'}. We compared 3 last coins, not every pile. We only needed the answers for smaller amounts.`, { fewest: few[A] })
  },
})

/* ───────────── Always take the next bigger one ───────────── */

export const dp1NextBigger = story({
  id: 'dp1-next-bigger',
  title: 'Always take the next bigger number?',
  blurb: 'Marks of one student, test by test. Look for the longest rising row of marks, first in the tempting way.',
  legend: { active: 'the mark we look at', window: 'taken', dim: 'not taken' },
  inputs: [{ name: 'a', label: 'Marks', type: 'array', default: '3 9 4 5 7', maxLen: 7 }],
  plain: [
    ['start', 'start with the first mark'],
    ['take', 'take a mark if it is bigger than the last one taken'],
    ['skip', 'otherwise leave it'],
    ['best', 'compare with the longest rising row'],
  ],
  play: (t, { a: input }) => {
    const a = wholes(input, 0, 100, 3, 7)
    const A = t.array('marks', a, { label: 'marks, in order of the tests' })
    let row = [0]
    const paint = (i: number) => {
      A.clear()
      for (let k = 0; k <= i; k++) A.role(k, row.includes(k) ? 'window' : 'dim')
    }
    paint(0)
    A.role(0, 'active')
    t.step('start', `We may skip marks, but never change their order. The tempting way: start with ${a[0]} and take every mark that is bigger than the last one.`, { length: 1 })
    for (let i = 1; i < a.length; i++) {
      const last = a[row[row.length - 1]]
      const ok = a[i] > last
      if (ok) row.push(i)
      paint(i)
      A.role(i, 'active')
      t.step(ok ? 'take' : 'skip', ok ? `${a[i]} is bigger than ${last}. Take it.` : `${a[i]} is not bigger than ${last}. Leave it.`, { length: row.length })
    }
    const first = row.length
    const len = a.map(() => 1)
    const from = a.map(() => -1)
    a.forEach((x, i) => {
      for (let j = 0; j < i; j++) if (a[j] < x && len[j] + 1 > len[i]) [len[i], from[i]] = [len[j] + 1, j]
    })
    const best = Math.max(...len)
    row = []
    for (let i = len.indexOf(best); i >= 0; i = from[i]) row.unshift(i)
    paint(a.length - 1)
    t.step('best', best > first ? `We got ${first}. But ${row.map((i) => a[i]).join(', ')} has ${best}. Taking a big mark early closed the door for all the smaller ones after it. The last mark taken is what matters.` : `This row has ${best} marks, and nothing is longer. The tempting way worked here, but try 3 9 4 5 7.`, { 'tempting way': first, longest: best })
  },
})

export const algorithmsIntro = [dp1Passbook, dp1StairRoutes, dp1Homework, dp1BestOffer, dp1RobotRoutes, dp1KnapAll, dp1LastCoin, dp1NextBigger]
