import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { callTree, need, nums } from './algorithms1'

/*
 * Backtracking, part 3: word search, generating parentheses, and pruning
 * (palindrome partitioning, k equal-sum subsets, combination sum with duplicates).
 */

const brace = (a: number[]) => `{${a.join(',')}}`

/* ───────────────────────── 1. Word search in a grid ───────────────────────── */

export const bkWordSearch: Algorithm = {
  id: 'bk-word-search',
  title: 'Word search: walk the grid, un-mark on the way back',
  blurb: 'From a cell that matches the first letter, step to a neighbour that matches the next letter. Cells on the current path are marked so the path never reuses one; un-mark them when backing out.',
  legend: { active: 'cell being matched', found: 'on the current path', removed: 'does not fit here' },
  inputs: [
    { name: 'grid', label: 'Grid rows (space-separated)', type: 'string', default: 'ABCE SFCS ADEE' },
    { name: 'word', label: 'Word', type: 'string', default: 'SEE' },
  ],
  random: () => [{ grid: 'ABCE SFCS ADEE', word: ['SEE', 'ABCB', 'ABCCED', 'ADFB'][rint(0, 3)] }, { grid: 'CAT ORE DOG', word: ['CORD', 'TEG', 'CAR'][rint(0, 2)] }][rint(0, 1)],
  code: {
    pseudo: `
function dfs(r, c, k)
  if k = length(word): return true        // @found
  if (r, c) is outside, used, or grid[r][c] ≠ word[k]
    return false                          // @miss
  mark (r, c) as used                     // @match
  for each neighbour (r2, c2) of (r, c)
    if dfs(r2, c2, k + 1): return true
  un-mark (r, c)                          // @back
  return false
for each cell (r, c)
  if dfs(r, c, 0): return true            // @start
return false                              // @done`,
    cpp: `
bool dfs(vector<string>& g, const string& w, int r, int c, int k) {
    if (k == (int)w.size()) return true;          // @found
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != w[k])
        return false;                             // @miss
    char keep = g[r][c]; g[r][c] = '#';           // @match
    bool ok = dfs(g, w, r - 1, c, k + 1) || dfs(g, w, r, c + 1, k + 1)
           || dfs(g, w, r + 1, c, k + 1) || dfs(g, w, r, c - 1, k + 1);
    g[r][c] = keep;                               // @back
    return ok;
}
bool exist(vector<string>& g, const string& w) {
    for (int r = 0; r < (int)g.size(); r++)
        for (int c = 0; c < (int)g[0].size(); c++)
            if (dfs(g, w, r, c, 0)) return true;  // @start
    return false;                                 // @done
}`,
    java: `
static boolean dfs(char[][] g, String w, int r, int c, int k) {
    if (k == w.length()) return true;             // @found
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != w.charAt(k))
        return false;                             // @miss
    char keep = g[r][c]; g[r][c] = '#';           // @match
    boolean ok = dfs(g, w, r - 1, c, k + 1) || dfs(g, w, r, c + 1, k + 1)
              || dfs(g, w, r + 1, c, k + 1) || dfs(g, w, r, c - 1, k + 1);
    g[r][c] = keep;                               // @back
    return ok;
}
static boolean exist(char[][] g, String w) {
    for (int r = 0; r < g.length; r++)
        for (int c = 0; c < g[0].length; c++)
            if (dfs(g, w, r, c, 0)) return true;  // @start
    return false;                                 // @done
}`,
    python: `
def dfs(g, w, r, c, k):
    if k == len(w):
        return True                     # @found
    if not (0 <= r < len(g) and 0 <= c < len(g[0])) or g[r][c] != w[k]:
        return False                    # @miss
    keep, g[r][c] = g[r][c], '#'        # @match
    ok = (dfs(g, w, r - 1, c, k + 1) or dfs(g, w, r, c + 1, k + 1)
          or dfs(g, w, r + 1, c, k + 1) or dfs(g, w, r, c - 1, k + 1))
    g[r][c] = keep                      # @back
    return ok

def exist(g, w):
    for r in range(len(g)):
        for c in range(len(g[0])):
            if dfs(g, w, r, c, 0):
                return True             # @start
    return False                        # @done`,
    js: `
function dfs(g, w, r, c, k) {
  if (k === w.length) return true;                // @found
  if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] !== w[k])
    return false;                                 // @miss
  const keep = g[r][c]; g[r][c] = '#';            // @match
  const ok = dfs(g, w, r - 1, c, k + 1) || dfs(g, w, r, c + 1, k + 1)
          || dfs(g, w, r + 1, c, k + 1) || dfs(g, w, r, c - 1, k + 1);
  g[r][c] = keep;                                 // @back
  return ok;
}
function exist(g, w) {
  for (let r = 0; r < g.length; r++)
    for (let c = 0; c < g[0].length; c++)
      if (dfs(g, w, r, c, 0)) return true;        // @start
  return false;                                   // @done
}`,
    c: `
int dfs(char g[][8], int R, int C, const char *w, int r, int c, int k) {
    if (w[k] == '\\0') return 1;                  // @found
    if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] != w[k])
        return 0;                                 // @miss
    char keep = g[r][c]; g[r][c] = '#';           // @match
    int ok = dfs(g, R, C, w, r - 1, c, k + 1) || dfs(g, R, C, w, r, c + 1, k + 1)
          || dfs(g, R, C, w, r + 1, c, k + 1) || dfs(g, R, C, w, r, c - 1, k + 1);
    g[r][c] = keep;                               // @back
    return ok;
}
int exist(char g[][8], int R, int C, const char *w) {
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (dfs(g, R, C, w, r, c, 0)) return 1;   // @start
    return 0;                                     // @done
}`,
  },
  run: ({ grid, word }) =>
    trace((t) => {
      const rows = String(grid).trim().toUpperCase().split(/\s+/)
      const w = String(word).trim().toUpperCase()
      need(rows.length >= 1 && rows.length <= 5 && rows.every((r) => r.length === rows[0].length && r.length >= 1 && r.length <= 6), 'Give 1 to 5 rows of the same length (at most 6 letters).')
      need(w.length >= 1 && w.length <= 10, 'Give a word of 1 to 10 letters.')
      const R = rows.length
      const Cn = rows[0].length
      const g = rows.map((r) => r.split(''))
      const B = t.grid('grid', g.map((r) => [...r]), { label: 'letters', rowLabels: rows.map((_, r) => String(r)), colLabels: Array.from({ length: Cn }, (_, c) => String(c)) })
      const W = t.array('word', w.split(''), { label: 'word', dense: true })
      const path: [number, number][] = []
      const used = g.map((r) => r.map(() => false))
      const paint = () => {
        B.clear()
        for (const [r, c] of path) B.role(r, c, 'found')
        W.clear()
        for (let i = 0; i < path.length; i++) W.role(i, 'done')
      }
      const dfs = (r: number, c: number, k: number): boolean => {
        if (k === w.length) return true
        if (r < 0 || c < 0 || r >= R || c >= Cn) return false
        if (used[r][c] || g[r][c] !== w[k]) {
          paint()
          B.role(r, c, 'removed')
          W.role(k, 'compare')
          t.step('miss', used[r][c] ? `(${r}, ${c}) is already on the path; a cell is used at most once.` : `(${r}, ${c}) is ${g[r][c]}, not ${w[k]}.`, { k, path: path.length })
          return false
        }
        used[r][c] = true
        path.push([r, c])
        paint()
        B.role(r, c, 'active')
        W.role(k, 'compare')
        t.step('match', `(${r}, ${c}) is ${w[k]}, letter ${k + 1} of ${w.length}. Mark it and look at its neighbours for ${k + 1 < w.length ? w[k + 1] : 'nothing: the word is complete'}.`, { k, path: path.length })
        if (k + 1 === w.length) return true
        for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) if (dfs(r + dr, c + dc, k + 1)) return true
        used[r][c] = false
        path.pop()
        paint()
        B.role(r, c, 'active')
        t.step('back', `No neighbour of (${r}, ${c}) continues the word. Un-mark it, so another path may use it, and go back.`, { k, path: path.length })
        return false
      }
      for (let r = 0; r < R; r++)
        for (let c = 0; c < Cn; c++) {
          if (g[r][c] !== w[0]) continue
          paint()
          B.role(r, c, 'active')
          t.step('start', `Start a search at (${r}, ${c}), which holds the first letter ${w[0]}.`, { k: 0, path: 0 })
          if (dfs(r, c, 0)) {
            paint()
            t.step('found', `Found ${w}: ${path.map(([a, b]) => `(${a}, ${b})`).join(' → ')}.`, { k: w.length, path: path.length })
            return
          }
        }
      paint()
      t.step('done', `${w} is not in the grid.`, { k: 0, path: 0 })
    }),
}

