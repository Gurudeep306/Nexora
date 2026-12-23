import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { callTree, need, nums } from './algorithms1'

/*
 * Backtracking, part 2: combinations and sums, N-queens, Sudoku.
 */

const brace = (a: number[]) => `{${a.join(',')}}`

/* ───────────────────────── 1. Combinations n choose k, with the count bound ───────────────────────── */

export const bkComb: Algorithm = {
  id: 'bk-comb',
  title: 'Combinations: k numbers from 1 … n',
  blurb: 'Pick numbers in increasing order. Stop a loop early when too few numbers are left to reach k.',
  legend: { active: 'the call running now', found: 'a full combination', dim: 'cut: not enough numbers left' },
  inputs: [
    { name: 'n', label: 'n', type: 'number', default: '5', min: 1, max: 6 },
    { name: 'k', label: 'k', type: 'number', default: '3', min: 1, max: 6 },
  ],
  random: () => {
    const n = rint(3, 6)
    return { n: String(n), k: String(rint(1, n)) }
  },
  code: {
    pseudo: `
function comb(start, n, k, cur)
  if length(cur) = k                      // @call
    record cur; return                    // @leaf
  need ← k − length(cur)
  for x from start to n − need + 1        // @cut
    cur.push(x)                           // @choose
    comb(x + 1, n, k, cur)
    cur.pop()                             // @undo
comb(1, n, k, [])                         // @done`,
    cpp: `
void comb(int start, int n, int k, vector<int>& cur, vector<vector<int>>& out) {
    if ((int)cur.size() == k) {                   // @call
        out.push_back(cur); return;               // @leaf
    }
    int need = k - (int)cur.size();
    for (int x = start; x <= n - need + 1; x++) { // @cut
        cur.push_back(x);                         // @choose
        comb(x + 1, n, k, cur, out);
        cur.pop_back();                           // @undo
    }
}
// comb(1, n, k, cur, out);                      // @done`,
    java: `
static void comb(int start, int n, int k, List<Integer> cur, List<List<Integer>> out) {
    if (cur.size() == k) {                        // @call
        out.add(new ArrayList<>(cur)); return;    // @leaf
    }
    int need = k - cur.size();
    for (int x = start; x <= n - need + 1; x++) { // @cut
        cur.add(x);                               // @choose
        comb(x + 1, n, k, cur, out);
        cur.remove(cur.size() - 1);               // @undo
    }
}
// comb(1, n, k, new ArrayList<>(), out);        // @done`,
    python: `
def comb(start, n, k, cur, out):
    if len(cur) == k:                   # @call
        out.append(cur[:]); return      # @leaf
    need = k - len(cur)
    for x in range(start, n - need + 2):   # @cut
        cur.append(x)                   # @choose
        comb(x + 1, n, k, cur, out)
        cur.pop()                       # @undo

comb(1, n, k, [], out)                  # @done`,
    js: `
function comb(start, n, k, cur, out) {
  if (cur.length === k) {                         // @call
    out.push([...cur]); return;                   // @leaf
  }
  const need = k - cur.length;
  for (let x = start; x <= n - need + 1; x++) {   // @cut
    cur.push(x);                                  // @choose
    comb(x + 1, n, k, cur, out);
    cur.pop();                                    // @undo
  }
}
comb(1, n, k, [], out);                           // @done`,
    c: `
void comb(int start, int n, int k, int *cur, int len) {
    if (len == k) {                               // @call
        print_list(cur, k); return;               // @leaf
    }
    int need = k - len;
    for (int x = start; x <= n - need + 1; x++) { // @cut
        cur[len] = x;                             // @choose
        comb(x + 1, n, k, cur, len + 1);
        /* len is a parameter: returning undoes it */  // @undo
    }
}
/* comb(1, n, k, cur, 0); */                     // @done`,
  },
  run: ({ n, k }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      const K = Math.trunc(Number(k))
      need(N >= 1 && N <= 6 && K >= 1 && K <= N, 'Need 1 ≤ k ≤ n ≤ 6.')
      const C = callTree(t, 'calls (the numbers picked so far)')
      const cur: number[] = []
      let count = 0
      let cuts = 0
      const go = (start: number, parent: string | null, edge?: string) => {
        const me = C.call(parent, brace(cur), edge)
        const needN = K - cur.length
        t.step('call', cur.length === K ? `${K} numbers picked.` : `Picked ${brace(cur)}; need ${needN} more from ${start} … ${N}.`, { start, picked: brace(cur), found: count, cut: cuts })
        if (cur.length === K) {
          count++
          C.answer(me)
          t.step('leaf', `Record ${brace(cur)}: combination ${count}.`, { start, picked: brace(cur), found: count, cut: cuts })
          return
        }
        const last = N - needN + 1
        for (let x = start; x <= last; x++) {
          cur.push(x)
          C.focus(me)
          t.step('choose', `Pick ${x}. Later picks must be bigger, so each set is built in one order only.`, { start, picked: brace(cur), found: count, cut: cuts })
          go(x + 1, me, String(x))
          cur.pop()
          C.focus(me)
          t.step('undo', `Drop ${x}.`, { start, picked: brace(cur), found: count, cut: cuts })
        }
        if (last + 1 <= N && last + 1 >= start) {
          cuts++
          C.cut(me, '…', `${last + 1}+`)
          t.step('cut', `Starting at ${last + 1} leaves only ${N - last} number${N - last === 1 ? '' : 's'} (${last + 1} … ${N}) for ${needN} places. The loop stops: those branches can never finish.`, { start, picked: brace(cur), found: count, cut: cuts })
        }
      }
      go(1, null)
      t.step('done', `${count} combinations, C(${N}, ${K}). The count bound cut ${cuts} dead branch${cuts === 1 ? '' : 'es'} before they were entered.`, { start: 1, picked: '{}', found: count, cut: cuts })
    }),
}

