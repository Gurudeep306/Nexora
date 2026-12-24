import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../story'

/* Arrays — the everyday problem behind each lesson (docs/teaching/FLOW.md §5). */

const list = (name: string, label: string, value: string, maxLen: number) => ({ name, label, type: 'array' as const, default: value, maxLen })
const some = (n: number, lo: number, hi: number) => Array.from({ length: n }, () => rint(lo, hi)).join(' ')

const train = story({
  id: 'arr-train',
  title: 'Seat 41, without walking past 40 seats',
  blurb: 'Every coach has the same number of seats. So the place of any seat can be worked out.',
  inputs: [num('seat', 'Seat number', 41, 0, 59), num('w', 'Metres from seat to seat', 2, 1, 5)],
  random: () => ({ seat: String(rint(5, 59)), w: String(rint(1, 5)) }),
  legend: { active: 'your seat', dim: 'passed without looking' },
  plain: [
    ['start', 'seat 0 is at the door'],
    ['walk', 'reading every seat would take this many looks'],
    ['jump', 'place = door + seat × distance'],
    ['done', 'go there at once'],
  ],
  play: (t, { seat, w }) => {
    const s = whole(seat, 0, 59, 'a seat')
    const d = whole(w, 1, 5, 'a distance')
    const from = Math.max(0, Math.min(52, s - 4))
    const A = t.array('a', Array.from({ length: 8 }, (_, i) => from + i), { label: `seats ${from} to ${from + 7} of 60` })
    t.step('start', `60 seats in one long row, numbered from 0, each ${d} m from the next. You have seat ${s}.`, { seat: s })
    for (let i = 0; i < s - from; i++) A.role(i, 'dim')
    t.step('walk', `Reading the numbers one by one, you would pass ${s} seats first. For seat 59 it would be 59.`, { looks: s + 1 })
    t.step('jump', `But the seats have equal distances. So seat ${s} is ${s} · ${d} = ${s * d} m from the door. One multiplication, no reading.`, { metres: s * d })
    A.clear().role(s - from, 'active')
    t.step('done', `Walk ${s * d} m and sit down. An array does the same with addresses, so the first element and the last cost the same: O(1).`, { metres: s * d, looks: 1 })
  },
})

const bills = story({
  id: 'arr-three-walks',
  title: 'Three questions, one walk',
  blurb: 'Total, biggest bill, and how many are above the limit. Three walks through the bills, or one with a small note.',
  inputs: [list('a', 'Bills in ₹', '300 750 120 900 480', 7), num('lim', 'Limit in ₹', 500, 1, 999)],
  random: () => ({ a: some(5, 5, 99).split(' ').map((x) => Number(x) * 10).join(' '), lim: '500' }),
  legend: { active: 'the bill in your hand' },
  plain: [
    ['start', 'an empty note: total 0, biggest none, count 0'],
    ['bill', 'take the next bill, update all three answers'],
    ['done', 'the walk ends, all answers are ready'],
  ],
  play: (t, { a, lim }) => {
    const v = wholes(a, 1, 9999, 1, 7)
    const L = whole(lim, 1, 999, 'a limit')
    const A = t.array('a', v, { label: 'the bills' })
    const N = t.grid('n', [[0, '–', 0]], { label: 'your note', colLabels: ['total', 'biggest', `above ${L}`] })
    t.step('start', `Three walks would touch ${3 * v.length} bills. Take a note with three boxes instead, and walk once.`, { touched: 0 })
    let sum = 0
    let big = -1
    let c = 0
    v.forEach((x, i) => {
      sum += x
      const nb = x > big
      if (nb) big = x
      if (x > L) c++
      A.clear().role(i, 'active')
      N.set(0, 0, sum)
      N.set(0, 1, big)
      N.set(0, 2, c)
      t.step('bill', `₹${x}: the total is ${sum}.${nb ? ' It is the biggest so far.' : ''}${x > L ? ` It is above ${L}: count it.` : ''}`, { touched: i + 1 })
    })
    A.clear()
    t.step('done', `${v.length} bills touched, and not ${3 * v.length}. Ask of every walk: which small note must I carry, so that I never have to go back?`, { touched: v.length })
  },
})

