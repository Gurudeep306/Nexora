import type { Algorithm } from '../../../engine/types'
import { scene } from '../scene'

/* Merge, quick and counting sort: one everyday scene for each lesson, shown before its algorithm. */

const desk = scene(
  'sa-desk',
  'A desk for four sheets, and eight sheets to sort',
  'The desk is too small for all sheets. So sort what fits, put it aside, and join the two piles at the end.',
  { active: 'on the desk now', compare: 'the two fronts', done: 'in order', dim: 'taken' },
  `
take as many sheets as fit, sort them    // @fill
  put them aside as one pile             // @pile
join: compare only the two fronts        // @join
one empty? copy the other                // @rest
all sheets in order                      // @done`,
  (t) => {
    const a = [7, 3, 9, 4, 8, 1, 6, 2]
    const P = [t.array('p1', a.slice(0, 4), { label: 'first four sheets' }), t.array('p2', a.slice(4), { label: 'last four sheets' })]
    const O = t.array('out', Array(8).fill(''), { label: 'the finished pile' })
    t.step('fill', 'Eight sheets, but only four fit on the desk. Sorting all at once is not possible.')
    P.forEach((p, k) => {
      const s = a.slice(k * 4, k * 4 + 4).sort((x, y) => x - y)
      s.forEach((v, i) => {
        p.set(i, v)
        p.role(i, 'done')
      })
      t.step('pile', `Take ${k ? 'the last' : 'the first'} four, sort them on the desk: ${s.join(', ')}. Put them aside.`)
    })
    let i = 0
    let j = 0
    const paint = () => {
      for (let k = 0; k < 4; k++) {
        P[0].role(k, k < i ? 'dim' : 'done')
        P[1].role(k, k < j ? 'dim' : 'done')
      }
      O.clear()
    }
    while (i < 4 && j < 4) {
      const x = P[0].get(i) as number
      const y = P[1].get(j) as number
      paint()
      P[0].role(i, 'compare')
      P[1].role(j, 'compare')
      O.set(i + j, Math.min(x, y))
      O.role(i + j, 'active')
      t.step('join', `Fronts ${x} and ${y}. Take ${Math.min(x, y)}. Only two sheets lie on the desk.`)
      if (x < y) i++
      else j++
    }
    const rest: number[] = []
    while (i < 4 || j < 4) {
      const v = (i < 4 ? P[0].get(i) : P[1].get(j)) as number
      O.set(i + j, v)
      rest.push(v)
      if (i < 4) i++
      else j++
    }
    paint()
    t.step('rest', `One pile is empty. Copy the rest: ${rest.join(', ')}.`)
    for (let k = 0; k < 8; k++) O.role(k, 'done')
    t.step('done', 'All eight in order, with a desk for four. Files larger than the memory of a computer are sorted like this.')
  },
)

const films = scene(
  'sa-films',
  'How different are two tastes?',
  'The numbers are my ranks. The row is my friend’s order. Where a larger number stands before a smaller one, we disagree.',
  { active: 'the film looked at', best: 'earlier, but I rank it lower' },
  `
for each film in my friend’s order
  count the earlier films with a
  larger number                          // @count
the sum says how different we are        // @done`,
  (t) => {
    const f = [2, 4, 1, 5, 3]
    const A = t.array('friend', f, { label: 'my friend’s order, written with my ranks' })
    const M = t.meter('dis', 'pairs we disagree on')
    M.role = 'dim'
    f.forEach((x, i) => {
      A.clear().role(i, 'active')
      const e = f.slice(0, i).filter((y) => y > x)
      f.slice(0, i).forEach((y, k) => y > x && A.role(k, 'best'))
      M.add(e.length)
      t.step('count', `My number ${x}. ${e.length ? `My friend puts ${e.join(' and ')} before it, but I like ${x} better. ${e.length} pair${e.length > 1 ? 's' : ''}.` : 'Nothing before it has a larger number. We agree.'}`, { pairs: M.value })
    })
    A.clear()
    t.step('done', `We disagree on ${M.value} of 10 pairs. The same taste would give 0, the opposite taste 10. But every film looked back at all earlier ones.`, { pairs: M.value })
  },
)

