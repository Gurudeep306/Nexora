import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Dynamic programming III, part 1: bitmask DP (travelling salesman,
 * assignment, sum over subsets) and digit DP (count the free tails, then walk
 * along the bound). The cell being worked out is current; the cells it reads
 * are compared (at most two); finished cells settle.
 */

export const DOT = '·'
export const DASH = '–'
export const need = (ok: boolean, msg: string) => {
  if (!ok) throw new Error(msg)
}
export const nums = (v: unknown) => (Array.isArray(v) ? v : String(v ?? '').trim().split(/\s+/)).map((x) => Math.trunc(Number(x)))
const bits = (mask: number, n: number) => mask.toString(2).padStart(n, '0')
const setOf = (mask: number, n: number) => `{${Array.from({ length: n }, (_, i) => i).filter((i) => (mask >> i) & 1).join(',')}}`
const popcount = (x: number) => x.toString(2).replace(/0/g, '').length

/** A square matrix written as rows separated by "/" or ";". */
function matrix(text: unknown, lo: number, hi: number, what: string) {
  const rows = String(text ?? '').trim().split(/[/;]/).map((r) => r.trim().split(/\s+/).filter(Boolean).map(Number))
  const n = rows.length
  need(n >= lo && n <= hi && rows.every((r) => r.length === n && r.every((x) => Number.isInteger(x) && x >= 0 && x <= 99)), `${what}: ${lo} to ${hi} rows of ${lo} to ${hi} whole numbers 0–99, rows separated by /.`)
  return rows
}

/* ───────────────────────── 1. Travelling salesman (Held–Karp) ───────────────────────── */

