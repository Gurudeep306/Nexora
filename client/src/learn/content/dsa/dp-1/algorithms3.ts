import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { DOT, need, nums } from './algorithms1'

/*
 * Dynamic programming I, part 3: 0/1 knapsack (table, one row, subset sum),
 * unbounded knapsack and coins (fewest coins, combinations, orders), and the
 * longest increasing subsequence (O(n²), tails with binary search, the path).
 */

const itemsIn = [
  { name: 'w', label: 'Weights', type: 'array' as const, default: '1 3 4 5', maxLen: 5, min: 1, max: 9 },
  { name: 'v', label: 'Values', type: 'array' as const, default: '1 4 5 7', maxLen: 5, min: 0, max: 99 },
  { name: 'cap', label: 'Capacity', type: 'number' as const, default: '7', min: 1, max: 9 },
]

const readItems = (w: unknown, v: unknown, cap: unknown) => {
  const W = nums(w)
  const V = nums(v)
  const C = Math.trunc(Number(cap))
  need(W.length >= 1 && W.length <= 5, 'Give 1 to 5 items.')
  need(V.length === W.length, 'Give one value per weight.')
  need(W.every((x) => x >= 1 && x <= 9), 'Weights go from 1 to 9.')
  need(V.every((x) => x >= 0 && x <= 99), 'Values go from 0 to 99.')
  need(C >= 1 && C <= 9, 'Pick a capacity from 1 to 9.')
  return { W, V, C, n: W.length }
}

const randItems = () => {
  const n = rint(3, 5)
  return {
    w: Array.from({ length: n }, () => rint(1, 6)).join(' '),
    v: Array.from({ length: n }, () => rint(1, 20)).join(' '),
    cap: String(rint(5, 9)),
  }
}

/* ───────────────────────── 1. 0/1 knapsack: the full table ───────────────────────── */

export const dp1KnapTable: Algorithm = {
  id: 'dp1-knap-table',
  title: '0/1 knapsack: skip the item or take it',
  blurb: 'best[i][c] = most value using the first i items with capacity c. Item i is either left out (the cell above) or put in (the cell above, w columns to the left, plus its value).',
  legend: { active: 'the cell being worked out', compare: 'skip it (above) and take it (above, w to the left)', done: 'finished; at the end, the cells the answer came through', dim: 'not on the way back' },
  inputs: itemsIn,
  random: randItems,
  code: {
    pseudo: `
best[0][c] ← 0 for every c                // @base
for i from 1 to n
  for c from 0 to C
    best[i][c] ← best[i − 1][c]                         // skip item i
    if w[i] ≤ c
      best[i][c] ← max(best[i][c], best[i − 1][c − w[i]] + v[i])   // @fill
return best[n][C]                         // @done`,
    cpp: `
vector<vector<int>> best(n + 1, vector<int>(C + 1, 0));   // @base
for (int i = 1; i <= n; i++)
    for (int c = 0; c <= C; c++) {
        best[i][c] = best[i - 1][c];                       // skip item i
        if (w[i - 1] <= c)
            best[i][c] = max(best[i][c], best[i - 1][c - w[i - 1]] + v[i - 1]);   // @fill
    }
return best[n][C];                                // @done`,
    java: `
int[][] best = new int[n + 1][C + 1];             // @base
for (int i = 1; i <= n; i++)
    for (int c = 0; c <= C; c++) {
        best[i][c] = best[i - 1][c];                       // skip item i
        if (w[i - 1] <= c)
            best[i][c] = Math.max(best[i][c], best[i - 1][c - w[i - 1]] + v[i - 1]);   // @fill
    }
return best[n][C];                                // @done`,
    python: `
best = [[0] * (C + 1) for _ in range(n + 1)]   # @base
for i in range(1, n + 1):
    for c in range(C + 1):
        best[i][c] = best[i - 1][c]             # skip item i
        if w[i - 1] <= c:
            best[i][c] = max(best[i][c], best[i - 1][c - w[i - 1]] + v[i - 1])   # @fill
return best[n][C]                       # @done`,
    js: `
const best = Array.from({ length: n + 1 }, () => new Array(C + 1).fill(0));   // @base
for (let i = 1; i <= n; i++)
  for (let c = 0; c <= C; c++) {
    best[i][c] = best[i - 1][c];                           // skip item i
    if (w[i - 1] <= c)
      best[i][c] = Math.max(best[i][c], best[i - 1][c - w[i - 1]] + v[i - 1]);   // @fill
  }
return best[n][C];                                // @done`,
    c: `
int best[8][16] = {{0}};                          // @base
for (int i = 1; i <= n; i++)
    for (int c = 0; c <= C; c++) {
        best[i][c] = best[i - 1][c];                       /* skip item i */
        if (w[i - 1] <= c && best[i - 1][c - w[i - 1]] + v[i - 1] > best[i][c])
            best[i][c] = best[i - 1][c - w[i - 1]] + v[i - 1];   // @fill
    }
return best[n][C];                                // @done`,
  },
  run: ({ w, v, cap }) =>
    trace((t) => {
      const { W, V, C, n } = readItems(w, v, cap)
      const b: number[][] = Array.from({ length: n + 1 }, () => Array(C + 1).fill(0))
      const G = t.grid(
        'best',
        Array.from({ length: n + 1 }, (_, i) => Array.from({ length: C + 1 }, () => (i === 0 ? 0 : DOT))),
        {
          label: 'best[i][c] (rows: items used so far; columns: capacity)',
          rowLabels: ['none', ...W.map((x, i) => `+${i + 1} (w${x}, v${V[i]})`)],
          colLabels: Array.from({ length: C + 1 }, (_, c) => String(c)),
        },
      )
      for (let c = 0; c <= C; c++) G.role(0, c, 'done')
      t.step('base', 'Row "none": with no items the value is 0 for every capacity.', { i: 0, c: '-', skip: '-', take: '-' })
      for (let i = 1; i <= n; i++)
        for (let c = 0; c <= C; c++) {
          const skip = b[i - 1][c]
          const take = W[i - 1] <= c ? b[i - 1][c - W[i - 1]] + V[i - 1] : -1
          b[i][c] = Math.max(skip, take)
          G.set(i, c, b[i][c])
          G.clear()
          for (let r = 0; r <= n; r++) for (let cc = 0; cc <= C; cc++) if (r < i || (r === i && cc < c)) G.role(r, cc, 'done')
          G.role(i - 1, c, 'compare').arrow([i - 1, c], [i, c])
          if (take >= 0) G.role(i - 1, c - W[i - 1], 'compare').arrow([i - 1, c - W[i - 1]], [i, c])
          G.role(i, c, 'active')
          t.step(
            'fill',
            take < 0
              ? `Item ${i} weighs ${W[i - 1]} > ${c}: it cannot fit, so copy the cell above: ${skip}.`
              : `Capacity ${c}: skip item ${i} → ${skip}; take it → best[${i - 1}][${c - W[i - 1]}] + ${V[i - 1]} = ${take}. Keep ${b[i][c]}.`,
            { i, c, skip, take: take < 0 ? 'no fit' : take },
          )
        }
      G.clear()
      for (let r = 0; r <= n; r++) for (let cc = 0; cc <= C; cc++) G.role(r, cc, 'dim')
      const taken: number[] = []
      let c = C
      for (let i = n; i >= 1; i--) {
        G.role(i, c, 'done')
        if (b[i][c] !== b[i - 1][c]) {
          taken.push(i)
          c -= W[i - 1]
        }
      }
      G.role(0, c, 'done')
      t.step('done', `Best value ${b[n][C]}${taken.length ? `, taking item${taken.length > 1 ? 's' : ''} ${taken.reverse().join(', ')}` : ''}. Walk back from the corner: if a cell differs from the one above, its item was taken.`, { i: n, c: C, skip: '-', take: '-' })
    }),
}

