import { trace, type TGrid, type Tracer } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Dynamic programming II, part 1: DP on two strings. LCS (the table and the
 * walk back), the longest common substring, edit distance (the table and the
 * operations) and wildcard matching. The cell being worked out is current;
 * the cells it reads are compared (at most two); finished cells settle.
 */

export const DOT = '·'
export const need = (ok: boolean, msg: string) => {
  if (!ok) throw new Error(msg)
}
const LETTERS = 'ABCD'
const word = (n: number, alpha = LETTERS) => Array.from({ length: n }, () => alpha[rint(0, alpha.length - 1)]).join('')
const clean = (s: unknown, max: number, what: string) => {
  const v = String(s ?? '').trim()
  need(v.length >= 1 && v.length <= max && !/\s/.test(v), `${what}: 1 to ${max} characters, no spaces.`)
  return v
}

/** An (n + 1) × (m + 1) table over two strings; row and column 0 stand for the empty prefix. */
function pairGrid(t: Tracer, id: string, a: string, b: string, label: string, first: (i: number, j: number) => string | number) {
  return t.grid(
    id,
    Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 || j === 0 ? first(i, j) : DOT))),
    { label, rowLabels: ['∅', ...a], colLabels: ['∅', ...b] },
  )
}

/** Every cell filled before (i, j) in row order, plus row and column 0, settles. */
function settleBefore(G: TGrid, n: number, m: number, i: number, j: number) {
  G.clear()
  for (let r = 0; r <= n; r++)
    for (let c = 0; c <= m; c++) if (r === 0 || c === 0 || r < i || (r === i && c < j)) G.role(r, c, 'done')
}

/* ───────────────────────── 1. LCS: the table ───────────────────────── */

function lcsTable(a: string, b: string) {
  const L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0) as number[])
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      L[i][j] = a[i - 1] === b[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1])
  return L
}

export const dp2LcsTable: Algorithm = {
  id: 'dp2-lcs-table',
  title: 'Longest common subsequence: match, or drop a letter',
  blurb: 'L[i][j] = LCS of the first i letters of A and the first j letters of B. Equal last letters: 1 + the diagonal. Otherwise the better of dropping one letter.',
  legend: { active: 'the cell being worked out', compare: 'the cells it reads', done: 'finished' },
  inputs: [
    { name: 'a', label: 'String A', type: 'string', default: 'ABCBD' },
    { name: 'b', label: 'String B', type: 'string', default: 'BDCB' },
  ],
  random: () => ({ a: word(rint(4, 6)), b: word(rint(3, 5)) }),
  code: {
    pseudo: `
L[i][0] ← 0; L[0][j] ← 0                 // @base
for i from 1 to n
  for j from 1 to m
    if A[i] = B[j]
      L[i][j] ← L[i − 1][j − 1] + 1       // @match
    else
      L[i][j] ← max(L[i − 1][j], L[i][j − 1])   // @drop
return L[n][m]                            // @done`,
    cpp: `
vector<vector<int>> L(n + 1, vector<int>(m + 1, 0));   // @base
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        if (A[i - 1] == B[j - 1])
            L[i][j] = L[i - 1][j - 1] + 1;              // @match
        else
            L[i][j] = max(L[i - 1][j], L[i][j - 1]);    // @drop
return L[n][m];                                     // @done`,
    java: `
int[][] L = new int[n + 1][m + 1];                  // @base
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        if (A.charAt(i - 1) == B.charAt(j - 1))
            L[i][j] = L[i - 1][j - 1] + 1;              // @match
        else
            L[i][j] = Math.max(L[i - 1][j], L[i][j - 1]);   // @drop
return L[n][m];                                     // @done`,
    python: `
L = [[0] * (m + 1) for _ in range(n + 1)]     # @base
for i in range(1, n + 1):
    for j in range(1, m + 1):
        if A[i - 1] == B[j - 1]:
            L[i][j] = L[i - 1][j - 1] + 1     # @match
        else:
            L[i][j] = max(L[i - 1][j], L[i][j - 1])   # @drop
return L[n][m]                                # @done`,
    js: `
const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));   // @base
for (let i = 1; i <= n; i++)
  for (let j = 1; j <= m; j++)
    if (A[i - 1] === B[j - 1])
      L[i][j] = L[i - 1][j - 1] + 1;                  // @match
    else
      L[i][j] = Math.max(L[i - 1][j], L[i][j - 1]);   // @drop
return L[n][m];                                     // @done`,
    c: `
static int L[64][64];                               // @base
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        if (A[i - 1] == B[j - 1])
            L[i][j] = L[i - 1][j - 1] + 1;              // @match
        else
            L[i][j] = L[i - 1][j] > L[i][j - 1] ? L[i - 1][j] : L[i][j - 1];   // @drop
return L[n][m];                                     // @done`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = clean(a, 7, 'String A')
      const B = clean(b, 7, 'String B')
      const n = A.length, m = B.length
      const L = lcsTable(A, B)
      const G = pairGrid(t, 'L', A, B, 'L[i][j] = LCS length of A[1..i] and B[1..j]', () => 0)
      settleBefore(G, n, m, 1, 1)
      t.step('base', 'Row and column ∅: one string is empty, so the common part is empty. L = 0.', { i: 0, j: 0, 'A[i]': '-', 'B[j]': '-' })
      for (let i = 1; i <= n; i++)
        for (let j = 1; j <= m; j++) {
          G.set(i, j, L[i][j])
          settleBefore(G, n, m, i, j)
          if (A[i - 1] === B[j - 1]) {
            G.role(i - 1, j - 1, 'compare').arrow([i - 1, j - 1], [i, j])
            G.role(i, j, 'active')
            t.step('match', `${A[i - 1]} = ${B[j - 1]}: this letter joins the common part. L = 1 + diagonal ${L[i - 1][j - 1]} = ${L[i][j]}.`, { i, j, 'A[i]': A[i - 1], 'B[j]': B[j - 1] })
          } else {
            G.role(i - 1, j, 'compare').arrow([i - 1, j], [i, j])
            G.role(i, j - 1, 'compare').arrow([i, j - 1], [i, j])
            G.role(i, j, 'active')
            t.step('drop', `${A[i - 1]} ≠ ${B[j - 1]}: one of them is not used. Drop ${A[i - 1]} (above, ${L[i - 1][j]}) or drop ${B[j - 1]} (left, ${L[i][j - 1]}): keep ${L[i][j]}.`, { i, j, 'A[i]': A[i - 1], 'B[j]': B[j - 1] })
          }
        }
      G.clear()
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) G.role(i, j, 'done')
      t.step('done', `The corner holds the answer: the longest common subsequence has length ${L[n][m]}.`, { i: n, j: m, 'A[i]': '-', 'B[j]': '-' })
    }),
}

