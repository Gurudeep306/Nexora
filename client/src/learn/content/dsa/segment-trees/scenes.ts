import { trace } from '../../../engine/tracer'
import { rint } from '../../../algorithms/util'
import { count, scene } from '../plan-scene'
import { whole } from '../story'

/* Range queries — one everyday scene per lesson: the problem, played on real values. */

const coldest = scene({
  id: 'seg-scene-coldest',
  title: 'The coldest day between two dates',
  blurb: 'Prepared answers for blocks of 4 days. Two of them cover the question, and they may overlap.',
  legend: { window: 'a prepared block', active: 'its coldest day' },
  inputs: [{ name: 'l', label: 'From day', type: 'number', default: '1', min: 0, max: 3, hint: '0 to 3; the question covers 5 days' }],
  random: () => ({ l: String(rint(0, 3)) }),
  plan: `
sums can be subtracted, a minimum cannot       // @fail
prepared: the coldest day of each block of 4   // @have
a block from the left end                      // @left
a block up to the right end                    // @right
days in both blocks were seen twice: no harm   // @join`,
  run: ({ l }) => {
    const v = [7, 3, 8, 6, 2, 9, 5, 4]
    const a = whole(l, 0, 3, 'a day')
    const b = a + 4
    return trace((t) => {
      const A = t.array('A', v, { label: 'temperature by day', bars: true })
      const low = (i: number, j: number) => Math.min(...v.slice(i, j + 1))
      A.role(4, 'active')
      t.step('fail', 'The coldest day so far is known for each day. From day 4 on it is always 2. If you ask only about days 5 to 7, that number cannot be taken away again.')
      A.clear()
      t.step('have', `Now the question: the coldest of days ${a} to ${b}. That is 5 days. Prepared are the answers for every block of 4 days.`)
      A.range([{ from: a, to: a + 3, role: 'window' }])
      A.role(v.indexOf(low(a, a + 3)), 'active')
      t.step('left', `The block that starts at day ${a}: its coldest is ${low(a, a + 3)}.`)
      A.clear()
      A.range([{ from: b - 3, to: b, role: 'window' }])
      A.role(v.indexOf(low(b - 3, b)), 'active')
      t.step('right', `The block that ends at day ${b}: its coldest is ${low(b - 3, b)}.`)
      A.clear()
      A.range([{ from: a, to: b, role: 'window' }])
      A.role(v.indexOf(low(a, b)), 'active')
      t.step('join', `The colder of the two is ${low(a, b)}. Days ${a + 1} to ${a + 3} were in both blocks. For a sum that would be wrong, for "the coldest" it does not matter. Two looks for 5 days, and also for 5,000.`)
    })
  },
})

const sales = scene({
  id: 'seg-scene-sales',
  title: 'One sale changes. How many totals are now wrong?',
  blurb: 'Three ways to keep the same 8 numbers. Count the cells that must be written.',
  legend: { active: 'the sale', window: 'must be written again' },
  inputs: [{ name: 'd', label: 'A sale on day', type: 'number', default: '3', min: 1, max: 8, hint: '1 to 8' }],
  random: () => ({ d: String(rint(1, 8)) }),
  plan: `
plain numbers: one cell                        // @plain
  but a total must add up many days
running totals: every cell from that day on    // @totals
  but a total is one look
blocks of 1, 2, 4, 8 days: only the blocks that contain the day // @blocks
  and a total is put together from few blocks  // @both`,
  run: ({ d }) => {
    const day = whole(d, 1, 8, 'a day')
    return trace((t) => {
      const v = [3, 1, 4, 1, 5, 2, 6, 3]
      const sum = (i: number, j: number) => v.slice(i - 1, j).reduce((x, y) => x + y, 0)
      // place 0 stays empty, so the number under a cell is its day
      const A = t.array('A', ['–', ...v], { label: 'sold on day 1 to 8' })
      const P = t.array('P', ['–', ...v.map((_, i) => sum(1, i + 1))], { label: 'running totals' })
      const B = t.array('B', ['–', ...v.map((_, i) => sum(i + 1 - ((i + 1) & -(i + 1)) + 1, i + 1))], { label: 'blocks (block 4 covers days 1 to 4, block 6 days 5 and 6)' })
      v[day - 1]++
      A.set(day, v[day - 1])
      A.role(day, 'active')
      t.step('plain', `One more is sold on day ${day}. In the plain row that is 1 cell. But the total of all 8 days means adding 8 numbers.`, { written: 1 })
      A.clear()
      for (let i = day; i <= 8; i++) P.set(i, sum(1, i))
      P.range([{ from: day, to: 8, role: 'window' }])
      t.step('totals', `Running totals: day ${day} is inside every total from there on, so ${count(9 - day, 'cell')} must be written. With 100,000 days it can be 100,000.`, { written: 9 - day })
      P.range([])
      const hit: number[] = []
      for (let i = day; i <= 8; i += i & -i) hit.push(i)
      for (const i of hit) {
        B.set(i, sum(i - (i & -i) + 1, i))
        B.clear().role(i, 'active')
        t.step('blocks', `Block ${i} covers ${(i & -i) > 1 ? `days ${i - (i & -i) + 1} to ${i}` : `only day ${i}`}, and day ${day} is in it. Write it.`, { written: hit.indexOf(i) + 1 })
      }
      B.clear()
      t.step('both', `${count(hit.length, 'cell')} written. And a total needs few blocks as well: days 1 to 7 are block 4, block 6 and block 7. For 100,000 days both take at most 17 steps.`, { written: hit.length })
    })
  },
})