/* ───────────────────────── 2. 0/1 knapsack in one row ───────────────────────── */

export const dp1Knap1D: Algorithm = {
  id: 'dp1-knap-1d',
  title: 'One row, filled right to left',
  blurb: 'Each row only reads the row above, so one array is enough, if capacities go from high to low. Then best[c − w] still holds the old row when it is read.',
  legend: { active: 'the capacity being updated', compare: 'the old value and the value it is compared with', done: 'updated for this item' },
  inputs: itemsIn,
  random: randItems,
  code: {
    pseudo: `
best ← array of C + 1 zeros               // @base
for each item (w, v)                      // @item
  for c from C down to w
    best[c] ← max(best[c], best[c − w] + v)   // @update
return best[C]                            // @done`,
    cpp: `
vector<int> best(C + 1, 0);                       // @base
for (int i = 0; i < n; i++)                       // @item
    for (int c = C; c >= w[i]; c--)
        best[c] = max(best[c], best[c - w[i]] + v[i]);   // @update
return best[C];                                   // @done`,
    java: `
int[] best = new int[C + 1];                      // @base
for (int i = 0; i < n; i++)                       // @item
    for (int c = C; c >= w[i]; c--)
        best[c] = Math.max(best[c], best[c - w[i]] + v[i]);   // @update
return best[C];                                   // @done`,
    python: `
best = [0] * (C + 1)                    # @base
for wi, vi in zip(w, v):                # @item
    for c in range(C, wi - 1, -1):
        best[c] = max(best[c], best[c - wi] + vi)   # @update
return best[C]                          # @done`,
    js: `
const best = new Array(C + 1).fill(0);            // @base
for (let i = 0; i < n; i++)                       // @item
  for (let c = C; c >= w[i]; c--)
    best[c] = Math.max(best[c], best[c - w[i]] + v[i]);   // @update
return best[C];                                   // @done`,
    c: `
int best[16] = {0};                               // @base
for (int i = 0; i < n; i++)                       // @item
    for (int c = C; c >= w[i]; c--)
        if (best[c - w[i]] + v[i] > best[c]) best[c] = best[c - w[i]] + v[i];   // @update
return best[C];                                   // @done`,
  },
  run: ({ w, v, cap }) =>
    trace((t) => {
      const { W, V, C, n } = readItems(w, v, cap)
      const It = t.array('items', W.map((x, i) => `${x}:${V[i]}`), { label: 'items (weight:value)' })
      const B = t.array('best', Array(C + 1).fill(0), { label: 'best[c] = most value with capacity c, using the items so far' })
      const b: number[] = Array(C + 1).fill(0)
      t.step('base', 'Before any item, every capacity holds value 0.', { item: '-', c: '-', old: '-', take: '-' })
      for (let i = 0; i < n; i++) {
        It.clear().ptr('item', i)
        for (let j = 0; j < i; j++) It.role(j, 'done')
        B.clear()
        t.step('item', `Item ${i + 1}: weight ${W[i]}, value ${V[i]}. Go through capacities from ${C} down to ${W[i]}.`, { item: i + 1, c: '-', old: '-', take: '-' })
        for (let c = C; c >= W[i]; c--) {
          const old = b[c]
          const take = b[c - W[i]] + V[i]
          b[c] = Math.max(old, take)
          B.set(c, b[c])
          B.clear()
          for (let cc = c + 1; cc <= C; cc++) B.role(cc, 'done')
          B.role(c, 'active').role(c - W[i], 'compare').arrow(c - W[i], c)
          t.step('update', `best[${c}] = max(${old}, best[${c - W[i]}] + ${V[i]} = ${take}) = ${b[c]}. best[${c - W[i]}] is still the old value, so item ${i + 1} is used at most once.`, { item: i + 1, c, old, take })
        }
      }
      It.clear().ptr('item', null)
      for (let j = 0; j < n; j++) It.role(j, 'done')
      B.clear()
      for (let c = 0; c <= C; c++) B.role(c, 'done')
      t.step('done', `best[${C}] = ${b[C]}, the same answer as the full table, with O(C) memory instead of O(n · C).`, { item: '-', c: C, old: '-', take: '-' })
    }),
}