export const dp3Tsp: Algorithm = {
  id: 'dp3-tsp',
  title: 'Travelling salesman: the set visited and where you stand',
  blurb: 'best[S][j] = the shortest walk that starts at city 0, visits exactly the cities in S and ends at j. Only the set matters, not the order inside it.',
  legend: { active: 'the state being worked out', compare: 'the best state it comes from', done: 'finished', dim: 'not a state (j is not in S)' },
  inputs: [{ name: 'd', label: 'Distances (rows separated by /)', type: 'string', default: '0 10 15 20 / 10 0 35 25 / 15 35 0 30 / 20 25 30 0' }],
  random: () => {
    const n = rint(3, 4)
    const d = Array.from({ length: n }, () => Array(n).fill(0) as number[])
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) d[i][j] = d[j][i] = rint(5, 40)
    return { d: d.map((r) => r.join(' ')).join(' / ') }
  },
  code: {
    pseudo: `
best[{0}][0] ← 0                          // @base
for each set S that contains 0, smallest first
  for each j in S, j ≠ 0
    best[S][j] ← min over i in S − {j} of
        best[S − {j}][i] + d[i][j]        // @fill
return min over j of best[all][j] + d[j][0]   // @done`,
    cpp: `
best[1][0] = 0;                                     // @base
for (int S = 1; S < (1 << n); S += 2)               // sets that contain city 0
    for (int j = 1; j < n; j++) if (S >> j & 1)
        for (int i = 0; i < n; i++) if ((S >> i & 1) && i != j)
            best[S][j] = min(best[S][j], best[S ^ (1 << j)][i] + d[i][j]);   // @fill
int ans = INF;
for (int j = 1; j < n; j++) ans = min(ans, best[(1 << n) - 1][j] + d[j][0]);
return ans;                                         // @done`,
    java: `
best[1][0] = 0;                                     // @base
for (int S = 1; S < (1 << n); S += 2)               // sets that contain city 0
    for (int j = 1; j < n; j++) if ((S >> j & 1) == 1)
        for (int i = 0; i < n; i++) if ((S >> i & 1) == 1 && i != j)
            best[S][j] = Math.min(best[S][j], best[S ^ (1 << j)][i] + d[i][j]);   // @fill
int ans = INF;
for (int j = 1; j < n; j++) ans = Math.min(ans, best[(1 << n) - 1][j] + d[j][0]);
return ans;                                         // @done`,
    python: `
best[1][0] = 0                                # @base
for S in range(1, 1 << n, 2):                 # sets that contain city 0
    for j in range(1, n):
        if S >> j & 1:
            best[S][j] = min(best[S ^ (1 << j)][i] + d[i][j]
                             for i in range(n) if S >> i & 1 and i != j)   # @fill
return min(best[(1 << n) - 1][j] + d[j][0] for j in range(1, n))   # @done`,
    js: `
best[1][0] = 0;                                     // @base
for (let S = 1; S < 1 << n; S += 2)                 // sets that contain city 0
  for (let j = 1; j < n; j++) if (S >> j & 1)
    for (let i = 0; i < n; i++) if ((S >> i & 1) && i !== j)
      best[S][j] = Math.min(best[S][j], best[S ^ (1 << j)][i] + d[i][j]);   // @fill
let ans = Infinity;
for (let j = 1; j < n; j++) ans = Math.min(ans, best[(1 << n) - 1][j] + d[j][0]);
return ans;                                         // @done`,
    c: `
best[1][0] = 0;                                     // @base
for (int S = 1; S < (1 << n); S += 2)               /* sets that contain city 0 */
    for (int j = 1; j < n; j++) if (S >> j & 1)
        for (int i = 0; i < n; i++) if ((S >> i & 1) && i != j) {
            int c = best[S ^ (1 << j)][i] + d[i][j];
            if (c < best[S][j]) best[S][j] = c;     // @fill
        }
int ans = INF;
for (int j = 1; j < n; j++) if (best[(1 << n) - 1][j] + d[j][0] < ans) ans = best[(1 << n) - 1][j] + d[j][0];
return ans;                                         // @done`,
  },
  run: ({ d }) =>
    trace((t) => {
      const D = matrix(d, 3, 4, 'Distances')
      const n = D.length
      const masks = Array.from({ length: 1 << n }, (_, S) => S).filter((S) => S & 1).sort((a, b) => popcount(a) - popcount(b) || a - b)
      const row = new Map(masks.map((S, r) => [S, r]))
      const INF = Infinity
      const best = Array.from({ length: 1 << n }, () => Array(n).fill(INF) as number[])
      best[1][0] = 0
      const G = t.grid(
        'best',
        masks.map((S) => Array.from({ length: n }, (_, j) => (S === 1 && j === 0 ? 0 : (S >> j) & 1 && j !== 0 ? DOT : DASH))),
        { label: 'best[S][j]: shortest walk from 0 through exactly S, ending at j', rowLabels: masks.map((S) => setOf(S, n)), colLabels: Array.from({ length: n }, (_, j) => `end ${j}`) },
      )
      const isState = (S: number, j: number) => (S === 1 && j === 0) || ((S >> j) & 1 && j !== 0)
      const settle = (upto: number, col: number) => {
        G.clear()
        masks.forEach((S, r) => {
          for (let j = 0; j < n; j++) {
            if (!isState(S, j)) G.role(r, j, 'dim')
            else if (r < upto || (r === upto && j < col)) G.role(r, j, 'done')
          }
        })
      }
      settle(1, 0)
      G.role(0, 0, 'active')
      t.step('base', 'Start at city 0 having visited only {0}: distance 0. Every other state is built from smaller sets.', { S: '{0}', j: 0, best: 0 })
      for (let r = 1; r < masks.length; r++) {
        const S = masks[r]
        for (let j = 1; j < n; j++) {
          if (!((S >> j) & 1)) continue
          const P = S ^ (1 << j)
          let bi = -1
          const tries: string[] = []
          for (let i = 0; i < n; i++) {
            if (!((P >> i) & 1) || best[P][i] === INF) continue
            const c = best[P][i] + D[i][j]
            tries.push(`from ${i}: ${best[P][i]} + ${D[i][j]} = ${c}`)
            if (c < best[S][j]) {
              best[S][j] = c
              bi = i
            }
          }
          G.set(r, j, best[S][j])
          settle(r, j)
          G.role(row.get(P)!, bi, 'compare').arrow([row.get(P)!, bi], [r, j])
          G.role(r, j, 'active')
          t.step('fill', `Set ${setOf(S, n)}, ending at ${j}: the city before ${j} was in ${setOf(P, n)}. ${tries.join('; ')}. Best ${best[S][j]}.`, { S: setOf(S, n), j, best: best[S][j] })
        }
      }
      const full = (1 << n) - 1
      let ans = INF, bj = -1
      for (let j = 1; j < n; j++) if (best[full][j] + D[j][0] < ans) { ans = best[full][j] + D[j][0]; bj = j }
      settle(masks.length, 0)
      G.role(row.get(full)!, bj, 'compare')
      t.step('done', `Close the tour: the best is to end at ${bj} (${best[full][bj]}) and return home (${D[bj][0]}). Shortest tour ${ans}. ${1 << n} sets × ${n} ends instead of ${n - 1}! orders.`, { S: setOf(full, n), j: bj, best: ans })
    }),
}

