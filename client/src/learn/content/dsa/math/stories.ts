import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, sup, whole } from '../story'

/* Math — animations of the everyday problem behind a lesson. */

/* ───────────────────────── Tiling a floor ───────────────────────── */

export const mathGcdTiles: Algorithm = {
  id: 'math-gcd-tiles',
  story: true,
  title: 'The largest square tile for a floor',
  blurb: 'Lay the largest squares that fit. What is left is a smaller floor with the same answer.',
  legend: { active: 'the corner of the new square', window: 'the new square', done: 'covered' },
  inputs: [
    { name: 'w', label: 'Width (2 to 15)', type: 'number', default: '10', min: 2, max: 15 },
    { name: 'h', label: 'Height (2 to 10)', type: 'number', default: '4', min: 2, max: 10 },
  ],
  random: () => {
    const g = rint(1, 3)
    return { w: String(g * rint(2, 5)), h: String(g * rint(2, 3)) }
  },
  code: {
    pseudo: `
a ← width, b ← height                  // @start
while both sides are left
  cut off a square of the short side   // @square
  the strip is the new floor           // @strip
the last square is the tile            // @done`,
    cpp: `
int tile(int a, int b) {               // @start
    while (a && b) {
        if (a > b) a -= b;             // @square
        else b -= a;                   // @strip
    }
    return a + b;                      // @done
}`,
    java: `
static int tile(int a, int b) {        // @start
    while (a > 0 && b > 0) {
        if (a > b) a -= b;             // @square
        else b -= a;                   // @strip
    }
    return a + b;                      // @done
}`,
    python: `
def tile(a, b):                        # @start
    while a and b:
        if a > b: a -= b               # @square
        else: b -= a                   # @strip
    return a + b                       # @done`,
    js: `
function tile(a, b) {                  // @start
  while (a && b) {
    if (a > b) a -= b;                 // @square
    else b -= a;                       // @strip
  }
  return a + b;                        // @done
}`,
    c: `
int tile(int a, int b) {               // @start
    while (a && b) {
        if (a > b) a -= b;             // @square
        else b -= a;                   // @strip
    }
    return a + b;                      // @done
}`,
  },
  run: ({ w, h }) =>
    trace((t) => {
      const W = Math.floor(w as number)
      const H = Math.floor(h as number)
      if (!(W >= 2 && W <= 15 && H >= 2 && H <= 10)) throw new Error('Use a width from 2 to 15 and a height from 2 to 10.')
      const G = t.grid('floor', Array.from({ length: H }, () => Array(W).fill(null)), { label: `the floor, ${W} × ${H}; each number is the side of its square` })
      let r0 = 0
      let c0 = 0
      let a = W
      let b = H
      let last = 0
      t.step('start', `Which is the largest square tile that covers ${W} × ${H} with no cutting? Start with the largest square that fits at all.`, { width: a, height: b })
      while (a > 0 && b > 0) {
        const s = Math.min(a, b)
        if (last && s !== last) {
          G.clear()
          for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (r < r0 || c < c0) G.role(r, c, 'done')
          t.step('strip', `A strip of ${a} × ${b} is left. A tile that covers the whole floor must cover this strip too, so forget the rest and solve the strip.`, { width: a, height: b })
        }
        G.clear()
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (r < r0 || c < c0) G.role(r, c, 'done')
        for (let r = r0; r < r0 + s; r++)
          for (let c = c0; c < c0 + s; c++) {
            G.set(r, c, s)
            G.role(r, c, 'window')
          }
        G.role(r0, c0, 'active')
        if (a >= b) {
          a -= s
          c0 += s
        } else {
          b -= s
          r0 += s
        }
        last = s
        t.step('square', `A square of side ${s} fits. ${a && b ? `Still open: ${a} × ${b}.` : 'Nothing is left over.'}`, { side: s, width: a, height: b })
      }
      G.clear()
      for (let r = 0; r < H; r++)
        for (let c = 0; c < W; c++) {
          G.set(r, c, last)
          G.role(r, c, 'done')
        }
      t.step('done', `The last square has side ${last}, and it left nothing over. So a ${last} × ${last} tile covers everything: gcd(${W}, ${H}) = ${last}, with ${W / last} × ${H / last} = ${(W / last) * (H / last)} tiles.`, { tile: last })
    }),
}