/* ───────────────────────── 3. Subset sum ───────────────────────── */

export const dp1SubsetSum: Algorithm = {
  id: 'dp1-subset-sum',
  title: 'Subset sum: which totals can be made?',
  blurb: 'can[s] is true when some of the numbers seen so far add up to s. A new number x turns on s whenever s − x was already on.',
  legend: { active: 'the total being updated', compare: 'the total it comes from', done: 'reachable' },
  inputs: [
    { name: 'a', label: 'Numbers', type: 'array', default: '3 5 2', maxLen: 5, min: 1, max: 9 },
    { name: 'target', label: 'Target', type: 'number', default: '10', min: 1, max: 12 },
  ],
  random: () => ({ a: Array.from({ length: rint(3, 4) }, () => rint(1, 6)).join(' '), target: String(rint(6, 12)) }),
  code: {
    pseudo: `
can ← array of T + 1 falses
can[0] ← true                             // @base
for each x in a                           // @item
  for s from T down to x
    if can[s − x]
      can[s] ← true                       // @set
return can[T]                             // @done`,
    cpp: `
vector<bool> can(T + 1, false);
can[0] = true;                                    // @base
for (int x : a)                                   // @item
    for (int s = T; s >= x; s--)
        if (can[s - x])
            can[s] = true;                        // @set
return can[T];                                    // @done`,
    java: `
boolean[] can = new boolean[T + 1];
can[0] = true;                                    // @base
for (int x : a)                                   // @item
    for (int s = T; s >= x; s--)
        if (can[s - x])
            can[s] = true;                        // @set
return can[T];                                    // @done`,
    python: `
can = [False] * (T + 1)
can[0] = True                           # @base
for x in a:                             # @item
    for s in range(T, x - 1, -1):
        if can[s - x]:
            can[s] = True               # @set
return can[T]                           # @done`,
    js: `
const can = new Array(T + 1).fill(false);
can[0] = true;                                    // @base
for (const x of a)                                // @item
  for (let s = T; s >= x; s--)
    if (can[s - x])
      can[s] = true;                              // @set
return can[T];                                    // @done`,
    c: `
bool can[64] = {false};
can[0] = true;                                    // @base
for (int i = 0; i < n; i++)                       // @item
    for (int s = T; s >= a[i]; s--)
        if (can[s - a[i]])
            can[s] = true;                        // @set
return can[T];                                    // @done`,
  },
  run: ({ a, target }) =>
    trace((t) => {
      const xs = nums(a)
      const T = Math.trunc(Number(target))
      need(xs.length >= 1 && xs.length <= 5, 'Give 1 to 5 numbers.')
      need(xs.every((x) => x >= 1 && x <= 9), 'Numbers go from 1 to 9.')
      need(T >= 1 && T <= 12, 'Pick a target from 1 to 12.')
      const A = t.array('a', [...xs], { label: 'numbers' })
      const can: boolean[] = Array(T + 1).fill(false)
      can[0] = true
      const Cn = t.array('can', can.map((x) => x), { label: 'can[s]: can some numbers add up to s?' })
      const paint = () => {
        Cn.clear()
        for (let s = 0; s <= T; s++) if (can[s]) Cn.role(s, 'done')
      }
      paint()
      t.step('base', 'can[0] = T: take nothing.', { x: '-', s: '-', reachable: 1 })
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i]
        A.clear().ptr('x', i)
        for (let j = 0; j < i; j++) A.role(j, 'done')
        paint()
        t.step('item', `Number ${x}. Go from s = ${T} down to ${x}, so each number is used at most once.`, { x, s: '-', reachable: can.filter(Boolean).length })
        for (let s = T; s >= x; s--) {
          if (!can[s - x] || can[s]) continue
          can[s] = true
          Cn.set(s, true)
          paint()
          Cn.role(s, 'active').role(s - x, 'compare')
          t.step('set', `can[${s - x}] is true, so adding ${x} reaches ${s}: can[${s}] = T.`, { x, s, reachable: can.filter(Boolean).length })
        }
      }
      A.clear().ptr('x', null)
      paint()
      t.step('done', can[T] ? `can[${T}] = T: some of the numbers add up to ${T}.` : `can[${T}] = F: no subset adds up to ${T}.`, { x: '-', s: T, reachable: can.filter(Boolean).length })
    }),
}

/* ───────────────────────── 4. Fewest coins ───────────────────────── */

const coinsIn = (def: string, amt: string) => [
  { name: 'coins', label: 'Coins', type: 'array' as const, default: def, maxLen: 4, min: 1, max: 9 },
  { name: 'amount', label: 'Amount', type: 'number' as const, default: amt, min: 1, max: 12 },
]
const readCoins = (coins: unknown, amount: unknown) => {
  const cs = nums(coins)
  const A = Math.trunc(Number(amount))
  need(cs.length >= 1 && cs.length <= 4, 'Give 1 to 4 coin values.')
  need(cs.every((x) => x >= 1 && x <= 9), 'Coins go from 1 to 9.')
  need(new Set(cs).size === cs.length, 'Coin values must be different.')
  need(A >= 1 && A <= 12, 'Pick an amount from 1 to 12.')
  return { cs, A }
}

