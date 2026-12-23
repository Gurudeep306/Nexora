import { trace, type TGrid } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { DOT, need } from './algorithms1'

/*
 * Dynamic programming II, part 3: partition DP (word break, splitting an
 * array into k parts), stock problems as state machines, and game DP
 * (winning and losing positions, Grundy numbers, taking from the ends).
 */

const nums = (v: unknown) => (v as number[]).map((x) => Math.trunc(Number(x)))
const NEG = '−∞'

/* ───────────────────────── 1. Word break ───────────────────────── */

export const dp2WordBreak: Algorithm = {
  id: 'dp2-word-break',
  title: 'Word break: does a dictionary word end here?',
  blurb: 'can[i] = the first i letters split into dictionary words. can[i] is true when some word w ends at i and can[i − |w|] was true.',
  legend: { active: 'the prefix being worked out', window: 'the word being tried', compare: 'the prefix before that word', done: 'finished' },
  inputs: [
    { name: 's', label: 'Text', type: 'string', default: 'catsandog' },
    { name: 'words', label: 'Dictionary (spaces between words)', type: 'string', default: 'cat cats and sand dog og' },
  ],
  random: () => ({ s: ['catsanddog', 'penapple', 'pineapple', 'catsandog'][rint(0, 3)], words: ['cat cats and sand dog', 'apple pen', 'pine apple pineapple', 'cat cats and sand dog og'][rint(0, 3)] }),
  code: {
    pseudo: `
can[0] ← true                             // @empty
for i from 1 to n
  for each word w in the dictionary
    if |w| ≤ i and s ends with w at i and can[i − |w|]
      can[i] ← true                       // @try
                                          // @fix
return can[n]                             // @done`,
    cpp: `
vector<char> can(n + 1, 0); can[0] = 1;             // @empty
for (int i = 1; i <= n; i++)
    for (auto& w : dict)
        if ((int)w.size() <= i && can[i - w.size()] && s.compare(i - w.size(), w.size(), w) == 0)
            can[i] = 1;                             // @try
                                                    // @fix
return can[n];                                      // @done`,
    java: `
boolean[] can = new boolean[n + 1]; can[0] = true;  // @empty
for (int i = 1; i <= n; i++)
    for (String w : dict)
        if (w.length() <= i && can[i - w.length()] && s.startsWith(w, i - w.length()))
            can[i] = true;                          // @try
                                                    // @fix
return can[n];                                      // @done`,
    python: `
can = [True] + [False] * n                    # @empty
for i in range(1, n + 1):
    for w in words:
        if len(w) <= i and can[i - len(w)] and s[i - len(w):i] == w:
            can[i] = True                     # @try
                                              # @fix
return can[n]                                 # @done`,
    js: `
const can = new Array(n + 1).fill(false); can[0] = true;   // @empty
for (let i = 1; i <= n; i++)
  for (const w of words)
    if (w.length <= i && can[i - w.length] && s.startsWith(w, i - w.length))
      can[i] = true;                                // @try
                                                    // @fix
return can[n];                                      // @done`,
    c: `
char can[256] = {1};                                // @empty
for (int i = 1; i <= n; i++)
    for (int k = 0; k < nw; k++) {
        int L = strlen(dict[k]);
        if (L <= i && can[i - L] && strncmp(s + i - L, dict[k], L) == 0) can[i] = 1;   // @try
    }                                               // @fix
return can[n];                                      // @done`,
  },
  run: ({ s, words }) =>
    trace((t) => {
      const S = String(s ?? '').trim()
      const W = [...new Set(String(words ?? '').trim().split(/\s+/).filter(Boolean))]
      need(/^[a-z]{1,12}$/.test(S), 'Text: 1 to 12 lowercase letters.')
      need(W.length >= 1 && W.length <= 8 && W.every((w) => /^[a-z]{1,10}$/.test(w)), 'Dictionary: 1 to 8 words of 1 to 10 lowercase letters.')
      const n = S.length
      const can = [true, ...Array(n).fill(false)] as boolean[]
      const Txt = t.array('s', [...S], { label: 'text' })
      const C = t.array('can', ['T', ...Array(n).fill(DOT)], { label: 'can[i]: do the first i letters split into words?' })
      C.role(0, 'done')
      t.step('empty', 'The empty prefix needs no words: can[0] = T.', { i: 0, word: '-' })
      for (let i = 1; i <= n; i++) {
        let tried = 0
        for (const w of W) {
          if (w.length > i || S.slice(i - w.length, i) !== w) continue
          tried++
          Txt.clear()
          Txt.range([{ from: i - w.length, to: i - 1, role: 'window', label: w }])
          C.clear()
          for (let k = 0; k < i; k++) C.role(k, 'done')
          C.role(i - w.length, 'compare')
          C.role(i, 'active')
          const ok = can[i - w.length]
          if (ok) can[i] = true
          C.set(i, can[i] ? 'T' : DOT)
          t.step('try', `"${w}" ends at ${i}. Before it, can[${i - w.length}] = ${ok ? 'T' : 'F'}${ok ? `, so can[${i}] = T.` : ': no help.'}`, { i, word: w })
          if (can[i]) break
        }
        Txt.clear()
        C.clear()
        for (let k = 0; k < i; k++) C.role(k, 'done')
        C.set(i, can[i] ? 'T' : 'F')
        C.role(i, 'active')
        if (!tried || !can[i]) t.step('fix', tried ? `No word ending at ${i} has a good prefix before it: can[${i}] = F.` : `No dictionary word ends at letter ${i}: can[${i}] = F.`, { i, word: '-' })
      }
      C.clear()
      for (let k = 0; k <= n; k++) C.role(k, can[k] ? 'done' : 'dim')
      t.step('done', can[n] ? `can[${n}] = T: "${S}" splits into dictionary words.` : `can[${n}] = F: "${S}" cannot be split. (A greedy longest-word-first split can fail where the table does not.)`, { i: n, word: '-' })
    }),
}