/* ───────────────────────── Days of the week ───────────────────────── */

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export const mathModWeek: Algorithm = {
  id: 'math-mod-week',
  story: true,
  title: 'Which day is it after k days?',
  blurb: 'The week goes round in a circle of 7. Whole weeks bring you back to the same day, so only the remainder counts.',
  legend: { active: 'the day you are on' },
  inputs: [
    { name: 'd', label: 'Today (1 = Monday … 7 = Sunday)', type: 'number', default: '4', min: 1, max: 7 },
    { name: 'k', label: 'Days from now (0 to 1000)', type: 'number', default: '100', min: 0, max: 1000 },
  ],
  random: () => ({ d: String(rint(1, 7)), k: String(rint(10, 400)) }),
  code: {
    pseudo: `
day ← today                            // @start
r ← k mod 7      (drop whole weeks)    // @weeks
move on r days, round the end          // @move
return day                             // @done`,
    cpp: `
int dayAfter(int day, int k) {         // @start
    int r = k % 7;                     // @weeks
    day = (day + r) % 7;               // @move
    return day;                        // @done
}`,
    java: `
static int dayAfter(int day, int k) {  // @start
    int r = k % 7;                     // @weeks
    day = (day + r) % 7;               // @move
    return day;                        // @done
}`,
    python: `
def day_after(day, k):                 # @start
    r = k % 7                          # @weeks
    day = (day + r) % 7                # @move
    return day                         # @done`,
    js: `
function dayAfter(day, k) {            // @start
  const r = k % 7;                     // @weeks
  day = (day + r) % 7;                 // @move
  return day;                          // @done
}`,
    c: `
int dayAfter(int day, int k) {         // @start
    int r = k % 7;                     // @weeks
    day = (day + r) % 7;               // @move
    return day;                        // @done
}`,
  },
  run: ({ d, k }) =>
    trace((t) => {
      const D = Math.floor(d as number) - 1
      const K = Math.floor(k as number)
      if (!(D >= 0 && D <= 6)) throw new Error('Choose a day from 1 (Monday) to 7 (Sunday).')
      if (!(K >= 0 && K <= 1000)) throw new Error('Use 0 to 1000 days.')
      const a = t.array('w', DAYS, { label: 'the week; after Sun comes Mon again' })
      a.ptr('today', D).role(D, 'active')
      t.step('start', `Today is ${DAYS[D]}. Which day is it in ${K} days? You could step ${K} times round the week.`, { k: K })
      const q = Math.floor(K / 7)
      const r = K % 7
      t.step('weeks', `After 7 days it is ${DAYS[D]} again. ${K} = ${q} · 7 + ${r}, so ${q} whole week${q === 1 ? '' : 's'} change nothing. Only ${r} day${r === 1 ? '' : 's'} remain${r === 1 ? 's' : ''}.`, { k: K, weeks: q, r })
      let cur = D
      for (let i = 1; i <= r; i++) {
        const from = cur
        cur = (cur + 1) % 7
        a.clear().ptr('day', cur).role(cur, 'active')
        t.step('move', from === 6 ? `Step ${i}: after Sun the week starts again at Mon. That turn back is what mod does.` : `Step ${i}: ${DAYS[from]} → ${DAYS[cur]}.`, { r, step: i })
      }
      a.clear().ptr('day', cur).role(cur, 'active')
      t.step('done', `In ${K} days it is ${DAYS[cur]}. ${r} step${r === 1 ? '' : 's'} were enough, and not ${K}.`, { answer: DAYS[cur] })
    }),
}

/* ───────────────────────── Handing back books at random ───────────────────────── */

