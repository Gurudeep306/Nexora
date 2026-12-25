import { list, rint } from '../../../algorithms/util'
import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Two pointers, the opening lesson: every pair of prices as a table, and the walk that crosses out whole rows and columns. */

export const tpPairsTable: Algorithm = {
  id: 'tp-pairs-table',
  title: 'Every pair of prices, and the few that need a look',
  story: true,
  blurb: 'Each cell is the sum of two prices. One look at the right cell crosses out a whole row or a whole column.',
  legend: { active: 'the pair being looked at', dim: 'crossed out without a look', found: 'the answer', done: 'pairs looked at so far' },
  inputs: [
    { name: 'arr', label: 'Prices, in increasing order', type: 'array', default: '10 20 35 45 60 70 90', maxLen: 8 },
    { name: 'target', label: 'Voucher', type: 'number', default: '105', min: 1, max: 400 },
  ],
  random: () => {
    const a: number[] = [rint(1, 4) * 5]
    while (a.length < 7) a.push(a[a.length - 1] + rint(1, 4) * 5)
    const i = rint(0, 2)
    return { arr: list(a), target: String(a[i] + a[rint(i + 1, 6)]) }
  },
  code: {
    pseudo: `
lo ← first price; hi ← last price         // @start
while lo is left of hi
  sum ← price[lo] + price[hi]             // @look
  if sum = voucher: found                 // @found
  if sum < voucher: lo moves right        // @row
  else: hi moves left                     // @column
no pair fits                              // @none`,
    cpp: `
int lo = 0, hi = n - 1;                    // @start
while (lo < hi) {
    int sum = a[lo] + a[hi];               // @look
    if (sum == target) return {lo, hi};    // @found
    if (sum < target) lo++;                // @row
    else hi--;                             // @column
}
return {-1, -1};                           // @none`,
    java: `
int lo = 0, hi = n - 1;                    // @start
while (lo < hi) {
    int sum = a[lo] + a[hi];               // @look
    if (sum == target) return new int[]{lo, hi};   // @found
    if (sum < target) lo++;                // @row
    else hi--;                             // @column
}
return new int[]{-1, -1};                  // @none`,
    python: `
lo, hi = 0, len(a) - 1            # @start
while lo < hi:
    s = a[lo] + a[hi]             # @look
    if s == target:
        return lo, hi             # @found
    if s < target: lo += 1        # @row
    else: hi -= 1                 # @column
return None                       # @none`,
    js: `
let lo = 0, hi = a.length - 1;             // @start
while (lo < hi) {
  const sum = a[lo] + a[hi];               // @look
  if (sum === target) return [lo, hi];     // @found
  if (sum < target) lo++;                  // @row
  else hi--;                               // @column
}
return null;                               // @none`,
    c: `
int lo = 0, hi = n - 1;                    // @start
while (lo < hi) {
    int sum = a[lo] + a[hi];               // @look
    if (sum == target) return 1;           // @found
    if (sum < target) lo++;                // @row
    else hi--;                             // @column
}
return 0;                                  // @none`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = arr as number[]
      const T = target as number
      const n = a.length
      if (n < 2) throw new Error('Give at least two prices.')
      if (a.some((x, i) => !Number.isInteger(x) || x < 0 || x > 200 || (i > 0 && x < a[i - 1]))) throw new Error('Give whole prices from 0 to 200 in increasing order.')
      const G = t.grid(
        'pairs',
        a.map((x, i) => a.map((y, j) => (j > i ? x + y : null))),
        { label: 'row price + column price', rowLabels: a.map(String), colLabels: a.map(String) },
      )
      const seen = t.meter('seen', `pairs looked at, out of ${(n * (n - 1)) / 2}`)
      seen.role = 'done'
      let lo = 0
      let hi = n - 1
      t.step('start', `Every pair is one cell: ${(n * (n - 1)) / 2} of them. Prices grow to the right and downwards, so the sums do too. Start at the top right.`, { lo: a[lo], hi: a[hi], voucher: T })
      while (lo < hi) {
        const s = a[lo] + a[hi]
        seen.add()
        G.role(lo, hi, 'active')
        t.step('look', `${a[lo]} + ${a[hi]} = ${s}. The voucher is ${T}.`, { lo: a[lo], hi: a[hi], sum: s, voucher: T })
        if (s === T) {
          G.role(lo, hi, 'found')
          t.step('found', `${a[lo]} and ${a[hi]} use up the voucher. ${seen.value} look${seen.value > 1 ? 's' : ''} out of ${(n * (n - 1)) / 2} possible pairs.`, { lo: a[lo], hi: a[hi], voucher: T })
          return
        }
        if (s < T) {
          for (let c = lo + 1; c <= hi; c++) G.role(lo, c, 'dim')
          t.step('row', `Too small. ${a[hi]} is the biggest partner left for ${a[lo]}, so every pair with ${a[lo]} is too small. Cross out its row.`, { lo: a[lo], hi: a[hi], voucher: T })
          lo++
        } else {
          for (let r = lo; r < hi; r++) G.role(r, hi, 'dim')
          t.step('column', `Too big. ${a[lo]} is the smallest partner left for ${a[hi]}, so every pair with ${a[hi]} is too big. Cross out its column.`, { lo: a[lo], hi: a[hi], voucher: T })
          hi--
        }
      }
      t.step('none', `Every cell is crossed out: no two prices make ${T}, and it took only ${seen.value} look${seen.value > 1 ? 's' : ''} to be sure.`, { voucher: T })
    }),
}
