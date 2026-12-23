import { trace, type TGrid, type Tracer } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { DOT, need } from './algorithms1'

/*
 * Dynamic programming II, part 2: palindromes (which pieces are palindromes,
 * the longest palindromic subsequence, fewest cuts) and interval DP (matrix
 * chain, merging piles, bursting balloons). Interval tables fill by length:
 * every shorter interval is ready before a longer one.
 */

const NONE = '–'
const nums = (v: unknown) => (v as number[]).map((x) => Math.trunc(Number(x)))
const cleanWord = (s: unknown, max: number) => {
  const v = String(s ?? '').trim()
  need(v.length >= 1 && v.length <= max && /^[a-z]+$/.test(v), `Use 1 to ${max} lowercase letters.`)
  return v
}

/** An n × n interval table: cells below the diagonal are unused. */
function intervalGrid(t: Tracer, id: string, n: number, label: string, names: string[], first: (i: number) => string | number = () => DOT) {
  return t.grid(
    id,
    Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (j < i ? NONE : j === i ? first(i) : DOT))),
    { label, rowLabels: names, colLabels: names },
  )
}

/** A new interval table with its unused half muted. */
function newIntervalGrid(t: Tracer, id: string, n: number, label: string, names: string[], first?: (i: number) => string | number): TGrid {
  const G = intervalGrid(t, id, n, label, names, first)
  dimLower(G, n)
  return G
}

/** Cells below the diagonal are not intervals: keep them muted. */
function dimLower(G: TGrid, n: number) {
  for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) G.role(a, b, 'dim')
}

/** Settle every interval shorter than len, and those of length len that start before i. */
function settleShorter(G: TGrid, n: number, len: number, i: number, fromLen = 1) {
  G.clear()
  dimLower(G, n)
  for (let a = 0; a < n; a++)
    for (let b = a + fromLen - 1; b < n; b++) {
      const l = b - a + 1
      if (l < len || (l === len && a < i)) G.role(a, b, 'done')
    }
}

/* ───────────────────────── 1. Which pieces are palindromes ───────────────────────── */