export const mathProbDeals: Algorithm = {
  id: 'math-prob-deals',
  story: true,
  title: 'Handing back answer books at random',
  blurb: 'Each round is one random hand-out. Single rounds jump about, while the average settles near 1.',
  legend: { window: 'got their own book' },
  inputs: [
    { name: 'n', label: 'Students (3 to 6)', type: 'number', default: '5', min: 3, max: 6 },
    { name: 'seed', label: 'Shuffle number (1 to 999)', type: 'number', default: '7', min: 1, max: 999 },
  ],
  random: () => ({ n: String(rint(3, 6)), seed: String(rint(1, 999)) }),
  code: {
    pseudo: `
total ← 0                              // @start
repeat many times
  shuffle the books
  total += books in their place        // @round
average ← total / rounds               // @done`,
    cpp: `
double average(int n, int rounds) {    // @start
    vector<int> p(n); iota(p.begin(), p.end(), 0);
    mt19937 rng(7); long long total = 0;
    for (int r = 0; r < rounds; r++) {
        shuffle(p.begin(), p.end(), rng);
        for (int i = 0; i < n; i++) total += p[i] == i;   // @round
    }
    return (double) total / rounds;    // @done
}`,
    java: `
static double average(int n, int rounds) {   // @start
    List<Integer> p = new ArrayList<>();
    for (int i = 0; i < n; i++) p.add(i);
    long total = 0;
    for (int r = 0; r < rounds; r++) {
        Collections.shuffle(p);
        for (int i = 0; i < n; i++) if (p.get(i) == i) total++;   // @round
    }
    return (double) total / rounds;    // @done
}`,
    python: `
import random
def average(n, rounds):                # @start
    p, total = list(range(n)), 0
    for _ in range(rounds):
        random.shuffle(p)
        total += sum(p[i] == i for i in range(n))   # @round
    return total / rounds              # @done`,
    js: `
function average(n, rounds) {          // @start
  const p = [...Array(n).keys()];
  let total = 0;
  for (let r = 0; r < rounds; r++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    total += p.filter((v, i) => v === i).length;   // @round
  }
  return total / rounds;               // @done
}`,
    c: `
double average(int n, int rounds) {    // @start
    int p[100]; long long total = 0;
    for (int i = 0; i < n; i++) p[i] = i;
    for (int r = 0; r < rounds; r++) {
        for (int i = n - 1; i > 0; i--) {
            int j = rand() % (i + 1), x = p[i]; p[i] = p[j]; p[j] = x;
        }
        for (int i = 0; i < n; i++) total += p[i] == i;   // @round
    }
    return (double) total / rounds;    // @done
}`,
  },
  run: ({ n, seed }) =>
    trace((t) => {
      const N = Math.floor(n as number)
      if (!(N >= 3 && N <= 6)) throw new Error('Use 3 to 6 students.')
      const S = Math.floor(seed as number)
      if (!(S >= 1 && S <= 999)) throw new Error('Use a shuffle number from 1 to 999.')
      // A small fixed generator, so the same number always gives the same rounds.
      let x = (S * 48271) % 2147483647
      const pick = (m: number) => {
        x = (x * 48271) % 2147483647
        return Math.floor((x / 2147483647) * m)
      }
      const shuffled = () => {
        const p = Array.from({ length: N }, (_, i) => i)
        for (let i = N - 1; i > 0; i--) {
          const j = pick(i + 1)
          ;[p[i], p[j]] = [p[j], p[i]]
        }
        return p
      }
      const name = (i: number) => 'ABCDEF'[i]
      const R = 8
      const G = t.grid('g', Array.from({ length: R }, () => Array(N + 1).fill(null)), {
        label: 'whose book each student got',
        rowLabels: Array.from({ length: R }, (_, r) => `${r + 1}`),
        colLabels: [...Array.from({ length: N }, (_, i) => name(i)), 'own'],
      })
      t.step('start', `${N} students, ${N} answer books, handed back without looking. How many get their own? Try it a few times.`, { students: N })
      let total = 0
      const show = (r: number, p: number[]) => {
        const own = p.filter((v, i) => v === i).length
        p.forEach((v, i) => {
          G.set(r, i, name(v))
          if (v === i) G.role(r, i, 'window')
        })
        G.set(r, N, own)
        total += own
        return own
      }
      for (let r = 0; r < R; r++) {
        const own = show(r, shuffled())
        t.step('round', `Round ${r + 1}: ${own === 0 ? 'nobody gets' : own === 1 ? 'one student gets' : `${own} students get`} the right book. In all ${total} in ${r + 1} round${r ? 's' : ''}, so ${(total / (r + 1)).toFixed(2)} on average.`, { round: r + 1, total, average: (total / (r + 1)).toFixed(2) })
      }
      let more = total
      for (let r = R; r < 10000; r++) more += shuffled().filter((v, i) => v === i).length
      t.step('done', `Eight rounds are few, so the average is still rough. After 10,000 rounds it is ${(more / 10000).toFixed(3)}. The lesson shows why it must come close to 1, for any number of students.`, { rounds: 10000, average: (more / 10000).toFixed(3) })
    }),
}

