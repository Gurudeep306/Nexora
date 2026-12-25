import type { Algorithm } from '../../../engine/types'
import { neg, scene } from '../fixed-scene'

/* Hashing: one everyday scene for each lesson, shown before its algorithm. */

const servers = scene(
  'hash-servers',
  'Four servers and one rule',
  'Visitors are sent to a server by a remainder. Nobody writes down who went where, and still everybody is found again.',
  { active: 'visitor arriving', compare: 'the server the rule names', found: 'their basket' },
  `
visitor number v arrives
  server ← v mod 4                       // @send
the same visitor comes back              // @back
  work out v mod 4 again: same server    // @again
no list of visitors was needed           // @done`,
  (t) => {
    const users = [17, 42, 8, 23, 30, 11]
    const A = t.array('users', users, { label: 'visitor numbers' })
    const H = t.hash('servers', 4, { label: 'servers 0 to 3' })
    users.forEach((u, i) => {
      A.clear().role(i, 'active')
      H.clear()
      const j = H.insert(u % 4, u)
      H.role(u % 4, j, 'done')
      t.step('send', `Visitor ${u}: ${u} = ${Math.floor(u / 4)} × 4 + ${u % 4}, so server ${u % 4} keeps their shopping basket.`, { visitor: u, server: u % 4 })
    })
    const u = users[3]
    A.clear().role(3, 'active')
    H.clear()
    t.step('back', `Visitor ${u} returns an hour later. Which of the four servers has the basket?`, { visitor: u })
    H.role(u % 4, null, 'compare')
    t.step('again', `Do the same sum again: ${u} mod 4 = ${u % 4}. The other three servers are not asked.`, { visitor: u, server: u % 4 })
    A.clear()
    H.clear().role(u % 4, H.find(u % 4, u), 'found')
    t.step('done', 'The rule is the memory. A big set of numbers was squeezed into 0 to 3, and it gives the same answer every time.', { visitor: u, server: u % 4 })
  },
)

const register = scene(
  'hash-register',
  'A register with a page for each letter',
  'First one name is allowed per page, and somebody disappears. Then a page may hold a list.',
  { active: 'name being written', removed: 'lost', compare: 'being read', found: 'the name' },
  `
one name per page                        // @single
  a second name replaces the first       // @lost
a list on every page                     // @list
to find: open the page, read down        // @read
found                                    // @found`,
  (t) => {
    const names = ['Asha', 'Ravi', 'Anil', 'Bina', 'Ajay']
    const pages = ['A', 'B', 'R']
    const G = t.grid('book', pages.map(() => [null, null, null]), { label: 'pages of the register', rowLabels: pages, colLabels: ['1st', '2nd', '3rd'] })
    const row = (n: string) => pages.indexOf(n[0])
    for (const n of names.slice(0, 2)) {
      G.clear().set(row(n), 0, n)
      G.role(row(n), 0, 'active')
      t.step('single', `${n} goes on page ${n[0]}. For now a page has room for one name only.`, { name: n })
    }
    G.clear().set(0, 0, 'Anil')
    G.role(0, 0, 'removed')
    t.step('lost', 'Anil also belongs on page A and takes the only place. Asha is gone, although nobody removed her.', { name: 'Anil' })
    G.clear().set(0, 0, 'Asha')
    t.step('list', 'Try again. Asha is back, and from now on a page may hold a list.')
    const used = [1, 0, 1]
    for (const n of names.slice(2)) {
      const r = row(n)
      G.clear().set(r, used[r], n)
      G.role(r, used[r]++, 'active')
      t.step('list', `${n} goes on page ${n[0]}, in place ${used[r]}. Nobody is pushed out.`, { name: n })
    }
    for (let c = 0; c < 2; c++) {
      G.clear().role(0, c, 'compare')
      t.step('read', `Looking for Ajay: open page A and read down. ${names.filter((n) => n[0] === 'A')[c]} is not Ajay.`, { looks: c + 1 })
    }
    G.clear().role(0, 2, 'found')
    t.step('found', 'Found at the third look. Pages B and R were never opened, but a page with many names is slow to read.', { looks: 3 })
  },
)