/* ───────────────────────── 2. Generate parentheses ───────────────────────── */

export const bkParens: Algorithm = {
  id: 'bk-parens',
  title: 'Balanced parentheses: two counters decide every choice',
  blurb: 'Add "(" while fewer than n are open. Add ")" only while it would close an open one. Every leaf is balanced; nothing is ever checked afterwards.',
  legend: { active: 'the call running now', found: 'a balanced string', dim: 'refused by a counter' },
  inputs: [{ name: 'n', label: 'Pairs n', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ n: String(rint(2, 4)) }),
  code: {
    pseudo: `
function gen(path, open, close, n)
  if length(path) = 2n                    // @call
    record path; return                   // @leaf
  if open < n
    gen(path + "(", open + 1, close, n)   // @open
  if close < open
    gen(path + ")", open, close + 1, n)   // @close
gen("", 0, 0, n)                          // @done`,
    cpp: `
void gen(string& path, int open, int close, int n, vector<string>& out) {
    if ((int)path.size() == 2 * n) {              // @call
        out.push_back(path); return;              // @leaf
    }
    if (open < n) {
        path.push_back('('); gen(path, open + 1, close, n, out); path.pop_back();   // @open
    }
    if (close < open) {
        path.push_back(')'); gen(path, open, close + 1, n, out); path.pop_back();   // @close
    }
}
// gen(path, 0, 0, n, out);                      // @done`,
    java: `
static void gen(StringBuilder path, int open, int close, int n, List<String> out) {
    if (path.length() == 2 * n) {                 // @call
        out.add(path.toString()); return;         // @leaf
    }
    if (open < n) {
        path.append('('); gen(path, open + 1, close, n, out); path.deleteCharAt(path.length() - 1);   // @open
    }
    if (close < open) {
        path.append(')'); gen(path, open, close + 1, n, out); path.deleteCharAt(path.length() - 1);   // @close
    }
}
// gen(new StringBuilder(), 0, 0, n, out);       // @done`,
    python: `
def gen(path, open_, close, n, out):
    if len(path) == 2 * n:              # @call
        out.append(path); return        # @leaf
    if open_ < n:
        gen(path + '(', open_ + 1, close, n, out)   # @open
    if close < open_:
        gen(path + ')', open_, close + 1, n, out)   # @close

gen('', 0, 0, n, out)                   # @done`,
    js: `
function gen(path, open, close, n, out) {
  if (path.length === 2 * n) {                    // @call
    out.push(path); return;                       // @leaf
  }
  if (open < n) gen(path + '(', open + 1, close, n, out);    // @open
  if (close < open) gen(path + ')', open, close + 1, n, out); // @close
}
gen('', 0, 0, n, out);                            // @done`,
    c: `
void gen(char *path, int len, int open, int close, int n) {
    if (len == 2 * n) {                           // @call
        path[len] = '\\0'; puts(path); return;    // @leaf
    }
    if (open < n) {
        path[len] = '('; gen(path, len + 1, open + 1, close, n);   // @open
    }
    if (close < open) {
        path[len] = ')'; gen(path, len + 1, open, close + 1, n);   // @close
    }
}
/* char path[16]; gen(path, 0, 0, 0, n); */      // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 4, 'Pick 1 to 4 pairs.')
      const C = callTree(t, 'calls (the string so far)')
      let count = 0
      const go = (path: string, open: number, close: number, parent: string | null, edge?: string) => {
        const me = C.call(parent, path || '·', edge)
        t.step('call', path.length === 2 * N ? `${2 * N} characters placed.` : `"${path}": ${open} open, ${close} closed.`, { open, close, found: count })
        if (path.length === 2 * N) {
          count++
          C.answer(me)
          t.step('leaf', `Record ${path}: balanced string ${count}.`, { open, close, found: count })
          return
        }
        if (open < N) {
          C.focus(me)
          t.step('open', `open = ${open} < ${N}: an "(" may still be added.`, { open, close, found: count })
          go(path + '(', open + 1, close, me, '(')
        } else {
          C.cut(me, path + '(', '(')
          C.focus(me)
          t.step('open', `open = ${N}: all ${N} "(" are used, so no more "(".`, { open, close, found: count })
        }
        if (close < open) {
          C.focus(me)
          t.step('close', `close = ${close} < open = ${open}: a ")" closes one of them.`, { open, close, found: count })
          go(path + ')', open, close + 1, me, ')')
        } else {
          C.cut(me, path + ')', ')')
          C.focus(me)
          t.step('close', `close = open = ${open}: a ")" would close nothing. Refused.`, { open, close, found: count })
        }
      }
      go('', 0, 0, null)
      t.step('done', `${count} balanced strings (the Catalan number C${N}). Every branch that could go wrong was refused at the moment it would go wrong.`, { open: 0, close: 0, found: count })
    }),
}

/* ───────────────────────── 3. Palindrome partitioning ───────────────────────── */

export const bkPalPart: Algorithm = {
  id: 'bk-pal-part',
  title: 'Cut a string into palindromes',
  blurb: 'Choose the first piece: every prefix that is a palindrome. Then cut the rest the same way. A prefix that is not a palindrome is never followed.',
  legend: { active: 'the call running now', found: 'a full cutting', dim: 'not a palindrome: never followed', compare: 'the piece being tried' },
  inputs: [{ name: 's', label: 'String', type: 'string', default: 'abba' }],
  random: () => ({ s: ['abba', 'aab', 'racecar', 'aaba', 'noon'][rint(0, 4)] }),
  code: {
    pseudo: `
function cut(s, start, pieces)
  if start = length(s)                    // @call
    record pieces; return                 // @leaf
  for end from start to length(s) − 1
    if s[start … end] is not a palindrome
      continue                            // @skip
    pieces.push(s[start … end])           // @choose
    cut(s, end + 1, pieces)
    pieces.pop()                          // @undo
cut(s, 0, [])                             // @done`,
    cpp: `
bool pal(const string& s, int i, int j) {
    while (i < j) if (s[i++] != s[j--]) return false;
    return true;
}
void cut(const string& s, int start, vector<string>& pieces, vector<vector<string>>& out) {
    if (start == (int)s.size()) {                 // @call
        out.push_back(pieces); return;            // @leaf
    }
    for (int end = start; end < (int)s.size(); end++) {
        if (!pal(s, start, end)) continue;        // @skip
        pieces.push_back(s.substr(start, end - start + 1));   // @choose
        cut(s, end + 1, pieces, out);
        pieces.pop_back();                        // @undo
    }
}
// cut(s, 0, pieces, out);                       // @done`,
    java: `
static boolean pal(String s, int i, int j) {
    while (i < j) if (s.charAt(i++) != s.charAt(j--)) return false;
    return true;
}
static void cut(String s, int start, List<String> pieces, List<List<String>> out) {
    if (start == s.length()) {                    // @call
        out.add(new ArrayList<>(pieces)); return; // @leaf
    }
    for (int end = start; end < s.length(); end++) {
        if (!pal(s, start, end)) continue;        // @skip
        pieces.add(s.substring(start, end + 1));  // @choose
        cut(s, end + 1, pieces, out);
        pieces.remove(pieces.size() - 1);         // @undo
    }
}
// cut(s, 0, new ArrayList<>(), out);            // @done`,
    python: `
def cut(s, start, pieces, out):
    if start == len(s):                 # @call
        out.append(pieces[:]); return   # @leaf
    for end in range(start, len(s)):
        piece = s[start:end + 1]
        if piece != piece[::-1]:
            continue                    # @skip
        pieces.append(piece)            # @choose
        cut(s, end + 1, pieces, out)
        pieces.pop()                    # @undo

cut(s, 0, [], out)                      # @done`,
    js: `
const pal = (s, i, j) => { while (i < j) if (s[i++] !== s[j--]) return false; return true; };
function cut(s, start, pieces, out) {
  if (start === s.length) {                       // @call
    out.push([...pieces]); return;                // @leaf
  }
  for (let end = start; end < s.length; end++) {
    if (!pal(s, start, end)) continue;            // @skip
    pieces.push(s.slice(start, end + 1));         // @choose
    cut(s, end + 1, pieces, out);
    pieces.pop();                                 // @undo
  }
}
cut(s, 0, [], out);                               // @done`,
    c: `
int pal(const char *s, int i, int j) {
    while (i < j) if (s[i++] != s[j--]) return 0;
    return 1;
}
/* cuts[] holds where each piece ends; print the pieces when start reaches n */
void cut(const char *s, int n, int start, int *cuts, int m) {
    if (start == n) {                             // @call
        print_pieces(s, cuts, m); return;         // @leaf
    }
    for (int end = start; end < n; end++) {
        if (!pal(s, start, end)) continue;        // @skip
        cuts[m] = end;                            // @choose
        cut(s, n, end + 1, cuts, m + 1);
        /* m is a parameter: returning undoes it */  // @undo
    }
}
/* cut(s, strlen(s), 0, cuts, 0); */             // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s).trim()
      need(str.length >= 1 && str.length <= 7, 'Give a string of 1 to 7 characters.')
      const S = t.array('s', str.split(''), { label: 'string', dense: true })
      const Ct = callTree(t, 'calls (pieces so far)')
      const pieces: string[] = []
      let count = 0
      const isPal = (x: string) => x === [...x].reverse().join('')
      const label = () => (pieces.length ? pieces.join('|') : '·')
      const go = (start: number, parent: string | null, edge?: string) => {
        const me = Ct.call(parent, label(), edge)
        S.clear().range(start < str.length ? [{ from: start, to: str.length - 1, role: 'window', label: 'left to cut' }] : [])
        t.step('call', start === str.length ? `The whole string is cut.` : `Cut "${str.slice(start)}" into palindromes.`, { start, pieces: label(), found: count })
        if (start === str.length) {
          count++
          Ct.answer(me)
          t.step('leaf', `Record ${pieces.join(' | ')}: cutting ${count}.`, { start, pieces: label(), found: count })
          return
        }
        for (let end = start; end < str.length; end++) {
          const piece = str.slice(start, end + 1)
          S.clear().range([{ from: start, to: end, role: 'compare', label: piece }])
          if (!isPal(piece)) {
            Ct.cut(me, piece, piece)
            Ct.focus(me)
            t.step('skip', `"${piece}" reads "${[...piece].reverse().join('')}" backwards: not a palindrome. Nothing that starts with this piece is explored.`, { start, pieces: label(), found: count })
            continue
          }
          pieces.push(piece)
          Ct.focus(me)
          t.step('choose', `"${piece}" is a palindrome. Take it as the next piece.`, { start, pieces: label(), found: count })
          go(end + 1, me, piece)
          pieces.pop()
          S.clear().range([])
          Ct.focus(me)
          t.step('undo', `Remove "${piece}" and try a longer first piece.`, { start, pieces: label(), found: count })
        }
      }
      go(0, null)
      S.clear().range([])
      t.step('done', `${count} ways to cut "${str}" into palindromes.`, { start: 0, pieces: '·', found: count })
    }),
}

/* ───────────────────────── 4. k subsets with equal sums ───────────────────────── */

export const bkKPartition: Algorithm = {
  id: 'bk-k-partition',
  title: 'Split into k groups with equal sums',
  blurb: 'Place the numbers, largest first, into k buckets that must each reach total / k. Two prunes do most of the work: a bucket that would overflow is skipped, and a bucket with the same sum as one already tried is skipped too.',
  legend: { compare: 'number being placed', active: 'bucket being tried', removed: 'would overflow', dim: 'same as a bucket already tried', done: 'bucket full' },
  inputs: [
    { name: 'arr', label: 'Numbers', type: 'array', default: '4 3 3 6 2 3 4 2', maxLen: 8, min: 1, max: 20 },
    { name: 'k', label: 'Groups k', type: 'number', default: '3', min: 1, max: 4 },
  ],
  random: () => [{ arr: '4 3 2 3 5 2 1', k: '4' }, { arr: '6 5 4 3 2 2 2', k: '4' }, { arr: '1 2 3 4', k: '2' }, { arr: '2 2 2 2 3 3', k: '2' }, { arr: '1 1 1 1 2 2 2 2', k: '4' }][rint(0, 4)],
  code: {
    pseudo: `
sort a from largest to smallest; target ← sum / k   // @sort
function place(i)
  if i = length(a): return true           // @item
  for b from 0 to k − 1
    if bucket[b] + a[i] > target: continue      // @over
    if bucket[b] equals an earlier bucket's sum: continue   // @same
    bucket[b] ← bucket[b] + a[i]          // @put
    if place(i + 1): return true
    bucket[b] ← bucket[b] − a[i]          // @undo
  return false
place(0)                                  // @done`,
    cpp: `
bool place(const vector<int>& a, int i, vector<int>& bucket, int target) {
    if (i == (int)a.size()) return true;          // @item
    for (int b = 0; b < (int)bucket.size(); b++) {
        if (bucket[b] + a[i] > target) continue;  // @over
        bool seen = false;
        for (int p = 0; p < b; p++) if (bucket[p] == bucket[b]) seen = true;
        if (seen) continue;                       // @same
        bucket[b] += a[i];                        // @put
        if (place(a, i + 1, bucket, target)) return true;
        bucket[b] -= a[i];                        // @undo
    }
    return false;
}
// sort(a.rbegin(), a.rend());                   // @sort
// place(a, 0, bucket, sum / k);                 // @done`,
    java: `
static boolean place(int[] a, int i, int[] bucket, int target) {
    if (i == a.length) return true;               // @item
    for (int b = 0; b < bucket.length; b++) {
        if (bucket[b] + a[i] > target) continue;  // @over
        boolean seen = false;
        for (int p = 0; p < b; p++) if (bucket[p] == bucket[b]) seen = true;
        if (seen) continue;                       // @same
        bucket[b] += a[i];                        // @put
        if (place(a, i + 1, bucket, target)) return true;
        bucket[b] -= a[i];                        // @undo
    }
    return false;
}
// sort a in decreasing order                    // @sort
// place(a, 0, new int[k], sum / k);             // @done`,
    python: `
def place(a, i, bucket, target):
    if i == len(a):
        return True                     # @item
    for b in range(len(bucket)):
        if bucket[b] + a[i] > target:
            continue                    # @over
        if bucket[b] in bucket[:b]:
            continue                    # @same
        bucket[b] += a[i]               # @put
        if place(a, i + 1, bucket, target):
            return True
        bucket[b] -= a[i]               # @undo
    return False

a.sort(reverse=True)                    # @sort
place(a, 0, [0] * k, sum(a) // k)       # @done`,
    js: `
function place(a, i, bucket, target) {
  if (i === a.length) return true;                // @item
  for (let b = 0; b < bucket.length; b++) {
    if (bucket[b] + a[i] > target) continue;      // @over
    if (bucket.slice(0, b).includes(bucket[b])) continue;   // @same
    bucket[b] += a[i];                            // @put
    if (place(a, i + 1, bucket, target)) return true;
    bucket[b] -= a[i];                            // @undo
  }
  return false;
}
a.sort((x, y) => y - x);                          // @sort
place(a, 0, new Array(k).fill(0), sum / k);       // @done`,
    c: `
int place(const int *a, int n, int i, int *bucket, int k, int target) {
    if (i == n) return 1;                         // @item
    for (int b = 0; b < k; b++) {
        if (bucket[b] + a[i] > target) continue;  // @over
        int seen = 0;
        for (int p = 0; p < b; p++) if (bucket[p] == bucket[b]) seen = 1;
        if (seen) continue;                       // @same
        bucket[b] += a[i];                        // @put
        if (place(a, n, i + 1, bucket, k, target)) return 1;
        bucket[b] -= a[i];                        // @undo
    }
    return 0;
}
/* qsort(a, n, sizeof(int), desc); */            // @sort
/* place(a, n, 0, bucket, k, sum / k); */        // @done`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = nums(arr).sort((x, y) => y - x)
      const K = Math.trunc(Number(k))
      need(a.length >= 1 && a.length <= 8 && a.every((x) => x >= 1), 'Give 1 to 8 positive numbers.')
      need(K >= 1 && K <= 4, 'k goes from 1 to 4.')
      const sum = a.reduce((x, y) => x + y, 0)
      const A = t.array('a', a, { label: 'numbers, largest first' })
      const Bk = t.array('bucket', Array(K).fill(0), { label: 'bucket sums' })
      if (sum % K !== 0 || a[0] > sum / K) {
        t.step('sort', sum % K !== 0 ? `The total ${sum} does not divide by ${K}: impossible.` : `${a[0]} is bigger than ${sum} / ${K} = ${sum / K}: impossible.`, { target: '—' })
        t.step('done', 'No split exists.', { target: '—' })
        return
      }
      const target = sum / K
      t.step('sort', `Total ${sum}, so each bucket must reach ${target}. Place big numbers first: they have the fewest places to go, so dead ends show up early.`, { target })
      const show = () => {
        Bk.clear()
        for (let b = 0; b < K; b++) if (Bk.get(b) === target) Bk.role(b, 'done')
      }
      const place = (i: number): boolean => {
        A.clear()
        show()
        if (i === a.length) return true
        A.role(i, 'compare')
        A.ptr('i', i)
        t.step('item', `Place ${a[i]}.`, { i, target })
        for (let b = 0; b < K; b++) {
          const v = Bk.get(b) as number
          if (v + a[i] > target) {
            show()
            Bk.role(b, 'removed')
            t.step('over', `Bucket ${b}: ${v} + ${a[i]} = ${v + a[i]} > ${target}. Skip.`, { i, target })
            continue
          }
          let p = 0
          while (p < b && Bk.get(p) !== v) p++
          if (p < b) {
            show()
            Bk.role(b, 'dim')
            t.step('same', `Bucket ${b} holds ${v}, just like bucket ${p}, which was already tried and failed. Putting ${a[i]} here would repeat that search. Skip.`, { i, target })
            continue
          }
          Bk.set(b, v + a[i])
          show()
          if (Bk.get(b) !== target) Bk.role(b, 'active')
          t.step('put', `Put ${a[i]} in bucket ${b}: it now holds ${v + a[i]}.`, { i, target })
          if (place(i + 1)) return true
          Bk.set(b, v)
          A.clear().role(i, 'compare')
          A.ptr('i', i)
          show()
          Bk.role(b, 'active')
          t.step('undo', `The rest could not be placed. Take ${a[i]} back out of bucket ${b}.`, { i, target })
        }
        return false
      }
      const ok = place(0)
      A.clear().ptr('i', null)
      show()
      t.step('done', ok ? `Every bucket reaches ${target}: a split into ${K} equal groups exists.` : `No split into ${K} groups of ${target} exists.`, { target })
    }),
}