/* ───────────────────────── 2. LCS: walk back to read the letters ───────────────────────── */

export const dp2LcsWalk: Algorithm = {
  id: 'dp2-lcs-walk',
  title: 'Rebuild the LCS by walking back',
  blurb: 'Start at the corner. Equal letters: take the letter and go diagonally. Otherwise step to the neighbour the value came from.',
  legend: { active: 'where the walk is', done: 'the walk so far', dim: 'not on the walk' },
  inputs: [
    { name: 'a', label: 'String A', type: 'string', default: 'ABCBD' },
    { name: 'b', label: 'String B', type: 'string', default: 'BDCB' },
  ],
  random: () => ({ a: word(rint(4, 6)), b: word(rint(3, 5)) }),
  code: {
    pseudo: `
i ← n; j ← m; out ← empty                 // @start
while i > 0 and j > 0
  if A[i] = B[j]
    out.add(A[i]); i ← i − 1; j ← j − 1   // @take
  else if L[i − 1][j] ≥ L[i][j − 1]
    i ← i − 1                             // @up
  else
    j ← j − 1                             // @left
return reverse(out)                       // @done`,
    cpp: `
int i = n, j = m; string out;                       // @start
while (i > 0 && j > 0) {
    if (A[i - 1] == B[j - 1]) { out += A[i - 1]; i--; j--; }   // @take
    else if (L[i - 1][j] >= L[i][j - 1]) i--;       // @up
    else j--;                                       // @left
}
reverse(out.begin(), out.end());
return out;                                         // @done`,
    java: `
int i = n, j = m; StringBuilder out = new StringBuilder();   // @start
while (i > 0 && j > 0) {
    if (A.charAt(i - 1) == B.charAt(j - 1)) { out.append(A.charAt(i - 1)); i--; j--; }   // @take
    else if (L[i - 1][j] >= L[i][j - 1]) i--;       // @up
    else j--;                                       // @left
}
return out.reverse().toString();                    // @done`,
    python: `
i, j, out = n, m, []                          # @start
while i > 0 and j > 0:
    if A[i - 1] == B[j - 1]:
        out.append(A[i - 1]); i -= 1; j -= 1  # @take
    elif L[i - 1][j] >= L[i][j - 1]:
        i -= 1                                # @up
    else:
        j -= 1                                # @left
return ''.join(reversed(out))                 # @done`,
    js: `
let i = n, j = m; const out = [];                   // @start
while (i > 0 && j > 0) {
  if (A[i - 1] === B[j - 1]) { out.push(A[i - 1]); i--; j--; }   // @take
  else if (L[i - 1][j] >= L[i][j - 1]) i--;         // @up
  else j--;                                         // @left
}
return out.reverse().join('');                      // @done`,
    c: `
int i = n, j = m, k = 0; char out[64];              // @start
while (i > 0 && j > 0) {
    if (A[i - 1] == B[j - 1]) { out[k++] = A[i - 1]; i--; j--; }   // @take
    else if (L[i - 1][j] >= L[i][j - 1]) i--;       // @up
    else j--;                                       // @left
}
out[k] = 0;                                         /* then reverse out */
return out;                                         // @done`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = clean(a, 7, 'String A')
      const B = clean(b, 7, 'String B')
      const n = A.length, m = B.length
      const L = lcsTable(A, B)
      const G = t.grid('L', L.map((row) => [...row]), { label: 'L[i][j], already filled', rowLabels: ['∅', ...A], colLabels: ['∅', ...B] })
      const Out = t.array('out', [], { label: 'letters taken (read backwards)' })
      for (let r = 0; r <= n; r++) for (let c = 0; c <= m; c++) G.role(r, c, 'dim')
      let i = n, j = m
      G.role(i, j, 'active')
      t.step('start', `Start at the corner: L = ${L[n][m]} letters to find.`, { i, j, taken: '' })
      const taken: string[] = []
      while (i > 0 && j > 0) {
        G.role(i, j, 'done')
        let id: 'take' | 'up' | 'left'
        let note: string
        if (A[i - 1] === B[j - 1]) {
          taken.push(A[i - 1])
          Out.push(A[i - 1])
          note = `${A[i - 1]} = ${B[j - 1]}: this letter is in the LCS. Take it and go diagonally.`
          id = 'take'
          i--
          j--
        } else if (L[i - 1][j] >= L[i][j - 1]) {
          note = `${A[i - 1]} ≠ ${B[j - 1]}: the value ${L[i][j]} came from above (${L[i - 1][j]}). Go up.`
          id = 'up'
          i--
        } else {
          note = `${A[i - 1]} ≠ ${B[j - 1]}: the value ${L[i][j]} came from the left (${L[i][j - 1]}). Go left.`
          id = 'left'
          j--
        }
        G.role(i, j, 'active')
        t.step(id, note, { i, j, taken: taken.join('') })
      }
      G.role(i, j, 'done')
      const lcs = [...taken].reverse().join('')
      t.step('done', `Edge reached. Read the taken letters backwards: "${lcs || '(empty)'}", length ${L[n][m]}.`, { i, j, taken: taken.join('') })
    }),
}

