import { trace } from '../../../engine/tracer'
import type { Algorithm, Range, Scalar } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Advanced data structures, part 2: square-root decomposition and Mo's algorithm.
 */

/** A learner's list of whole numbers, checked. */
export function numsOf(raw: unknown, name: string, max: number, lo = -99, hi = 99): number[] {
  const parts = String(raw ?? '').split(/[\s,]+/).filter(Boolean)
  if (!parts.length) throw new Error(`${name} needs at least one number.`)
  if (parts.length > max) throw new Error(`${name} can have at most ${max} numbers here, so every step stays visible.`)
  return parts.map((p) => {
    const x = Number(p)
    if (!Number.isInteger(x) || x < lo || x > hi) throw new Error(`${name}: use whole numbers from ${lo} to ${hi}.`)
    return x
  })
}

/** "l r, l r, …" pairs, each inside [0, n). */
export function pairsOf(raw: unknown, n: number, max: number): [number, number][] {
  const parts = String(raw ?? '').split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
  if (!parts.length) throw new Error('Give at least one query "l r".')
  if (parts.length > max) throw new Error(`At most ${max} queries here.`)
  return parts.map((p) => {
    const [a, b] = p.split(/\s+/).map(Number)
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b >= n || a > b) throw new Error(`Each query is "l r" with 0 ≤ l ≤ r ≤ ${n - 1}; "${p}" is not.`)
    return [a, b]
  })
}

const blockRanges = (n: number, B: number): Range[] =>
  Array.from({ length: Math.ceil(n / B) }, (_, b) => ({ from: b * B, to: Math.min(n, (b + 1) * B) - 1, role: 'dim' as const, label: `block ${b}` }))

/* ───────────────────────── Square-root decomposition ───────────────────────── */