/* ───────────────────────── 2. Split into k parts ───────────────────────── */

export const dp2Painters: Algorithm = {
  id: 'dp2-painters',
  title: 'Split into k parts: make the largest part small',
  blurb: 'best[p][i] = the smallest possible largest sum when the first i boards go to p painters. The last painter takes boards j … i − 1; the others split the first j.',
  legend: { active: 'the state being worked out', compare: 'the state the best last part comes from', done: 'finished', dim: 'impossible (more painters than boards is fine, fewer is not)' },
  inputs: [
    { name: 'boards', label: 'Board lengths', type: 'array', default: '10 20 30 40', maxLen: 6, min: 1, max: 99 },
    { name: 'k', label: 'Painters', type: 'number', default: '2', min: 1, max: 3 },
  ],
  random: () => ({ boards: Array.from({ length: rint(4, 6) }, () => rint(5, 40)).join(' '), k: String(rint(2, 3)) }),
  code: {
    pseudo: `
best[1][i] ← sum of the first i boards    // @one
for p from 2 to k
  for i from 1 to n
    best[p][i] ← min over j < i of
        max(best[p − 1][j], sum(j … i − 1))   // @last
return best[k][n]                         // @done`,
    cpp: `
for (int i = 0; i <= n; i++) best[1][i] = pre[i];   // @one
for (int p = 2; p <= k; p++)
    for (int i = 1; i <= n; i++) {
        best[p][i] = LLONG_MAX;
        for (int j = 0; j < i; j++)
            best[p][i] = min(best[p][i], max(best[p - 1][j], pre[i] - pre[j]));   // @last
    }
return best[k][n];                                  // @done`,
    java: `
for (int i = 0; i <= n; i++) best[1][i] = pre[i];   // @one
for (int p = 2; p <= k; p++)
    for (int i = 1; i <= n; i++) {
        best[p][i] = Long.MAX_VALUE;
        for (int j = 0; j < i; j++)
            best[p][i] = Math.min(best[p][i], Math.max(best[p - 1][j], pre[i] - pre[j]));   // @last
    }
return best[k][n];                                  // @done`,
    python: `
best[1] = pre[:]                              # @one
for p in range(2, k + 1):
    for i in range(1, n + 1):
        best[p][i] = min(max(best[p - 1][j], pre[i] - pre[j]) for j in range(i))   # @last
return best[k][n]                             # @done`,
    js: `
best[1] = pre.slice();                              // @one
for (let p = 2; p <= k; p++)
  for (let i = 1; i <= n; i++) {
    best[p][i] = Infinity;
    for (let j = 0; j < i; j++)
      best[p][i] = Math.min(best[p][i], Math.max(best[p - 1][j], pre[i] - pre[j]));   // @last
  }
return best[k][n];                                  // @done`,
    c: `
for (int i = 0; i <= n; i++) best[1][i] = pre[i];   // @one
for (int p = 2; p <= k; p++)
    for (int i = 1; i <= n; i++) {
        best[p][i] = LLONG_MAX;
        for (int j = 0; j < i; j++) {
            long long part = pre[i] - pre[j], c = best[p - 1][j] > part ? best[p - 1][j] : part;
            if (c < best[p][i]) best[p][i] = c;     // @last
        }
    }
return best[k][n];                                  // @done`,
  },
  run: ({ boards, k }) =>
    trace((t) => {
      const a = nums(boards)
      const K = Math.trunc(Number(k))
      need(a.length >= 1 && a.length <= 6 && a.every((x) => x >= 1), 'Give 1 to 6 boards, each at least 1.')
      need(K >= 1 && K <= 3, 'Use 1 to 3 painters.')
      const n = a.length
      const pre = [0]
      for (const x of a) pre.push(pre[pre.length - 1] + x)
      const best = Array.from({ length: K + 1 }, () => Array(n + 1).fill(0) as number[])
      const G: TGrid = t.grid(
        'best',
        Array.from({ length: K }, (_, r) => Array.from({ length: n + 1 }, (_, i) => (r === 0 ? pre[i] : i === 0 ? 0 : DOT))),
        { label: 'best[p][i] = smallest largest part, first i boards, p painters', rowLabels: Array.from({ length: K }, (_, r) => `${r + 1} painter${r ? 's' : ''}`), colLabels: Array.from({ length: n + 1 }, (_, i) => (i === 0 ? '0' : `${i}:${a[i - 1]}`)) },
      )
      for (let i = 0; i <= n; i++) {
        best[1][i] = pre[i]
        G.role(0, i, 'done')
      }
      for (let r = 1; r < K; r++) G.role(r, 0, 'done')
      t.step('one', `One painter paints everything alone: the prefix sums ${pre.slice(1).join(', ')}.`, { p: 1, i: '-', j: '-', best: '-' })
      for (let p = 2; p <= K; p++)
        for (let i = 1; i <= n; i++) {
          let top = Infinity, bj = 0
          for (let j = 0; j < i; j++) {
            const c = Math.max(best[p - 1][j], pre[i] - pre[j])
            if (c < top) {
              top = c
              bj = j
            }
          }
          best[p][i] = top
          G.clear()
          for (let r = 0; r < K; r++) for (let c = 0; c <= n; c++) if (r < p - 1 || (r === p - 1 && c < i) || c === 0) G.role(r, c, 'done')
          G.set(p - 1, i, top)
          G.role(p - 2, bj, 'compare').arrow([p - 2, bj], [p - 1, i])
          G.role(p - 1, i, 'active')
          t.step('last', `${p} painters, ${i} board${i > 1 ? 's' : ''}: the last painter takes boards ${bj + 1}…${i} (${pre[i] - pre[bj]}); the other ${p - 1} share the first ${bj} (${best[p - 1][bj]}). Largest part ${top}.`, { p, i, j: bj, best: top })
        }
      G.clear()
      for (let r = 0; r < K; r++) for (let c = 0; c <= n; c++) G.role(r, c, 'done')
      t.step('done', `With ${K} painter${K > 1 ? 's' : ''} the largest part can be ${best[K][n]}, and no smaller. (Binary search on the answer also solves this problem; the table shows why the split works.)`, { p: K, i: n, j: '-', best: best[K][n] })
    }),
}

