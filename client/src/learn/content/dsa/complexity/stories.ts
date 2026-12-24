import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../story'

/* Complexity — the everyday problem behind each lesson (docs/teaching/FLOW.md §5). */

const big = (x: number) => x.toLocaleString('en-IN')

const stopwatch = story({
  id: 'cx-stopwatch',
  title: 'One method, three machines',
  blurb: 'The same method finds a passenger in a list. The seconds depend on the machine. The number of looks does not.',
  inputs: [num('n', 'Passengers in the list', 100, 10, 1000)],
  random: () => ({ n: String(rint(2, 20) * 50) }),
  legend: { active: 'just measured', window: 'the same everywhere' },
  plain: [
    ['start', 'one method: read the list from the top'],
    ['run', 'run it on the next machine'],
    ['twice', 'double the list and run again'],
    ['done', 'compare seconds with looks'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 10, 1000, 'a number of passengers')
    const M: [string, number][] = [['phone', 5], ['laptop', 2], ['server', 1]]
    const G = t.grid('g', M.map(() => [null, null, null, null]), { label: 'time in units, and looks', rowLabels: M.map((m) => m[0]), colLabels: ['time', 'looks', 'time ×2', 'looks ×2'] })
    t.step('start', `The passenger is the last of ${N} names, so every machine must look ${N} times. The phone needs 5 time units for a look, the laptop 2, the server 1.`, { n: N })
    M.forEach(([m, s], i) => {
      G.clear().set(i, 0, big(N * s))
      G.set(i, 1, big(N))
      G.role(i, 0, 'active')
      t.step('run', `On the ${m}: ${big(N)} looks, ${big(N * s)} time units.`, { n: N })
    })
    G.clear()
    M.forEach(([, s], i) => {
      G.set(i, 2, big(2 * N * s))
      G.set(i, 3, big(2 * N))
    })
    t.step('twice', `Now ${big(2 * N)} names. Each time doubles, on each machine.`, { n: 2 * N })
    for (let i = 0; i < 3; i++) for (const c of [1, 3]) G.role(i, c, 'window')
    t.step('done', 'The time columns tell you about the machines. The looks are the same in every row: they tell you about the method. That is why we count steps.', { n: 2 * N })
  },
})

const rice = story({
  id: 'cx-rice',
  title: 'Two offers of rice',
  blurb: 'Offer A adds the same amount on every square. Offer B starts with one grain and doubles.',
  inputs: [num('a', 'Offer A: grains per square', 100, 10, 200), num('k', 'Squares', 12, 4, 14)],
  random: () => ({ a: String(rint(2, 15) * 10), k: '12' }),
  legend: { active: 'the larger offer' },
  plain: [
    ['start', 'A adds, B doubles'],
    ['next', 'next square: A adds again, B doubles'],
    ['cross', 'B goes past A'],
    ['done', 'look at the last square'],
  ],
  play: (t, { a, k }) => {
    const A = whole(a, 10, 200, 'an amount')
    const K = whole(k, 4, 14, 'a number of squares')
    const G = t.grid('g', Array.from({ length: K }, () => [null, null]), { label: 'grains on each square', rowLabels: Array.from({ length: K }, (_, i) => `${i + 1}`), colLabels: ['A adds', 'B doubles'] })
    t.step('start', `Offer A: ${A} grains on square 1, then ${A} more on each next one. Offer B: 1 grain, then twice as many each time. Which one do you take?`, { square: 0 })
    let ahead = false
    for (let i = 1; i <= K; i++) {
      const x = A * i
      const y = 2 ** (i - 1)
      G.clear().set(i - 1, 0, big(x))
      G.set(i - 1, 1, big(y))
      G.role(i - 1, y > x ? 1 : 0, 'active')
      const cross = y > x && !ahead
      if (cross) ahead = true
      t.step(cross ? 'cross' : 'next', cross ? `Square ${i}: B has ${big(y)} and passes A with ${big(x)}. From here on A never catches up.` : `Square ${i}: A ${big(x)}, B ${big(y)}.`, { square: i })
    }
    t.step('done', `On square 64 offer A has ${big(64 * A)} grains, and B more than 9 followed by 18 zeros. How a method grows matters more than where it starts.`, { square: 64 })
  },
})