/* ───────────────────────── 2. Assignment: one job per person ───────────────────────── */

export const dp3Assign: Algorithm = {
  id: 'dp3-assign',
  title: 'Assignment: the jobs already taken',
  blurb: 'best[S] = the cheapest way to give the first |S| people the jobs in S. Person number |S| − 1 took one job j of S; the others took S − {j}.',
  legend: { active: 'the set being worked out', compare: 'the smaller set and the cost it adds', done: 'finished' },
  inputs: [{ name: 'c', label: 'Cost: row = person, column = job (rows separated by /)', type: 'string', default: '9 2 7 / 6 4 3 / 5 8 1' }],
  random: () => {
    const n = 3
    return { c: Array.from({ length: n }, () => Array.from({ length: n }, () => rint(1, 9)).join(' ')).join(' / ') }
  },
  code: {
    pseudo: `
best[∅] ← 0                               // @base
for each set S, smaller sets first
  p ← |S| − 1                             // the person who chose last
  best[S] ← min over j in S of best[S − {j}] + cost[p][j]   // @try
return best[all jobs]                     // @done`,
    cpp: `
best[0] = 0;                                        // @base
for (int S = 1; S < (1 << n); S++) {
    int p = __builtin_popcount(S) - 1;              // the person who chose last
    for (int j = 0; j < n; j++) if (S >> j & 1)
        best[S] = min(best[S], best[S ^ (1 << j)] + cost[p][j]);   // @try
}
return best[(1 << n) - 1];                          // @done`,
    java: `
best[0] = 0;                                        // @base
for (int S = 1; S < (1 << n); S++) {
    int p = Integer.bitCount(S) - 1;                // the person who chose last
    for (int j = 0; j < n; j++) if ((S >> j & 1) == 1)
        best[S] = Math.min(best[S], best[S ^ (1 << j)] + cost[p][j]);   // @try
}
return best[(1 << n) - 1];                          // @done`,
    python: `
best[0] = 0                                   # @base
for S in range(1, 1 << n):
    p = bin(S).count('1') - 1                 # the person who chose last
    best[S] = min(best[S ^ (1 << j)] + cost[p][j]
                  for j in range(n) if S >> j & 1)   # @try
return best[(1 << n) - 1]                     # @done`,
    js: `
best[0] = 0;                                        // @base
for (let S = 1; S < 1 << n; S++) {
  const p = popcount(S) - 1;                        // the person who chose last
  for (let j = 0; j < n; j++) if (S >> j & 1)
    best[S] = Math.min(best[S], best[S ^ (1 << j)] + cost[p][j]);   // @try
}
return best[(1 << n) - 1];                          // @done`,
    c: `
best[0] = 0;                                        // @base
for (int S = 1; S < (1 << n); S++) {
    int p = __builtin_popcount(S) - 1;              /* the person who chose last */
    for (int j = 0; j < n; j++) if (S >> j & 1) {
        int v = best[S ^ (1 << j)] + cost[p][j];
        if (v < best[S]) best[S] = v;               // @try
    }
}
return best[(1 << n) - 1];                          // @done`,
  },
  run: ({ c }) =>
    trace((t) => {
      const C = matrix(c, 2, 3, 'Cost')
      const n = C.length
      const order = Array.from({ length: 1 << n }, (_, S) => S).sort((a, b) => popcount(a) - popcount(b) || a - b)
      const best = Array(1 << n).fill(Infinity) as number[]
      best[0] = 0
      const Cg = t.grid('cost', C.map((r) => [...r]), { label: 'cost[person][job]', rowLabels: C.map((_, p) => `person ${p}`), colLabels: C.map((_, j) => `job ${j}`) })
      const B = t.array('best', Array.from({ length: 1 << n }, (_, S) => (S === 0 ? 0 : DOT)), { label: 'best[S], S written as bits (job 0 is the right-most bit)' })
      const settled = new Set<number>([0])
      const paint = () => {
        B.clear()
        Cg.clear()
        for (const S of settled) B.role(S, 'done')
      }
      paint()
      B.role(0, 'active')
      t.step('base', `No jobs taken, nobody served: best[${bits(0, n)}] = 0. Sets are written as bits; ${bits(1, n)} means only job 0 is taken.`, { S: bits(0, n), person: '-', best: 0 })
      for (const S of order) {
        if (S === 0) continue
        const p = popcount(S) - 1
        for (let j = 0; j < n; j++) {
          if (!((S >> j) & 1)) continue
          const P = S ^ (1 << j)
          const v = best[P] + C[p][j]
          const better = v < best[S]
          if (better) best[S] = v
          B.set(S, best[S])
          paint()
          B.role(P, 'compare')
          B.role(S, 'active')
          Cg.role(p, j, 'compare')
          t.step('try', `Set ${bits(S, n)}: person ${p} chose last. If they took job ${j}: best[${bits(P, n)}] ${best[P]} + cost ${C[p][j]} = ${v}.${better ? ` Best so far for ${bits(S, n)}.` : ` Keep ${best[S]}.`}`, { S: bits(S, n), person: p, best: best[S] })
        }
        settled.add(S)
      }
      paint()
      const full = (1 << n) - 1
      B.role(full, 'active')
      t.step('done', `Every job taken: the cheapest assignment costs ${best[full]}. ${1 << n} sets instead of ${n}! = ${[1, 1, 2, 6][n]} orders; with 20 people that is about 10⁶ sets against 2.4 · 10¹⁸ orders.`, { S: bits(full, n), person: '-', best: best[full] })
    }),
}

