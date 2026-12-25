import type { Algorithm } from '../../../engine/types'
import type { TArray } from '../../../engine/tracer'
import { scene } from '../fixed-scene'

/* Binary search: one everyday scene for each lesson, shown before its algorithm. */

/** Fade everything outside lo … hi. */
function only(A: TArray, n: number, lo: number, hi: number) {
  A.clear()
  for (let i = 0; i < n; i++) if (i < lo || i > hi) A.role(i, 'dim')
}

const grades = scene(
  'bs-grades',
  'From marks to a grade',
  'Four limits separate the grades E, D, C, B and A. Nobody looks for the mark itself. We look for the border it has passed.',
  { compare: 'the limit asked', dim: 'settled' },
  `
for each student
  middle limit: is the mark at least that?
    yes: it is passed, look higher       // @yes
    no: look lower                       // @no
  grade ← how many limits are passed     // @grade`,
  (t) => {
    const L = [40, 60, 75, 90]
    const names = ['E', 'D', 'C', 'B', 'A']
    const A = t.array('limits', L, { label: 'marks needed for D, C, B, A' })
    const R = t.map('grades', { label: 'mark and grade' })
    for (const m of [72, 60, 39]) {
      let lo = 0
      let hi = L.length - 1
      while (lo <= hi) {
        const mid = (lo + hi) >> 1
        only(A, 4, lo, hi)
        R.clear()
        A.role(mid, 'compare')
        if (m >= L[mid]) {
          t.step('yes', `Mark ${m}: is it at least ${L[mid]}? Yes${m === L[mid] ? ', exactly. That counts as passed' : ''}. So all lower limits are passed too.`, { mark: m })
          lo = mid + 1
        } else {
          t.step('no', `Mark ${m}: is it at least ${L[mid]}? No. So no higher limit is passed either.`, { mark: m })
          hi = mid - 1
        }
      }
      only(A, 4, 0, 3)
      R.set(m, names[lo])
      R.mark(m, 'compare')
      t.step('grade', `${lo === 0 ? 'No limit is' : lo === 1 ? 'One limit is' : `${lo} limits are`} passed: grade ${names[lo]}. ${L.includes(m) ? 'The mark is one of the limits, and it still needed no special case.' : 'The mark is not in the list, and that does not matter.'}`, { mark: m, passed: lo })
    }
  },
)

const pipe = scene(
  'bs-pipe',
  'Where is the pipe broken?',
  'Nine taps hang on one pipe. The water comes from the left. Behind the break all taps are dry. Digging is costly, but opening a tap is not.',
  { found: 'water runs', removed: 'dry', dim: 'ruled out' },
  `
the first dry tap is from lo to hi       // @start
open the middle one
  dry: it may be the first, keep it      // @dry
  water: it is not, leave it out         // @wet
one tap is left                          // @done`,
  (t) => {
    const n = 9
    const first = 6
    const A = t.array('taps', Array.from({ length: n }, (_, i) => i + 1), { label: 'taps, from the water tower to the end' })
    let lo = 0
    let hi = n - 1
    let looks = 0
    t.step('start', 'Tap 9 is dry, so there is a break. "The first dry tap is one of 1 to 9." This sentence must stay true.', { lo: 1, hi: n })
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      looks++
      const dry = mid + 1 >= first
      only(A, n, lo, hi)
      A.role(mid, dry ? 'removed' : 'found')
      if (dry) {
        hi = mid
        t.step('dry', `Tap ${mid + 1} is dry. Then all behind it are dry too. But ${mid + 1} itself may be the first one, so keep it: ${lo + 1} to ${hi + 1}.`, { lo: lo + 1, hi: hi + 1, looks })
      } else {
        lo = mid + 1
        t.step('wet', `Tap ${mid + 1} has water. So the first dry one comes later: ${lo + 1} to ${hi + 1}.`, { lo: lo + 1, hi: hi + 1, looks })
      }
    }
    only(A, n, lo, hi)
    A.role(lo, 'removed')
    t.step('done', `Only tap ${lo + 1} is left. Dig between tap ${lo} and tap ${lo + 1}. ${looks} taps were opened, and nothing here was a sorted list of numbers.`, { looks })
  },
)