export const adsSqrt: Algorithm = {
  id: 'ads-sqrt',
  title: 'Square-root decomposition: range sums with updates',
  blurb: 'Cut the array into blocks of about √n and keep each block’s sum. A query adds a few loose cells at the ends and whole blocks in the middle; an update fixes one block sum.',
  legend: { active: 'being added', write: 'changed', found: 'counted' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '3,1,4,1,5,9,2,6,5,3,5,8' },
    { name: 'ops', label: 'Operations ("sum l r" or "set i x", comma separated)', type: 'string', default: 'sum 1 10, set 5 2, sum 4 7' },
  ],
  random: () => {
    const n = rint(9, 14)
    const l = rint(0, n - 4)
    return { arr: Array.from({ length: n }, () => rint(0, 9)).join(','), ops: `sum ${l} ${rint(l + 2, n - 1)}, set ${rint(0, n - 1)} ${rint(0, 9)}, sum 0 ${n - 1}` }
  },
  code: {
    pseudo: `
function build(a)
  B ← ⌈√n⌉; sum[b] ← a[bB] + … + a[bB + B − 1]   // @build
function query(l, r)
  s ← 0; i ← l
  while i ≤ r and i mod B ≠ 0: s += a[i]; i++    // @left
  while i + B − 1 ≤ r: s += sum[i / B]; i += B   // @block
  while i ≤ r: s += a[i]; i++                    // @right
  return s                                       // @done
function set(i, x)
  sum[i / B] += x − a[i]; a[i] ← x               // @set`,
    cpp: `
void build() {
    B = max(1, (int)ceil(sqrt(n)));
    sum.assign((n + B - 1) / B, 0);
    for (int i = 0; i < n; i++) sum[i / B] += a[i];             // @build
}
long long query(int l, int r) {
    long long s = 0; int i = l;
    while (i <= r && i % B != 0) s += a[i++];                   // @left
    while (i + B - 1 <= r) { s += sum[i / B]; i += B; }         // @block
    while (i <= r) s += a[i++];                                 // @right
    return s;                                                   // @done
}
void set(int i, long long x) { sum[i / B] += x - a[i]; a[i] = x; }   // @set`,
    java: `
static void build() {
    B = Math.max(1, (int) Math.ceil(Math.sqrt(n)));
    sum = new long[(n + B - 1) / B];
    for (int i = 0; i < n; i++) sum[i / B] += a[i];             // @build
}
static long query(int l, int r) {
    long s = 0; int i = l;
    while (i <= r && i % B != 0) s += a[i++];                   // @left
    while (i + B - 1 <= r) { s += sum[i / B]; i += B; }         // @block
    while (i <= r) s += a[i++];                                 // @right
    return s;                                                   // @done
}
static void set(int i, long x) { sum[i / B] += x - a[i]; a[i] = x; }  // @set`,
    python: `
def build(a):
    B = max(1, math.isqrt(len(a) - 1) + 1)
    sums = [0] * ((len(a) + B - 1) // B)
    for i, x in enumerate(a):
        sums[i // B] += x                          # @build
    return B, sums

def query(l, r):
    s, i = 0, l
    while i <= r and i % B:
        s += a[i]; i += 1                          # @left
    while i + B - 1 <= r:
        s += sums[i // B]; i += B                  # @block
    while i <= r:
        s += a[i]; i += 1                          # @right
    return s                                       # @done

def set_value(i, x):
    sums[i // B] += x - a[i]; a[i] = x             # @set`,
    js: `
function build() {
  B = Math.max(1, Math.ceil(Math.sqrt(n)));
  sum = new Array(Math.ceil(n / B)).fill(0);
  for (let i = 0; i < n; i++) sum[Math.floor(i / B)] += a[i];  // @build
}
function query(l, r) {
  let s = 0, i = l;
  while (i <= r && i % B !== 0) s += a[i++];                    // @left
  while (i + B - 1 <= r) { s += sum[i / B]; i += B; }           // @block
  while (i <= r) s += a[i++];                                   // @right
  return s;                                                     // @done
}
function set(i, x) { sum[Math.floor(i / B)] += x - a[i]; a[i] = x; }   // @set`,
    c: `
void build(void) {
    B = 1; while (B * B < n) B++;
    for (int i = 0; i < n; i++) sum[i / B] += a[i];             // @build
}
long long query(int l, int r) {
    long long s = 0; int i = l;
    while (i <= r && i % B != 0) s += a[i++];                   // @left
    while (i + B - 1 <= r) { s += sum[i / B]; i += B; }         // @block
    while (i <= r) s += a[i++];                                 // @right
    return s;                                                   // @done
}
void set(int i, long long x) { sum[i / B] += x - a[i]; a[i] = x; }   // @set`,
  },
  run: ({ arr, ops }) =>
    trace((t) => {
      const a = numsOf(arr, 'Array', 16, 0, 99)
      const n = a.length
      let B = 1
      while (B * B < n) B++
      const nb = Math.ceil(n / B)
      const A = t.array('a', a.slice(), { label: `a (blocks of B = ${B})` })
      const sums = Array.from({ length: nb }, (_, b) => a.slice(b * B, (b + 1) * B).reduce((x, y) => x + y, 0))
      const S = t.array('sum', sums.slice(), { label: 'sum of each block' })
      const blocks = blockRanges(n, B)
      A.range(blocks)
      t.step('build', `n = ${n}, so blocks of B = ⌈√${n}⌉ = ${B}: ${nb} blocks. One pass stores each block’s sum: [${sums.join(', ')}].`, { B })
      const list = String(ops ?? '').split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
      if (list.length > 4) throw new Error('At most 4 operations here.')
      for (const op of list) {
        const [kind, x, y] = op.split(/\s+/)
        const p = Number(x)
        const q = Number(y)
        if (kind === 'set') {
          if (!Number.isInteger(p) || p < 0 || p >= n || !Number.isInteger(q) || q < 0 || q > 99) throw new Error(`"${op}": use "set i x" with 0 ≤ i < ${n} and 0 ≤ x ≤ 99.`)
          const b = Math.floor(p / B)
          const d = q - a[p]
          a[p] = q
          sums[b] += d
          A.set(p, q)
          S.set(b, sums[b])
          A.clear().role(p, 'write')
          S.clear().role(b, 'found')
          t.step('set', `Set a[${p}] = ${q}: only block ${b}’s sum changes, by ${d >= 0 ? '+' : '−'}${Math.abs(d)}, to ${sums[b]}. O(1).`, { i: p, x: q })
          continue
        }
        if (kind !== 'sum' || !Number.isInteger(p) || !Number.isInteger(q) || p < 0 || q >= n || p > q) throw new Error(`"${op}": use "sum l r" with 0 ≤ l ≤ r < ${n}.`)
        let s = 0
        let i = p
        let reads = 0
        const done: Range[] = []
        const show = () => A.range([...blocks, ...done])
        A.clear()
        S.clear()
        show()
        while (i <= q && i % B !== 0) {
          s += a[i]
          reads++
          A.clear().role(i, 'active')
          done.push({ from: i, to: i, role: 'found' })
          show()
          t.step('left', `a[${i}] = ${a[i]} sits in a block that starts before ${p}: add it alone. Sum ${s}.`, { l: p, r: q, i, s })
          i++
        }
        while (i + B - 1 <= q) {
          const b = i / B
          s += sums[b]
          reads++
          A.clear()
          S.clear().role(b, 'active')
          done.push({ from: i, to: i + B - 1, role: 'found', label: `block ${b}` })
          show()
          t.step('block', `Block ${b} (${i}..${i + B - 1}) lies wholly inside: add its stored sum ${sums[b]} at once. Sum ${s}.`, { l: p, r: q, i, s })
          i += B
        }
        S.clear()
        while (i <= q) {
          s += a[i]
          reads++
          A.clear().role(i, 'active')
          done.push({ from: i, to: i, role: 'found' })
          show()
          t.step('right', `a[${i}] = ${a[i]} is in the last, partly covered block: add it alone. Sum ${s}.`, { l: p, r: q, i, s })
          i++
        }
        A.clear()
        t.step('done', `sum(${p}, ${q}) = ${s} with ${reads} addition${reads === 1 ? '' : 's'} instead of ${q - p + 1}. At most B − 1 loose cells per end plus n/B blocks: O(√n).`, { l: p, r: q, s })
      }
    }),
}

