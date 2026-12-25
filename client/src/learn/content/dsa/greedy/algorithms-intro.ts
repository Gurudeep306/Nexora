import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Greedy: everyday pictures that come before an algorithm. Their "code" is a
 * plain-words procedure on purpose: the learner has not met the algorithm yet.
 */

/* ───────────── Fixed-length codes against short codes for common letters ───────────── */

const LETTERS = [
  { ch: 'A', times: 45, code: '0' },
  { ch: 'B', times: 13, code: '101' },
  { ch: 'C', times: 12, code: '100' },
  { ch: 'D', times: 16, code: '111' },
  { ch: 'E', times: 9, code: '1101' },
  { ch: 'F', times: 5, code: '1100' },
]

export const grBitBill: Algorithm = {
  id: 'gr-bit-bill',
  title: 'What each letter costs',
  blurb: 'The same file, paid for with equal codes and with codes of different lengths.',
  story: true,
  legend: { active: 'letter being paid for', done: 'paid' },
  inputs: [],
  code: {
    pseudo: `
for each letter
  equal bill ← equal bill + times × 3             // @pay
  mixed bill ← mixed bill + times × its own code length   // @pay
compare the two bills                            // @start,done`,
  },
  run: () =>
    trace((t) => {
      const g = t.grid(
        'bill',
        LETTERS.map((l) => [l.times, 3, '', l.code, '']),
        { label: 'bits used by each letter', rowLabels: LETTERS.map((l) => l.ch), colLabels: ['times', 'equal', 'bits', 'code', 'bits'] },
      )
      let equal = 0
      let mixed = 0
      t.step('start', 'Left: every letter costs 3 bits. Right: common letters get short codes, rare ones get long codes.', { equal, mixed })
      LETTERS.forEach((l, i) => {
        const a = l.times * 3
        const b = l.times * l.code.length
        equal += a
        mixed += b
        g.clear()
        for (let j = 0; j < i; j++) for (const c of [2, 4]) g.role(j, c, 'done')
        g.set(i, 2, a)
        g.set(i, 4, b)
        g.role(i, 4, 'active')
        const how = b < a ? `saves ${a - b}` : b > a ? `costs ${b - a} more` : 'costs the same'
        t.step('pay', `${l.ch} appears ${l.times} times: ${l.times} × 3 = ${a} bits, or ${l.times} × ${l.code.length} = ${b} with its own code. It ${how}.`, { equal, mixed })
      })
      g.clear()
      t.step('done', `The bill falls from ${equal} bits to ${mixed}. The rare letters lost a little; the common letter A won a lot.`, { equal, mixed })
    }),
}

/* ───────────── A near-sighted driver ───────────── */

export const grNearRoad: Algorithm = {
  id: 'gr-near-road',
  title: 'The near-sighted driver',
  blurb: 'Always taking the shortest next road, against looking at the whole trip.',
  story: true,
  legend: { active: 'where we are', done: 'road taken', dim: 'the road we refused' },
  inputs: [],
  code: {
    pseudo: `
stand at Home                                // @start
until we reach the Office
  look only at the roads leaving this place  // @look
  take the shortest one                      // @take
add up the whole trip                        // @total
now try the road we refused                  // @other`,
  },
  run: () =>
    trace((t) => {
      const G = t.graph(
        'map',
        [
          { id: 'Home', x: 8, y: 50 },
          { id: 'Market', x: 50, y: 12 },
          { id: 'Bridge', x: 50, y: 88 },
          { id: 'Office', x: 92, y: 50 },
        ],
        [
          { from: 'Home', to: 'Market', w: 2 },
          { from: 'Home', to: 'Bridge', w: 4 },
          { from: 'Market', to: 'Office', w: 12 },
          { from: 'Bridge', to: 'Office', w: 3 },
        ],
        { label: 'roads, in km', directed: true },
      )
      G.role('Home', 'active')
      t.step('start', 'We drive from Home to the Office, and we can only see the roads right in front of us.', { km: 0 })
      G.edgeRole('Home', 'Market', 'compare').edgeRole('Home', 'Bridge', 'compare')
      t.step('look', 'From Home: 2 km to the Market, or 4 km to the Bridge.', { km: 0 })
      G.clear().edgeRole('Home', 'Market', 'done').edgeRole('Home', 'Bridge', 'dim').role('Home', 'done').role('Market', 'active')
      t.step('take', '2 is less than 4, so we go to the Market. It looks like a good choice.', { km: 2 })
      G.edgeRole('Market', 'Office', 'compare')
      t.step('look', 'From the Market there is only one road, and it is 12 km long. We could not see it from Home.', { km: 2 })
      G.edgeRole('Market', 'Office', 'done').role('Market', 'done').role('Office', 'active')
      t.step('total', 'We arrive after 2 + 12 = 14 km.', { km: 14 })
      G.clear().edgeRole('Home', 'Market', 'dim').edgeRole('Market', 'Office', 'dim').edgeRole('Home', 'Bridge', 'done').edgeRole('Bridge', 'Office', 'done').role('Office', 'active')
      t.step('other', 'The road we refused gives 4 + 3 = 7 km, half as long. The first step looked worse, but the whole trip is better.', { km: 7 })
    }),
}