/* ───────────────────────── 3. Sum over subsets ───────────────────────── */

export const dp3Sos: Algorithm = {
  id: 'dp3-sos',
  title: 'Sum over subsets, one bit at a time',
  blurb: 'Turn f[S] into the sum of f over every subset of S. Bit by bit: every set that has bit b adds the value of the same set without b.',
  legend: { active: 'the set being updated', compare: 'the same set without the current bit', done: 'already updated for this bit' },
  inputs: [{ name: 'f', label: 'f[0] … f[7] (sets of 3 bits)', type: 'array', default: '1 2 3 4 5 6 7 8', maxLen: 8, min: 0, max: 99 }],
  random: () => ({ f: Array.from({ length: 8 }, () => rint(0, 9)).join(' ') }),
  code: {
    pseudo: `
F ← f                                     // @start
for each bit b
  for each set S
    if S has bit b
      F[S] ← F[S] + F[S − {b}]            // @add
return F                                  // @done`,
    cpp: `
vector<long long> F(f);                             // @start
for (int b = 0; b < n; b++)
    for (int S = 0; S < (1 << n); S++)
        if (S >> b & 1) F[S] += F[S ^ (1 << b)];    // @add
return F;                                           // @done`,
    java: `
long[] F = f.clone();                               // @start
for (int b = 0; b < n; b++)
    for (int S = 0; S < (1 << n); S++)
        if ((S >> b & 1) == 1) F[S] += F[S ^ (1 << b)];   // @add
return F;                                           // @done`,
    python: `
F = f[:]                                      # @start
for b in range(n):
    for S in range(1 << n):
        if S >> b & 1:
            F[S] += F[S ^ (1 << b)]           # @add
return F                                      # @done`,
    js: `
const F = f.slice();                                // @start
for (let b = 0; b < n; b++)
  for (let S = 0; S < 1 << n; S++)
    if (S >> b & 1) F[S] += F[S ^ (1 << b)];        // @add
return F;                                           // @done`,
    c: `
for (int S = 0; S < (1 << n); S++) F[S] = f[S];     // @start
for (int b = 0; b < n; b++)
    for (int S = 0; S < (1 << n); S++)
        if (S >> b & 1) F[S] += F[S ^ (1 << b)];    // @add
return F;                                           // @done`,
  },
  run: ({ f }) =>
    trace((t) => {
      const v = nums(f)
      need(v.length === 8 && v.every((x) => x >= 0 && x <= 99), 'Give exactly 8 values, 0 to 99.')
      const n = 3
      const F = [...v]
      const A = t.array('F', [...F], { label: 'F[S], index S written in bits: 000 001 010 011 100 101 110 111' })
      t.step('start', `Start from f itself. Goal: F[S] = sum of f over every subset of S. For S = 111 that is all 8 values, ${v.reduce((a, b) => a + b, 0)}.`, { bit: '-', S: '-' })
      for (let b = 0; b < n; b++) {
        for (let S = 0; S < 1 << n; S++) {
          if (!((S >> b) & 1)) continue
          const P = S ^ (1 << b)
          const before = F[S]
          F[S] += F[P]
          A.set(S, F[S])
          A.clear()
          for (let x = 0; x < S; x++) if ((x >> b) & 1) A.role(x, 'done')
          A.role(P, 'compare')
          A.role(S, 'active')
          t.step('add', `Bit ${b}: ${bits(S, n)} adds ${bits(P, n)}: ${before} + ${F[P]} = ${F[S]}.`, { bit: b, S: bits(S, n) })
        }
      }
      A.clear()
      for (let S = 0; S < 1 << n; S++) A.role(S, 'done')
      t.step('done', `Each F[S] now sums f over all subsets of S (F[111] = ${F[7]}). n · 2ⁿ additions instead of 3ⁿ for listing every subset of every set.`, { bit: '-', S: '-' })
    }),
}