const shops = story({
  id: 'cx-two-shops',
  title: 'Two price lists, and one that wins in the end',
  blurb: 'Shop A takes a fee once and little per page. In shop B there is no fee, but every page makes all pages dearer.',
  inputs: [num('fee', 'Fee of shop A in ₹', 100, 0, 500), num('p', 'A: ₹ per page', 3, 1, 9)],
  random: () => ({ fee: String(rint(1, 9) * 50), p: String(rint(1, 6)) }),
  legend: { active: 'cheaper' },
  plain: [
    ['start', 'A costs fee + p · n, B costs n · n'],
    ['row', 'work out both for the next n'],
    ['part', 'how much of A is still the fee?'],
    ['done', 'keep what decides for large n'],
  ],
  play: (t, { fee, p }) => {
    const F = whole(fee, 0, 500, 'a fee')
    const P = whole(p, 1, 9, 'a price')
    const ns = [5, 10, 20, 40, 80]
    const G = t.grid('g', ns.map(() => [null, null]), { label: 'price in ₹', rowLabels: ns.map((x) => `n=${x}`), colLabels: ['A', 'B'] })
    t.step('start', `Shop A: ₹${F} once, and ₹${P} a page. Shop B: n pages cost n · n rupees. Which shop is better?`, { n: 0 })
    ns.forEach((n, i) => {
      const a = F + P * n
      const b = n * n
      G.clear().set(i, 0, big(a))
      G.set(i, 1, big(b))
      G.role(i, a <= b ? 0 : 1, 'active')
      t.step('row', `${n} pages: A ₹${big(a)}, B ₹${big(b)}. ${a <= b ? 'A' : 'B'} is cheaper.`, { n })
    })
    G.clear()
    const last = F + P * 1000
    t.step('part', `For 1,000 pages A costs ₹${big(last)}, and the fee is only ${Math.round((100 * F) / last)}% of it. The fee decides small orders and disappears in large ones.`, { n: 1000 })
    t.step('done', `B costs ₹10,00,000 then. Neither the fee nor the ${P} can change who wins. So we write A = O(n), B = O(n²), and drop the rest.`, { n: 1000 })
  },
})

const knockout = story({
  id: 'cx-knockout',
  title: 'A knockout tournament and a league',
  blurb: 'In a knockout half of the players leave after each round. In a league everybody meets everybody.',
  inputs: [num('n', 'Players: 2, 4, 8 or 16', 16, 2, 16)],
  random: () => ({ n: String(2 ** rint(2, 4)) }),
  legend: { window: 'still in', dim: 'out' },
  plain: [
    ['start', 'n players'],
    ['round', 'pairs play; half of them go home'],
    ['win', 'one is left: count the rounds'],
    ['league', 'now everyone meets everyone'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 2, 16, 'a number of players')
    if (N & (N - 1)) throw new Error('Use 2, 4, 8 or 16 players, so that the rounds come out even.')
    const A = t.array('p', Array.from({ length: N }, (_, i) => i + 1), { label: 'players', dense: true })
    for (let i = 0; i < N; i++) A.role(i, 'window')
    t.step('start', `${N} players. How many rounds until there is a winner?`, { left: N, rounds: 0 })
    let left = N
    let r = 0
    while (left > 1) {
      left /= 2
      r++
      A.clear()
      for (let i = 0; i < N; i++) A.role(i, i % (N / left) === 0 ? 'window' : 'dim')
      t.step(left === 1 ? 'win' : 'round', `Round ${r}: ${left} match${left > 1 ? 'es' : ''}, and ${left} player${left > 1 ? 's stay' : ' is left: the winner'}.`, { left, rounds: r })
    }
    t.step('league', `${r} rounds, since ${N} can be halved ${r} times: log₂ ${N} = ${r}. In a league each of ${N} meets ${N - 1} others: ${N} · ${N - 1} / 2 = ${(N * (N - 1)) / 2} matches. A million players need 20 rounds, or 50,000 crore matches.`, { rounds: r, league: (N * (N - 1)) / 2 })
  },
})

