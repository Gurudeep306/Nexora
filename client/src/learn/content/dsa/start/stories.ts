import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../story'

/* Start here — the everyday problem behind each lesson (docs/teaching/FLOW.md §5). */

const BOOKS = ['K', 'C', 'T', 'M', 'A', 'R', 'F', 'P', 'H', 'W']

const library = story({
  id: 'st-library',
  title: 'The same ten books, as a pile and as a shelf',
  blurb: 'One book is wanted. In a pile you must look book by book. On a sorted shelf each look tells you which way to go.',
  inputs: [{ name: 'want', label: `Wanted book (one of ${[...BOOKS].sort().join(' ')})`, type: 'string', default: 'P' }],
  random: () => ({ want: BOOKS[rint(0, BOOKS.length - 1)] }),
  legend: { active: 'looking here', dim: 'cannot be here', window: 'found' },
  plain: [
    ['start', 'the wanted book is somewhere'],
    ['pile', 'pile: look at the next book'],
    ['pileDone', 'pile: found'],
    ['shelf', 'shelf: look in the middle, drop one half'],
    ['done', 'shelf: found; compare the looks'],
  ],
  play: (t, { want }) => {
    const w = String(want).trim().toUpperCase()
    if (!BOOKS.includes(w)) throw new Error(`Choose one of ${[...BOOKS].sort().join(', ')}.`)
    const pile = t.array('pile', BOOKS, { label: 'the pile: no order', dense: true })
    const sorted = [...BOOKS].sort()
    const shelf = t.array('shelf', sorted, { label: 'the shelf: in order', dense: true })
    t.step('start', `A reader wants book ${w}. Both places hold the same ten books. Only the arrangement differs.`, { wanted: w })
    let a = 0
    for (; ; a++) {
      pile.clear().role(a, BOOKS[a] === w ? 'window' : 'active')
      for (let k = 0; k < a; k++) pile.role(k, 'dim')
      if (BOOKS[a] === w) break
      t.step('pile', `Look ${a + 1}: ${BOOKS[a]}. Not the one, and it tells nothing about where ${w} is.`, { looks: a + 1 })
    }
    t.step('pileDone', `Found in the pile after ${a + 1} look${a ? 's' : ''}. At worst it would have been ${BOOKS.length}.`, { looks: a + 1 })
    let lo = 0
    let hi = sorted.length - 1
    let b = 0
    for (;;) {
      const m = (lo + hi) >> 1
      b++
      shelf.clear()
      for (let k = 0; k < sorted.length; k++) if (k < lo || k > hi) shelf.role(k, 'dim')
      if (sorted[m] === w) {
        shelf.role(m, 'window')
        break
      }
      shelf.role(m, 'active')
      const right = sorted[m] < w
      t.step('shelf', `Look ${b} on the shelf: ${sorted[m]}. ${w} comes ${right ? 'later' : 'earlier'}, so every book on the ${right ? 'left' : 'right'} is ruled out with it.`, { 'pile looks': a + 1, 'shelf looks': b })
      if (right) lo = m + 1
      else hi = m - 1
    }
    t.step('done', `Found on the shelf after ${b} look${b > 1 ? 's' : ''}. The order is the data structure, looking in the middle is the algorithm. With 1,000 books it is at most 10 looks against 1,000.`, { 'pile looks': a + 1, 'shelf looks': b })
  },
})