/* ───────────────────────── The other lessons ───────────────────────── */

const buses = story({
  id: 'math-buses',
  title: 'How many buses can you still catch?',
  blurb: 'A bus leaves every k minutes. Count the buses in your hour without looking at each minute.',
  inputs: [num('k', 'A bus every … minutes', 4, 2, 10), num('L', 'You arrive at minute', 7, 1, 20), num('R', 'You leave at the latest at minute', 23, 1, 24)],
  random: () => ({ k: String(rint(2, 7)), L: String(rint(1, 10)), R: String(rint(12, 24)) }),
  legend: { window: 'a bus you can catch', dim: 'left before you came' },
  plain: [
    ['start', 'buses leave at k, 2k, 3k, …'],
    ['upTo', 'all buses up to R: R ÷ k, rounded down'],
    ['before', 'buses before L: (L − 1) ÷ k, rounded down'],
    ['done', 'take one from the other'],
  ],
  play: (t, { k, L, R }) => {
    const K = whole(k, 2, 10, 'a gap')
    const l = whole(L, 1, 20, 'a minute')
    const r = whole(R, 1, 24, 'a minute')
    if (l > r) throw new Error('You must arrive before you leave.')
    const G = t.grid('g', [0, 1, 2].map((i) => Array.from({ length: 8 }, (_, j) => (i * 8 + j + 1 <= 24 ? i * 8 + j + 1 : null))), { label: 'minutes 1 to 24' })
    const mark = (from: number, to: number, role: 'window' | 'dim') => {
      for (let m = K; m <= to; m += K) if (m >= from) G.role(Math.floor((m - 1) / 8), (m - 1) % 8, role)
    }
    t.step('start', `A bus leaves every ${K} minutes. You are there from minute ${l} to minute ${r}. Testing each minute would take ${r - l + 1} tests.`, {})
    const a = Math.floor(r / K)
    const b = Math.floor((l - 1) / K)
    mark(1, r, 'window')
    t.step('upTo', `The buses are evenly spaced, so up to minute ${r} there are ${r} ÷ ${K} = ${a}, rounded down.`, { 'up to R': a })
    mark(1, l - 1, 'dim')
    t.step('before', `Those before minute ${l} are gone: ${l - 1} ÷ ${K} = ${b}, rounded down.`, { 'up to R': a, 'before L': b })
    t.step('done', `${a} − ${b} = ${a - b} bus${a - b === 1 ? '' : 'es'}. Two divisions, and it would be two for a whole year as well.`, { answer: a - b })
  },
})

const chairs = story({
  id: 'math-chairs',
  title: 'Which numbers of chairs make a rectangle?',
  blurb: 'Try rows of 2, 3, 4 and so on. A prime number of chairs leaves some over each time.',
  inputs: [num('n', 'Chairs', 13, 2, 30)],
  random: () => ({ n: String(rint(5, 30)) }),
  legend: { window: 'a full row', active: 'left over' },
  plain: [
    ['start', 'one long row always works'],
    ['try', 'rows of d: is anything left over?'],
    ['fits', 'nothing left: a rectangle, so not prime'],
    ['stop', 'd · d is more than n: no need to go on'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 2, 30, 'a number of chairs')
    const T = t.grid('g', [], { label: 'chairs in a row, full rows, left over', colLabels: ['row', 'full', 'left'] })
    t.step('start', `${N} chairs. One row of ${N} always works, and says nothing. Can they stand in several equal rows?`, { n: N })
    for (let d = 2; d * d <= N; d++) {
      const q = Math.floor(N / d)
      const r = N % d
      T.clear()
      T.rows.push([d, q, r])
      T.role(T.rows.length - 1, 2, r ? 'active' : 'window')
      if (!r) {
        t.step('fits', `Rows of ${d}: ${q} full rows, nothing left. ${N} = ${d} · ${q}, so ${N} is not prime.`, { n: N, d })
        return
      }
      t.step('try', `Rows of ${d}: ${q} full rows and ${r} left over.`, { n: N, d })
    }
    T.clear()
    const e = Math.floor(Math.sqrt(N)) + 1
    t.step('stop', `Rows of ${e} or more would need fewer than ${e} rows. Turn such a rectangle by a quarter, and it is one we have tried already. So ${N} is prime.`, { n: N })
  },
})