/* ───────────────────────── 2. Combination sum (each number reusable) ───────────────────────── */

export const bkCombSum: Algorithm = {
  id: 'bk-comb-sum',
  title: 'Combination sum: reuse allowed',
  blurb: 'Sorted candidates. A call may pick the same candidate again (start stays at i). Once a candidate is bigger than what is left, so is every later one: stop the loop.',
  legend: { active: 'the call running now', found: 'sums to the target', dim: 'cut: too big', compare: 'candidate just picked' },
  inputs: [
    { name: 'arr', label: 'Candidates', type: 'array', default: '2 3 6 7', maxLen: 5, min: 1, max: 20 },
    { name: 'target', label: 'Target', type: 'number', default: '7', min: 1, max: 12 },
  ],
  random: () => ({ arr: list([...new Set(rarr(rint(2, 4), 2, 7))]), target: String(rint(5, 10)) }),
  code: {
    pseudo: `
sort cand                                 // @sort
function sums(start, left, cur)
  if left = 0                             // @call
    record cur; return                    // @leaf
  for i from start to length(cand) − 1
    if cand[i] > left: break              // @cut
    cur.push(cand[i])                     // @choose
    sums(i, left − cand[i], cur)          // i, not i + 1: reuse
    cur.pop()                             // @undo
sums(0, target, [])                       // @done`,
    cpp: `
void sums(const vector<int>& c, int start, int left, vector<int>& cur, vector<vector<int>>& out) {
    if (left == 0) {                              // @call
        out.push_back(cur); return;               // @leaf
    }
    for (int i = start; i < (int)c.size(); i++) {
        if (c[i] > left) break;                   // @cut
        cur.push_back(c[i]);                      // @choose
        sums(c, i, left - c[i], cur, out);        // i, not i + 1: reuse
        cur.pop_back();                           // @undo
    }
}
// sort(c.begin(), c.end());                     // @sort
// sums(c, 0, target, cur, out);                 // @done`,
    java: `
static void sums(int[] c, int start, int left, List<Integer> cur, List<List<Integer>> out) {
    if (left == 0) {                              // @call
        out.add(new ArrayList<>(cur)); return;    // @leaf
    }
    for (int i = start; i < c.length; i++) {
        if (c[i] > left) break;                   // @cut
        cur.add(c[i]);                            // @choose
        sums(c, i, left - c[i], cur, out);        // i, not i + 1: reuse
        cur.remove(cur.size() - 1);               // @undo
    }
}
// Arrays.sort(c);                               // @sort
// sums(c, 0, target, new ArrayList<>(), out);   // @done`,
    python: `
def sums(c, start, left, cur, out):
    if left == 0:                       # @call
        out.append(cur[:]); return      # @leaf
    for i in range(start, len(c)):
        if c[i] > left:
            break                       # @cut
        cur.append(c[i])                # @choose
        sums(c, i, left - c[i], cur, out)   # i, not i + 1: reuse
        cur.pop()                       # @undo

c.sort()                                # @sort
sums(c, 0, target, [], out)             # @done`,
    js: `
function sums(c, start, left, cur, out) {
  if (left === 0) {                               // @call
    out.push([...cur]); return;                   // @leaf
  }
  for (let i = start; i < c.length; i++) {
    if (c[i] > left) break;                       // @cut
    cur.push(c[i]);                               // @choose
    sums(c, i, left - c[i], cur, out);            // i, not i + 1: reuse
    cur.pop();                                    // @undo
  }
}
c.sort((x, y) => x - y);                          // @sort
sums(c, 0, target, [], out);                      // @done`,
    c: `
void sums(const int *c, int n, int start, int left, int *cur, int len) {
    if (left == 0) {                              // @call
        print_list(cur, len); return;             // @leaf
    }
    for (int i = start; i < n; i++) {
        if (c[i] > left) break;                   // @cut
        cur[len] = c[i];                          // @choose
        sums(c, n, i, left - c[i], cur, len + 1); /* i: reuse */
        /* len is a parameter: returning undoes it */  // @undo
    }
}
/* qsort(c, n, sizeof(int), cmp); */             // @sort
/* sums(c, n, 0, target, cur, 0); */             // @done`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const c = [...new Set(nums(arr))].sort((x, y) => x - y)
      const X = Math.trunc(Number(target))
      need(c.length >= 1 && c.length <= 5 && c.every((v) => v >= 1), 'Give 1 to 5 positive candidates.')
      need(X >= 1 && X <= 12, 'Pick a target from 1 to 12.')
      const A = t.array('c', c, { label: 'candidates, sorted' })
      t.step('sort', `Sort the candidates: ${c.join(' ')}.`, { left: X, cur: '{}', found: 0 })
      const Ct = callTree(t, 'calls (each node is what is left to reach)')
      const cur: number[] = []
      let count = 0
      const go = (start: number, left: number, parent: string | null, edge?: string) => {
        const me = Ct.call(parent, left, edge)
        A.clear().ptr('start', start)
        t.step('call', left === 0 ? `Nothing left: ${cur.join(' + ')} = ${X}.` : `${left} left to make, using candidates from index ${start} on.`, { left, cur: brace(cur), found: count })
        if (left === 0) {
          count++
          Ct.answer(me)
          t.step('leaf', `Record ${brace(cur)}.`, { left, cur: brace(cur), found: count })
          return
        }
        for (let i = start; i < c.length; i++) {
          if (c[i] > left) {
            Ct.cut(me, left - c[i], `${c[i]}`)
            A.clear().ptr('start', start).role(i, 'dim')
            t.step('cut', `${c[i]} > ${left}: too big, and every later candidate is bigger still. Break out of the loop.`, { left, cur: brace(cur), found: count })
            break
          }
          cur.push(c[i])
          A.clear().ptr('start', start).role(i, 'compare')
          Ct.focus(me)
          t.step('choose', `Use ${c[i]}; ${left - c[i]} will be left. The next call starts at ${c[i]} again, so ${c[i]} may repeat.`, { left, cur: brace(cur), found: count })
          go(i, left - c[i], me, `${c[i]}`)
          cur.pop()
          A.clear().ptr('start', start)
          Ct.focus(me)
          t.step('undo', `Remove ${c[i]}.`, { left, cur: brace(cur), found: count })
        }
      }
      go(0, X, null)
      A.clear().ptr('start', null)
      t.step('done', `${count} way${count === 1 ? '' : 's'} to make ${X}. Picks never go back to a smaller candidate, so each multiset appears once.`, { left: X, cur: '{}', found: count })
    }),
}

