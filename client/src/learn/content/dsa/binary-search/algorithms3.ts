import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { list, rint } from '../../../algorithms/util'
import { int, live, nums, sorted, sortedRandom } from './algorithms1'

/*
 * Binary search, part 3: real-valued bisection, searching a sorted matrix
 * (as one long row, and the staircase walk), the k-th smallest in a sorted
 * matrix by counting, exponential search on an unbounded list, and the
 * median of two sorted arrays by partition.
 */

const fmt = (x: number) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(4).replace(/0+$/, ''))

/* ───────────────────────── Real-valued bisection ───────────────────────── */

export const bsReal: Algorithm = {
  id: 'bs-real',
  title: 'Bisection: a cube root to 4 decimal places',
  blurb: 'On real numbers there is no "next" value, so stop by width instead of by lo > hi. Each step keeps the half where f changes sign; after k steps the interval is (hi − lo) / 2ᵏ wide.',
  legend: { window: 'the interval [lo, hi]', active: 'mid' },
  inputs: [{ name: 'x', label: 'x (2 to 100)', type: 'number', default: '20', min: 2, max: 100 }],
  random: () => ({ x: String(rint(2, 100)) }),
  code: {
    pseudo: `
lo ← 0; hi ← x            // the cube root of x ≥ 1 is in [0, x]
repeat 60 times           // or: while hi − lo > 1e−9
  mid ← (lo + hi) / 2
  if mid³ < x: lo ← mid    (root is right of mid)     // @right
  else: hi ← mid           (root is left of mid)      // @left
return lo                                            // @done`,
    cpp: `
double cubeRoot(double x) {
    double lo = 0, hi = max(1.0, x);
    for (int it = 0; it < 60; it++) {         // 60 halvings: far below 1e-9
        double mid = (lo + hi) / 2;
        if (mid * mid * mid < x) lo = mid;             // @right
        else hi = mid;                                 // @left
    }
    return lo;                                         // @done
}`,
    java: `
static double cubeRoot(double x) {
    double lo = 0, hi = Math.max(1.0, x);
    for (int it = 0; it < 60; it++) {
        double mid = (lo + hi) / 2;
        if (mid * mid * mid < x) lo = mid;             // @right
        else hi = mid;                                 // @left
    }
    return lo;                                         // @done
}`,
    python: `
def cube_root(x):
    lo, hi = 0.0, max(1.0, x)
    for _ in range(60):
        mid = (lo + hi) / 2
        if mid ** 3 < x: lo = mid                     # @right
        else: hi = mid                                # @left
    return lo                                         # @done`,
    js: `
function cubeRoot(x) {
  let lo = 0, hi = Math.max(1, x);
  for (let it = 0; it < 60; it++) {
    const mid = (lo + hi) / 2;
    if (mid * mid * mid < x) lo = mid;                 // @right
    else hi = mid;                                     // @left
  }
  return lo;                                           // @done
}`,
    c: `
double cube_root(double x) {
    double lo = 0, hi = x > 1 ? x : 1;
    for (int it = 0; it < 60; it++) {
        double mid = (lo + hi) / 2;
        if (mid * mid * mid < x) lo = mid;             // @right
        else hi = mid;                                 // @left
    }
    return lo;                                         // @done
}`,
  },
  run: ({ x: xs }) =>
    trace((t) => {
      const x = int(xs, 'x', 2, 100)
      let lo = 0
      let hi = x
      const A = t.array('i', [fmt(lo), '', fmt(hi)], { label: 'lo, mid, hi' })
      let it = 0
      while (hi - lo > 0.0001 && it < 24) {
        const mid = (lo + hi) / 2
        it++
        const c = mid * mid * mid
        A.set(0, fmt(lo))
        A.set(1, fmt(mid))
        A.set(2, fmt(hi))
        A.clear().role(1, 'active').range([{ from: 0, to: 2, role: 'window', label: `width ${fmt(hi - lo)}` }])
        if (c < x) {
          lo = mid
          t.step('right', `Step ${it}: mid = ${fmt(mid)}, mid³ = ${fmt(c)} < ${x}. The root is right of mid: lo = ${fmt(mid)}.`, { lo: fmt(lo), hi: fmt(hi), width: fmt(hi - lo) })
        } else {
          hi = mid
          t.step('left', `Step ${it}: mid = ${fmt(mid)}, mid³ = ${fmt(c)} ≥ ${x}. The root is left of mid: hi = ${fmt(mid)}.`, { lo: fmt(lo), hi: fmt(hi), width: fmt(hi - lo) })
        }
      }
      A.set(0, fmt(lo))
      A.set(1, '')
      A.set(2, fmt(hi))
      A.clear().role(0, 'found')
      t.step('done', `After ${it} halvings the interval is ${fmt(hi - lo)} wide: ∛${x} ≈ ${lo.toFixed(4)}. Starting width ${x}, so ${x} / 2^${it} < 0.0001.`, { answer: lo.toFixed(4), steps: it })
    }),
}