const robot = story({
  id: 'st-robot',
  title: 'A robot does exactly what is written',
  blurb: 'F is one step forward, L and R turn on the spot. Change one letter and it ends somewhere else.',
  inputs: [{ name: 'p', label: 'Program (F, L, R; up to 10)', type: 'string', default: 'FFRFFLF' }],
  random: () => ({ p: ['FFRFF', 'FRFFLFF', 'FFFRFR', 'RFFLFFLF'][rint(0, 3)] }),
  legend: { active: 'the robot', done: 'where it has been' },
  plain: [
    ['start', 'stand at the door, facing up'],
    ['go', 'F: one step forward'],
    ['turn', 'L or R: turn on the spot'],
    ['wall', 'F at a wall: no rule for it, so stop'],
    ['done', 'no letters left: stop'],
  ],
  play: (t, { p }) => {
    const s = String(p).toUpperCase().replace(/\s/g, '')
    if (!s || s.length > 10 || /[^FLR]/.test(s)) throw new Error('Use 1 to 10 letters F, L or R.')
    const H = 5
    const W = 6
    const arrows = ['↑', '→', '↓', '←']
    const side = ['up', 'right', 'down', 'left']
    const G = t.grid('room', Array.from({ length: H }, () => Array(W).fill(null)), { label: 'the room, seen from above' })
    const P = t.array('p', [...s], { label: 'the program', dense: true })
    let r = H - 1
    let c = 1
    let d = 0
    const seen: [number, number][] = []
    const draw = () => {
      G.clear()
      for (const [y, x] of seen) {
        G.set(y, x, '·')
        G.role(y, x, 'done')
      }
      G.set(r, c, arrows[d])
      G.role(r, c, 'active')
    }
    draw()
    t.step('start', 'The robot stands at the door and faces up. It does not know what we want. It only knows the three letters.', { facing: side[d] })
    for (let i = 0; i < s.length; i++) {
      P.clear().role(i, 'window')
      if (s[i] === 'F') {
        const nr = r + [-1, 0, 1, 0][d]
        const nc = c + [0, 1, 0, -1][d]
        if (nr < 0 || nc < 0 || nr >= H || nc >= W) {
          t.step('wall', `Letter ${i + 1} is F, but there is a wall. Nobody wrote what to do then. A good algorithm says what happens in every case.`, { facing: side[d] })
          return
        }
        seen.push([r, c])
        r = nr
        c = nc
        draw()
        t.step('go', `Letter ${i + 1} is F: one step ${side[d]}.`, { facing: side[d] })
      } else {
        d = (d + (s[i] === 'R' ? 1 : 3)) % 4
        draw()
        t.step('turn', `Letter ${i + 1} is ${s[i]}: turn ${s[i] === 'R' ? 'right' : 'left'} on the spot. It now faces ${side[d]}.`, { facing: side[d] })
      }
    }
    P.clear()
    t.step('done', `${s.length} letters, ${s.length} exact actions, and it stops. The same letters lead to the same place every time. That is an algorithm.`, { facing: side[d] })
  },
})

const passbook = story({
  id: 'st-passbook',
  title: 'A passbook is a trace table',
  blurb: 'The bank writes one line for each change. If the last balance surprises you, the lines show where it went wrong.',
  inputs: [
    num('b', 'Opening balance', 500, 0, 5000),
    { name: 'm', label: 'Money in (+) and out (−)', type: 'string', default: '200 -350 -400 1000' },
  ],
  random: () => ({ b: String(rint(2, 9) * 100), m: Array.from({ length: 4 }, () => rint(1, 6) * 100 * (rint(0, 1) ? 1 : -1)).join(' ') }),
  legend: { active: 'just written', removed: 'below zero' },
  plain: [
    ['start', 'balance ← opening balance'],
    ['line', 'balance ← balance + amount; write a line'],
    ['low', 'below zero? Something is wrong here'],
    ['done', 'the last line is the balance now'],
  ],
  play: (t, { b, m }) => {
    let bal = whole(b, 0, 5000, 'an opening balance')
    const a = wholes(m, -9999, 9999, 1, 6)
    const G = t.grid('book', [['–', bal], ...a.map(() => [null, null])], { label: 'one line for each change', colLabels: ['amount', 'balance'], rowLabels: ['open', ...a.map((_, i) => `${i + 1}`)] })
    G.role(0, 1, 'active')
    t.step('start', `The passbook opens with ₹${bal}. The balance is one box whose value changes. The book remembers every value it had.`, { balance: bal })
    let low = -1
    a.forEach((x, i) => {
      const old = bal
      bal += x
      G.clear().set(i + 1, 0, x > 0 ? `+${x}` : `${x}`)
      G.set(i + 1, 1, bal)
      G.role(i + 1, 1, bal < 0 ? 'removed' : 'active')
      if (bal < 0 && low < 0) low = i + 1
      t.step(bal < 0 ? 'low' : 'line', `Line ${i + 1}: ${old} ${x < 0 ? '−' : '+'} ${Math.abs(x)} = ${bal}.${bal < 0 ? ' Below zero, which this account does not allow. Without the lines you would see only the end.' : ''}`, { balance: bal })
    })
    G.clear()
    t.step('done', `The balance is ₹${bal}.${low > 0 ? ` The first bad value came in line ${low}, so look for the mistake there.` : ' Every line can be checked by itself.'} A dry run writes the same kind of book for a program.`, { balance: bal })
  },
})

