import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Merge, quick and counting sort, part 1: merging two sorted lists, top-down
 * merge sort (on the array and as a recursion tree), bottom-up merge sort,
 * and counting inversions while merging.
 */

export const nums = (v: unknown, lo = 2, hi = 10, min = -99, max = 99) => {
  const a = v as number[]
  if (!Array.isArray(a) || a.length < lo || a.length > hi) throw new Error(`Give ${lo} to ${hi} numbers.`)
  if (a.some((x) => !Number.isInteger(x) || x < min || x > max)) throw new Error(`Use whole numbers between ${min} and ${max}.`)
  return a
}

export const int = (v: unknown, name: string, lo: number, hi: number) => {
  const x = Number(v)
  if (!Number.isInteger(x) || x < lo || x > hi) throw new Error(`${name} must be a whole number from ${lo} to ${hi}.`)
  return x
}

export const sortedCheck = (a: number[], what: string) => {
  for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) throw new Error(`${what} must be sorted in increasing order.`)
  return a
}

let holes = 0
export const hole = () => ({ id: `sa-hole-${holes++}`, v: null as Scalar })

/* ───────────────────────── Merge two sorted lists ───────────────────────── */

export const saMerge: Algorithm = {
  id: 'sa-merge',
  title: 'Merging two sorted lists: always take the smaller front',
  blurb: 'Both lists are sorted, so the smallest value left is one of the two fronts. Take it, move that front on, repeat. Each step places one value: O(n + m).',
  legend: { compare: 'the two fronts compared', active: 'value just placed' },
  inputs: [
    { name: 'left', label: 'Sorted list L', type: 'array', default: '2 5 7 9', maxLen: 6 },
    { name: 'right', label: 'Sorted list R', type: 'array', default: '1 3 6 10 12', maxLen: 6 },
  ],
  random: () => ({ left: list(rarr(rint(2, 5), 1, 30).sort((x, y) => x - y)), right: list(rarr(rint(2, 5), 1, 30).sort((x, y) => x - y)) }),
  code: {
    pseudo: `
function merge(L, R)
  i ← 0; j ← 0; out ← empty
  while i < |L| and j < |R|
    compare L[i] and R[j]                            // @cmp
    append the smaller one to out, move its front    // @take
  append what is left of L or R                      // @rest
  return out                                         // @done`,
    cpp: `
vector<int> merge(const vector<int>& L, const vector<int>& R) {
    vector<int> out;
    size_t i = 0, j = 0;
    while (i < L.size() && j < R.size()) {
        bool left = L[i] <= R[j];                      // @cmp
        out.push_back(left ? L[i++] : R[j++]);         // @take
    }
    while (i < L.size()) out.push_back(L[i++]);        // @rest
    while (j < R.size()) out.push_back(R[j++]);        // @rest
    return out;                                        // @done
}`,
    java: `
static int[] merge(int[] L, int[] R) {
    int[] out = new int[L.length + R.length];
    int i = 0, j = 0, k = 0;
    while (i < L.length && j < R.length) {
        boolean left = L[i] <= R[j];                   // @cmp
        out[k++] = left ? L[i++] : R[j++];             // @take
    }
    while (i < L.length) out[k++] = L[i++];            // @rest
    while (j < R.length) out[k++] = R[j++];            // @rest
    return out;                                        // @done
}`,
    python: `
def merge(L, R):
    out, i, j = [], 0, 0
    while i < len(L) and j < len(R):
        left = L[i] <= R[j]                           # @cmp
        if left: out.append(L[i]); i += 1             # @take
        else: out.append(R[j]); j += 1                # @take
    out += L[i:] + R[j:]                              # @rest
    return out                                        # @done`,
    js: `
function merge(L, R) {
  const out = [];
  let i = 0, j = 0;
  while (i < L.length && j < R.length) {
    const left = L[i] <= R[j];                         // @cmp
    out.push(left ? L[i++] : R[j++]);                  // @take
  }
  while (i < L.length) out.push(L[i++]);               // @rest
  while (j < R.length) out.push(R[j++]);               // @rest
  return out;                                          // @done
}`,
    c: `
void merge(const int *L, int n, const int *R, int m, int *out) {
    int i = 0, j = 0, k = 0;
    while (i < n && j < m) {
        int left = L[i] <= R[j];                       // @cmp
        out[k++] = left ? L[i++] : R[j++];             // @take
    }
    while (i < n) out[k++] = L[i++];                   // @rest
    while (j < m) out[k++] = R[j++];                   // @rest
}                                                      // @done`,
  },
  run: ({ left, right }) =>
    trace((t) => {
      const l = sortedCheck(nums(left, 1, 6), 'L')
      const r = sortedCheck(nums(right, 1, 6), 'R')
      const L = t.array('L', l, { label: 'L' })
      const R = t.array('R', r, { label: 'R' })
      const O = t.array('out', new Array(l.length + r.length).fill(null), { label: 'out' })
      let i = 0
      let j = 0
      let k = 0
      let comparisons = 0
      while (i < l.length && j < r.length) {
        comparisons++
        L.clear().ptr('i', i).role(i, 'compare')
        R.clear().ptr('j', j).role(j, 'compare')
        O.clear()
        const takeLeft = l[i] <= r[j]
        t.step('cmp', `Fronts: L[${i}] = ${l[i]} and R[${j}] = ${r[j]}. ${takeLeft ? `${l[i]} ≤ ${r[j]}, so L's front is the smallest value left.` : `${r[j]} < ${l[i]}, so R's front is the smallest value left.`}`, { i, j, k, comparisons })
        if (takeLeft) {
          O.cells[k] = L.cells[i]
          L.cells[i] = hole()
          i++
        } else {
          O.cells[k] = R.cells[j]
          R.cells[j] = hole()
          j++
        }
        L.clear().ptr('i', i < l.length ? i : null)
        R.clear().ptr('j', j < r.length ? j : null)
        O.clear().role(k, 'active')
        t.step('take', `Place ${O.cells[k].v} at out[${k}].`, { i, j, k: k + 1, comparisons })
        k++
      }
      const rest = i < l.length ? 'L' : 'R'
      while (i < l.length) {
        O.cells[k++] = L.cells[i]
        L.cells[i++] = hole()
      }
      while (j < r.length) {
        O.cells[k++] = R.cells[j]
        R.cells[j++] = hole()
      }
      L.clear().ptr('i', null)
      R.clear().ptr('j', null)
      O.clear()
      t.step('rest', `One list is empty. What is left of ${rest} is already sorted and bigger than everything placed, so copy it as it is.`, { k, comparisons })
      for (let x = 0; x < k; x++) O.role(x, 'done')
      t.step('done', `Merged ${l.length + r.length} values with ${comparisons} comparisons, at most n + m − 1.`, { comparisons })
    }),
}

