import { trace, type TGrid } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { DOT, need, nums } from './algorithms1'

/*
 * Dynamic programming I, part 2: 1D DP (house robber, decode ways, frog
 * jumps) and grid paths (count, obstacles, cheapest path).
 */

/* ───────────────────────── 1. House robber ───────────────────────── */

export const dp1Robber: Algorithm = {
  id: 'dp1-robber',
  title: 'House robber: take this one, or skip it',
  blurb: 'Pick houses for the most money, never two next to each other. best[i] = most money from the first i houses.',
  legend: { active: 'the state being worked out', compare: 'the two options (after the choice: the one taken)', done: 'finished; at the end, the houses taken', dim: 'not taken' },
  inputs: [{ name: 'money', label: 'Money in each house', type: 'array', default: '2 7 9 3 1', maxLen: 9, min: 0, max: 99 }],
  random: () => ({ money: Array.from({ length: rint(5, 8) }, () => rint(1, 30)).join(' ') }),
  code: {
    pseudo: `
best[0] ← 0; best[1] ← money[0]          // @base
for i from 2 to n
  skip ← best[i − 1]
  take ← best[i − 2] + money[i − 1]       // @options
  best[i] ← max(skip, take)               // @pick
return best[n]                            // @done`,
    cpp: `
vector<long long> best(n + 1, 0);
best[1] = money[0];                               // @base
for (int i = 2; i <= n; i++) {
    long long skip = best[i - 1];
    long long take = best[i - 2] + money[i - 1];  // @options
    best[i] = max(skip, take);                    // @pick
}
return best[n];                                   // @done`,
    java: `
long[] best = new long[n + 1];
best[1] = money[0];                               // @base
for (int i = 2; i <= n; i++) {
    long skip = best[i - 1];
    long take = best[i - 2] + money[i - 1];       // @options
    best[i] = Math.max(skip, take);               // @pick
}
return best[n];                                   // @done`,
    python: `
best = [0] * (n + 1)
best[1] = money[0]                      # @base
for i in range(2, n + 1):
    skip = best[i - 1]
    take = best[i - 2] + money[i - 1]   # @options
    best[i] = max(skip, take)           # @pick
return best[n]                          # @done`,
    js: `
const best = new Array(n + 1).fill(0);
best[1] = money[0];                               // @base
for (let i = 2; i <= n; i++) {
  const skip = best[i - 1];
  const take = best[i - 2] + money[i - 1];        // @options
  best[i] = Math.max(skip, take);                 // @pick
}
return best[n];                                   // @done`,
    c: `
long long best[64] = {0};
best[1] = money[0];                               // @base
for (int i = 2; i <= n; i++) {
    long long skip = best[i - 1];
    long long take = best[i - 2] + money[i - 1];  // @options
    best[i] = skip > take ? skip : take;          // @pick
}
return best[n];                                   // @done`,
  },
  run: ({ money }) =>
    trace((t) => {
      const a = nums(money)
      const n = a.length
      need(n >= 1 && n <= 9, 'Give 1 to 9 houses.')
      need(a.every((x) => x >= 0 && x <= 99), 'Each house holds 0 to 99.')
      const H = t.array('houses', [...a], { label: 'money in house i' })
      const B = t.array('best', Array(n + 1).fill(DOT), { label: 'best[i] = most money from the first i houses' })
      const best: number[] = Array(n + 1).fill(0)
      const took: boolean[] = Array(n + 1).fill(false)
      best[1] = a[0]
      took[1] = true
      B.set(0, 0)
      B.set(1, a[0])
      B.role(0, 'done').role(1, 'done')
      t.step('base', `No houses: best[0] = 0. One house: take it, best[1] = ${a[0]}.`, { i: 1, skip: '-', take: '-' })
      for (let i = 2; i <= n; i++) {
        const skip = best[i - 1]
        const take = best[i - 2] + a[i - 1]
        B.clear()
        for (let j = 0; j < i - 2; j++) B.role(j, 'done')
        B.role(i, 'active').role(i - 1, 'compare').role(i - 2, 'compare')
        H.clear().ptr('house', i - 1)
        t.step('options', `House ${i - 1} (${a[i - 1]}): skip it and keep best[${i - 1}] = ${skip}, or take it and add best[${i - 2}] = ${best[i - 2]}: ${take}.`, { i, skip, take })
        best[i] = Math.max(skip, take)
        took[i] = take > skip
        B.set(i, best[i])
        B.clear()
        for (let j = 0; j < i; j++) B.role(j, 'done')
        const from = took[i] ? i - 2 : i - 1
        B.role(i, 'active').role(from, 'compare')
        t.step('pick', `best[${i}] = max(${skip}, ${take}) = ${best[i]}: ${took[i] ? 'take' : 'skip'} house ${i - 1}.`, { i, skip, take })
      }
      H.ptr('house', null)
      B.clear()
      const chosen: number[] = []
      for (let i = n; i >= 1; ) {
        if (took[i]) {
          chosen.push(i - 1)
          i -= 2
        } else i -= 1
      }
      for (let j = 0; j < n; j++) H.role(j, chosen.includes(j) ? 'done' : 'dim')
      for (let j = 0; j <= n; j++) B.role(j, 'done')
      t.step('done', `The most is ${best[n]}, taking houses ${chosen.reverse().join(', ')}. Walking back: where "take" won, jump back two; otherwise one.`, { i: n, skip: '-', take: '-' })
    }),
}