const lockers = story({
  id: 'math-lockers',
  title: 'The school with the lockers',
  blurb: 'Student 1 turns every locker, student 2 every second one, student 3 every third. Which are open at the end?',
  inputs: [num('n', 'Lockers and students', 16, 4, 24)],
  random: () => ({ n: String(rint(9, 24)) }),
  legend: { window: 'open' },
  plain: [
    ['start', 'all lockers are closed'],
    ['walk', 'student d turns lockers d, 2d, 3d, …'],
    ['done', 'open: turned an odd number of times'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 4, 24, 'a number of lockers')
    const W = 8
    const R = Math.ceil(N / W)
    const G = t.grid('g', Array.from({ length: R }, (_, i) => Array.from({ length: W }, (_, j) => (i * W + j < N ? i * W + j + 1 : null))), { label: 'lockers' })
    const open = Array(N + 1).fill(false)
    const draw = () => {
      G.clear()
      for (let i = 1; i <= N; i++) if (open[i]) G.role(Math.floor((i - 1) / W), (i - 1) % W, 'window')
    }
    t.step('start', `${N} closed lockers. "Turn" means: open it if it is closed, close it if it is open.`, { student: 0 })
    for (let d = 1; d <= N; d++) {
      for (let m = d; m <= N; m += d) open[m] = !open[m]
      draw()
      if (d <= 6 || d === N) t.step('walk', d === N && N > 6 ? `Students 7 to ${N} have walked too. Each one turned the multiples of the own number.` : `Student ${d} turns ${d === 1 ? 'every locker' : `${[d, 2 * d, 3 * d].filter((m) => m <= N).join(', ')}${4 * d <= N ? ', …' : ''}`}.`, { student: d })
    }
    const sq = Array.from({ length: N }, (_, i) => i + 1).filter((i) => open[i])
    t.step('done', `Open: ${sq.join(', ')}. Locker m is turned once for each divisor of m. Divisors come in pairs, like 2 · 6 = 12. Only in a square are two of a pair the same, so only squares have an odd number.`, { open: sq.length })
  },
})

const doubling = story({
  id: 'math-doubling',
  title: 'Multiplying with nothing but doubling',
  blurb: 'An old way from Egypt: double again and again, then add the rows you need.',
  inputs: [num('b', 'How many times', 13, 1, 31), num('a', 'The number', 7, 1, 20)],
  random: () => ({ b: String(rint(5, 31)), a: String(rint(2, 20)) }),
  legend: { window: 'needed', dim: 'not needed' },
  plain: [
    ['start', 'one times a'],
    ['double', 'double both numbers of the row'],
    ['pick', 'which rows add up to b?'],
    ['done', 'add their right sides'],
  ],
  play: (t, { b, a }) => {
    const B = whole(b, 1, 31, 'a number')
    const A = whole(a, 1, 20, 'a number')
    const G = t.grid('g', [[1, A]], { label: `rows of doubles`, colLabels: ['times', 'result'] })
    t.step('start', `What is ${B} · ${A}? Adding ${A} again and again takes ${B - 1} additions. Start with 1 · ${A} = ${A}.`, { b: B })
    let p = 1
    while (p * 2 <= B) {
      p *= 2
      G.rows.push([p, p * A])
      t.step('double', `Double the row: ${p} · ${A} = ${p * A}. One addition, and the count has doubled.`, { b: B })
    }
    const use: number[] = []
    let left = B
    for (let i = G.rows.length - 1; i >= 0; i--) {
      const x = Number(G.rows[i][0])
      if (x <= left) {
        left -= x
        use.push(i)
        G.role(i, 0, 'window').role(i, 1, 'window')
      } else G.role(i, 0, 'dim').role(i, 1, 'dim')
    }
    const parts = use.map((i) => G.rows[i][0])
    t.step('pick', `${B} = ${parts.join(' + ')}. Only these rows are needed.`, { b: B })
    t.step('done', `${use.map((i) => G.rows[i][1]).join(' + ')} = ${A * B}. Put "square" for "double" and "multiply" for "add", and you have fast power: a${sup(B)} from ${parts.map((x) => `a${sup(Number(x))}`).join(' · ')}.`, { b: B, answer: A * B })
  },
})

