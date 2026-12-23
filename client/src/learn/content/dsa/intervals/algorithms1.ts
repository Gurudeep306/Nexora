import { trace } from '../../../engine/tracer'
import type { Tracer, TGrid } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Intervals, part 1: merging overlapping intervals, inserting one, the
 * intersection of two lists, and removing covered intervals.
 *
 * Intervals are drawn on a timeline: one row per interval, one column per
 * time point, the interval's letter in every cell it covers.
 */

export type Iv = [number, number]

export const LETTERS = 'ABCDEFGHIJKLMNOP'

/** Read "s e s e …" as closed intervals. */
export function pairs(v: unknown, lo = 1, hi = 8, max = 15): Iv[] {
  const a = v as number[]
  if (!Array.isArray(a) || a.length % 2 !== 0) throw new Error('Give pairs of numbers: start end start end …')
  if (a.length / 2 < lo || a.length / 2 > hi) throw new Error(`Give ${lo} to ${hi} intervals.`)
  const out: Iv[] = []
  for (let i = 0; i < a.length; i += 2) {
    const s = a[i]
    const e = a[i + 1]
    if (!Number.isInteger(s) || !Number.isInteger(e) || s < 0 || e > max) throw new Error(`Use whole numbers from 0 to ${max}.`)
    if (s > e) throw new Error(`Each interval needs start ≤ end (got ${s} ${e}).`)
    out.push([s, e])
  }
  return out
}

export const flat = (ivs: Iv[]) => ivs.flat().join(' ')

export function randomIvs(n: number, max = 15, maxLen = 5): Iv[] {
  return Array.from({ length: n }, () => {
    const s = rint(0, max - 1)
    return [s, Math.min(max, s + rint(0, maxLen))] as Iv
  })
}

export const show = (iv: Iv) => `[${iv[0]}, ${iv[1]}]`

/** A timeline grid: one row per labelled interval, columns 0..T. */
export function timeline(t: Tracer, id: string, rows: { name: string; iv: Iv | null }[], T: number, label: string): TGrid {
  const cells: Scalar[][] = rows.map(({ name, iv }) => Array.from({ length: T + 1 }, (_, c) => (iv && c >= iv[0] && c <= iv[1] ? name : null)))
  return t.grid(id, cells, {
    label,
    rowLabels: rows.map(({ name, iv }) => (iv ? `${name} ${show(iv)}` : name)),
    colLabels: Array.from({ length: T + 1 }, (_, c) => String(c)),
  })
}

/** Paint a whole row's cells with a role (free roles only: done, found, dim). */
export function paintRow(G: TGrid, r: number, iv: Iv | null, role: 'done' | 'found' | 'dim' | null) {
  if (!iv) return
  for (let c = iv[0]; c <= iv[1]; c++) G.role(r, c, role)
}

/** Write an interval into a row (clearing it first). */
export function fillRow(G: TGrid, r: number, T: number, iv: Iv | null, v: Scalar) {
  for (let c = 0; c <= T; c++) G.set(r, c, iv && c >= iv[0] && c <= iv[1] ? v : null)
}

const span = (ivs: Iv[]) => Math.max(...ivs.map((x) => x[1]))

/* ───────────────────────── Merge intervals ───────────────────────── */