/* ───────────────────────── Mo's algorithm: the order ───────────────────────── */

const moKey = (B: number) => (x: { l: number; r: number }, y: { l: number; r: number }) => {
  const bx = Math.floor(x.l / B)
  const by = Math.floor(y.l / B)
  if (bx !== by) return bx - by
  return bx % 2 ? y.r - x.r : x.r - y.r
}

export const adsMoOrder: Algorithm = {
  id: 'ads-mo-order',
  title: 'Mo’s algorithm: putting the queries in order',
  blurb: 'Answer offline queries in a clever order: by the block of l, then by r (alternating up and down). The two ends of the window then travel little in total.',
  legend: { active: 'placed now', found: 'in order' },
  inputs: [
    { name: 'n', label: 'Array length n', type: 'number', default: '16' },
    { name: 'queries', label: 'Queries "l r" (comma separated)', type: 'string', default: '9 14, 1 7, 0 15, 5 6, 2 3, 12 13, 4 10, 8 9' },
  ],
  random: () => {
    const n = 16
    return {
      n: String(n),
      queries: Array.from({ length: rint(5, 8) }, () => {
        const l = rint(0, n - 2)
        return `${l} ${rint(l, n - 1)}`
      }).join(', '),
    }
  },
  code: {
    pseudo: `
function moOrder(queries, n)
  B ← ⌊√n⌋                                         // @list
  sort queries by (l / B, then r: up in even blocks, down in odd)   // @sort
  for each query in that order: move L and R to it    // @move
  // total moves: O((n + q)·√n)                       // @done`,
    cpp: `
int B = max(1, (int)sqrt(n));                                      // @list
sort(qs.begin(), qs.end(), [&](const Q& x, const Q& y) {           // @sort
    if (x.l / B != y.l / B) return x.l / B < y.l / B;
    return (x.l / B & 1) ? x.r > y.r : x.r < y.r;
});
for (const Q& q : qs) { /* move L and R to q */ }                  // @move
// total moves: O((n + q) * sqrt(n))                               // @done`,
    java: `
int B = Math.max(1, (int) Math.sqrt(n));                           // @list
Arrays.sort(qs, (x, y) -> {                                        // @sort
    if (x.l / B != y.l / B) return x.l / B - y.l / B;
    return (x.l / B % 2 == 1) ? y.r - x.r : x.r - y.r;
});
for (Q q : qs) { /* move L and R to q */ }                         // @move
// total moves: O((n + q) * sqrt(n))                               // @done`,
    python: `
B = max(1, math.isqrt(n))                                          # @list
qs.sort(key=lambda q: (q.l // B, -q.r if (q.l // B) % 2 else q.r))   # @sort
for q in qs:
    pass  # move L and R to q                                      # @move
# total moves: O((n + q) * sqrt(n))                                # @done`,
    js: `
const B = Math.max(1, Math.floor(Math.sqrt(n)));                   // @list
qs.sort((x, y) => {                                                // @sort
  const bx = Math.floor(x.l / B), by = Math.floor(y.l / B);
  if (bx !== by) return bx - by;
  return bx % 2 ? y.r - x.r : x.r - y.r;
});
for (const q of qs) { /* move L and R to q */ }                    // @move
// total moves: O((n + q) * sqrt(n))                               // @done`,
    c: `
int B = 1; while ((B + 1) * (B + 1) <= n) B++;                     // @list
qsort(qs, q, sizeof(Q), by_mo_order);                              // @sort
for (int k = 0; k < q; k++) { /* move L and R to qs[k] */ }        // @move
/* total moves: O((n + q) * sqrt(n)) */                            // @done`,
  },
  run: ({ n: n0, queries }) =>
    trace((t) => {
      const n = Number(n0)
      if (!Number.isInteger(n) || n < 4 || n > 30) throw new Error('n must be a whole number from 4 to 30.')
      const qs = pairsOf(queries, n, 10).map(([l, r], id) => ({ id, l, r }))
      let B = 1
      while ((B + 1) * (B + 1) <= n) B++
      const rows = (list: typeof qs): Scalar[][] => list.map((q) => [`q${q.id}`, q.l, q.r, Math.floor(q.l / B)])
      const G = t.grid('Q', rows(qs), { label: 'the queries', colLabels: ['query', 'l', 'r', 'block of l'] })
      const cost = (list: typeof qs) => {
        let L = 0
        let R = -1
        let c = 0
        for (const q of list) {
          c += Math.abs(q.l - L) + Math.abs(q.r - R)
          L = q.l
          R = q.r
        }
        return c
      }
      const given = cost(qs)
      const meter = t.meter('moves', 'pointer moves', [{ label: 'input order', value: given }])
      meter.role = 'done' // a quiet tally: the frame's one current stays on the rows
      t.step('list', `${qs.length} queries on an array of ${n}. B = ⌊√${n}⌋ = ${B}, so l falls in block ⌊l / ${B}⌋. In the given order the window ends would move ${given} cells.`, { B })
      const sorted = [...qs].sort(moKey(B))
      G.rows = rows(sorted)
      G.clear()
      t.step('sort', `Sort by the block of l; inside a block by r, going up in even blocks and down in odd ones, so R sweeps back and forth instead of jumping back to the start.`, { B })
      let L = 0
      let R = -1
      let moved = 0
      sorted.forEach((q, k) => {
        const m = Math.abs(q.l - L) + Math.abs(q.r - R)
        moved += m
        meter.add(m)
        L = q.l
        R = q.r
        G.clear()
        for (let j = 0; j < k; j++) G.role(j, 0, 'found')
        G.role(k, 0, 'active')
        t.step('move', `Answer q${q.id} = [${q.l}, ${q.r}] next: L and R move ${m} cells to reach it (${moved} so far).`, { L, R, moved })
      })
      G.clear()
      sorted.forEach((_, k) => G.role(k, 0, 'found'))
      t.step('done', `${moved} moves in Mo’s order against ${given} in the given order. In general L moves O(√n) per query and R O(n) per block: O((n + q)·√n) in total.`, { moved, given })
    }),
}