const bench = story({
  id: 'arr-bench',
  title: 'Make room on a full bench',
  blurb: 'Someone wants to sit in the middle. Who has to move first?',
  inputs: [num('k', 'Sit at place', 1, 0, 5)],
  random: () => ({ k: String(rint(0, 5)) }),
  legend: { active: 'moves now', new: 'the new one' },
  plain: [
    ['start', 'one free place at the end'],
    ['wrong', 'the neighbour first? The next place is taken'],
    ['move', 'start at the free end: move one place'],
    ['sit', 'the gap has arrived: sit down'],
  ],
  play: (t, { k }) => {
    const K = whole(k, 0, 5, 'a place')
    const P: (string | null)[] = ['Anu', 'Raj', 'Mia', 'Dev', 'Ali', null]
    const A = t.array('b', P, { label: 'the bench' })
    t.step('start', `Five people, one free place at the right end. Zoe wants place ${K}.`, { moves: 0 })
    if (K < 4) {
      A.role(K, 'active').role(K + 1, 'removed')
      t.step('wrong', `If ${P[K]} moves first, ${P[K]} would have to sit on ${P[K + 1]}. In memory that is worse: ${P[K + 1]} would simply be gone.`, { moves: 0 })
    }
    let m = 0
    for (let i = 5; i > K; i--) {
      A.clear().move(i, i - 1)
      A.role(i, 'active')
      m++
      t.step('move', `${P[i - 1]} moves from ${i - 1} to ${i}. The gap is now at ${i - 1}.`, { moves: m })
    }
    A.clear().set(K, 'Zoe')
    A.role(K, 'new')
    t.step('sit', `Zoe sits at ${K}. ${m} ${m === 1 ? 'person' : 'people'} had to move. At the front it would be all of them, at the end nobody.`, { moves: m })
  },
})

const keys = story({
  id: 'arr-keys',
  title: 'The lost key and the pockets',
  blurb: 'Seven pockets, no hint. A plan that never looks twice, against looking wherever you like.',
  inputs: [num('at', 'The key is in pocket', 5, 1, 8)],
  random: () => ({ at: String(rint(1, 8)) }),
  legend: { active: 'looking', dim: 'empty for sure', window: 'the key' },
  plain: [
    ['start', 'seven pockets, perhaps no key at all'],
    ['look', 'next pocket: empty, cross it off'],
    ['found', 'the key: stop at once'],
    ['none', 'all crossed off: it is not here'],
  ],
  play: (t, { at }) => {
    const k = whole(at, 1, 8, 'a pocket (8 means it is not there)')
    const A = t.array('p', Array(7).fill('?'), { label: 'pockets' })
    t.step('start', 'Seven pockets. Looking here and there you may open one twice and forget another. So go in order.', { looks: 0 })
    for (let i = 0; i < 7; i++) {
      A.clear()
      for (let j = 0; j < i; j++) A.role(j, 'dim')
      if (i + 1 === k) {
        A.set(i, 'key')
        A.role(i, 'window')
        t.step('found', `Pocket ${i + 1}: the key, after ${i + 1} look${i ? 's' : ''}. Stop, the rest does not matter.`, { looks: i + 1 })
        return
      }
      A.set(i, '–')
      A.role(i, 'active')
      t.step('look', `Pocket ${i + 1}: empty. It is ruled out for good. ${6 - i} left.`, { looks: i + 1 })
    }
    A.clear()
    t.step('none', 'All seven are empty. Now you may say "not here", because no pocket was left out. To be sure of a no, you must see them all.', { looks: 7 })
  },
})