/* ───────────────────────── 3. Stocks: one buy, one sell ───────────────────────── */

export const dp2StockOne: Algorithm = {
  id: 'dp2-stock-one',
  title: 'Best day to buy, best day to sell',
  blurb: 'Walk through the days keeping the cheapest price so far. Selling today earns today − that minimum; keep the best such profit.',
  legend: { active: 'today', compare: 'the cheapest day so far', done: 'seen' },
  inputs: [{ name: 'prices', label: 'Prices by day', type: 'array', default: '7 1 5 3 6 4', maxLen: 9, min: 0, max: 99 }],
  random: () => ({ prices: Array.from({ length: rint(5, 8) }, () => rint(1, 20)).join(' ') }),
  code: {
    pseudo: `
low ← prices[0]; best ← 0                 // @start
for d from 1 to n − 1
  best ← max(best, prices[d] − low)       // @sell
  low ← min(low, prices[d])               // @low
return best                               // @done`,
    cpp: `
int low = prices[0], best = 0;                      // @start
for (int d = 1; d < n; d++) {
    best = max(best, prices[d] - low);              // @sell
    low = min(low, prices[d]);                      // @low
}
return best;                                        // @done`,
    java: `
int low = prices[0], best = 0;                      // @start
for (int d = 1; d < n; d++) {
    best = Math.max(best, prices[d] - low);         // @sell
    low = Math.min(low, prices[d]);                 // @low
}
return best;                                        // @done`,
    python: `
low, best = prices[0], 0                      # @start
for d in range(1, n):
    best = max(best, prices[d] - low)         # @sell
    low = min(low, prices[d])                 # @low
return best                                   # @done`,
    js: `
let low = prices[0], best = 0;                      // @start
for (let d = 1; d < n; d++) {
  best = Math.max(best, prices[d] - low);           // @sell
  low = Math.min(low, prices[d]);                   // @low
}
return best;                                        // @done`,
    c: `
int low = prices[0], best = 0;                      // @start
for (int d = 1; d < n; d++) {
    if (prices[d] - low > best) best = prices[d] - low;   // @sell
    if (prices[d] < low) low = prices[d];           // @low
}
return best;                                        // @done`,
  },
  run: ({ prices }) =>
    trace((t) => {
      const p = nums(prices)
      need(p.length >= 1 && p.length <= 9 && p.every((x) => x >= 0), 'Give 1 to 9 prices, none negative.')
      const P = t.array('prices', [...p], { label: 'price on each day' })
      let low = p[0], lowDay = 0, best = 0, buy = -1, sell = -1
      P.role(0, 'active')
      t.step('start', `Day 0: nothing to sell yet. Cheapest so far: ${low}.`, { day: 0, low, today: '-', best })
      for (let d = 1; d < p.length; d++) {
        P.clear()
        for (let k = 0; k < d; k++) P.role(k, 'done')
        P.role(lowDay, 'compare')
        P.role(d, 'active')
        const gain = p[d] - low
        const better = gain > best
        if (better) {
          best = gain
          buy = lowDay
          sell = d
        }
        t.step('sell', `Sell on day ${d} after buying at the cheapest earlier price ${low}: ${p[d]} − ${low} = ${gain}.${better ? ` New best ${best}.` : ` Best stays ${best}.`}`, { day: d, low, today: gain, best })
        if (p[d] < low) {
          low = p[d]
          lowDay = d
          P.clear()
          for (let k = 0; k < d; k++) P.role(k, 'done')
          P.role(d, 'compare')
          t.step('low', `${p[d]} is the new cheapest price: future sales will compare with it.`, { day: d, low, today: '-', best })
        }
      }
      P.clear()
      for (let k = 0; k < p.length; k++) P.role(k, k === buy || k === sell ? 'done' : 'dim')
      t.step('done', best > 0 ? `Best profit ${best}: buy on day ${buy} at ${p[buy]}, sell on day ${sell} at ${p[sell]}.` : 'Prices only fall: the best is not to trade, profit 0.', { day: '-', low, today: '-', best })
    }),
}

/* ───────────────────────── 4. Stocks with a cooldown: three states ───────────────────────── */

