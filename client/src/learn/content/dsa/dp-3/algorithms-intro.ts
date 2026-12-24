import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../story'

/*
 * DP III: everyday pictures that come before an algorithm. Their "code" is a
 * plain-words procedure on purpose: the learner has not met the DP yet.
 */

/* ───────────── A set as a row of switches ───────────── */

export const dp3Switches: Algorithm = {
  id: 'dp3-switches',
  title: 'A set of shops as one number',
  blurb: 'One switch per shop: 1 for visited, 0 for not yet.',
  story: true,
  legend: { active: 'switched on now', done: 'visited' },
  inputs: [{ name: 'order', label: 'Visit shops in this order (0 to 4)', type: 'array', default: '0 3 1', maxLen: 5 }],
  code: {
    pseudo: `
every switch is off: no shop visited      // @start
when a shop is visited
  turn its switch on                      // @visit
read the switches as one binary number    // @read
the same shops in another order           // @again,same`,
  },
  run: ({ order }) =>
    trace((t) => {
      const a = (order as number[]).map(Number)
      if (!a.length || a.some((x) => !Number.isInteger(x) || x < 0 || x > 4) || new Set(a).size !== a.length) throw new Error('Give different shop numbers from 0 to 4.')
      const N = 5
      const g = t.grid('switches', [Array(N).fill(0), Array.from({ length: N }, (_, i) => 2 ** (N - 1 - i))], {
        label: 'one switch per shop',
        rowLabels: ['visited?', 'worth'],
        colLabels: Array.from({ length: N }, (_, i) => `shop ${N - 1 - i}`),
      })
      let S = 0
      const visit = (x: number) => {
        S += 2 ** x
        g.clear()
        for (let i = 0; i < N; i++) if (S & (1 << i)) g.role(0, N - 1 - i, 'done')
        g.set(0, N - 1 - x, 1)
        g.role(0, N - 1 - x, 'active')
      }
      const bits = () => S.toString(2).padStart(N, '0')
      t.step('start', 'Five switches, all off. Shop 0 is on the right, as the ones digit is in a number.', { number: S })
      for (const x of a) {
        visit(x)
        t.step('visit', `Visit shop ${x}: its switch goes on and adds ${2 ** x}.`, { number: S })
      }
      const first = S
      t.step('read', `The switches read ${bits()}, which is the number ${S}. One number now stands for the whole set.`, { number: S })
      if (a.length > 1) {
        S = 0
        g.clear()
        for (let i = 0; i < N; i++) g.set(0, i, 0)
        t.step('again', 'Now visit the same shops in the opposite order.', { number: S })
        for (const x of [...a].reverse()) {
          visit(x)
          t.step('visit', `Visit shop ${x}: add ${2 ** x}.`, { number: S })
        }
        g.clear()
        t.step('same', `${first} again. The number remembers which shops, and forgets the order. That is exactly what we want.`, { number: S })
      }
    }),
}

/* ───────────── Counting up to a limit, box by box ───────────── */