const roster = story({
  id: 'arr-roster',
  title: 'The duty list turns by three',
  blurb: 'One place at a time takes many moves. Three turns of the paper do it as well.',
  inputs: [num('k', 'The last k go to the front', 3, 1, 6)],
  random: () => ({ k: String(rint(1, 6)) }),
  legend: { window: 'the block that goes to the front' },
  plain: [
    ['start', 'two blocks that must change places'],
    ['all', 'turn the whole list round'],
    ['first', 'turn the first block round'],
    ['second', 'turn the second block round'],
  ],
  play: (t, { k }) => {
    const K = whole(k, 1, 6, 'a number')
    const A = t.array('a', ['Anu', 'Raj', 'Mia', 'Dev', 'Ali', 'Uma', 'Joy'], { label: 'duty list' })
    const n = 7
    const mark = (a: number, b: number) => {
      A.clear()
      for (let i = a; i < b; i++) A.role(i, 'window')
    }
    const flip = (a: number, b: number) => {
      for (let i = a, j = b - 1; i < j; i++, j--) A.swap(i, j)
    }
    mark(n - K, n)
    t.step('start', `The last ${K} go to the front. Moving everyone one place, ${K} times, would be ${n} · ${K} = ${n * K} moves.`, { swaps: 0 })
    let s = Math.floor(n / 2)
    flip(0, n)
    mark(0, K)
    t.step('all', `Turn the whole list. The right block is in front now, but both blocks are back to front.`, { swaps: s })
    flip(0, K)
    s += Math.floor(K / 2)
    mark(0, K)
    t.step('first', `Turn the first ${K}. This block is right.`, { swaps: s })
    flip(K, n)
    s += Math.floor((n - K) / 2)
    mark(0, K)
    t.step('second', `Turn the other ${n - K}. Done, with ${s} swaps, and no second sheet of paper.`, { swaps: s })
  },
})

const party = story({
  id: 'arr-party',
  title: 'Guests who never said how many',
  blurb: 'You book tables without knowing how many people will come. Look at the empty seats and at the people who had to move.',
  inputs: [num('n', 'Guests who will come', 9, 1, 16)],
  random: () => ({ n: String(rint(3, 16)) }),
  legend: { new: 'just sat down', window: 'had to move' },
  plain: [
    ['start', 'begin with a table for 2'],
    ['sit', 'a free seat: sit down'],
    ['grow', 'full: take a table twice as large, all move over'],
    ['done', 'count the moves and the empty seats'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 1, 16, 'a number of guests')
    let cap = 2
    const A = t.array('a', [], { label: 'the table', capacity: cap, dense: true })
    let moves = 0
    t.step('start', 'Nobody told you how many will come. A table for 100 would stay nearly empty. Start with one for 2.', { seats: cap, moves })
    for (let i = 1; i <= N; i++) {
      A.clear()
      if (i > cap) {
        cap *= 2
        A.capacity = cap
        moves += i - 1
        for (let j = 0; j < i - 1; j++) A.role(j, 'window')
        t.step('grow', `Guest ${i} finds no seat. Take a table for ${cap}, and ${i - 1} people move over.`, { seats: cap, moves })
        A.clear()
      }
      A.push(i)
      A.role(i - 1, 'new')
      t.step('sit', `Guest ${i} sits down.`, { seats: cap, moves })
    }
    A.clear()
    t.step('done', `${N} guests, ${moves} moves in all, ${cap - N} empty seat${cap - N === 1 ? '' : 's'}. After a move at least half the table is filled, so little is wasted, and the next move is far away.`, { seats: cap, moves })
  },
})

