import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/* Prefix sums, part 3: two dimensions — build, rectangle queries and rectangle updates. */

const matrix = (text: unknown, maxR = 4, maxC = 5) => {
  const rows = String(text ?? '')
    .split(';')
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => r.split(/[\s,]+/).map(Number))
  if (!rows.length) throw new Error('Write the matrix as rows separated by ";", e.g. "1 2; 3 4".')
  if (rows.some((r) => r.length !== rows[0].length)) throw new Error('Every row must have the same number of values.')
  if (rows.some((r) => r.some((x) => !Number.isInteger(x) || Math.abs(x) > 99))) throw new Error('Use whole numbers between −99 and 99.')
  if (rows.length > maxR || rows[0].length > maxC) throw new Error(`At most ${maxR} rows and ${maxC} columns.`)
  return rows
}
const randMatrix = (R: number, C: number) => Array.from({ length: R }, () => rarr(C, 0, 9).join(' ')).join('; ')
const labels = (n: number) => Array.from({ length: n }, (_, i) => String(i))

const prefix2d = (M: number[][]) => {
  const R = M.length
  const C = M[0].length
  const P = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0))
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]
  return P
}

/* ───────────────────────── Build a 2D prefix sum ───────────────────────── */

export const pre2dBuild: Algorithm = {
  id: 'pre-2d-build',
  title: '2D prefix sums: the box above-left of every cell',
  blurb: 'P[r + 1][c + 1] = M[r][c] + the box above + the box to the left − their overlap, which was added twice.',
  legend: { best: 'the new cell of M', compare: 'boxes added', removed: 'overlap subtracted', write: 'new prefix value' },
  inputs: [{ name: 'M', label: 'Matrix (rows separated by ;)', type: 'string', default: '3 0 1 4; 5 6 3 2; 1 2 0 1' }],
  random: () => ({ M: randMatrix(rint(2, 3), rint(3, 4)) }),
  code: {
    pseudo: `
P ← (R + 1) × (C + 1) zeros               // @init
for r ← 0 to R − 1
  for c ← 0 to C − 1
    P[r+1][c+1] ← M[r][c] + P[r][c+1] + P[r+1][c] − P[r][c]   // @cell
return P                                  // @done`,
    cpp: `
vector<vector<long long>> P(R + 1, vector<long long>(C + 1, 0));   // @init
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];   // @cell
return P;                                                          // @done`,
    java: `
long[][] P = new long[R + 1][C + 1];                               // @init
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];   // @cell
return P;                                                          // @done`,
    python: `
P = [[0] * (C + 1) for _ in range(R + 1)]          # @init
for r in range(R):
    for c in range(C):
        P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]   # @cell
return P                                           # @done`,
    js: `
const P = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0));   // @init
for (let r = 0; r < R; r++)
  for (let c = 0; c < C; c++)
    P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];   // @cell
return P;                                                          // @done`,
    c: `
static long long P[MAXR + 1][MAXC + 1];                            // @init
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        P[r + 1][c + 1] = M[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];   // @cell
/* P is ready */                                                   // @done`,
  },
  run: ({ M }) =>
    trace((t) => {
      const m = matrix(M)
      const R = m.length
      const C = m[0].length
      const Pv = prefix2d(m)
      const G = t.grid('M', m, { label: 'M', rowLabels: labels(R), colLabels: labels(C) })
      const shown: (number | string)[][] = Array.from({ length: R + 1 }, (_, r) => Array.from({ length: C + 1 }, (_, c) => (r === 0 || c === 0 ? 0 : '')))
      const P = t.grid('P', shown, { label: 'P (one extra row and column of zeros)', rowLabels: labels(R + 1), colLabels: labels(C + 1) })
      t.step('init', 'Row 0 and column 0 of P are zeros: the sum of an empty box. They save every edge case.')
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          G.clear().role(r, c, 'best')
          P.clear().role(r, c + 1, 'compare').role(r + 1, c, 'compare').role(r, c, 'removed').role(r + 1, c + 1, 'write')
          P.set(r + 1, c + 1, Pv[r + 1][c + 1])
          t.step('cell', `P[${r + 1}][${c + 1}] = M[${r}][${c}] + P[${r}][${c + 1}] + P[${r + 1}][${c}] − P[${r}][${c}] = ${m[r][c]} + ${Pv[r][c + 1]} + ${Pv[r + 1][c]} − ${Pv[r][c]} = ${Pv[r + 1][c + 1]}.`, { r, c, value: Pv[r + 1][c + 1] })
        }
      }
      G.clear()
      P.clear().role(R, C, 'found')
      t.step('done', `Built in ${R * C} steps of O(1). P[${R}][${C}] = ${Pv[R][C]} is the sum of the whole matrix.`, { total: Pv[R][C] })
    }),
}

