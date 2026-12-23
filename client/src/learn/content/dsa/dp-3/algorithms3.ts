import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { DOT, need, nums } from './algorithms1'

/*
 * Dynamic programming III, part 3: making transitions cheaper. Enumerating
 * submasks, a monotonic deque for a sliding-window maximum, divide and
 * conquer on the optimum split, and the convex hull trick (why some lines
 * never win, then the running version).
 */

const bitsOf = (x: number, n: number) => x.toString(2).padStart(n, '0')
/** A line m·x + b written the way a person would: 2x + 3, −x + 14, 8. */
export const lineText = (m: number, b: number) => {
  const mx = m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : `${m < 0 ? '−' : ''}${Math.abs(m)}x`
  if (!mx) return `${b < 0 ? '−' : ''}${Math.abs(b)}`
  return b === 0 ? mx : `${mx} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`
}
/** A number as a term in a sum: 5 or (−3). */
const term = (v: number) => (v < 0 ? `(−${-v})` : String(v))
const signed = (v: number) => (v < 0 ? `−${-v}` : String(v))

/* ───────────────────────── 1. Every submask of a mask ───────────────────────── */

export const dp3Submasks: Algorithm = {
  id: 'dp3-submasks',
  title: 'Every subset of a set: sub = (sub − 1) & mask',
  blurb: 'Subtract 1 to step down, then AND with the mask to drop bits that are not in it. Starting from the mask itself, this visits every subset once, largest first.',
  legend: { found: 'a bit in the current subset', dim: 'a bit not in the mask', done: 'a mask bit left out of this subset' },
  inputs: [{ name: 'mask', label: 'Mask (in binary, up to 6 bits)', type: 'string', default: '1011' }],
  random: () => {
    const n = rint(4, 5)
    let m = 0
    while (m.toString(2).replace(/0/g, '').length < 3) m = rint(1, (1 << n) - 1)
    return { mask: bitsOf(m, n) }
  },
  code: {
    pseudo: `
sub ← mask                                // @start
while sub > 0
  use(sub)                                // @visit
  sub ← (sub − 1) AND mask
use(0)                                    // the empty set  @done`,
    cpp: `
for (int sub = mask; sub > 0; sub = (sub - 1) & mask)   // @start
    use(sub);                                   // @visit
use(0);                                         // the empty set  @done`,
    java: `
for (int sub = mask; sub > 0; sub = (sub - 1) & mask)   // @start
    use(sub);                                   // @visit
use(0);                                         // the empty set  @done`,
    python: `
sub = mask                                    # @start
while sub > 0:
    use(sub)                                  # @visit
    sub = (sub - 1) & mask
use(0)                                        # the empty set  @done`,
    js: `
for (let sub = mask; sub > 0; sub = (sub - 1) & mask)   // @start
  use(sub);                                     // @visit
use(0);                                         // the empty set  @done`,
    c: `
for (int sub = mask; sub > 0; sub = (sub - 1) & mask)   // @start
    use(sub);                                   // @visit
use(0);                                         /* the empty set */  // @done`,
  },
  run: ({ mask }) =>
    trace((t) => {
      const text = String(mask ?? '').trim()
      need(/^[01]{2,6}$/.test(text) && text.includes('1'), 'Mask: 2 to 6 binary digits with at least one 1.')
      const n = text.length
      const M = parseInt(text, 2)
      const A = t.array('sub', text.split('').map(Number), { label: `sub, bit by bit (mask ${text})` })
      const paint = (sub: number) => {
        A.clear()
        for (let i = 0; i < n; i++) {
          const b = n - 1 - i
          A.set(i, (sub >> b) & 1)
          if (!((M >> b) & 1)) A.role(i, 'dim')
          else if ((sub >> b) & 1) A.role(i, 'found')
          else A.role(i, 'done')
        }
      }
      paint(M)
      t.step('start', `Start with sub = mask = ${text}. Its ${M.toString(2).replace(/0/g, '').length} one-bits give ${1 << M.toString(2).replace(/0/g, '').length} subsets.`, { sub: text, count: 0 })
      let count = 0
      for (let sub = M; sub > 0; sub = (sub - 1) & M) {
        count++
        paint(sub)
        const nxt = (sub - 1) & M
        t.step('visit', `Subset ${count}: ${bitsOf(sub, n)}. Next: ${bitsOf(sub, n)} − 1 = ${bitsOf(sub - 1, n)}, AND mask = ${bitsOf(nxt, n)}.`, { sub: bitsOf(sub, n), count })
      }
      count++
      paint(0)
      t.step('done', `Last, the empty set ${bitsOf(0, n)}: ${count} subsets in all. Over every mask of n bits this costs 3ⁿ in total, since each bit is out of the mask, in the subset, or only in the mask.`, { sub: bitsOf(0, n), count })
    }),
}

