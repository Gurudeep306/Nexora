import { rint } from '../../../algorithms/util'
import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Merge, quick and counting sort, the opening lesson: what it costs to sort in one piece, and in ever smaller pieces. */

const pairsOf = (n: number) => (n * (n - 1)) / 2

export const saSplitWork: Algorithm = {
  id: 'sa-split-work',
  title: 'Why splitting helps: the comparisons, counted',
  story: true,
  blurb: 'Each row is one plan for the same papers: how large the piles are, what sorting them by hand costs, and what joining them again costs.',
  legend: { active: 'being worked out', done: 'plan finished', best: 'cheapest plan' },
  inputs: [{ name: 'n', label: 'Papers', type: 'number', default: '64', min: 4, max: 1024 }],
  random: () => ({ n: String(2 ** rint(3, 9)) }),
  code: {
    pseudo: `
s ← n                                       // @whole
repeat
  sorting ← (n / s) piles × s(s − 1)/2      // @sort
  joining ← n for every doubling back to n  // @join
  s ← s / 2                                 // @halve
until piles hold one paper                  // @done`,
    cpp: `
long long s = n, joins = 0;                      // @whole
while (true) {
    long long sorting = (n / s) * (s * (s - 1) / 2);   // @sort
    long long joining = n * joins;               // @join
    if (s == 1) break;                           // @done
    s /= 2; joins++;                             // @halve
}`,
    java: `
long s = n, joins = 0;                           // @whole
while (true) {
    long sorting = (n / s) * (s * (s - 1) / 2);  // @sort
    long joining = n * joins;                    // @join
    if (s == 1) break;                           // @done
    s /= 2; joins++;                             // @halve
}`,
    python: `
s, joins = n, 0                            # @whole
while True:
    sorting = (n // s) * (s * (s - 1) // 2)   # @sort
    joining = n * joins                    # @join
    if s == 1: break                       # @done
    s //= 2; joins += 1                    # @halve`,
    js: `
let s = n, joins = 0;                            // @whole
while (true) {
  const sorting = (n / s) * (s * (s - 1) / 2);   // @sort
  const joining = n * joins;                     // @join
  if (s === 1) break;                            // @done
  s /= 2; joins++;                               // @halve
}`,
    c: `
long long s = n, joins = 0;                      // @whole
for (;;) {
    long long sorting = (n / s) * (s * (s - 1) / 2);   // @sort
    long long joining = n * joins;               // @join
    if (s == 1) break;                           // @done
    s /= 2; joins++;                             // @halve
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = n as number
      const levels = Math.log2(N)
      if (!Number.isInteger(levels) || N < 4 || N > 1024) throw new Error('Use a power of two from 4 to 1024, so that every split is even.')
      const G = t.grid('plans', Array.from({ length: levels + 1 }, () => [null, null, null] as (number | null)[]), {
        label: 'comparisons, at most',
        rowLabels: Array.from({ length: levels + 1 }, (_, i) => `${2 ** i} × ${N / 2 ** i}`),
        colLabels: ['sorting piles', 'joining', 'total'],
      })
      t.step('whole', `${N} papers. Each row is a plan: "2 × ${N / 2}" means two piles of ${N / 2}. Small piles are sorted by comparing all their pairs.`, { papers: N })
      let first = 0
      let best = Infinity
      let bestRow = 0
      for (let k = 0; k <= levels; k++) {
        const s = N / 2 ** k
        const sorting = 2 ** k * pairsOf(s)
        const joining = N * k
        G.clear()
        for (let r = 0; r < k; r++) G.role(r, 2, 'done')
        G.set(k, 0, sorting)
        G.role(k, 0, 'active')
        t.step('sort', s === 1 ? 'A pile of one paper is already sorted: no comparisons.' : `${2 ** k === 1 ? 'One pile' : `${2 ** k} piles`} of ${s}: ${2 ** k} × ${pairsOf(s)} = ${sorting} comparisons.`, { pile: s })
        G.set(k, 1, joining)
        G.role(k, 0, null).role(k, 1, 'active')
        t.step('join', k === 0 ? 'Nothing to join: it is one pile already.' : `Join pairs of piles until one is left: ${k} round${k > 1 ? 's' : ''}, each at most ${N}. That is ${joining}.`, { pile: s, rounds: k })
        G.set(k, 2, sorting + joining)
        G.role(k, 1, null).role(k, 2, 'active')
        if (k === 0) first = sorting
        if (sorting + joining < best) {
          best = sorting + joining
          bestRow = k
        }
        if (k === levels) G.role(k, 2, 'done').role(bestRow, 2, 'best')
        t.step(k === levels ? 'done' : 'halve', k === levels ? `Split all the way: ${joining} in total, against ${first} for one big pile.${best < joining ? ` The cheapest plan, ${best}, stops a little earlier. That is why real sorts finish small piles with insertion sort.` : ''}` : `Total ${sorting + joining}. Halve the piles and try again.`, { pile: s, total: sorting + joining })
      }
    }),
}