export const dp1CoinMin: Algorithm = {
  id: 'dp1-coin-min',
  title: 'Fewest coins: the last coin decides',
  blurb: 'fewest[a] = 1 + the smallest fewest[a − coin] over every coin. Unlimited coins of each kind.',
  legend: { active: 'the amount being worked out', compare: 'the amount left after the last coin', done: 'finished' },
  inputs: coinsIn('1 3 4', '6'),
  random: () => ({ coins: ['1 3 4', '1 5 6', '2 5', '1 4 5', '3 7'][rint(0, 4)], amount: String(rint(6, 12)) }),
  code: {
    pseudo: `
fewest[0] ← 0; fewest[1 … A] ← ∞         // @base
for a from 1 to A
  for each coin
    if coin ≤ a
      fewest[a] ← min(fewest[a], fewest[a − coin] + 1)   // @try
return fewest[A] (∞ means impossible)     // @done`,
    cpp: `
vector<int> fewest(A + 1, INT_MAX);
fewest[0] = 0;                                    // @base
for (int a = 1; a <= A; a++)
    for (int coin : coins)
        if (coin <= a && fewest[a - coin] != INT_MAX)
            fewest[a] = min(fewest[a], fewest[a - coin] + 1);   // @try
return fewest[A] == INT_MAX ? -1 : fewest[A];     // @done`,
    java: `
int[] fewest = new int[A + 1];
Arrays.fill(fewest, Integer.MAX_VALUE);
fewest[0] = 0;                                    // @base
for (int a = 1; a <= A; a++)
    for (int coin : coins)
        if (coin <= a && fewest[a - coin] != Integer.MAX_VALUE)
            fewest[a] = Math.min(fewest[a], fewest[a - coin] + 1);   // @try
return fewest[A] == Integer.MAX_VALUE ? -1 : fewest[A];   // @done`,
    python: `
fewest = [0] + [float('inf')] * A       # @base
for a in range(1, A + 1):
    for coin in coins:
        if coin <= a:
            fewest[a] = min(fewest[a], fewest[a - coin] + 1)   # @try
return fewest[A] if fewest[A] != float('inf') else -1   # @done`,
    js: `
const fewest = [0, ...new Array(A).fill(Infinity)];   // @base
for (let a = 1; a <= A; a++)
  for (const coin of coins)
    if (coin <= a)
      fewest[a] = Math.min(fewest[a], fewest[a - coin] + 1);   // @try
return fewest[A] === Infinity ? -1 : fewest[A];   // @done`,
    c: `
int fewest[64];
fewest[0] = 0; for (int a = 1; a <= A; a++) fewest[a] = INT_MAX;   // @base
for (int a = 1; a <= A; a++)
    for (int k = 0; k < m; k++)
        if (coins[k] <= a && fewest[a - coins[k]] != INT_MAX && fewest[a - coins[k]] + 1 < fewest[a])
            fewest[a] = fewest[a - coins[k]] + 1;   // @try
return fewest[A] == INT_MAX ? -1 : fewest[A];     // @done`,
  },
  run: ({ coins, amount }) =>
    trace((t) => {
      const { cs, A } = readCoins(coins, amount)
      const Co = t.array('coins', [...cs], { label: 'coins' })
      const F = t.array('fewest', [0, ...Array(A).fill('∞')], { label: 'fewest[a] = fewest coins that make a' })
      const f: number[] = [0, ...Array(A).fill(Infinity)]
      const last: number[] = Array(A + 1).fill(0)
      F.role(0, 'done')
      t.step('base', 'fewest[0] = 0. Every other amount starts at ∞ (not made yet).', { a: 0, coin: '-', 'fewest[a]': 0 })
      for (let a = 1; a <= A; a++) {
        for (let k = 0; k < cs.length; k++) {
          const c = cs[k]
          if (c > a) continue
          const tr = f[a - c] + 1
          const better = tr < f[a]
          if (better) {
            f[a] = tr
            last[a] = c
            F.set(a, tr)
          }
          F.clear()
          for (let j = 0; j < a; j++) F.role(j, 'done')
          F.role(a, 'active').role(a - c, 'compare')
          Co.clear().ptr('coin', k)
          const was = Number.isFinite(tr) ? String(tr) : '∞'
          t.step('try', `Last coin ${c}: fewest[${a - c}] + 1 = ${was}${better ? `. New best for ${a}.` : `, no better than ${Number.isFinite(f[a]) ? f[a] : '∞'}.`}`, { a, coin: c, 'fewest[a]': Number.isFinite(f[a]) ? f[a] : '∞' })
        }
      }
      Co.ptr('coin', null)
      F.clear()
      for (let j = 0; j <= A; j++) F.role(j, 'done')
      if (!Number.isFinite(f[A])) {
        t.step('done', `fewest[${A}] = ∞: ${A} cannot be made from these coins.`, { a: A, coin: '-', 'fewest[a]': '∞' })
        return
      }
      const used: number[] = []
      for (let a = A; a > 0; a -= last[a]) used.push(last[a])
      t.step('done', `${A} needs ${f[A]} coin${f[A] === 1 ? '' : 's'}: ${used.join(' + ')}. Taking the biggest coin first would not always find this.`, { a: A, coin: '-', 'fewest[a]': f[A] })
    }),
}

/* ───────────────────────── 5. Count combinations of coins ───────────────────────── */