const coats = story({
  id: 'arr-coats',
  title: 'Whose coat is missing?',
  blurb: 'Coat 3 belongs on hook 3. Send each coat to its own hook, and the wrong one shows by itself.',
  inputs: [list('a', 'Coats on the hooks (numbers 1 to n)', '3 1 5 3 2', 7)],
  random: () => {
    const n = 6
    const a = Array.from({ length: n }, (_, i) => i + 1).sort(() => Math.random() - 0.5)
    a[0] = a[n - 1]
    return { a: a.join(' ') }
  },
  legend: { active: 'in your hand', window: 'does not belong here' },
  plain: [
    ['start', 'n hooks, coats with numbers 1 to n'],
    ['swap', 'its own hook holds another coat: change them'],
    ['stay', 'at home, or its twin is at home: next hook'],
    ['done', 'read the hooks: which coat is wrong?'],
  ],
  play: (t, { a }) => {
    const v = wholes(a, 1, 7, 2, 7)
    const n = v.length
    if (v.some((x) => x > n)) throw new Error(`With ${n} coats use the numbers 1 to ${n}.`)
    const G = t.grid('g', [[...v]], { label: 'coats', colLabels: v.map((_, i) => `hook ${i + 1}`), rowLabels: ['coat'] })
    let swaps = 0
    t.step('start', 'One coat is missing, and another number hangs here twice. No second list is needed: the hooks are the list.', { swaps })
    for (let i = 0; i < n; ) {
      const x = v[i]
      if (v[x - 1] !== x) {
        const y = v[x - 1]
        v[x - 1] = x
        v[i] = y
        swaps++
        G.clear().set(0, i, y)
        G.set(0, x - 1, x)
        G.role(0, x - 1, 'active')
        t.step('swap', `Hook ${i + 1} holds coat ${x}. It belongs on hook ${x}, so change it with coat ${y}. Coat ${x} is home for good.`, { swaps })
      } else {
        G.clear().role(0, i, 'active')
        t.step('stay', `Hook ${i + 1} holds coat ${x}. ${x === i + 1 ? 'Right.' : `But hook ${x} already has a coat ${x}, so this is a twin. Leave it.`}`, { swaps })
        i++
      }
    }
    G.clear()
    const bad = v.map((x, i) => [x, i + 1]).filter(([x, i]) => x !== i)
    for (const [, i] of bad) G.role(0, i - 1, 'window')
    t.step('done', bad.length ? `${bad.map(([x, i]) => `Hook ${i} holds ${x}: coat ${i} is missing, and ${x} is there twice`).join('. ')}. At most ${n - 1} swaps, since each one brings a coat home.` : 'Every coat is on its own hook. Nothing is missing.', { swaps })
  },
})

const diary = story({
  id: 'arr-shop-diary',
  title: 'Does the past help me today?',
  blurb: 'Each morning you ask one question: is the sum I bring along above zero?',
  inputs: [list('a', 'Profit or loss each day', '-2 3 -1 4 -6 5', 8)],
  random: () => ({ a: some(6, -6, 7) }),
  legend: { active: 'today', window: 'the stretch you carry' },
  plain: [
    ['start', 'nothing carried yet'],
    ['keep', 'the past is above 0: take it along'],
    ['drop', 'the past is 0 or less: begin again today'],
    ['done', 'the best sum you ever carried'],
  ],
  play: (t, { a }) => {
    const v = wholes(a, -99, 99, 1, 8)
    const A = t.array('a', v, { label: 'day by day' })
    let cur = 0
    let from = 0
    let best = -Infinity
    let br = [0, 0]
    t.step('start', 'Which days in a row were the best time? Walk through the diary with one number in your bag.', { bag: 0 })
    v.forEach((x, i) => {
      const past = cur
      const keep = i > 0 && past > 0
      if (!keep) from = i
      cur = keep ? past + x : x
      if (cur > best) {
        best = cur
        br = [from, i]
      }
      A.clear()
      for (let k = from; k < i; k++) A.role(k, 'window')
      A.role(i, 'active')
      t.step(keep ? 'keep' : 'drop', i === 0 ? `Day 1: there is no past. The bag holds ${x}.` : keep ? `Day ${i + 1}: the past is worth ${past}. It helps, so keep it: ${past} + (${x}) = ${cur}.` : `Day ${i + 1}: the past is worth ${past}. It only pulls you down, so drop it. The bag holds ${x}.`, { bag: cur, best })
    })
    A.clear()
    for (let k = br[0]; k <= br[1]; k++) A.role(k, 'window')
    t.step('done', `The best time was day ${br[0] + 1}${br[1] > br[0] ? ` to ${br[1] + 1}` : ''}, with ${best}. One question a day was enough. This is Kadane’s algorithm.`, { best })
  },
})

