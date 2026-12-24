import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Stack and heap, before any code: the everyday problem of each page, played
 * out. One picture for every language, with the method in plain words beside it.
 */

/** The stack: every bill starts on a slate of its own. */
const slate = story({
  id: 'pl-mem-story-slate',
  title: 'One slate, one bill after another',
  blurb: 'Each customer’s sum starts at 0, though it is written in the same place.',
  legend: { active: 'the price being added', write: 'the sum on the slate', done: 'told to a customer' },
  inputs: [
    { name: 'first', label: 'First bill (1 to 4 prices)', type: 'array', default: '30 20 10', maxLen: 4 },
    { name: 'second', label: 'Second bill (1 to 4 prices)', type: 'array', default: '5 40', maxLen: 4 },
  ],
  random: () => ({ first: rarr(rint(2, 4), 1, 60).join(' '), second: rarr(rint(2, 3), 1, 60).join(' ') }),
  plain: [
    ['open', 'a customer comes: put 0 on the slate'],
    ['add', '    add the next price'],
    ['tell', 'tell the customer the sum'],
    ['done', 'nobody is waiting: look at what was told'],
  ],
  play: (t, v) => {
    const bills = [wholes(v.first, 0, 500, 1, 4), wholes(v.second, 0, 500, 1, 4)]
    const B = t.array('bill', [...bills[0]], { label: 'prices on this bill', index: false })
    const S = t.array('slate', [''], { label: 'the slate', index: false })
    const T = t.array('told', ['', ''], { label: 'told to customer 1 and 2', index: false })
    bills.forEach((bill, c) => {
      while (B.length) B.remove(0)
      B.clear()
      for (const p of bill) B.push(p)
      T.clear()
      if (c > 0) {
        const left = bills[0].reduce((a, b) => a + b, 0)
        t.ask({ q: `The slate says ${left}. Customer 2 comes. What must the slate say first?`, answer: '0', wrong: [String(left), String(bill[0])], why: 'A new bill has nothing to do with the last one.' })
      }
      S.set(0, 0)
      S.role(0, 'write')
      t.step('open', c ? 'Customer 2. The same slate, and it starts at 0 again.' : 'Customer 1. The slate starts at 0.', { customer: c + 1, sum: 0 })
      let sum = 0
      bill.forEach((p, i) => {
        sum += p
        B.clear()
        B.role(i, 'active')
        S.set(0, sum)
        t.step('add', `Add ${p}: the slate says ${sum}.`, { customer: c + 1, sum })
      })
      B.clear()
      T.set(c, sum)
      T.role(c, 'done')
      t.step('tell', `Tell customer ${c + 1}: ${sum}. Nobody needs the slate for this bill any more.`, { customer: c + 1, sum })
    })
    S.clear()
    T.role(0, 'done')
    T.role(1, 'done')
    t.step('done', 'Two right sums from one slate. Each bill had it to itself, from its start to its end.')
  },
})