/* ───────────────────────── 3. Longest common substring ───────────────────────── */

export const dp2Substring: Algorithm = {
  id: 'dp2-lcsubstring',
  title: 'Longest common substring: a run must not break',
  blurb: 'S[i][j] = length of the common run ending exactly at A[i] and B[j]. Equal: 1 + diagonal. Different: the run breaks, 0. The answer is the largest cell.',
  legend: { active: 'the cell being worked out', compare: 'the diagonal it extends, and the best cell so far', done: 'finished' },
  inputs: [
    { name: 'a', label: 'String A', type: 'string', default: 'ABABC' },
    { name: 'b', label: 'String B', type: 'string', default: 'BABCA' },
  ],
  random: () => ({ a: word(rint(4, 6), 'ABC'), b: word(rint(4, 6), 'ABC') }),
  code: {
    pseudo: `
S[i][0] ← 0; S[0][j] ← 0; best ← 0       // @base
for i from 1 to n
  for j from 1 to m
    if A[i] = B[j]
      S[i][j] ← S[i − 1][j − 1] + 1       // @extend
      best ← max(best, S[i][j])
    else
      S[i][j] ← 0                         // @break
return best                               // @done`,
    cpp: `
vector<vector<int>> S(n + 1, vector<int>(m + 1, 0)); int best = 0;   // @base
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        if (A[i - 1] == B[j - 1]) {
            S[i][j] = S[i - 1][j - 1] + 1;              // @extend
            best = max(best, S[i][j]);
        } else S[i][j] = 0;                             // @break
return best;                                        // @done`,
    java: `
int[][] S = new int[n + 1][m + 1]; int best = 0;    // @base
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        if (A.charAt(i - 1) == B.charAt(j - 1)) {
            S[i][j] = S[i - 1][j - 1] + 1;              // @extend
            best = Math.max(best, S[i][j]);
        } else S[i][j] = 0;                             // @break
return best;                                        // @done`,
    python: `
S = [[0] * (m + 1) for _ in range(n + 1)]; best = 0   # @base
for i in range(1, n + 1):
    for j in range(1, m + 1):
        if A[i - 1] == B[j - 1]:
            S[i][j] = S[i - 1][j - 1] + 1     # @extend
            best = max(best, S[i][j])
        else:
            S[i][j] = 0                       # @break
return best                                   # @done`,
    js: `
const S = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)); let best = 0;   // @base
for (let i = 1; i <= n; i++)
  for (let j = 1; j <= m; j++)
    if (A[i - 1] === B[j - 1]) {
      S[i][j] = S[i - 1][j - 1] + 1;                  // @extend
      best = Math.max(best, S[i][j]);
    } else S[i][j] = 0;                               // @break
return best;                                        // @done`,
    c: `
static int S[64][64]; int best = 0;                 // @base
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        if (A[i - 1] == B[j - 1]) {
            S[i][j] = S[i - 1][j - 1] + 1;              // @extend
            if (S[i][j] > best) best = S[i][j];
        } else S[i][j] = 0;                             // @break
return best;                                        // @done`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = clean(a, 7, 'String A')
      const B = clean(b, 7, 'String B')
      const n = A.length, m = B.length
      const S = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0) as number[])
      const G = pairGrid(t, 'S', A, B, 'S[i][j] = common run ending at A[i] and B[j]', () => 0)
      settleBefore(G, n, m, 1, 1)
      t.step('base', 'Row and column ∅: no letters, no run. S = 0. best = 0.', { i: 0, j: 0, best: 0 })
      let best = 0, bi = 0, bj = 0
      for (let i = 1; i <= n; i++)
        for (let j = 1; j <= m; j++) {
          settleBefore(G, n, m, i, j)
          if (A[i - 1] === B[j - 1]) {
            S[i][j] = S[i - 1][j - 1] + 1
            G.set(i, j, S[i][j])
            G.role(i - 1, j - 1, 'compare').arrow([i - 1, j - 1], [i, j])
            const grew = S[i][j] > best
            if (grew) {
              best = S[i][j]
              bi = i
              bj = j
            } else if (bi > 0 && (bi !== i - 1 || bj !== j - 1)) G.role(bi, bj, 'compare')
            G.role(i, j, 'active')
            t.step('extend', `${A[i - 1]} = ${B[j - 1]}: the run on the diagonal grows to ${S[i][j]}.${grew ? ` New best: ${best} ("${A.slice(i - best, i)}").` : ''}`, { i, j, best })
          } else {
            G.set(i, j, 0)
            if (bi > 0) G.role(bi, bj, 'compare')
            G.role(i, j, 'active')
            t.step('break', `${A[i - 1]} ≠ ${B[j - 1]}: a substring cannot skip letters, so the run breaks. S = 0.`, { i, j, best })
          }
        }
      G.clear()
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) G.role(i, j, 'dim')
      for (let k = 0; k < best; k++) G.role(bi - k, bj - k, 'done')
      t.step('done', best ? `The largest cell is ${best}: the common substring "${A.slice(bi - best, bi)}" ends at A[${bi}], B[${bj}].` : 'No letter is shared: the answer is 0.', { i: bi, j: bj, best })
    }),
}