/* ───────────── Every way to pay an amount ───────────── */

export const grPayPlans: Algorithm = {
  id: 'gr-pay-plans',
  title: 'Every way to pay the same bill',
  blurb: 'Write down every pile of ₹50, ₹20 and ₹10 notes that adds up to the bill, then find the shortest pile.',
  story: true,
  legend: { active: 'notes in this pile', window: 'the fewest notes' },
  inputs: [{ name: 'bill', label: 'Bill (₹20 to ₹90, in tens)', type: 'number', default: '70', min: 20, max: 90 }],
  random: () => ({ bill: String(rint(4, 9) * 10) }),
  code: {
    pseudo: `
for each number of 50s that fits            // @start
  for each number of 20s that still fits
    pay the rest with 10s                   // @plan
    count the notes in this pile            // @plan
the pile with the fewest notes wins         // @best`,
  },
  run: ({ bill }) =>
    trace((t) => {
      const B = Math.trunc(Number(bill))
      if (B % 10 || B < 20 || B > 90) throw new Error('Use a bill from 20 to 90 that ends in 0.')
      const piles: number[][] = []
      for (let a = Math.floor(B / 50); a >= 0; a--) for (let b = Math.floor((B - 50 * a) / 20); b >= 0; b--) piles.push([a, b, (B - 50 * a - 20 * b) / 10])
      const g = t.grid('piles', piles.map(() => ['', '', '', '']), { label: `ways to pay ₹${B}`, rowLabels: piles.map((_, i) => String(i + 1)), colLabels: ['₹50', '₹20', '₹10', 'notes'] })
      t.step('start', `Which piles of notes add up to ₹${B}? We write every one of them down.`, { piles: 0 })
      const size = piles.map((p) => p[0] + p[1] + p[2])
      piles.forEach((p, i) => {
        g.clear()
        p.forEach((x, c) => g.set(i, c, x))
        g.set(i, 3, size[i])
        g.role(i, 3, 'active')
        t.step('plan', `Pile ${i + 1}: ${p.map((x, c) => (x ? `${x} × ₹${[50, 20, 10][c]}` : '')).filter(Boolean).join(' + ')}. That is ${size[i]} note${size[i] > 1 ? 's' : ''}.`, { piles: i + 1 })
      })
      const w = size.indexOf(Math.min(...size))
      g.clear()
      for (let c = 0; c < 4; c++) g.role(w, c, 'window')
      t.step('best', `${piles.length} piles for one small bill, and the best has ${size[w]} notes. It is pile ${w + 1}, the one that used the big notes first. Could we have gone straight to it?`, { piles: piles.length, fewest: size[w] })
    }),
}

/* ───────────── Three people, six queues ───────────── */