/** The heap: what must stay is not written on what goes home. */
const card = story({
  id: 'pl-mem-story-card',
  title: 'The helper goes home',
  blurb: 'Written in the helper’s own notebook, the countdown leaves with the helper. On the wall it stays.',
  legend: { write: 'being written', found: 'still there to read', removed: 'gone' },
  inputs: [num('n', 'Count down from', 3, 1, 5)],
  random: () => ({ n: String(rint(2, 5)) }),
  plain: [
    ['note', 'first try: write it in the helper’s notebook'],
    ['home', 'the helper goes home, with the notebook'],
    ['hang', 'second try: write it on a card on the wall'],
    ['leave', 'the helper goes home again'],
    ['read', 'read the card'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number')
    const down = Array.from({ length: n }, (_, i) => n - i)
    const N = t.array('notebook', down.map(() => ''), { label: 'the helper’s notebook', index: false })
    const W = t.array('wall', down.map(() => ''), { label: 'the card on the wall', index: false })
    down.forEach((x, i) => {
      N.set(i, x)
      N.role(i, 'write')
    })
    t.step('note', `The helper writes ${down.join(', ')} in the notebook.`)
    N.clear()
    t.ask({ q: 'The helper goes home and takes the notebook along. What can you read now?', answer: 'Nothing', wrong: [down.join(', '), String(n)], why: 'The numbers were in the notebook, and the notebook has left.' })
    down.forEach((_, i) => {
      N.set(i, '')
      N.role(i, 'removed')
    })
    t.step('home', 'The notebook is gone, and the countdown with it. It was written in the wrong place.')
    N.clear()
    down.forEach((x, i) => {
      W.clear()
      W.set(i, x)
      W.role(i, 'write')
      t.step('hang', `Again, but on the wall: ${x}.`, { written: i + 1 })
    })
    W.clear()
    t.step('leave', 'The helper goes home. The card doesn’t belong to the helper, so it stays.')
    down.forEach((_, i) => W.role(i, 'found'))
    t.step('read', `You read ${down.join(', ')}. All you need to know is where the card hangs.`)
  },
})

/** Sharing or copying: one sheet, or a photocopy. */
const sheet = story({
  id: 'pl-mem-story-sheet',
  title: 'Ten marks more: on the sheet or on a photocopy?',
  blurb: 'The same work done twice. Only once are the old marks still there.',
  legend: { write: 'just written over', found: 'the old marks, safe', removed: 'the old marks are lost' },
  inputs: [{ name: 'marks', label: 'Marks (2 to 5 numbers)', type: 'array', default: '70 80 65', maxLen: 5 }],
  random: () => ({ marks: rarr(rint(3, 5), 20, 90).join(' ') }),
  plain: [
    ['start', 'one sheet with the marks'],
    ['over', 'first try: write the new marks on that sheet'],
    ['lost', 'look for the old marks'],
    ['copy', 'second try: make a photocopy first'],
    ['write', 'write the new marks on the photocopy'],
    ['done', 'look at both sheets'],
  ],
  play: (t, v) => {
    const marks = wholes(v.marks, 0, 100, 2, 5)
    const A = t.array('sheet', [...marks], { label: 'the sheet', index: false })
    const B = t.array('photocopy', marks.map(() => ''), { label: 'a second sheet', index: false })
    t.step('start', `The marks are ${marks.join(', ')}. Everyone gets 10 more.`)
    marks.forEach((m, i) => {
      A.set(i, m + 10)
      A.role(i, 'write')
    })
    t.step('over', 'Cross out each mark and write the new one over it.')
    marks.forEach((_, i) => A.role(i, 'removed'))
    t.step('lost', `Which marks were there before? The sheet can’t tell you any more.`)
    A.clear()
    marks.forEach((m, i) => {
      A.set(i, m)
      B.set(i, m)
    })
    t.step('copy', 'Go back, and make a photocopy before the pen moves. Two sheets, the same marks.')
    marks.forEach((m, i) => {
      B.clear()
      B.set(i, m + 10)
      B.role(i, 'write')
      if (i === 0) t.ask({ q: `${m} becomes ${m + 10} on the photocopy. What does the first sheet say?`, answer: String(m), wrong: [String(m + 10), 'Nothing'], why: 'They are two sheets. A pen on one leaves the other alone.' })
      t.step('write', `${m} becomes ${m + 10}, on the photocopy only.`)
    })
    B.clear()
    marks.forEach((_, i) => A.role(i, 'found'))
    t.step('done', 'The old marks and the new ones are both there. What made the difference was the copy, made first.')
  },
})

/** Giving back: a desk that keeps the newest few. */
const desk = story({
  id: 'pl-mem-story-desk',
  title: 'A desk with room for a few reports',
  blurb: 'Reports keep coming, and the desk does not grow. Something has to go each time.',
  legend: { write: 'just came in', removed: 'no longer needed' },
  inputs: [num('room', 'Room on the desk', 3, 1, 4), num('days', 'Reports that come in', 6, 1, 8)],
  random: () => ({ room: String(rint(2, 4)), days: String(rint(5, 8)) }),
  plain: [
    ['start', 'an empty desk'],
    ['old', 'the desk is full: clear the oldest away'],
    ['put', 'put the new report down'],
    ['done', 'look at the desk'],
  ],
  play: (t, v) => {
    const room = whole(v.room, 1, 4, 'a room')
    const days = whole(v.days, 1, 8, 'a number of reports')
    const D = t.array('desk', [], { label: 'on the desk', capacity: room, index: false })
    const C = t.array('cleared', [0], { label: 'cleared away', index: false })
    let cleared = 0
    t.step('start', `The desk has room for ${room}. ${days} report${days === 1 ? '' : 's'} will come.`, { cleared })
    for (let d = 1; d <= days; d++) {
      D.clear()
      if (D.length === room) {
        D.role(0, 'removed')
        const old = D.get(0)
        t.step('old', `Report ${d} is at the door, and the desk is full. Nobody needs report ${old} any more: clear it away.`, { cleared })
        D.clear()
        D.remove(0)
        cleared++
        C.set(0, cleared)
      }
      D.push(d)
      D.role(D.length - 1, 'write')
      t.step('put', `Put report ${d} down.`, { cleared })
    }
    D.clear()
    t.step('done', cleared ? `${days} came, ${cleared} went, and never more than ${room} lay there. Without the clearing, ${days} would lie here now.` : `${days} came, and they all fit. Nothing had to go yet.`, { cleared })
  },
})

/** Depth: everybody in the row waits for the one before. */
const row = story({
  id: 'pl-mem-story-row',
  title: 'A row of children, all waiting',
  blurb: 'The last child wants the sum. To answer, each one first has to ask the one before.',
  legend: { active: 'asking', compare: 'waiting', done: 'has answered' },
  inputs: [num('n', 'Children in the row', 4, 1, 6)],
  random: () => ({ n: String(rint(3, 6)) }),
  plain: [
    ['ask', 'ask the child before you, and wait'],
    ['first', 'nobody is before you: say your number'],
    ['answer', 'you got an answer: add your number, pass it on'],
    ['done', 'the last child knows the sum'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 6, 'a number of children')
    const nums = Array.from({ length: n }, (_, i) => i + 1)
    const G = t.grid('row', [nums, nums.map(() => '')], { label: 'the row of children', rowLabels: ['holds', 'says'], colLabels: nums.map(() => '') })
    const M = t.array('waiting', [0], { label: 'children waiting', index: false })
    let waiting = 0
    for (let i = n; i > 1; i--) {
      G.clear()
      for (let k = n; k > i; k--) G.role(0, k - 1, 'compare')
      G.role(0, i - 1, 'active')
      waiting++
      M.set(0, waiting)
      t.step('ask', `Child ${i} asks child ${i - 1}: “What is the sum up to you?” Now ${waiting} wait${waiting === 1 ? 's' : ''}.`, { waiting })
    }
    G.clear()
    for (let k = n; k > 1; k--) G.role(0, k - 1, 'compare')
    G.set(1, 0, 1)
    G.role(1, 0, 'done')
    t.step('first', n > 1 ? `Nobody stands before child 1. It says 1 at once. This is the longest moment: ${waiting} wait.` : 'There is only one child. It says 1 at once.', { waiting })
    let sum = 1
    for (let i = 2; i <= n; i++) {
      const before = sum
      sum += i
      waiting--
      M.set(0, waiting)
      G.clear()
      for (let k = n; k > i; k--) G.role(0, k - 1, 'compare')
      G.set(1, i - 1, sum)
      G.role(1, i - 1, 'done')
      t.step('answer', `Child ${i} hears ${before}, adds its own ${i}, and says ${sum}.`, { waiting, sum })
    }
    G.clear()
    G.role(1, n - 1, 'done')
    t.step('done', `The sum is ${sum}. ${n > 1 ? `At the longest moment ${n - 1} stood waiting. A longer row needs more room.` : 'Nobody had to wait.'}`, { waiting: 0, sum })
  },
})

export const stories: Algorithm[] = [slate, card, sheet, desk, row]