/* ───────────────────────── 4. Edit distance: the table ───────────────────────── */

function editTable(a: string, b: string) {
  const D = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)))
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      D[i][j] = a[i - 1] === b[j - 1] ? D[i - 1][j - 1] : 1 + Math.min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1])
  return D
}

export const dp2EditTable: Algorithm = {
  id: 'dp2-edit-table',
  title: 'Edit distance: keep, delete, insert or replace',
  blurb: 'D[i][j] = fewest edits to turn the first i letters of A into the first j letters of B. Equal last letters cost nothing; otherwise pay 1 for the cheapest of three edits.',
  legend: { active: 'the cell being worked out', compare: 'the cell the cheapest edit comes from', done: 'finished' },
  inputs: [
    { name: 'a', label: 'From', type: 'string', default: 'horse' },
    { name: 'b', label: 'To', type: 'string', default: 'ros' },
  ],
  random: () => ({ a: word(rint(3, 6), 'abcd'), b: word(rint(3, 5), 'abcd') }),
  code: {
    pseudo: `
D[i][0] ← i; D[0][j] ← j                 // @base
for i from 1 to n
  for j from 1 to m
    if A[i] = B[j]
      D[i][j] ← D[i − 1][j − 1]           // @keep
    else
      D[i][j] ← 1 + min(D[i − 1][j],      // delete A[i]
                        D[i][j − 1],      // insert B[j]
                        D[i − 1][j − 1])  // @edit
return D[n][m]                            // @done`,
    cpp: `
vector<vector<int>> D(n + 1, vector<int>(m + 1));
for (int i = 0; i <= n; i++) D[i][0] = i;
for (int j = 0; j <= m; j++) D[0][j] = j;           // @base
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        if (A[i - 1] == B[j - 1]) D[i][j] = D[i - 1][j - 1];   // @keep
        else D[i][j] = 1 + min({D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]});   // @edit
return D[n][m];                                     // @done`,
    java: `
int[][] D = new int[n + 1][m + 1];
for (int i = 0; i <= n; i++) D[i][0] = i;
for (int j = 0; j <= m; j++) D[0][j] = j;           // @base
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        if (A.charAt(i - 1) == B.charAt(j - 1)) D[i][j] = D[i - 1][j - 1];   // @keep
        else D[i][j] = 1 + Math.min(D[i - 1][j], Math.min(D[i][j - 1], D[i - 1][j - 1]));   // @edit
return D[n][m];                                     // @done`,
    python: `
D = [[i if j == 0 else j if i == 0 else 0 for j in range(m + 1)] for i in range(n + 1)]   # @base
for i in range(1, n + 1):
    for j in range(1, m + 1):
        if A[i - 1] == B[j - 1]:
            D[i][j] = D[i - 1][j - 1]         # @keep
        else:
            D[i][j] = 1 + min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1])   # @edit
return D[n][m]                                # @done`,
    js: `
const D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));   // @base
for (let i = 1; i <= n; i++)
  for (let j = 1; j <= m; j++)
    if (A[i - 1] === B[j - 1]) D[i][j] = D[i - 1][j - 1];   // @keep
    else D[i][j] = 1 + Math.min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]);   // @edit
return D[n][m];                                     // @done`,
    c: `
static int D[64][64];
for (int i = 0; i <= n; i++) D[i][0] = i;
for (int j = 0; j <= m; j++) D[0][j] = j;           // @base
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        if (A[i - 1] == B[j - 1]) D[i][j] = D[i - 1][j - 1];   // @keep
        else D[i][j] = 1 + min3(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]);   // @edit
return D[n][m];                                     // @done`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = clean(a, 7, 'From')
      const B = clean(b, 7, 'To')
      const n = A.length, m = B.length
      const D = editTable(A, B)
      const G = pairGrid(t, 'D', A, B, 'D[i][j] = fewest edits from A[1..i] to B[1..j]', (i, j) => (i === 0 ? j : i))
      settleBefore(G, n, m, 1, 1)
      t.step('base', 'Row ∅: build B[1..j] from nothing with j inserts. Column ∅: delete all i letters of A.', { i: 0, j: 0, edit: '-' })
      for (let i = 1; i <= n; i++)
        for (let j = 1; j <= m; j++) {
          G.set(i, j, D[i][j])
          settleBefore(G, n, m, i, j)
          if (A[i - 1] === B[j - 1]) {
            G.role(i - 1, j - 1, 'compare').arrow([i - 1, j - 1], [i, j])
            G.role(i, j, 'active')
            t.step('keep', `${A[i - 1]} = ${B[j - 1]}: keep it for free. D = diagonal ${D[i - 1][j - 1]}.`, { i, j, edit: 'keep' })
          } else {
            const del = D[i - 1][j], ins = D[i][j - 1], rep = D[i - 1][j - 1]
            const best = Math.min(del, ins, rep)
            const from: [number, number] = rep === best ? [i - 1, j - 1] : del === best ? [i - 1, j] : [i, j - 1]
            const name = rep === best ? `replace ${A[i - 1]}→${B[j - 1]}` : del === best ? `delete ${A[i - 1]}` : `insert ${B[j - 1]}`
            G.arrow([i - 1, j], [i, j])
            G.arrow([i, j - 1], [i, j])
            G.arrow([i - 1, j - 1], [i, j])
            G.role(from[0], from[1], 'compare')
            G.role(i, j, 'active')
            t.step('edit', `${A[i - 1]} ≠ ${B[j - 1]}: delete → 1 + ${del}, insert → 1 + ${ins}, replace → 1 + ${rep}. Cheapest: ${name}, D = ${D[i][j]}.`, { i, j, edit: name })
          }
        }
      G.clear()
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) G.role(i, j, 'done')
      t.step('done', `"${A}" becomes "${B}" in ${D[n][m]} edit${D[n][m] === 1 ? '' : 's'}: the corner of the table.`, { i: n, j: m, edit: '-' })
    }),
}