export const dp1CoinWays: Algorithm = {
  id: 'dp1-coin-ways',
  title: 'Count coin combinations: coins in the outer loop',
  blurb: 'ways[a] counts the multisets of coins that make a. Taking the coins one kind at a time means 1+2 and 2+1 are the same combination, counted once.',
  legend: { active: 'the amount being updated', compare: 'the amount it adds', done: 'up to date for this coin' },
  inputs: coinsIn('1 2 5', '5'),
  random: () => ({ coins: ['1 2 5', '2 3', '1 3 4', '2 5 3'][rint(0, 3)], amount: String(rint(5, 10)) }),
  code: {
    pseudo: `
ways[0] ← 1                               // @base
for each coin                             // @coin
  for a from coin to A
    ways[a] ← ways[a] + ways[a − coin]    // @add
return ways[A]                            // @done`,
    cpp: `
vector<long long> ways(A + 1, 0);
ways[0] = 1;                                      // @base
for (int coin : coins)                            // @coin
    for (int a = coin; a <= A; a++)
        ways[a] += ways[a - coin];                // @add
return ways[A];                                   // @done`,
    java: `
long[] ways = new long[A + 1];
ways[0] = 1;                                      // @base
for (int coin : coins)                            // @coin
    for (int a = coin; a <= A; a++)
        ways[a] += ways[a - coin];                // @add
return ways[A];                                   // @done`,
    python: `
ways = [1] + [0] * A                    # @base
for coin in coins:                      # @coin
    for a in range(coin, A + 1):
        ways[a] += ways[a - coin]       # @add
return ways[A]                          # @done`,
    js: `
const ways = [1, ...new Array(A).fill(0)];        // @base
for (const coin of coins)                         // @coin
  for (let a = coin; a <= A; a++)
    ways[a] += ways[a - coin];                    // @add
return ways[A];                                   // @done`,
    c: `
long long ways[64] = {1};                         // @base
for (int k = 0; k < m; k++)                       // @coin
    for (int a = coins[k]; a <= A; a++)
        ways[a] += ways[a - coins[k]];            // @add
return ways[A];                                   // @done`,
  },
  run: ({ coins, amount }) =>
    trace((t) => {
      const { cs, A } = readCoins(coins, amount)
      const Co = t.array('coins', [...cs], { label: 'coins' })
      const W = t.array('ways', [1, ...Array(A).fill(0)], { label: 'ways[a] = combinations that make a (coins so far)' })
      const w: number[] = [1, ...Array(A).fill(0)]
      t.step('base', 'ways[0] = 1: the empty combination. Nothing else can be made yet.', { coin: '-', a: '-', 'ways[a]': '-' })
      for (let k = 0; k < cs.length; k++) {
        const c = cs[k]
        Co.clear().ptr('coin', k)
        for (let j = 0; j < k; j++) Co.role(j, 'done')
        W.clear()
        t.step('coin', `Allow coin ${c} from now on. Every combination counted below uses only the coins up to this one.`, { coin: c, a: '-', 'ways[a]': '-' })
        for (let a = c; a <= A; a++) {
          w[a] += w[a - c]
          W.set(a, w[a])
          W.clear()
          for (let j = 0; j < a; j++) if (j >= c) W.role(j, 'done')
          W.role(a, 'active').role(a - c, 'compare')
          t.step('add', `ways[${a}] += ways[${a - c}] (end with a ${c}): now ${w[a]}.`, { coin: c, a, 'ways[a]': w[a] })
        }
      }
      Co.clear().ptr('coin', null)
      for (let j = 0; j < cs.length; j++) Co.role(j, 'done')
      W.clear()
      for (let j = 0; j <= A; j++) W.role(j, 'done')
      t.step('done', `${w[A]} combination${w[A] === 1 ? '' : 's'} make ${A}. Swap the two loops and you count orders instead (1+2 and 2+1 apart).`, { coin: '-', a: A, 'ways[a]': w[A] })
    }),
}

/* ───────────────────────── 6. Count orders of coins ───────────────────────── */

export const dp1CoinOrders: Algorithm = {
  id: 'dp1-coin-orders',
  title: 'Count orders: amounts in the outer loop',
  blurb: 'orders[a] counts sequences of coins that add up to a, so 1+2 and 2+1 are different. For each amount, any coin can be the last one.',
  legend: { active: 'the amount being worked out', compare: 'the amount before the last coin', done: 'finished' },
  inputs: coinsIn('1 2 5', '5'),
  random: () => ({ coins: ['1 2', '1 2 5', '1 3', '2 3'][rint(0, 3)], amount: String(rint(4, 7)) }),
  code: {
    pseudo: `
orders[0] ← 1                             // @base
for a from 1 to A
  for each coin
    if coin ≤ a
      orders[a] ← orders[a] + orders[a − coin]   // @add
return orders[A]                          // @done`,
    cpp: `
vector<long long> orders(A + 1, 0);
orders[0] = 1;                                    // @base
for (int a = 1; a <= A; a++)
    for (int coin : coins)
        if (coin <= a)
            orders[a] += orders[a - coin];        // @add
return orders[A];                                 // @done`,
    java: `
long[] orders = new long[A + 1];
orders[0] = 1;                                    // @base
for (int a = 1; a <= A; a++)
    for (int coin : coins)
        if (coin <= a)
            orders[a] += orders[a - coin];        // @add
return orders[A];                                 // @done`,
    python: `
orders = [1] + [0] * A                  # @base
for a in range(1, A + 1):
    for coin in coins:
        if coin <= a:
            orders[a] += orders[a - coin]   # @add
return orders[A]                        # @done`,
    js: `
const orders = [1, ...new Array(A).fill(0)];      // @base
for (let a = 1; a <= A; a++)
  for (const coin of coins)
    if (coin <= a)
      orders[a] += orders[a - coin];              // @add
return orders[A];                                 // @done`,
    c: `
long long orders[64] = {1};                       // @base
for (int a = 1; a <= A; a++)
    for (int k = 0; k < m; k++)
        if (coins[k] <= a)
            orders[a] += orders[a - coins[k]];    // @add
return orders[A];                                 // @done`,
  },
  run: ({ coins, amount }) =>
    trace((t) => {
      const { cs, A } = readCoins(coins, amount)
      const Co = t.array('coins', [...cs], { label: 'coins' })
      const O = t.array('orders', [1, ...Array(A).fill(0)], { label: 'orders[a] = sequences of coins that make a' })
      const o: number[] = [1, ...Array(A).fill(0)]
      O.role(0, 'done')
      t.step('base', 'orders[0] = 1: the empty sequence.', { a: '-', coin: '-', 'orders[a]': 1 })
      for (let a = 1; a <= A; a++)
        for (let k = 0; k < cs.length; k++) {
          const c = cs[k]
          if (c > a) continue
          o[a] += o[a - c]
          O.set(a, o[a])
          O.clear()
          for (let j = 0; j < a; j++) O.role(j, 'done')
          O.role(a, 'active').role(a - c, 'compare')
          Co.clear().ptr('coin', k)
          t.step('add', `Sequences of ${a} ending with ${c}: orders[${a - c}] = ${o[a - c]} of them. orders[${a}] = ${o[a]}.`, { a, coin: c, 'orders[a]': o[a] })
        }
      Co.ptr('coin', null)
      O.clear()
      for (let j = 0; j <= A; j++) O.role(j, 'done')
      t.step('done', `${o[A]} ordered sequences make ${A}. Same recurrence as combinations, other loop order: the order of the loops decides what is counted.`, { a: A, coin: '-', 'orders[a]': o[A] })
    }),
}