/* ───────────────────────── Matrix as one sorted row ───────────────────────── */

const parseMatrix = (a: number[], cols: number) => {
  if (a.length % cols !== 0) throw new Error(`Give a multiple of ${cols} values, one row after another.`)
  const rows: number[][] = []
  for (let i = 0; i < a.length; i += cols) rows.push(a.slice(i, i + cols))
  return rows
}

export const bsMatrixFlat: Algorithm = {
  id: 'bs-matrix-flat',
  title: 'Search a matrix that reads sorted row after row',
  blurb: 'If each row continues where the previous one ended, the matrix is one sorted list of r·c values in disguise. Binary search on index k and read the cell at row k / c, column k % c.',
  legend: { active: 'the cell at mid', found: 'the target', dim: 'ruled out' },
  inputs: [
    { name: 'arr', label: 'Values row by row (4 per row, sorted)', type: 'array', default: '1 3 5 7 10 11 16 20 23 30 34 60', maxLen: 16 },
    { name: 'target', label: 'Target', type: 'number', default: '16' },
  ],
  random: () => {
    const a = [...new Set(sortedRandom(18, 1, 80))].slice(0, 12)
    while (a.length < 12) a.push(a[a.length - 1] + rint(1, 5))
    return { arr: list(a), target: String(Math.random() < 0.8 ? a[rint(0, 11)] : rint(1, 80)) }
  },
  code: {
    pseudo: `
lo ← 0; hi ← r·c − 1
while lo ≤ hi
  mid ← lo + (hi − lo) / 2
  v ← M[mid / c][mid % c]                            // @mid
  if v = x: return (mid / c, mid % c)                // @found
  if v < x: lo ← mid + 1 else hi ← mid − 1           // @move
return not found                                     // @missing`,
    cpp: `
bool searchMatrix(const vector<vector<int>>& M, int x) {
    int r = M.size(), c = M[0].size(), lo = 0, hi = r * c - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = M[mid / c][mid % c];                   // @mid
        if (v == x) return true;                       // @found
        if (v < x) lo = mid + 1; else hi = mid - 1;    // @move
    }
    return false;                                      // @missing
}`,
    java: `
static boolean searchMatrix(int[][] M, int x) {
    int r = M.length, c = M[0].length, lo = 0, hi = r * c - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = M[mid / c][mid % c];                   // @mid
        if (v == x) return true;                       // @found
        if (v < x) lo = mid + 1; else hi = mid - 1;    // @move
    }
    return false;                                      // @missing
}`,
    python: `
def search_matrix(M, x):
    r, c = len(M), len(M[0])
    lo, hi = 0, r * c - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        v = M[mid // c][mid % c]                      # @mid
        if v == x: return True                        # @found
        if v < x: lo = mid + 1                        # @move
        else: hi = mid - 1
    return False                                      # @missing`,
    js: `
function searchMatrix(M, x) {
  const r = M.length, c = M[0].length;
  let lo = 0, hi = r * c - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = M[Math.floor(mid / c)][mid % c];         // @mid
    if (v === x) return true;                          // @found
    if (v < x) lo = mid + 1; else hi = mid - 1;        // @move
  }
  return false;                                        // @missing
}`,
    c: `
int search_matrix(int r, int c, int M[r][c], int x) {
    int lo = 0, hi = r * c - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = M[mid / c][mid % c];                   // @mid
        if (v == x) return 1;                          // @found
        if (v < x) lo = mid + 1; else hi = mid - 1;    // @move
    }
    return 0;                                          // @missing
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const flat = sorted(nums(arr, 4, 16))
      const x = int(target, 'The target', -99, 99)
      const c = 4
      const M = parseMatrix(flat, c)
      const r = M.length
      const G = t.grid('m', M, { label: `matrix ${r} × ${c}`, rowLabels: M.map((_, i) => `row ${i}`), colLabels: ['0', '1', '2', '3'] })
      const paint = (lo: number, hi: number) => {
        G.clear()
        for (let k = 0; k < r * c; k++) if (k < lo || k > hi) G.role(Math.floor(k / c), k % c, 'dim')
      }
      let lo = 0
      let hi = r * c - 1
      while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2)
        const rr = Math.floor(mid / c)
        const cc = mid % c
        const v = M[rr][cc]
        paint(lo, hi)
        G.role(rr, cc, 'active')
        t.step('mid', `Index range ${lo}..${hi}: mid = ${mid} is row ${mid} / ${c} = ${rr}, column ${mid} % ${c} = ${cc}, value ${v}.`, { lo, hi, mid, row: rr, col: cc })
        if (v === x) {
          paint(mid, mid)
          G.role(rr, cc, 'found')
          t.step('found', `${v} = ${x}: found at row ${rr}, column ${cc}. A search of ${r * c} cells never needs more than ${Math.ceil(Math.log2(r * c + 1))} looks.`, { row: rr, col: cc })
          return
        }
        if (v < x) lo = mid + 1
        else hi = mid - 1
        paint(lo, hi)
        t.step('move', `${v} ${v < x ? '<' : '>'} ${x}: keep indices ${lo}..${hi}${lo > hi ? ' (none left)' : ''}.`, { lo, hi })
      }
      paint(1, 0)
      t.step('missing', `Nothing left to search: ${x} is not in the matrix.`, { found: false })
    }),
}

/* ───────────────────────── Staircase walk ───────────────────────── */

export const bsStaircase: Algorithm = {
  id: 'bs-staircase',
  title: 'Search a matrix sorted along rows and columns',
  blurb: 'Every row grows to the right and every column grows downward. Start at the top-right corner: a bigger value rules out its whole column, a smaller one its whole row. At most r + c moves.',
  legend: { active: 'the corner cell', found: 'the target', dim: 'ruled out' },
  inputs: [
    { name: 'arr', label: 'Values row by row (4 per row)', type: 'array', default: '1 4 7 11 2 5 8 12 3 6 9 16 10 13 14 17', maxLen: 16 },
    { name: 'target', label: 'Target', type: 'number', default: '13' },
  ],
  random: () => {
    const M: number[][] = []
    for (let i = 0; i < 4; i++) {
      M.push([])
      for (let j = 0; j < 4; j++) M[i].push(Math.max(i > 0 ? M[i - 1][j] : 0, j > 0 ? M[i][j - 1] : 0) + rint(1, 4))
    }
    const f = M.flat()
    return { arr: list(f), target: String(Math.random() < 0.8 ? f[rint(0, 15)] : rint(1, 30)) }
  },
  code: {
    pseudo: `
i ← 0; j ← c − 1           // top-right corner
while i < r and j ≥ 0
  if M[i][j] = x: return (i, j)                      // @found
  if M[i][j] > x: j ← j − 1    (whole column too big)    // @left
  else: i ← i + 1              (whole row too small)     // @down
return not found                                     // @missing`,
    cpp: `
bool search2D(const vector<vector<int>>& M, int x) {
    int i = 0, j = M[0].size() - 1;
    while (i < (int)M.size() && j >= 0) {
        if (M[i][j] == x) return true;                 // @found
        if (M[i][j] > x) j--;                          // @left
        else i++;                                      // @down
    }
    return false;                                      // @missing
}`,
    java: `
static boolean search2D(int[][] M, int x) {
    int i = 0, j = M[0].length - 1;
    while (i < M.length && j >= 0) {
        if (M[i][j] == x) return true;                 // @found
        if (M[i][j] > x) j--;                          // @left
        else i++;                                      // @down
    }
    return false;                                      // @missing
}`,
    python: `
def search_2d(M, x):
    i, j = 0, len(M[0]) - 1
    while i < len(M) and j >= 0:
        if M[i][j] == x: return True                  # @found
        if M[i][j] > x: j -= 1                        # @left
        else: i += 1                                  # @down
    return False                                      # @missing`,
    js: `
function search2D(M, x) {
  let i = 0, j = M[0].length - 1;
  while (i < M.length && j >= 0) {
    if (M[i][j] === x) return true;                    // @found
    if (M[i][j] > x) j--;                              // @left
    else i++;                                          // @down
  }
  return false;                                        // @missing
}`,
    c: `
int search_2d(int r, int c, int M[r][c], int x) {
    int i = 0, j = c - 1;
    while (i < r && j >= 0) {
        if (M[i][j] == x) return 1;                    // @found
        if (M[i][j] > x) j--;                          // @left
        else i++;                                      // @down
    }
    return 0;                                          // @missing
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const flat = nums(arr, 4, 16)
      const x = int(target, 'The target', -99, 99)
      const c = 4
      const M = parseMatrix(flat, c)
      const r = M.length
      for (let i = 0; i < r; i++)
        for (let j = 0; j < c; j++)
          if ((j > 0 && M[i][j] < M[i][j - 1]) || (i > 0 && M[i][j] < M[i - 1][j])) throw new Error('Rows must grow to the right and columns downward.')
      const G = t.grid('m', M, { label: `matrix ${r} × ${c}`, rowLabels: M.map((_, i) => `row ${i}`), colLabels: ['0', '1', '2', '3'] })
      const dead: [number, number][] = []
      const paint = () => {
        G.clear()
        for (const [a, b] of dead) G.role(a, b, 'dim')
      }
      let i = 0
      let j = c - 1
      while (i < r && j >= 0) {
        const v = M[i][j]
        if (v === x) {
          paint()
          G.role(i, j, 'found')
          t.step('found', `M[${i}][${j}] = ${x}: found after ${dead.length > 0 ? 'ruling out ' + dead.length + ' cells' : 'one look'}.`, { i, j })
          return
        }
        if (v > x) {
          paint()
          G.role(i, j, 'active')
          for (let k = i; k < r; k++) dead.push([k, j])
          t.step('left', `M[${i}][${j}] = ${v} > ${x}. Everything below it in column ${j} is even bigger: rule out the column and step left.`, { i, j: j - 1 })
          j--
        } else {
          paint()
          G.role(i, j, 'active')
          for (let k = 0; k <= j; k++) dead.push([i, k])
          t.step('down', `M[${i}][${j}] = ${v} < ${x}. Everything left of it in row ${i} is even smaller: rule out the row and step down.`, { i: i + 1, j })
          i++
        }
      }
      paint()
      t.step('missing', `The walk left the matrix: ${x} is not there. It took at most r + c = ${r + c} moves.`, { found: false })
    }),
}

/* ───────────────────────── k-th smallest in a sorted matrix ───────────────────────── */

export const bsKthMatrix: Algorithm = {
  id: 'bs-kth-matrix',
  title: 'The k-th smallest in a sorted matrix: search the value',
  blurb: 'Do not search positions: search values. For a guess v, count the cells ≤ v with a staircase walk in O(r + c). The smallest v whose count reaches k is the answer.',
  legend: { done: 'cells ≤ guess', found: 'the answer' },
  inputs: [
    { name: 'arr', label: 'Values row by row (4 per row)', type: 'array', default: '1 5 9 10 3 7 11 13 6 12 14 15 8 13 16 20', maxLen: 16 },
    { name: 'k', label: 'k', type: 'number', default: '7', min: 1, max: 16 },
  ],
  random: () => {
    const M: number[][] = []
    for (let i = 0; i < 4; i++) {
      M.push([])
      for (let j = 0; j < 4; j++) M[i].push(Math.max(i > 0 ? M[i - 1][j] : 0, j > 0 ? M[i][j - 1] : 0) + rint(0, 4))
    }
    return { arr: list(M.flat()), k: String(rint(1, 16)) }
  },
  code: {
    pseudo: `
lo ← M[0][0]; hi ← M[r−1][c−1]
while lo < hi
  v ← lo + (hi − lo) / 2
  if count(≤ v) ≥ k: hi ← v    (answer is v or less)    // @enough
  else: lo ← v + 1             (answer is bigger)       // @few
return lo                                            // @done`,
    cpp: `
int countLE(const vector<vector<int>>& M, int v) {
    int n = M.size(), i = n - 1, j = 0, cnt = 0;
    while (i >= 0 && j < (int)M[0].size())
        if (M[i][j] <= v) { cnt += i + 1; j++; } else i--;
    return cnt;
}
int kthSmallest(const vector<vector<int>>& M, int k) {
    int lo = M[0][0], hi = M.back().back();
    while (lo < hi) {
        int v = lo + (hi - lo) / 2;
        if (countLE(M, v) >= k) hi = v;                // @enough
        else lo = v + 1;                               // @few
    }
    return lo;                                         // @done
}`,
    java: `
static int countLE(int[][] M, int v) {
    int i = M.length - 1, j = 0, cnt = 0;
    while (i >= 0 && j < M[0].length)
        if (M[i][j] <= v) { cnt += i + 1; j++; } else i--;
    return cnt;
}
static int kthSmallest(int[][] M, int k) {
    int lo = M[0][0], hi = M[M.length - 1][M[0].length - 1];
    while (lo < hi) {
        int v = lo + (hi - lo) / 2;
        if (countLE(M, v) >= k) hi = v;                // @enough
        else lo = v + 1;                               // @few
    }
    return lo;                                         // @done
}`,
    python: `
def count_le(M, v):
    i, j, cnt = len(M) - 1, 0, 0
    while i >= 0 and j < len(M[0]):
        if M[i][j] <= v: cnt += i + 1; j += 1
        else: i -= 1
    return cnt

def kth_smallest(M, k):
    lo, hi = M[0][0], M[-1][-1]
    while lo < hi:
        v = (lo + hi) // 2
        if count_le(M, v) >= k: hi = v                # @enough
        else: lo = v + 1                              # @few
    return lo                                         # @done`,
    js: `
function countLE(M, v) {
  let i = M.length - 1, j = 0, cnt = 0;
  while (i >= 0 && j < M[0].length)
    if (M[i][j] <= v) { cnt += i + 1; j++; } else i--;
  return cnt;
}
function kthSmallest(M, k) {
  let lo = M[0][0], hi = M.at(-1).at(-1);
  while (lo < hi) {
    const v = Math.floor((lo + hi) / 2);
    if (countLE(M, v) >= k) hi = v;                    // @enough
    else lo = v + 1;                                   // @few
  }
  return lo;                                           // @done
}`,
    c: `
int count_le(int n, int c, int M[n][c], int v) {
    int i = n - 1, j = 0, cnt = 0;
    while (i >= 0 && j < c)
        if (M[i][j] <= v) { cnt += i + 1; j++; } else i--;
    return cnt;
}
int kth_smallest(int n, int c, int M[n][c], int k) {
    int lo = M[0][0], hi = M[n - 1][c - 1];
    while (lo < hi) {
        int v = lo + (hi - lo) / 2;
        if (count_le(n, c, M, v) >= k) hi = v;         // @enough
        else lo = v + 1;                               // @few
    }
    return lo;                                         // @done
}`,
  },
  run: ({ arr, k: ks }) =>
    trace((t) => {
      const flat = nums(arr, 4, 16)
      const c = 4
      const M = parseMatrix(flat, c)
      const r = M.length
      for (let i = 0; i < r; i++)
        for (let j = 0; j < c; j++)
          if ((j > 0 && M[i][j] < M[i][j - 1]) || (i > 0 && M[i][j] < M[i - 1][j])) throw new Error('Rows must grow to the right and columns downward.')
      const k = int(ks, 'k', 1, r * c)
      const G = t.grid('m', M, { label: `matrix ${r} × ${c}`, rowLabels: M.map((_, i) => `row ${i}`), colLabels: ['0', '1', '2', '3'] })
      const paint = (v: number) => {
        G.clear()
        let cnt = 0
        for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (M[i][j] <= v) { G.role(i, j, 'done'); cnt++ }
        return cnt
      }
      let lo = M[0][0]
      let hi = M[r - 1][c - 1]
      while (lo < hi) {
        const v = lo + Math.floor((hi - lo) / 2)
        const cnt = paint(v)
        if (cnt >= k) {
          t.step('enough', `Values ${lo}..${hi}; guess ${v}: ${cnt} cells are ≤ ${v}, at least k = ${k}. The answer is ${v} or smaller: hi = ${v}.`, { lo, hi: v, guess: v, count: cnt })
          hi = v
        } else {
          t.step('few', `Values ${lo}..${hi}; guess ${v}: only ${cnt} cell${cnt === 1 ? ' is' : 's are'} ≤ ${v}, fewer than ${k}. The answer is bigger: lo = ${v + 1}.`, { lo: v + 1, hi, guess: v, count: cnt })
          lo = v + 1
        }
      }
      paint(lo)
      let shown = false
      for (let i = 0; i < r && !shown; i++) for (let j = 0; j < c && !shown; j++) if (M[i][j] === lo) { G.role(i, j, 'found'); shown = true }
      t.step('done', `lo = hi = ${lo}: the ${k}-th smallest value. The answer is always a real cell, because the count only grows at cell values.`, { answer: lo })
    }),
}