const conductor = story({
  id: 'st-conductor',
  title: 'The bus conductor’s rule',
  blurb: 'For every passenger the same questions are asked in the same order, until one fits.',
  inputs: [num('full', 'Full fare in ₹', 20, 2, 100), { name: 'ages', label: 'Ages (up to 6)', type: 'array', default: '34 4 11 67 12', maxLen: 6 }],
  random: () => ({ full: String(rint(5, 20) * 2), ages: Array.from({ length: 5 }, () => rint(1, 80)).join(' ') }),
  legend: { active: 'this passenger', window: 'fare written' },
  plain: [
    ['start', 'total ← 0'],
    ['ask', 'for each passenger'],
    ['free', 'if age < 5: fare ← 0'],
    ['half', 'else if age < 12: fare ← half'],
    ['whole', 'else: fare ← full'],
    ['done', 'say the total'],
  ],
  play: (t, { full, ages }) => {
    const f = whole(full, 2, 100, 'a fare')
    const a = wholes(ages, 0, 120, 1, 6)
    const P = t.array('a', a, { label: 'age of each passenger' })
    const F = t.array('f', a.map(() => '?'), { label: 'fare in ₹' })
    let sum = 0
    t.step('start', 'The rule on the board: under 5 free, under 12 half, all others full. The total starts at 0.', { total: 0 })
    a.forEach((x, i) => {
      P.clear().role(i, 'active')
      F.clear()
      t.step('ask', `Passenger ${i + 1} is ${x}. First question: is ${x} less than 5? ${x < 5 ? 'Yes.' : `No. ${x < 12 ? 'Less than 12? Yes.' : 'Less than 12? No.'}`}`, { total: sum })
      const fare = x < 5 ? 0 : x < 12 ? f / 2 : f
      sum += fare
      F.set(i, fare)
      F.role(i, 'window')
      t.step(x < 5 ? 'free' : x < 12 ? 'half' : 'whole', `${x < 5 ? 'Free' : x < 12 ? 'Half fare' : 'Full fare'}: ₹${fare}. The other questions are not asked.`, { total: sum })
    })
    P.clear()
    F.clear()
    t.step('done', `The total is ₹${sum}. One box, a question with branches, and a repeat: these three parts build every program.`, { total: sum })
  },
})

const slip = story({
  id: 'st-slip',
  title: 'Reading a delivery slip',
  blurb: 'The first number says how many weights follow. The note at the bottom says how large things can get.',
  inputs: [{ name: 's', label: 'Slip: how many, then the weights', type: 'array', default: '4 60 85 40 95 12', maxLen: 8 }, num('cap', 'The lift carries, in kg', 300, 50, 900)],
  random: () => {
    const n = rint(3, 5)
    return { s: [n, ...Array.from({ length: n }, () => rint(20, 120))].join(' '), cap: '300' }
  },
  legend: { active: 'reading', dim: 'not part of this order' },
  plain: [
    ['start', 'the slip is only a row of numbers'],
    ['count', 'n ← first number'],
    ['read', 'n times: read a weight, add it'],
    ['done', 'compare the sum with the limit'],
  ],
  play: (t, { s, cap }) => {
    const a = wholes(s, 0, 999, 2, 8)
    const C = whole(cap, 50, 900, 'a limit')
    const n = a[0]
    if (n < 1 || n > a.length - 1) throw new Error('The first number must say how many weights follow it.')
    const A = t.array('s', a, { label: 'numbers on the slip' })
    t.step('start', `The question: may these parcels go into a lift that carries ${C} kg? The slip has ${a.length} numbers, but they do not all mean the same.`, { limit: C })
    A.role(0, 'active')
    t.step('count', `The slip says: "First the number of parcels, then their weights." So ${n} is no weight. It says to read ${n} more numbers.`, { n, limit: C })
    let sum = 0
    for (let i = 1; i <= n; i++) {
      sum += a[i]
      A.clear().role(i, 'active')
      t.step('read', `Parcel ${i} of ${n}: ${a[i]} kg. Together ${sum} kg.`, { n, i, sum, limit: C })
    }
    A.clear()
    for (let i = n + 1; i < a.length; i++) A.role(i, 'dim')
    t.step('done', `${sum} kg ${sum <= C ? 'fit into' : 'are too much for'} the lift.${a.length > n + 1 ? ` ${a.length - n - 1} number${a.length > n + 2 ? 's were' : ' was'} left alone, because the first number said to read ${n}.` : ''} What is given, what is asked, how large can it be: ask these three of every problem.`, { sum, limit: C, answer: sum <= C ? 'yes' : 'no' })
  },
})