/* ───────────────────────── 2. Monotonic deque: best of the last k ───────────────────────── */

export const dp3MonoQueue: Algorithm = {
  id: 'dp3-mono-queue',
  title: 'Monotonic deque: best of the last k in O(1)',
  blurb: 'score[i] = a[i] + the best score among the last k squares. Keep a deque of indices whose scores fall from front to back: the front is the best, too-old ones leave at the front, beaten ones leave at the back.',
  legend: { active: 'the square being worked out', compare: 'the best of the window (deque front)', window: 'the last k squares', done: 'finished' },
  inputs: [
    { name: 'a', label: 'Points on each square', type: 'array', default: '1 -1 -2 4 -7 3', maxLen: 9, min: -9, max: 9 },
    { name: 'k', label: 'Longest jump k', type: 'number', default: '2', min: 1, max: 4 },
  ],
  random: () => ({ a: Array.from({ length: rint(6, 8) }, () => rint(-8, 8)).join(' '), k: String(rint(2, 3)) }),
  code: {
    pseudo: `
score[0] ← a[0]; deque ← [0]              // @start
for i from 1 to n − 1
  while front < i − k: pop front          // too far back  @old
  score[i] ← a[i] + score[front]          // @take
  while score[back] ≤ score[i]: pop back  // never the best again  @beaten
  push i at back                          // @push
return score[n − 1]                       // @done`,
    cpp: `
score[0] = a[0]; deque<int> dq{0};              // @start
for (int i = 1; i < n; i++) {
    while (dq.front() < i - k) dq.pop_front();  // @old
    score[i] = a[i] + score[dq.front()];        // @take
    while (!dq.empty() && score[dq.back()] <= score[i]) dq.pop_back();   // @beaten
    dq.push_back(i);                            // @push
}
return score[n - 1];                            // @done`,
    java: `
score[0] = a[0]; ArrayDeque<Integer> dq = new ArrayDeque<>(List.of(0));   // @start
for (int i = 1; i < n; i++) {
    while (dq.peekFirst() < i - k) dq.pollFirst();   // @old
    score[i] = a[i] + score[dq.peekFirst()];    // @take
    while (!dq.isEmpty() && score[dq.peekLast()] <= score[i]) dq.pollLast();   // @beaten
    dq.addLast(i);                              // @push
}
return score[n - 1];                            // @done`,
    python: `
score[0] = a[0]; dq = deque([0])              # @start
for i in range(1, n):
    while dq[0] < i - k: dq.popleft()         # @old
    score[i] = a[i] + score[dq[0]]            # @take
    while dq and score[dq[-1]] <= score[i]: dq.pop()   # @beaten
    dq.append(i)                              # @push
return score[n - 1]                           # @done`,
    js: `
score[0] = a[0]; const dq = [0]; let head = 0;  // @start
for (let i = 1; i < n; i++) {
  while (dq[head] < i - k) head++;              // @old
  score[i] = a[i] + score[dq[head]];            // @take
  while (dq.length > head && score[dq[dq.length - 1]] <= score[i]) dq.pop();   // @beaten
  dq.push(i);                                   // @push
}
return score[n - 1];                            // @done`,
    c: `
score[0] = a[0]; int h = 0, t = 0; dq[t++] = 0; // @start
for (int i = 1; i < n; i++) {
    while (dq[h] < i - k) h++;                  // @old
    score[i] = a[i] + score[dq[h]];             // @take
    while (t > h && score[dq[t - 1]] <= score[i]) t--;   // @beaten
    dq[t++] = i;                                // @push
}
return score[n - 1];                            // @done`,
  },
  run: ({ a, k }) =>
    trace((t) => {
      const v = nums(a)
      const K = Math.trunc(Number(k))
      need(v.length >= 3 && v.length <= 9 && v.every((x) => Number.isInteger(x) && x >= -9 && x <= 9), 'Points: 3 to 9 whole numbers from −9 to 9.')
      need(K >= 1 && K <= 4, 'Longest jump: 1 to 4.')
      const n = v.length
      const score = Array(n).fill(0) as number[]
      score[0] = v[0]
      const S = t.array('score', [v[0], ...Array(n - 1).fill(DOT)], { label: `score[i]: the best total ending on square i (a = ${v.join(' ')})` })
      const D = t.array('dq', [0], { label: 'deque of indices: scores fall from front to back' })
      let dq = [0]
      const show = (i: number, front: boolean) => {
        S.clear()
        for (let j = 0; j < i; j++) S.role(j, 'done')
        for (let j = Math.max(0, i - K); j < i; j++) if (!(front && j === dq[0])) S.role(j, 'window')
        if (front && dq.length) S.role(dq[0], 'compare')
        if (i < n) S.role(i, 'active')
        while (D.values().length) D.remove(0)
        for (const x of dq) D.push(x)
      }
      show(0, false)
      S.clear()
      S.role(0, 'active')
      t.step('start', `You start on square 0 with ${signed(v[0])} point${Math.abs(v[0]) === 1 ? '' : 's'}. From each square you may jump 1 to ${K} squares forward.`, { i: 0, front: 0, score: v[0] })
      for (let i = 1; i < n; i++) {
        if (dq[0] < i - K) {
          const gone: number[] = []
          while (dq[0] < i - K) gone.push(dq.shift()!)
          show(i, false)
          t.step('old', `Square ${i}: index ${gone.join(', ')} ${gone.length === 1 ? 'is' : 'are'} more than ${K} back, so ${gone.length === 1 ? 'it leaves' : 'they leave'} from the front.`, { i, front: dq[0], score: '-' })
        }
        score[i] = v[i] + score[dq[0]]
        S.set(i, score[i])
        show(i, true)
        t.step('take', `The front, square ${dq[0]}, has the best score in the window: ${signed(score[dq[0]])}. score[${i}] = ${signed(v[i])} + ${term(score[dq[0]])} = ${signed(score[i])}.`, { i, front: dq[0], score: score[i] })
        const beaten: number[] = []
        while (dq.length && score[dq[dq.length - 1]] <= score[i]) beaten.push(dq.pop()!)
        if (beaten.length) {
          show(i, false)
          t.step('beaten', `${beaten.length === 1 ? `Square ${beaten[0]} has` : `Squares ${beaten.join(' and ')} have`} a score ≤ ${signed(score[i])} and ${beaten.length === 1 ? 'is' : 'are'} older than ${i}: ${beaten.length === 1 ? 'it can' : 'they can'} never be the best again. Pop from the back.`, { i, front: dq[0] ?? '-', score: score[i] })
        }
        dq.push(i)
        show(i, false)
        t.step('push', `Push ${i} at the back. Deque [${dq.join(', ')}]: scores ${dq.map((x) => signed(score[x])).join(' ≥ ')}.`, { i, front: dq[0], score: score[i] })
      }
      dq = []
      show(n, false)
      t.step('done', `Best total ${score[n - 1]}. Each index is pushed once and popped at most once: O(n) instead of O(n·k).`, { i: n - 1, front: '-', score: score[n - 1] })
    }),
}