const lock = story({
  id: 'math-undo-lock',
  title: 'A lock that multiplies, a key that undoes it',
  blurb: 'The lock multiplies each digit and keeps the remainder after 11. Division does not work there. Another multiplication does.',
  inputs: [num('a', 'The lock multiplies by', 3, 2, 10), { name: 's', label: 'Secret digits (up to 5)', type: 'string', default: '2750' }],
  random: () => ({ a: String(rint(2, 10)), s: String(rint(1000, 9999)) }),
  legend: { active: 'worked out now' },
  plain: [
    ['lock', 'locked ← digit × a mod 11'],
    ['search', 'find the key: a × key leaves 1'],
    ['open', 'digit ← locked × key mod 11'],
    ['done', 'the same digits as before'],
  ],
  play: (t, { a, s }) => {
    const A = whole(a, 2, 10, 'a number')
    const v = [...String(s).trim()]
    if (!v.length || v.length > 5 || v.some((c) => !/\d/.test(c))) throw new Error('Use 1 to 5 digits.')
    const d = v.map(Number)
    const x = d.map((c) => (c * A) % 11)
    let k = 1
    while ((A * k) % 11 !== 1) k++
    const S = t.array('s', d, { label: 'secret' })
    const X = t.array('x', d.map(() => null), { label: 'locked' })
    const O = t.array('o', d.map(() => null), { label: 'opened again' })
    d.forEach((c, i) => {
      S.clear().role(i, 'active')
      X.clear().set(i, x[i])
      X.role(i, 'write')
      t.step('lock', `${c} · ${A} = ${c * A}, and ${c * A} mod 11 = ${x[i]}.`, { lock: A })
    })
    S.clear()
    X.clear()
    t.step('search', `To go back, "divide by ${A}" is no help: ${x[0]} / ${A} may not be whole. Look for the number that turns ${A} into 1: ${A} · ${k} = ${A * k}, and ${A * k} mod 11 = 1. The key is ${k}.`, { lock: A, key: k })
    x.forEach((c, i) => {
      X.clear().role(i, 'active')
      O.clear().set(i, (c * k) % 11)
      O.role(i, 'write')
      t.step('open', `${c} · ${k} = ${c * k}, and ${c * k} mod 11 = ${(c * k) % 11}.`, { lock: A, key: k })
    })
    X.clear()
    O.clear()
    t.step('done', `${d.join(' ')} is back. ${k} is the inverse of ${A} mod 11. Multiplying by it does what dividing by ${A} would do.`, { lock: A, key: k })
  },
})