const odometer = story({
  id: 'st-odometer',
  title: 'A counter with only four wheels',
  blurb: 'A box of fixed size can only hold so much. One more, and it starts again from the bottom.',
  inputs: [num('km', 'Kilometres on the counter', 9997, 0, 9999), num('d', 'Kilometres to drive', 5, 1, 8)],
  random: () => ({ km: String(rint(9992, 9998)), d: String(rint(3, 8)) }),
  legend: { write: 'wheel turned' },
  plain: [
    ['start', 'four wheels, so 0000 to 9999'],
    ['add', 'one more kilometre'],
    ['over', 'all wheels at 9: they fall back to 0'],
    ['done', 'compare with the true distance'],
  ],
  play: (t, { km, d }) => {
    const k = whole(km, 0, 9999, 'a reading')
    const D = whole(d, 1, 8, 'a distance')
    const show = (x: number) => String(x % 10000).padStart(4, '0')
    const A = t.array('w', [...show(k)], { label: 'the counter' })
    t.step('start', `The counter shows ${show(k)}. It has four wheels, so it can never show more than 9999.`, { truth: k })
    let broke = false
    for (let i = 1; i <= D; i++) {
      const was = show(k + i - 1)
      const now = show(k + i)
      A.clear()
      ;[...now].forEach((c, j) => {
        if (c !== was[j]) {
          A.set(j, c)
          A.role(j, 'write')
        }
      })
      const over = (k + i) % 10000 === 0
      broke ||= over
      t.step(over ? 'over' : 'add', over ? 'One more than 9999 needs a fifth wheel. There is none, so the counter shows 0000. No bell rings.' : `One more: ${now}.`, { truth: k + i })
    }
    A.clear()
    t.step('done', broke ? `The counter shows ${show(k + D)}, the truth is ${k + D}. An int in C++ or Java has 32 such wheels with two marks each. Past 2,147,483,647 it goes wrong in the same quiet way.` : `The counter is right: ${k + D}. Drive a little further than 9999 and see what it shows.`, { truth: k + D })
  },
})

const gate = story({
  id: 'st-gate',
  title: 'Has this ticket been used already?',
  blurb: 'The gate keeps the used numbers in a set. A set answers one question at once: is this in it?',
  inputs: [{ name: 'a', label: 'Tickets shown (up to 8)', type: 'array', default: '41 17 32 17 58 41', maxLen: 8 }],
  random: () => ({ a: Array.from({ length: 7 }, () => rint(1, 9) * 11).join(' ') }),
  legend: { active: 'at the gate', removed: 'stopped', new: 'just noted' },
  plain: [
    ['start', 'used ← empty set'],
    ['in', 'not in the set: let in and note it'],
    ['stop', 'in the set: stop'],
    ['done', 'the set holds each number once'],
  ],
  play: (t, { a }) => {
    const v = wholes(a, 0, 999, 1, 8)
    const A = t.array('a', v, { label: 'people in line' })
    const S = t.array('s', [], { label: 'used numbers (a set)' })
    const used = new Set<number>()
    let stopped = 0
    t.step('start', 'Every ticket lets one person in. Someone may show a copy. What should the guard write down, to know at once?', { inside: 0, stopped })
    v.forEach((x, i) => {
      A.clear().role(i, used.has(x) ? 'removed' : 'active')
      S.clear()
      if (used.has(x)) {
        stopped++
        t.step('stop', `${x} is in the set already, so this is a copy. Stop.`, { inside: used.size, stopped })
      } else {
        used.add(x)
        S.push(x)
        S.role(S.length - 1, 'new')
        t.step('in', `${x} is not in the set. Welcome, and note it.`, { inside: used.size, stopped })
      }
    })
    A.clear()
    S.clear()
    t.step('done', `${used.size} let in, ${stopped} stopped. With a list the guard would read it from the top for every guest. A set finds a number about as fast with a lakh of them as with five.`, { inside: used.size, stopped })
  },
})