/* ───────────────────────── Mo's algorithm: the window ───────────────────────── */

export const adsMoRun: Algorithm = {
  id: 'ads-mo-run',
  title: 'Mo’s algorithm: distinct values in a moving window',
  blurb: 'Keep a count of each value inside [L, R] and the number of distinct values. Moving an end adds or removes one cell in O(1).',
  legend: { new: 'added', removed: 'removed', compare: 'its count', found: 'answer' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '1,2,1,3,2,2,4,1' },
    { name: 'queries', label: 'Queries "l r" in Mo order', type: 'string', default: '0 3, 1 5, 2 7' },
  ],
  random: () => {
    const n = rint(7, 10)
    const qs = Array.from({ length: 3 }, () => {
      const l = rint(0, n - 3)
      return `${l} ${rint(l + 1, n - 1)}`
    })
    return { arr: Array.from({ length: n }, () => rint(1, 4)).join(','), queries: qs.join(', ') }
  },
  code: {
    pseudo: `
function add(i)
  cnt[a[i]] += 1; if cnt[a[i]] = 1: distinct += 1     // @add
function remove(i)
  cnt[a[i]] −= 1; if cnt[a[i]] = 0: distinct −= 1     // @remove
for each query (l, r) in Mo order
  while R < r: R++; add(R)
  while L > l: L−−; add(L)
  while R > r: remove(R); R−−
  while L < l: remove(L); L++
  answer[query] ← distinct                           // @answer`,
    cpp: `
void add(int i) { if (cnt[a[i]]++ == 0) distinct++; }        // @add
void remove(int i) { if (--cnt[a[i]] == 0) distinct--; }     // @remove
for (const Q& q : qs) {
    while (R < q.r) add(++R);
    while (L > q.l) add(--L);
    while (R > q.r) remove(R--);
    while (L < q.l) remove(L++);
    ans[q.id] = distinct;                                    // @answer
}`,
    java: `
static void add(int i) { if (cnt[a[i]]++ == 0) distinct++; }     // @add
static void remove(int i) { if (--cnt[a[i]] == 0) distinct--; }  // @remove
for (Q q : qs) {
    while (R < q.r) add(++R);
    while (L > q.l) add(--L);
    while (R > q.r) remove(R--);
    while (L < q.l) remove(L++);
    ans[q.id] = distinct;                                        // @answer
}`,
    python: `
def add(i):
    global distinct
    cnt[a[i]] += 1
    if cnt[a[i]] == 1: distinct += 1          # @add

def remove(i):
    global distinct
    cnt[a[i]] -= 1
    if cnt[a[i]] == 0: distinct -= 1          # @remove

for q in qs:
    while R < q.r: R += 1; add(R)
    while L > q.l: L -= 1; add(L)
    while R > q.r: remove(R); R -= 1
    while L < q.l: remove(L); L += 1
    ans[q.id] = distinct                      # @answer`,
    js: `
const add = (i) => { if (cnt[a[i]]++ === 0) distinct++; };      // @add
const remove = (i) => { if (--cnt[a[i]] === 0) distinct--; };   // @remove
for (const q of qs) {
  while (R < q.r) add(++R);
  while (L > q.l) add(--L);
  while (R > q.r) remove(R--);
  while (L < q.l) remove(L++);
  ans[q.id] = distinct;                                         // @answer
}`,
    c: `
void add(int i) { if (cnt[a[i]]++ == 0) distinct++; }        // @add
void remove_at(int i) { if (--cnt[a[i]] == 0) distinct--; }  // @remove
for (int k = 0; k < q; k++) {
    while (R < qs[k].r) add(++R);
    while (L > qs[k].l) add(--L);
    while (R > qs[k].r) remove_at(R--);
    while (L < qs[k].l) remove_at(L++);
    ans[qs[k].id] = distinct;                                // @answer
}`,
  },
  run: ({ arr, queries }) =>
    trace((t) => {
      const a = numsOf(arr, 'Array', 12, 0, 9)
      const n = a.length
      const qs = pairsOf(queries, n, 4)
      const A = t.array('a', a.slice(), { label: 'a' })
      const C = t.map('cnt', { label: 'count of each value in [L, R]' })
      let L = 0
      let R = -1
      let distinct = 0
      const win = () => {
        A.ptr('L', L <= R ? L : null).ptr('R', R >= 0 ? R : null)
        A.range(L <= R ? [{ from: L, to: R, role: 'dim', label: `[${L}, ${R}]` }] : [])
      }
      const add = (i: number, side: string) => {
        C.add(a[i])
        const now = C.get(a[i]) as number
        if (now === 1) distinct++
        win()
        A.clear().role(i, 'new')
        C.clear().mark(a[i], 'compare')
        t.step('add', `${side}: a[${i}] = ${a[i]} enters. count[${a[i]}] becomes ${now}${now === 1 ? ', a new value: distinct = ' + distinct : `; distinct stays ${distinct}`}.`, { L, R, distinct })
      }
      const remove = (i: number, side: string) => {
        C.add(a[i], -1)
        const now = C.get(a[i]) as number
        if (now === 0) {
          distinct--
          C.delete(a[i])
        }
        win()
        A.clear().role(i, 'removed')
        C.clear()
        if (now > 0) C.mark(a[i], 'compare')
        t.step('remove', `${side}: a[${i}] = ${a[i]} leaves. count[${a[i]}] becomes ${now}${now === 0 ? ', the last copy: distinct = ' + distinct : `; distinct stays ${distinct}`}.`, { L, R, distinct })
      }
      win()
      qs.forEach(([l, r], k) => {
        if (k === 0) {
          L = l
          R = l - 1
        }
        while (R < r) {
          R++
          add(R, 'R moves right')
        }
        while (L > l) {
          L--
          add(L, 'L moves left')
        }
        while (R > r) {
          remove(R, 'R moves left')
          R--
        }
        while (L < l) {
          remove(L, 'L moves right')
          L++
        }
        win()
        A.clear()
        C.clear()
        A.range([{ from: L, to: R, role: 'found', label: `[${L}, ${R}]` }])
        t.step('answer', `Query [${l}, ${r}] has ${distinct} distinct value${distinct === 1 ? '' : 's'}, read straight from the counter.`, { L, R, distinct })
      })
    }),
}

export const algorithms2 = [adsSqrt, adsMoOrder, adsMoRun]