export const dp2StockCooldown: Algorithm = {
  id: 'dp2-stock-cooldown',
  title: 'Stocks with a cooldown: a machine with three states',
  blurb: 'Each evening you are in one state: holding a share, just sold (so tomorrow you must rest), or resting free. Each state takes the best way into it.',
  legend: { active: 'the state being worked out', compare: 'yesterday’s states it can come from', done: 'finished' },
  inputs: [{ name: 'prices', label: 'Prices by day', type: 'array', default: '1 2 3 0 2', maxLen: 7, min: 0, max: 99 }],
  random: () => ({ prices: Array.from({ length: rint(5, 7) }, () => rint(0, 9)).join(' ') }),
  code: {
    pseudo: `
hold ← −p[0]; sold ← −∞; rest ← 0         // @start
for d from 1 to n − 1
  hold' ← max(hold, rest − p[d])          // @hold
  sold' ← hold + p[d]                     // @sold
  rest' ← max(rest, sold)                 // @rest
return max(sold, rest)                    // @done`,
    cpp: `
long long hold = -p[0], sold = LLONG_MIN / 2, rest = 0;   // @start
for (int d = 1; d < n; d++) {
    long long h = max(hold, rest - p[d]);           // @hold
    long long s = hold + p[d];                      // @sold
    long long r = max(rest, sold);                  // @rest
    hold = h; sold = s; rest = r;
}
return max(sold, rest);                             // @done`,
    java: `
long hold = -p[0], sold = Long.MIN_VALUE / 2, rest = 0;   // @start
for (int d = 1; d < n; d++) {
    long h = Math.max(hold, rest - p[d]);           // @hold
    long s = hold + p[d];                           // @sold
    long r = Math.max(rest, sold);                  // @rest
    hold = h; sold = s; rest = r;
}
return Math.max(sold, rest);                        // @done`,
    python: `
hold, sold, rest = -p[0], float('-inf'), 0    # @start
for d in range(1, n):
    hold, sold, rest = (max(hold, rest - p[d]),   # @hold
                        hold + p[d],              # @sold
                        max(rest, sold))          # @rest
return max(sold, rest)                        # @done`,
    js: `
let hold = -p[0], sold = -Infinity, rest = 0;       // @start
for (let d = 1; d < n; d++) {
  const h = Math.max(hold, rest - p[d]);            // @hold
  const s = hold + p[d];                            // @sold
  const r = Math.max(rest, sold);                   // @rest
  hold = h; sold = s; rest = r;
}
return Math.max(sold, rest);                        // @done`,
    c: `
long long hold = -p[0], sold = LLONG_MIN / 2, rest = 0;   // @start
for (int d = 1; d < n; d++) {
    long long h = hold > rest - p[d] ? hold : rest - p[d];   // @hold
    long long s = hold + p[d];                      // @sold
    long long r = rest > sold ? rest : sold;        // @rest
    hold = h; sold = s; rest = r;
}
return sold > rest ? sold : rest;                   // @done`,
  },
  run: ({ prices }) =>
    trace((t) => {
      const p = nums(prices)
      need(p.length >= 1 && p.length <= 7 && p.every((x) => x >= 0), 'Give 1 to 7 prices, none negative.')
      const n = p.length
      const H: number[] = [-p[0]], S: number[] = [-Infinity], R: number[] = [0]
      const show = (x: number) => (x === -Infinity ? NEG : x)
      const G = t.grid(
        'states',
        [
          [-p[0], ...Array(n - 1).fill(DOT)],
          [NEG, ...Array(n - 1).fill(DOT)],
          [0, ...Array(n - 1).fill(DOT)],
        ],
        { label: 'best profit at the end of each day, by state', rowLabels: ['hold', 'sold', 'rest'], colLabels: p.map((x, d) => `d${d}:${x}`) },
      )
      const settle = (d: number, row: number) => {
        G.clear()
        for (let c = 0; c < d; c++) for (let r = 0; r < 3; r++) G.role(r, c, 'done')
        for (let r = 0; r < row; r++) G.role(r, d, 'done')
      }
      for (let r = 0; r < 3; r++) G.role(r, 0, 'done')
      t.step('start', `Day 0: buy now (hold = −${p[0]}), or do nothing (rest = 0). "Just sold" is impossible yet.`, { day: 0, hold: H[0], sold: NEG, rest: 0 })
      for (let d = 1; d < n; d++) {
        H[d] = Math.max(H[d - 1], R[d - 1] - p[d])
        S[d] = H[d - 1] + p[d]
        R[d] = Math.max(R[d - 1], S[d - 1])
        settle(d, 0)
        G.set(0, d, H[d])
        G.role(0, d - 1, 'compare').arrow([0, d - 1], [0, d])
        G.role(2, d - 1, 'compare').arrow([2, d - 1], [0, d])
        G.role(0, d, 'active')
        t.step('hold', `Holding tonight: kept yesterday’s share (${H[d - 1]}) or bought today from rest (${R[d - 1]} − ${p[d]} = ${R[d - 1] - p[d]}). hold = ${H[d]}.`, { day: d, hold: H[d], sold: show(S[d - 1]), rest: R[d - 1] })
        settle(d, 1)
        G.set(1, d, S[d])
        G.role(0, d - 1, 'compare').arrow([0, d - 1], [1, d])
        G.role(1, d, 'active')
        t.step('sold', `Just sold tonight: must have held yesterday. ${H[d - 1]} + ${p[d]} = ${S[d]}.`, { day: d, hold: H[d], sold: S[d], rest: R[d - 1] })
        settle(d, 2)
        G.set(2, d, R[d])
        G.role(2, d - 1, 'compare').arrow([2, d - 1], [2, d])
        G.role(1, d - 1, 'compare').arrow([1, d - 1], [2, d])
        G.role(2, d, 'active')
        t.step('rest', `Resting tonight: rested yesterday (${R[d - 1]}) or sold yesterday and cool down today (${show(S[d - 1])}). rest = ${R[d]}.`, { day: d, hold: H[d], sold: S[d], rest: R[d] })
      }
      G.clear()
      for (let c = 0; c < n; c++) for (let r = 0; r < 3; r++) G.role(r, c, c === n - 1 && r === 0 ? 'dim' : 'done')
      const ans = Math.max(S[n - 1], R[n - 1])
      t.step('done', `End without a share: max(sold, rest) = ${ans}. Holding at the end is never best.`, { day: n - 1, hold: H[n - 1], sold: show(S[n - 1]), rest: R[n - 1] })
    }),
}