export const ivMerge: Algorithm = {
  id: 'iv-merge',
  title: 'Merge overlapping intervals',
  blurb: 'Sort by start. Then walk left to right: if the next interval starts before the current block ends, it overlaps, so stretch the block; otherwise the block is finished and a new one begins.',
  legend: { active: 'the interval being read', done: 'merged result', dim: 'already merged' },
  inputs: [{ name: 'ivs', label: 'Intervals as start end pairs', type: 'array', default: '8 10 1 3 2 6 15 15 9 12 12 13', maxLen: 16 }],
  random: () => ({ ivs: flat(randomIvs(rint(4, 7))) }),
  code: {
    pseudo: `
sort intervals by start                              // @sort
cur ← first interval
for each next interval [s, e]
  if s ≤ cur.end: cur.end ← max(cur.end, e)          // @extend
  else: output cur; cur ← [s, e]                     // @close
output cur                                           // @done`,
    cpp: `
vector<array<int,2>> merge(vector<array<int,2>> v) {
    sort(v.begin(), v.end());                          // @sort
    vector<array<int,2>> out = {v[0]};
    for (size_t i = 1; i < v.size(); i++) {
        if (v[i][0] <= out.back()[1])
            out.back()[1] = max(out.back()[1], v[i][1]);  // @extend
        else out.push_back(v[i]);                      // @close
    }
    return out;                                        // @done
}`,
    java: `
static List<int[]> merge(int[][] v) {
    Arrays.sort(v, (x, y) -> x[0] - y[0]);             // @sort
    List<int[]> out = new ArrayList<>();
    out.add(v[0].clone());
    for (int i = 1; i < v.length; i++) {
        int[] last = out.get(out.size() - 1);
        if (v[i][0] <= last[1]) last[1] = Math.max(last[1], v[i][1]);  // @extend
        else out.add(v[i].clone());                    // @close
    }
    return out;                                        // @done
}`,
    python: `
def merge(v):
    v.sort()                                          # @sort
    out = [list(v[0])]
    for s, e in v[1:]:
        if s <= out[-1][1]: out[-1][1] = max(out[-1][1], e)  # @extend
        else: out.append([s, e])                      # @close
    return out                                        # @done`,
    js: `
function merge(v) {
  v.sort((x, y) => x[0] - y[0]);                       // @sort
  const out = [[...v[0]]];
  for (let i = 1; i < v.length; i++) {
    const last = out[out.length - 1];
    if (v[i][0] <= last[1]) last[1] = Math.max(last[1], v[i][1]);  // @extend
    else out.push([...v[i]]);                          // @close
  }
  return out;                                          // @done
}`,
    c: `
/* v sorted by start with qsort first */
int merge(int (*v)[2], int n, int (*out)[2]) {
    qsort(v, n, sizeof v[0], by_start);                // @sort
    int k = 0;
    out[k][0] = v[0][0]; out[k][1] = v[0][1];
    for (int i = 1; i < n; i++) {
        if (v[i][0] <= out[k][1]) { if (v[i][1] > out[k][1]) out[k][1] = v[i][1]; }  // @extend
        else { k++; out[k][0] = v[i][0]; out[k][1] = v[i][1]; }  // @close
    }
    return k + 1;                                      // @done
}`,
  },
  run: ({ ivs }) =>
    trace((t) => {
      const v = pairs(ivs).sort((a, b) => a[0] - b[0] || a[1] - b[1])
      const T = span(v)
      const rows = v.map((iv, i) => ({ name: LETTERS[i], iv: iv as Iv | null })).concat([{ name: 'merged', iv: null }])
      const G = timeline(t, 'tl', rows, T, 'timeline, sorted by start')
      const R = v.length
      t.step('sort', `Sorted by start: ${v.map((iv, i) => `${LETTERS[i]} ${show(iv)}`).join(', ')}. Now any interval that overlaps the current block comes right after it.`, { n: v.length })
      const out: Iv[] = []
      let cur: Iv = [...v[0]]
      const draw = (i: number) => {
        G.clear()
        for (let r = 0; r < i; r++) paintRow(G, r, v[r], 'dim')
        for (const iv of out) paintRow(G, R, iv, 'done')
        for (let c = 0; c <= T; c++) G.set(R, c, out.some((x) => c >= x[0] && c <= x[1]) || (c >= cur[0] && c <= cur[1]) ? '■' : null)
        paintRow(G, R, cur, 'found')
        if (i < R) G.role(i, v[i][0], 'active')
      }
      for (let i = 1; i < R; i++) {
        const [s, e] = v[i]
        draw(i)
        if (s <= cur[1]) {
          const before = cur[1]
          cur = [cur[0], Math.max(cur[1], e)]
          t.step('extend', `${LETTERS[i]} starts at ${s} ≤ ${before}, the end of the current block: they overlap. The block becomes ${show(cur)}.`, { cur: show(cur), blocks: out.length + 1 })
        } else {
          out.push(cur)
          cur = [s, e]
          t.step('close', `${LETTERS[i]} starts at ${s} > ${out[out.length - 1][1]}: a gap. Block ${show(out[out.length - 1])} is final; start a new block ${show(cur)}.`, { cur: show(cur), blocks: out.length + 1 })
        }
      }
      out.push(cur)
      draw(R)
      G.clear()
      for (let r = 0; r < R; r++) paintRow(G, r, v[r], 'dim')
      for (const iv of out) paintRow(G, R, iv, 'done')
      t.step('done', `${v.length} intervals merged into ${out.length}: ${out.map(show).join(', ')}. Sorting costs O(n log n); the walk is O(n).`, { result: out.map(show).join(' ') })
    }),
}