export const dp2PalTable: Algorithm = {
  id: 'dp2-pal-table',
  title: 'Is s[i..j] a palindrome? Ask the inside',
  blurb: 'A piece is a palindrome when its two end letters match and the piece inside them is a palindrome. Fill by length, so the inside is always ready.',
  legend: { active: 'the piece being checked', compare: 'the inside piece it reads', done: 'finished; at the end, the palindromes', dim: 'below the diagonal: not a piece; at the end, not a palindrome' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'abaab' }],
  random: () => ({ s: Array.from({ length: rint(4, 6) }, () => 'ab'[rint(0, 1)]).join('') }),
  code: {
    pseudo: `
pal[i][i] ← true                          // @one
for len from 2 to n
  for i from 0 to n − len
    j ← i + len − 1
    pal[i][j] ← s[i] = s[j] and (len = 2 or pal[i + 1][j − 1])   // @check
count the true cells                      // @done`,
    cpp: `
vector<vector<char>> pal(n, vector<char>(n, 0));
for (int i = 0; i < n; i++) pal[i][i] = 1;          // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        pal[i][j] = s[i] == s[j] && (len == 2 || pal[i + 1][j - 1]);   // @check
    }                                               // @done`,
    java: `
boolean[][] pal = new boolean[n][n];
for (int i = 0; i < n; i++) pal[i][i] = true;       // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        pal[i][j] = s.charAt(i) == s.charAt(j) && (len == 2 || pal[i + 1][j - 1]);   // @check
    }                                               // @done`,
    python: `
pal = [[False] * n for _ in range(n)]
for i in range(n): pal[i][i] = True           # @one
for length in range(2, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        pal[i][j] = s[i] == s[j] and (length == 2 or pal[i + 1][j - 1])   # @check
                                              # @done`,
    js: `
const pal = Array.from({ length: n }, () => new Array(n).fill(false));
for (let i = 0; i < n; i++) pal[i][i] = true;       // @one
for (let len = 2; len <= n; len++)
  for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    pal[i][j] = s[i] === s[j] && (len === 2 || pal[i + 1][j - 1]);   // @check
  }                                                 // @done`,
    c: `
static char pal[64][64];
for (int i = 0; i < n; i++) pal[i][i] = 1;          // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        pal[i][j] = s[i] == s[j] && (len == 2 || pal[i + 1][j - 1]);   // @check
    }                                               // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = cleanWord(s, 7)
      const n = S.length
      const pal = Array.from({ length: n }, () => Array(n).fill(false) as boolean[])
      const names = [...S].map((ch, i) => `${i}:${ch}`)
      const G = newIntervalGrid(t, 'pal', n, 'pal[i][j]: is s[i..j] a palindrome? (row i = start, column j = end)', names, () => 'T')
      for (let i = 0; i < n; i++) {
        pal[i][i] = true
        G.role(i, i, 'done')
      }
      t.step('one', 'Length 1: every single letter is a palindrome. The diagonal is all T.', { i: '-', j: '-', piece: '-' })
      for (let len = 2; len <= n; len++)
        for (let i = 0; i + len - 1 < n; i++) {
          const j = i + len - 1
          const ends = S[i] === S[j]
          pal[i][j] = ends && (len === 2 || pal[i + 1][j - 1])
          settleShorter(G, n, len, i)
          G.set(i, j, pal[i][j] ? 'T' : 'F')
          if (len > 2 && ends) G.role(i + 1, j - 1, 'compare').arrow([i + 1, j - 1], [i, j])
          G.role(i, j, 'active')
          const piece = S.slice(i, j + 1)
          const why = !ends ? `the ends ${S[i]} and ${S[j]} differ` : len === 2 ? 'two equal letters' : `the ends match and the inside "${S.slice(i + 1, j)}" is ${pal[i + 1][j - 1] ? '' : 'not '}a palindrome`
          t.step('check', `"${piece}": ${why}. ${pal[i][j] ? 'T' : 'F'}.`, { i, j, piece })
        }
      let count = 0
      G.clear()
      dimLower(G, n)
      for (let i = 0; i < n; i++)
        for (let j = i; j < n; j++) {
          if (pal[i][j]) count++
          G.role(i, j, pal[i][j] ? 'done' : 'dim')
        }
      t.step('done', `${count} palindromic pieces in "${S}". Each check took O(1) because the inside was already known: O(n²) in all.`, { i: '-', j: '-', piece: '-' })
    }),
}

/* ───────────────────────── 2. Longest palindromic subsequence ───────────────────────── */

export const dp2Lps: Algorithm = {
  id: 'dp2-lps',
  title: 'Longest palindromic subsequence',
  blurb: 'L[i][j] = the longest palindrome you can keep from s[i..j] by deleting letters. Equal ends: both stay, 2 + the inside. Otherwise drop one end.',
  legend: { active: 'the piece being worked out', compare: 'the pieces it reads', done: 'finished', dim: 'below the diagonal: not an interval' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'bbbab' }],
  random: () => ({ s: Array.from({ length: rint(4, 6) }, () => 'abc'[rint(0, 2)]).join('') }),
  code: {
    pseudo: `
L[i][i] ← 1                               // @one
for len from 2 to n
  for i from 0 to n − len
    j ← i + len − 1
    if s[i] = s[j]
      L[i][j] ← 2 + L[i + 1][j − 1]       // @both
    else
      L[i][j] ← max(L[i + 1][j], L[i][j − 1])   // @drop
return L[0][n − 1]                        // @done`,
    cpp: `
vector<vector<int>> L(n, vector<int>(n, 0));
for (int i = 0; i < n; i++) L[i][i] = 1;            // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        if (s[i] == s[j]) L[i][j] = 2 + (len > 2 ? L[i + 1][j - 1] : 0);   // @both
        else L[i][j] = max(L[i + 1][j], L[i][j - 1]);   // @drop
    }
return L[0][n - 1];                                 // @done`,
    java: `
int[][] L = new int[n][n];
for (int i = 0; i < n; i++) L[i][i] = 1;            // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        if (s.charAt(i) == s.charAt(j)) L[i][j] = 2 + (len > 2 ? L[i + 1][j - 1] : 0);   // @both
        else L[i][j] = Math.max(L[i + 1][j], L[i][j - 1]);   // @drop
    }
return L[0][n - 1];                                 // @done`,
    python: `
L = [[0] * n for _ in range(n)]
for i in range(n): L[i][i] = 1                # @one
for length in range(2, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        if s[i] == s[j]:
            L[i][j] = 2 + (L[i + 1][j - 1] if length > 2 else 0)   # @both
        else:
            L[i][j] = max(L[i + 1][j], L[i][j - 1])   # @drop
return L[0][n - 1]                            # @done`,
    js: `
const L = Array.from({ length: n }, () => new Array(n).fill(0));
for (let i = 0; i < n; i++) L[i][i] = 1;            // @one
for (let len = 2; len <= n; len++)
  for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    if (s[i] === s[j]) L[i][j] = 2 + (len > 2 ? L[i + 1][j - 1] : 0);   // @both
    else L[i][j] = Math.max(L[i + 1][j], L[i][j - 1]);   // @drop
  }
return L[0][n - 1];                                 // @done`,
    c: `
static int L[64][64];
for (int i = 0; i < n; i++) L[i][i] = 1;            // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        if (s[i] == s[j]) L[i][j] = 2 + (len > 2 ? L[i + 1][j - 1] : 0);   // @both
        else L[i][j] = L[i + 1][j] > L[i][j - 1] ? L[i + 1][j] : L[i][j - 1];   // @drop
    }
return L[0][n - 1];                                 // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = cleanWord(s, 7)
      const n = S.length
      const L = Array.from({ length: n }, () => Array(n).fill(0) as number[])
      const G = newIntervalGrid(t, 'L', n, 'L[i][j] = longest palindromic subsequence of s[i..j]', [...S].map((ch, i) => `${i}:${ch}`), () => 1)
      for (let i = 0; i < n; i++) {
        L[i][i] = 1
        G.role(i, i, 'done')
      }
      t.step('one', 'One letter on its own is a palindrome of length 1.', { i: '-', j: '-', L: 1 })
      for (let len = 2; len <= n; len++)
        for (let i = 0; i + len - 1 < n; i++) {
          const j = i + len - 1
          settleShorter(G, n, len, i)
          if (S[i] === S[j]) {
            const inside = len > 2 ? L[i + 1][j - 1] : 0
            L[i][j] = 2 + inside
            G.set(i, j, L[i][j])
            if (len > 2) G.role(i + 1, j - 1, 'compare').arrow([i + 1, j - 1], [i, j])
            G.role(i, j, 'active')
            t.step('both', `"${S.slice(i, j + 1)}": both ends are ${S[i]}, so both stay around the best of the inside: 2 + ${inside} = ${L[i][j]}.`, { i, j, L: L[i][j] })
          } else {
            L[i][j] = Math.max(L[i + 1][j], L[i][j - 1])
            G.set(i, j, L[i][j])
            G.role(i + 1, j, 'compare').arrow([i + 1, j], [i, j])
            G.role(i, j - 1, 'compare').arrow([i, j - 1], [i, j])
            G.role(i, j, 'active')
            t.step('drop', `"${S.slice(i, j + 1)}": ends ${S[i]} ≠ ${S[j]} cannot both be kept. Drop ${S[i]} → ${L[i + 1][j]}, drop ${S[j]} → ${L[i][j - 1]}. Keep ${L[i][j]}.`, { i, j, L: L[i][j] })
          }
        }
      G.clear()
      dimLower(G, n)
      for (let i = 0; i < n; i++) for (let j = i; j < n; j++) G.role(i, j, 'done')
      t.step('done', `The whole text is the top-right cell: the longest palindromic subsequence of "${S}" has length ${L[0][n - 1]}. (It equals the LCS of s and its reverse.)`, { i: 0, j: n - 1, L: L[0][n - 1] })
    }),
}

/* ───────────────────────── 3. Fewest cuts into palindromes ───────────────────────── */

export const dp2PalCuts: Algorithm = {
  id: 'dp2-pal-cuts',
  title: 'Fewest cuts so every piece is a palindrome',
  blurb: 'cuts[j] = fewest cuts for s[0..j]. The last piece s[i..j] must be a palindrome; the rest needs cuts[i − 1], plus one cut between them.',
  legend: { active: 'the prefix being worked out', window: 'the last piece being tried', compare: 'the cuts the rest needs', done: 'finished' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'aabcb' }],
  random: () => ({ s: Array.from({ length: rint(4, 6) }, () => 'abc'[rint(0, 2)]).join('') }),
  code: {
    pseudo: `
(pal[i][j] filled as in the palindrome table)
for j from 0 to n − 1
  cuts[j] ← ∞
  for i from 0 to j
    if pal[i][j]
      cuts[j] ← min(cuts[j], i = 0 ? 0 : cuts[i − 1] + 1)   // @try
                                          // @fix
return cuts[n − 1]                        // @done`,
    cpp: `
vector<int> cuts(n);
for (int j = 0; j < n; j++) {
    cuts[j] = INT_MAX;
    for (int i = 0; i <= j; i++)
        if (pal[i][j]) cuts[j] = min(cuts[j], i == 0 ? 0 : cuts[i - 1] + 1);   // @try
}                                                   // @fix
return cuts[n - 1];                                 // @done`,
    java: `
int[] cuts = new int[n];
for (int j = 0; j < n; j++) {
    cuts[j] = Integer.MAX_VALUE;
    for (int i = 0; i <= j; i++)
        if (pal[i][j]) cuts[j] = Math.min(cuts[j], i == 0 ? 0 : cuts[i - 1] + 1);   // @try
}                                                   // @fix
return cuts[n - 1];                                 // @done`,
    python: `
cuts = [0] * n
for j in range(n):
    cuts[j] = min((0 if i == 0 else cuts[i - 1] + 1)
                  for i in range(j + 1) if pal[i][j])   # @try
                                              # @fix
return cuts[n - 1]                            # @done`,
    js: `
const cuts = new Array(n).fill(0);
for (let j = 0; j < n; j++) {
  cuts[j] = Infinity;
  for (let i = 0; i <= j; i++)
    if (pal[i][j]) cuts[j] = Math.min(cuts[j], i === 0 ? 0 : cuts[i - 1] + 1);   // @try
}                                                   // @fix
return cuts[n - 1];                                 // @done`,
    c: `
int cuts[64];
for (int j = 0; j < n; j++) {
    cuts[j] = 1 << 30;
    for (int i = 0; i <= j; i++)
        if (pal[i][j]) { int c = i == 0 ? 0 : cuts[i - 1] + 1; if (c < cuts[j]) cuts[j] = c; }   // @try
}                                                   // @fix
return cuts[n - 1];                                 // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = cleanWord(s, 8)
      const n = S.length
      const pal = Array.from({ length: n }, () => Array(n).fill(false) as boolean[])
      for (let len = 1; len <= n; len++)
        for (let i = 0; i + len - 1 < n; i++) {
          const j = i + len - 1
          pal[i][j] = S[i] === S[j] && (len <= 2 || pal[i + 1][j - 1])
        }
      const Txt = t.array('s', [...S], { label: 'text' })
      const Cu = t.array('cuts', Array(n).fill(DOT), { label: 'cuts[j] = fewest cuts for s[0..j]' })
      const cuts: number[] = Array(n).fill(0)
      for (let j = 0; j < n; j++) {
        let best = Infinity
        let bestI = 0
        for (let i = 0; i <= j; i++) {
          if (!pal[i][j]) continue
          const c = i === 0 ? 0 : cuts[i - 1] + 1
          Cu.clear()
          for (let k = 0; k < j; k++) Cu.role(k, 'done')
          Txt.clear()
          Txt.range([{ from: i, to: j, role: 'window', label: 'last piece' }])
          if (i > 0) Cu.role(i - 1, 'compare')
          Cu.role(j, 'active')
          const better = c < best
          if (better) {
            best = c
            bestI = i
            Cu.set(j, best)
          }
          t.step('try', i === 0 ? `"${S.slice(0, j + 1)}" is a palindrome by itself: no cut at all. cuts[${j}] = 0.` : `Last piece "${S.slice(i, j + 1)}" is a palindrome. The rest "${S.slice(0, i)}" needs ${cuts[i - 1]}, plus this cut: ${c}.${better ? ` Best so far for cuts[${j}].` : ''}`, { j, i, try: c, best })
        }
        cuts[j] = best
        Txt.clear()
        Txt.range([{ from: bestI, to: j, role: 'window', label: 'best last piece' }])
        Cu.clear()
        for (let k = 0; k < j; k++) Cu.role(k, 'done')
        Cu.role(j, 'active')
        t.step('fix', `cuts[${j}] = ${best}: the best last piece for "${S.slice(0, j + 1)}" is "${S.slice(bestI, j + 1)}".`, { j, i: bestI, try: '-', best })
      }
      Txt.clear()
      Cu.clear()
      for (let k = 0; k < n; k++) Cu.role(k, 'done')
      const pieces: string[] = []
      for (let j = n - 1; j >= 0; ) {
        let i = 0
        while (!(pal[i][j] && (i === 0 ? 0 : cuts[i - 1] + 1) === cuts[j])) i++
        pieces.unshift(S.slice(i, j + 1))
        j = i - 1
      }
      t.step('done', `${cuts[n - 1]} cut${cuts[n - 1] === 1 ? '' : 's'}: ${pieces.join(' | ')}.`, { j: n - 1, i: '-', try: '-', best: cuts[n - 1] })
    }),
}

/* ───────────────────────── 4. Matrix chain ───────────────────────── */

export const dp2MatrixChain: Algorithm = {
  id: 'dp2-matrix-chain',
  title: 'Matrix chain: where does the last multiplication split?',
  blurb: 'cost[i][j] = cheapest way to multiply matrices i … j. The last multiplication joins (i … k) and (k + 1 … j); try every k.',
  legend: { active: 'the interval being worked out', compare: 'the two halves of its best split', done: 'finished', dim: 'below the diagonal: not an interval' },
  inputs: [{ name: 'dims', label: 'Sizes d0 d1 … dn (matrix i is d(i−1) × d(i))', type: 'array', default: '40 20 30 10 30', maxLen: 7, min: 1, max: 50 }],
  random: () => ({ dims: Array.from({ length: rint(4, 6) }, () => rint(2, 40)).join(' ') }),
  code: {
    pseudo: `
cost[i][i] ← 0                            // @one
for len from 2 to n
  for i from 1 to n − len + 1
    j ← i + len − 1
    cost[i][j] ← min over k in [i, j − 1] of
        cost[i][k] + cost[k + 1][j] + d[i − 1]·d[k]·d[j]   // @split
return cost[1][n]                         // @done`,
    cpp: `
vector<vector<long long>> cost(n + 1, vector<long long>(n + 1, 0));   // @one
for (int len = 2; len <= n; len++)
    for (int i = 1; i + len - 1 <= n; i++) {
        int j = i + len - 1;
        cost[i][j] = LLONG_MAX;
        for (int k = i; k < j; k++)
            cost[i][j] = min(cost[i][j], cost[i][k] + cost[k + 1][j] + d[i - 1] * d[k] * d[j]);   // @split
    }
return cost[1][n];                                  // @done`,
    java: `
long[][] cost = new long[n + 1][n + 1];             // @one
for (int len = 2; len <= n; len++)
    for (int i = 1; i + len - 1 <= n; i++) {
        int j = i + len - 1;
        cost[i][j] = Long.MAX_VALUE;
        for (int k = i; k < j; k++)
            cost[i][j] = Math.min(cost[i][j], cost[i][k] + cost[k + 1][j] + d[i - 1] * d[k] * d[j]);   // @split
    }
return cost[1][n];                                  // @done`,
    python: `
cost = [[0] * (n + 1) for _ in range(n + 1)]  # @one
for length in range(2, n + 1):
    for i in range(1, n - length + 2):
        j = i + length - 1
        cost[i][j] = min(cost[i][k] + cost[k + 1][j] + d[i - 1] * d[k] * d[j]
                         for k in range(i, j))   # @split
return cost[1][n]                             # @done`,
    js: `
const cost = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));   // @one
for (let len = 2; len <= n; len++)
  for (let i = 1; i + len - 1 <= n; i++) {
    const j = i + len - 1;
    cost[i][j] = Infinity;
    for (let k = i; k < j; k++)
      cost[i][j] = Math.min(cost[i][j], cost[i][k] + cost[k + 1][j] + d[i - 1] * d[k] * d[j]);   // @split
  }
return cost[1][n];                                  // @done`,
    c: `
static long long cost[64][64];                      // @one
for (int len = 2; len <= n; len++)
    for (int i = 1; i + len - 1 <= n; i++) {
        int j = i + len - 1;
        cost[i][j] = LLONG_MAX;
        for (int k = i; k < j; k++) {
            long long c = cost[i][k] + cost[k + 1][j] + (long long)d[i - 1] * d[k] * d[j];
            if (c < cost[i][j]) cost[i][j] = c;     // @split
        }
    }
return cost[1][n];                                  // @done`,
  },
  run: ({ dims }) =>
    trace((t) => {
      const d = nums(dims)
      need(d.length >= 3 && d.length <= 7 && d.every((x) => x >= 1), 'Give 3 to 7 sizes, each at least 1 (2 to 6 matrices).')
      const n = d.length - 1
      const cost = Array.from({ length: n }, () => Array(n).fill(0) as number[])
      const names = Array.from({ length: n }, (_, i) => `M${i + 1}`)
      const G = newIntervalGrid(t, 'cost', n, 'cost[i][j] = cheapest way to multiply M(i+1) … M(j+1)', names, () => 0)
      for (let i = 0; i < n; i++) G.role(i, i, 'done')
      t.step('one', `A single matrix needs no multiplication: cost 0. Matrix i is ${d.slice(0, n).map((x, i) => `${x}×${d[i + 1]}`).join(', ')}.`, { i: '-', j: '-', k: '-', cost: 0 })
      for (let len = 2; len <= n; len++)
        for (let i = 0; i + len - 1 < n; i++) {
          const j = i + len - 1
          let best = Infinity, bk = i
          const tries: string[] = []
          for (let k = i; k < j; k++) {
            const c = cost[i][k] + cost[k + 1][j] + d[i] * d[k + 1] * d[j + 1]
            tries.push(`k=${k + 1}: ${c}`)
            if (c < best) {
              best = c
              bk = k
            }
          }
          cost[i][j] = best
          settleShorter(G, n, len, i)
          G.set(i, j, best)
          G.role(i, bk, 'compare').arrow([i, bk], [i, j])
          G.role(bk + 1, j, 'compare').arrow([bk + 1, j], [i, j])
          G.role(i, j, 'active')
          t.step('split', `M${i + 1}…M${j + 1}: try each last split (${tries.join(', ')}). Best: (M${i + 1}…M${bk + 1})(M${bk + 2}…M${j + 1}) = ${best}.`, { i: i + 1, j: j + 1, k: bk + 1, cost: best })
        }
      G.clear()
      dimLower(G, n)
      for (let i = 0; i < n; i++) for (let j = i; j < n; j++) G.role(i, j, 'done')
      t.step('done', `The whole chain costs at least ${cost[0][n - 1]} scalar multiplications. The order matters a lot; the answer is the top-right cell.`, { i: 1, j: n, k: '-', cost: cost[0][n - 1] })
    }),
}