const shelf = scene(
  'bs-shelf',
  'An encyclopedia put back in the wrong place',
  'Nine volumes were in order. Someone put the last four in front. Volume 8 is wanted. Is halving still possible?',
  { active: 'the middle volume', compare: 'ends of the ordered piece', dim: 'ruled out', found: 'volume 8' },
  `
look at the middle volume
  which side is in order?                // @look
  can volume 8 be on that side?
    yes: stay there, no: other side      // @side
found                                    // @found`,
  (t) => {
    const a = [6, 7, 8, 9, 1, 2, 3, 4, 5]
    const want = 8
    const A = t.array('shelf', a, { label: 'volumes on the shelf' })
    let lo = 0
    let hi = a.length - 1
    let looks = 0
    for (;;) {
      const mid = (lo + hi) >> 1
      looks++
      only(A, a.length, lo, hi)
      if (a[mid] === want) {
        A.role(mid, 'found')
        t.step('found', `Volume 8, after ${looks} looks. The shelf was not in order, but one piece of it always was.`, { looks })
        return
      }
      A.role(mid, 'active')
      const left = a[lo] <= a[mid] && a[mid] > a[hi]
      const s = left ? lo : mid
      const e = left ? mid : hi
      if (s !== mid) A.role(s, 'compare')
      if (e !== mid) A.role(e, 'compare')
      t.step('look', `The middle is ${a[mid]}. From ${a[s]} to ${a[e]} everything is in order, because ${a[s]} is smaller than ${a[e]}.`, { looks })
      const inside = a[s] <= want && want <= a[e]
      const goLeft = left ? inside : !inside
      if (goLeft) hi = mid - 1
      else lo = mid + 1
      only(A, a.length, lo, hi)
      t.step('side', `Volume 8 is ${inside ? '' : 'not '}between ${a[s]} and ${a[e]}. So ${inside ? 'stay on this side' : 'it can only be on the other side'}: half of the rest is gone.`, { looks })
    }
  },
)

const copier = scene(
  'bs-copier',
  'How slow may the copier be?',
  'Three jobs of 30, 11 and 23 pages must be ready in 8 hours. A new job starts only at a full hour. A slow copier is cheap.',
  { active: 'speed tried now', found: 'fast enough', removed: 'too slow' },
  `
guess a speed
  hours per job ← pages ÷ speed, rounded up
  at most 8 hours in all?
    yes: maybe slower is enough          // @yes
    no: only faster can help             // @no
the slowest speed that works             // @done`,
  (t) => {
    const jobs = [30, 11, 23]
    const J = t.grid('jobs', [jobs, jobs.map(() => null)] as (number | null)[][], { label: 'the jobs', rowLabels: ['pages', 'hours'], colLabels: ['job 1', 'job 2', 'job 3'] })
    const T = t.array('tried', [] as number[], { label: 'speeds tried (pages per hour)', capacity: 5 })
    let lo = 1
    let hi = 30
    const roles: ('found' | 'removed')[] = []
    while (lo < hi) {
      const v = (lo + hi) >> 1
      const h = jobs.map((p) => Math.ceil(p / v))
      const sum = h.reduce((a, b) => a + b, 0)
      h.forEach((x, i) => J.set(1, i, x))
      roles.push(sum <= 8 ? 'found' : 'removed')
      T.push(v)
      T.clear()
      T.role(T.length - 1, roles[roles.length - 1])
      if (sum <= 8) {
        hi = v
        t.step('yes', `Speed ${v}: ${h.join(' + ')} = ${sum} hours. Fast enough. So every faster one is too. The answer is from ${lo} to ${hi}.`, { from: lo, to: hi })
      } else {
        lo = v + 1
        t.step('no', `Speed ${v}: ${h.join(' + ')} = ${sum} hours. Too slow, and every slower one is too. The answer is from ${lo} to ${hi}.`, { from: lo, to: hi })
      }
    }
    jobs.forEach((p, i) => J.set(1, i, Math.ceil(p / lo)))
    T.clear()
    roles.forEach((r, i) => r === 'found' && T.role(i, r))
    t.step('done', `${lo} pages per hour. Nobody calculated this number directly. We only checked ${roles.length} guesses out of 30.`, { from: lo, to: hi })
  },
)

const tap = scene(
  'bs-tap',
  'The shower: too cold, too hot, right',
  'You want 38 °C. The handle turns from 0 to 100, and nobody knows which position gives 38 °C. You can only feel the water.',
  { compare: 'too cold here, too hot there', active: 'position tried' },
  `
turn the handle to the middle
  too cold: the right place is higher    // @cold
  too hot: it is lower                   // @hot
good enough: stop                        // @done`,
  (t) => {
    const temp = (d: number) => 10 + 0.4 * d
    const r1 = (x: number) => String(Math.round(x * 10) / 10)
    const A = t.array('handle', [0, '', 100] as (number | string)[], { label: 'position: too cold, now, too hot' })
    const W = t.meter('w', 'how far the two ends are apart')
    W.role = 'dim'
    W.value = 100
    let lo = 0
    let hi = 100
    let n = 0
    for (;;) {
      const mid = (lo + hi) / 2
      const c = temp(mid)
      n++
      A.clear()
      A.set(1, r1(mid))
      A.role(1, 'active')
      if (Math.abs(c - 38) < 0.3) {
        t.step('done', `Position ${r1(mid)} gives about ${r1(c)} °C. That is good enough after ${n} tries. You never hit exactly 38, and you do not need to.`, { tries: n })
        return
      }
      const cold = c < 38
      t.step(cold ? 'cold' : 'hot', `Position ${r1(mid)}: ${r1(c)} °C, too ${cold ? 'cold. So is every lower position.' : 'hot. So is every higher position.'}`, { tries: n })
      if (cold) lo = mid
      else hi = mid
      A.set(0, r1(lo))
      A.set(2, r1(hi))
      A.set(1, '')
      A.clear().role(0, 'compare').role(2, 'compare')
      W.value = Math.round((hi - lo) * 10) / 10
      t.step(cold ? 'cold' : 'hot', `The right position is between ${r1(lo)} and ${r1(hi)}. The distance has halved.`, { tries: n })
    }
  },
)