/* ───────────────────────── 5. Edit distance: which edits ───────────────────────── */

export const dp2EditWalk: Algorithm = {
  id: 'dp2-edit-walk',
  title: 'Read the edits off the table',
  blurb: 'From the corner, step to the cell the value came from: diagonal with equal letters is a keep, diagonal otherwise a replace, up a delete, left an insert.',
  legend: { active: 'where the walk is', done: 'the walk so far', dim: 'not on the walk' },
  inputs: [
    { name: 'a', label: 'From', type: 'string', default: 'horse' },
    { name: 'b', label: 'To', type: 'string', default: 'ros' },
  ],
  random: () => ({ a: word(rint(3, 6), 'abcd'), b: word(rint(3, 5), 'abcd') }),
  code: {
    pseudo: `
i ← n; j ← m                              // @start
while i > 0 or j > 0
  if i > 0 and j > 0 and A[i] = B[j] and D[i][j] = D[i − 1][j − 1]
    keep A[i]; i, j ← i − 1, j − 1        // @keep
  else if i > 0 and j > 0 and D[i][j] = D[i − 1][j − 1] + 1
    replace A[i] by B[j]; i, j ← i − 1, j − 1   // @replace
  else if i > 0 and D[i][j] = D[i − 1][j] + 1
    delete A[i]; i ← i − 1                // @delete
  else
    insert B[j]; j ← j − 1                // @insert
                                          // @done`,
    cpp: `
int i = n, j = m; vector<string> ops;               // @start
while (i > 0 || j > 0) {
    if (i && j && A[i - 1] == B[j - 1] && D[i][j] == D[i - 1][j - 1]) { i--; j--; }   // @keep
    else if (i && j && D[i][j] == D[i - 1][j - 1] + 1) { ops.push_back("replace"); i--; j--; }   // @replace
    else if (i && D[i][j] == D[i - 1][j] + 1) { ops.push_back("delete"); i--; }   // @delete
    else { ops.push_back("insert"); j--; }          // @insert
}                                                   // @done`,
    java: `
int i = n, j = m; List<String> ops = new ArrayList<>();   // @start
while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && A.charAt(i - 1) == B.charAt(j - 1) && D[i][j] == D[i - 1][j - 1]) { i--; j--; }   // @keep
    else if (i > 0 && j > 0 && D[i][j] == D[i - 1][j - 1] + 1) { ops.add("replace"); i--; j--; }   // @replace
    else if (i > 0 && D[i][j] == D[i - 1][j] + 1) { ops.add("delete"); i--; }   // @delete
    else { ops.add("insert"); j--; }                // @insert
}                                                   // @done`,
    python: `
i, j, ops = n, m, []                          # @start
while i > 0 or j > 0:
    if i and j and A[i - 1] == B[j - 1] and D[i][j] == D[i - 1][j - 1]:
        i, j = i - 1, j - 1                   # @keep
    elif i and j and D[i][j] == D[i - 1][j - 1] + 1:
        ops.append('replace'); i, j = i - 1, j - 1   # @replace
    elif i and D[i][j] == D[i - 1][j] + 1:
        ops.append('delete'); i -= 1          # @delete
    else:
        ops.append('insert'); j -= 1          # @insert
                                              # @done`,
    js: `
let i = n, j = m; const ops = [];                   // @start
while (i > 0 || j > 0) {
  if (i && j && A[i - 1] === B[j - 1] && D[i][j] === D[i - 1][j - 1]) { i--; j--; }   // @keep
  else if (i && j && D[i][j] === D[i - 1][j - 1] + 1) { ops.push('replace'); i--; j--; }   // @replace
  else if (i && D[i][j] === D[i - 1][j] + 1) { ops.push('delete'); i--; }   // @delete
  else { ops.push('insert'); j--; }                 // @insert
}                                                   // @done`,
    c: `
int i = n, j = m;                                   // @start
while (i > 0 || j > 0) {
    if (i && j && A[i - 1] == B[j - 1] && D[i][j] == D[i - 1][j - 1]) { i--; j--; }   // @keep
    else if (i && j && D[i][j] == D[i - 1][j - 1] + 1) { puts("replace"); i--; j--; }   // @replace
    else if (i && D[i][j] == D[i - 1][j] + 1) { puts("delete"); i--; }   // @delete
    else { puts("insert"); j--; }                   // @insert
}                                                   // @done`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = clean(a, 7, 'From')
      const B = clean(b, 7, 'To')
      const n = A.length, m = B.length
      const D = editTable(A, B)
      const G = t.grid('D', D.map((row) => [...row]), { label: 'D[i][j], already filled', rowLabels: ['∅', ...A], colLabels: ['∅', ...B] })
      const Ops = t.array('ops', [], { label: 'edits found (last one first)' })
      for (let r = 0; r <= n; r++) for (let c = 0; c <= m; c++) G.role(r, c, 'dim')
      let i = n, j = m
      G.role(i, j, 'active')
      t.step('start', `Start at the corner: ${D[n][m]} edits to explain.`, { i, j, op: '-' })
      while (i > 0 || j > 0) {
        G.role(i, j, 'done')
        let id: 'keep' | 'replace' | 'delete' | 'insert'
        let op: string
        if (i && j && A[i - 1] === B[j - 1] && D[i][j] === D[i - 1][j - 1]) {
          id = 'keep'
          op = `keep ${A[i - 1]}`
          i--
          j--
        } else if (i && j && D[i][j] === D[i - 1][j - 1] + 1) {
          id = 'replace'
          op = `${A[i - 1]}→${B[j - 1]}`
          Ops.push(op)
          i--
          j--
        } else if (i && D[i][j] === D[i - 1][j] + 1) {
          id = 'delete'
          op = `−${A[i - 1]}`
          Ops.push(op)
          i--
        } else {
          id = 'insert'
          op = `+${B[j - 1]}`
          Ops.push(op)
          j--
        }
        G.role(i, j, 'active')
        const said = { keep: 'same letter, free: go diagonally', replace: 'one more than the diagonal: replace', delete: 'one more than the cell above: delete', insert: 'one more than the cell on the left: insert' }[id]
        t.step(id, `${said} (${op}).`, { i, j, op })
      }
      G.role(0, 0, 'done')
      t.step('done', `Back at the start: ${D[n][m]} edit${D[n][m] === 1 ? '' : 's'}, listed last first. Done in the other order they turn "${A}" into "${B}".`, { i: 0, j: 0, op: '-' })
    }),
}