const cinema = scene(
  'hash-cinema',
  'Seats in a cinema: take the next free one',
  'Each ticket names a seat. If it is taken, the guest moves on. Whoever looks for a guest walks the same way.',
  { active: 'guest sitting down', compare: 'seat checked', found: 'the guest', removed: 'left the hall' },
  `
go to the seat on the ticket
while it is taken: next seat             // @taken
sit down                                 // @sit
to find a guest: walk the same way       // @walk
  the guest is here: stop                // @found
an empty seat ends the search            // @leave,wrong
so mark the seat "left", not empty       // @mark`,
  (t) => {
    const seats = t.array('row', Array.from({ length: 8 }, () => ''), { label: 'row F, seats 0 to 7' })
    const guests: [string, number][] = [['A', 2], ['R', 2], ['M', 3], ['K', 6]]
    for (const [g, s] of guests) {
      let i = s
      while (seats.get(i) !== '') {
        seats.clear().role(i, 'compare')
        t.step('taken', `${g} has a ticket for seat ${s}. Seat ${i} is taken by ${seats.get(i)}, so try seat ${i + 1}.`, { guest: g, seat: i })
        i++
      }
      seats.clear().set(i, g)
      seats.role(i, 'active')
      t.step('sit', i === s ? `${g} sits in seat ${i}, as the ticket says.` : `Seat ${i} is free. ${g} sits there, ${i - s} further than the ticket says.`, { guest: g, seat: i })
    }
    for (const i of [3]) {
      seats.clear().role(i, 'compare')
      t.step('walk', `Where is M? Start at M's ticket, seat 3. That is ${seats.get(i)}. Walk on.`, { seat: i })
    }
    seats.clear().role(4, 'found')
    t.step('found', 'Seat 4 is M. The search used the same walk as the arrival, so it had to pass here.', { seat: 4 })
    seats.set(3, '')
    seats.clear().role(3, 'removed')
    t.step('leave', 'R goes home and seat 3 becomes empty.', { seat: 3 })
    t.step('wrong', 'Now look for M again. Seat 3 is empty, so the search stops: "M never came". That is wrong!', { seat: 3 })
    seats.set(3, 'left')
    t.step('mark', 'So the usher puts a "left" card on the seat. A search walks past the card, and a new guest may sit there.', { seat: 3 })
  },
)

const crowd = scene(
  'hash-crowd',
  'Eight shelves for ever, or shelves that double',
  'The same parcels arrive in two offices. One keeps its 8 shelves. The other doubles them when they are full and moves everything.',
  { active: 'just worked out', removed: 'crowded', done: 'stays small' },
  `
for more and more parcels
  8 shelves: parcels ÷ 8 on each         // @fixed
  doubling: 8, 16, 32, … shelves         // @double
compare the two offices                  // @done`,
  (t) => {
    const ns = [8, 80, 800, 8000]
    const G = t.grid('t', ns.map((n) => [n, null, null, null, null] as (number | null)[]), {
      label: 'parcels on one shelf, on average',
      rowLabels: ns.map((_, i) => `day ${i + 1}`),
      colLabels: ['parcels', 'fixed', 'shelves', 'double', 'moves'],
    })
    ns.forEach((n, r) => {
      G.clear().set(r, 1, n / 8)
      G.role(r, 1, r ? 'removed' : 'active')
      t.step('fixed', `${n} parcels on 8 shelves: ${n / 8} on each. ${r ? 'Knowing the shelf saves less and less.' : 'One look is enough.'}`, { parcels: n })
      let m = 8
      let moved = 0
      while (m < n) {
        moved += m
        m *= 2
      }
      G.clear().set(r, 2, m)
      G.set(r, 3, Math.round((10 * n) / m) / 10)
      G.set(r, 4, moved)
      G.role(r, 3, 'done')
      t.step('double', moved ? `The other office has doubled up to ${m} shelves: never more than 1 on each. All the moving so far: ${moved} parcels, ${(moved / n).toFixed(1)} per parcel.` : 'The other office has 8 shelves too, so today there is no difference.', { parcels: n, shelves: m })
    })
    G.clear()
    for (let r = 0; r < 4; r++) G.role(r, 3, 'done')
    t.step('done', 'With fixed shelves the work grows with the crowd. With doubling it stays the same, and the moving costs less than 2 moves per parcel.')
  },
)