/* ───────────────────────── 7. LIS in O(n²) ───────────────────────── */

const lisIn = [{ name: 'a', label: 'Sequence', type: 'array' as const, default: '10 9 2 5 3 7 101 18', maxLen: 9, min: -99, max: 999 }]
const randLis = () => ({ a: Array.from({ length: rint(6, 9) }, () => rint(1, 30)).join(' ') })

export const dp1LisN2: Algorithm = {
  id: 'dp1-lis-n2',
  title: 'Longest increasing subsequence: end at i',
  blurb: 'len[i] = length of the longest increasing subsequence that ends with a[i]. It extends the best len[j] over earlier j with a[j] < a[i].',
  legend: { active: 'the end being worked out', compare: 'a[j] and a[i] compared', done: 'finished' },
  inputs: lisIn,
  random: randLis,
  code: {
    pseudo: `
for i from 0 to n − 1
  len[i] ← 1                              // @start
  for j from 0 to i − 1
    if a[j] < a[i]
      len[i] ← max(len[i], len[j] + 1)    // @try
return max of len                         // @done`,
    cpp: `
vector<int> len(n, 1);
for (int i = 0; i < n; i++)                       // @start
    for (int j = 0; j < i; j++)
        if (a[j] < a[i])
            len[i] = max(len[i], len[j] + 1);     // @try
return *max_element(len.begin(), len.end());      // @done`,
    java: `
int[] len = new int[n];
for (int i = 0; i < n; i++) {
    len[i] = 1;                                   // @start
    for (int j = 0; j < i; j++)
        if (a[j] < a[i])
            len[i] = Math.max(len[i], len[j] + 1);   // @try
}
return Arrays.stream(len).max().getAsInt();       // @done`,
    python: `
length = [1] * n
for i in range(n):                      # @start
    for j in range(i):
        if a[j] < a[i]:
            length[i] = max(length[i], length[j] + 1)   # @try
return max(length)                      # @done`,
    js: `
const len = new Array(n).fill(1);
for (let i = 0; i < n; i++)                       // @start
  for (let j = 0; j < i; j++)
    if (a[j] < a[i])
      len[i] = Math.max(len[i], len[j] + 1);      // @try
return Math.max(...len);                          // @done`,
    c: `
int len[64], best = 0;
for (int i = 0; i < n; i++) {
    len[i] = 1;                                   // @start
    for (int j = 0; j < i; j++)
        if (a[j] < a[i] && len[j] + 1 > len[i])
            len[i] = len[j] + 1;                  // @try
    if (len[i] > best) best = len[i];
}
return best;                                      // @done`,
  },
  run: ({ a }) =>
    trace((t) => {
      const xs = nums(a)
      const n = xs.length
      need(n >= 1 && n <= 9, 'Give 1 to 9 numbers.')
      const A = t.array('a', [...xs], { label: 'a' })
      const L = t.array('len', Array(n).fill(DOT), { label: 'len[i] = longest increasing run ending at a[i]' })
      const len: number[] = Array(n).fill(1)
      for (let i = 0; i < n; i++) {
        L.set(i, 1)
        L.clear()
        for (let q = 0; q < i; q++) L.role(q, 'done')
        L.role(i, 'active')
        A.clear().ptr('i', i).ptr('j', null)
        t.step('start', `End at a[${i}] = ${xs[i]}. On its own it is a run of length 1.`, { i, j: '-', 'len[i]': 1 })
        for (let j = 0; j < i; j++) {
          const ok = xs[j] < xs[i]
          if (ok && len[j] + 1 > len[i]) {
            len[i] = len[j] + 1
            L.set(i, len[i])
          }
          A.clear().role(j, 'compare').role(i, 'compare').ptr('j', j)
          L.clear()
          for (let q = 0; q < i; q++) L.role(q, 'done')
          L.role(i, 'active')
          if (ok) L
          t.step('try', ok ? `a[${j}] = ${xs[j]} < ${xs[i]}: extend the run ending at ${j} (length ${len[j]}). len[${i}] = ${len[i]}.` : `a[${j}] = ${xs[j]} ≥ ${xs[i]}: ${xs[i]} cannot follow it.`, { i, j, 'len[i]': len[i] })
        }
      }
      A.clear().ptr('i', null).ptr('j', null)
      L.clear()
      for (let q = 0; q < n; q++) L.role(q, 'done')
      t.step('done', `The longest increasing subsequence has length ${Math.max(...len)}, the largest len[i]. Two nested loops: O(n²).`, { i: '-', j: '-', 'len[i]': Math.max(...len) })
    }),
}

