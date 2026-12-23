import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { DOT, need, nums } from './algorithms1'

/*
 * Dynamic programming III, part 4: second examples. Pairing people with a
 * bitmask (always pair the first free person), digit DP with one more state
 * (no two equal neighbours), and rerooting with the two best branches
 * (the farthest node from every node).
 */

const bits = (mask: number, n: number) => mask.toString(2).padStart(n, '0')

/* ───────────────────────── 1. Pair everyone up ───────────────────────── */

export const dp3Pairs: Algorithm = {
  id: 'dp3-pairs',
  title: 'Bitmask DP: pair the first free person',
  blurb: 'best[S] = the cheapest way to pair up everyone in S. The lowest person in the set must be paired with someone, so try only their partners: n choices, not n².',
  legend: { active: 'the set being worked out', compare: 'the smaller set it comes from', done: 'finished' },
  inputs: [{ name: 'c', label: 'Pair cost (4 people, rows separated by /)', type: 'string', default: '0 3 8 4 / 3 0 2 7 / 8 2 0 5 / 4 7 5 0' }],
  random: () => {
    const d = Array.from({ length: 4 }, () => Array(4).fill(0) as number[])
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) d[i][j] = d[j][i] = rint(1, 9)
    return { c: d.map((r) => r.join(' ')).join(' / ') }
  },
  code: {
    pseudo: `
best[∅] ← 0                               // @base
for each set S with an even count, smaller first
  i ← the lowest person in S              // someone must be i's partner
  best[S] ← min over j in S, j ≠ i of best[S − {i, j}] + cost[i][j]   // @try
return best[everyone]                     // @done`,
    cpp: `
best[0] = 0;                                    // @base
for (int S = 1; S < (1 << n); S++) {
    if (__builtin_popcount(S) % 2) continue;
    int i = __builtin_ctz(S);                   // someone must be i's partner
    for (int j = i + 1; j < n; j++) if (S >> j & 1)
        best[S] = min(best[S], best[S ^ (1 << i) ^ (1 << j)] + cost[i][j]);   // @try
}
return best[(1 << n) - 1];                      // @done`,
    java: `
best[0] = 0;                                    // @base
for (int S = 1; S < (1 << n); S++) {
    if (Integer.bitCount(S) % 2 == 1) continue;
    int i = Integer.numberOfTrailingZeros(S);   // someone must be i's partner
    for (int j = i + 1; j < n; j++) if ((S >> j & 1) == 1)
        best[S] = Math.min(best[S], best[S ^ (1 << i) ^ (1 << j)] + cost[i][j]);   // @try
}
return best[(1 << n) - 1];                      // @done`,
    python: `
best[0] = 0                                   # @base
for S in range(1, 1 << n):
    if bin(S).count('1') % 2: continue
    i = (S & -S).bit_length() - 1             # someone must be i's partner
    best[S] = min(best[S ^ (1 << i) ^ (1 << j)] + cost[i][j]
                  for j in range(i + 1, n) if S >> j & 1)   # @try
return best[(1 << n) - 1]                     # @done`,
    js: `
best[0] = 0;                                    // @base
for (let S = 1; S < 1 << n; S++) {
  if (popcount(S) % 2) continue;
  const i = 31 - Math.clz32(S & -S);            // someone must be i's partner
  for (let j = i + 1; j < n; j++) if (S >> j & 1)
    best[S] = Math.min(best[S], best[S ^ (1 << i) ^ (1 << j)] + cost[i][j]);   // @try
}
return best[(1 << n) - 1];                      // @done`,
    c: `
best[0] = 0;                                    // @base
for (int S = 1; S < (1 << n); S++) {
    if (__builtin_popcount(S) % 2) continue;
    int i = __builtin_ctz(S);                   /* someone must be i's partner */
    for (int j = i + 1; j < n; j++) if (S >> j & 1) {
        int v = best[S ^ (1 << i) ^ (1 << j)] + cost[i][j];
        if (v < best[S]) best[S] = v;           // @try
    }
}
return best[(1 << n) - 1];                      // @done`,
  },
  run: ({ c }) =>
    trace((t) => {
      const rows = String(c ?? '').trim().split(/[/;]/).map((r) => r.trim().split(/\s+/).filter(Boolean).map(Number))
      need(rows.length === 4 && rows.every((r) => r.length === 4 && r.every((x) => Number.isInteger(x) && x >= 0 && x <= 99)), 'Cost: 4 rows of 4 whole numbers 0–99, rows separated by /.')
      const n = 4
      const sets = Array.from({ length: 1 << n }, (_, S) => S).filter((S) => S.toString(2).replace(/0/g, '').length % 2 === 0)
      const at = new Map(sets.map((S, k) => [S, k]))
      const best = new Map<number, number>([[0, 0]])
      const A = t.array('best', sets.map((S) => (S === 0 ? 0 : DOT)), { label: `best[S] for the sets with an even count (bits, person 0 on the right): ${sets.map((S) => bits(S, n)).join(' ')}` })
      const settled = new Set([0])
      const paint = () => { A.clear(); for (const S of settled) A.role(at.get(S)!, 'done') }
      paint()
      A.role(0, 'active')
      t.step('base', 'Nobody left: cost 0. Only sets with an even count can be paired, so the others are skipped.', { S: bits(0, n), i: '-', best: 0 })
      for (const S of sets) {
        if (S === 0) continue
        const i = 31 - Math.clz32(S & -S)
        let b = Infinity
        for (let j = i + 1; j < n; j++) {
          if (!((S >> j) & 1)) continue
          const P = S ^ (1 << i) ^ (1 << j)
          const v = best.get(P)! + rows[i][j]
          const better = v < b
          if (better) b = v
          A.set(at.get(S)!, b)
          paint()
          A.role(at.get(P)!, 'compare')
          A.role(at.get(S)!, 'active')
          t.step('try', `Set ${bits(S, n)}: its lowest person is ${i}, who needs a partner. Pair ${i} with ${j}: best[${bits(P, n)}] ${best.get(P)} + cost ${rows[i][j]} = ${v}.${better ? ' Best so far.' : ` Keep ${b}.`}`, { S: bits(S, n), i, best: b })
        }
        best.set(S, b)
        settled.add(S)
      }
      paint()
      const full = (1 << n) - 1
      A.role(at.get(full)!, 'active')
      t.step('done', `Everyone paired for ${best.get(full)}. Fixing the lowest person makes each set try at most n − 1 partners, so O(2ⁿ · n) in all.`, { S: bits(full, n), i: '-', best: best.get(full)! })
    }),
}