const crawler = scene(
  'hash-crawler',
  'A crawler that does not walk in circles',
  'A search engine follows links from page to page. The pages link back to each other, so it must know where it has been.',
  { active: 'page being read', compare: 'link being followed', done: 'visited' },
  `
start at Home; visited = { Home }        // @start
read a page and look at its links
  link in visited? skip it               // @skip
  otherwise add it and read it later     // @add
no new links: finished                   // @done`,
  (t) => {
    const links: Record<string, string[]> = { Home: ['News', 'Jobs'], News: ['Home', 'Jobs'], Jobs: ['Help'], Help: ['Home'] }
    const G = t.graph(
      'web',
      [{ id: 'Home', x: 15, y: 50 }, { id: 'News', x: 50, y: 12 }, { id: 'Jobs', x: 50, y: 88 }, { id: 'Help', x: 88, y: 50 }],
      Object.entries(links).flatMap(([a, bs]) => bs.map((b) => ({ from: a, to: b }))),
      { directed: true, label: 'pages and their links' },
    )
    const S = t.map('visited', { label: 'visited: page and when' })
    const q = ['Home']
    S.set('Home', 1)
    G.role('Home', 'done')
    t.step('start', 'Begin at Home and write it into the set of visited pages.')
    let skipped = 0
    while (q.length) {
      const p = q.shift()!
      for (const b of links[p]) {
        G.clear()
        for (const e of S.entries) G.role(String(e.k), 'done')
        G.role(p, 'active').edgeRole(p, b, 'compare')
        S.clear()
        if (S.has(b)) {
          skipped++
          S.mark(b, 'compare')
          t.step('skip', `${p} links to ${b}. Is ${b} in the set? Yes, so do not read it again.`, { page: p, link: b })
        } else {
          S.set(b, S.size + 1).mark(b, 'done')
          q.push(b)
          t.step('add', `${p} links to ${b}. Not in the set: add it, and read it later.`, { page: p, link: b })
        }
      }
    }
    G.clear()
    S.clear()
    t.step('done', `Four pages, each read once. Without the set, the ${skipped} skipped links would send the crawler round and round for ever.`)
  },
)

const votes = scene(
  'hash-votes',
  'Counting votes on the blackboard',
  'Eleven paper slips, one tally on the board. One pass over the slips answers every question about them.',
  { active: 'slip being read', compare: 'tally changed', found: 'the winner', done: 'exactly one vote' },
  `
for each slip
  add one to the tally of that name      // @tally
read the board: who has the most?        // @winner
read the board: who has exactly one?     // @single`,
  (t) => {
    const slips = ['Asha', 'Ravi', 'Mina', 'Asha', 'Ravi', 'Asha', 'Kabi', 'Mina', 'Asha', 'Ravi', 'Asha']
    const A = t.array('slips', slips.map((s) => s[0]), { label: 'the slips (first letters)' })
    const B = t.map('board', { label: 'the blackboard' })
    slips.forEach((s, i) => {
      A.clear().role(i, 'active')
      B.clear()
      B.add(s).mark(s, 'compare')
      t.step('tally', B.get(s) === 1 ? `The first slip for ${s}. Write the name, with one mark.` : `Another one for ${s}: now ${B.get(s)}.`, { slip: i + 1 })
    })
    A.clear()
    B.clear()
    const best = [...B.entries].sort((x, y) => (y.v as number) - (x.v as number))[0]
    B.mark(best.k, 'found')
    t.step('winner', `${best.k} wins with ${best.v} votes. The slips were not touched again: four numbers on the board were enough.`)
    B.clear()
    const one = B.entries.filter((e) => e.v === 1)
    for (const e of one) B.mark(e.k, 'done')
    t.step('single', `Exactly one vote: ${one.map((e) => e.k).join(', ')}. A new question, and still no second pass over the slips.`)
  },
)

const refund = scene(
  'hash-refund',
  'Which payment belongs to this refund?',
  'An accountant reads the bank entries once. A payment and its refund add up to 0, so each entry knows exactly what its partner looks like.',
  { active: 'entry being read', compare: 'the partner', found: 'a pair that cancels' },
  `
for each entry x
  partner ← 0 − x                        // @need
  partner on the list of open entries?
    yes: the two cancel                  // @match
    no: put x on the list                // @open
what is left is not settled              // @done`,
  (t) => {
    const xs = [500, -120, 80, 300, -500, 120, -80]
    const A = t.array('bank', xs, { label: 'bank entries in ₹' })
    const O = t.map('open', { label: 'open entries: amount and row' })
    xs.forEach((x, i) => {
      A.clear().role(i, 'active')
      O.clear()
      if (O.has(-x)) {
        O.mark(-x, 'compare')
        const j = O.get(-x) as number
        t.step('need', `Row ${i}: ${neg(x)}. Its partner must be ${neg(-x)}. It is on the list, from row ${j}.`, { x, partner: -x })
        A.clear().role(i, 'found').role(j, 'found')
        O.delete(-x)
        t.step('match', `${neg(-x)} and ${neg(x)} cancel. Cross them off. No other row was looked at.`, { x, partner: -x })
      } else {
        O.set(x, i).mark(x, 'compare')
        t.step('open', `Row ${i}: ${neg(x)}. Its partner would be ${neg(-x)}, and that is not on the list. Note ${neg(x)} and read on.`, { x, partner: -x })
      }
    })
    A.clear()
    O.clear()
    t.step('done', `One pass over ${xs.length} rows. ${O.entries.map((e) => e.k).join(', ')} is still open: nobody has paid it back.`)
  },
)