export const grQueueOrders: Algorithm = {
  id: 'gr-queue-orders',
  title: 'Three people, six possible queues',
  blurb: 'Every order of the same three jobs, with the waiting added up for each.',
  story: true,
  legend: { active: 'total waiting of this queue', window: 'least waiting' },
  inputs: [{ name: 'jobs', label: 'Minutes each person needs', type: 'array', default: '6 2 4', maxLen: 3 }],
  random: () => ({ jobs: list(rarr(3, 1, 9)) }),
  code: {
    pseudo: `
for every order of the people         // @start
  the first person waits 0
  the second waits for the first
  the third waits for both            // @order
  add up the waiting                  // @order
keep the order with the least waiting // @best`,
  },
  run: ({ jobs }) =>
    trace((t) => {
      const a = (jobs as number[]).map(Number)
      if (a.length !== 3 || a.some((x) => !(x > 0 && x < 100))) throw new Error('Give three job lengths from 1 to 99.')
      const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((o) => o.map((i) => a[i]))
      const g = t.grid('queues', orders.map((o) => [...o, '']), { label: 'who goes 1st, 2nd and 3rd (minutes)', rowLabels: orders.map((_, i) => String(i + 1)), colLabels: ['1st', '2nd', '3rd', 'wait'] })
      t.step('start', 'The same three jobs can stand in 6 orders. The machine works equally long in all of them. Only the waiting changes.')
      const waits = orders.map(([x, y]) => x + (x + y))
      orders.forEach(([x, y], i) => {
        g.clear()
        g.set(i, 3, waits[i])
        g.role(i, 3, 'active')
        t.step('order', `Queue ${i + 1}: the 2nd person waits ${x}, the 3rd waits ${x} + ${y} = ${x + y}. Together ${waits[i]}.`, { wait: waits[i] })
      })
      const w = waits.indexOf(Math.min(...waits))
      g.clear()
      for (let c = 0; c < 4; c++) g.role(w, c, 'window')
      t.step('best', `The least waiting is ${waits[w]}, for the order ${orders[w].join(', ')}: shortest first. The first job is waited for by everyone behind it, so it should be small.`, { wait: waits[w] })
    }),
}

/* ───────────── One hall, four talks ───────────── */

const TALKS = [
  { name: 'P', from: 9, to: 12 },
  { name: 'Q', from: 10, to: 11 },
  { name: 'R', from: 11, to: 13 },
  { name: 'S', from: 13, to: 14 },
]

export const grHallDay: Algorithm = {
  id: 'gr-hall-day',
  title: 'One hall, two ways to choose the talks',
  blurb: 'The same four talks, chosen by earliest start and then by earliest end.',
  story: true,
  legend: { active: 'hall taken by this talk', window: 'accepted', dim: 'refused: the hall is busy' },
  inputs: [],
  code: {
    pseudo: `
rule 1: whoever starts first             // @start,rule
rule 2: whoever ends first               // @rule
  take the next talk if the hall is free // @take
  refuse it if the hall is busy          // @clash
count the talks                          // @count`,
  },
  run: () =>
    trace((t) => {
      const H = [9, 10, 11, 12, 13]
      const g = t.grid('day', TALKS.map((k) => H.map((h) => (h >= k.from && h < k.to ? k.name : ''))), { label: 'the hall, hour by hour', rowLabels: TALKS.map((k) => k.name), colLabels: H.map(String) })
      t.step('start', 'Four talks want the same hall. A letter marks each hour that a talk needs.', { talks: 0 })
      const play = (order: number[], what: string) => {
        g.clear()
        t.step('rule', what, { talks: 0 })
        const taken: number[] = []
        const refused: number[] = []
        let free = 0
        for (const i of order) {
          const k = TALKS[i]
          const ok = k.from >= free
          g.clear()
          const paint = (r: number, role: 'window' | 'dim') => H.forEach((h, c) => h >= TALKS[r].from && h < TALKS[r].to && g.role(r, c, role))
          taken.forEach((r) => paint(r, 'window'))
          refused.forEach((r) => paint(r, 'dim'))
          if (ok) {
            taken.push(i)
            free = k.to
            paint(i, 'window')
            g.role(i, H.indexOf(k.from), 'active')
            t.step('take', `${k.name} runs from ${k.from} to ${k.to} and the hall is free. Take it. The hall is free again at ${k.to}.`, { talks: taken.length, 'free at': free })
          } else {
            refused.push(i)
            paint(i, 'dim')
            t.step('clash', `${k.name} wants to start at ${k.from}, but the hall is busy until ${free}. Refuse it.`, { talks: taken.length, 'free at': free })
          }
        }
        return taken.length
      }
      const one = play([0, 1, 2, 3], 'First rule: take whoever starts first.')
      const two = play([1, 0, 2, 3], 'Second rule: take whoever ends first.')
      t.step('count', `Starting first gave ${one} talks. Ending first gave ${two}. What matters is not when a talk begins, but how soon it gives the hall back.`, { talks: two })
    }),
}

/* ───────────── Every path across the river ───────────── */