/* ───────────────────────── 5. Stocks with at most k trades ───────────────────────── */

export const dp2StockK: Algorithm = {
  id: 'dp2-stock-k',
  title: 'At most k trades: one row per trade',
  blurb: 'profit[t][d] = best profit by day d with at most t trades. Either nothing happens on day d, or a trade ends today: bought on an earlier day e after t − 1 trades.',
  legend: { active: 'the state being worked out', compare: 'the cells it reads', done: 'finished' },
  inputs: [
    { name: 'prices', label: 'Prices by day', type: 'array', default: '3 3 5 0 0 3 1 4', maxLen: 8, min: 0, max: 99 },
    { name: 'k', label: 'Trades', type: 'number', default: '2', min: 1, max: 3 },
  ],
  random: () => ({ prices: Array.from({ length: rint(6, 8) }, () => rint(0, 9)).join(' '), k: String(rint(1, 3)) }),
  code: {
    pseudo: `
profit[0][d] ← 0; profit[t][0] ← 0        // @base
for t from 1 to k
  bestBuy ← −p[0]                         // max of profit[t − 1][e] − p[e]
  for d from 1 to n − 1
    profit[t][d] ← max(profit[t][d − 1], p[d] + bestBuy)   // @fill
    bestBuy ← max(bestBuy, profit[t − 1][d] − p[d])
return profit[k][n − 1]                   // @done`,
    cpp: `
vector<vector<long long>> profit(k + 1, vector<long long>(n, 0));   // @base
for (int t = 1; t <= k; t++) {
    long long bestBuy = -p[0];
    for (int d = 1; d < n; d++) {
        profit[t][d] = max(profit[t][d - 1], p[d] + bestBuy);   // @fill
        bestBuy = max(bestBuy, profit[t - 1][d] - p[d]);
    }
}
return profit[k][n - 1];                            // @done`,
    java: `
long[][] profit = new long[k + 1][n];               // @base
for (int t = 1; t <= k; t++) {
    long bestBuy = -p[0];
    for (int d = 1; d < n; d++) {
        profit[t][d] = Math.max(profit[t][d - 1], p[d] + bestBuy);   // @fill
        bestBuy = Math.max(bestBuy, profit[t - 1][d] - p[d]);
    }
}
return profit[k][n - 1];                            // @done`,
    python: `
profit = [[0] * n for _ in range(k + 1)]      # @base
for t in range(1, k + 1):
    best_buy = -p[0]
    for d in range(1, n):
        profit[t][d] = max(profit[t][d - 1], p[d] + best_buy)   # @fill
        best_buy = max(best_buy, profit[t - 1][d] - p[d])
return profit[k][n - 1]                       # @done`,
    js: `
const profit = Array.from({ length: k + 1 }, () => new Array(n).fill(0));   // @base
for (let t = 1; t <= k; t++) {
  let bestBuy = -p[0];
  for (let d = 1; d < n; d++) {
    profit[t][d] = Math.max(profit[t][d - 1], p[d] + bestBuy);   // @fill
    bestBuy = Math.max(bestBuy, profit[t - 1][d] - p[d]);
  }
}
return profit[k][n - 1];                            // @done`,
    c: `
static long long profit[4][64];                     // @base
for (int t = 1; t <= k; t++) {
    long long bestBuy = -p[0];
    for (int d = 1; d < n; d++) {
        long long sell = p[d] + bestBuy;
        profit[t][d] = profit[t][d - 1] > sell ? profit[t][d - 1] : sell;   // @fill
        if (profit[t - 1][d] - p[d] > bestBuy) bestBuy = profit[t - 1][d] - p[d];
    }
}
return profit[k][n - 1];                            // @done`,
  },
  run: ({ prices, k }) =>
    trace((t) => {
      const p = nums(prices)
      const K = Math.trunc(Number(k))
      need(p.length >= 2 && p.length <= 8 && p.every((x) => x >= 0), 'Give 2 to 8 prices, none negative.')
      need(K >= 1 && K <= 3, 'Use 1 to 3 trades.')
      const n = p.length
      const P = Array.from({ length: K + 1 }, () => Array(n).fill(0) as number[])
      const G = t.grid(
        'profit',
        Array.from({ length: K + 1 }, (_, r) => Array.from({ length: n }, (_, d) => (r === 0 || d === 0 ? 0 : DOT))),
        { label: 'profit[t][d] = best profit by day d with at most t trades', rowLabels: Array.from({ length: K + 1 }, (_, r) => `${r} trade${r === 1 ? '' : 's'}`), colLabels: p.map((x, d) => `d${d}:${x}`) },
      )
      for (let r = 0; r <= K; r++) for (let d = 0; d < n; d++) if (r === 0 || d === 0) G.role(r, d, 'done')
      t.step('base', 'No trades allowed, or only day 0: no profit. Row 0 and column d0 are 0.', { t: '-', d: '-', bestBuy: '-', profit: 0 })
      for (let tr = 1; tr <= K; tr++) {
        let bestBuy = -p[0], buyDay = 0
        for (let d = 1; d < n; d++) {
          const idle = P[tr][d - 1]
          const sell = p[d] + bestBuy
          P[tr][d] = Math.max(idle, sell)
          G.clear()
          for (let r = 0; r <= K; r++) for (let c = 0; c < n; c++) if (r === 0 || c === 0 || r < tr || (r === tr && c < d)) G.role(r, c, 'done')
          G.set(tr, d, P[tr][d])
          G.role(tr, d - 1, 'compare').arrow([tr, d - 1], [tr, d])
          G.role(tr - 1, buyDay, 'compare').arrow([tr - 1, buyDay], [tr, d])
          G.role(tr, d, 'active')
          t.step('fill', `Day ${d}, ${tr} trade${tr > 1 ? 's' : ''}: do nothing → ${idle}; or sell today at ${p[d]} after buying on day ${buyDay} with ${P[tr - 1][buyDay]} from ${tr - 1} trade${tr - 1 === 1 ? '' : 's'} → ${sell}. Keep ${P[tr][d]}.`, { t: tr, d, bestBuy, profit: P[tr][d] })
          if (P[tr - 1][d] - p[d] > bestBuy) {
            bestBuy = P[tr - 1][d] - p[d]
            buyDay = d
          }
        }
      }
      G.clear()
      for (let r = 0; r <= K; r++) for (let d = 0; d < n; d++) G.role(r, d, 'done')
      t.step('done', `With at most ${K} trade${K > 1 ? 's' : ''} the best profit is ${P[K][n - 1]}. Keeping bestBuy as a running maximum makes each row O(n): O(k · n) in all.`, { t: K, d: n - 1, bestBuy: '-', profit: P[K][n - 1] })
    }),
}