/* ───────────────────────── 4. Digit DP: the free tails ───────────────────────── */

function freeTable(L: number, S: number) {
  const W = Array.from({ length: L + 1 }, () => Array(S + 1).fill(0) as number[])
  W[0][0] = 1
  for (let k = 1; k <= L; k++)
    for (let s = 0; s <= S; s++) for (let d = 0; d <= 9 && d <= s; d++) W[k][s] += W[k - 1][s - d]
  return W
}

export const dp3DigitFree: Algorithm = {
  id: 'dp3-digit-free',
  title: 'Digit DP, part 1: tails with no limit',
  blurb: 'ways[k][s] = how many strings of k digits (0–9 each, leading zeros allowed) have digit sum s. Once a number is already below the bound, its tail is free like this.',
  legend: { active: 'the cell being worked out', compare: 'the cells it reads', done: 'finished' },
  inputs: [
    { name: 'k', label: 'Free digits', type: 'number', default: '2', min: 1, max: 3 },
    { name: 's', label: 'Largest sum shown', type: 'number', default: '7', min: 1, max: 12 },
  ],
  random: () => ({ k: String(rint(2, 3)), s: String(rint(5, 12)) }),
  code: {
    pseudo: `
ways[0][0] ← 1                            // @base
for k from 1 to K
  for s from 0 to S
    ways[k][s] ← ways[k][s − 1] + ways[k − 1][s] − ways[k − 1][s − 10]   // @fill
return ways                               // @done`,
    cpp: `
ways[0][0] = 1;                                     // @base
for (int k = 1; k <= K; k++)
    for (int s = 0; s <= S; s++)                    // first digit d = 0..9: sum of ways[k-1][s-d]
        ways[k][s] = (s ? ways[k][s - 1] : 0) + ways[k - 1][s] - (s >= 10 ? ways[k - 1][s - 10] : 0);   // @fill
return ways;                                        // @done`,
    java: `
ways[0][0] = 1;                                     // @base
for (int k = 1; k <= K; k++)
    for (int s = 0; s <= S; s++)                    // first digit d = 0..9: sum of ways[k-1][s-d]
        ways[k][s] = (s > 0 ? ways[k][s - 1] : 0) + ways[k - 1][s] - (s >= 10 ? ways[k - 1][s - 10] : 0);   // @fill
return ways;                                        // @done`,
    python: `
ways[0][0] = 1                                # @base
for k in range(1, K + 1):
    for s in range(S + 1):                    # first digit d = 0..9: sum of ways[k-1][s-d]
        ways[k][s] = sum(ways[k - 1][s - d] for d in range(10) if d <= s)   # @fill
return ways                                   # @done`,
    js: `
ways[0][0] = 1;                                     // @base
for (let k = 1; k <= K; k++)
  for (let s = 0; s <= S; s++)                      // first digit d = 0..9: sum of ways[k-1][s-d]
    ways[k][s] = (s ? ways[k][s - 1] : 0) + ways[k - 1][s] - (s >= 10 ? ways[k - 1][s - 10] : 0);   // @fill
return ways;                                        // @done`,
    c: `
ways[0][0] = 1;                                     // @base
for (int k = 1; k <= K; k++)
    for (int s = 0; s <= S; s++)                    /* first digit d = 0..9: sum of ways[k-1][s-d] */
        ways[k][s] = (s ? ways[k][s - 1] : 0) + ways[k - 1][s] - (s >= 10 ? ways[k - 1][s - 10] : 0);   // @fill
return ways;                                        // @done`,
  },
  run: ({ k, s }) =>
    trace((t) => {
      const K = Math.trunc(Number(k)), S = Math.trunc(Number(s))
      need(K >= 1 && K <= 3, 'Free digits: 1 to 3.')
      need(S >= 1 && S <= 12, 'Largest sum: 1 to 12.')
      const W = freeTable(K, S)
      const G = t.grid(
        'ways',
        Array.from({ length: K + 1 }, (_, r) => Array.from({ length: S + 1 }, (_, c) => (r === 0 ? (c === 0 ? 1 : 0) : DOT))),
        { label: 'ways[k][s]: k free digits with digit sum s', rowLabels: Array.from({ length: K + 1 }, (_, r) => `${r} digit${r === 1 ? '' : 's'}`), colLabels: Array.from({ length: S + 1 }, (_, c) => `s=${c}`) },
      )
      const settle = (r: number, c: number) => {
        G.clear()
        for (let i = 0; i <= K; i++) for (let j = 0; j <= S; j++) if (i < r || (i === r && j < c)) G.role(i, j, 'done')
      }
      settle(1, 0)
      t.step('base', 'Zero digits: only the empty tail, with sum 0. So ways[0][0] = 1 and the rest of row 0 is 0.', { k: 0, s: 0, ways: 1 })
      for (let r = 1; r <= K; r++)
        for (let c = 0; c <= S; c++) {
          G.set(r, c, W[r][c])
          settle(r, c)
          if (c > 0) G.role(r, c - 1, 'compare').arrow([r, c - 1], [r, c])
          G.role(r - 1, c, 'compare').arrow([r - 1, c], [r, c])
          G.role(r, c, 'active')
          const parts = c >= 10 ? ` − ways[${r - 1}][${c - 10}] (${W[r - 1][c - 10]}, a first digit of 10 is not allowed)` : ''
          t.step('fill', `First digit d = 0…9, then ${r - 1} free digits with sum ${c} − d. That is ways[${r}][${c - 1}]${c > 0 ? ` (${W[r][c - 1]})` : ' (none)'} shifted by one, plus ways[${r - 1}][${c}] (${W[r - 1][c]})${parts}: ${W[r][c]}.`, { k: r, s: c, ways: W[r][c] })
        }
      G.clear()
      for (let i = 0; i <= K; i++) for (let j = 0; j <= S; j++) G.role(i, j, 'done')
      t.step('done', `The table is ready: for example ${W[K][Math.min(S, 9)]} strings of ${K} digits have sum ${Math.min(S, 9)}. Part 2 uses these rows whenever a number has already dropped below the bound.`, { k: K, s: S, ways: '-' })
    }),
}