const calendar = story({
  id: 'st-calendar',
  title: 'Printing one month of a calendar',
  blurb: 'Rows are weeks, columns are days. First some empty places, then the numbers, with a new row after each Sunday.',
  inputs: [num('first', 'First day, 1 = Monday, 7 = Sunday', 4, 1, 7), num('n', 'Days in the month', 30, 28, 31)],
  random: () => ({ first: String(rint(1, 7)), n: String(rint(28, 31)) }),
  legend: { window: 'this week' },
  plain: [
    ['start', 'draw an empty table'],
    ['blank', 'leave (first − 1) empty places'],
    ['week', 'fill a row up to Sunday, then go on below'],
    ['done', 'stop after the last day'],
  ],
  play: (t, { first, n }) => {
    const f = whole(first, 1, 7, 'a first day') - 1
    const N = whole(n, 28, 31, 'a number of days')
    const R = Math.ceil((f + N) / 7)
    const G = t.grid('m', Array.from({ length: R }, () => Array(7).fill(null)), { label: 'the month', colLabels: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] })
    t.step('start', `A month with ${N} days. The rows are the outer loop, the seven days of a week the inner loop.`, { days: N })
    for (let c = 0; c < f; c++) {
      G.set(0, c, '–')
      G.role(0, c, 'dim')
    }
    t.step('blank', f ? `The 1st is not a Monday, so ${f} place${f > 1 ? 's stay' : ' stays'} empty first. In a pyramid of stars these are the spaces.` : 'The 1st is a Monday, so no place stays empty.', { empty: f })
    let d = 1
    for (let r = 0; r < R; r++) {
      G.clear()
      const from = d
      for (let c = r ? 0 : f; c < 7 && d <= N; c++, d++) {
        G.set(r, c, d)
        G.role(r, c, 'window')
      }
      t.step('week', `Row ${r + 1}: ${from} to ${d - 1}. ${d <= N ? 'Sunday is reached, so start a new row.' : 'The month is over in this row.'}`, { row: r + 1, 'next day': Math.min(d, N) })
    }
    G.clear()
    t.step('done', `${R} rows. Day d stands in row (${f} + d − 1) ÷ 7 and column (${f} + d − 1) mod 7, both counted from 0. Each pattern is such a question: what stands in row r, column c?`, { rows: R })
  },
})

const handshakes = story({
  id: 'st-handshakes',
  title: 'Stuck? Solve the small cases first',
  blurb: 'Everybody shakes hands with everybody once. Add one person at a time and look at what is new.',
  inputs: [num('n', 'People', 6, 2, 8)],
  random: () => ({ n: String(rint(4, 8)) }),
  legend: { active: 'the new person', window: 'shakes hands with' },
  plain: [
    ['start', 'one person: 0 handshakes'],
    ['add', 'a new person greets all who are there'],
    ['see', 'write the results in a row, find the rule'],
    ['done', 'use the rule for the large case'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 2, 8, 'a number of people')
    const P = t.array('p', ['A'], { label: 'people in the room' })
    const T = t.array('t', [0], { label: 'handshakes for 1, 2, 3 … people' })
    let sum = 0
    t.step('start', `How many handshakes are there among ${N} people? If you don’t see it, don’t stare. One person alone: 0.`, { people: 1, handshakes: 0 })
    for (let k = 2; k <= N; k++) {
      P.push('ABCDEFGH'[k - 1])
      P.clear().role(k - 1, 'active')
      for (let j = 0; j < k - 1; j++) P.role(j, 'window')
      sum += k - 1
      T.clear().push(sum)
      T.role(k - 1, 'write')
      t.step('add', `${'ABCDEFGH'[k - 1]} comes in and greets the ${k - 1} already there. ${sum - k + 1} + ${k - 1} = ${sum}.`, { people: k, handshakes: sum })
    }
    P.clear()
    T.clear()
    t.step('see', `Read the row: each number grows by one more than the last did. Person k brings k − 1 new ones, so the answer is 1 + 2 + … + ${N - 1}.`, { people: N, handshakes: sum })
    t.step('done', `${N} · ${N - 1} / 2 = ${sum}. The same rule gives 100 people 4,950 handshakes, and nobody had to draw them. This is also how many pairs a brute force tries.`, { people: N, handshakes: sum })
  },
})

export const stories: Algorithm[] = [library, robot, passbook, conductor, slip, odometer, gate, calendar, handshakes]