/* ───────────────────────── 6. Winning and losing positions ───────────────────────── */

export const dp2WinLose: Algorithm = {
  id: 'dp2-win-lose',
  title: 'Win or lose: is there a move to a losing position?',
  blurb: 'Players take turns removing a number of stones from a fixed set; whoever cannot move loses. A position is winning when some move leads to a losing one.',
  legend: { active: 'the position being decided', compare: 'the losing position a move reaches', done: 'decided' },
  inputs: [
    { name: 'moves', label: 'Allowed moves', type: 'array', default: '1 3 4', maxLen: 4, min: 1, max: 9 },
    { name: 'n', label: 'Stones', type: 'number', default: '9', min: 1, max: 12 },
  ],
  random: () => ({ moves: [[1, 3, 4], [1, 2], [2, 3], [1, 4]][rint(0, 3)].join(' '), n: String(rint(7, 12)) }),
  code: {
    pseudo: `
win[0] ← false                            // @zero
for i from 1 to n
  win[i] ← some move m ≤ i has win[i − m] = false   // @decide
return win[n]                             // @done`,
    cpp: `
vector<char> win(n + 1, 0);                         // @zero
for (int i = 1; i <= n; i++)
    for (int m : moves)
        if (m <= i && !win[i - m]) { win[i] = 1; break; }   // @decide
return win[n];                                      // @done`,
    java: `
boolean[] win = new boolean[n + 1];                 // @zero
for (int i = 1; i <= n; i++)
    for (int m : moves)
        if (m <= i && !win[i - m]) { win[i] = true; break; }   // @decide
return win[n];                                      // @done`,
    python: `
win = [False] * (n + 1)                       # @zero
for i in range(1, n + 1):
    win[i] = any(m <= i and not win[i - m] for m in moves)   # @decide
return win[n]                                 # @done`,
    js: `
const win = new Array(n + 1).fill(false);           // @zero
for (let i = 1; i <= n; i++)
  win[i] = moves.some((m) => m <= i && !win[i - m]);   // @decide
return win[n];                                      // @done`,
    c: `
char win[64] = {0};                                 // @zero
for (int i = 1; i <= n; i++)
    for (int k = 0; k < nm; k++)
        if (moves[k] <= i && !win[i - moves[k]]) { win[i] = 1; break; }   // @decide
return win[n];                                      // @done`,
  },
  run: ({ moves, n }) =>
    trace((t) => {
      const M = [...new Set(nums(moves))].sort((x, y) => x - y)
      const N = Math.trunc(Number(n))
      need(M.length >= 1 && M.length <= 4 && M.every((x) => x >= 1 && x <= 9), 'Give 1 to 4 moves from 1 to 9.')
      need(N >= 1 && N <= 12, 'Use 1 to 12 stones.')
      const win = Array(N + 1).fill(false) as boolean[]
      const A = t.array('win', ['L', ...Array(N).fill(DOT)], { label: 'stones left → W (player to move wins) or L' })
      A.role(0, 'done')
      t.step('zero', 'No stones: the player to move cannot move, and loses. 0 is L.', { i: 0, move: '-', result: 'L' })
      for (let i = 1; i <= N; i++) {
        const m = M.find((x) => x <= i && !win[i - x])
        win[i] = m !== undefined
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.set(i, win[i] ? 'W' : 'L')
        if (m !== undefined) A.role(i - m, 'compare')
        A.role(i, 'active')
        const reach = M.filter((x) => x <= i).map((x) => `${i - x}`).join(', ')
        t.step('decide', m !== undefined ? `From ${i}, take ${m} to leave ${i - m}, an L position for the opponent. ${i} is W.` : `From ${i} every move (to ${reach || 'nothing'}) hands the opponent a W position. ${i} is L.`, { i, move: m ?? 'none', result: win[i] ? 'W' : 'L' })
      }
      A.clear()
      for (let k = 0; k <= N; k++) A.role(k, win[k] ? 'done' : 'dim')
      const losing = win.map((w, k) => (w ? -1 : k)).filter((k) => k >= 0)
      t.step('done', `${N} stones: the first player ${win[N] ? 'wins' : 'loses'} with best play. Losing positions: ${losing.join(', ')}; the pattern repeats.`, { i: N, move: '-', result: win[N] ? 'W' : 'L' })
    }),
}