/* ───────────────────────── 2. Decode ways ───────────────────────── */

export const dp1Decode: Algorithm = {
  id: 'dp1-decode',
  title: 'Decode ways: count by the last piece',
  blurb: 'A = 1, B = 2, …, Z = 26. ways[i] counts the readings of the first i digits; the last piece is one digit or two.',
  legend: { active: 'the state being worked out', compare: 'the state it adds', done: 'finished', window: 'the last piece' },
  inputs: [{ name: 's', label: 'Digits', type: 'string', default: '2261' }],
  random: () => ({ s: ['2261', '11106', '1201', '226', '27', '10', '1111'][rint(0, 6)] }),
  code: {
    pseudo: `
ways[0] ← 1                               // @base
for i from 1 to n
  ways[i] ← 0
  if s[i − 1] ≠ '0'
    ways[i] += ways[i − 1]                // @one
  if i ≥ 2 and "10" ≤ s[i − 2 … i − 1] ≤ "26"
    ways[i] += ways[i − 2]                // @two
return ways[n]                            // @done`,
    cpp: `
vector<long long> ways(n + 1, 0);
ways[0] = 1;                                      // @base
for (int i = 1; i <= n; i++) {
    if (s[i - 1] != '0')
        ways[i] += ways[i - 1];                   // @one
    int two = i >= 2 ? (s[i - 2] - '0') * 10 + (s[i - 1] - '0') : 0;
    if (two >= 10 && two <= 26)
        ways[i] += ways[i - 2];                   // @two
}
return ways[n];                                   // @done`,
    java: `
long[] ways = new long[n + 1];
ways[0] = 1;                                      // @base
for (int i = 1; i <= n; i++) {
    if (s.charAt(i - 1) != '0')
        ways[i] += ways[i - 1];                   // @one
    int two = i >= 2 ? (s.charAt(i - 2) - '0') * 10 + (s.charAt(i - 1) - '0') : 0;
    if (two >= 10 && two <= 26)
        ways[i] += ways[i - 2];                   // @two
}
return ways[n];                                   // @done`,
    python: `
ways = [0] * (n + 1)
ways[0] = 1                             # @base
for i in range(1, n + 1):
    if s[i - 1] != '0':
        ways[i] += ways[i - 1]          # @one
    if i >= 2 and 10 <= int(s[i - 2:i]) <= 26:
        ways[i] += ways[i - 2]          # @two
return ways[n]                          # @done`,
    js: `
const ways = new Array(n + 1).fill(0);
ways[0] = 1;                                      // @base
for (let i = 1; i <= n; i++) {
  if (s[i - 1] !== '0')
    ways[i] += ways[i - 1];                       // @one
  const two = i >= 2 ? Number(s.slice(i - 2, i)) : 0;
  if (two >= 10 && two <= 26)
    ways[i] += ways[i - 2];                       // @two
}
return ways[n];                                   // @done`,
    c: `
long long ways[64] = {0};
ways[0] = 1;                                      // @base
for (int i = 1; i <= n; i++) {
    if (s[i - 1] != '0')
        ways[i] += ways[i - 1];                   // @one
    int two = i >= 2 ? (s[i - 2] - '0') * 10 + (s[i - 1] - '0') : 0;
    if (two >= 10 && two <= 26)
        ways[i] += ways[i - 2];                   // @two
}
return ways[n];                                   // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s).trim()
      need(/^[0-9]{1,8}$/.test(str), 'Type 1 to 8 digits.')
      const n = str.length
      const S = t.array('digits', str.split(''), { label: 'the message' })
      const W = t.array('ways', [1, ...Array(n).fill(DOT)], { label: 'ways[i] = readings of the first i digits' })
      const w: number[] = [1, ...Array(n).fill(0)]
      W.role(0, 'done')
      t.step('base', 'ways[0] = 1: the empty message has exactly one reading (read nothing).', { i: 0, piece: '-', 'ways[i]': 1 })
      const paint = (i: number) => {
        W.clear()
        for (let j = 0; j < i; j++) W.role(j, 'done')
        W.role(i, 'active')
      }
      for (let i = 1; i <= n; i++) {
        W.set(i, 0)
        const d = str[i - 1]
        paint(i)
        S.clear().range([{ from: i - 1, to: i - 1, role: 'window', label: d }])
        if (d !== '0') {
          w[i] += w[i - 1]
          W.set(i, w[i])
          W.role(i - 1, 'compare')
          t.step('one', `Last piece "${d}" reads as ${String.fromCharCode(64 + Number(d))}: add ways[${i - 1}] = ${w[i - 1]}. ways[${i}] = ${w[i]}.`, { i, piece: d, 'ways[i]': w[i] })
        } else {
          t.step('one', `Last piece "0" reads as nothing: no letter is 0. Add nothing.`, { i, piece: d, 'ways[i]': w[i] })
        }
        if (i >= 2) {
          const two = str.slice(i - 2, i)
          const v = Number(two)
          paint(i)
          S.clear().range([{ from: i - 2, to: i - 1, role: 'window', label: two }])
          if (two[0] !== '0' && v >= 10 && v <= 26) {
            w[i] += w[i - 2]
            W.set(i, w[i])
            W.role(i - 2, 'compare')
            t.step('two', `Last piece "${two}" reads as ${String.fromCharCode(64 + v)}: add ways[${i - 2}] = ${w[i - 2]}. ways[${i}] = ${w[i]}.`, { i, piece: two, 'ways[i]': w[i] })
          } else {
            t.step('two', `Last piece "${two}" is not 10 to 26, so it is not a letter. Add nothing.`, { i, piece: two, 'ways[i]': w[i] })
          }
        }
      }
      S.clear().range([])
      W.clear()
      for (let j = 0; j <= n; j++) W.role(j, 'done')
      t.step('done', `"${str}" has ${w[n]} reading${w[n] === 1 ? '' : 's'}. Each state was filled from at most two earlier states.`, { i: n, piece: '-', 'ways[i]': w[n] })
    }),
}

/* ───────────────────────── 3. Frog with k jumps ───────────────────────── */

export const dp1Frog: Algorithm = {
  id: 'dp1-frog',
  title: 'Frog jumps: the best of k ways in',
  blurb: 'A frog on stone 0 jumps 1 to k stones forward; a jump from i to j costs |h[i] − h[j]|. cost[j] is the cheapest way to reach stone j.',
  legend: { active: 'the stone being worked out', compare: 'the way in being tried', window: 'stones it can jump from', done: 'finished' },
  inputs: [
    { name: 'h', label: 'Heights', type: 'array', default: '10 30 40 50 20', maxLen: 8, min: 0, max: 99 },
    { name: 'k', label: 'Longest jump k', type: 'number', default: '3', min: 1, max: 4 },
  ],
  random: () => ({ h: Array.from({ length: rint(5, 8) }, () => rint(1, 60)).join(' '), k: String(rint(2, 3)) }),
  code: {
    pseudo: `
cost[0] ← 0                               // @base
for j from 1 to n − 1
  cost[j] ← ∞
  for i from max(0, j − k) to j − 1
    try ← cost[i] + |h[i] − h[j]|          // @try
    cost[j] ← min(cost[j], try)           // @keep
return cost[n − 1]                        // @done`,
    cpp: `
vector<int> cost(n, INT_MAX);
cost[0] = 0;                                      // @base
for (int j = 1; j < n; j++)
    for (int i = max(0, j - k); i < j; i++) {
        int tryIt = cost[i] + abs(h[i] - h[j]);   // @try
        cost[j] = min(cost[j], tryIt);            // @keep
    }
return cost[n - 1];                               // @done`,
    java: `
int[] cost = new int[n];
Arrays.fill(cost, Integer.MAX_VALUE);
cost[0] = 0;                                      // @base
for (int j = 1; j < n; j++)
    for (int i = Math.max(0, j - k); i < j; i++) {
        int tryIt = cost[i] + Math.abs(h[i] - h[j]);   // @try
        cost[j] = Math.min(cost[j], tryIt);       // @keep
    }
return cost[n - 1];                               // @done`,
    python: `
cost = [float('inf')] * n
cost[0] = 0                             # @base
for j in range(1, n):
    for i in range(max(0, j - k), j):
        try_it = cost[i] + abs(h[i] - h[j])     # @try
        cost[j] = min(cost[j], try_it)  # @keep
return cost[n - 1]                      # @done`,
    js: `
const cost = new Array(n).fill(Infinity);
cost[0] = 0;                                      // @base
for (let j = 1; j < n; j++)
  for (let i = Math.max(0, j - k); i < j; i++) {
    const tryIt = cost[i] + Math.abs(h[i] - h[j]);   // @try
    cost[j] = Math.min(cost[j], tryIt);           // @keep
  }
return cost[n - 1];                               // @done`,
    c: `
int cost[64];
cost[0] = 0;                                      // @base
for (int j = 1; j < n; j++) {
    cost[j] = INT_MAX;
    for (int i = j - k < 0 ? 0 : j - k; i < j; i++) {
        int tryIt = cost[i] + abs(h[i] - h[j]);   // @try
        if (tryIt < cost[j]) cost[j] = tryIt;     // @keep
    }
}
return cost[n - 1];                               // @done`,
  },
  run: ({ h, k }) =>
    trace((t) => {
      const a = nums(h)
      const K = Math.trunc(Number(k))
      const n = a.length
      need(n >= 2 && n <= 8, 'Give 2 to 8 heights.')
      need(K >= 1 && K <= 4, 'Pick k from 1 to 4.')
      need(a.every((x) => x >= 0 && x <= 99), 'Heights go from 0 to 99.')
      const H = t.array('h', [...a], { label: 'stone heights' })
      const Cst = t.array('cost', [0, ...Array(n - 1).fill(DOT)], { label: 'cost[j] = cheapest way to reach stone j' })
      const c: number[] = [0, ...Array(n - 1).fill(Infinity)]
      const from: number[] = Array(n).fill(-1)
      Cst.role(0, 'done')
      t.step('base', 'The frog starts on stone 0: cost[0] = 0.', { j: 0, i: '-', try: '-', 'cost[j]': 0 })
      for (let j = 1; j < n; j++) {
        const lo = Math.max(0, j - K)
        for (let i = lo; i < j; i++) {
          const tr = c[i] + Math.abs(a[i] - a[j])
          Cst.clear().range([{ from: lo, to: j - 1, role: 'window', label: `last ${j - lo}` }])
          for (let q = 0; q < j; q++) Cst.role(q, 'done')
          Cst.role(j, 'active').role(i, 'compare')
          H.clear().ptr('i', i).ptr('j', j)
          const better = tr < c[j]
          t.step('try', `From stone ${i}: cost[${i}] + |${a[i]} − ${a[j]}| = ${c[i]} + ${Math.abs(a[i] - a[j])} = ${tr}${better ? '' : `, not better than ${c[j]}`}.`, { j, i, try: tr, 'cost[j]': Number.isFinite(c[j]) ? c[j] : '∞' })
          if (better) {
            c[j] = tr
            from[j] = i
            Cst.set(j, tr)
            t.step('keep', `Best so far: cost[${j}] = ${tr}, arriving from stone ${i}.`, { j, i, try: tr, 'cost[j]': tr })
          }
        }
      }
      H.ptr('i', null).ptr('j', null)
      Cst.clear().range([])
      for (let q = 0; q < n; q++) Cst.role(q, 'dim')
      const route: number[] = []
      for (let j = n - 1; j >= 0; j = from[j]) {
        route.push(j)
        Cst.role(j, 'done')
        if (j === 0) break
      }
      t.step('done', `Cheapest total: ${c[n - 1]}, along stones ${route.reverse().join(' → ')}. Each stone looked back at most k = ${K} stones: O(n · k).`, { j: n - 1, i: '-', try: '-', 'cost[j]': c[n - 1] })
    }),
}