/* ───────────────────────── Insert an interval ───────────────────────── */

export const ivInsert: Algorithm = {
  id: 'iv-insert',
  title: 'Insert an interval into a sorted list',
  blurb: 'The list is sorted and has no overlaps. Copy every interval that ends before the new one starts, swallow every interval that overlaps it, then copy the rest. One pass, no sorting.',
  legend: { active: 'the interval being read', done: 'kept as it is', found: 'the new interval as it grows' },
  inputs: [
    { name: 'ivs', label: 'Sorted, non-overlapping intervals (pairs)', type: 'array', default: '1 2 3 5 6 7 8 10 12 15', maxLen: 16 },
    { name: 'add', label: 'New interval (start end)', type: 'array', default: '4 8', maxLen: 2 },
  ],
  random: () => {
    const v: Iv[] = []
    let x = rint(0, 1)
    while (v.length < 5 && x < 14) {
      const e = Math.min(15, x + rint(0, 2))
      v.push([x, e])
      x = e + rint(2, 3)
    }
    const s = rint(0, 12)
    return { ivs: flat(v), add: `${s} ${Math.min(15, s + rint(1, 5))}` }
  },
  code: {
    pseudo: `
i ← 0
while i < n and v[i].end < new.start: output v[i]; i++     // @before
while i < n and v[i].start ≤ new.end:                      // @absorb
  new ← [min(starts), max(ends)]; i++
output new                                                // @place
output v[i..]                                             // @after`,
    cpp: `
vector<array<int,2>> insert(const vector<array<int,2>>& v, array<int,2> nw) {
    vector<array<int,2>> out;
    size_t i = 0;
    while (i < v.size() && v[i][1] < nw[0]) out.push_back(v[i++]);  // @before
    while (i < v.size() && v[i][0] <= nw[1]) {                       // @absorb
        nw = {min(nw[0], v[i][0]), max(nw[1], v[i][1])}; i++;
    }
    out.push_back(nw);                                              // @place
    while (i < v.size()) out.push_back(v[i++]);                      // @after
    return out;
}`,
    java: `
static List<int[]> insert(int[][] v, int[] nw) {
    List<int[]> out = new ArrayList<>();
    int i = 0, s = nw[0], e = nw[1];
    while (i < v.length && v[i][1] < s) out.add(v[i++]);            // @before
    while (i < v.length && v[i][0] <= e) {                          // @absorb
        s = Math.min(s, v[i][0]); e = Math.max(e, v[i][1]); i++;
    }
    out.add(new int[]{s, e});                                       // @place
    while (i < v.length) out.add(v[i++]);                           // @after
    return out;
}`,
    python: `
def insert(v, new):
    s, e = new
    out, i = [], 0
    while i < len(v) and v[i][1] < s: out.append(v[i]); i += 1   # @before
    while i < len(v) and v[i][0] <= e:                          # @absorb
        s, e = min(s, v[i][0]), max(e, v[i][1]); i += 1
    out.append([s, e])                                         # @place
    return out + v[i:]                                         # @after`,
    js: `
function insert(v, [s, e]) {
  const out = [];
  let i = 0;
  while (i < v.length && v[i][1] < s) out.push(v[i++]);          // @before
  while (i < v.length && v[i][0] <= e) {                         // @absorb
    s = Math.min(s, v[i][0]); e = Math.max(e, v[i][1]); i++;
  }
  out.push([s, e]);                                             // @place
  while (i < v.length) out.push(v[i++]);                         // @after
  return out;
}`,
    c: `
int insert(int (*v)[2], int n, int s, int e, int (*out)[2]) {
    int i = 0, k = 0;
    while (i < n && v[i][1] < s) { out[k][0] = v[i][0]; out[k++][1] = v[i++][1]; }  // @before
    while (i < n && v[i][0] <= e) {                                                  // @absorb
        if (v[i][0] < s) s = v[i][0];
        if (v[i][1] > e) e = v[i][1];
        i++;
    }
    out[k][0] = s; out[k++][1] = e;                                                  // @place
    while (i < n) { out[k][0] = v[i][0]; out[k++][1] = v[i++][1]; }                  // @after
    return k;
}`,
  },
  run: ({ ivs, add }) =>
    trace((t) => {
      const v = pairs(ivs, 1, 8)
      for (let i = 1; i < v.length; i++) if (v[i][0] <= v[i - 1][1]) throw new Error('The list must be sorted with no overlaps.')
      const [nw] = pairs(add, 1, 1)
      const T = Math.max(span(v), nw[1])
      const R = v.length
      const rows = v.map((iv, i) => ({ name: LETTERS[i], iv })).concat([{ name: 'new', iv: nw }])
      const G = timeline(t, 'tl', rows, T, 'timeline')
      let [s, e] = nw
      const kept: number[] = []
      const swallowed: number[] = []
      const draw = (i: number) => {
        G.clear()
        for (const r of kept) paintRow(G, r, v[r], 'done')
        for (const r of swallowed) paintRow(G, r, v[r], 'dim')
        fillRow(G, R, T, [s, e], 'N')
        paintRow(G, R, [s, e], 'found')
        if (i < R) G.role(i, v[i][0], 'active')
      }
      let i = 0
      while (i < R && v[i][1] < nw[0]) {
        draw(i)
        t.step('before', `${LETTERS[i]} ${show(v[i])} ends at ${v[i][1]} < ${nw[0]}, before the new interval starts. Copy it unchanged.`, { i })
        kept.push(i)
        i++
      }
      while (i < R && v[i][0] <= e) {
        draw(i)
        const was = show([s, e])
        s = Math.min(s, v[i][0])
        e = Math.max(e, v[i][1])
        t.step('absorb', `${LETTERS[i]} ${show(v[i])} starts at ${v[i][0]} ≤ ${was.split(', ')[1].replace(']', '')}: it overlaps ${was}. Swallow it: the new interval becomes ${show([s, e])}.`, { i, new: show([s, e]) })
        swallowed.push(i)
        i++
      }
      draw(i)
      t.step('place', `${i < R ? `${LETTERS[i]} starts at ${v[i][0]} > ${e}: no more overlaps.` : 'No intervals left.'} Place ${show([s, e])} here.`, { placed: show([s, e]) })
      while (i < R) {
        kept.push(i)
        i++
      }
      draw(R)
      const result = [...v.filter((_, r) => !swallowed.includes(r) && v[r][1] < s), [s, e] as Iv, ...v.filter((_, r) => !swallowed.includes(r) && v[r][0] > e)]
      t.step('after', `Copy the rest. Result: ${result.map(show).join(', ')}. O(n), and still sorted with no overlaps.`, { result: result.map(show).join(' ') })
    }),
}