const line = scene(
  'sa-class',
  'Asha stands still, the others choose a side',
  'Six children must line up by height. Asha stays. Everyone shorter goes to her left, everyone taller to her right.',
  { active: 'stands still', done: 'final place' },
  `
one child stands still                   // @pick
shorter: left, taller: right             // @split
do the same on each side
  alone on a side: final place           // @one
everybody has stood still once           // @done`,
  (t) => {
    const h = [165, 140, 158, 172, 145, 150]
    const A = t.array('line', h, { label: 'heights in cm' })
    const fixed = new Set<number>()
    const paint = () => {
      A.clear()
      fixed.forEach((i) => A.role(i, 'done'))
    }
    const go = (lo: number, hi: number) => {
      if (lo > hi) return
      if (lo === hi) {
        fixed.add(lo)
        paint()
        t.step('one', `${A.get(lo)} is alone on this side, so the place is final.`)
        return
      }
      const part: number[] = []
      for (let i = lo; i <= hi; i++) part.push(A.get(i) as number)
      const p = part[part.length - 1]
      const small = part.filter((x) => x < p)
      const big = part.filter((x) => x > p)
      paint()
      A.role(hi, 'active')
      t.step('pick', `${p}${hi - lo === 5 ? ' (Asha)' : ''} stands still. The others compare themselves with ${p} only.`)
      ;[...small, p, ...big].forEach((v, k) => A.set(lo + k, v))
      const m = lo + small.length
      fixed.add(m)
      paint()
      A.role(m, 'active')
      t.step('split', `${small.length ? small.join(', ') : 'Nobody'} on the left, ${big.length ? big.join(', ') : 'nobody'} on the right. So ${p} has place ${m + 1}, and that is final.`)
      go(lo, m - 1)
      go(m + 1, hi)
    }
    go(0, h.length - 1)
    paint()
    t.step('done', 'In order, and nobody had to join two halves. The left side never needs to talk to the right side.')
  },
)

const divider = scene(
  'sa-divider',
  'Which letter should divide the pile?',
  'Eight letters, already in date order. One is the divider: earlier dates left, later dates right. How large is the bigger side?',
  { active: 'the divider', best: 'a good divider', dim: 'a bad divider' },
  `
the last letter as the divider           // @last
try every other choice                   // @try
how many choices are good?               // @done`,
  (t) => {
    const d = [3, 5, 8, 12, 15, 20, 24, 28]
    const A = t.array('pile', d, { label: 'letters by date' })
    const W = t.array('left', d.map(() => ''), { label: 'letters on the bigger side' })
    const n = d.length
    const show = (i: number, id: string, note: string) => {
      A.clear().role(i, 'active')
      W.set(i, Math.max(i, n - 1 - i))
      t.step(id, note)
    }
    show(n - 1, 'last', 'The last letter divides nothing: 7 letters on one side and none on the other. The next round is hardly smaller.')
    for (let i = 0; i < n - 1; i++) show(i, 'try', `Take the letter of day ${d[i]}: ${i} left, ${n - 1 - i} right. The bigger side has ${Math.max(i, n - 1 - i)}.`)
    A.clear()
    for (let i = 0; i < n; i++) W.role(i, Math.max(i, n - 1 - i) <= 5 ? 'best' : 'dim')
    t.step('done', 'Four of the eight choices leave at most 5 letters on a side. So a blind choice is good about every second time. That is enough.')
  },
)