export const dp3DigitBoxes: Algorithm = {
  id: 'dp3-digit-boxes',
  title: 'Counting up to a limit without listing',
  blurb: 'Every number from 0 to the limit, counted in blocks.',
  story: true,
  legend: { active: 'box being decided', done: 'copied from the limit', window: 'free: any digit' },
  inputs: [{ name: 'n', label: 'Limit', type: 'number', default: '352', min: 10, max: 99999 }],
  random: () => ({ n: String(rint(100, 9999)) }),
  code: {
    pseudo: `
write the limit in boxes                       // @start
for each box, from the left
  a smaller digit here leaves the rest free    // @block
  then copy the limit's own digit and go on    // @copy
the limit itself is one more number            // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      const d = String(N).split('').map(Number)
      const L = d.length
      t.array('limit', d, { label: 'the limit' })
      const B = t.array('boxes', d.map(() => ''), { label: 'the numbers we are counting' })
      let count = 0
      t.step('start', `How many numbers go from 0 to ${N}? Fill the boxes from the left.`, { count })
      for (let i = 0; i < L; i++) {
        const free = L - 1 - i
        const paint = () => {
          B.clear()
          for (let j = 0; j < i; j++) B.role(j, 'done')
          B.range(free > 0 ? [{ from: i + 1, to: L - 1, role: 'window' }] : [])
        }
        const add = d[i] * 10 ** free
        count += add
        for (let j = i + 1; j < L; j++) B.set(j, 'any')
        B.set(i, d[i] > 1 ? `0–${d[i] - 1}` : d[i] === 1 ? 0 : 'none')
        paint()
        B.role(i, 'active')
        t.step(
          'block',
          d[i] === 0
            ? 'The limit has a 0 here, so no smaller digit exists. Nothing to add.'
            : free
              ? `A digit below ${d[i]} here: ${d[i]} choice${d[i] > 1 ? 's' : ''}, and the ${free} box${free > 1 ? 'es' : ''} after it can hold anything. That is ${d[i]} × ${10 ** free} = ${add} numbers.`
              : `Last box: ${d[i]} smaller digit${d[i] > 1 ? 's' : ''}, so ${add} more.`,
          { count },
        )
        for (let j = i + 1; j < L; j++) B.set(j, '')
        B.set(i, d[i])
        B.clear().range([])
        for (let j = 0; j <= i; j++) B.role(j, 'done')
        if (free) t.step('copy', `Now put the limit's own ${d[i]} in this box. We are still level with the limit, so the next box is limited too.`, { count })
      }
      count++
      t.step('done', `Add the limit itself: ${count} numbers, counted in ${L} blocks and never listed.`, { count })
    }),
}

/* ───────────── Three taxi plans ───────────── */

const PLANS = [
  { name: 'A', base: 10, rate: 9 },
  { name: 'B', base: 30, rate: 5 },
  { name: 'C', base: 60, rate: 2 },
]

export const dp3Taxi: Algorithm = {
  id: 'dp3-taxi',
  title: 'Which taxi plan is cheapest?',
  blurb: 'Three plans, each a fixed charge plus a rate per km, compared as the trip gets longer.',
  story: true,
  legend: { done: 'cheapest plan', active: 'cheapest now' },
  inputs: [],
  code: {
    pseudo: `
for each distance, short to long           // @start
  fare of a plan ← fixed charge + rate × km
  mark the cheapest plan                   // @km
the winner only moves to smaller rates     // @done`,
  },
  run: () =>
    trace((t) => {
      const kms = [2, 4, 7, 9, 12, 15]
      const g = t.grid('fares', PLANS.map(() => kms.map(() => '')), {
        label: 'fare in ₹ for each distance',
        rowLabels: PLANS.map((p) => `${p.name}: ${p.base} + ${p.rate}/km`),
        colLabels: kms.map((k) => `${k} km`),
      })
      t.step('start', 'Plan A starts cheap but charges most per km. Plan C starts dear but charges least per km.')
      const won: number[] = []
      kms.forEach((k, c) => {
        const fares = PLANS.map((p) => p.base + p.rate * k)
        const w = fares.indexOf(Math.min(...fares))
        g.clear()
        won.forEach((r, j) => g.role(r, j, 'done'))
        fares.forEach((f, r) => g.set(r, c, f))
        g.role(w, c, 'active')
        const moved = c > 0 && won[c - 1] !== w
        won.push(w)
        t.step('km', `${k} km: ${PLANS.map((p, r) => `${p.name} costs ${fares[r]}`).join(', ')}. ${moved ? `The winner moves to ${PLANS[w].name}` : `${PLANS[w].name} is cheapest`}.`, { km: k, cheapest: PLANS[w].name })
      })
      g.clear()
      won.forEach((r, j) => g.role(r, j, 'done'))
      t.step('done', 'The winner went A, B, C and never came back. For a longer trip we never need to look at an earlier plan again.')
    }),
}

/* ───────────── Testing every group ───────────── */

