import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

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

export const stories: Algorithm[] = [mathGcdTiles, mathModWeek, mathProbDeals]