const income = scene(
  'sa-income',
  'The middle income of seven people',
  'The median has exactly three smaller incomes. Ask one person at a time, and send home everyone who cannot be the median.',
  { active: 'asked now', dim: 'sent home', found: 'the median' },
  `
one person names an income               // @ask
  count everyone who earns less
  too few or too many: send one side home // @home
exactly three earn less: the median      // @found`,
  (t) => {
    const a = [45, 20, 80, 30, 60, 25, 50]
    const A = t.array('people', a, { label: 'income in thousand ₹' })
    let alive = a.map((_, i) => i)
    const paint = () => {
      A.clear()
      a.forEach((_, i) => !alive.includes(i) && A.role(i, 'dim'))
    }
    for (;;) {
      const p = alive[alive.length - 1]
      const less = a.filter((x) => x < a[p]).length
      paint()
      A.role(p, less === 3 ? 'found' : 'active')
      if (less === 3) {
        t.step('found', `${a[p]}: exactly 3 people earn less. This is the median, and the seven were never sorted.`, { left: alive.length })
        return
      }
      t.step('ask', `${a[p]}: ${less} ${less === 1 ? 'person earns' : 'people earn'} less. We need 3, so the median is ${less > 3 ? 'smaller' : 'larger'}.`, { left: alive.length })
      alive = alive.filter((i) => (less > 3 ? a[i] < a[p] : a[i] > a[p]))
      paint()
      t.step('home', `${a[p]} and everyone ${less > 3 ? 'above' : 'below'} can go home. ${alive.length} ${alive.length === 1 ? 'person is' : 'people are'} left.`, { left: alive.length })
    }
  },
)

const stars = scene(
  'sa-stars',
  'Nine reviews with one to five stars',
  'There are only five possible values. So make five trays and count, instead of comparing reviews with each other.',
  { active: 'read or written now', done: 'finished', best: 'its tray' },
  `
five empty trays
for each review
  one more in its tray                   // @count
for each tray, from 1 to 5
  write its value that many times        // @write
in order                                 // @done`,
  (t) => {
    const r = [5, 3, 4, 5, 1, 4, 5, 3, 5]
    const A = t.array('in', r, { label: 'reviews as they came' })
    const C = t.array('trays', [0, 0, 0, 0, 0], { label: 'how many with 1, 2, 3, 4, 5 stars' })
    r.forEach((v, i) => {
      A.clear().role(i, 'active')
      C.clear()
      C.set(v - 1, (C.get(v - 1) as number) + 1)
      C.role(v - 1, 'best')
      t.step('count', `${v} star${v > 1 ? 's' : ''}: tray ${v} now has ${C.get(v - 1)}. No other review was looked at.`)
    })
    A.clear()
    const O = t.array('out', r.map(() => ''), { label: 'sorted' })
    let k = 0
    for (let v = 1; v <= 5; v++) {
      const c = C.get(v - 1) as number
      C.clear().role(v - 1, 'best')
      O.clear()
      for (let i = 0; i < k; i++) O.role(i, 'done')
      for (let i = 0; i < c; i++) O.set(k++, v)
      t.step('write', c ? `Tray ${v} has ${c}, so write the ${v} ${['', 'once', 'twice', 'three times', 'four times'][c]}.` : `Tray ${v} is empty. Go on.`)
    }
    C.clear()
    for (let i = 0; i < k; i++) O.role(i, 'done')
    t.step('done', '9 reviews read, 5 trays emptied, and not a single comparison between two reviews.')
  },
)

const birthdays = scene(
  'sa-birthdays',
  'Birthdays in calendar order, with simple trays',
  'Six cards, written as day/month. Sort by day, then by month. Why is the less important part done first?',
  { best: 'cards from March' },
  `
cards as they came                       // @start
sort by day                              // @day
sort by month, ties stay as they are     // @month
the other way round                      // @wrong`,
  (t) => {
    const c = ['14/3', '2/7', '9/3', '30/1', '2/3', '14/1']
    const day = (s: string) => Number(s.split('/')[0])
    const mon = (s: string) => Number(s.split('/')[1])
    const row = (id: string, label: string, v: string[]) => {
      const R = t.array(id, v, { label })
      v.forEach((x, i) => mon(x) === 3 && R.role(i, 'best'))
    }
    row('in', 'as they came', c)
    t.step('start', 'Six cards. Watch the three from March.')
    const d = [...c].sort((x, y) => day(x) - day(y))
    row('day', '1. sorted by day', d)
    t.step('day', 'First by day, whatever the month is. The March cards now stand as 2, 9, 14, but mixed with the others.')
    const m = [...d].sort((x, y) => mon(x) - mon(y))
    row('mon', '2. then by month', m)
    t.step('month', 'Then by month. A tie keeps its order, so inside March we still have 2, 9, 14. The calendar order is ready.')
    const w = [...c].sort((x, y) => mon(x) - mon(y)).sort((x, y) => day(x) - day(y))
    row('bad', 'the other way: month first, then day', w)
    t.step('wrong', 'The other way round, the last pass is by day and tears the months apart. The last pass always wins, so it must be the most important one.')
  },
)