/* ───────────────────────── 4. Grid paths ───────────────────────── */

const gridArrows = (G: TGrid, r: number, c: number) => {
  if (r > 0) G.role(r - 1, c, 'compare').arrow([r - 1, c], [r, c])
  if (c > 0) G.role(r, c - 1, 'compare').arrow([r, c - 1], [r, c])
}

export const dp1GridPaths: Algorithm = {
  id: 'dp1-grid-paths',
  title: 'Grid paths: from above plus from the left',
  blurb: 'Move only right or down from the top-left corner. paths[r][c] = paths from the cell above + paths from the cell on the left.',
  legend: { active: 'the cell being worked out', compare: 'the cells it comes from', done: 'finished' },
  inputs: [
    { name: 'rows', label: 'Rows', type: 'number', default: '3', min: 1, max: 5 },
    { name: 'cols', label: 'Columns', type: 'number', default: '4', min: 1, max: 6 },
  ],
  random: () => ({ rows: String(rint(2, 5)), cols: String(rint(2, 6)) }),
  code: {
    pseudo: `
paths[0][*] ← 1; paths[*][0] ← 1          // @edge
for r from 1 to R − 1
  for c from 1 to C − 1
    paths[r][c] ← paths[r − 1][c] + paths[r][c − 1]   // @fill
return paths[R − 1][C − 1]                // @done`,
    cpp: `
vector<vector<long long>> paths(R, vector<long long>(C, 1));   // @edge
for (int r = 1; r < R; r++)
    for (int c = 1; c < C; c++)
        paths[r][c] = paths[r - 1][c] + paths[r][c - 1];       // @fill
return paths[R - 1][C - 1];                       // @done`,
    java: `
long[][] paths = new long[R][C];
for (long[] row : paths) Arrays.fill(row, 1);     // @edge
for (int r = 1; r < R; r++)
    for (int c = 1; c < C; c++)
        paths[r][c] = paths[r - 1][c] + paths[r][c - 1];       // @fill
return paths[R - 1][C - 1];                       // @done`,
    python: `
paths = [[1] * C for _ in range(R)]     # @edge
for r in range(1, R):
    for c in range(1, C):
        paths[r][c] = paths[r - 1][c] + paths[r][c - 1]    # @fill
return paths[R - 1][C - 1]              # @done`,
    js: `
const paths = Array.from({ length: R }, () => new Array(C).fill(1));   // @edge
for (let r = 1; r < R; r++)
  for (let c = 1; c < C; c++)
    paths[r][c] = paths[r - 1][c] + paths[r][c - 1];           // @fill
return paths[R - 1][C - 1];                       // @done`,
    c: `
long long paths[8][8];
for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) paths[r][c] = 1;   // @edge
for (int r = 1; r < R; r++)
    for (int c = 1; c < C; c++)
        paths[r][c] = paths[r - 1][c] + paths[r][c - 1];       // @fill
return paths[R - 1][C - 1];                       // @done`,
  },
  run: ({ rows, cols }) =>
    trace((t) => {
      const R = Math.trunc(Number(rows))
      const C = Math.trunc(Number(cols))
      need(R >= 1 && R <= 5 && C >= 1 && C <= 6, 'Pick 1 to 5 rows and 1 to 6 columns.')
      const p: number[][] = Array.from({ length: R }, () => Array(C).fill(1))
      const G = t.grid('paths', Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => (r === 0 || c === 0 ? 1 : DOT))), { label: 'paths[r][c] = ways to walk from the top-left corner to (r, c)' })
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (r === 0 || c === 0) G.role(r, c, 'done')
      t.step('edge', 'Top row and left column: only one way each (straight right, or straight down). paths = 1.', { r: 0, c: 0, paths: 1 })
      for (let r = 1; r < R; r++)
        for (let c = 1; c < C; c++) {
          p[r][c] = p[r - 1][c] + p[r][c - 1]
          G.set(r, c, p[r][c])
          G.clear()
          for (let rr = 0; rr < R; rr++) for (let cc = 0; cc < C; cc++) if (rr < r || (rr === r && cc < c) || rr === 0 || cc === 0) G.role(rr, cc, 'done')
          gridArrows(G, r, c)
          G.role(r, c, 'active')
          t.step('fill', `The last move into (${r}, ${c}) was down from (${r - 1}, ${c}) or right from (${r}, ${c - 1}): ${p[r - 1][c]} + ${p[r][c - 1]} = ${p[r][c]}.`, { r, c, paths: p[r][c] })
        }
      G.clear()
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) G.role(r, c, 'done')
      t.step('done', `${p[R - 1][C - 1]} paths to the corner, filled row by row so that the cell above and the cell on the left are always ready.`, { r: R - 1, c: C - 1, paths: p[R - 1][C - 1] })
    }),
}