/* ───────────────────────── Intersection of two lists ───────────────────────── */

export const ivIntersect: Algorithm = {
  id: 'iv-intersect',
  title: 'Intersect two lists of intervals',
  blurb: 'Two sorted lists of free times. Look at the front of each: their overlap is [max of starts, min of ends], if that is not empty. Then drop whichever interval ends first, since it cannot meet anything else.',
  legend: { active: 'front of a list', done: 'common time found', dim: 'finished' },
  inputs: [
    { name: 'a', label: 'List A (sorted pairs)', type: 'array', default: '0 2 5 10 13 15', maxLen: 10 },
    { name: 'b', label: 'List B (sorted pairs)', type: 'array', default: '1 5 8 12 15 15', maxLen: 10 },
  ],
  random: () => {
    const mk = () => {
      const v: Iv[] = []
      let x = rint(0, 2)
      while (v.length < 4 && x <= 15) {
        const e = Math.min(15, x + rint(0, 3))
        v.push([x, e])
        x = e + rint(1, 3)
      }
      return v
    }
    return { a: flat(mk()), b: flat(mk()) }
  },
  code: {
    pseudo: `
i ← 0; j ← 0
while i < |A| and j < |B|
  lo ← max(A[i].start, B[j].start); hi ← min(A[i].end, B[j].end)
  if lo ≤ hi: output [lo, hi]                        // @common
  if A[i].end < B[j].end: i++ else j++               // @advance
                                                     // @done`,
    cpp: `
vector<array<int,2>> intersect(const vector<array<int,2>>& A, const vector<array<int,2>>& B) {
    vector<array<int,2>> out;
    size_t i = 0, j = 0;
    while (i < A.size() && j < B.size()) {
        int lo = max(A[i][0], B[j][0]), hi = min(A[i][1], B[j][1]);
        if (lo <= hi) out.push_back({lo, hi});          // @common
        if (A[i][1] < B[j][1]) i++; else j++;           // @advance
    }
    return out;                                        // @done
}`,
    java: `
static List<int[]> intersect(int[][] A, int[][] B) {
    List<int[]> out = new ArrayList<>();
    int i = 0, j = 0;
    while (i < A.length && j < B.length) {
        int lo = Math.max(A[i][0], B[j][0]), hi = Math.min(A[i][1], B[j][1]);
        if (lo <= hi) out.add(new int[]{lo, hi});      // @common
        if (A[i][1] < B[j][1]) i++; else j++;          // @advance
    }
    return out;                                        // @done
}`,
    python: `
def intersect(A, B):
    out, i, j = [], 0, 0
    while i < len(A) and j < len(B):
        lo, hi = max(A[i][0], B[j][0]), min(A[i][1], B[j][1])
        if lo <= hi: out.append([lo, hi])             # @common
        if A[i][1] < B[j][1]: i += 1                  # @advance
        else: j += 1
    return out                                        # @done`,
    js: `
function intersect(A, B) {
  const out = [];
  let i = 0, j = 0;
  while (i < A.length && j < B.length) {
    const lo = Math.max(A[i][0], B[j][0]), hi = Math.min(A[i][1], B[j][1]);
    if (lo <= hi) out.push([lo, hi]);                  // @common
    if (A[i][1] < B[j][1]) i++; else j++;              // @advance
  }
  return out;                                          // @done
}`,
    c: `
int intersect(int (*A)[2], int n, int (*B)[2], int m, int (*out)[2]) {
    int i = 0, j = 0, k = 0;
    while (i < n && j < m) {
        int lo = A[i][0] > B[j][0] ? A[i][0] : B[j][0];
        int hi = A[i][1] < B[j][1] ? A[i][1] : B[j][1];
        if (lo <= hi) { out[k][0] = lo; out[k++][1] = hi; }  // @common
        if (A[i][1] < B[j][1]) i++; else j++;          // @advance
    }
    return k;                                          // @done
}`,
  },
  run: ({ a, b }) =>
    trace((t) => {
      const A = pairs(a, 1, 5)
      const B = pairs(b, 1, 5)
      for (const L of [A, B]) for (let i = 1; i < L.length; i++) if (L[i][0] <= L[i - 1][1]) throw new Error('Each list must be sorted with no overlaps.')
      const T = Math.max(span(A), span(B))
      const rows = [
        { name: 'A', iv: null as Iv | null },
        { name: 'B', iv: null as Iv | null },
        { name: 'both', iv: null as Iv | null },
      ]
      const G = timeline(t, 'tl', rows, T, 'timeline: A, B and their common time')
      for (const [r, L, ch] of [[0, A, 'A'], [1, B, 'B']] as const) for (const iv of L) for (let c = iv[0]; c <= iv[1]; c++) G.set(r, c, ch)
      const out: Iv[] = []
      let i = 0
      let j = 0
      const draw = () => {
        G.clear()
        for (let k = 0; k < i; k++) paintRow(G, 0, A[k], 'dim')
        for (let k = 0; k < j; k++) paintRow(G, 1, B[k], 'dim')
        for (const iv of out) paintRow(G, 2, iv, 'done')
      }
      while (i < A.length && j < B.length) {
        const lo = Math.max(A[i][0], B[j][0])
        const hi = Math.min(A[i][1], B[j][1])
        draw()
        if (lo <= hi) {
          out.push([lo, hi])
          for (let c = lo; c <= hi; c++) G.set(2, c, '■')
          paintRow(G, 2, [lo, hi], 'done')
          G.role(0, A[i][0], 'active')
          t.step('common', `A ${show(A[i])} and B ${show(B[j])}: common time [max(${A[i][0]}, ${B[j][0]}), min(${A[i][1]}, ${B[j][1]})] = ${show([lo, hi])}.`, { i, j, found: out.length })
        } else {
          G.role(0, A[i][0], 'active')
          t.step('common', `A ${show(A[i])} and B ${show(B[j])}: max start ${lo} > min end ${hi}, so they do not meet.`, { i, j, found: out.length })
        }
        const dropA = A[i][1] < B[j][1]
        draw()
        if (dropA) G.role(0, A[i][0], 'active')
        else G.role(1, B[j][0], 'active')
        t.step('advance', dropA ? `A's ${show(A[i])} ends first, at ${A[i][1]}: nothing later in B can meet it. Move on in A.` : `B's ${show(B[j])} ends first (or together), at ${B[j][1]}: nothing later in A can meet it. Move on in B.`, { i: dropA ? i + 1 : i, j: dropA ? j : j + 1 })
        if (dropA) i++
        else j++
      }
      draw()
      t.step('done', `One list is used up. Common times: ${out.length ? out.map(show).join(', ') : 'none'}. O(|A| + |B|).`, { result: out.map(show).join(' ') })
    }),
}