const race = scene(
  'sa-race',
  'Three runners, six possible results',
  'Nobody tells you the result. You may only ask "was X before Y?". How many questions are needed?',
  { dim: 'no longer possible', found: 'the result' },
  `
all six results are possible             // @start
each answer crosses out some             // @ask
one is left                              // @done`,
  (t) => {
    const o = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']
    const real = 'CAB'
    const A = t.array('all', o, { label: 'possible results, first to third' })
    let left = [...o]
    t.step('start', 'Six results are possible. One question can only be answered with yes or no.', { possible: 6 })
    const qs = [['A', 'B'], ['B', 'C'], ['A', 'C']]
    qs.forEach(([x, y], q) => {
      const before = (s: string) => s.indexOf(x) < s.indexOf(y)
      const yes = left.filter(before)
      const no = left.length - yes.length
      const all = left.length
      const ans = before(real)
      left = left.filter((s) => before(s) === ans)
      o.forEach((s, i) => A.role(i, left.includes(s) ? null : 'dim'))
      t.step('ask', `Question ${q + 1}: was ${x} before ${y}? ${ans ? 'Yes' : 'No'}. Of ${all} results, ${yes.length} say yes and ${no} say no. ${left.length} ${left.length === 1 ? 'is' : 'are'} left.`, { possible: left.length })
    })
    A.role(o.indexOf(real), 'found')
    t.step('done', 'Three questions. Could two always be enough? No: two answers separate at most 4 cases, and there are 6. No clever trick can change that.', { possible: 1 })
  },
)

const skates = scene(
  'sa-skates',
  'Skates for four children',
  'A skate fits if it is at least as large as the foot. Five pairs are there. How many children can skate?',
  { compare: 'does it fit?', done: 'has skates', dim: 'given out, or too small' },
  `
feet and skates without an order         // @mess
line up feet and skates by size          // @sort
smallest foot, smallest pair left
  fits: give it                          // @fits
  too small: too small for all others    // @small
nobody is waiting                        // @done`,
  (t) => {
    const f = [39, 36, 41, 38]
    const s = [42, 35, 38, 43, 40]
    const F = t.array('feet', f, { label: 'feet' })
    const S = t.array('skates', s, { label: 'skates' })
    t.step('mess', 'Nothing is in order. Give 43 to the child with 36, and a pair that a larger foot needs may be gone. Which pair goes to whom?')
    f.sort((a, b) => a - b).forEach((v, i) => F.set(i, v))
    s.sort((a, b) => a - b).forEach((v, i) => S.set(i, v))
    t.step('sort', 'Line up both by size. Now only the two fronts matter.')
    let j = 0
    for (let i = 0; i < f.length; ) {
      F.clear()
      S.clear()
      for (let k = 0; k < i; k++) F.role(k, 'done')
      for (let k = 0; k < j; k++) S.role(k, 'dim')
      F.role(i, 'compare')
      S.role(j, 'compare')
      if (s[j] >= f[i]) {
        t.step('fits', `Foot ${f[i]}, skate ${s[j]}: it fits. It is the smallest that does, so the larger ones stay for the others.`)
        i++
      } else t.step('small', `Foot ${f[i]}, skate ${s[j]}: too small, and all other feet are larger. Put it away.`)
      j++
    }
    F.clear()
    S.clear()
    for (let k = 0; k < f.length; k++) F.role(k, 'done')
    t.step('done', 'All four can skate. After sorting, one walk along both rows was enough.')
  },
)

export const stories: Algorithm[] = [desk, films, line, divider, income, stars, birthdays, race, skates]