/* ───────────────────────── 2. Digit DP with one more state ───────────────────────── */

export const dp3DigitNoRepeat: Algorithm = {
  id: 'dp3-digit-norepeat',
  title: 'Digit DP with a state: no two equal neighbours',
  blurb: 'Count 1 … N with no two equal neighbouring digits. The state is now (place, tight, last digit). Once below N, every later digit has 9 choices (anything but the one before it).',
  legend: { active: 'the digit of N we are at', done: 'digits already copied from N', removed: 'N itself breaks the rule here' },
  inputs: [{ name: 'n', label: 'Bound N', type: 'number', default: '1213', min: 1, max: 99999 }],
  random: () => ({ n: String(rint(100, 9999)) }),
  code: {
    pseudo: `
total ← sum over shorter lengths len of 9 · 9^(len − 1)   // @short
for each place i of N, left to right
  for each digit d < N[i] (d ≥ 1 at place 0), d ≠ N[i − 1]
    total ← total + 9^(digits after i)    // @drop
  if N[i] = N[i − 1]: stop                 // N's own prefix breaks the rule  @copy
if N passed every place: total ← total + 1   // @done`,
    cpp: `
long long total = 0, p = 9;
for (int len = 1; len < L; len++, p *= 9) total += p;   // 9 · 9^(len-1)  @short
bool ok = true;
for (int i = 0; i < L && ok; i++) {
    for (int d = (i == 0 ? 1 : 0); d < N[i] - '0'; d++)
        if (i == 0 || d != N[i - 1] - '0') total += pw9[L - 1 - i];   // @drop
    if (i > 0 && N[i] == N[i - 1]) ok = false;  // @copy
}
if (ok) total++;                                // @done`,
    java: `
long total = 0, p = 9;
for (int len = 1; len < L; len++, p *= 9) total += p;   // 9 · 9^(len-1)  @short
boolean ok = true;
for (int i = 0; i < L && ok; i++) {
    for (int d = (i == 0 ? 1 : 0); d < N.charAt(i) - '0'; d++)
        if (i == 0 || d != N.charAt(i - 1) - '0') total += pw9[L - 1 - i];   // @drop
    if (i > 0 && N.charAt(i) == N.charAt(i - 1)) ok = false;   // @copy
}
if (ok) total++;                                // @done`,
    python: `
total = sum(9 ** l for l in range(1, L))      # 9 · 9^(len-1)  @short
ok = True
for i in range(L):
    for d in range(1 if i == 0 else 0, int(N[i])):
        if i == 0 or d != int(N[i - 1]):
            total += 9 ** (L - 1 - i)         # @drop
    if i > 0 and N[i] == N[i - 1]:
        ok = False; break                     # @copy
if ok: total += 1                             # @done`,
    js: `
let total = 0;
for (let len = 1; len < L; len++) total += 9 ** len;   // 9 · 9^(len-1)  @short
let ok = true;
for (let i = 0; i < L && ok; i++) {
  for (let d = i === 0 ? 1 : 0; d < +N[i]; d++)
    if (i === 0 || d !== +N[i - 1]) total += 9 ** (L - 1 - i);   // @drop
  if (i > 0 && N[i] === N[i - 1]) ok = false;   // @copy
}
if (ok) total++;                                // @done`,
    c: `
long long total = 0, p = 9;
for (int len = 1; len < L; len++, p *= 9) total += p;   /* 9 · 9^(len-1) */  // @short
int ok = 1;
for (int i = 0; i < L && ok; i++) {
    for (int d = (i == 0 ? 1 : 0); d < N[i] - '0'; d++)
        if (i == 0 || d != N[i - 1] - '0') total += pw9[L - 1 - i];   // @drop
    if (i > 0 && N[i] == N[i - 1]) ok = 0;      // @copy
}
if (ok) total++;                                // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 99999, 'Bound: 1 to 99999.')
      const D = String(N).split('').map(Number)
      const L = D.length
      const A = t.array('N', D, { label: `the bound N = ${N}`, dense: true })
      let total = 0
      for (let len = 1; len < L; len++) total += 9 ** len
      A.clear()
      t.step('short', L === 1 ? 'N has one digit, so there are no shorter numbers to count first.' : `Numbers with fewer digits than N are all below it. With len digits: 9 first digits (not 0), then 9 choices each (not the digit before): ${Array.from({ length: L - 1 }, (_, k) => `9^${k + 1}`).join(' + ')} = ${total}.`, { place: '-', total })
      let ok = true
      for (let i = 0; i < L && ok; i++) {
        const tail = L - 1 - i
        const ds: number[] = []
        for (let d = i === 0 ? 1 : 0; d < D[i]; d++) if (i === 0 || d !== D[i - 1]) ds.push(d)
        if (ds.length) {
          total += ds.length * 9 ** tail
          A.clear()
          for (let x = 0; x < i; x++) A.role(x, 'done')
          A.role(i, 'active')
          t.step('drop', `Place ${i}: put ${ds.join(', ')} instead of ${D[i]}${i > 0 ? ` (not ${D[i - 1]}, the digit before)` : ''}. ${tail === 0 ? `That is the last place, so ${ds.length} more number${ds.length === 1 ? '' : 's'}.` : `Below N now, so ${tail === 1 ? 'the last digit has' : `each of the ${tail} later digits has`} 9 choices: ${ds.length} × 9^${tail} = ${ds.length * 9 ** tail}.`} Total ${total}.`, { place: i, total })
        }
        if (i > 0 && D[i] === D[i - 1]) {
          ok = false
          A.clear()
          for (let x = 0; x < i; x++) A.role(x, 'done')
          A.role(i, 'removed')
          t.step('copy', `Place ${i}: copying ${D[i]} would put two ${D[i]}s side by side. Every number that stays equal to N here breaks the rule: stop.`, { place: i, total })
        } else {
          A.clear()
          for (let x = 0; x <= i; x++) A.role(x, 'done')
          t.step('copy', `Place ${i}: copy ${D[i]} from N and go on. The state carries the last digit, ${D[i]}.`, { place: i, total })
        }
      }
      if (ok) total++
      A.clear()
      for (let x = 0; x < L; x++) A.role(x, 'done')
      t.step('done', `${ok ? `N itself has no equal neighbours, add 1. ` : ''}${total} numbers from 1 to ${N} have no two equal neighbouring digits.`, { place: '-', total })
    }),
}

/* ───────────────────────── 3. Rerooting with the two best branches ───────────────────────── */

export const dp3RerootFar: Algorithm = {
  id: 'dp3-reroot-far',
  title: 'Rerooting: the farthest node from every node',
  blurb: 'Down pass: each node\'s two deepest branches. Across pass: up[c] = 1 + the best way out of the parent that does not go back into c. The answer is max(down, up).',
  legend: { active: 'the node being worked out', compare: 'the node its value comes from', done: 'finished in this pass', found: 'a node of greatest reach' },
  inputs: [{ name: 'parents', label: 'Parent of node 1, 2, … (smaller than the node)', type: 'array', default: '0 0 1 1 2 5', maxLen: 7, min: 0, max: 7 }],
  random: () => {
    const n = rint(5, 8)
    const cnt = Array(n).fill(0) as number[]
    const out: number[] = []
    for (let i = 1; i < n; i++) {
      let p = rint(Math.max(0, i - 3), i - 1)
      while (cnt[p] >= 2) p = rint(0, i - 1)
      cnt[p]++
      out.push(p)
    }
    return { parents: out.join(' ') }
  },
  code: {
    pseudo: `
down pass (children first):
  d1[u], d2[u] ← the two longest ways down (via different children)   // @down
across pass (parents first), up[root] ← 0:
  for each child c of u
    other ← d2[u] if d1[u] goes through c, else d1[u]
    up[c] ← 1 + max(up[u], other)          // @across
far[u] ← max(d1[u], up[u])                 // @done`,
    cpp: `
void down(int u) {
    for (int c : kids[u]) {
        down(c);
        int h = d1[c] + 1;
        if (h > d1[u]) { d2[u] = d1[u]; d1[u] = h; via[u] = c; } else if (h > d2[u]) d2[u] = h;
    }                                           // @down
}
void across(int u) {
    for (int c : kids[u]) {
        int other = via[u] == c ? d2[u] : d1[u];
        up[c] = 1 + max(up[u], other);          // @across
        across(c);
    }
}
down(0); across(0);
for (int u = 0; u < n; u++) far[u] = max(d1[u], up[u]);   // @done`,
    java: `
void down(int u) {
    for (int c : kids.get(u)) {
        down(c);
        int h = d1[c] + 1;
        if (h > d1[u]) { d2[u] = d1[u]; d1[u] = h; via[u] = c; } else if (h > d2[u]) d2[u] = h;
    }                                           // @down
}
void across(int u) {
    for (int c : kids.get(u)) {
        int other = via[u] == c ? d2[u] : d1[u];
        up[c] = 1 + Math.max(up[u], other);     // @across
        across(c);
    }
}
down(0); across(0);
for (int u = 0; u < n; u++) far[u] = Math.max(d1[u], up[u]);   // @done`,
    python: `
def down(u):
    for c in kids[u]:
        down(c)
        h = d1[c] + 1
        if h > d1[u]: d2[u], d1[u], via[u] = d1[u], h, c
        elif h > d2[u]: d2[u] = h             # @down
def across(u):
    for c in kids[u]:
        other = d2[u] if via[u] == c else d1[u]
        up[c] = 1 + max(up[u], other)         # @across
        across(c)
down(0); across(0)
far = [max(d1[u], up[u]) for u in range(n)]   # @done`,
    js: `
function down(u) {
  for (const c of kids[u]) {
    down(c);
    const h = d1[c] + 1;
    if (h > d1[u]) { d2[u] = d1[u]; d1[u] = h; via[u] = c; } else if (h > d2[u]) d2[u] = h;
  }                                             // @down
}
function across(u) {
  for (const c of kids[u]) {
    const other = via[u] === c ? d2[u] : d1[u];
    up[c] = 1 + Math.max(up[u], other);         // @across
    across(c);
  }
}
down(0); across(0);
const far = d1.map((d, u) => Math.max(d, up[u]));   // @done`,
    c: `
void down(int u) {
    for (int k = 0; k < nk[u]; k++) {
        int c = kids[u][k];
        down(c);
        int h = d1[c] + 1;
        if (h > d1[u]) { d2[u] = d1[u]; d1[u] = h; via[u] = c; } else if (h > d2[u]) d2[u] = h;
    }                                           // @down
}
void across(int u) {
    for (int k = 0; k < nk[u]; k++) {
        int c = kids[u][k];
        int other = via[u] == c ? d2[u] : d1[u];
        up[c] = 1 + (up[u] > other ? up[u] : other);   // @across
        across(c);
    }
}
down(0); across(0);
for (int u = 0; u < n; u++) far[u] = d1[u] > up[u] ? d1[u] : up[u];   // @done`,
  },
  run: ({ parents }) =>
    trace((t) => {
      const p = nums(parents)
      const n = p.length + 1
      need(n >= 2 && n <= 8, 'Parents: give 1 to 7 numbers (the parent of node 1, node 2, …).')
      p.forEach((x, i) => need(Number.isInteger(x) && x >= 0 && x <= i, `The parent of node ${i + 1} must be a node from 0 to ${i}.`))
      const kids: number[][] = Array.from({ length: n }, () => [])
      p.forEach((x, i) => kids[x].push(i + 1))
      need(kids.every((k) => k.length <= 3), 'Give each node at most 3 children, so the tree fits on screen.')
      const par = [-1, ...p]
      const T = t.tree('tree', { label: 'down pass badge: d1 · d2;  across pass badge: up · far' })
      const ids = Array.from({ length: n }, (_, u) => T.node(u))
      T.setRoot(ids[0])
      for (let u = 0; u < n; u++) for (const c of kids[u]) T.addChild(ids[u], ids[c])
      const d1 = Array(n).fill(0) as number[], d2 = Array(n).fill(0) as number[], via = Array(n).fill(-1) as number[], up = Array(n).fill(0) as number[]
      const post: number[] = [], pre: number[] = []
      const walk = (u: number) => { pre.push(u); for (const c of kids[u]) walk(c); post.push(u) }
      walk(0)
      const done = new Set<number>()
      for (const u of post) {
        for (const c of kids[u]) {
          const h = d1[c] + 1
          if (h > d1[u]) { d2[u] = d1[u]; d1[u] = h; via[u] = c } else if (h > d2[u]) d2[u] = h
        }
        T.clear()
        for (const d of done) T.role(ids[d], 'done')
        T.role(ids[u], 'active')
        T.note(ids[u], `d1 ${d1[u]} · d2 ${d2[u]}`)
        t.step('down', kids[u].length ? `Node ${u}: the longest way down is ${d1[u]} (through ${via[u]}), the longest through any other child is ${d2[u]}.` : `Leaf ${u}: no way down, d1 = d2 = 0.`, { node: u, d1: d1[u], up: '-' })
        done.add(u)
      }
      done.clear()
      done.add(0)
      T.clear().role(ids[0], 'active')
      T.note(ids[0], `up 0 · far ${d1[0]}`)
      t.step('across', `The root has no way up: up[0] = 0, so its farthest node is ${d1[0]} away (straight down).`, { node: 0, d1: d1[0], up: 0 })
      for (const c of pre) {
        if (c === 0) continue
        const u = par[c]
        const other = via[u] === c ? d2[u] : d1[u]
        up[c] = 1 + Math.max(up[u], other)
        T.clear()
        for (const d of done) T.role(ids[d], 'done')
        T.role(ids[u], 'compare').role(ids[c], 'active')
        T.note(ids[c], `up ${up[c]} · far ${Math.max(d1[c], up[c])}`)
        t.step('across', `Node ${c}: step up to ${u} (1), then the best way out of ${u} that is not back into ${c}: up ${up[u]} or down ${other}${via[u] === c ? ` (d2, since d1 goes through ${c})` : ''}. up = 1 + ${Math.max(up[u], other)} = ${up[c]}.`, { node: c, d1: d1[c], up: up[c] })
        done.add(c)
      }
      const far = d1.map((d, u) => Math.max(d, up[u]))
      const big = Math.max(...far)
      T.clear()
      for (let u = 0; u < n; u++) T.role(ids[u], far[u] === big ? 'found' : 'done')
      t.step('done', `Farthest distance from each node: ${far.join(', ')}. The largest, ${big}, is the diameter; the smallest, ${Math.min(...far)}, is at the centre. Two passes: O(n).`, { node: '-', d1: '-', up: '-' })
    }),
}

export const algorithms4 = [dp3Pairs, dp3DigitNoRepeat, dp3RerootFar]