/* ───────────────────────── 5. Digit DP: walk along the bound ───────────────────────── */

export const dp3DigitWalk: Algorithm = {
  id: 'dp3-digit-walk',
  title: 'Digit DP, part 2: walk along the bound',
  blurb: 'Count the numbers 0 … N with digit sum S. Follow N digit by digit. At each place, a smaller digit makes the number drop below N, and then the rest is free: look it up.',
  legend: { active: 'the digit of N we are at', compare: 'the free-tail count used', done: 'digits already copied from N' },
  inputs: [
    { name: 'n', label: 'Bound N', type: 'number', default: '253', min: 1, max: 999 },
    { name: 's', label: 'Digit sum S', type: 'number', default: '7', min: 1, max: 12 },
  ],
  random: () => ({ n: String(rint(100, 999)), s: String(rint(3, 12)) }),
  code: {
    pseudo: `
total ← 0; used ← 0                       // @start
for each place i of N, left to right
  for each digit d < N[i]
    total ← total + ways[tail length][S − used − d]   // @drop
  used ← used + N[i]                      // stay equal to N so far  @copy
if used = S: total ← total + 1            // N itself
return total                              // @done`,
    cpp: `
long long total = 0; int used = 0;                  // @start
for (int i = 0; i < L; i++) {
    int tail = L - 1 - i;
    for (int d = 0; d < N[i] - '0'; d++)
        if (S - used - d >= 0) total += ways[tail][S - used - d];   // @drop
    used += N[i] - '0';                             // @copy
}
if (used == S) total++;                             // N itself
return total;                                       // @done`,
    java: `
long total = 0; int used = 0;                       // @start
for (int i = 0; i < L; i++) {
    int tail = L - 1 - i;
    for (int d = 0; d < N.charAt(i) - '0'; d++)
        if (S - used - d >= 0) total += ways[tail][S - used - d];   // @drop
    used += N.charAt(i) - '0';                      // @copy
}
if (used == S) total++;                             // N itself
return total;                                       // @done`,
    python: `
total, used = 0, 0                            # @start
for i, ch in enumerate(N):
    tail = L - 1 - i
    for d in range(int(ch)):
        if S - used - d >= 0:
            total += ways[tail][S - used - d] # @drop
    used += int(ch)                           # @copy
if used == S:
    total += 1                                # N itself
return total                                  # @done`,
    js: `
let total = 0, used = 0;                            // @start
for (let i = 0; i < L; i++) {
  const tail = L - 1 - i;
  for (let d = 0; d < +N[i]; d++)
    if (S - used - d >= 0) total += ways[tail][S - used - d];   // @drop
  used += +N[i];                                    // @copy
}
if (used === S) total++;                            // N itself
return total;                                       // @done`,
    c: `
long long total = 0; int used = 0;                  // @start
for (int i = 0; i < L; i++) {
    int tail = L - 1 - i;
    for (int d = 0; d < N[i] - '0'; d++)
        if (S - used - d >= 0) total += ways[tail][S - used - d];   // @drop
    used += N[i] - '0';                             // @copy
}
if (used == S) total++;                             /* N itself */
return total;                                       // @done`,
  },
  run: ({ n, s }) =>
    trace((t) => {
      const N = Math.trunc(Number(n)), S = Math.trunc(Number(s))
      need(N >= 1 && N <= 999, 'Bound: 1 to 999.')
      need(S >= 1 && S <= 12, 'Digit sum: 1 to 12.')
      const digits = String(N).split('').map(Number)
      const L = digits.length
      const W = freeTable(L, S)
      const A = t.array('N', digits, { label: `the bound N = ${N}, one digit per place` })
      const G = t.grid('ways', W.slice(0, L).map((r) => [...r]), {
        label: 'ways[tail][s] from part 1',
        rowLabels: Array.from({ length: L }, (_, r) => `${r} free`),
        colLabels: Array.from({ length: S + 1 }, (_, c) => `s=${c}`),
      })
      let total = 0, used = 0
      t.step('start', `Count 0 … ${N} with digit sum ${S}. Write every number with ${L} digits (leading zeros), so 7 is ${'7'.padStart(L, '0')}.`, { place: '-', used: 0, total: 0 })
      for (let i = 0; i < L; i++) {
        const tail = L - 1 - i
        for (let d = 0; d < digits[i]; d++) {
          const need2 = S - used - d
          if (need2 < 0) continue
          const add = W[tail][need2]
          total += add
          A.clear()
          for (let x = 0; x < i; x++) A.role(x, 'done')
          A.role(i, 'active')
          G.clear()
          G.role(tail, need2, 'compare')
          t.step('drop', `Place ${i}: put ${d} instead of ${digits[i]}. Now the number is below ${N}, and the ${tail} digit${tail === 1 ? '' : 's'} after it ${tail === 1 ? 'is' : 'are'} free with sum ${S} − ${used} − ${d} = ${need2}: ways[${tail}][${need2}] = ${add}. Total ${total}.`, { place: i, used, total })
        }
        used += digits[i]
        A.clear()
        for (let x = 0; x <= i; x++) A.role(x, 'done')
        G.clear()
        t.step('copy', `Place ${i}: copy ${digits[i]} from N to stay equal to it so far. Used sum ${used}.${used > S ? ' Already above S: nothing more can count.' : ''}`, { place: i, used, total })
        if (used > S) break
      }
      if (used === S) total++
      A.clear()
      for (let x = 0; x < L; x++) A.role(x, 'done')
      G.clear()
      t.step('done', `${used === S ? `N itself has digit sum ${S}, add 1. ` : ''}${total} numbers from 0 to ${N} have digit sum ${S}. About 10 · digits · S steps, not ${N + 1} numbers.`, { place: '-', used, total })
    }),
}

export const algorithms1 = [dp3Tsp, dp3Assign, dp3Sos, dp3DigitFree, dp3DigitWalk]
