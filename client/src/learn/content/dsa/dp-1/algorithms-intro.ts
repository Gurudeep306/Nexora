import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr } from '../../../algorithms/util'

/*
 * DP I: everyday pictures that come before an algorithm. Their "code" is a
 * plain-words procedure on purpose: the learner has not met a DP table yet.
 */

/* ───────────── Running totals: add again, or remember ───────────── */

export const dp1Passbook: Algorithm = {
  id: 'dp1-passbook',
  title: 'Add it all again, or write it down',
  blurb: 'The total sales so far, every evening, worked out in two ways.',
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

export const algorithmsIntro = [dp1Passbook, dp1KnapAll]