/* ───────────────────────── 5. Merging piles ───────────────────────── */

export const dp2MergePiles: Algorithm = {
  id: 'dp2-merge-piles',
  title: 'Merge neighbouring piles, pay their size',
  blurb: 'Joining two neighbouring piles costs their total. cost[i][j] = cheapest way to merge piles i … j into one: the last merge joins (i … k) and (k + 1 … j) and costs sum(i … j).',
  legend: { active: 'the interval being worked out', compare: 'the two halves of its best split', done: 'finished', dim: 'below the diagonal: not an interval' },
  inputs: [{ name: 'piles', label: 'Pile sizes', type: 'array', default: '4 1 3 2', maxLen: 6, min: 1, max: 30 }],
  random: () => ({ piles: Array.from({ length: rint(4, 6) }, () => rint(1, 9)).join(' ') }),
  code: {
    pseudo: `
cost[i][i] ← 0; pre ← prefix sums         // @one
for len from 2 to n
  for i from 0 to n − len
    j ← i + len − 1
    cost[i][j] ← min over k of cost[i][k] + cost[k + 1][j]
                 + (pre[j + 1] − pre[i])  // @merge
return cost[0][n − 1]                     // @done`,
    cpp: `
vector<vector<long long>> cost(n, vector<long long>(n, 0));   // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        cost[i][j] = LLONG_MAX;
        for (int k = i; k < j; k++)
            cost[i][j] = min(cost[i][j], cost[i][k] + cost[k + 1][j]);
        cost[i][j] += pre[j + 1] - pre[i];          // @merge
    }
return cost[0][n - 1];                              // @done`,
    java: `
long[][] cost = new long[n][n];                     // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        cost[i][j] = Long.MAX_VALUE;
        for (int k = i; k < j; k++)
            cost[i][j] = Math.min(cost[i][j], cost[i][k] + cost[k + 1][j]);
        cost[i][j] += pre[j + 1] - pre[i];          // @merge
    }
return cost[0][n - 1];                              // @done`,
    python: `
cost = [[0] * n for _ in range(n)]            # @one
for length in range(2, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        cost[i][j] = min(cost[i][k] + cost[k + 1][j] for k in range(i, j)) \\
                     + pre[j + 1] - pre[i]    # @merge
return cost[0][n - 1]                         # @done`,
    js: `
const cost = Array.from({ length: n }, () => new Array(n).fill(0));   // @one
for (let len = 2; len <= n; len++)
  for (let i = 0; i + len - 1 < n; i++) {
    const j = i + len - 1;
    let best = Infinity;
    for (let k = i; k < j; k++) best = Math.min(best, cost[i][k] + cost[k + 1][j]);
    cost[i][j] = best + pre[j + 1] - pre[i];        // @merge
  }
return cost[0][n - 1];                              // @done`,
    c: `
static long long cost[64][64];                      // @one
for (int len = 2; len <= n; len++)
    for (int i = 0; i + len - 1 < n; i++) {
        int j = i + len - 1;
        long long best = LLONG_MAX;
        for (int k = i; k < j; k++)
            if (cost[i][k] + cost[k + 1][j] < best) best = cost[i][k] + cost[k + 1][j];
        cost[i][j] = best + pre[j + 1] - pre[i];    // @merge
    }
return cost[0][n - 1];                              // @done`,
  },
  run: ({ piles }) =>
    trace((t) => {
      const a = nums(piles)
      need(a.length >= 2 && a.length <= 6 && a.every((x) => x >= 1), 'Give 2 to 6 piles, each at least 1.')
      const n = a.length
      const pre = [0]
      for (const x of a) pre.push(pre[pre.length - 1] + x)
      const cost = Array.from({ length: n }, () => Array(n).fill(0) as number[])
      const names = a.map((x, i) => `${i}:${x}`)
      const G = newIntervalGrid(t, 'cost', n, 'cost[i][j] = cheapest way to merge piles i … j into one', names, () => 0)
      for (let i = 0; i < n; i++) G.role(i, i, 'done')
      t.step('one', 'A single pile is already one pile: cost 0.', { i: '-', j: '-', k: '-', cost: 0 })
      for (let len = 2; len <= n; len++)
        for (let i = 0; i + len - 1 < n; i++) {
          const j = i + len - 1
          let best = Infinity, bk = i
          for (let k = i; k < j; k++) {
            const c = cost[i][k] + cost[k + 1][j]
            if (c < best) {
              best = c
              bk = k
            }
          }
          const sum = pre[j + 1] - pre[i]
          cost[i][j] = best + sum
          settleShorter(G, n, len, i)
          G.set(i, j, cost[i][j])
          G.role(i, bk, 'compare').arrow([i, bk], [i, j])
          G.role(bk + 1, j, 'compare').arrow([bk + 1, j], [i, j])
          G.role(i, j, 'active')
          t.step('merge', `Piles ${i}…${j}: the last merge joins ${i}…${bk} and ${bk + 1}…${j} (${cost[i][bk]} + ${cost[bk + 1][j]} to build them), and costs their total ${sum}. cost = ${cost[i][j]}.`, { i, j, k: bk, cost: cost[i][j] })
        }
      G.clear()
      dimLower(G, n)
      for (let i = 0; i < n; i++) for (let j = i; j < n; j++) G.role(i, j, 'done')
      t.step('done', `Merging all ${n} piles costs at least ${cost[0][n - 1]}. Greedy "merge the smallest neighbours first" can be beaten; the table tries every last merge.`, { i: 0, j: n - 1, k: '-', cost: cost[0][n - 1] })
    }),
}