/* ───────────────────────── 3. Divide and conquer optimisation ───────────────────────── */

export const dp3DivideConquer: Algorithm = {
  id: 'dp3-divide-conquer',
  title: 'Divide and conquer optimisation: the best split only moves right',
  blurb: 'Cut the array into g groups, cost = sum of (group total)². The best start of the last group, opt(i), never moves left as i grows. Solve the middle i first; its opt splits the search for both halves.',
  legend: { active: 'the cell being worked out', compare: 'the best previous cell it uses', done: 'finished' },
  inputs: [
    { name: 'a', label: 'Array', type: 'array', default: '3 1 4 1 5 9 2', maxLen: 8, min: 1, max: 9 },
    { name: 'g', label: 'Groups', type: 'number', default: '3', min: 2, max: 3 },
  ],
  random: () => ({ a: Array.from({ length: rint(6, 8) }, () => rint(1, 9)).join(' '), g: String(rint(2, 3)) }),
  code: {
    pseudo: `
row 1: dp[1][i] ← cost(0, i)              // @first
for each group count g ≥ 2
  solve(g, lo = 1, hi = n, optLo = 0, optHi = n − 1)
solve(g, lo, hi, optLo, optHi):
  if lo > hi: return
  mid ← (lo + hi) / 2
  dp[g][mid] ← min over j in [optLo, min(mid − 1, optHi)]
                of dp[g − 1][j] + cost(j, mid)   // @mid
  solve(g, lo, mid − 1, optLo, opt)       // left half searches up to opt
  solve(g, mid + 1, hi, opt, optHi)       // right half starts at opt
return dp[G][n]                           // @done`,
    cpp: `
void solve(int g, int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2, opt = optLo;
    dp[g][mid] = INF;
    for (int j = optLo; j <= min(mid - 1, optHi); j++) {
        long long c = dp[g - 1][j] + cost(j, mid);
        if (c < dp[g][mid]) { dp[g][mid] = c; opt = j; }
    }                                           // @mid
    solve(g, lo, mid - 1, optLo, opt);
    solve(g, mid + 1, hi, opt, optHi);
}
for (int i = 1; i <= n; i++) dp[1][i] = cost(0, i);   // @first
for (int g = 2; g <= G; g++) solve(g, 1, n, 0, n - 1);
return dp[G][n];                                // @done`,
    java: `
void solve(int g, int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2, opt = optLo;
    dp[g][mid] = INF;
    for (int j = optLo; j <= Math.min(mid - 1, optHi); j++) {
        long c = dp[g - 1][j] + cost(j, mid);
        if (c < dp[g][mid]) { dp[g][mid] = c; opt = j; }
    }                                           // @mid
    solve(g, lo, mid - 1, optLo, opt);
    solve(g, mid + 1, hi, opt, optHi);
}
for (int i = 1; i <= n; i++) dp[1][i] = cost(0, i);   // @first
for (int g = 2; g <= G; g++) solve(g, 1, n, 0, n - 1);
return dp[G][n];                                // @done`,
    python: `
def solve(g, lo, hi, opt_lo, opt_hi):
    if lo > hi: return
    mid = (lo + hi) // 2
    best, opt = INF, opt_lo
    for j in range(opt_lo, min(mid - 1, opt_hi) + 1):
        c = dp[g - 1][j] + cost(j, mid)
        if c < best: best, opt = c, j
    dp[g][mid] = best                         # @mid
    solve(g, lo, mid - 1, opt_lo, opt)
    solve(g, mid + 1, hi, opt, opt_hi)
for i in range(1, n + 1): dp[1][i] = cost(0, i)   # @first
for g in range(2, G + 1): solve(g, 1, n, 0, n - 1)
return dp[G][n]                               # @done`,
    js: `
function solve(g, lo, hi, optLo, optHi) {
  if (lo > hi) return;
  const mid = (lo + hi) >> 1; let opt = optLo;
  dp[g][mid] = Infinity;
  for (let j = optLo; j <= Math.min(mid - 1, optHi); j++) {
    const c = dp[g - 1][j] + cost(j, mid);
    if (c < dp[g][mid]) { dp[g][mid] = c; opt = j; }
  }                                             // @mid
  solve(g, lo, mid - 1, optLo, opt);
  solve(g, mid + 1, hi, opt, optHi);
}
for (let i = 1; i <= n; i++) dp[1][i] = cost(0, i);   // @first
for (let g = 2; g <= G; g++) solve(g, 1, n, 0, n - 1);
return dp[G][n];                                // @done`,
    c: `
void solve(int g, int lo, int hi, int optLo, int optHi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2, opt = optLo;
    dp[g][mid] = INF;
    for (int j = optLo; j <= (mid - 1 < optHi ? mid - 1 : optHi); j++) {
        long long c = dp[g - 1][j] + cost(j, mid);
        if (c < dp[g][mid]) { dp[g][mid] = c; opt = j; }
    }                                           // @mid
    solve(g, lo, mid - 1, optLo, opt);
    solve(g, mid + 1, hi, opt, optHi);
}
for (int i = 1; i <= n; i++) dp[1][i] = cost(0, i);   // @first
for (int g = 2; g <= G; g++) solve(g, 1, n, 0, n - 1);
return dp[G][n];                                // @done`,
  },
  run: ({ a, g }) =>
    trace((t) => {
      const v = nums(a)
      const G = Math.trunc(Number(g))
      need(v.length >= 3 && v.length <= 8 && v.every((x) => Number.isInteger(x) && x >= 1 && x <= 9), 'Array: 3 to 8 numbers from 1 to 9.')
      need(G >= 2 && G <= 3 && G <= v.length, 'Groups: 2 or 3, and no more than the array length.')
      const n = v.length
      const pre = [0]
      for (const x of v) pre.push(pre[pre.length - 1] + x)
      const cost = (j: number, i: number) => (pre[i] - pre[j]) ** 2
      const INF = Number.MAX_SAFE_INTEGER
      const dp = Array.from({ length: G + 1 }, () => Array(n + 1).fill(INF) as number[])
      dp[0][0] = 0
      const grid = t.grid(
        'dp',
        Array.from({ length: G }, () => Array.from({ length: n + 1 }, (_, i) => (i === 0 ? '–' : DOT))),
        { label: 'dp[g][i]: cheapest way to cut the first i numbers into g groups', rowLabels: Array.from({ length: G }, (_, r) => `${r + 1} group${r ? 's' : ''}`), colLabels: Array.from({ length: n + 1 }, (_, i) => `i=${i}`) },
      )
      const doneCells = new Set<string>()
      const paint = () => {
        grid.clear()
        for (const k of doneCells) { const [r, c] = k.split(',').map(Number); grid.role(r, c, 'done') }
      }
      for (let i = 1; i <= n; i++) { dp[1][i] = cost(0, i); grid.set(0, i, dp[1][i]); doneCells.add(`0,${i}`) }
      paint()
      t.step('first', `One group: the cost is (sum of the first i)². Row 1 is ${dp[1].slice(1).join(', ')}.`, { g: 1, mid: '-', opt: '-', tried: '-' })
      let tried = 0
      for (let gg = 2; gg <= G; gg++) {
        const solve = (lo: number, hi: number, optLo: number, optHi: number) => {
          if (lo > hi) return
          const mid = (lo + hi) >> 1
          let opt = optLo
          const top = Math.min(mid - 1, optHi)
          for (let j = optLo; j <= top; j++) {
            tried++
            const c = dp[gg - 1][j] + cost(j, mid)
            if (dp[gg - 1][j] < INF && c < dp[gg][mid]) { dp[gg][mid] = c; opt = j }
          }
          const ok = dp[gg][mid] < INF
          grid.set(gg - 1, mid, ok ? dp[gg][mid] : '∞')
          paint()
          if (ok && opt >= 1) grid.role(gg - 2, opt, 'compare')
          grid.role(gg - 1, mid, 'active')
          t.step('mid', ok
            ? `${gg} groups, i = ${mid} (middle of ${lo}…${hi}): try the last group starting at j = ${optLo}…${top}. Best j = ${opt}: dp[${gg - 1}][${opt}] ${dp[gg - 1][opt]} + (${pre[mid] - pre[opt]})² = ${dp[gg][mid]}. Left half searches j ≤ ${opt}, right half j ≥ ${opt}.`
            : `${gg} groups, i = ${mid}: fewer than ${gg} numbers, so no way to cut. ∞.`, { g: gg, mid, opt: ok ? opt : '-', tried })
          doneCells.add(`${gg - 1},${mid}`)
          solve(lo, mid - 1, optLo, opt)
          solve(mid + 1, hi, opt, optHi)
        }
        solve(1, n, 0, n - 1)
      }
      paint()
      grid.role(G - 1, n, 'active')
      t.step('done', `Cheapest cut into ${G} groups: ${dp[G][n]}. ${tried} split points tried; trying all would be about ${(G - 1) * (n * (n + 1)) / 2}. In general O(g · n log n) instead of O(g · n²).`, { g: G, mid: n, opt: '-', tried })
    }),
}