const podium = story({
  id: 'math-podium',
  title: 'Gold and silver, or just two to send?',
  blurb: 'List who can be first and second. Then ask only which two are chosen, and see each pair twice.',
  inputs: [num('n', 'Runners', 4, 3, 5)],
  random: () => ({ n: String(rint(3, 5)) }),
  legend: { active: 'filled now', window: 'counted', dim: 'the same two again' },
  plain: [
    ['start', 'rows: gold, columns: silver'],
    ['row', 'after gold is given, n − 1 are left for silver'],
    ['order', 'the order matters: count all cells'],
    ['team', 'the order does not matter: halve'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 3, 5, 'a number of runners')
    const L = [...'ABCDE'].slice(0, N)
    const G = t.grid('g', L.map(() => L.map(() => null)), { label: 'gold (row) and silver (column)', rowLabels: L, colLabels: L })
    t.step('start', `${N} runners. In how many ways can gold and silver go?`, { ways: 0 })
    let c = 0
    for (let i = 0; i < N; i++) {
      G.clear()
      for (let j = 0; j < N; j++) {
        if (i === j) G.set(i, j, '–')
        else {
          G.set(i, j, L[i] + L[j])
          G.role(i, j, 'window')
          c++
        }
      }
      t.step('row', `${L[i]} wins gold. Any of the other ${N - 1} can win silver.`, { ways: c })
    }
    G.clear()
    t.step('order', `${N} · ${N - 1} = ${c}. AB and BA are different results here, since A would rather have gold.`, { ways: c })
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j) G.role(i, j, i < j ? 'window' : 'dim')
    t.step('team', `Now you only choose two to send to a race. AB and BA are the same two. Each pair stands here 2 times, so ${c} / 2 = ${c / 2} = C(${N}, 2). For groups of 3 you would divide by 3 · 2 · 1.`, { ways: c / 2 })
  },
})

const withOne = story({
  id: 'math-with-or-without',
  title: 'Does the last friend come along?',
  blurb: 'All groups of k friends fall into two kinds: with the last friend, or without.',
  inputs: [num('n', 'Friends', 5, 3, 5), num('k', 'Go on the trip', 2, 1, 3)],
  random: () => ({ n: String(rint(4, 5)), k: String(rint(1, 3)) }),
  legend: { active: 'the last friend', window: 'groups found' },
  plain: [
    ['start', 'who can go?'],
    ['with', 'the last one comes: choose k − 1 from the others'],
    ['without', 'the last one stays: choose k from the others'],
    ['done', 'add both kinds'],
  ],
  play: (t, { n, k }) => {
    const N = whole(n, 3, 5, 'a number of friends')
    const K = whole(k, 1, 3, 'a group size')
    if (K > N - 1) throw new Error('Leave at least one friend at home.')
    const L = [...'ABCDE'].slice(0, N)
    const pick = (a: string[], m: number): string[] => (m === 0 ? [''] : a.length < m ? [] : [...pick(a.slice(1), m - 1).map((x) => a[0] + x), ...pick(a.slice(1), m)])
    const last = L[N - 1]
    const rest = L.slice(0, -1)
    const A = t.array('a', L, { label: 'friends' })
    const W = t.array('w', [], { label: `with ${last}` })
    const O = t.array('o', [], { label: `without ${last}` })
    A.role(N - 1, 'active')
    t.step('start', `${N} friends, ${K} can go. Don’t try to see all groups. Ask one question: does ${last} come?`, {})
    const w = pick(rest, K - 1).map((x) => x + last)
    for (const x of w) W.push(x)
    w.forEach((_, i) => W.role(i, 'window'))
    t.step('with', `${last} comes. Then ${K - 1} more must come from ${rest.length} others: ${w.length}.`, { with: w.length })
    W.clear()
    const o = pick(rest, K)
    for (const x of o) O.push(x)
    o.forEach((_, i) => O.role(i, 'window'))
    t.step('without', `${last} stays at home. Then all ${K} come from the ${rest.length} others: ${o.length}.`, { with: w.length, without: o.length })
    O.clear()
    t.step('done', `${w.length} + ${o.length} = ${w.length + o.length}. No group is missing and none counts twice. So C(${N}, ${K}) = C(${N - 1}, ${K - 1}) + C(${N - 1}, ${K}).`, { answer: w.length + o.length })
  },
})