/* ───────────────────────── 8. LIS in O(n log n) ───────────────────────── */

export const dp1LisTails: Algorithm = {
  id: 'dp1-lis-tails',
  title: 'LIS in O(n log n): keep the smallest tails',
  blurb: 'tails[k] = the smallest last value of any increasing run of length k + 1. Each new number replaces the first tail that is ≥ it, or extends the list.',
  legend: { active: 'the tail just written', compare: 'the search range ends', done: 'tails' },
  inputs: lisIn,
  random: randLis,
  code: {
    pseudo: `
tails ← empty list
for x in a                                // @read
  k ← first index with tails[k] ≥ x       // @search
  if k = length(tails)
    tails.push(x)                         // @extend
  else
    tails[k] ← x                          // @replace
return length(tails)                      // @done`,
    cpp: `
vector<int> tails;
for (int x : a) {                                 // @read
    auto it = lower_bound(tails.begin(), tails.end(), x);   // @search
    if (it == tails.end())
        tails.push_back(x);                       // @extend
    else
        *it = x;                                  // @replace
}
return tails.size();                              // @done`,
    java: `
int[] tails = new int[n]; int size = 0;
for (int x : a) {                                 // @read
    int lo = 0, hi = size;                        // @search
    while (lo < hi) { int mid = (lo + hi) / 2; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
    if (lo == size)
        tails[size++] = x;                        // @extend
    else
        tails[lo] = x;                            // @replace
}
return size;                                      // @done`,
    python: `
from bisect import bisect_left
tails = []
for x in a:                             # @read
    k = bisect_left(tails, x)           # @search
    if k == len(tails):
        tails.append(x)                 # @extend
    else:
        tails[k] = x                    # @replace
return len(tails)                       # @done`,
    js: `
const tails = [];
for (const x of a) {                              // @read
  let lo = 0, hi = tails.length;                  // @search
  while (lo < hi) { const mid = (lo + hi) >> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
  if (lo === tails.length)
    tails.push(x);                                // @extend
  else
    tails[lo] = x;                                // @replace
}
return tails.length;                              // @done`,
    c: `
int tails[64], size = 0;
for (int i = 0; i < n; i++) {                     // @read
    int x = a[i], lo = 0, hi = size;              // @search
    while (lo < hi) { int mid = (lo + hi) / 2; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
    if (lo == size)
        tails[size++] = x;                        // @extend
    else
        tails[lo] = x;                            // @replace
}
return size;                                      // @done`,
  },
  run: ({ a }) =>
    trace((t) => {
      const xs = nums(a)
      const n = xs.length
      need(n >= 1 && n <= 9, 'Give 1 to 9 numbers.')
      const A = t.array('a', [...xs], { label: 'a' })
      const Tl = t.array('tails', [], { label: 'tails[k] = smallest end of an increasing run of length k + 1' })
      const tails: number[] = []
      const paint = () => {
        Tl.clear()
        for (let k = 0; k < tails.length; k++) Tl.role(k, 'done')
      }
      for (let i = 0; i < n; i++) {
        const x = xs[i]
        A.clear().ptr('x', i)
        for (let q = 0; q < i; q++) A.role(q, 'done')
        paint()
        t.step('read', `Next number: ${x}.`, { x, k: '-', length: tails.length })
        let lo = 0
        let hi = tails.length
        while (lo < hi) {
          const mid = (lo + hi) >> 1
          if (tails[mid] < x) lo = mid + 1
          else hi = mid
        }
        paint()
        if (tails.length) Tl.range([{ from: 0, to: tails.length - 1, role: 'window', label: 'binary search' }])
        t.step('search', lo === tails.length ? `Every tail is smaller than ${x}: it extends the longest run.` : `The first tail ≥ ${x} is tails[${lo}] = ${tails[lo]}.`, { x, k: lo, length: tails.length })
        Tl.range([])
        if (lo === tails.length) {
          tails.push(x)
          Tl.push(x)
          paint()
          Tl.role(lo, 'active')
          t.step('extend', `Append ${x}: there is now an increasing run of length ${tails.length}.`, { x, k: lo, length: tails.length })
        } else {
          const old = tails[lo]
          tails[lo] = x
          Tl.set(lo, x)
          paint()
          Tl.role(lo, 'active')
          t.step('replace', `Replace ${old} with ${x}: a run of length ${lo + 1} can now end lower, which leaves more room to grow.`, { x, k: lo, length: tails.length })
        }
      }
      A.clear().ptr('x', null)
      for (let q = 0; q < n; q++) A.role(q, 'done')
      paint()
      t.step('done', `LIS length = ${tails.length}. tails is always sorted, so each number costs one binary search: O(n log n). (tails itself is not always a real subsequence.)`, { x: '-', k: '-', length: tails.length })
    }),
}

/* ───────────────────────── 9. Rebuild the LIS ───────────────────────── */