const fares = scene(
  'bs-fares',
  'Which bus ticket costs ₹40?',
  'Fares rise with the number of stops (down) and with the comfort of the bus (right). Start in the corner where the two directions disagree.',
  { active: 'the fare looked at', dim: 'ruled out', found: 'exactly ₹40' },
  `
start at the top right
  too dear: this column is out, go left  // @left
  too cheap: this row is out, go down    // @down
  exact                                  // @found`,
  (t) => {
    const f = [
      [10, 20, 35, 50],
      [15, 30, 45, 60],
      [25, 40, 55, 70],
      [30, 50, 65, 90],
    ]
    const G = t.grid('fares', f, { label: 'fares in ₹', rowLabels: ['5 stops', '10 stops', '15 stops', '20 stops'], colLabels: ['city', 'fast', 'AC', 'luxury'] })
    let r = 0
    let c = 3
    let looks = 0
    for (;;) {
      const x = f[r][c]
      looks++
      if (x === 40) {
        G.role(r, c, 'found')
        t.step('found', `₹40: 15 stops in the fast bus. ${looks} looks for 16 fares, because each look removed a whole row or column.`, { looks })
        return
      }
      G.role(r, c, 'active')
      if (x > 40) {
        t.step('left', `₹${x} is too dear. Everything below it is dearer still. This column is out, so go left.`, { looks })
        for (let i = 0; i < 4; i++) G.role(i, c, 'dim')
        c--
      } else {
        t.step('down', `₹${x} is too cheap. Everything to its left is cheaper still. This row is out, so go down.`, { looks })
        for (let i = 0; i < 4; i++) G.role(r, i, 'dim')
        r++
      }
    }
  },
)

const shops = scene(
  'bs-two-shops',
  'The four cheapest pens from two shops',
  'Both shops list their pens by price. You buy the four cheapest of all. If you know how many come from shop A, you know the rest.',
  { done: 'in the basket', compare: 'these two should change places' },
  `
both lists are sorted by price           // @start
guess how many come from shop A
  the rest of the four from shop B
  dearest from A > next in B: fewer      // @fewer
  dearest from B > next in A: more       // @more
  neither: this is the basket            // @right`,
  (t) => {
    const a = [35, 50, 60, 80]
    const b = [10, 20, 25, 40, 55]
    const A = t.array('A', a, { label: 'shop A (₹)' })
    const B = t.array('B', b, { label: 'shop B (₹)' })
    let lo = 0
    let hi = 4
    let tries = 0
    t.step('start', 'Four pens in all. If 1 comes from A, then 3 come from B, always the cheapest ones there. So there are only five possible baskets.')
    for (;;) {
      const i = (lo + hi) >> 1
      const j = 4 - i
      tries++
      A.clear()
      B.clear()
      for (let k = 0; k < i; k++) A.role(k, 'done')
      for (let k = 0; k < j; k++) B.role(k, 'done')
      const say = `${i} from A and ${j} from B`
      if (i > 0 && j < b.length && a[i - 1] > b[j]) {
        A.role(i - 1, 'compare')
        B.role(j, 'compare')
        t.step('fewer', `Try ${say}. You have the ${a[i - 1]} in the basket, but ${b[j]} is still in shop B. Take fewer from A.`, { fromA: i, tries })
        hi = i - 1
      } else if (j > 0 && i < a.length && b[j - 1] > a[i]) {
        B.role(j - 1, 'compare')
        A.role(i, 'compare')
        t.step('more', `Try ${say}. You have the ${b[j - 1]} in the basket, but ${a[i]} is still in shop A. Take more from A.`, { fromA: i, tries })
        lo = i + 1
      } else {
        const got = [...a.slice(0, i), ...b.slice(0, j)].sort((x, y) => x - y)
        t.step('right', `Try ${say}: ${got.join(', ')}. Nothing left in a shop is cheaper than something in the basket. Right after ${tries} tries, and the lists were never merged.`, { fromA: i, tries })
        return
      }
    }
  },
)

export const stories: Algorithm[] = [grades, pipe, shelf, copier, tap, fares, shops]