/* ───────────────────────── Exponential search ───────────────────────── */

export const bsGallop: Algorithm = {
  id: 'bs-gallop',
  title: 'Exponential search: find the end first',
  blurb: 'When the length is unknown (a stream, or an infinite sorted list), double an index 1, 2, 4, 8, … until it passes the target. Then binary search between the last two probes. Total cost O(log p), where p is the position.',
  legend: { active: 'probe', window: 'the bracket', found: 'the target', dim: 'ruled out' },
  inputs: [
    { name: 'arr', label: 'Sorted values (pretend the end is unknown)', type: 'array', default: '2 3 5 8 13 21 34 55 89 144 233 377 610 987 1597 2584', maxLen: 16 },
    { name: 'target', label: 'Target', type: 'number', default: '233' },
  ],
  random: () => {
    const a = [...new Set(sortedRandom(rint(12, 16), 1, 999))]
    return { arr: list(a), target: String(a[rint(0, a.length - 1)]) }
  },
  code: {
    pseudo: `
b ← 1
while b < n and a[b] < x: b ← 2b                     // @double
lo ← b / 2; hi ← min(b, n − 1)
binary search a[lo..hi] for x                        // @search
                                                     // @found`,
    cpp: `
int gallop(const vector<int>& a, int x) {
    int n = a.size(), b = 1;
    while (b < n && a[b] < x) b *= 2;                  // @double
    int lo = b / 2, hi = min(b, n - 1);
    while (lo <= hi) {                                 // @search
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;                   // @found
        if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}`,
    java: `
static int gallop(int[] a, int x) {
    int n = a.length, b = 1;
    while (b < n && a[b] < x) b *= 2;                  // @double
    int lo = b / 2, hi = Math.min(b, n - 1);
    while (lo <= hi) {                                 // @search
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;                   // @found
        if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}`,
    python: `
def gallop(a, x):
    n, b = len(a), 1
    while b < n and a[b] < x: b *= 2                  # @double
    lo, hi = b // 2, min(b, n - 1)
    while lo <= hi:                                   # @search
        mid = (lo + hi) // 2
        if a[mid] == x: return mid                    # @found
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1`,
    js: `
function gallop(a, x) {
  const n = a.length;
  let b = 1;
  while (b < n && a[b] < x) b *= 2;                    // @double
  let lo = b >> 1, hi = Math.min(b, n - 1);
  while (lo <= hi) {                                   // @search
    const mid = (lo + hi) >> 1;
    if (a[mid] === x) return mid;                      // @found
    if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}`,
    c: `
int gallop(const int *a, int n, int x) {
    int b = 1;
    while (b < n && a[b] < x) b *= 2;                  // @double
    int lo = b / 2, hi = b < n - 1 ? b : n - 1;
    while (lo <= hi) {                                 // @search
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;                   // @found
        if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = sorted(nums(arr, 2, 16, -9999, 9999))
      const x = int(target, 'The target', -9999, 9999)
      const n = a.length
      const A = t.array('a', a as Scalar[], { label: 'a (sorted, length unknown)', dense: true })
      let b = 1
      while (b < n && a[b] < x) {
        A.clear()
        for (let i = 0; i < b; i++) A.role(i, 'dim')
        A.role(b, 'active').ptr('probe', b)
        t.step('double', `Probe a[${b}] = ${a[b]} < ${x}: the target is further on. Double: b = ${2 * b}.`, { b })
        b *= 2
      }
      let lo = b >> 1
      let hi = Math.min(b, n - 1)
      A.clear().ptr('probe', b < n ? b : null)
      for (let i = 0; i < n; i++) if (i < lo || i > hi) A.role(i, 'dim')
      A.range([{ from: lo, to: hi, role: 'window', label: 'bracket' }])
      t.step('double', b < n ? `Probe a[${b}] = ${a[b]} ≥ ${x}: stop. The target, if present, is between the last two probes: a[${lo}..${hi}].` : `b = ${b} ran past the end: search the rest, a[${lo}..${hi}].`, { lo, hi })
      A.ptr('probe', null)
      while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2)
        live(A, lo, hi, 'bracket').ptr('mid', mid).role(mid, 'active')
        if (a[mid] === x) {
          live(A, mid, mid, 'found').ptr('mid', mid).role(mid, 'found')
          t.step('found', `a[${mid}] = ${x}: found. Doubling took about log₂ ${mid + 1} probes and the bracket search the same again.`, { index: mid })
          return
        }
        t.step('search', `Binary search the bracket: a[${mid}] = ${a[mid]} ${a[mid] < x ? '<' : '>'} ${x}.`, { lo, hi, mid })
        if (a[mid] < x) lo = mid + 1
        else hi = mid - 1
      }
      A.clear().range([]).ptr('mid', null)
      for (let i = 0; i < n; i++) A.role(i, 'dim')
      t.step('search', `The bracket is empty: ${x} is not in the list.`, { index: -1 })
    }),
}

/* ───────────────────────── Median of two sorted arrays ───────────────────────── */

export const bsMedianTwo: Algorithm = {
  id: 'bs-median-two',
  title: 'Median of two sorted arrays by partition',
  blurb: 'Cut A after i values and B after j values so that i + j is half of everything. The cut is right when both left sides are ≤ both right sides. Binary search on i, in the shorter array: O(log min(m, n)).',
  legend: { window: 'left part', compare: 'the edges being compared', found: 'median edges' },
  inputs: [
    { name: 'a', label: 'A (sorted, the shorter one)', type: 'array', default: '3 10 20 30 34', maxLen: 8 },
    { name: 'b', label: 'B (sorted)', type: 'array', default: '1 9 15 22 25 35 39', maxLen: 10 },
  ],
  random: () => {
    const m = rint(1, 6)
    return { a: list(sortedRandom(m, 1, 40)), b: list(sortedRandom(rint(m, 9), 1, 40)) }
  },
  code: {
    pseudo: `
half ← (m + n + 1) / 2; lo ← 0; hi ← m     // @start
while lo ≤ hi
  i ← (lo + hi) / 2; j ← half − i
  if A[i−1] > B[j]: hi ← i − 1   (too many from A)     // @fewer
  else if B[j−1] > A[i]: lo ← i + 1   (too few from A) // @more
  else: median from max(left edges), min(right edges)  // @done`,
    cpp: `
double median(const vector<int>& A, const vector<int>& B) {   // A.size() <= B.size()
    int m = A.size(), n = B.size(), half = (m + n + 1) / 2, lo = 0, hi = m;  // @start
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        int aL = i ? A[i-1] : INT_MIN, aR = i < m ? A[i] : INT_MAX;
        int bL = j ? B[j-1] : INT_MIN, bR = j < n ? B[j] : INT_MAX;
        if (aL > bR) hi = i - 1;                       // @fewer
        else if (bL > aR) lo = i + 1;                  // @more
        else return (m + n) % 2 ? max(aL, bL)          // @done
                    : (max(aL, bL) + (double)min(aR, bR)) / 2;
    }
    return 0;
}`,
    java: `
static double median(int[] A, int[] B) {   // A.length <= B.length
    int m = A.length, n = B.length, half = (m + n + 1) / 2, lo = 0, hi = m;  // @start
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        int aL = i > 0 ? A[i-1] : Integer.MIN_VALUE, aR = i < m ? A[i] : Integer.MAX_VALUE;
        int bL = j > 0 ? B[j-1] : Integer.MIN_VALUE, bR = j < n ? B[j] : Integer.MAX_VALUE;
        if (aL > bR) hi = i - 1;                       // @fewer
        else if (bL > aR) lo = i + 1;                  // @more
        else return (m + n) % 2 == 1 ? Math.max(aL, bL)  // @done
                    : (Math.max(aL, bL) + (double) Math.min(aR, bR)) / 2;
    }
    return 0;
}`,
    python: `
def median(A, B):          # len(A) <= len(B)
    m, n = len(A), len(B)
    half, lo, hi = (m + n + 1) // 2, 0, m           # @start
    INF = float('inf')
    while lo <= hi:
        i = (lo + hi) // 2; j = half - i
        aL = A[i-1] if i else -INF; aR = A[i] if i < m else INF
        bL = B[j-1] if j else -INF; bR = B[j] if j < n else INF
        if aL > bR: hi = i - 1                        # @fewer
        elif bL > aR: lo = i + 1                      # @more
        else:                                         # @done
            return max(aL, bL) if (m + n) % 2 else (max(aL, bL) + min(aR, bR)) / 2`,
    js: `
function median(A, B) {    // A.length <= B.length
  const m = A.length, n = B.length, half = (m + n + 1) >> 1;  // @start
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1, j = half - i;
    const aL = i ? A[i-1] : -Infinity, aR = i < m ? A[i] : Infinity;
    const bL = j ? B[j-1] : -Infinity, bR = j < n ? B[j] : Infinity;
    if (aL > bR) hi = i - 1;                           // @fewer
    else if (bL > aR) lo = i + 1;                      // @more
    else return (m + n) % 2 ? Math.max(aL, bL)         // @done
                : (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
  }
}`,
    c: `
double median(const int *A, int m, const int *B, int n) {   /* m <= n */
    int half = (m + n + 1) / 2, lo = 0, hi = m;    // @start
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        int aL = i ? A[i-1] : INT_MIN, aR = i < m ? A[i] : INT_MAX;
        int bL = j ? B[j-1] : INT_MIN, bR = j < n ? B[j] : INT_MAX;
        if (aL > bR) hi = i - 1;                       // @fewer
        else if (bL > aR) lo = i + 1;                  // @more
        else {                                         // @done
            int L = aL > bL ? aL : bL, R = aR < bR ? aR : bR;
            return (m + n) % 2 ? L : (L + (double)R) / 2;
        }
    }
    return 0;
}`,
  },
  run: ({ a: as, b: bs }) =>
    trace((t) => {
      let A = sorted(nums(as, 1, 8))
      let B = sorted(nums(bs, 1, 10))
      if (A.length > B.length) [A, B] = [B, A]
      const m = A.length
      const n = B.length
      const TA = t.array('A', A, { label: 'A (shorter)' })
      const TB = t.array('B', B, { label: 'B' })
      const half = Math.floor((m + n + 1) / 2)
      let lo = 0
      let hi = m
      const cut = (i: number, j: number) => {
        TA.clear().range(i > 0 ? [{ from: 0, to: i - 1, role: 'window', label: `${i} from A` }] : [])
        TB.clear().range(j > 0 ? [{ from: 0, to: j - 1, role: 'window', label: `${j} from B` }] : [])
      }
      t.step('start', `${m + n} values in all, so the left part must hold half = ⌊(${m + n} + 1) / 2⌋ = ${half}. Take i from A (0 to ${m}) and the other ${half} − i from B.`, { m, n, half, lo, hi })
      while (lo <= hi) {
        const i = Math.floor((lo + hi) / 2)
        const j = half - i
        const aL = i ? A[i - 1] : -Infinity
        const aR = i < m ? A[i] : Infinity
        const bL = j ? B[j - 1] : -Infinity
        const bR = j < n ? B[j] : Infinity
        cut(i, j)
        const s = (v: number) => (v === Infinity ? '+∞' : v === -Infinity ? '−∞' : String(v))
        if (aL > bR) {
          if (i > 0) TA.role(i - 1, 'compare')
          if (j < n) TB.role(j, 'compare')
          t.step('fewer', `Try i = ${i}, j = ${half} − ${i} = ${j}. A's left edge ${s(aL)} > B's right edge ${s(bR)}: too many from A. hi = ${i - 1}.`, { lo, hi: i - 1, i, j })
          hi = i - 1
        } else if (bL > aR) {
          if (j > 0) TB.role(j - 1, 'compare')
          if (i < m) TA.role(i, 'compare')
          t.step('more', `Try i = ${i}, j = ${half} − ${i} = ${j}. B's left edge ${s(bL)} > A's right edge ${s(aR)}: too few from A. lo = ${i + 1}.`, { lo: i + 1, hi, i, j })
          lo = i + 1
        } else {
          const L = Math.max(aL, bL)
          const R = Math.min(aR, bR)
          if (i > 0 && aL === L) TA.role(i - 1, 'found')
          else if (j > 0) TB.role(j - 1, 'found')
          const med = (m + n) % 2 ? L : (L + R) / 2
          if ((m + n) % 2 === 0) {
            if (i < m && aR === R) TA.role(i, 'found')
            else if (j < n) TB.role(j, 'found')
          }
          t.step('done', `i = ${i}, j = ${j}: every left value (≤ ${s(L)}) is ≤ every right value (≥ ${s(R)}). ${(m + n) % 2 ? `Odd total ${m + n}: the median is the biggest left value, ${s(L)}.` : `Even total ${m + n}: the median is (${s(L)} + ${s(R)}) / 2 = ${med}.`}`, { i, j, median: med })
          return
        }
      }
    }),
}