/* ───────────────────────── Remove covered intervals ───────────────────────── */

export const ivCovered: Algorithm = {
  id: 'iv-covered',
  title: 'Remove covered intervals',
  blurb: 'Sort by start, and by end from largest to smallest on ties. Then an interval is covered exactly when its end is at most the largest end seen so far.',
  legend: { active: 'the interval being read', done: 'kept', dim: 'covered, removed' },
  inputs: [{ name: 'ivs', label: 'Intervals (pairs)', type: 'array', default: '1 4 3 6 2 8 2 5 9 12 10 11', maxLen: 16 }],
  random: () => ({ ivs: flat(randomIvs(rint(4, 7), 15, 6)) }),
  code: {
    pseudo: `
sort by start, then by end descending                // @sort
far ← −∞; kept ← 0
for each [s, e]
  if e ≤ far: covered, skip it                       // @covered
  else: kept++; far ← e                              // @keep
return kept                                          // @done`,
    cpp: `
int removeCovered(vector<array<int,2>> v) {
    sort(v.begin(), v.end(), [](auto& x, auto& y) {
        return x[0] != y[0] ? x[0] < y[0] : x[1] > y[1]; });  // @sort
    int far = INT_MIN, kept = 0;
    for (auto& [s, e] : v) {
        if (e <= far) continue;                        // @covered
        kept++; far = e;                               // @keep
    }
    return kept;                                       // @done
}`,
    java: `
static int removeCovered(int[][] v) {
    Arrays.sort(v, (x, y) -> x[0] != y[0] ? x[0] - y[0] : y[1] - x[1]);  // @sort
    int far = Integer.MIN_VALUE, kept = 0;
    for (int[] iv : v) {
        if (iv[1] <= far) continue;                    // @covered
        kept++; far = iv[1];                           // @keep
    }
    return kept;                                       // @done
}`,
    python: `
def remove_covered(v):
    v.sort(key=lambda x: (x[0], -x[1]))               # @sort
    far, kept = float('-inf'), 0
    for s, e in v:
        if e <= far: continue                         # @covered
        kept += 1; far = e                            # @keep
    return kept                                       # @done`,
    js: `
function removeCovered(v) {
  v.sort((x, y) => x[0] - y[0] || y[1] - x[1]);        // @sort
  let far = -Infinity, kept = 0;
  for (const [s, e] of v) {
    if (e <= far) continue;                            // @covered
    kept++; far = e;                                   // @keep
  }
  return kept;                                         // @done
}`,
    c: `
int remove_covered(int (*v)[2], int n) {
    qsort(v, n, sizeof v[0], by_start_then_end_desc);  // @sort
    int far = INT_MIN, kept = 0;
    for (int i = 0; i < n; i++) {
        if (v[i][1] <= far) continue;                  // @covered
        kept++; far = v[i][1];                         // @keep
    }
    return kept;                                       // @done
}`,
  },
  run: ({ ivs }) =>
    trace((t) => {
      const v = pairs(ivs).sort((a, b) => a[0] - b[0] || b[1] - a[1])
      const T = span(v)
      const G = timeline(t, 'tl', v.map((iv, i) => ({ name: LETTERS[i], iv })), T, 'timeline, by start (longer first on ties)')
      t.step('sort', `Sorted by start, longer first on equal starts: ${v.map(show).join(', ')}. A covering interval now always comes before what it covers.`, { n: v.length })
      let far = -1
      const state: ('done' | 'dim')[] = []
      for (let i = 0; i < v.length; i++) {
        G.clear()
        state.forEach((st, r) => paintRow(G, r, v[r], st))
        G.role(i, v[i][0], 'active')
        if (v[i][1] <= far) {
          state.push('dim')
          t.step('covered', `${LETTERS[i]} ${show(v[i])} ends at ${v[i][1]} ≤ ${far}, the farthest end so far. An earlier interval starts no later and ends no earlier: ${LETTERS[i]} is covered.`, { far, kept: state.filter((x) => x === 'done').length })
        } else {
          state.push('done')
          const old = far
          far = v[i][1]
          t.step('keep', old < 0 ? `${LETTERS[i]} ${show(v[i])} is the first interval, so nothing can cover it. Keep it; the farthest end is now ${far}.` : `${LETTERS[i]} ${show(v[i])} ends at ${v[i][1]} > ${old}: not covered. Keep it; the farthest end is now ${far}.`, { far, kept: state.filter((x) => x === 'done').length })
        }
      }
      G.clear()
      state.forEach((st, r) => paintRow(G, r, v[r], st))
      const kept = state.filter((x) => x === 'done').length
      t.step('done', `${kept} of ${v.length} intervals remain after removing the covered ones. O(n log n) for the sort, O(n) for the walk.`, { kept })
    }),
}