const cities = scene(
  'hash-cities',
  'Eight forms, but how many cities?',
  'People write the same city in many ways. Give each spelling one label, and equal labels meet in one box.',
  { active: 'form being read', compare: 'its box' },
  `
for each form
  label ← small letters, no spaces       // @label
  drop the form into the box "label"     // @drop
each box is one city                     // @done`,
  (t) => {
    const raw = ['Pune', 'DELHI', 'pune ', 'Goa', 'delhi', 'PUNE', ' goa', 'Delhi']
    const G = t.grid('forms', raw.map((r) => [`"${r}"`, '']), { label: 'what people wrote', colLabels: ['written', 'label'], rowLabels: raw.map((_, i) => String(i + 1)) })
    const B = t.map('boxes', { label: 'box: forms inside' })
    raw.forEach((r, i) => {
      const k = r.trim().toLowerCase()
      G.clear().set(i, 1, k)
      G.role(i, 1, 'active')
      B.clear()
      const had = B.get(k)
      B.set(k, had ? `${had}, ${i + 1}` : String(i + 1)).mark(k, 'compare')
      t.step('drop', `Form ${i + 1} says "${r}". Its label is ${k}. ${had ? 'That box exists, so the form joins it.' : 'A new label, so a new box.'}`, { form: i + 1, label: k })
    })
    G.clear()
    B.clear()
    t.step('done', `${raw.length} forms, ${B.size} cities. No form was compared with another form. The label did all the work.`)
  },
)

const badDay = scene(
  'hash-bad-day',
  'The day every parcel ends in 0',
  'The same office and the same rule on two different days, and then a rule that nobody outside knows.',
  { active: 'shelf that gets the parcel', removed: 'the overloaded shelf', done: 'spread out' },
  `
normal day: shelf ← last digit           // @normal
a company sends numbers ending in 0      // @bad
  all of them go to shelf 0              // @heap
use another digit, kept secret           // @secret`,
  (t) => {
    const normal = [4127, 9853, 7720, 3364, 6675, 2248, 5519, 8091]
    const bad = [1010, 1020, 1030, 1040, 1050, 1060, 1070, 1080]
    const S = t.array('shelves', Array(10).fill(0), { label: 'parcels on shelf 0 to 9' })
    const worst = () => Math.max(...(S.values() as number[]))
    const put = (step: string, xs: number[], f: (x: number) => number, say: (x: number, s: number) => string) =>
      xs.forEach((x) => {
        const s = f(x)
        S.set(s, (S.get(s) as number) + 1)
        S.clear().role(s, 'active')
        t.step(step, say(x, s), { parcel: x, longest: worst() })
      })
    put('normal', normal, (x) => x % 10, (x, s) => `A normal day. Parcel ${x} goes to shelf ${s}. The fullest shelf holds ${worst()}.`)
    for (let i = 0; i < 10; i++) S.set(i, 0)
    S.clear()
    t.step('bad', 'The next day a company sends 8 parcels: 1010, 1020, 1030 and so on. Every number ends in 0.', { longest: 0 })
    put('heap', bad, (x) => x % 10, (x, s) => `${x} goes to shelf ${s}, which now holds ${worst()}. Nine shelves stand empty.`)
    S.clear().role(0, 'removed')
    t.step('heap', 'To find one parcel, up to 8 must be checked. The rule is correct and the clerk is careful, but the keys are bad.', { longest: 8 })
    for (let i = 0; i < 10; i++) S.set(i, 0)
    for (const x of bad) S.set(Math.floor(x / 10) % 10, 1)
    S.clear()
    for (let i = 1; i <= 8; i++) S.role(i, 'done')
    t.step('secret', 'Now the clerk uses the digit before the last one, and tells nobody. The same 8 parcels spread over 8 shelves.', { longest: 1 })
  },
)

export const stories: Algorithm[] = [servers, register, cinema, crowd, crawler, votes, refund, cities, badDay]