export const dp3TwoCars = story({
  id: 'dp3-two-cars',
  title: 'Which groups can sit in the first car?',
  blurb: 'Friends 0, 1 and 3 share two cars. Go through all 16 groups of four friends and keep those without friend 2.',
  legend: { window: 'fits: friend 2 is not in it', dim: 'does not fit' },
  inputs: [],
  plain: [
    ['start', 'write all 16 groups of friends 3, 2, 1, 0'],
    ['test', 'test one row of groups: is friend 2 in it?'],
    ['done', 'count the tests and the groups that fit'],
  ],
  play: (t) => {
    const bits = (m: number) => m.toString(2).padStart(4, '0')
    const g = t.grid('groups', [0, 4, 8, 12].map((r) => [0, 1, 2, 3].map((c) => bits(r + c))), { label: 'one digit per friend: 3, 2, 1, 0' })
    let fit = 0
    t.step('start', 'A 1 means the friend is in the first car. Friend 2 stays at home, so the second digit must be 0.', { tests: 0, fit })
    ;[0, 4, 8, 12].forEach((r, i) => {
      const ok = (r & 4) === 0
      for (let c = 0; c < 4; c++) g.role(i, c, ok ? 'window' : 'dim')
      if (ok) fit += 4
      t.step('test', ok ? `${bits(r)} to ${bits(r + 3)}: friend 2 is not there. All four fit.` : `${bits(r)} to ${bits(r + 3)}: friend 2 is in all of them. Four tests for nothing.`, { tests: r + 4, fit })
    })
    t.step('done', '16 tests for 8 groups. With 3 of 20 friends it would be over 10 lakh tests, and still only 8 groups. We want to step from one good group straight to the next.', { tests: 16, fit })
  },
})

/* ───────────── Whom to invite ───────────── */

export const dp3Party = story({
  id: 'dp3-party',
  title: 'Invite every second level?',
  blurb: 'Nobody comes together with their direct boss. Try the even levels, then the odd ones, then the best guest list.',
  legend: { window: 'invited' },
  inputs: [],
  plain: [
    ['start', 'the number is how much fun a person brings'],
    ['even', 'invite levels 1, 3 and so on'],
    ['odd', 'invite levels 2, 4 and so on'],
    ['best', 'the best list follows no simple pattern'],
  ],
  play: (t) => {
    const T = t.tree('org', { label: 'the company: a line leads from a boss to a report' })
    const fun = [9, 1, 2, 1, 9]
    const level = [1, 2, 2, 3, 4]
    const id = fun.map((x) => T.node(x))
    T.setRoot(id[0])
    T.addChild(id[0], id[1])
    T.addChild(id[0], id[2])
    T.addChild(id[1], id[3])
    T.addChild(id[3], id[4])
    const show = (ok: (i: number) => boolean) => {
      T.clear()
      return fun.reduce((s, x, i) => {
        if (!ok(i)) return s
        T.role(id[i], 'window')
        return s + x
      }, 0)
    }
    t.step('start', 'Five people. If someone comes, their direct boss and direct reports stay away.', { fun: 0 })
    const a = show((i) => level[i] % 2 === 1)
    t.step('even', `Levels 1 and 3: nobody meets their boss. Fun: 9 + 1 = ${a}.`, { fun: a })
    const b = show((i) => level[i] % 2 === 0)
    t.step('odd', `Levels 2 and 4: 1 + 2 + 9 = ${b}. A little better.`, { fun: b })
    const c = show((i) => i === 0 || i === 4)
    t.step('best', `The best list takes the top and the bottom and skips two levels between: 9 + 9 = ${c}. So each person has to be decided with their own team in mind.`, { fun: c })
  },
})

/* ───────────── Where to build the hospital ───────────── */

