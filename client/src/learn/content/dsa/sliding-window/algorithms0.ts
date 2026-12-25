import { list, rarr, rint } from '../../../algorithms/util'
import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Sliding window, the opening lesson: every block of k days on its own row, so the shared days are plain to see. */

export const swOverlap: Algorithm = {
  id: 'sw-overlap',
  title: 'Every three-day block, one row each',
  story: true,
  blurb: 'Each row is one block of k days. The block below it shares all its days but two: one that left and one that came in.',
  legend: { new: 'comes in', removed: 'has left', done: 'already in the total', dim: 'the slow way' },
  inputs: [
    { name: 'arr', label: 'Rain each day (mm)', type: 'array', default: '4 0 7 2 9 1 3', maxLen: 8 },
    { name: 'k', label: 'Days in a block', type: 'number', default: '3', min: 2, max: 5 },
  ],
  random: () => ({ arr: list(rarr(rint(6, 8), 0, 12)), k: String(rint(2, 4)) }),
  code: {
    pseudo: `
sum ← total of the first k days           // @first
for each next day r
  sum ← sum + rain[r]                     // @enter
  sum ← sum − rain[r − k]                 // @leave
all blocks are known                      // @done`,
    cpp: `
int sum = 0;
for (int i = 0; i < k; i++) sum += rain[i];   // @first
for (int r = k; r < n; r++) {
    sum += rain[r];                       // @enter
    sum -= rain[r - k];                   // @leave
}                                         // @done`,
    java: `
int sum = 0;
for (int i = 0; i < k; i++) sum += rain[i];   // @first
for (int r = k; r < n; r++) {
    sum += rain[r];                       // @enter
    sum -= rain[r - k];                   // @leave
}                                         // @done`,
    python: `
total = sum(rain[:k])             # @first
for r in range(k, len(rain)):
    total += rain[r]              # @enter
    total -= rain[r - k]          # @leave
print(total)                      # @done`,
    js: `
let sum = 0;
for (let i = 0; i < k; i++) sum += rain[i];   // @first
for (let r = k; r < rain.length; r++) {
  sum += rain[r];                         // @enter
  sum -= rain[r - k];                     // @leave
}                                         // @done`,
    c: `
int sum = 0;
for (int i = 0; i < k; i++) sum += rain[i];   // @first
for (int r = k; r < n; r++) {
    sum += rain[r];                       // @enter
    sum -= rain[r - k];                   // @leave
}                                         // @done`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = arr as number[]
      const n = a.length
      const K = k as number
      if (a.some((x) => !Number.isInteger(x) || x < 0 || x > 99)) throw new Error('Use whole numbers from 0 to 99.')
      if (n <= K) throw new Error('Give more days than the block is long.')
      const W = n - K + 1
      const G = t.grid('blocks', Array.from({ length: W }, () => Array.from({ length: n + 1 }, () => null as number | null)), {
        label: 'one row per block',
        rowLabels: Array.from({ length: W }, (_, i) => `days ${i}–${i + K - 1}`),
        colLabels: [...Array.from({ length: n }, (_, i) => `day ${i}`), 'total'],
      })
      const slow = t.meter('slow', 'numbers added, every block from scratch')
      slow.role = 'dim'
      const fast = t.meter('fast', 'numbers added or taken away, sliding')
      fast.role = 'done'
      let sum = 0
      for (let c = 0; c < K; c++) {
        G.set(0, c, a[c])
        G.role(0, c, 'done')
        sum += a[c]
      }
      G.set(0, n, sum)
      slow.add(K)
      fast.add(K)
      t.step('first', `The first block has to be added in full: ${a.slice(0, K).join(' + ')} = ${sum}.`, { total: sum })
      for (let r = K; r < n; r++) {
        const w = r - K + 1
        G.clear()
        for (let c = w; c < r; c++) {
          G.set(w, c, a[c])
          G.role(w, c, 'done')
        }
        G.set(w, r, a[r])
        G.role(w, r, 'new')
        fast.add()
        t.step('enter', `Next block. ${K - 1} of its ${K} days are already in the total. Day ${r} comes in: ${sum} + ${a[r]} = ${sum + a[r]}.`, { total: sum + a[r] })
        sum += a[r]
        G.role(w - 1, w - 1, 'removed')
        sum -= a[w - 1]
        G.set(w, n, sum)
        fast.add()
        slow.add(K)
        t.step('leave', `Day ${w - 1} is no longer in the block, so take it away: ${sum + a[w - 1]} − ${a[w - 1]} = ${sum}.`, { total: sum })
      }
      G.clear()
      for (let w = 0; w < W; w++) G.role(w, n, 'done')
      t.step('done', `${W} totals. With k = ${K} the saving is small, but sliding costs 2 per block however long the block is. With 30 days a block, starting from scratch costs 30.`, { total: sum })
    }),
}