const servers = scene({
  id: 'seg-scene-servers',
  title: 'The highest load, while one server changes',
  blurb: 'Eight servers play a cup: in each pair the higher load goes up.',
  legend: { active: 'worked out again', compare: 'the pair compared' },
  inputs: [
    { name: 'i', label: 'Server that changes', type: 'number', default: '4', min: 0, max: 7, hint: '0 to 7' },
    { name: 'x', label: 'Its new load', type: 'number', default: '95', min: 0, max: 99, hint: '0 to 99' },
  ],
  random: () => ({ i: String(rint(0, 7)), x: String(rint(0, 99)) }),
  plan: `
the cup is played once: the highest is on top  // @cup
one server reports a new load                  // @change
  only its own matches are played again        // @replay
three matches, not seven                       // @done`,
  run: ({ i, x }) => {
    const at = whole(i, 0, 7, 'a server')
    const val = whole(x, 0, 99, 'a load')
    return trace((t) => {
      const v = [40, 62, 35, 80, 51, 20, 73, 66]
      const h = Array.from({ length: 15 }, () => 0)
      v.forEach((y, k) => (h[7 + k] = y))
      for (let k = 6; k >= 0; k--) h[k] = Math.max(h[2 * k + 1], h[2 * k + 2])
      const T = t.tree('T', { label: 'loads of server 0 to 7 below, winners above' })
      const ids = T.fromHeap(h)
      t.step('cup', `The highest load of all is ${h[0]}. It stands on top, ready to be read.`, { matches: 0 })
      let k = 7 + at
      const old = h[k]
      h[k] = val
      T.set(ids[k], val).role(ids[k], 'active')
      t.step('change', `Server ${at} reports ${val} instead of ${old}. The other seven have not changed.`, { matches: 0 })
      let m = 0
      while (k > 0) {
        k = (k - 1) >> 1
        m++
        const a = h[2 * k + 1]
        const b = h[2 * k + 2]
        const was = h[k]
        h[k] = Math.max(a, b)
        T.clear()
        T.set(ids[k], h[k]).role(ids[2 * k + 1], 'compare').role(ids[2 * k + 2], 'compare').role(ids[k], 'active')
        t.step('replay', `${a} against ${b}: ${h[k]} goes up${was === h[k] ? ', as before' : `, where ${was} was`}.`, { matches: m })
      }
      T.clear()
      t.step('done', `The highest load is now ${h[0]}. Three matches were played again. For a million servers it would be 20. And the winner of any half or quarter is ready as well, so ranges can be answered too.`, { matches: m })
    })
  },
})