/* ───────────────────────── 3. N-queens, checking the board ───────────────────────── */

export const bkQueens: Algorithm = {
  id: 'bk-queens',
  title: 'N-queens: one queen per row',
  blurb: 'Place a queen in each row, left to right across the columns. A square attacked by an earlier queen is refused; when a row has no safe square, go back one row.',
  legend: { active: 'square being tried', found: 'placed queen', removed: 'attacked square', compare: 'the queen that attacks it' },
  inputs: [{ name: 'n', label: 'Board size n', type: 'number', default: '4', min: 1, max: 5 }],
  random: () => ({ n: String(rint(4, 5)) }),
  code: {
    pseudo: `
function place(row)
  if row = n                              // @row
    record the board; return              // @leaf
  for col from 0 to n − 1                 // @try
    if some earlier queen attacks (row, col)
      continue                            // @clash
    queen[row] ← col                      // @place
    place(row + 1)
    remove queen[row]                     // @remove
place(0)                                  // @done`,
    cpp: `
bool safe(const vector<int>& q, int row, int col) {
    for (int r = 0; r < row; r++)
        if (q[r] == col || abs(q[r] - col) == row - r) return false;
    return true;
}
void place(int row, int n, vector<int>& q, int& count) {
    if (row == n) {                               // @row
        count++; return;                          // @leaf
    }
    for (int col = 0; col < n; col++) {           // @try
        if (!safe(q, row, col)) continue;         // @clash
        q[row] = col;                             // @place
        place(row + 1, n, q, count);
        q[row] = -1;                              // @remove
    }
}
// place(0, n, q, count);                        // @done`,
    java: `
static boolean safe(int[] q, int row, int col) {
    for (int r = 0; r < row; r++)
        if (q[r] == col || Math.abs(q[r] - col) == row - r) return false;
    return true;
}
static int place(int row, int n, int[] q) {
    if (row == n) {                               // @row
        return 1;                                 // @leaf
    }
    int count = 0;
    for (int col = 0; col < n; col++) {           // @try
        if (!safe(q, row, col)) continue;         // @clash
        q[row] = col;                             // @place
        count += place(row + 1, n, q);
        q[row] = -1;                              // @remove
    }
    return count;
}
// place(0, n, q);                               // @done`,
    python: `
def safe(q, row, col):
    return all(q[r] != col and abs(q[r] - col) != row - r for r in range(row))

def place(row, n, q, out):
    if row == n:                        # @row
        out.append(q[:]); return        # @leaf
    for col in range(n):                # @try
        if not safe(q, row, col):
            continue                    # @clash
        q[row] = col                    # @place
        place(row + 1, n, q, out)
        q[row] = -1                     # @remove

place(0, n, [-1] * n, out)              # @done`,
    js: `
const safe = (q, row, col) => q.slice(0, row).every((c, r) => c !== col && Math.abs(c - col) !== row - r);
function place(row, n, q, out) {
  if (row === n) {                                // @row
    out.push([...q]); return;                     // @leaf
  }
  for (let col = 0; col < n; col++) {             // @try
    if (!safe(q, row, col)) continue;             // @clash
    q[row] = col;                                 // @place
    place(row + 1, n, q, out);
    q[row] = -1;                                  // @remove
  }
}
place(0, n, new Array(n).fill(-1), out);          // @done`,
    c: `
int safe(const int *q, int row, int col) {
    for (int r = 0; r < row; r++)
        if (q[r] == col || abs(q[r] - col) == row - r) return 0;
    return 1;
}
int place(int row, int n, int *q) {
    if (row == n) {                               // @row
        return 1;                                 // @leaf
    }
    int count = 0;
    for (int col = 0; col < n; col++) {           // @try
        if (!safe(q, row, col)) continue;         // @clash
        q[row] = col;                             // @place
        count += place(row + 1, n, q);
        q[row] = -1;                              // @remove
    }
    return count;
}
/* place(0, n, q); */                            // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 5, 'Pick a board size from 1 to 5.')
      const B = t.grid('board', Array.from({ length: N }, () => Array(N).fill('')), {
        label: `${N} × ${N} board`,
        rowLabels: Array.from({ length: N }, (_, r) => `row ${r}`),
        colLabels: Array.from({ length: N }, (_, c) => String(c)),
      })
      const q: number[] = Array(N).fill(-1)
      let count = 0
      const queens = () => {
        B.clear()
        for (let r = 0; r < N; r++) if (q[r] >= 0) B.role(r, q[r], 'found')
      }
      const attacker = (row: number, col: number) => {
        for (let r = 0; r < row; r++) if (q[r] === col || Math.abs(q[r] - col) === row - r) return r
        return -1
      }
      const go = (row: number) => {
        queens()
        t.step('row', row === N ? `A queen in every row, none attacking another.` : `Row ${row}: find a safe column.`, { row, solutions: count })
        if (row === N) {
          count++
          t.step('leaf', `Solution ${count}: columns ${q.join(', ')}. Go back and look for more.`, { row, solutions: count })
          return
        }
        for (let col = 0; col < N; col++) {
          queens()
          B.role(row, col, 'active')
          t.step('try', `Try row ${row}, column ${col}.`, { row, col, solutions: count })
          const r = attacker(row, col)
          if (r >= 0) {
            queens()
            B.role(row, col, 'removed').role(r, q[r], 'compare')
            t.step('clash', q[r] === col ? `The queen in row ${r} is in the same column. Refused.` : `The queen at (${r}, ${q[r]}) is on the same diagonal: ${row} − ${r} = |${col} − ${q[r]}|. Refused.`, { row, col, solutions: count })
            continue
          }
          q[row] = col
          B.set(row, col, 'Q')
          queens()
          t.step('place', `Safe. Put a queen at (${row}, ${col}) and move to row ${row + 1}.`, { row, col, solutions: count })
          go(row + 1)
          q[row] = -1
          B.set(row, col, '')
          queens()
          t.step('remove', `Back in row ${row}: lift the queen from column ${col} and try the next column.`, { row, col, solutions: count })
        }
      }
      go(0)
      queens()
      t.step('done', `${count} solution${count === 1 ? '' : 's'} for n = ${N}. Each dead end was abandoned as soon as a row had no safe square.`, { row: 0, solutions: count })
    }),
}

/* ───────────────────────── 4. N-queens with O(1) attack checks ───────────────────────── */

export const bkQueensSets: Algorithm = {
  id: 'bk-queens-sets',
  title: 'N-queens with three flag arrays',
  blurb: 'A column, a "/" diagonal (row + col) and a "\\" diagonal (row − col) each hold at most one queen. Three boolean arrays answer "is this square attacked?" in O(1).',
  legend: { active: 'square being tried', found: 'placed queen', removed: 'the flag that refuses it', done: 'flag set' },
  inputs: [{ name: 'n', label: 'Board size n', type: 'number', default: '4', min: 4, max: 6 }],
  random: () => ({ n: String(rint(4, 6)) }),
  code: {
    pseudo: `
function place(row)
  if row = n: return true                 // @row
  for col from 0 to n − 1
    if cols[col] or d1[row + col] or d2[row − col + n − 1]
      continue                            // @clash
    set the three flags; queen[row] ← col // @place
    if place(row + 1): return true
    clear the three flags                 // @remove
  return false
place(0)                                  // @done`,
    cpp: `
bool place(int row, int n, vector<int>& q, vector<bool>& cols, vector<bool>& d1, vector<bool>& d2) {
    if (row == n) return true;                    // @row
    for (int col = 0; col < n; col++) {
        if (cols[col] || d1[row + col] || d2[row - col + n - 1])
            continue;                             // @clash
        cols[col] = d1[row + col] = d2[row - col + n - 1] = true; q[row] = col;   // @place
        if (place(row + 1, n, q, cols, d1, d2)) return true;
        cols[col] = d1[row + col] = d2[row - col + n - 1] = false;   // @remove
    }
    return false;
}
// place(0, n, q, cols, d1, d2);                 // @done`,
    java: `
static boolean place(int row, int n, int[] q, boolean[] cols, boolean[] d1, boolean[] d2) {
    if (row == n) return true;                    // @row
    for (int col = 0; col < n; col++) {
        if (cols[col] || d1[row + col] || d2[row - col + n - 1])
            continue;                             // @clash
        cols[col] = d1[row + col] = d2[row - col + n - 1] = true; q[row] = col;   // @place
        if (place(row + 1, n, q, cols, d1, d2)) return true;
        cols[col] = d1[row + col] = d2[row - col + n - 1] = false;   // @remove
    }
    return false;
}
// place(0, n, q, cols, d1, d2);                 // @done`,
    python: `
def place(row, n, q, cols, d1, d2):
    if row == n:
        return True                     # @row
    for col in range(n):
        if cols[col] or d1[row + col] or d2[row - col + n - 1]:
            continue                    # @clash
        cols[col] = d1[row + col] = d2[row - col + n - 1] = True; q[row] = col   # @place
        if place(row + 1, n, q, cols, d1, d2):
            return True
        cols[col] = d1[row + col] = d2[row - col + n - 1] = False   # @remove
    return False

place(0, n, q, cols, d1, d2)            # @done`,
    js: `
function place(row, n, q, cols, d1, d2) {
  if (row === n) return true;                     // @row
  for (let col = 0; col < n; col++) {
    if (cols[col] || d1[row + col] || d2[row - col + n - 1])
      continue;                                   // @clash
    cols[col] = d1[row + col] = d2[row - col + n - 1] = true; q[row] = col;   // @place
    if (place(row + 1, n, q, cols, d1, d2)) return true;
    cols[col] = d1[row + col] = d2[row - col + n - 1] = false;   // @remove
  }
  return false;
}
place(0, n, q, cols, d1, d2);                     // @done`,
    c: `
int place(int row, int n, int *q, int *cols, int *d1, int *d2) {
    if (row == n) return 1;                       // @row
    for (int col = 0; col < n; col++) {
        if (cols[col] || d1[row + col] || d2[row - col + n - 1])
            continue;                             // @clash
        cols[col] = d1[row + col] = d2[row - col + n - 1] = 1; q[row] = col;   // @place
        if (place(row + 1, n, q, cols, d1, d2)) return 1;
        cols[col] = d1[row + col] = d2[row - col + n - 1] = 0;   // @remove
    }
    return 0;
}
/* place(0, n, q, cols, d1, d2); */              // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 4 && N <= 6, 'Pick a board size from 4 to 6.')
      const B = t.grid('board', Array.from({ length: N }, () => Array(N).fill('')), {
        label: `${N} × ${N} board`,
        rowLabels: Array.from({ length: N }, (_, r) => `row ${r}`),
        colLabels: Array.from({ length: N }, (_, c) => String(c)),
      })
      const cols = t.array('cols', Array(N).fill(0), { label: 'cols[col]', dense: true })
      const d1 = t.array('d1', Array(2 * N - 1).fill(0), { label: 'd1[row + col]  ("/" diagonals)', dense: true })
      const d2 = t.array('d2', Array(2 * N - 1).fill(0), { label: 'd2[row − col + n − 1]  ("\\" diagonals)', dense: true })
      const q: number[] = Array(N).fill(-1)
      const show = () => {
        B.clear()
        for (let r = 0; r < N; r++) if (q[r] >= 0) B.role(r, q[r], 'found')
        for (const A of [cols, d1, d2]) {
          A.clear()
          for (let i = 0; i < A.length; i++) if (A.get(i) === 1) A.role(i, 'done')
        }
      }
      const flags = (row: number, col: number, v: 0 | 1) => {
        cols.set(col, v)
        d1.set(row + col, v)
        d2.set(row - col + N - 1, v)
      }
      const go = (row: number): boolean => {
        show()
        t.step('row', row === N ? 'Every row has a queen.' : `Row ${row}.`, { row })
        if (row === N) return true
        for (let col = 0; col < N; col++) {
          const hit = cols.get(col) ? (['cols', col] as const) : d1.get(row + col) ? (['d1', row + col] as const) : d2.get(row - col + N - 1) ? (['d2', row - col + N - 1] as const) : null
          if (hit) {
            show()
            B.role(row, col, 'active')
            ;({ cols, d1, d2 })[hit[0]].role(hit[1], 'removed')
            t.step('clash', `(${row}, ${col}): ${hit[0]}[${hit[1]}] is already set, so this square is attacked. One array look-up decided it.`, { row, col })
            continue
          }
          q[row] = col
          B.set(row, col, 'Q')
          flags(row, col, 1)
          show()
          t.step('place', `(${row}, ${col}) is free. Place a queen and set cols[${col}], d1[${row + col}], d2[${row - col + N - 1}].`, { row, col })
          if (go(row + 1)) return true
          q[row] = -1
          B.set(row, col, '')
          flags(row, col, 0)
          show()
          t.step('remove', `Row ${row + 1} had no free square. Remove the queen at (${row}, ${col}) and clear its three flags.`, { row, col })
        }
        return false
      }
      const ok = go(0)
      show()
      t.step('done', ok ? `First solution: columns ${q.join(', ')}. Every check was O(1) instead of a scan over earlier rows.` : `No solution for n = ${N}.`, { row: N })
    }),
}

/* ───────────────────────── 5. Sudoku (4 × 4) ───────────────────────── */

export const bkSudoku: Algorithm = {
  id: 'bk-sudoku',
  title: 'Sudoku: fill the first empty cell, backtrack on a dead end',
  blurb: 'Take the first empty cell and try each digit that does not repeat in its row, column or box. If a later cell has no digit left, come back and change this one.',
  legend: { active: 'cell being filled', removed: 'digit refused', compare: 'the cell it clashes with', found: 'given or placed' },
  inputs: [{ name: 'grid', label: '4 × 4 puzzle, rows joined, 0 = empty', type: 'string', default: '1000000200300004' }],
  random: () => ({ grid: ['1000000200300004', '0000120000340000', '0200400000030010', '0020300000040100'][rint(0, 3)] }),
  code: {
    pseudo: `
function solve()
  find the first empty cell (r, c)        // @pick
  if there is none: return true           // @solved
  for d from 1 to 4
    if d is in row r, column c or the box
      continue                            // @clash
    grid[r][c] ← d                        // @place
    if solve(): return true
    grid[r][c] ← 0                        // @undo
  return false                            // @dead
solve()                                   // @done`,
    cpp: `
bool ok(const vector<vector<int>>& g, int r, int c, int d) {
    for (int i = 0; i < 4; i++)
        if (g[r][i] == d || g[i][c] == d || g[r / 2 * 2 + i / 2][c / 2 * 2 + i % 2] == d) return false;
    return true;
}
bool solve(vector<vector<int>>& g) {
    for (int r = 0; r < 4; r++) for (int c = 0; c < 4; c++) if (!g[r][c]) {   // @pick
        for (int d = 1; d <= 4; d++) {
            if (!ok(g, r, c, d)) continue;        // @clash
            g[r][c] = d;                          // @place
            if (solve(g)) return true;
            g[r][c] = 0;                          // @undo
        }
        return false;                             // @dead
    }
    return true;                                  // @solved
}
// solve(g);                                     // @done`,
    java: `
static boolean ok(int[][] g, int r, int c, int d) {
    for (int i = 0; i < 4; i++)
        if (g[r][i] == d || g[i][c] == d || g[r / 2 * 2 + i / 2][c / 2 * 2 + i % 2] == d) return false;
    return true;
}
static boolean solve(int[][] g) {
    for (int r = 0; r < 4; r++) for (int c = 0; c < 4; c++) if (g[r][c] == 0) {   // @pick
        for (int d = 1; d <= 4; d++) {
            if (!ok(g, r, c, d)) continue;        // @clash
            g[r][c] = d;                          // @place
            if (solve(g)) return true;
            g[r][c] = 0;                          // @undo
        }
        return false;                             // @dead
    }
    return true;                                  // @solved
}
// solve(g);                                     // @done`,
    python: `
def ok(g, r, c, d):
    br, bc = r // 2 * 2, c // 2 * 2
    return all(g[r][i] != d and g[i][c] != d and g[br + i // 2][bc + i % 2] != d for i in range(4))

def solve(g):
    for r in range(4):
        for c in range(4):
            if g[r][c] == 0:            # @pick
                for d in range(1, 5):
                    if not ok(g, r, c, d):
                        continue        # @clash
                    g[r][c] = d         # @place
                    if solve(g):
                        return True
                    g[r][c] = 0         # @undo
                return False            # @dead
    return True                         # @solved

solve(g)                                # @done`,
    js: `
function ok(g, r, c, d) {
  for (let i = 0; i < 4; i++)
    if (g[r][i] === d || g[i][c] === d || g[(r >> 1) * 2 + (i >> 1)][(c >> 1) * 2 + (i % 2)] === d) return false;
  return true;
}
function solve(g) {
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!g[r][c]) {   // @pick
    for (let d = 1; d <= 4; d++) {
      if (!ok(g, r, c, d)) continue;              // @clash
      g[r][c] = d;                                // @place
      if (solve(g)) return true;
      g[r][c] = 0;                                // @undo
    }
    return false;                                 // @dead
  }
  return true;                                    // @solved
}
solve(g);                                         // @done`,
    c: `
int ok(int g[4][4], int r, int c, int d) {
    for (int i = 0; i < 4; i++)
        if (g[r][i] == d || g[i][c] == d || g[r / 2 * 2 + i / 2][c / 2 * 2 + i % 2] == d) return 0;
    return 1;
}
int solve(int g[4][4]) {
    for (int r = 0; r < 4; r++) for (int c = 0; c < 4; c++) if (!g[r][c]) {   // @pick
        for (int d = 1; d <= 4; d++) {
            if (!ok(g, r, c, d)) continue;        // @clash
            g[r][c] = d;                          // @place
            if (solve(g)) return 1;
            g[r][c] = 0;                          // @undo
        }
        return 0;                                 // @dead
    }
    return 1;                                     // @solved
}
/* solve(g); */                                  // @done`,
  },
  run: ({ grid }) =>
    trace((t) => {
      const s = String(grid).replace(/\s+/g, '')
      need(/^[0-4]{16}$/.test(s), 'Give 16 digits from 0 to 4 (0 = empty).')
      const g = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => Number(s[r * 4 + c])))
      const given = g.map((row) => row.map((v) => v > 0))
      const clashAt = (r: number, c: number, d: number): [number, number] | null => {
        for (let i = 0; i < 4; i++) {
          if (i !== c && g[r][i] === d) return [r, i]
          if (i !== r && g[i][c] === d) return [i, c]
          const br = Math.floor(r / 2) * 2 + Math.floor(i / 2)
          const bc = Math.floor(c / 2) * 2 + (i % 2)
          if ((br !== r || bc !== c) && g[br][bc] === d) return [br, bc]
        }
        return null
      }
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (g[r][c]) need(!clashAt(r, c, g[r][c]), 'The given digits already break a rule.')
      const B = t.grid('board', g.map((row) => row.map((v) => (v ? v : ''))), { label: '4 × 4 sudoku (boxes are 2 × 2)' })
      const base = () => {
        B.clear()
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (g[r][c]) B.role(r, c, given[r][c] ? 'done' : 'found')
      }
      let tries = 0
      let backs = 0
      const solve = (): boolean => {
        let pos: [number, number] | null = null
        for (let r = 0; r < 4 && !pos; r++) for (let c = 0; c < 4 && !pos; c++) if (!g[r][c]) pos = [r, c]
        base()
        if (!pos) {
          t.step('solved', 'No empty cell is left: every row, column and box holds 1 to 4.', { tries, backs })
          return true
        }
        const [r, c] = pos
        B.role(r, c, 'active')
        t.step('pick', `The first empty cell is (${r}, ${c}).`, { r, c, tries, backs })
        for (let d = 1; d <= 4; d++) {
          tries++
          const hit = clashAt(r, c, d)
          if (hit) {
            base()
            B.set(r, c, d)
            B.role(r, c, 'removed').role(hit[0], hit[1], 'compare')
            t.step('clash', `${d} is already at (${hit[0]}, ${hit[1]}), in the same ${hit[0] === r ? 'row' : hit[1] === c ? 'column' : 'box'}.`, { r, c, d, tries, backs })
            B.set(r, c, '')
            continue
          }
          g[r][c] = d
          B.set(r, c, d)
          base()
          B.role(r, c, 'active')
          t.step('place', `${d} fits at (${r}, ${c}). Move on to the next empty cell.`, { r, c, d, tries, backs })
          if (solve()) return true
          g[r][c] = 0
          B.set(r, c, '')
          backs++
          base()
          B.role(r, c, 'active')
          t.step('undo', `A later cell had no digit left, so ${d} here was wrong. Erase it and try the next digit.`, { r, c, d, tries, backs })
        }
        base()
        B.role(r, c, 'active')
        t.step('dead', `No digit fits at (${r}, ${c}). Return false: the caller must change its own cell.`, { r, c, tries, backs })
        return false
      }
      const ok = solve()
      base()
      t.step('done', ok ? `Solved after ${tries} tries and ${backs} step${backs === 1 ? '' : 's'} back.` : `This puzzle has no solution.`, { tries, backs })
    }),
}

export const algorithms2 = [bkComb, bkCombSum, bkQueens, bkQueensSets, bkSudoku]