export const dp1LisPath: Algorithm = {
  id: 'dp1-lis-path',
  title: 'Rebuild the subsequence with parent links',
  blurb: 'Remember, for each i, which j gave len[i] its value. Then start at the best end and follow the links back.',
  legend: { active: 'the element being visited', done: 'in the subsequence', dim: 'not in it' },
  inputs: lisIn,
  random: randLis,
  code: {
    pseudo: `
for i from 0 to n − 1
  len[i] ← 1; parent[i] ← none
  for j from 0 to i − 1
    if a[j] < a[i] and len[j] + 1 > len[i]
      len[i] ← len[j] + 1; parent[i] ← j  // @fill
i ← index of the largest len
while i ≠ none
  output a[i]; i ← parent[i]              // @back
reverse the output                        // @done`,
    cpp: `
vector<int> len(n, 1), parent(n, -1);
for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++)
        if (a[j] < a[i] && len[j] + 1 > len[i]) {
            len[i] = len[j] + 1; parent[i] = j;   // @fill
        }
int i = max_element(len.begin(), len.end()) - len.begin();
vector<int> seq;
for (; i != -1; i = parent[i]) seq.push_back(a[i]);   // @back
reverse(seq.begin(), seq.end());                  // @done`,
    java: `
int[] len = new int[n], parent = new int[n];
for (int i = 0; i < n; i++) {
    len[i] = 1; parent[i] = -1;
    for (int j = 0; j < i; j++)
        if (a[j] < a[i] && len[j] + 1 > len[i]) {
            len[i] = len[j] + 1; parent[i] = j;   // @fill
        }
}
int i = 0;
for (int k = 1; k < n; k++) if (len[k] > len[i]) i = k;
List<Integer> seq = new ArrayList<>();
for (; i != -1; i = parent[i]) seq.add(a[i]);    // @back
Collections.reverse(seq);                         // @done`,
    python: `
length, parent = [1] * n, [-1] * n
for i in range(n):
    for j in range(i):
        if a[j] < a[i] and length[j] + 1 > length[i]:
            length[i], parent[i] = length[j] + 1, j   # @fill
i = length.index(max(length))
seq = []
while i != -1:
    seq.append(a[i]); i = parent[i]     # @back
seq.reverse()                           # @done`,
    js: `
const len = new Array(n).fill(1), parent = new Array(n).fill(-1);
for (let i = 0; i < n; i++)
  for (let j = 0; j < i; j++)
    if (a[j] < a[i] && len[j] + 1 > len[i]) {
      len[i] = len[j] + 1; parent[i] = j;         // @fill
    }
let i = len.indexOf(Math.max(...len));
const seq = [];
for (; i !== -1; i = parent[i]) seq.push(a[i]);   // @back
seq.reverse();                                    // @done`,
    c: `
int len[64], parent[64], seq[64], m = 0, i = 0;
for (int k = 0; k < n; k++) {
    len[k] = 1; parent[k] = -1;
    for (int j = 0; j < k; j++)
        if (a[j] < a[k] && len[j] + 1 > len[k]) {
            len[k] = len[j] + 1; parent[k] = j;   // @fill
        }
    if (len[k] > len[i]) i = k;
}
for (; i != -1; i = parent[i]) seq[m++] = a[i];   // @back
/* print seq from m - 1 down to 0 */              // @done`,
  },
  run: ({ a }) =>
    trace((t) => {
      const xs = nums(a)
      const n = xs.length
      need(n >= 1 && n <= 9, 'Give 1 to 9 numbers.')
      const A = t.array('a', [...xs], {})
      const L = t.array('len', Array(n).fill(DOT), { label: 'len[i]' })
      const len: number[] = Array(n).fill(1)
      const parent: number[] = Array(n).fill(-1)
      const links = () => {
        A.arrows = []
        for (let q = 0; q < n; q++) if (parent[q] >= 0 && L.get(q) !== DOT) A.arrow(parent[q], q)
      }
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < i; j++)
          if (xs[j] < xs[i] && len[j] + 1 > len[i]) {
            len[i] = len[j] + 1
            parent[i] = j
          }
        L.set(i, len[i])
        L.clear()
        for (let q = 0; q < i; q++) L.role(q, 'done')
        L.role(i, 'active')
        A.clear()
        links()
        t.step('fill', parent[i] < 0 ? `len[${i}] = 1: nothing smaller comes before ${xs[i]}. No parent.` : `len[${i}] = ${len[i]}, best reached from a[${parent[i]}] = ${xs[parent[i]]}: parent[${i}] = ${parent[i]}.`, { i, 'len[i]': len[i], parent: parent[i] < 0 ? 'none' : parent[i] })
      }
      let end = 0
      for (let q = 1; q < n; q++) if (len[q] > len[end]) end = q
      const seq: number[] = []
      const inSeq = new Set<number>()
      L.clear()
      for (let q = 0; q < n; q++) L.role(q, 'done')
      for (let i = end; i !== -1; i = parent[i]) {
        seq.push(xs[i])
        inSeq.add(i)
        A.clear()
        links()
        for (let q = 0; q < n; q++) if (inSeq.has(q) && q !== i) A.role(q, 'done')
        A.role(i, 'active')
        t.step('back', `Visit a[${i}] = ${xs[i]}${parent[i] >= 0 ? `, then follow its parent link to ${parent[i]}` : ': no parent, the run starts here'}.`, { i, 'len[i]': len[i], parent: parent[i] < 0 ? 'none' : parent[i] })
      }
      A.clear()
      for (let q = 0; q < n; q++) A.role(q, inSeq.has(q) ? 'done' : 'dim')
      t.step('done', `Reversed: ${seq.reverse().join(', ')}, an increasing subsequence of length ${seq.length}. Storing one parent per cell is how every DP rebuilds its answer.`, { i: '-', 'len[i]': len[end], parent: '-' })
    }),
}

export const algorithms3: Algorithm[] = [dp1KnapTable, dp1Knap1D, dp1SubsetSum, dp1CoinMin, dp1CoinWays, dp1CoinOrders, dp1LisN2, dp1LisTails, dp1LisPath]