const notice = scene({
  id: 'seg-scene-notice',
  title: 'A bonus for everyone: pin one note on the door',
  blurb: 'A firm with 4 people. The note is passed down only when somebody asks.',
  legend: { active: 'touched now', compare: 'the note is passed to them' },
  plan: `
the boxes hold the sum of the salaries below   // @sums
"everybody gets 5 more"
  correct the top sum, pin a note there        // @pin
somebody asks about the team in the east
  pass the note one floor down first           // @pass
  now read the sum                             // @read
the people below were never touched            // @rest`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'sums of salaries', binary: true })
      const root = T.node(100)
      T.setRoot(root)
      const e = T.node(30)
      const w = T.node(70)
      T.setChild(root, 0, e)
      T.setChild(root, 1, w)
      const people = [10, 20, 30, 40].map((x, i) => {
        const id = T.node(x)
        T.setChild(i < 2 ? e : w, i % 2, id)
        return id
      })
      T.note(root, 'firm').note(e, 'east').note(w, 'west')
      t.step('sums', 'Four salaries: 10, 20, 30, 40. East has 30, west has 70, the firm 100.', { touched: 0 })
      T.set(root, 120).note(root, '+5').role(root, 'active')
      t.step('pin', 'Everybody gets 5 more. 4 people × 5 = 20, so the firm’s sum is 120. The rest is a note on the door, "+5": five more for each person below. One box touched instead of seven.', { touched: 1 })
      T.clear().set(e, 40)
      T.set(w, 80)
      T.note(root, 'firm').note(e, '+5').note(w, '+5').role(e, 'compare').role(w, 'compare')
      t.step('pass', 'Somebody asks: how much does the east earn? We must look below the door, so the note is passed down first: east 30 + 2 × 5 = 40, west 70 + 2 × 5 = 80.', { touched: 3 })
      T.clear().role(e, 'active')
      t.step('read', 'East has 40. The answer is right, although nobody has told the two people there yet.', { touched: 3 })
      T.clear()
      for (const p of people) T.role(p, 'dim')
      t.step('rest', 'The four boxes at the bottom still hold the old salaries. Their notes hang one floor above and will be passed on if anybody ever looks. Work that nobody asks for is never done.', { touched: 3 })
    }),
})

const cinema = scene({
  id: 'seg-scene-cinema',
  title: 'Give me the 4th free seat, then the 4th again',
  blurb: 'Each box knows how many free seats are below it. Walk down once, then book.',
  legend: { active: 'you are here', dim: 'skipped' },
  inputs: [{ name: 'k', label: 'Which free seat', type: 'number', default: '4', min: 1, max: 5, hint: '1 to 5' }],
  random: () => ({ k: String(rint(1, 5)) }),
  plan: `
1 is a free seat, 0 a taken one                // @seats
the left half has enough free seats: go left   // @left
not enough: skip them, look for fewer on the right // @right
this is the seat: book it                      // @book
one free seat less in every box above it       // @fix`,
  run: ({ k }) => {
    const want = whole(k, 1, 5, 'a seat')
    return trace((t) => {
      const seats = [1, 0, 1, 1, 0, 1, 1, 0]
      const h = Array.from({ length: 15 }, () => 0)
      seats.forEach((y, i) => (h[7 + i] = y))
      for (let i = 6; i >= 0; i--) h[i] = h[2 * i + 1] + h[2 * i + 2]
      const T = t.tree('T', { label: 'seats 0 to 7 below, free seats counted above' })
      const ids = T.fromHeap(h)
      let need = want
      let i = 0
      T.role(ids[0], 'active')
      t.step('seats', `${h[0]} of 8 seats are free. You want free seat number ${want}. Counting along the row works too, but a hall with 100,000 seats is long.`, { need })
      while (i < 7) {
        const l = 2 * i + 1
        T.clear()
        if (h[l] >= need) {
          i = l
          T.role(ids[i], 'active')
          t.step('left', `The left half has ${count(h[l], 'free seat')}. That is enough for number ${need}. Go left.`, { need })
        } else {
          const n = need - h[l]
          T.role(ids[l], 'dim').role(ids[l + 1], 'active')
          t.step('right', `${h[l] ? `The left half has only ${count(h[l], 'free seat')}. Skip ${h[l] === 1 ? 'it' : 'them'} and look for number ${need} − ${h[l]} = ${n} on the right.` : `The left half has no free seat at all. Go right, still looking for number ${n}.`}`, { need: n })
          need = n
          i = l + 1
        }
      }
      const s = i - 7
      h[i] = 0
      T.clear()
      T.set(ids[i], 0).role(ids[i], 'active')
      t.step('book', `Seat ${s} is the one. Three steps down, no counting. Book it: 1 becomes 0.`, { need })
      while (i > 0) {
        i = (i - 1) >> 1
        h[i]--
        T.set(ids[i], h[i])
      }
      T.clear()
      t.step('fix', `The three boxes above it count one less, the rest stays as it was. The next question can come at once: ${h[0]} seats are free.`, { need })
    })
  },
})

export const scenes = [coldest, sales, servers, notice, cinema]