/* ───────────────────────── 7. Grundy numbers ───────────────────────── */

export const dp2Grundy: Algorithm = {
  id: 'dp2-grundy',
  title: 'Grundy numbers: the smallest value no move reaches',
  blurb: 'g[i] = mex of {g[i − m]}: the smallest non-negative number that no move reaches. g = 0 means losing. Several piles combine by XOR.',
  legend: { active: 'the position being worked out', done: 'finished' },
  inputs: [
    { name: 'moves', label: 'Allowed moves', type: 'array', default: '1 2', maxLen: 4, min: 1, max: 9 },
    { name: 'n', label: 'Stones', type: 'number', default: '8', min: 1, max: 12 },
  ],
  random: () => ({ moves: [[1, 2], [1, 3, 4], [2, 3], [1, 2, 3]][rint(0, 3)].join(' '), n: String(rint(7, 12)) }),
  code: {
    pseudo: `
g[0] ← 0                                  // @zero
for i from 1 to n
  seen ← { g[i − m] : move m ≤ i }
  g[i] ← smallest x ≥ 0 not in seen       // @mex
return g                                  // @done`,
    cpp: `
vector<int> g(n + 1, 0);                            // @zero
for (int i = 1; i <= n; i++) {
    set<int> seen;
    for (int m : moves) if (m <= i) seen.insert(g[i - m]);
    while (seen.count(g[i])) g[i]++;                // @mex
}
return g;                                           // @done`,
    java: `
int[] g = new int[n + 1];                           // @zero
for (int i = 1; i <= n; i++) {
    Set<Integer> seen = new HashSet<>();
    for (int m : moves) if (m <= i) seen.add(g[i - m]);
    while (seen.contains(g[i])) g[i]++;             // @mex
}
return g;                                           // @done`,
    python: `
g = [0] * (n + 1)                             # @zero
for i in range(1, n + 1):
    seen = {g[i - m] for m in moves if m <= i}
    while g[i] in seen: g[i] += 1             # @mex
return g                                      # @done`,
    js: `
const g = new Array(n + 1).fill(0);                 // @zero
for (let i = 1; i <= n; i++) {
  const seen = new Set(moves.filter((m) => m <= i).map((m) => g[i - m]));
  while (seen.has(g[i])) g[i]++;                    // @mex
}
return g;                                           // @done`,
    c: `
int g[64] = {0};                                    // @zero
for (int i = 1; i <= n; i++) {
    char seen[16] = {0};
    for (int k = 0; k < nm; k++) if (moves[k] <= i) seen[g[i - moves[k]]] = 1;
    while (seen[g[i]]) g[i]++;                      // @mex
}
return g;                                           // @done`,
  },
  run: ({ moves, n }) =>
    trace((t) => {
      const M = [...new Set(nums(moves))].sort((x, y) => x - y)
      const N = Math.trunc(Number(n))
      need(M.length >= 1 && M.length <= 4 && M.every((x) => x >= 1 && x <= 9), 'Give 1 to 4 moves from 1 to 9.')
      need(N >= 1 && N <= 12, 'Use 1 to 12 stones.')
      const g = Array(N + 1).fill(0) as number[]
      const A = t.array('g', [0, ...Array(N).fill(DOT)], { label: 'g[i] = Grundy number of a pile of i stones' })
      A.role(0, 'done')
      t.step('zero', 'No stones, no moves: the mex of the empty set is 0. g[0] = 0 (losing).', { i: 0, reach: '{}', g: 0 })
      for (let i = 1; i <= N; i++) {
        const seen = new Set(M.filter((m) => m <= i).map((m) => g[i - m]))
        while (seen.has(g[i])) g[i]++
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.set(i, g[i])
        A.role(i, 'active')
        const list = `{${[...seen].sort((x, y) => x - y).join(', ')}}`
        t.step('mex', `Moves from ${i} reach Grundy values ${list}. The smallest missing one is ${g[i]}${g[i] === 0 ? ': a losing position' : ''}.`, { i, reach: list, g: g[i] })
      }
      A.clear()
      for (let k = 0; k <= N; k++) A.role(k, g[k] === 0 ? 'dim' : 'done')
      t.step('done', `g = ${g.join(' ')}. One pile: the player to move wins when g ≠ 0. Several piles: XOR their g values; the first player wins when the XOR is not 0.`, { i: N, reach: '-', g: g[N] })
    }),
}

/* ───────────────────────── 8. Take from either end ───────────────────────── */