/* ───────────────────────── Rectangle sum query ───────────────────────── */

const rects = (s: unknown, R: number, C: number, max = 3) => {
  const qs = String(s ?? '')
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => p.split(/[\s,]+/).map(Number))
  if (!qs.length || qs.length > max) throw new Error(`Give 1 to ${max} rectangles like "1 1 2 3".`)
  for (const q of qs) {
    if (q.length !== 4 || q.some((x) => !Number.isInteger(x))) throw new Error('Each rectangle is r1 c1 r2 c2.')
    const [r1, c1, r2, c2] = q
    if (!(0 <= r1 && r1 <= r2 && r2 < R && 0 <= c1 && c1 <= c2 && c2 < C)) throw new Error(`Each rectangle needs 0 ≤ r1 ≤ r2 < ${R} and 0 ≤ c1 ≤ c2 < ${C}.`)
  }
  return qs as [number, number, number, number][]
}
const randRect = (R: number, C: number) => {
  const r1 = rint(0, R - 1)
  const c1 = rint(0, C - 1)
  return `${r1} ${c1} ${rint(r1, R - 1)} ${rint(c1, C - 1)}`
}

export const pre2dQuery: Algorithm = {
  id: 'pre-2d-query',
  title: 'Rectangle sum in O(1): big box − strip above − strip left + corner',
  blurb: 'Four lookups answer any rectangle: inclusion–exclusion on the prefix boxes.',
  legend: { active: 'big box (add)', compare: 'boxes cut off (subtract)', best: 'corner added back', found: 'the rectangle' },
  inputs: [
    { name: 'M', label: 'Matrix (rows separated by ;)', type: 'string', default: '3 0 1 4 2; 5 6 3 2 1; 1 2 0 1 5; 4 1 0 1 7' },
    { name: 'q', label: 'Rectangles "r1 c1 r2 c2; …"', type: 'string', default: '1 1 2 3; 0 0 3 4; 2 0 3 2' },
  ],
  random: () => {
    const R = rint(3, 4)
    const C = rint(3, 5)
    return { M: randMatrix(R, C), q: [randRect(R, C), randRect(R, C)].join('; ') }
  },
  code: {
    pseudo: `
P ← 2D prefix sums of M                         // @build
for each rectangle (r1, c1, r2, c2)
  look up the four corners of P                 // @corners
  sum ← P[r2+1][c2+1] − P[r1][c2+1] − P[r2+1][c1] + P[r1][c1]   // @answer`,
    cpp: `
// P built as in the previous animation                       // @build
long long rect(int r1, int c1, int r2, int c2) {
    long long big = P[r2 + 1][c2 + 1], up = P[r1][c2 + 1],
              left = P[r2 + 1][c1], corner = P[r1][c1];       // @corners
    return big - up - left + corner;                          // @answer
}`,
    java: `
// P built as in the previous animation                       // @build
static long rect(int r1, int c1, int r2, int c2) {
    long big = P[r2 + 1][c2 + 1], up = P[r1][c2 + 1],
         left = P[r2 + 1][c1], corner = P[r1][c1];            // @corners
    return big - up - left + corner;                          // @answer
}`,
    python: `
# P built as in the previous animation                        # @build
def rect(r1, c1, r2, c2):
    big, up = P[r2 + 1][c2 + 1], P[r1][c2 + 1]
    left, corner = P[r2 + 1][c1], P[r1][c1]                   # @corners
    return big - up - left + corner                           # @answer`,
    js: `
// P built as in the previous animation                       // @build
function rect(r1, c1, r2, c2) {
  const big = P[r2 + 1][c2 + 1], up = P[r1][c2 + 1],
        left = P[r2 + 1][c1], corner = P[r1][c1];             // @corners
  return big - up - left + corner;                            // @answer
}`,
    c: `
/* P built as in the previous animation */                    // @build
long long rect(int r1, int c1, int r2, int c2) {
    long long big = P[r2 + 1][c2 + 1], up = P[r1][c2 + 1],
              left = P[r2 + 1][c1], corner = P[r1][c1];       // @corners
    return big - up - left + corner;                          // @answer
}`,
  },
  run: ({ M, q }) =>
    trace((t) => {
      const m = matrix(M)
      const R = m.length
      const C = m[0].length
      const qs = rects(q, R, C)
      const Pv = prefix2d(m)
      const G = t.grid('M', m, { label: 'M', rowLabels: labels(R), colLabels: labels(C) })
      const P = t.grid('P', Pv, { label: 'P (2D prefix sums)', rowLabels: labels(R + 1), colLabels: labels(C + 1) })
      t.step('build', 'P is built once, in O(R · C). Each P[r][c] is the sum of the box of M above and left of (r, c), not including row r or column c.')
      for (const [r1, c1, r2, c2] of qs) {
        G.clear()
        for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) G.role(r, c, 'found')
        P.clear().role(r2 + 1, c2 + 1, 'active').role(r1, c2 + 1, 'compare').role(r2 + 1, c1, 'compare').role(r1, c1, 'best')
        t.step('corners', `Rows ${r1}–${r2}, columns ${c1}–${c2}. Big box P[${r2 + 1}][${c2 + 1}] = ${Pv[r2 + 1][c2 + 1]}; strip above P[${r1}][${c2 + 1}] = ${Pv[r1][c2 + 1]}; strip left P[${r2 + 1}][${c1}] = ${Pv[r2 + 1][c1]}; corner P[${r1}][${c1}] = ${Pv[r1][c1]}, removed by both strips.`, { r1, c1, r2, c2 })
        const ans = Pv[r2 + 1][c2 + 1] - Pv[r1][c2 + 1] - Pv[r2 + 1][c1] + Pv[r1][c1]
        t.step('answer', `${Pv[r2 + 1][c2 + 1]} − ${Pv[r1][c2 + 1]} − ${Pv[r2 + 1][c1]} + ${Pv[r1][c1]} = ${ans}. Four lookups, whatever the size of the rectangle.`, { r1, c1, r2, c2, sum: ans })
      }
      G.clear()
      P.clear()
      t.step('answer', `${qs.length} rectangle${qs.length === 1 ? '' : 's'}, ${4 * qs.length} lookups.`)
    }),
}