/* ───────────────────────── 5. Grid paths with blocked cells ───────────────────────── */

export const dp1GridObstacles: Algorithm = {
  id: 'dp1-grid-obstacles',
  title: 'Blocked cells: zero ways through a wall',
  blurb: 'Same rule, but a blocked cell (#) has 0 paths. One wall in the top row cuts off everything to its right.',
  legend: { active: 'the cell being worked out', compare: 'the cells it comes from', done: 'finished', dim: 'blocked' },
  inputs: [{ name: 'grid', label: 'Rows (. open, # blocked)', type: 'string', default: '.... .#.. ...# ....' }],
  random: () => ({ grid: ['.... .#.. ...# ....', '...# .... .#..', '..... .#... ..#.. .....', '.#.. .... ..#.'][rint(0, 3)] }),
  code: {
    pseudo: `
for r from 0 to R − 1
  for c from 0 to C − 1
    if grid[r][c] = '#'
      paths[r][c] ← 0                     // @wall
    else if r = 0 and c = 0
      paths[0][0] ← 1                     // @start
    else
      paths[r][c] ← (r > 0 ? paths[r − 1][c] : 0) + (c > 0 ? paths[r][c − 1] : 0)   // @fill
return paths[R − 1][C − 1]                // @done`,
    cpp: `
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {
        if (grid[r][c] == '#') paths[r][c] = 0;                        // @wall
        else if (r == 0 && c == 0) paths[r][c] = 1;                    // @start
        else paths[r][c] = (r ? paths[r - 1][c] : 0) + (c ? paths[r][c - 1] : 0);   // @fill
    }
return paths[R - 1][C - 1];                       // @done`,
    java: `
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {
        if (grid[r].charAt(c) == '#') paths[r][c] = 0;                 // @wall
        else if (r == 0 && c == 0) paths[r][c] = 1;                    // @start
        else paths[r][c] = (r > 0 ? paths[r - 1][c] : 0) + (c > 0 ? paths[r][c - 1] : 0);   // @fill
    }
return paths[R - 1][C - 1];                       // @done`,
    python: `
for r in range(R):
    for c in range(C):
        if grid[r][c] == '#':
            paths[r][c] = 0             # @wall
        elif r == 0 and c == 0:
            paths[r][c] = 1             # @start
        else:
            paths[r][c] = (paths[r - 1][c] if r else 0) + (paths[r][c - 1] if c else 0)   # @fill
return paths[R - 1][C - 1]              # @done`,
    js: `
for (let r = 0; r < R; r++)
  for (let c = 0; c < C; c++) {
    if (grid[r][c] === '#') paths[r][c] = 0;                           // @wall
    else if (r === 0 && c === 0) paths[r][c] = 1;                      // @start
    else paths[r][c] = (r ? paths[r - 1][c] : 0) + (c ? paths[r][c - 1] : 0);   // @fill
  }
return paths[R - 1][C - 1];                       // @done`,
    c: `
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {
        if (grid[r][c] == '#') paths[r][c] = 0;                        // @wall
        else if (r == 0 && c == 0) paths[r][c] = 1;                    // @start
        else paths[r][c] = (r ? paths[r - 1][c] : 0) + (c ? paths[r][c - 1] : 0);   // @fill
    }
return paths[R - 1][C - 1];                       // @done`,
  },
  run: ({ grid }) =>
    trace((t) => {
      const rows = String(grid).trim().split(/\s+/)
      const R = rows.length
      const C = rows[0]?.length ?? 0
      need(R >= 1 && R <= 5 && C >= 1 && C <= 6, 'Give 1 to 5 rows of 1 to 6 cells.')
      need(rows.every((row) => row.length === C && /^[.#]+$/.test(row)), 'Rows must have equal length and use only . and #.')
      const p: number[][] = Array.from({ length: R }, () => Array(C).fill(0))
      const G = t.grid('paths', rows.map((row) => row.split('').map((ch) => (ch === '#' ? '#' : DOT))), { label: 'paths[r][c] (# = blocked)' })
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (rows[r][c] === '#') G.role(r, c, 'dim')
      const paint = (r: number, c: number) => {
        G.clear()
        for (let rr = 0; rr < R; rr++)
          for (let cc = 0; cc < C; cc++) {
            if (rows[rr][cc] === '#') G.role(rr, cc, 'dim')
            else if (rr < r || (rr === r && cc < c)) G.role(rr, cc, 'done')
          }
      }
      for (let r = 0; r < R; r++)
        for (let c = 0; c < C; c++) {
          paint(r, c)
          if (rows[r][c] === '#') {
            p[r][c] = 0
            G.set(r, c, '#')
            G.role(r, c, 'active')
            t.step('wall', `(${r}, ${c}) is blocked: 0 paths end here, so it adds 0 to its neighbours.`, { r, c, paths: 0 })
            continue
          }
          if (r === 0 && c === 0) {
            p[0][0] = 1
            G.set(0, 0, 1)
            G.role(0, 0, 'active')
            t.step('start', 'The start cell: 1 way (stand still).', { r, c, paths: 1 })
            continue
          }
          const up = r > 0 ? p[r - 1][c] : 0
          const left = c > 0 ? p[r][c - 1] : 0
          p[r][c] = up + left
          G.set(r, c, p[r][c])
          if (r > 0 && rows[r - 1][c] !== '#') G.role(r - 1, c, 'compare').arrow([r - 1, c], [r, c])
          if (c > 0 && rows[r][c - 1] !== '#') G.role(r, c - 1, 'compare').arrow([r, c - 1], [r, c])
          G.role(r, c, 'active')
          t.step('fill', `(${r}, ${c}) = from above ${up} + from the left ${left} = ${p[r][c]}.`, { r, c, paths: p[r][c] })
        }
      paint(R, 0)
      t.step('done', `${p[R - 1][C - 1]} paths avoid every wall. A wall is just a cell whose count is forced to 0.`, { r: R - 1, c: C - 1, paths: p[R - 1][C - 1] })
    }),
}

/* ───────────────────────── 6. Cheapest path in a grid ───────────────────────── */

export const dp1MinPath: Algorithm = {
  id: 'dp1-min-path',
  title: 'Cheapest path: the smaller of two ways in',
  blurb: 'Each cell has a cost. Walk right or down from the top-left to the bottom-right paying every cell on the way. best[r][c] = cost[r][c] + min(above, left).',
  legend: { active: 'the cell being worked out', compare: 'the ways in', done: 'finished; at the end, on the cheapest path', dim: 'not on the cheapest path' },
  inputs: [{ name: 'grid', label: 'Rows of costs (rows split by commas)', type: 'string', default: '1 3 1, 1 5 1, 4 2 1' }],
  random: () => ({ grid: Array.from({ length: rint(2, 4) }, () => Array.from({ length: 4 }, () => rint(1, 9)).join(' ')).join(', ') }),
  code: {
    pseudo: `
best[0][0] ← cost[0][0]                   // @start
for each cell (r, c) in reading order, except (0, 0)
  fromUp ← r > 0 ? best[r − 1][c] : ∞
  fromLeft ← c > 0 ? best[r][c − 1] : ∞
  best[r][c] ← cost[r][c] + min(fromUp, fromLeft)    // @fill
return best[R − 1][C − 1]                 // @done`,
    cpp: `
best[0][0] = cost[0][0];                          // @start
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {
        if (r == 0 && c == 0) continue;
        int up = r ? best[r - 1][c] : INT_MAX, left = c ? best[r][c - 1] : INT_MAX;
        best[r][c] = cost[r][c] + min(up, left);  // @fill
    }
return best[R - 1][C - 1];                        // @done`,
    java: `
best[0][0] = cost[0][0];                          // @start
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {
        if (r == 0 && c == 0) continue;
        int up = r > 0 ? best[r - 1][c] : Integer.MAX_VALUE;
        int left = c > 0 ? best[r][c - 1] : Integer.MAX_VALUE;
        best[r][c] = cost[r][c] + Math.min(up, left);   // @fill
    }
return best[R - 1][C - 1];                        // @done`,
    python: `
best[0][0] = cost[0][0]                 # @start
for r in range(R):
    for c in range(C):
        if r == 0 and c == 0: continue
        up = best[r - 1][c] if r else float('inf')
        left = best[r][c - 1] if c else float('inf')
        best[r][c] = cost[r][c] + min(up, left)     # @fill
return best[R - 1][C - 1]               # @done`,
    js: `
best[0][0] = cost[0][0];                          // @start
for (let r = 0; r < R; r++)
  for (let c = 0; c < C; c++) {
    if (r === 0 && c === 0) continue;
    const up = r ? best[r - 1][c] : Infinity, left = c ? best[r][c - 1] : Infinity;
    best[r][c] = cost[r][c] + Math.min(up, left); // @fill
  }
return best[R - 1][C - 1];                        // @done`,
    c: `
best[0][0] = cost[0][0];                          // @start
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++) {
        if (r == 0 && c == 0) continue;
        int up = r ? best[r - 1][c] : INT_MAX, left = c ? best[r][c - 1] : INT_MAX;
        best[r][c] = cost[r][c] + (up < left ? up : left);   // @fill
    }
return best[R - 1][C - 1];                        // @done`,
  },
  run: ({ grid }) =>
    trace((t) => {
      const rows = String(grid)
        .split(',')
        .map((row) => row.trim().split(/\s+/).filter(Boolean).map(Number))
      const R = rows.length
      const C = rows[0]?.length ?? 0
      need(R >= 1 && R <= 4 && C >= 1 && C <= 5, 'Give 1 to 4 rows of 1 to 5 costs.')
      need(rows.every((row) => row.length === C && row.every((x) => Number.isInteger(x) && x >= 0 && x <= 99)), 'Every row needs the same number of costs, each 0 to 99.')
      const best: number[][] = Array.from({ length: R }, () => Array(C).fill(0))
      t.grid('cost', rows.map((row) => [...row]), { label: 'cost[r][c]' })
      const G = t.grid('best', Array.from({ length: R }, () => Array(C).fill(DOT)), { label: 'best[r][c] = cheapest walk from the top-left to (r, c)' })
      const paint = (r: number, c: number) => {
        G.clear()
        for (let rr = 0; rr < R; rr++) for (let cc = 0; cc < C; cc++) if (rr < r || (rr === r && cc < c)) G.role(rr, cc, 'done')
      }
      best[0][0] = rows[0][0]
      G.set(0, 0, best[0][0])
      G.role(0, 0, 'active')
      t.step('start', `The walk starts on (0, 0) and pays its cost: best[0][0] = ${rows[0][0]}.`, { r: 0, c: 0, up: '-', left: '-', best: best[0][0] })
      for (let r = 0; r < R; r++)
        for (let c = 0; c < C; c++) {
          if (r === 0 && c === 0) continue
          const up = r > 0 ? best[r - 1][c] : Infinity
          const left = c > 0 ? best[r][c - 1] : Infinity
          best[r][c] = rows[r][c] + Math.min(up, left)
          paint(r, c)
          G.set(r, c, best[r][c])
          if (r > 0) G.role(r - 1, c, 'compare').arrow([r - 1, c], [r, c])
          if (c > 0) G.role(r, c - 1, 'compare').arrow([r, c - 1], [r, c])
          G.role(r, c, 'active')
          const u = Number.isFinite(up) ? String(up) : '∞'
          const l = Number.isFinite(left) ? String(left) : '∞'
          t.step('fill', `best[${r}][${c}] = ${rows[r][c]} + min(above ${u}, left ${l}) = ${best[r][c]}.`, { r, c, up: u, left: l, best: best[r][c] })
        }
      G.clear()
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) G.role(r, c, 'dim')
      let r = R - 1
      let c = C - 1
      G.role(r, c, 'done')
      while (r > 0 || c > 0) {
        if (c === 0 || (r > 0 && best[r - 1][c] <= best[r][c - 1])) r--
        else c--
        G.role(r, c, 'done')
      }
      t.step('done', `The cheapest walk costs ${best[R - 1][C - 1]}. To find it, start at the corner and keep stepping to the cheaper neighbour, above or left.`, { r: R - 1, c: C - 1, up: '-', left: '-', best: best[R - 1][C - 1] })
    }),
}

export const algorithms2: Algorithm[] = [dp1Robber, dp1Decode, dp1Frog, dp1GridPaths, dp1GridObstacles, dp1MinPath]