/* ───────────────────────── 6. Burst balloons ───────────────────────── */

export const dp2Burst: Algorithm = {
  id: 'dp2-burst',
  title: 'Burst balloons: choose the last one',
  blurb: 'Bursting balloon k earns left × k × right with its current neighbours. Think of the LAST balloon k burst in (i … j): its neighbours are then the fixed walls i − 1 and j + 1.',
  legend: { active: 'the interval being worked out', compare: 'the two sides of its best last balloon', done: 'finished', dim: 'below the diagonal: not an interval' },
  inputs: [{ name: 'nums', label: 'Balloons', type: 'array', default: '3 1 5 8', maxLen: 6, min: 1, max: 9 }],
  random: () => ({ nums: Array.from({ length: rint(3, 5) }, () => rint(1, 9)).join(' ') }),
  code: {
    pseudo: `
a ← [1] + nums + [1]                      // walls worth 1
best[i][j] ← 0 when i > j                 // @start
for len from 1 to n
  for i from 1 to n − len + 1
    j ← i + len − 1
    best[i][j] ← max over k in [i, j] of
        best[i][k − 1] + a[i − 1]·a[k]·a[j + 1] + best[k + 1][j]   // @last
return best[1][n]                         // @done`,
    cpp: `
vector<int> a = {1}; a.insert(a.end(), nums.begin(), nums.end()); a.push_back(1);
vector<vector<long long>> best(n + 2, vector<long long>(n + 2, 0));   // @start
for (int len = 1; len <= n; len++)
    for (int i = 1; i + len - 1 <= n; i++) {
        int j = i + len - 1;
        for (int k = i; k <= j; k++)
            best[i][j] = max(best[i][j], best[i][k - 1] + (long long)a[i - 1] * a[k] * a[j + 1] + best[k + 1][j]);   // @last
    }
return best[1][n];                                  // @done`,
    java: `
int[] a = new int[n + 2]; a[0] = a[n + 1] = 1;
for (int i = 0; i < n; i++) a[i + 1] = nums[i];
long[][] best = new long[n + 2][n + 2];             // @start
for (int len = 1; len <= n; len++)
    for (int i = 1; i + len - 1 <= n; i++) {
        int j = i + len - 1;
        for (int k = i; k <= j; k++)
            best[i][j] = Math.max(best[i][j], best[i][k - 1] + (long) a[i - 1] * a[k] * a[j + 1] + best[k + 1][j]);   // @last
    }
return best[1][n];                                  // @done`,
    python: `
a = [1] + nums + [1]
best = [[0] * (n + 2) for _ in range(n + 2)]  # @start
for length in range(1, n + 1):
    for i in range(1, n - length + 2):
        j = i + length - 1
        best[i][j] = max(best[i][k - 1] + a[i - 1] * a[k] * a[j + 1] + best[k + 1][j]
                         for k in range(i, j + 1))   # @last
return best[1][n]                             # @done`,
    js: `
const a = [1, ...nums, 1];
const best = Array.from({ length: n + 2 }, () => new Array(n + 2).fill(0));   // @start
for (let len = 1; len <= n; len++)
  for (let i = 1; i + len - 1 <= n; i++) {
    const j = i + len - 1;
    for (let k = i; k <= j; k++)
      best[i][j] = Math.max(best[i][j], best[i][k - 1] + a[i - 1] * a[k] * a[j + 1] + best[k + 1][j]);   // @last
  }
return best[1][n];                                  // @done`,
    c: `
int a[66]; a[0] = a[n + 1] = 1;
for (int i = 0; i < n; i++) a[i + 1] = nums[i];
static long long best[66][66];                      // @start
for (int len = 1; len <= n; len++)
    for (int i = 1; i + len - 1 <= n; i++) {
        int j = i + len - 1;
        for (int k = i; k <= j; k++) {
            long long c = best[i][k - 1] + (long long)a[i - 1] * a[k] * a[j + 1] + best[k + 1][j];
            if (c > best[i][j]) best[i][j] = c;     // @last
        }
    }
return best[1][n];                                  // @done`,
  },
  run: ({ nums: input }) =>
    trace((t) => {
      const v = nums(input)
      need(v.length >= 1 && v.length <= 6 && v.every((x) => x >= 1), 'Give 1 to 6 balloons, each at least 1.')
      const n = v.length
      const a = [1, ...v, 1]
      const best = Array.from({ length: n + 2 }, () => Array(n + 2).fill(0) as number[])
      const names = v.map((x, i) => `${i + 1}:${x}`)
      const G = newIntervalGrid(t, 'best', n, 'best[i][j] = most coins from bursting balloons i … j (walls stay)', names)
      t.step('start', `Walls worth 1 stand at both ends: 1 | ${v.join(' ')} | 1. An empty interval earns 0.`, { i: '-', j: '-', k: '-', best: 0 })
      const at = (i: number, j: number) => (i > j ? 0 : best[i][j])
      for (let len = 1; len <= n; len++)
        for (let i = 1; i + len - 1 <= n; i++) {
          const j = i + len - 1
          let top = -1, bk = i
          for (let k = i; k <= j; k++) {
            const c = at(i, k - 1) + a[i - 1] * a[k] * a[j + 1] + at(k + 1, j)
            if (c > top) {
              top = c
              bk = k
            }
          }
          best[i][j] = top
          settleShorter(G, n, len, i - 1)
          G.set(i - 1, j - 1, top)
          if (bk > i) G.role(i - 1, bk - 2, 'compare').arrow([i - 1, bk - 2], [i - 1, j - 1])
          if (bk < j) G.role(bk, j - 1, 'compare').arrow([bk, j - 1], [i - 1, j - 1])
          G.role(i - 1, j - 1, 'active')
          t.step('last', `Balloons ${i}…${j}: burst ${a[bk]} (balloon ${bk}) last, between walls ${a[i - 1]} and ${a[j + 1]}: ${at(i, bk - 1)} + ${a[i - 1]}·${a[bk]}·${a[j + 1]} + ${at(bk + 1, j)} = ${top}.`, { i, j, k: bk, best: top })
        }
      G.clear()
      dimLower(G, n)
      for (let i = 0; i < n; i++) for (let j = i; j < n; j++) G.role(i, j, 'done')
      t.step('done', `Most coins: ${best[1][n]}. Choosing the FIRST balloon would leave neighbours that keep changing; choosing the LAST one splits the row into two independent sides.`, { i: 1, j: n, k: '-', best: best[1][n] })
    }),
}

export const algorithms2 = [dp2PalTable, dp2Lps, dp2PalCuts, dp2MatrixChain, dp2MergePiles, dp2Burst]