const hall = story({
  id: 'cx-exam-gate',
  title: 'Will everybody be in before the exam?',
  blurb: 'At the gate each name is looked up in a list. Multiply before you begin, not after.',
  inputs: [num('n', 'Students', 500, 50, 5000), num('m', 'Minutes until the start', 60, 5, 180)],
  random: () => ({ n: String(rint(2, 40) * 100), m: String(rint(2, 12) * 10) }),
  legend: { active: 'being worked out', window: 'fits' },
  plain: [
    ['start', 'one look takes one second'],
    ['way', 'students × looks for each = seconds'],
    ['done', 'keep the ways that fit'],
  ],
  play: (t, { n, m }) => {
    const N = whole(n, 50, 5000, 'a number of students')
    const S = whole(m, 5, 180, 'a number of minutes') * 60
    const lg = Math.ceil(Math.log2(N + 1))
    const W: [string, number, string][] = [
      ['whole list', N, `The list has no order. At worst each student costs ${big(N)} looks`],
      ['halving', lg, `The list is sorted by name. Open it in the middle, and halve: ${lg} looks each`],
      ['seat no.', 1, 'The hall ticket says page and line: 1 look each'],
    ]
    const G = t.grid('g', W.map(() => [null, null, null]), { label: `${N} students, ${S / 60} minutes`, rowLabels: W.map((w) => w[0]), colLabels: ['looks', 'minutes', 'fits?'] })
    t.step('start', `${big(N)} students, ${S / 60} minutes, one second for a look. That is a budget of ${big(S)} looks for everybody together.`, { budget: S })
    const ok: number[] = []
    W.forEach(([, l, why], i) => {
      const sec = N * l
      G.clear().set(i, 0, big(l))
      G.set(i, 1, big(Math.round(sec / 6) / 10))
      G.set(i, 2, sec <= S ? 'yes' : 'no')
      G.role(i, 1, 'active')
      if (sec <= S) ok.push(i)
      t.step('way', `${why}. In all ${big(N)} · ${big(l)} = ${big(sec)} seconds. ${sec <= S ? 'It fits.' : 'Too long.'}`, { budget: S, need: sec })
    })
    G.clear()
    for (const i of ok) G.role(i, 2, 'window')
    t.step('done', `${ok.length ? 'We know before the first student has come.' : 'None of them fits, so open more gates.'} With a program it is the same: largest n into the formula, and compare with about 10⁸ simple steps a second.`, { budget: S })
  },
})

const bus = story({
  id: 'cx-bus-wait',
  title: 'How long do you wait for the bus?',
  blurb: 'Seven days, seven waits. "How long does it take?" has three honest answers.',
  inputs: [{ name: 'a', label: 'Minutes waited each day', type: 'array', default: '4 9 1 12 6 3 14', maxLen: 8 }],
  random: () => ({ a: Array.from({ length: 7 }, () => rint(0, 15)).join(' ') }),
  legend: { active: 'today', window: 'best and worst day' },
  plain: [
    ['start', 'note the wait of each day'],
    ['day', 'update shortest, longest and sum'],
    ['done', 'best, average, worst'],
    ['plan', 'for an exam, plan with the worst'],
  ],
  play: (t, { a }) => {
    const v = wholes(a, 0, 60, 2, 8)
    const A = t.array('a', v, { label: 'minutes waited' })
    t.step('start', 'A friend asks how long you wait for the bus. Look at your own notes.', {})
    let lo = 0
    let hi = 0
    let sum = 0
    v.forEach((x, i) => {
      if (x < v[lo]) lo = i
      if (x > v[hi]) hi = i
      sum += x
      A.clear().role(i, 'active')
      t.step('day', `Day ${i + 1}: ${x} minutes.`, { best: v[lo], worst: v[hi], sum })
    })
    A.clear().role(lo, 'window').role(hi, 'window')
    const avg = Math.round((10 * sum) / v.length) / 10
    t.step('done', `Best ${v[lo]}, worst ${v[hi]}, on average ${avg}. All three are true.`, { best: v[lo], average: avg, worst: v[hi] })
    t.step('plan', `For a walk the average is good enough. On the day of an exam you plan with ${v[hi]}. A program is used by everyone on all days, so we quote its worst case.`, { best: v[lo], average: avg, worst: v[hi] })
  },
})

const paper = story({
  id: 'cx-paper',
  title: 'Adding a bill with much paper or little',
  blurb: 'Both ways give the same sum. One needs a new slip for every item, the other rubs out one number.',
  inputs: [{ name: 'a', label: 'Prices', type: 'array', default: '40 25 60 15 30', maxLen: 7 }],
  random: () => ({ a: Array.from({ length: 5 }, () => rint(1, 19) * 5).join(' ') }),
  legend: { new: 'new slip', active: 'written over' },
  plain: [
    ['start', 'somebody reads out the prices'],
    ['keep', 'way 1: write each price on a new slip'],
    ['sum', 'way 1: now add up the slips'],
    ['one', 'way 2: one slip, only the sum so far'],
    ['done', 'compare the slips, not the answers'],
  ],
  play: (t, { a }) => {
    const v = wholes(a, 0, 999, 2, 7)
    const A = t.array('s', [], { label: 'way 1: slips on the table' })
    const B = t.array('b', [0], { label: 'way 2: one slip' })
    t.step('start', `${v.length} prices are read out to you. You must say the sum. How much paper do you need?`, { slips: 0 })
    v.forEach((x, i) => {
      A.clear().push(x)
      A.role(i, 'new')
      t.step('keep', `₹${x} on a new slip.`, { slips: i + 1 })
    })
    A.clear()
    const sum = v.reduce((p, c) => p + c, 0)
    t.step('sum', `Only now you add: ₹${sum}. ${v.length} slips lie on the table. With a lakh of prices it would be a lakh of slips.`, { slips: v.length, sum })
    let s = 0
    for (const x of v) {
      s += x
      B.clear().set(0, s)
      B.role(0, 'active')
      t.step('one', `Hear ₹${x}, rub out ${s - x}, write ${s}.`, { slips: 1, sum: s })
    }
    B.clear()
    t.step('done', `The same ₹${sum}, with one slip. Way 1 needs O(n) extra space, way 2 only O(1). A recursion works like way 1: each waiting call keeps its own slip.`, { 'way 1': v.length, 'way 2': 1 })
  },
})