export const dp2TakeEnds: Algorithm = {
  id: 'dp2-take-ends',
  title: 'Take from either end: play for the difference',
  blurb: 'Two players take a coin from the left or the right end. diff[i][j] = how far ahead the player to move can finish on coins i … j. Taking a coin makes the opponent the player to move.',
  legend: { active: 'the row of coins being worked out', compare: 'what the opponent gets after each choice', done: 'finished', dim: 'below the diagonal: not a row of coins' },
  inputs: [{ name: 'coins', label: 'Coins in a row', type: 'array', default: '8 15 3 7', maxLen: 6, min: 1, max: 99 }],
  random: () => ({ coins: Array.from({ length: rint(4, 6) }, () => rint(1, 20)).join(' ') }),
  code: {
    pseudo: `
diff[i][i] ← coin[i]                      // @one
for len from 2 to n
  for i from 0 to n − len
    j ← i + len − 1
    diff[i][j] ← max(coin[i] − diff[i + 1][j],
                     coin[j] − diff[i][j − 1])   // @choose
first player's total ← (sum + diff[0][n − 1]) / 2   // @done`,
    cpp: `
vector<vector<long long>> diff(n, vector<long long>(n, 0));
for (int i = 0; i < n; i++) diff[i][i] = coin[i];   // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        diff[i][j] = max(coin[i] - diff[i + 1][j], coin[j] - diff[i][j - 1]);   // @choose
    }
return (sum + diff[0][n - 1]) / 2;                  // @done`,
    java: `
long[][] diff = new long[n][n];
for (int i = 0; i < n; i++) diff[i][i] = coin[i];   // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        diff[i][j] = Math.max(coin[i] - diff[i + 1][j], coin[j] - diff[i][j - 1]);   // @choose
    }
return (sum + diff[0][n - 1]) / 2;                  // @done`,
    python: `
diff = [[0] * n for _ in range(n)]
for i in range(n): diff[i][i] = coin[i]       # @one
for length in range(2, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        diff[i][j] = max(coin[i] - diff[i + 1][j], coin[j] - diff[i][j - 1])   # @choose
return (sum(coin) + diff[0][n - 1]) // 2      # @done`,
    js: `
const diff = Array.from({ length: n }, () => new Array(n).fill(0));
for (let i = 0; i < n; i++) diff[i][i] = coin[i];   // @one
for (let len = 2; len <= n; len++)
  for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    diff[i][j] = Math.max(coin[i] - diff[i + 1][j], coin[j] - diff[i][j - 1]);   // @choose
  }
return (sum + diff[0][n - 1]) / 2;                  // @done`,
    c: `
static long long diff[64][64];
for (int i = 0; i < n; i++) diff[i][i] = coin[i];   // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        long long l = coin[i] - diff[i + 1][j], r = coin[j] - diff[i][j - 1];
        diff[i][j] = l > r ? l : r;                 // @choose
    }
return (sum + diff[0][n - 1]) / 2;                  // @done`,
  },
  run: ({ coins }) =>
    trace((t) => {
      const a = nums(coins)
      need(a.length >= 1 && a.length <= 6 && a.every((x) => x >= 1), 'Give 1 to 6 coins, each at least 1.')
      const n = a.length
      const D = Array.from({ length: n }, () => Array(n).fill(0) as number[])
      const names = a.map((x, i) => `${i}:${x}`)
      const G = t.grid('diff', Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (j < i ? '–' : j === i ? a[i] : DOT))), { label: 'diff[i][j] = how far ahead the player to move ends, on coins i … j', rowLabels: names, colLabels: names })
      const dim = () => {
        for (let x = 0; x < n; x++) for (let y = 0; y < x; y++) G.role(x, y, 'dim')
      }
      dim()
      for (let i = 0; i < n; i++) {
        D[i][i] = a[i]
        G.role(i, i, 'done')
      }
      t.step('one', 'One coin left: the player to move takes it and is ahead by its value.', { i: '-', j: '-', diff: '-' })
      for (let len = 2; len <= n; len++)
        for (let i = 0; i + len - 1 < n; i++) {
          const j = i + len - 1
          const left = a[i] - D[i + 1][j]
          const right = a[j] - D[i][j - 1]
          D[i][j] = Math.max(left, right)
          G.clear()
          dim()
          for (let x = 0; x < n; x++) for (let y = x; y < n; y++) if (y - x + 1 < len || (y - x + 1 === len && x < i)) G.role(x, y, 'done')
          G.set(i, j, D[i][j])
          G.role(i + 1, j, 'compare').arrow([i + 1, j], [i, j])
          G.role(i, j - 1, 'compare').arrow([i, j - 1], [i, j])
          G.role(i, j, 'active')
          t.step('choose', `Coins ${a.slice(i, j + 1).join(' ')}: take ${a[i]} (left), the opponent is then ahead by ${D[i + 1][j]} → ${left}; take ${a[j]} (right) → ${right}. diff = ${D[i][j]}.`, { i, j, diff: D[i][j] })
        }
      G.clear()
      dim()
      for (let x = 0; x < n; x++) for (let y = x; y < n; y++) G.role(x, y, 'done')
      const sum = a.reduce((s, x) => s + x, 0)
      t.step('done', `The first player ends ${D[0][n - 1]} ahead: ${(sum + D[0][n - 1]) / 2} of the ${sum} total. Grabbing the bigger end greedily can lose; the table looks ahead.`, { i: 0, j: n - 1, diff: D[0][n - 1] })
    }),
}

export const algorithms3 = [dp2WordBreak, dp2Painters, dp2StockOne, dp2StockCooldown, dp2StockK, dp2WinLose, dp2Grundy, dp2TakeEnds]