/* ───────────────────────── 4. Convex hull trick: why lines drop out ───────────────────────── */

export const dp3ChtEnvelope: Algorithm = {
  id: 'dp3-cht-envelope',
  title: 'Convex hull trick: some lines never win',
  blurb: 'min over j of (m_j · x + b_j) is a lower envelope of lines. Scan x from left to right: the winning line only changes to a smaller slope, and a line that never wins can be deleted for good.',
  legend: { active: 'the smallest value at this x', best: 'won at an earlier x', dim: 'a line that never wins' },
  inputs: [{ name: 'lines', label: 'Lines "m b", separated by /', type: 'string', default: '4 0 / 2 3 / 1 9 / 0 8 / -1 14' }],
  random: () => {
    const k = rint(3, 4)
    const ms = Array.from({ length: k }, (_, i) => 4 - 2 * i + rint(0, 1))
    return { lines: ms.map((m, i) => `${m} ${i * 3 + rint(0, 4)}`).join(' / ') }
  },
  code: {
    pseudo: `
for x from 0 to X                         // @x
  best ← min over lines of m · x + b
lines that are never the minimum can be removed   // @done`,
    cpp: `
for (int x = 0; x <= X; x++) {
    long long best = LLONG_MAX;
    for (auto [m, b] : lines) best = min(best, m * x + b);
}                                               // @x
// a line never at the minimum is not needed  @done`,
    java: `
for (int x = 0; x <= X; x++) {
    long best = Long.MAX_VALUE;
    for (long[] l : lines) best = Math.min(best, l[0] * x + l[1]);
}                                               // @x
// a line never at the minimum is not needed  @done`,
    python: `
for x in range(X + 1):
    best = min(m * x + b for m, b in lines)   # @x
# a line never at the minimum is not needed   @done`,
    js: `
for (let x = 0; x <= X; x++) {
  let best = Infinity;
  for (const [m, b] of lines) best = Math.min(best, m * x + b);
}                                               // @x
// a line never at the minimum is not needed  @done`,
    c: `
for (int x = 0; x <= X; x++) {
    long long best = LLONG_MAX;
    for (int j = 0; j < k; j++) if (m[j] * x + b[j] < best) best = m[j] * x + b[j];
}                                               // @x
/* a line never at the minimum is not needed */  // @done`,
  },
  run: ({ lines }) =>
    trace((t) => {
      const L = String(lines ?? '').trim().split(/[/;]/).map((p) => p.trim().split(/\s+/).map(Number))
      need(L.length >= 2 && L.length <= 5 && L.every((p) => p.length === 2 && p.every((x) => Number.isInteger(x) && Math.abs(x) <= 20)), 'Lines: 2 to 5 pairs "m b" (whole numbers −20 to 20), separated by /.')
      const X = 6
      const grid = t.grid('val', L.map(() => Array(X + 1).fill(DOT)), {
        label: 'value of each line m·x + b at x = 0 … 6',
        rowLabels: L.map(([m, b]) => lineText(m, b)),
        colLabels: Array.from({ length: X + 1 }, (_, x) => `x=${x}`),
      })
      const winners: number[] = []
      for (let x = 0; x <= X; x++) {
        let w = 0
        L.forEach(([m, b], j) => {
          grid.set(j, x, m * x + b)
          if (m * x + b < L[w][0] * x + L[w][1] || (m * x + b === L[w][0] * x + L[w][1] && m < L[w][0])) w = j
        })
        winners.push(w)
        grid.clear()
        winners.slice(0, -1).forEach((r, c) => grid.role(r, c, 'best'))
        grid.role(w, x, 'active')
        const changed = x > 0 && winners[x - 1] !== w
        t.step('x', `x = ${x}: the smallest is line ${lineText(L[w][0], L[w][1])} = ${signed(L[w][0] * x + L[w][1])}.${changed ? ' The winner changed to a line with a smaller slope.' : ''}`, { x, winner: lineText(L[w][0], L[w][1]), min: L[w][0] * x + L[w][1] })
      }
      const never = L.map((_, j) => j).filter((j) => !winners.includes(j))
      grid.clear()
      winners.forEach((r, c) => grid.role(r, c, 'best'))
      for (const j of never) for (let x = 0; x <= X; x++) grid.role(j, x, 'dim')
      t.step('done', never.length
        ? `${never.map((j) => lineText(L[j][0], L[j][1])).join(' and ')} never ${never.length === 1 ? 'wins' : 'win'}: delete ${never.length === 1 ? 'it' : 'them'}. What is left is the lower envelope; the hull keeps only those lines.`
        : 'Every line wins somewhere here, so the lower envelope keeps them all. The winners go to smaller and smaller slopes as x grows.', { x: '-', winner: '-', min: '-' })
    }),
}