/* ───────────────────────── 6. Wildcard matching ───────────────────────── */

export const dp2Wildcard: Algorithm = {
  id: 'dp2-wildcard',
  title: 'Wildcards: ? is one letter, * is any run',
  blurb: 'M[i][j] = do the first i pattern characters match the first j text letters? A * either matches nothing (from above) or eats one more letter (from the left).',
  legend: { active: 'the cell being worked out', compare: 'the cells it reads', done: 'finished' },
  inputs: [
    { name: 'p', label: 'Pattern', type: 'string', default: 'a*?c' },
    { name: 's', label: 'Text', type: 'string', default: 'abbc' },
  ],
  random: () => ({ p: ['a*?c', '*b?', '?*a', 'a?*', '*a*b'][rint(0, 4)], s: word(rint(3, 5), 'abc') }),
  code: {
    pseudo: `
M[0][0] ← true; M[0][j] ← false           // @base
for i from 1 to n
  M[i][0] ← M[i − 1][0] and P[i] = '*'
  for j from 1 to m
    if P[i] = '*'
      M[i][j] ← M[i − 1][j] or M[i][j − 1]   // @star
    else if P[i] = '?' or P[i] = S[j]
      M[i][j] ← M[i − 1][j − 1]           // @one
    else
      M[i][j] ← false                     // @no
return M[n][m]                            // @done`,
    cpp: `
vector<vector<char>> M(n + 1, vector<char>(m + 1, 0)); M[0][0] = 1;   // @base
for (int i = 1; i <= n; i++) {
    M[i][0] = M[i - 1][0] && P[i - 1] == '*';
    for (int j = 1; j <= m; j++)
        if (P[i - 1] == '*') M[i][j] = M[i - 1][j] || M[i][j - 1];   // @star
        else if (P[i - 1] == '?' || P[i - 1] == S[j - 1]) M[i][j] = M[i - 1][j - 1];   // @one
        else M[i][j] = 0;                           // @no
}
return M[n][m];                                     // @done`,
    java: `
boolean[][] M = new boolean[n + 1][m + 1]; M[0][0] = true;   // @base
for (int i = 1; i <= n; i++) {
    M[i][0] = M[i - 1][0] && P.charAt(i - 1) == '*';
    for (int j = 1; j <= m; j++)
        if (P.charAt(i - 1) == '*') M[i][j] = M[i - 1][j] || M[i][j - 1];   // @star
        else if (P.charAt(i - 1) == '?' || P.charAt(i - 1) == S.charAt(j - 1)) M[i][j] = M[i - 1][j - 1];   // @one
        else M[i][j] = false;                       // @no
}
return M[n][m];                                     // @done`,
    python: `
M = [[False] * (m + 1) for _ in range(n + 1)]; M[0][0] = True   # @base
for i in range(1, n + 1):
    M[i][0] = M[i - 1][0] and P[i - 1] == '*'
    for j in range(1, m + 1):
        if P[i - 1] == '*':
            M[i][j] = M[i - 1][j] or M[i][j - 1]   # @star
        elif P[i - 1] in ('?', S[j - 1]):
            M[i][j] = M[i - 1][j - 1]         # @one
        else:
            M[i][j] = False                   # @no
return M[n][m]                                # @done`,
    js: `
const M = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(false)); M[0][0] = true;   // @base
for (let i = 1; i <= n; i++) {
  M[i][0] = M[i - 1][0] && P[i - 1] === '*';
  for (let j = 1; j <= m; j++)
    if (P[i - 1] === '*') M[i][j] = M[i - 1][j] || M[i][j - 1];   // @star
    else if (P[i - 1] === '?' || P[i - 1] === S[j - 1]) M[i][j] = M[i - 1][j - 1];   // @one
    else M[i][j] = false;                           // @no
}
return M[n][m];                                     // @done`,
    c: `
static char M[64][64]; M[0][0] = 1;                 // @base
for (int i = 1; i <= n; i++) {
    M[i][0] = M[i - 1][0] && P[i - 1] == '*';
    for (int j = 1; j <= m; j++)
        if (P[i - 1] == '*') M[i][j] = M[i - 1][j] || M[i][j - 1];   // @star
        else if (P[i - 1] == '?' || P[i - 1] == S[j - 1]) M[i][j] = M[i - 1][j - 1];   // @one
        else M[i][j] = 0;                           // @no
}
return M[n][m];                                     // @done`,
  },
  run: ({ p, s }) =>
    trace((t) => {
      const P = clean(p, 6, 'Pattern')
      const S = clean(s, 6, 'Text')
      const n = P.length, m = S.length
      const M = Array.from({ length: n + 1 }, () => Array(m + 1).fill(false) as boolean[])
      M[0][0] = true
      for (let i = 1; i <= n; i++) M[i][0] = M[i - 1][0] && P[i - 1] === '*'
      const TF = (x: boolean) => (x ? 'T' : 'F')
      const G = t.grid(
        'M',
        Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (j === 0 ? TF(M[i][0]) : i === 0 ? 'F' : DOT))),
        { label: 'M[i][j]: does P[1..i] match S[1..j]?', rowLabels: ['∅', ...P], colLabels: ['∅', ...S] },
      )
      settleBefore(G, n, m, 1, 1)
      t.step('base', 'Empty matches empty (T). Empty pattern never matches letters (F). Column ∅ stays T only while the pattern is all *.', { i: 0, j: 0, match: 'T' })
      for (let i = 1; i <= n; i++)
        for (let j = 1; j <= m; j++) {
          settleBefore(G, n, m, i, j)
          const c = P[i - 1]
          if (c === '*') {
            M[i][j] = M[i - 1][j] || M[i][j - 1]
            G.set(i, j, TF(M[i][j]))
            G.role(i - 1, j, 'compare').arrow([i - 1, j], [i, j])
            G.role(i, j - 1, 'compare').arrow([i, j - 1], [i, j])
            G.role(i, j, 'active')
            t.step('star', `* matches nothing (above: ${TF(M[i - 1][j])}) or eats "${S[j - 1]}" too (left: ${TF(M[i][j - 1])}). M = ${TF(M[i][j])}.`, { i, j, match: TF(M[i][j]) })
          } else if (c === '?' || c === S[j - 1]) {
            M[i][j] = M[i - 1][j - 1]
            G.set(i, j, TF(M[i][j]))
            G.role(i - 1, j - 1, 'compare').arrow([i - 1, j - 1], [i, j])
            G.role(i, j, 'active')
            t.step('one', `${c === '?' ? '? takes any one letter' : `${c} = ${S[j - 1]}`}: both step back one. M = diagonal = ${TF(M[i][j])}.`, { i, j, match: TF(M[i][j]) })
          } else {
            G.set(i, j, 'F')
            G.role(i, j, 'active')
            t.step('no', `${c} ≠ ${S[j - 1]}: this pattern letter cannot match. M = F.`, { i, j, match: 'F' })
          }
        }
      G.clear()
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) G.role(i, j, 'done')
      t.step('done', `The corner says ${M[n][m] ? 'T: the pattern matches the whole text' : 'F: the pattern does not match the whole text'}.`, { i: n, j: m, match: TF(M[n][m]) })
    }),
}

export const algorithms1 = [dp2LcsTable, dp2LcsWalk, dp2Substring, dp2EditTable, dp2EditWalk, dp2Wildcard]