/* ───────────────────────── 2D difference array ───────────────────────── */

export const pre2dDiff: Algorithm = {
  id: 'pre-2d-diff',
  title: '2D difference array: four corner writes per rectangle',
  blurb: '+v at the top-left, −v right of the top-right and below the bottom-left, +v at the far corner. A 2D prefix pass spreads it out.',
  legend: { write: '+v starts the change', compare: '−v stops it', best: '+v repairs the corner', active: 'cell being totalled' },
  inputs: [
    { name: 'size', label: 'Rows and columns', type: 'string', default: '4 5' },
    { name: 'u', label: 'Updates "r1 c1 r2 c2 v; …"', type: 'string', default: '0 1 2 3 2; 1 0 3 2 1' },
  ],
  random: () => {
    const R = rint(3, 4)
    const C = rint(3, 5)
    return { size: `${R} ${C}`, u: [randRect(R, C) + ` ${rint(1, 4)}`, randRect(R, C) + ` ${rint(1, 4)}`].join('; ') }
  },
  code: {
    pseudo: `
D ← (R + 1) × (C + 1) zeros
for each update (r1, c1, r2, c2, v)
  D[r1][c1] += v; D[r1][c2+1] −= v; D[r2+1][c1] −= v; D[r2+1][c2+1] += v   // @update
a ← 2D prefix sums of D (each cell: D + above + left − diagonal)          // @build
return a                                                                  // @done`,
    cpp: `
for (auto [r1, c1, r2, c2, v] : updates) {
    D[r1][c1] += v; D[r1][c2 + 1] -= v; D[r2 + 1][c1] -= v; D[r2 + 1][c2 + 1] += v;   // @update
}
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        a[r][c] = D[r][c] + (r ? a[r - 1][c] : 0) + (c ? a[r][c - 1] : 0) - (r && c ? a[r - 1][c - 1] : 0);   // @build
// a holds the final grid                                                   // @done`,
    java: `
for (int[] u : updates) {
    D[u[0]][u[1]] += u[4]; D[u[0]][u[3] + 1] -= u[4]; D[u[2] + 1][u[1]] -= u[4]; D[u[2] + 1][u[3] + 1] += u[4];   // @update
}
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        a[r][c] = D[r][c] + (r > 0 ? a[r - 1][c] : 0) + (c > 0 ? a[r][c - 1] : 0) - (r > 0 && c > 0 ? a[r - 1][c - 1] : 0);   // @build
// a holds the final grid                                                   // @done`,
    python: `
for r1, c1, r2, c2, v in updates:
    D[r1][c1] += v; D[r1][c2 + 1] -= v; D[r2 + 1][c1] -= v; D[r2 + 1][c2 + 1] += v   # @update
for r in range(R):
    for c in range(C):
        a[r][c] = D[r][c] + (a[r-1][c] if r else 0) + (a[r][c-1] if c else 0) - (a[r-1][c-1] if r and c else 0)   # @build
# a holds the final grid                                                    # @done`,
    js: `
for (const [r1, c1, r2, c2, v] of updates) {
  D[r1][c1] += v; D[r1][c2 + 1] -= v; D[r2 + 1][c1] -= v; D[r2 + 1][c2 + 1] += v;   // @update
}
for (let r = 0; r < R; r++)
  for (let c = 0; c < C; c++)
    a[r][c] = D[r][c] + (r ? a[r - 1][c] : 0) + (c ? a[r][c - 1] : 0) - (r && c ? a[r - 1][c - 1] : 0);   // @build
// a holds the final grid                                                   // @done`,
    c: `
for (int k = 0; k < m; k++) {
    D[R1[k]][C1[k]] += V[k]; D[R1[k]][C2[k] + 1] -= V[k]; D[R2[k] + 1][C1[k]] -= V[k]; D[R2[k] + 1][C2[k] + 1] += V[k];   // @update
}
for (int r = 0; r < R; r++)
    for (int c = 0; c < C; c++)
        a[r][c] = D[r][c] + (r ? a[r - 1][c] : 0) + (c ? a[r][c - 1] : 0) - (r && c ? a[r - 1][c - 1] : 0);   // @build
/* a holds the final grid */                                                // @done`,
  },
  run: ({ size, u }) =>
    trace((t) => {
      const sz = String(size ?? '').trim().split(/[\s,x×]+/).map(Number)
      if (sz.length !== 2 || sz.some((x) => !Number.isInteger(x) || x < 1) || sz[0] > 4 || sz[1] > 5) throw new Error('Give rows and columns, at most 4 and 5, e.g. "4 5".')
      const [R, C] = sz
      const us = String(u ?? '')
        .split(';')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => p.split(/[\s,]+/).map(Number))
      if (!us.length || us.length > 3) throw new Error('Give 1 to 3 updates like "0 1 2 3 2".')
      for (const x of us) {
        if (x.length !== 5 || x.some((y) => !Number.isInteger(y))) throw new Error('Each update is r1 c1 r2 c2 v.')
        const [r1, c1, r2, c2, v] = x
        if (!(0 <= r1 && r1 <= r2 && r2 < R && 0 <= c1 && c1 <= c2 && c2 < C)) throw new Error(`Each update needs 0 ≤ r1 ≤ r2 < ${R} and 0 ≤ c1 ≤ c2 < ${C}.`)
        if (Math.abs(v) > 9) throw new Error('Keep v between −9 and 9.')
      }
      const Dv = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0))
      const D = t.grid('D', Dv.map((r) => [...r]), { label: 'D (difference grid)', rowLabels: labels(R + 1), colLabels: labels(C + 1) })
      const av: (number | string)[][] = Array.from({ length: R }, () => new Array(C).fill(''))
      const A = t.grid('a', av.map((r) => [...r]), { label: 'a (final grid)', rowLabels: labels(R), colLabels: labels(C) })
      for (const [r1, c1, r2, c2, v] of us) {
        Dv[r1][c1] += v
        Dv[r1][c2 + 1] -= v
        Dv[r2 + 1][c1] -= v
        Dv[r2 + 1][c2 + 1] += v
        D.clear()
        for (const [r, c] of [[r1, c1], [r1, c2 + 1], [r2 + 1, c1], [r2 + 1, c2 + 1]]) D.set(r, c, Dv[r][c])
        D.role(r1, c1, 'write').role(r1, c2 + 1, 'compare').role(r2 + 1, c1, 'compare').role(r2 + 1, c2 + 1, 'best')
        t.step('update', `Add ${v} to rows ${r1}–${r2}, columns ${c1}–${c2}: +${v} at (${r1},${c1}), −${v} at (${r1},${c2 + 1}) and (${r2 + 1},${c1}), +${v} at (${r2 + 1},${c2 + 1}) because that corner was subtracted twice.`, { r1, c1, r2, c2, v })
      }
      const a: number[][] = Array.from({ length: R }, () => new Array(C).fill(0))
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          const up = r ? a[r - 1][c] : 0
          const left = c ? a[r][c - 1] : 0
          const diag = r && c ? a[r - 1][c - 1] : 0
          a[r][c] = Dv[r][c] + up + left - diag
          D.clear().role(r, c, 'compare')
          A.clear().role(r, c, 'active').set(r, c, a[r][c])
          t.step('build', `a[${r}][${c}] = D[${r}][${c}] + above + left − diagonal = ${Dv[r][c]} + ${up} + ${left} − ${diag} = ${a[r][c]}.`, { r, c, value: a[r][c] })
        }
      }
      D.clear()
      A.clear()
      t.step('done', `Each rectangle cost 4 writes; one ${R} × ${C} prefix pass gave the final grid.`)
    }),
}

export const algorithms3 = [pre2dBuild, pre2dQuery, pre2dDiff]