/* ───────────────────────── Merge sort on the array ───────────────────────── */

export const saMergeSort: Algorithm = {
  id: 'sa-merge-sort',
  title: 'Merge sort: split in half, sort each half, merge',
  blurb: 'Split until pieces have one value (already sorted), then merge pieces back together. log₂ n levels of merging, O(n) work per level.',
  legend: { window: 'the piece being split or merged', done: 'sorted piece' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '38 27 43 3 9 82 10 5', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(5, 8), 1, 99)) }),
  code: {
    pseudo: `
function mergeSort(a, lo, hi)          // sorts a[lo..hi]
  if lo ≥ hi: return
  mid ← (lo + hi) / 2                                // @split
  mergeSort(a, lo, mid); mergeSort(a, mid + 1, hi)
  merge a[lo..mid] and a[mid + 1..hi]                // @merge
// the whole array is one sorted piece              // @done`,
    cpp: `
void mergeSort(vector<int>& a, int lo, int hi, vector<int>& tmp) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;                           // @split
    mergeSort(a, lo, mid, tmp);
    mergeSort(a, mid + 1, hi, tmp);
    merge(a.begin() + lo, a.begin() + mid + 1, a.begin() + mid + 1, a.begin() + hi + 1, tmp.begin()); // @merge
    copy(tmp.begin(), tmp.begin() + (hi - lo + 1), a.begin() + lo);
}                                                      // @done`,
    java: `
static void mergeSort(int[] a, int lo, int hi, int[] tmp) {
    if (lo >= hi) return;
    int mid = (lo + hi) >>> 1;                         // @split
    mergeSort(a, lo, mid, tmp);
    mergeSort(a, mid + 1, hi, tmp);
    merge(a, lo, mid, hi, tmp);                        // @merge
}                                                      // @done`,
    python: `
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2                                 # @split
    L, R = merge_sort(a[:mid]), merge_sort(a[mid:])
    return merge(L, R)                                # @merge
# the whole array is one sorted piece                # @done`,
    js: `
function mergeSort(a) {
  if (a.length <= 1) return a;
  const mid = a.length >> 1;                           // @split
  const L = mergeSort(a.slice(0, mid)), R = mergeSort(a.slice(mid));
  return merge(L, R);                                  // @merge
}                                                      // @done`,
    c: `
void merge_sort(int *a, int lo, int hi, int *tmp) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;                           // @split
    merge_sort(a, lo, mid, tmp);
    merge_sort(a, mid + 1, hi, tmp);
    merge_range(a, lo, mid, hi, tmp);                  // @merge
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = [...nums(arr, 2, 8, 0, 99)]
      const n = a.length
      const A = t.array('a', a, { label: 'a', bars: true })
      let comparisons = 0
      const sortedRanges: [number, number][] = []
      const paint = () => {
        for (const [lo, hi] of sortedRanges) for (let x = lo; x <= hi; x++) A.role(x, 'done')
      }
      const rec = (lo: number, hi: number, depth: number) => {
        if (lo >= hi) return
        const mid = (lo + hi) >> 1
        A.clear().range([{ from: lo, to: hi, role: 'window', label: `depth ${depth}` }]).ptr('mid', mid)
        t.step('split', `Split a[${lo}..${hi}] at mid = ${mid} into a[${lo}..${mid}] and a[${mid + 1}..${hi}].`, { lo, mid, hi, depth, comparisons })
        rec(lo, mid, depth + 1)
        rec(mid + 1, hi, depth + 1)
        // Merge by cells, so values keep their identity and glide to their places.
        const left = A.cells.slice(lo, mid + 1)
        const right = A.cells.slice(mid + 1, hi + 1)
        const out = []
        let i = 0
        let j = 0
        while (i < left.length && j < right.length) {
          comparisons++
          out.push((left[i].v as number) <= (right[j].v as number) ? left[i++] : right[j++])
        }
        while (i < left.length) out.push(left[i++])
        while (j < right.length) out.push(right[j++])
        out.forEach((c, k) => (A.cells[lo + k] = c))
        for (let x = sortedRanges.length - 1; x >= 0; x--) if (sortedRanges[x][0] >= lo && sortedRanges[x][1] <= hi) sortedRanges.splice(x, 1)
        sortedRanges.push([lo, hi])
        A.clear().ptr('mid', null).range([{ from: lo, to: hi, role: 'window', label: 'merged' }])
        paint()
        t.step('merge', `Merge the two sorted halves into a[${lo}..${hi}] = ${A.values().slice(lo, hi + 1).join(' ')}.`, { lo, hi, depth, comparisons })
      }
      rec(0, n - 1, 0)
      A.clear().range([])
      for (let x = 0; x < n; x++) A.role(x, 'done')
      const levels = Math.ceil(Math.log2(n))
      t.step('done', `Sorted with ${comparisons} comparisons. ${levels} level${levels === 1 ? '' : 's'} of merging, each touching all n values: O(n log n), whatever the input.`, { comparisons, levels })
    }),
}

/* ───────────────────────── Merge sort as a recursion tree ───────────────────────── */

export const saMergeTree: Algorithm = {
  id: 'sa-merge-tree',
  title: 'The recursion tree of merge sort',
  blurb: 'Each node is one call. Splitting goes down to single values; merging comes back up, each level merging n values in total. The tree has log₂ n levels.',
  legend: { active: 'call being worked on', done: 'sorted result' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '5 2 4 7 1 3', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(4, 8), 1, 9)) }),
  code: {
    pseudo: `
function mergeSort(a)
  if |a| ≤ 1: return a                               // @leaf
  split a into halves L and R                        // @split
  return merge(mergeSort(L), mergeSort(R))           // @merge
// root holds the sorted array                       // @done`,
    cpp: `
vector<int> mergeSort(vector<int> a) {
    if (a.size() <= 1) return a;                       // @leaf
    size_t mid = a.size() / 2;                         // @split
    vector<int> L(a.begin(), a.begin() + mid), R(a.begin() + mid, a.end());
    return merge(mergeSort(L), mergeSort(R));          // @merge
}                                                      // @done`,
    java: `
static int[] mergeSort(int[] a) {
    if (a.length <= 1) return a;                       // @leaf
    int mid = a.length / 2;                            // @split
    int[] L = Arrays.copyOfRange(a, 0, mid), R = Arrays.copyOfRange(a, mid, a.length);
    return merge(mergeSort(L), mergeSort(R));          // @merge
}                                                      // @done`,
    python: `
def merge_sort(a):
    if len(a) <= 1:
        return a                                      # @leaf
    mid = len(a) // 2                                 # @split
    return merge(merge_sort(a[:mid]), merge_sort(a[mid:]))  # @merge
# root holds the sorted array                        # @done`,
    js: `
function mergeSort(a) {
  if (a.length <= 1) return a;                         // @leaf
  const mid = a.length >> 1;                           // @split
  return merge(mergeSort(a.slice(0, mid)), mergeSort(a.slice(mid))); // @merge
}                                                      // @done`,
    c: `
void merge_sort(int *a, int n, int *tmp) {
    if (n <= 1) return;                                // @leaf
    int mid = n / 2;                                   // @split
    merge_sort(a, mid, tmp);
    merge_sort(a + mid, n - mid, tmp);
    merge_halves(a, mid, n, tmp);                      // @merge
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 8, 0, 9)
      const T = t.tree('calls', { label: 'calls' })
      const fmtA = (x: number[]) => x.join(' ')
      const root = T.node(fmtA(a))
      T.setRoot(root)
      const done = new Set<string>()
      const paint = (cur: string) => {
        T.clear()
        for (const d of done) T.role(d, 'done')
        T.role(cur, 'active')
      }
      const rec = (node: string, xs: number[]): number[] => {
        if (xs.length <= 1) {
          done.add(node)
          paint(node)
          t.step('leaf', `[${fmtA(xs)}] has one value: already sorted.`, { size: xs.length })
          return xs
        }
        const mid = xs.length >> 1
        const L = T.node(fmtA(xs.slice(0, mid)))
        const R = T.node(fmtA(xs.slice(mid)))
        T.addChild(node, L)
        T.addChild(node, R)
        paint(node)
        t.step('split', `Split [${fmtA(xs)}] into [${fmtA(xs.slice(0, mid))}] and [${fmtA(xs.slice(mid))}].`, { size: xs.length })
        const l = rec(L, xs.slice(0, mid))
        const r = rec(R, xs.slice(mid))
        const out: number[] = []
        let i = 0
        let j = 0
        while (i < l.length && j < r.length) out.push(l[i] <= r[j] ? l[i++] : r[j++])
        out.push(...l.slice(i), ...r.slice(j))
        T.set(node, fmtA(out))
        done.add(node)
        paint(node)
        t.step('merge', `Merge [${fmtA(l)}] and [${fmtA(r)}] into [${fmtA(out)}].`, { size: xs.length })
        return out
      }
      const res = rec(root, a)
      T.clear()
      for (const d of done) T.role(d, 'done')
      const levels = Math.ceil(Math.log2(a.length))
      t.step('done', `Sorted: ${fmtA(res)}. The tree has ${levels} level${levels === 1 ? '' : 's'} below the root; the merges on each level handle ${a.length} values in total.`, { levels })
    }),
}

/* ───────────────────────── Bottom-up merge sort ───────────────────────── */

export const saBottomUp: Algorithm = {
  id: 'sa-bottom-up',
  title: 'Bottom-up merge sort: merge runs of 1, then 2, then 4…',
  blurb: 'No recursion: treat every value as a sorted run of length 1, merge neighbouring runs into runs of 2, then 4, until one run covers the array.',
  legend: { window: 'the two runs being merged', done: 'sorted run' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '6 3 8 1 7 2 5 4', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(5, 8), 1, 20)) }),
  code: {
    pseudo: `
function mergeSortBottomUp(a)
  for width ← 1, 2, 4, … while width < n             // @width
    for lo ← 0 step 2·width
      merge a[lo..lo+width−1] and a[lo+width..lo+2·width−1]  // @merge
  return a                                           // @done`,
    cpp: `
void mergeSortBU(vector<int>& a) {
    int n = a.size();
    vector<int> tmp(n);
    for (int w = 1; w < n; w *= 2)                     // @width
        for (int lo = 0; lo + w < n; lo += 2 * w)
            mergeRange(a, lo, lo + w - 1, min(lo + 2 * w - 1, n - 1), tmp); // @merge
}                                                      // @done`,
    java: `
static void mergeSortBU(int[] a) {
    int n = a.length;
    int[] tmp = new int[n];
    for (int w = 1; w < n; w *= 2)                     // @width
        for (int lo = 0; lo + w < n; lo += 2 * w)
            merge(a, lo, lo + w - 1, Math.min(lo + 2 * w - 1, n - 1), tmp); // @merge
}                                                      // @done`,
    python: `
def merge_sort_bu(a):
    n, w = len(a), 1
    while w < n:                                      # @width
        for lo in range(0, n - w, 2 * w):
            a[lo:lo + 2 * w] = merge(a[lo:lo + w], a[lo + w:lo + 2 * w])  # @merge
        w *= 2
    return a                                          # @done`,
    js: `
function mergeSortBU(a) {
  const n = a.length;
  for (let w = 1; w < n; w *= 2)                       // @width
    for (let lo = 0; lo + w < n; lo += 2 * w)
      a.splice(lo, 2 * w, ...merge(a.slice(lo, lo + w), a.slice(lo + w, lo + 2 * w))); // @merge
  return a;                                            // @done
}`,
    c: `
void merge_sort_bu(int *a, int n, int *tmp) {
    for (int w = 1; w < n; w *= 2)                     // @width
        for (int lo = 0; lo + w < n; lo += 2 * w)
            merge_range(a, lo, lo + w - 1, lo + 2 * w - 1 < n ? lo + 2 * w - 1 : n - 1, tmp); // @merge
}                                                      // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 8, 0, 99)
      const n = a.length
      const A = t.array('a', a, { label: 'a', bars: true })
      let comparisons = 0
      for (let w = 1; w < n; w *= 2) {
        A.clear().range([])
        t.step('width', `Runs of length ${w} are sorted. Merge neighbouring runs into runs of length ${2 * w}.`, { width: w, comparisons })
        for (let lo = 0; lo + w < n; lo += 2 * w) {
          const mid = lo + w - 1
          const hi = Math.min(lo + 2 * w - 1, n - 1)
          const left = A.cells.slice(lo, mid + 1)
          const right = A.cells.slice(mid + 1, hi + 1)
          const out = []
          let i = 0
          let j = 0
          while (i < left.length && j < right.length) {
            comparisons++
            out.push((left[i].v as number) <= (right[j].v as number) ? left[i++] : right[j++])
          }
          while (i < left.length) out.push(left[i++])
          while (j < right.length) out.push(right[j++])
          out.forEach((c, k) => (A.cells[lo + k] = c))
          A.clear().range([{ from: lo, to: hi, role: 'window', label: `run of ${hi - lo + 1}` }])
          t.step('merge', `Merge a[${lo}..${mid}] and a[${mid + 1}..${hi}]: ${A.values().slice(lo, hi + 1).join(' ')}.`, { width: w, lo, hi, comparisons })
        }
      }
      A.clear().range([])
      for (let x = 0; x < n; x++) A.role(x, 'done')
      t.step('done', `One run covers the array: sorted with ${comparisons} comparisons. No recursion, the same O(n log n).`, { comparisons })
    }),
}

/* ───────────────────────── Counting inversions while merging ───────────────────────── */

export const saInversions: Algorithm = {
  id: 'sa-inversions',
  title: 'Counting inversions during the merge',
  blurb: 'When the right half’s front is smaller than the left half’s front, it is smaller than everything left in the left half: that is (left remaining) inversions in one step.',
  legend: { compare: 'the two fronts', active: 'value just placed' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '8 4 2 1 9 3 7 5', maxLen: 8 }],
  random: () => ({ arr: list(rarr(rint(4, 8), 1, 20)) }),
  code: {
    pseudo: `
function sortCount(a)                    // returns inversions, sorts a
  split; inv ← sortCount(L) + sortCount(R)          // @halves
  merge L and R:
    if L[i] ≤ R[j]: take L[i]                        // @left
    else: take R[j]; inv ← inv + (|L| − i)          // @right
  return inv                                         // @done`,
    cpp: `
long long sortCount(vector<int>& a, int lo, int hi, vector<int>& tmp) {
    if (hi - lo < 1) return 0;
    int mid = (lo + hi) / 2;
    long long inv = sortCount(a, lo, mid, tmp) + sortCount(a, mid + 1, hi, tmp); // @halves
    int i = lo, j = mid + 1, k = 0;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];           // @left
        else { tmp[k++] = a[j++]; inv += mid - i + 1; } // @right
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    copy(tmp.begin(), tmp.begin() + k, a.begin() + lo);
    return inv;                                        // @done
}`,
    java: `
static long sortCount(int[] a, int lo, int hi, int[] tmp) {
    if (hi - lo < 1) return 0;
    int mid = (lo + hi) >>> 1;
    long inv = sortCount(a, lo, mid, tmp) + sortCount(a, mid + 1, hi, tmp); // @halves
    int i = lo, j = mid + 1, k = 0;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];           // @left
        else { tmp[k++] = a[j++]; inv += mid - i + 1; } // @right
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    System.arraycopy(tmp, 0, a, lo, k);
    return inv;                                        // @done
}`,
    python: `
def sort_count(a):
    if len(a) <= 1:
        return a, 0
    mid = len(a) // 2
    (L, x), (R, y) = sort_count(a[:mid]), sort_count(a[mid:])  # @halves
    out, i, j, inv = [], 0, 0, x + y
    while i < len(L) and j < len(R):
        if L[i] <= R[j]: out.append(L[i]); i += 1     # @left
        else: out.append(R[j]); j += 1; inv += len(L) - i  # @right
    return out + L[i:] + R[j:], inv                   # @done`,
    js: `
function sortCount(a) {
  if (a.length <= 1) return [a, 0];
  const mid = a.length >> 1;
  const [L, x] = sortCount(a.slice(0, mid)), [R, y] = sortCount(a.slice(mid)); // @halves
  const out = []; let i = 0, j = 0, inv = x + y;
  while (i < L.length && j < R.length) {
    if (L[i] <= R[j]) out.push(L[i++]);                // @left
    else { out.push(R[j++]); inv += L.length - i; }    // @right
  }
  return [out.concat(L.slice(i), R.slice(j)), inv];    // @done
}`,
    c: `
long long sort_count(int *a, int lo, int hi, int *tmp) {
    if (hi - lo < 1) return 0;
    int mid = (lo + hi) / 2;
    long long inv = sort_count(a, lo, mid, tmp) + sort_count(a, mid + 1, hi, tmp); // @halves
    int i = lo, j = mid + 1, k = 0;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];           // @left
        else { tmp[k++] = a[j++]; inv += mid - i + 1; } // @right
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (int x = 0; x < k; x++) a[lo + x] = tmp[x];
    return inv;                                        // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr, 2, 8, 0, 99)
      const n = a.length
      const mid = n >> 1
      const count = (xs: number[]) => {
        let c = 0
        for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if (xs[i] > xs[j]) c++
        return c
      }
      const lv = a.slice(0, mid)
      const rv = a.slice(mid)
      const inside = count(lv) + count(rv)
      const l = [...lv].sort((x, y) => x - y)
      const r = [...rv].sort((x, y) => x - y)
      const L = t.array('L', l, { label: 'L (sorted half)' })
      const R = t.array('R', r, { label: 'R (sorted half)' })
      const O = t.array('out', new Array(n).fill(null), { label: 'merged' })
      t.step('halves', `The recursion sorted each half and counted the inversions inside them: ${count(lv)} in the left half, ${count(rv)} in the right. Now count the pairs that cross the middle while merging.`, { inside, cross: 0 })
      let i = 0
      let j = 0
      let k = 0
      let cross = 0
      while (i < l.length && j < r.length) {
        L.clear().ptr('i', i).role(i, 'compare')
        R.clear().ptr('j', j).role(j, 'compare')
        O.clear()
        if (l[i] <= r[j]) {
          O.cells[k] = L.cells[i]
          L.cells[i] = hole()
          i++
          O.role(k, 'active')
          L.clear().ptr('i', i < l.length ? i : null)
          R.clear().ptr('j', j)
          t.step('left', `${O.cells[k].v} from L is not bigger than R's front: it makes no crossing inversion. Take it.`, { inside, cross })
        } else {
          const add = l.length - i
          cross += add
          O.cells[k] = R.cells[j]
          R.cells[j] = hole()
          j++
          O.role(k, 'active')
          L.clear().ptr('i', i)
          R.clear().ptr('j', j < r.length ? j : null)
          t.step('right', add === 1 ? `${O.cells[k].v} from R is smaller than L's front, the last value left in L: +1 inversion.` : `${O.cells[k].v} from R is smaller than L's front, so it is smaller than all ${add} values left in L: +${add} inversions at once.`, { inside, cross })
        }
        k++
      }
      while (i < l.length) {
        O.cells[k++] = L.cells[i]
        L.cells[i++] = hole()
      }
      while (j < r.length) {
        O.cells[k++] = R.cells[j]
        R.cells[j++] = hole()
      }
      L.clear().ptr('i', null)
      R.clear().ptr('j', null)
      O.clear()
      for (let x = 0; x < n; x++) O.role(x, 'done')
      t.step('done', `Total inversions: ${inside} inside the halves + ${cross} across = ${inside + cross}. Each merge counts its crossing pairs in O(n), so the whole count is O(n log n).`, { inside, cross, total: inside + cross })
    }),
}