/* ───────────────────────── 5. Combination sum with repeated values, each used once ───────────────────────── */

export const bkCombSum2: Algorithm = {
  id: 'bk-comb-sum2',
  title: 'Combination sum, each number once, repeats in the input',
  blurb: 'Sorted. Two prunes in one loop: break when a number is bigger than what is left, and skip a value equal to the one just tried at the same level.',
  legend: { active: 'the call running now', found: 'sums to the target', dim: 'pruned', compare: 'number just picked' },
  inputs: [
    { name: 'arr', label: 'Numbers', type: 'array', default: '1 2 1 5 2', maxLen: 7, min: 1, max: 20 },
    { name: 'target', label: 'Target', type: 'number', default: '5', min: 1, max: 15 },
  ],
  random: () => ({ arr: list(rarr(rint(4, 6), 1, 5)), target: String(rint(4, 9)) }),
  code: {
    pseudo: `
sort a                                    // @sort
function sums(start, left, cur)
  if left = 0                             // @call
    record cur; return                    // @leaf
  for i from start to length(a) − 1
    if a[i] > left: break                 // @cut
    if i > start and a[i] = a[i − 1]: continue   // @skip
    cur.push(a[i])                        // @choose
    sums(i + 1, left − a[i], cur)
    cur.pop()                             // @undo
sums(0, target, [])                       // @done`,
    cpp: `
void sums(const vector<int>& a, int start, int left, vector<int>& cur, vector<vector<int>>& out) {
    if (left == 0) {                              // @call
        out.push_back(cur); return;               // @leaf
    }
    for (int i = start; i < (int)a.size(); i++) {
        if (a[i] > left) break;                   // @cut
        if (i > start && a[i] == a[i - 1]) continue;   // @skip
        cur.push_back(a[i]);                      // @choose
        sums(a, i + 1, left - a[i], cur, out);
        cur.pop_back();                           // @undo
    }
}
// sort(a.begin(), a.end());                     // @sort
// sums(a, 0, target, cur, out);                 // @done`,
    java: `
static void sums(int[] a, int start, int left, List<Integer> cur, List<List<Integer>> out) {
    if (left == 0) {                              // @call
        out.add(new ArrayList<>(cur)); return;    // @leaf
    }
    for (int i = start; i < a.length; i++) {
        if (a[i] > left) break;                   // @cut
        if (i > start && a[i] == a[i - 1]) continue;   // @skip
        cur.add(a[i]);                            // @choose
        sums(a, i + 1, left - a[i], cur, out);
        cur.remove(cur.size() - 1);               // @undo
    }
}
// Arrays.sort(a);                               // @sort
// sums(a, 0, target, new ArrayList<>(), out);   // @done`,
    python: `
def sums(a, start, left, cur, out):
    if left == 0:                       # @call
        out.append(cur[:]); return      # @leaf
    for i in range(start, len(a)):
        if a[i] > left:
            break                       # @cut
        if i > start and a[i] == a[i - 1]:
            continue                    # @skip
        cur.append(a[i])                # @choose
        sums(a, i + 1, left - a[i], cur, out)
        cur.pop()                       # @undo

a.sort()                                # @sort
sums(a, 0, target, [], out)             # @done`,
    js: `
function sums(a, start, left, cur, out) {
  if (left === 0) {                               // @call
    out.push([...cur]); return;                   // @leaf
  }
  for (let i = start; i < a.length; i++) {
    if (a[i] > left) break;                       // @cut
    if (i > start && a[i] === a[i - 1]) continue; // @skip
    cur.push(a[i]);                               // @choose
    sums(a, i + 1, left - a[i], cur, out);
    cur.pop();                                    // @undo
  }
}
a.sort((x, y) => x - y);                          // @sort
sums(a, 0, target, [], out);                      // @done`,
    c: `
void sums(const int *a, int n, int start, int left, int *cur, int len) {
    if (left == 0) {                              // @call
        print_list(cur, len); return;             // @leaf
    }
    for (int i = start; i < n; i++) {
        if (a[i] > left) break;                   // @cut
        if (i > start && a[i] == a[i - 1]) continue;   // @skip
        cur[len] = a[i];                          // @choose
        sums(a, n, i + 1, left - a[i], cur, len + 1);
        /* len is a parameter: returning undoes it */  // @undo
    }
}
/* qsort(a, n, sizeof(int), cmp); */             // @sort
/* sums(a, n, 0, target, cur, 0); */             // @done`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = nums(arr).sort((x, y) => x - y)
      const X = Math.trunc(Number(target))
      need(a.length >= 1 && a.length <= 7 && a.every((v) => v >= 1), 'Give 1 to 7 positive numbers.')
      need(X >= 1 && X <= 15, 'Pick a target from 1 to 15.')
      const A = t.array('a', a, { label: 'numbers, sorted' })
      t.step('sort', `Sort: ${a.join(' ')}.`, { left: X, cur: '{}', found: 0 })
      const Ct = callTree(t, 'calls (each node is what is left)')
      const cur: number[] = []
      let count = 0
      const go = (start: number, left: number, parent: string | null, edge?: string) => {
        const me = Ct.call(parent, left, edge)
        A.clear().ptr('start', start < a.length ? start : null)
        t.step('call', left === 0 ? `${cur.join(' + ')} = ${X}.` : `${left} left, numbers from index ${start} on.`, { left, cur: brace(cur), found: count })
        if (left === 0) {
          count++
          Ct.answer(me)
          t.step('leaf', `Record ${brace(cur)}.`, { left, cur: brace(cur), found: count })
          return
        }
        for (let i = start; i < a.length; i++) {
          if (a[i] > left) {
            Ct.cut(me, left - a[i], String(a[i]))
            A.clear().ptr('start', start).role(i, 'dim')
            Ct.focus(me)
            t.step('cut', `${a[i]} > ${left}, and the numbers after it are no smaller. Stop this loop.`, { left, cur: brace(cur), found: count })
            break
          }
          if (i > start && a[i] === a[i - 1]) {
            Ct.cut(me, left - a[i], String(a[i]))
            A.clear().ptr('start', start).role(i, 'dim')
            Ct.focus(me)
            t.step('skip', `Another ${a[i]} at this same level would build the same combinations again. Skip.`, { left, cur: brace(cur), found: count })
            continue
          }
          cur.push(a[i])
          A.clear().ptr('start', start).role(i, 'compare')
          Ct.focus(me)
          t.step('choose', `Use a[${i}] = ${a[i]}. Each number is used once, so the next call starts at ${i + 1}.`, { left, cur: brace(cur), found: count })
          go(i + 1, left - a[i], me, String(a[i]))
          cur.pop()
          A.clear().ptr('start', start)
          Ct.focus(me)
          t.step('undo', `Remove ${a[i]}.`, { left, cur: brace(cur), found: count })
        }
      }
      go(0, X, null)
      A.clear().ptr('start', null)
      t.step('done', `${count} different combination${count === 1 ? '' : 's'} make ${X}.`, { left: X, cur: '{}', found: count })
    }),
}

export const algorithms3 = [bkWordSearch, bkParens, bkPalPart, bkKPartition, bkCombSum2]