export const grRiverPaths: Algorithm = {
  id: 'gr-river-paths',
  title: 'Every path across the river',
  blurb: 'Each stone says how far you may jump. Walk every possible path, and count how often each stone is used.',
  story: true,
  legend: { window: 'stones on this path', active: 'where the path ends' },
  inputs: [{ name: 'a', label: 'Longest jump from each stone', type: 'array', default: '2 2 1 1 0', maxLen: 6 }],
  code: {
    pseudo: `
stand on the first stone           // @start
try every jump, and from there every jump again
  each full path is one try        // @path
count how often we stood on each stone   // @count`,
  },
  run: ({ a: input }) =>
    trace((t) => {
      const a = (input as number[]).map((x) => Math.trunc(Number(x)))
      const n = a.length
      if (n < 3 || a.some((x) => x < 0 || x > 5)) throw new Error('Give 3 to 6 stones with jumps from 0 to 5.')
      const S = t.array('stones', a, { label: 'longest jump from each stone' })
      const U = t.array('used', a.map(() => 0), { label: 'times we stood here' })
      const paths: number[][] = []
      const go = (p: number[]) => {
        const i = p[p.length - 1]
        if (i === n - 1 || a[i] === 0) return void paths.push(p)
        for (let j = i + 1; j <= Math.min(n - 1, i + a[i]); j++) go([...p, j])
      }
      go([0])
      if (paths.length > 14) throw new Error('That river has too many paths to show. Use smaller jumps.')
      t.step('start', 'We start on stone 0 and want the last stone. Let us walk every path there is.', { paths: 0 })
      const used = a.map(() => 0)
      paths.forEach((p, k) => {
        S.clear()
        p.forEach((i) => {
          used[i]++
          U.set(i, used[i])
          S.role(i, 'window')
        })
        const end = p[p.length - 1]
        S.role(end, 'active')
        t.step('path', `Path ${k + 1}: ${p.join(' → ')}. ${end === n - 1 ? 'We are across.' : 'Stuck: this stone allows no jump.'}`, { paths: k + 1 })
      })
      S.clear()
      const total = used.reduce((x, y) => x + y, 0)
      t.step('count', `${paths.length} paths, and we stood on ${n} stones ${total} times. The same stones are visited again and again. Does it matter how we got to a stone?`, { paths: paths.length, visits: total })
    }),
}

/* ───────────── Fix the sweets until nobody complains ───────────── */

export const grCandyFix: Algorithm = {
  id: 'gr-candy-fix',
  title: 'Fix one complaint at a time',
  blurb: 'Give everyone one sweet, then walk along the line again and again, fixing every broken rule.',
  story: true,
  legend: { active: 'gets one more', compare: 'the neighbour with a lower rating' },
  inputs: [{ name: 'r', label: 'Ratings', type: 'array', default: '4 3 2 1', maxLen: 5 }],
  code: {
    pseudo: `
give everyone one sweet                  // @start
walk along the line from the left        // @walk
  a child with too few complains
    give just enough to beat that neighbour // @fix
walk again until nobody complains        // @quiet`,
  },
  run: ({ r }) =>
    trace((t) => {
      const a = (r as number[]).map(Number)
      const n = a.length
      if (n < 2) throw new Error('Give at least two ratings.')
      t.array('ratings', a, { label: 'ratings' })
      const C = t.array('sweets', a.map(() => 1), { label: 'sweets' })
      const c = a.map(() => 1)
      let walks = 0
      let fixes = 0
      t.step('start', 'Everyone gets one sweet. A child with a higher rating than a neighbour must have more than that neighbour.', { walks, fixes })
      for (let more = true; more; ) {
        more = false
        walks++
        C.clear()
        t.step('walk', `Walk ${walks}: start again from the left.`, { walks, fixes })
        for (let i = 0; i < n; i++)
          for (const j of [i - 1, i + 1]) {
            if (j < 0 || j >= n || a[i] <= a[j] || c[i] > c[j]) continue
            c[i] = c[j] + 1
            fixes++
            more = true
            C.clear().set(i, c[i])
            C.role(i, 'active').role(j, 'compare')
            t.step('fix', `Rating ${a[i]} beats ${a[j]}, but had no more sweets. Give ${c[i]}.`, { walks, fixes })
          }
      }
      C.clear()
      t.step('quiet', `Nobody complains now. It took ${walks} walks and ${fixes} fixes for ${n} children, because one fix can break the rule for the child before. Can we fix things in an order that never breaks them again?`, { walks, fixes, total: c.reduce((x, y) => x + y, 0) })
    }),
}

export const algorithmsIntro = [grPayPlans, grQueueOrders, grHallDay, grRiverPaths, grCandyFix, grBitBill, grNearRoad]