/* ───────────────────────── 5. Convex hull trick: running it in a DP ───────────────────────── */

export const dp3ChtRun: Algorithm = {
  id: 'dp3-cht-run',
  title: 'Convex hull trick in a DP: frog jumps with cost (h_i − h_j)² + C',
  blurb: 'dp[i] = min over j < i of dp[j] + (h_i − h_j)² + C. Expand: h_i² + C + min over j of (−2h_j · h_i + dp[j] + h_j²). Each j is a line; each i asks for the lowest line at x = h_i.',
  legend: { active: 'the stone being worked out', compare: 'the hull lines being compared', removed: 'a line dropped from the hull', done: 'finished' },
  inputs: [
    { name: 'h', label: 'Heights (increasing)', type: 'array', default: '1 2 3 5 8 9', maxLen: 7, min: 0, max: 20 },
    { name: 'c', label: 'Cost per jump C', type: 'number', default: '6', min: 0, max: 30 },
  ],
  random: () => {
    const n = rint(5, 7)
    const h: number[] = [rint(0, 2)]
    for (let i = 1; i < n; i++) h.push(h[i - 1] + rint(1, 3))
    return { h: h.join(' '), c: String(rint(2, 12)) }
  },
  code: {
    pseudo: `
dp[0] ← 0; hull ← [line of stone 0]       // @start
for i from 1 to n − 1
  while the second hull line is lower at h[i]: drop the first   // @query
  dp[i] ← h[i]² + C + first line at h[i]  // @eval
  while the last line is never lowest once line i is in: drop it   // @add
  add line i (m = −2h[i], b = dp[i] + h[i]²)   // @push
return dp[n − 1]                          // @done`,
    cpp: `
auto val = [&](int j, ll x) { return M[j] * x + B[j]; };
auto bad = [&](int a, int b, int c) {           // is b never the lowest?
    return (__int128)(B[c] - B[a]) * (M[a] - M[b]) <= (__int128)(B[b] - B[a]) * (M[a] - M[c]); };
dp[0] = 0; add(0); int head = 0;                // @start
for (int i = 1; i < n; i++) {
    while (head + 1 < hull.size() && val(hull[head + 1], h[i]) <= val(hull[head], h[i])) head++;   // @query
    dp[i] = h[i] * h[i] + C + val(hull[head], h[i]);   // @eval
    M[i] = -2 * h[i]; B[i] = dp[i] + h[i] * h[i];
    while (hull.size() - head >= 2 && bad(hull[hull.size() - 2], hull.back(), i)) hull.pop_back();   // @add
    hull.push_back(i);                          // @push
}
return dp[n - 1];                               // @done`,
    java: `
dp[0] = 0; hull.add(0); int head = 0;           // @start
for (int i = 1; i < n; i++) {
    while (head + 1 < hull.size() && val(hull.get(head + 1), h[i]) <= val(hull.get(head), h[i])) head++;   // @query
    dp[i] = h[i] * h[i] + C + val(hull.get(head), h[i]);   // @eval
    M[i] = -2 * h[i]; B[i] = dp[i] + h[i] * h[i];
    while (hull.size() - head >= 2 && bad(hull.get(hull.size() - 2), hull.get(hull.size() - 1), i)) hull.remove(hull.size() - 1);   // @add
    hull.add(i);                                // @push
}
return dp[n - 1];                               // @done`,
    python: `
dp[0] = 0; hull = [0]; head = 0               # @start
for i in range(1, n):
    while head + 1 < len(hull) and val(hull[head + 1], h[i]) <= val(hull[head], h[i]):
        head += 1                             # @query
    dp[i] = h[i] * h[i] + C + val(hull[head], h[i])   # @eval
    M[i], B[i] = -2 * h[i], dp[i] + h[i] * h[i]
    while len(hull) - head >= 2 and bad(hull[-2], hull[-1], i):
        hull.pop()                            # @add
    hull.append(i)                            # @push
return dp[n - 1]                              # @done`,
    js: `
dp[0] = 0; const hull = [0]; let head = 0;      // @start
for (let i = 1; i < n; i++) {
  while (head + 1 < hull.length && val(hull[head + 1], h[i]) <= val(hull[head], h[i])) head++;   // @query
  dp[i] = h[i] * h[i] + C + val(hull[head], h[i]);   // @eval
  M[i] = -2 * h[i]; B[i] = dp[i] + h[i] * h[i];
  while (hull.length - head >= 2 && bad(hull[hull.length - 2], hull[hull.length - 1], i)) hull.pop();   // @add
  hull.push(i);                                 // @push
}
return dp[n - 1];                               // @done`,
    c: `
dp[0] = 0; hull[0] = 0; int head = 0, sz = 1;   // @start
for (int i = 1; i < n; i++) {
    while (head + 1 < sz && val(hull[head + 1], h[i]) <= val(hull[head], h[i])) head++;   // @query
    dp[i] = h[i] * h[i] + C + val(hull[head], h[i]);   // @eval
    M[i] = -2 * h[i]; B[i] = dp[i] + h[i] * h[i];
    while (sz - head >= 2 && bad(hull[sz - 2], hull[sz - 1], i)) sz--;   // @add
    hull[sz++] = i;                             // @push
}
return dp[n - 1];                               // @done`,
  },
  run: ({ h, c }) =>
    trace((t) => {
      const H = nums(h)
      const C = Math.trunc(Number(c))
      need(H.length >= 3 && H.length <= 7 && H.every((x, i) => Number.isInteger(x) && x >= 0 && x <= 20 && (i === 0 || x > H[i - 1])), 'Heights: 3 to 7 strictly increasing whole numbers from 0 to 20.')
      need(C >= 0 && C <= 30, 'C: 0 to 30.')
      const n = H.length
      const dp = Array(n).fill(0) as number[]
      const M = Array(n).fill(0) as number[], B = Array(n).fill(0) as number[]
      const val = (j: number, x: number) => M[j] * x + B[j]
      const bad = (a: number, b: number, cc: number) => (B[cc] - B[a]) * (M[a] - M[b]) <= (B[b] - B[a]) * (M[a] - M[cc])
      const name = (j: number) => lineText(M[j], B[j])
      M[0] = -2 * H[0]; B[0] = H[0] * H[0]
      const D = t.array('dp', [0, ...Array(n - 1).fill(DOT)], { label: `dp[i]: cheapest way to reach stone i (heights ${H.join(' ')}, C = ${C})` })
      const Hu = t.array('hull', [name(0)], { label: 'hull: lines from stone j, slopes falling (front first)' })
      let hull = [0]
      const show = (i: number) => {
        D.clear()
        for (let j = 0; j < Math.min(i, n); j++) D.role(j, 'done')
        if (i < n) D.role(i, 'active')
        while (Hu.values().length) Hu.remove(0)
        for (const j of hull) Hu.push(name(j))
      }
      show(0)
      D.clear().role(0, 'active')
      t.step('start', `Stone 0 costs nothing. Its line: m = −2·${H[0]} = ${signed(M[0])}, b = dp + h² = ${B[0]}, so ${name(0)}.`, { i: 0, x: H[0], dp: 0 })
      for (let i = 1; i < n; i++) {
        const x = H[i]
        while (hull.length >= 2 && val(hull[1], x) <= val(hull[0], x)) {
          show(i)
          Hu.role(0, 'removed').role(1, 'compare')
          t.step('query', `At x = h[${i}] = ${x}: line ${name(hull[1])} gives ${signed(val(hull[1], x))} ≤ ${signed(val(hull[0], x))} from the front line. x only grows, so the front line is never needed again. Drop it.`, { i, x, dp: '-' })
          hull = hull.slice(1)
        }
        dp[i] = x * x + C + val(hull[0], x)
        D.set(i, dp[i])
        show(i)
        Hu.role(0, 'compare')
        t.step('eval', `Front line (from stone ${hull[0]}) at x = ${x}: ${signed(val(hull[0], x))}. dp[${i}] = ${x}² + ${C} + ${term(val(hull[0], x))} = ${dp[i]}, the same as dp[${hull[0]}] + (${x} − ${H[hull[0]]})² + ${C}.`, { i, x, dp: dp[i] })
        M[i] = -2 * x; B[i] = dp[i] + x * x
        while (hull.length >= 2 && bad(hull[hull.length - 2], hull[hull.length - 1], i)) {
          show(i)
          Hu.role(hull.length - 1, 'removed').role(hull.length - 2, 'compare')
          t.step('add', `New line ${name(i)}: the last line ${name(hull[hull.length - 1])} is lowest nowhere once the new line is in: before x reaches its range, ${name(hull[hull.length - 2])} is lower, and after, the new line is. Drop it.`, { i, x, dp: dp[i] })
          hull = hull.slice(0, -1)
        }
        hull.push(i)
        show(i)
        Hu.role(hull.length - 1, 'compare')
        t.step('push', `Add stone ${i}'s line ${name(i)} at the back. Its slope ${signed(M[i])} is the smallest yet, so the hull stays in order.`, { i, x, dp: dp[i] })
      }
      show(n)
      t.step('done', `The last stone costs ${dp[n - 1]}. Every line is added once and dropped at most once: O(n) instead of O(n²).`, { i: n - 1, x: H[n - 1], dp: dp[n - 1] })
    }),
}

export const algorithms3 = [dp3Submasks, dp3MonoQueue, dp3DivideConquer, dp3ChtEnvelope, dp3ChtRun]