const moving = story({
  id: 'cx-moving',
  title: 'Moving to a bigger room, too often or rarely',
  blurb: 'Books arrive one by one. When the shelf is full, all of them move to a new one. How large should it be?',
  inputs: [num('n', 'Books that arrive', 12, 4, 16)],
  random: () => ({ n: String(rint(8, 16)) }),
  legend: { active: 'a move just happened' },
  plain: [
    ['start', 'both shelves have room for 1 book'],
    ['fit', 'there is room: put it in'],
    ['move', 'full: carry every book to a new shelf'],
    ['done', 'compare the books carried'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 4, 16, 'a number of books')
    const G = t.grid('g', [[1, 0], [1, 0]], { label: 'two plans', rowLabels: ['one more', 'twice'], colLabels: ['room', 'carried'] })
    let ca = 1
    let ma = 0
    let cb = 1
    let mb = 0
    t.step('start', 'Plan 1 takes a shelf with room for one more book. Plan 2 takes one twice as large.', { books: 0 })
    for (let i = 1; i <= N; i++) {
      G.clear()
      const said: string[] = []
      if (i > ca) {
        ma += i - 1
        ca = i
        G.role(0, 1, 'active')
        said.push(`plan 1 carries ${i - 1}`)
      }
      if (i > cb) {
        mb += i - 1
        cb *= 2
        G.role(1, 1, 'window')
        said.push(`plan 2 carries ${i - 1} to a shelf for ${cb}`)
      }
      G.set(0, 0, ca)
      G.set(0, 1, ma)
      G.set(1, 0, cb)
      G.set(1, 1, mb)
      t.step(said.length ? 'move' : 'fit', `Book ${i}: ${said.length ? `${said.join(', ')}.` : 'there is room in both.'}${said.length === 1 && i > 2 ? ' Plan 2 has room.' : ''}`, { books: i })
    }
    G.clear()
    t.step('done', `Carried in all: ${ma} against ${mb}. Plan 1 grows like n²/2. Plan 2 stays below 2 · ${N} = ${2 * N}, so less than 2 for each book. That "less than 2 each" is the amortised cost.`, { books: N, 'plan 1': ma, 'plan 2': mb })
  },
})

const labels = story({
  id: 'cx-labels',
  title: 'Cutting a sheet into labels',
  blurb: 'One cut halves a piece. The pieces get smaller, but there are more and more of them.',
  inputs: [num('n', 'Labels: 2, 4, 8, 16 or 32', 16, 2, 32)],
  random: () => ({ n: String(2 ** rint(2, 5)) }),
  legend: { active: 'cuts in this round' },
  plain: [
    ['start', 'one sheet with n labels'],
    ['round', 'cut each piece into halves'],
    ['done', 'add up the rounds'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 2, 32, 'a number of labels')
    if (N & (N - 1)) throw new Error('Use 2, 4, 8, 16 or 32 labels, so that each cut halves a piece.')
    const L = Math.log2(N)
    const G = t.grid('g', Array.from({ length: L }, () => [null, null, null]), { label: 'round by round', rowLabels: Array.from({ length: L }, (_, i) => `${i + 1}`), colLabels: ['pieces', 'labels', 'cuts'] })
    t.step('start', `A sheet with ${N} labels. T(${N}) = 2 · T(${N / 2}) + 1: cut once, then do the same with both halves.`, { total: 0 })
    let sum = 0
    for (let i = 0; i < L; i++) {
      const p = 2 ** i
      sum += p
      G.clear().set(i, 0, p)
      G.set(i, 1, N / p)
      G.set(i, 2, p)
      G.role(i, 2, 'active')
      t.step('round', `Round ${i + 1}: ${p} piece${p > 1 ? 's' : ''} with ${N / p} labels each. One cut for each piece: ${p}.`, { total: sum })
    }
    G.clear()
    t.step('done', `${sum} cuts in ${L} rounds. The last round alone has more than half of them, so the bottom decides: O(n). When you merge papers every round costs n instead, and all rounds count: O(n log n).`, { total: sum })
  },
})

export const stories: Algorithm[] = [stopwatch, rice, shops, knockout, hall, bus, paper, moving, labels]