export const dp3Hospital = story({
  id: 'dp3-hospital',
  title: 'Measure from every house',
  blurb: 'Houses along one road. For every house, add up the distances to all the others.',
  legend: { active: 'total for this house', window: 'smallest total' },
  inputs: [num('n', 'Houses', 4, 3, 6)],
  random: () => ({ n: String(rint(3, 6)) }),
  plain: [
    ['start', 'the houses stand 1 km apart'],
    ['from', 'stand at a house and measure to every other'],
    ['best', 'choose the smallest total'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 3, 6, 'a number of houses')
    const names = [...'ABCDEF'].slice(0, N)
    const g = t.grid('km', names.map(() => Array(N + 1).fill('')), { label: 'km from the row to the column', rowLabels: names, colLabels: [...names, 'sum'] })
    const sum = names.map((_, r) => names.reduce((s, _x, c) => s + Math.abs(r - c), 0))
    t.step('start', `${N} houses stand along a road, 1 km apart. The hospital should be close to all of them together.`, { measured: 0 })
    names.forEach((h, r) => {
      g.clear()
      for (let c = 0; c < N; c++) g.set(r, c, Math.abs(r - c))
      g.set(r, N, sum[r])
      g.role(r, N, 'active')
      const d = r ? sum[r] - sum[r - 1] : 0
      t.step('from', `From ${h}: ${sum[r]} km in all.${r ? ` Compared with ${names[r - 1]}, ${N - r} house${N - r > 1 ? 's' : ''} came 1 km closer and ${r} went 1 km farther: ${d > 0 ? '+' : d < 0 ? '−' : '±'}${Math.abs(d)}.` : ''}`, { measured: (r + 1) * N })
    })
    const m = Math.min(...sum)
    g.clear()
    sum.forEach((x, r) => x === m && g.role(r, N, 'window'))
    t.step('best', `The smallest total is ${m}. We measured ${N} × ${N} = ${N * N} distances, although each house differs from the one before only by who came closer.`, { measured: N * N, best: m })
  },
})

/* ───────────── Every chain of subjects ───────────── */

export const dp3Chains = story({
  id: 'dp3-chains',
  title: 'Follow every chain of subjects',
  blurb: 'An arrow means “needed before”. Follow each chain from a start to an end and add up the weeks.',
  legend: { window: 'subjects of this chain' },
  inputs: [],
  plain: [
    ['start', 'the number under a subject is its length in weeks'],
    ['chain', 'follow one chain and add up its weeks'],
    ['done', 'the longest chain decides when you finish'],
  ],
  play: (t) => {
    const weeks: Record<string, number> = { Math: 2, Code: 3, DSA: 4, ML: 3, Web: 2 }
    const edges: [string, string][] = [['Math', 'DSA'], ['Code', 'DSA'], ['DSA', 'ML'], ['DSA', 'Web']]
    const G = t.graph(
      'plan',
      [
        { id: 'Math', x: 10, y: 15 },
        { id: 'Code', x: 10, y: 85 },
        { id: 'DSA', x: 50, y: 50 },
        { id: 'ML', x: 90, y: 15 },
        { id: 'Web', x: 90, y: 85 },
      ],
      edges.map(([from, to]) => ({ from, to })),
      { label: 'weeks per subject', directed: true },
    )
    for (const [k, w] of Object.entries(weeks)) G.note(k, String(w))
    let added = 0
    let best = 0
    t.step('start', 'DSA needs Math and Code. ML and Web need DSA. How many weeks until everything is done, if you may study side by side?', { added })
    for (const a of ['Math', 'Code'])
      for (const b of ['ML', 'Web']) {
        const chain = [a, 'DSA', b]
        const sum = chain.reduce((s, k) => s + weeks[k], 0)
        added += 3
        best = Math.max(best, sum)
        G.clear()
        chain.forEach((k) => G.role(k, 'window'))
        t.step('chain', `${chain.join(' → ')}: ${chain.map((k) => weeks[k]).join(' + ')} = ${sum} weeks.`, { added, longest: best })
      }
    G.clear()
    t.step('done', `The longest chain takes ${best} weeks. We added ${added} numbers for 5 subjects, and DSA was added in all 4 chains. What if DSA simply remembered its own longest way in?`, { added, longest: best })
  },
})

/* ───────────── Looking back again and again ───────────── */