const cancel = story({
  id: 'arr-cancel',
  title: 'Two different votes leave the room together',
  blurb: 'Pair up people who voted differently and send both out. Who can be left at the end?',
  inputs: [{ name: 's', label: 'Votes (letters)', type: 'string', default: 'ABACABA' }],
  random: () => ({ s: ['AABBA', 'ABACABA', 'BCBBA', 'ABCAB'][rint(0, 3)] }),
  legend: { active: 'the vote now', dim: 'left in a pair' },
  plain: [
    ['start', 'the room is empty'],
    ['stay', 'same as those in the room, or nobody there: stay'],
    ['pair', 'different: leave together with one of them'],
    ['check', 'count the one who is left once more'],
  ],
  play: (t, { s }) => {
    const v = [...String(s).toUpperCase().replace(/\s/g, '')]
    if (!v.length || v.length > 10 || v.some((c) => !/[A-Z]/.test(c))) throw new Error('Use 1 to 10 letters.')
    const A = t.array('v', v, { label: 'votes in order', dense: true })
    const R = t.array('r', [], { label: 'in the room (always one kind)', dense: true })
    const gone = new Set<number>()
    const room: number[] = []
    t.step('start', 'More than half of the votes are for one person, somebody says. You may not write a tally. Let the votes cancel.', { 'in room': 0 })
    v.forEach((c, i) => {
      const other = room.length && v[room[0]] !== c
      if (other) {
        gone.add(i).add(room.pop()!)
        R.remove(R.length - 1)
      } else {
        room.push(i)
        R.push(c)
      }
      A.clear().role(i, 'active')
      for (const g of gone) if (g !== i) A.role(g, 'dim')
      t.step(other ? 'pair' : 'stay', other ? `${c} meets a different vote. Both leave. ${room.length ? `${room.length} stay.` : 'The room is empty.'}` : `${c} ${room.length > 1 ? 'finds its own kind and stays' : 'finds an empty room and stays'}.`, { 'in room': room.length })
    })
    A.clear()
    if (!room.length) {
      t.step('check', 'Nobody is left, so nobody had more than half.', { 'in room': 0 })
      return
    }
    const w = v[room[0]]
    const c = v.filter((x) => x === w).length
    t.step('check', `${w} is left. Each pair took at most one vote of the winner and at least one of the others, so a real majority can’t vanish. But someone is left even without one, so count: ${c} of ${v.length}. ${c * 2 > v.length ? 'More than half: yes.' : 'Not more than half: no winner.'}`, { left: w, votes: c })
  },
})

const cinema = story({
  id: 'arr-cinema',
  title: 'A hall with rows, a memory with one line',
  blurb: 'The rows are laid one behind the other. Where does row r, seat c land?',
  inputs: [num('r', 'Row', 2, 0, 2), num('c', 'Seat', 1, 0, 3)],
  random: () => ({ r: String(rint(0, 2)), c: String(rint(0, 3)) }),
  legend: { active: 'your seat', window: 'full rows before it' },
  plain: [
    ['start', 'the hall: 3 rows with 4 seats'],
    ['line', 'lay row 0, then row 1, then row 2 in a line'],
    ['rows', 'jump over r full rows: r × 4'],
    ['seat', 'then c seats more'],
  ],
  play: (t, { r, c }) => {
    const R = whole(r, 0, 2, 'a row')
    const C = whole(c, 0, 3, 'a seat')
    const name = (i: number, j: number) => 'ABC'[i] + j
    const G = t.grid('h', [0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => name(i, j))), { label: 'the hall', rowLabels: ['0', '1', '2'], colLabels: ['0', '1', '2', '3'] })
    const L = t.array('m', Array(12).fill(null), { label: 'memory: one line', dense: true })
    G.role(R, C, 'active')
    t.step('start', `You want seat ${name(R, C)}: row ${R}, seat ${C}. Memory has no rows, only places 0, 1, 2 and so on.`, { row: R, seat: C })
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 4; j++) L.set(i * 4 + j, name(i, j))
      t.step('line', `Row ${i} goes to places ${i * 4} to ${i * 4 + 3}.`, { row: R, seat: C })
    }
    for (let k = 0; k < R * 4; k++) L.role(k, 'window')
    t.step('rows', `Before row ${R} lie ${R} full row${R === 1 ? '' : 's'}: ${R} · 4 = ${R * 4} places.`, { place: R * 4 })
    L.role(R * 4 + C, 'active')
    t.step('seat', `Then ${C} more: ${R * 4} + ${C} = ${R * 4 + C}. There is ${name(R, C)}. The rule is r × C + c, where C is the number of seats in a row.`, { place: R * 4 + C })
  },
})

export const stories: Algorithm[] = [train, bills, bench, keys, roster, party, coats, diary, cancel, cinema]