const clubs = story({
  id: 'math-clubs',
  title: 'Cricket, chess, or both?',
  blurb: 'Two lists of names. Some names stand on both, so adding the lists counts them twice.',
  inputs: [num('a', 'Play cricket', 5, 1, 9), num('b', 'Play chess', 4, 1, 9), num('c', 'Play both', 2, 0, 9)],
  random: () => {
    const c = rint(1, 3)
    return { a: String(c + rint(1, 4)), b: String(c + rint(1, 3)), c: String(c) }
  },
  legend: { active: 'counted too often', window: 'counted' },
  plain: [
    ['start', 'one row for each game'],
    ['add', 'add both lists'],
    ['twice', 'who stands on both was counted 2 times'],
    ['done', 'take those away once'],
  ],
  play: (t, { a, b, c }) => {
    const A = whole(a, 1, 9, 'a number')
    const B = whole(b, 1, 9, 'a number')
    const C = whole(c, 0, 9, 'a number')
    if (C > Math.min(A, B)) throw new Error('No more can play both than play one of them.')
    const n = A + B - C
    if (n > 12) throw new Error('Use at most 12 people in all.')
    const G = t.grid('g', [0, 1, 2].map(() => Array(n).fill(null)), { label: 'one column for each student', rowLabels: ['cricket', 'chess', 'counted'] })
    for (let i = 0; i < A; i++) G.set(0, i, '✓')
    for (let i = A - C; i < n; i++) G.set(1, i, '✓')
    t.step('start', `${A} play cricket, ${B} play chess, ${C} of them play both. How many students are that?`, {})
    for (let i = 0; i < n; i++) G.set(2, i, (i < A ? 1 : 0) + (i >= A - C ? 1 : 0))
    t.step('add', `${A} + ${B} = ${A + B}. The last row shows how often each student was counted.`, { sum: A + B })
    if (C) for (let i = A - C; i < A; i++) G.role(2, i, 'window')
    t.step('twice', C ? `${C} student${C > 1 ? 's have' : ' has'} a 2. They stand on both lists.` : 'Nobody has a 2, so there is nothing to correct.', { sum: A + B, both: C })
    G.clear()
    for (let i = 0; i < n; i++) G.set(2, i, 1)
    t.step('done', `Take ${C} away: ${A + B} − ${C} = ${n}. Now each student has a 1. That is the goal of the whole method, also with three or ten lists.`, { answer: n })
  },
})

const socks = story({
  id: 'math-socks',
  title: 'Socks in the dark',
  blurb: 'How many socks must you take, to be sure of a pair, when you can’t see the colours?',
  inputs: [num('k', 'Colours', 4, 2, 6), num('seed', 'Another drawer', 5, 1, 99)],
  random: () => ({ k: String(rint(2, 6)), seed: String(rint(1, 99)) }),
  legend: { new: 'just taken', window: 'a pair' },
  plain: [
    ['start', 'one box for each colour'],
    ['take', 'take a sock, put it in its box'],
    ['pair', 'the box was taken: a pair'],
    ['done', 'colours + 1 socks are always enough'],
  ],
  play: (t, { k, seed }) => {
    const K = whole(k, 2, 6, 'a number of colours')
    let x = whole(seed, 1, 99, 'a number')
    const C = ['red', 'blue', 'grey', 'pink', 'lime', 'tan'].slice(0, K)
    const G = t.grid('g', [C.map(() => 0)], { label: 'socks of each colour', colLabels: C })
    t.step('start', `The drawer has many socks in ${K} colours, and the light is off. You can’t choose. Can you still be sure?`, { taken: 0 })
    for (let i = 1; ; i++) {
      x = (x * 37 + 11) % 101
      const c = x % K
      const have = Number(G.rows[0][c]) + 1
      G.clear().set(0, c, have)
      G.role(0, c, have === 2 ? 'window' : 'new')
      if (have === 2) {
        t.step('pair', `Sock ${i} is ${C[c]}, and there is one already. A pair, after ${i} socks.`, { taken: i })
        break
      }
      t.step('take', `Sock ${i} is ${C[c]}. Its box was empty.`, { taken: i })
    }
    G.clear()
    t.step('done', `You may be lucky and need 2. But the most unlucky person takes ${K} different colours first, and then sock ${K + 1} has no empty box left. So ${K + 1} is always enough.`, { 'always enough': K + 1 })
  },
})

export const stories: Algorithm[] = [mathGcdTiles, mathModWeek, mathProbDeals, buses, chairs, lockers, doubling, lock, podium, withOne, clubs, socks]