export const dp3LookBack = story({
  id: 'dp3-look-back',
  title: 'Look back over the last few, every time',
  blurb: 'For every day, find the highest of the last k temperatures by reading all of them again.',
  legend: { window: 'read again today' },
  inputs: [{ name: 'a', label: 'Temperatures', type: 'array', default: '5 2 4 1 3', maxLen: 7 }, num('k', 'Days to look at', 3, 2, 4)],
  random: () => ({ a: list(rarr(6, 1, 9)), k: '3' }),
  plain: [
    ['start', 'one new temperature per day'],
    ['day', 'read the last k days and write down the highest'],
    ['done', 'count how often each day was read'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, 0, 99, 4, 7)
    const k = whole(v.k, 2, 4, 'a number of days')
    const A = t.array('temp', a, { label: 'temperatures' })
    const M = t.array('max', a.map(() => ''), { label: `highest of the last ${k} days` })
    const times = a.map(() => 0)
    let reads = 0
    t.step('start', `Every evening we want the highest temperature of the last ${k} days.`, { reads })
    a.forEach((x, i) => {
      const lo = Math.max(0, i - k + 1)
      for (let j = lo; j <= i; j++) times[j]++
      reads += i - lo + 1
      A.range([{ from: lo, to: i, role: 'window' }])
      const w = a.slice(lo, i + 1)
      M.set(i, Math.max(...w))
      t.step('day', `Day ${i + 1}: read ${w.join(', ')}. The highest is ${Math.max(...w)}.${i && x > a[i - 1] ? ` Note: ${a[i - 1]} is older and lower than ${x}. Can it ever be the highest again?` : ''}`, { reads })
    })
    A.range([])
    const R = t.array('times', times, { label: 'how often each day was read' })
    R.clear()
    t.step('done', `${reads} readings for ${a.length} days. Most days are read ${k} times. With the last 1,000 days it would be 1,000 readings every evening.`, { reads })
  },
})

/* ───────────── Where does the second part begin? ───────────── */

export const dp3BestStart = story({
  id: 'dp3-best-start',
  title: 'Where does the second reader begin?',
  blurb: 'Two people share the chapters read so far, in order. Uneven shares cost more. Watch the best border as chapters are added.',
  legend: { window: 'cheapest border of this row' },
  inputs: [{ name: 'a', label: 'Pages of each chapter', type: 'array', default: '3 1 2 2 3 1', maxLen: 6 }],
  plain: [
    ['start', 'cost = (pages of the first)² + (pages of the second)²'],
    ['row', 'for the first few chapters, try every border'],
    ['done', 'look at the marked borders from top to bottom'],
  ],
  play: (t, { a: input }) => {
    const a = wholes(input, 1, 9, 3, 6)
    const n = a.length
    const pre = [0]
    a.forEach((x, i) => pre.push(pre[i] + x))
    const g = t.grid('cost', Array.from({ length: n - 1 }, () => Array(n - 1).fill('')), {
      label: 'cost if the second reader begins at …',
      rowLabels: Array.from({ length: n - 1 }, (_, i) => `1–${i + 2}`),
      colLabels: Array.from({ length: n - 1 }, (_, j) => `ch ${j + 2}`),
    })
    let tried = 0
    const best: number[] = []
    t.step('start', 'Each row adds one more chapter. The two shares should be as even as possible, so we add up the squares of the two page counts.', { tried })
    for (let i = 2; i <= n; i++) {
      let b = 1
      const cost = (j: number) => pre[j] ** 2 + (pre[i] - pre[j]) ** 2
      for (let j = 1; j < i; j++) {
        g.set(i - 2, j - 1, cost(j))
        tried++
        if (cost(j) < cost(b)) b = j
      }
      best.push(b)
      g.role(i - 2, b - 1, 'window')
      t.step('row', `Chapters 1 to ${i}: the best border is before chapter ${b + 1}, with ${pre[b]} and ${pre[i] - pre[b]} pages.`, { tried })
    }
    t.step('done', `The border went ${best.map((b) => b + 1).join(', ')}. It never moved back. Yet we tried every border in every row, ${tried} in all.`, { tried })
  },
})

export const algorithmsIntro = [dp3Switches, dp3TwoCars, dp3DigitBoxes, dp3Party, dp3Hospital, dp3Chains, dp3LookBack, dp3BestStart, dp3Taxi]
