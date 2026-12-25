import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* The algorithms, before any code: the everyday problem of each page, played out. */

/** Split a pile, then split the halves. */
const piles = story({
  id: 'pl-cpp-alg-story-piles',
  title: 'Two piles are easier than one',
  blurb: 'Split the papers at one mark. After that, the two piles never meet again.',
  legend: { pick: 'the mark you split at', done: 'in its final place', window: 'the pile you work on' },
  inputs: [{ name: 'marks', label: 'Marks (3 to 6 numbers)', type: 'array', default: '52 80 24 71 13 60', maxLen: 6 }],
  random: () => ({ marks: rarr(rint(4, 6), 10, 99).join(' ') }),
  plain: [
    ['start', 'one pile, in no order'],
    ['choose', 'take the first paper as the mark'],
    ['split', 'lower ones before it, others behind'],
    ['one', 'a pile of one paper is in order'],
    ['done', 'every pile is in order: so is all'],
  ],
  play: (t, v) => {
    const a = wholes(v.marks, 0, 100, 3, 6)
    const P = t.array('papers', a, { label: 'the papers', index: false, dense: true })
    const fixed = new Set<number>()
    const paint = (lo: number, hi: number) => {
      P.clear()
      for (let k = 0; k < a.length; k++) if (fixed.has(k)) P.role(k, 'done')
        else if (k >= lo && k <= hi) P.role(k, 'window')
    }
    t.step('start', `${a.length} papers on one pile, in the order they were handed in.`)
    const sort = (lo: number, hi: number) => {
      if (lo > hi) return
      if (lo === hi) {
        const x = P.get(lo)
        fixed.add(lo)
        paint(0, -1)
        t.step('one', `The ${x} is alone in its pile. Nothing to do.`)
        return
      }
      const pivot = P.get(lo) as number
      paint(lo, hi)
      P.role(lo, 'pick')
      t.step('choose', `A pile of ${hi - lo + 1}. Split it at its first paper, the ${pivot}.`)
      let at = lo
      for (let k = lo + 1; k <= hi; k++) if ((P.get(k) as number) < pivot) P.cells.splice(at++, 0, P.remove(k))
      fixed.add(at)
      paint(lo, hi)
      P.role(at, 'pick')
      const n = at - lo
      t.step('split', `${n ? `${n} lower, in front.` : 'None is lower.'} ${hi - at ? `${hi - at} behind.` : 'None is behind.'} The ${pivot} never has to move again.`)
      sort(lo, at - 1)
      sort(at + 1, hi)
    }
    sort(0, a.length - 1)
    paint(0, -1)
    t.step('done', 'All papers are in order. The low ones and the high ones were never compared with each other again.')
  },
})

/** The same three people, asked two ways. */
const race = story({
  id: 'pl-cpp-alg-story-race',
  title: 'Who comes first?',
  blurb: 'Two sports, the same three people. Only the question to each pair is different.',
  legend: { compare: 'side by side', pick: 'first place' },
  inputs: [num('zoe', 'Zoe’s height in the high jump, in cm', 150, 100, 200)],
  random: () => ({ zoe: String(rint(12, 18) * 10) }),
  plain: [
    ['race', 'race: is a’s time shorter?'],
    ['jump', 'high jump: is a’s height greater?'],
    ['swap', '    yes: a goes before b'],
    ['keep', '    no: leave them as they are'],
    ['first', 'whoever nobody beats is first'],
  ],
  play: (t, v) => {
    const people = [['Om', 13, 140], ['Ali', 12, 160], ['Zoe', 11, whole(v.zoe, 100, 200, 'a height')]] as [string, number, number][]
    const G = t.grid('list', [people.map((p) => p[0]), people.map((p) => p[1])], { label: 'the list, first place on the left', rowLabels: ['who', 'result'] })
    const order = (col: 1 | 2, before: (a: number, b: number) => boolean, step: string, said: string) => {
      let row = people.map((p) => ({ who: p[0], of: p[col] }))
      const show = () => row.forEach((p, i) => {
        G.set(0, i, p.who)
        G.set(1, i, p.of)
      })
      show()
      G.clear()
      t.step(step, said)
      for (const [i, j] of [[0, 1], [1, 2], [0, 1]]) {
        const [a, b] = [row[j].of, row[i].of]
        G.clear()
        G.role(1, i, 'compare')
        G.role(1, j, 'compare')
        if (before(a, b)) {
          row = row.map((p, k) => (k === i ? row[j] : k === j ? row[i] : p))
          show()
          t.step('swap', `Is ${a} better than ${b}? Yes. ${row[i].who} goes before ${row[j].who}.`)
        } else t.step('keep', `Is ${a} better than ${b}? No. They stay as they are.`)
      }
      G.clear()
      G.role(0, 0, 'pick')
      t.step('first', `${row[0].who} is first.`)
    }
    order(1, (a, b) => a < b, 'race', 'The race. Better means: fewer seconds.')
    order(2, (a, b) => a > b, 'jump', 'The high jump, with the same people. Better means: more centimetres.')
  },
})

/** Higher or lower. */
const guess = story({
  id: 'pl-cpp-alg-story-guess',
  title: 'Higher or lower?',
  blurb: 'Fifteen numbers. Always ask about the one in the middle of what is left.',
  legend: { active: 'your question', dim: 'ruled out', pick: 'the number' },
  inputs: [num('secret', 'The secret number', 11, 1, 15)],
  random: () => ({ secret: String(rint(1, 15)) }),
  plain: [
    ['start', 'all numbers are possible'],
    ['ask', 'name the one in the middle'],
    ['higher', '    “higher”: it and all below are out'],
    ['lower', '    “lower”: it and all above are out'],
    ['found', '    “yes”: that is it'],
  ],
  play: (t, v) => {
    const secret = whole(v.secret, 1, 15, 'a number')
    const G = t.grid('numbers', [0, 1, 2].map((r) => [1, 2, 3, 4, 5].map((c) => r * 5 + c)), { label: 'what it can be', dense: true })
    let [lo, hi, asked] = [1, 15, 0]
    const paint = () => {
      G.clear()
      for (let x = 1; x <= 15; x++) if (x < lo || x > hi) G.role(Math.floor((x - 1) / 5), (x - 1) % 5, 'dim')
    }
    t.step('start', 'Someone thinks of a number from 1 to 15. You may ask.')
    for (;;) {
      const mid = (lo + hi) >> 1
      const at = [Math.floor((mid - 1) / 5), (mid - 1) % 5] as const
      asked++
      paint()
      G.role(...at, 'active')
      t.step('ask', `From ${lo} to ${hi}, ${mid} is in the middle. “Is it ${mid}?”`)
      if (mid === secret) {
        paint()
        G.role(...at, 'pick')
        t.step('found', `“Yes!” ${asked} question${asked === 1 ? '' : 's'} for 15 numbers. More than four are never needed.`)
        return
      }
      const up = secret > mid
      if (up) lo = mid + 1
      else hi = mid - 1
      paint()
      const left = hi - lo + 1
      t.step(up ? 'higher' : 'lower', `“${up ? 'Higher' : 'Lower'}.” Only ${left} number${left === 1 ? ' is' : 's are'} left.`)
    }
  },
})

/** Everybody moves at most once. */
const chairs = story({
  id: 'pl-cpp-alg-story-chairs',
  title: 'Close up, please',
  blurb: 'Some people leave a row of chairs. The others move up, each to the next free chair.',
  legend: { active: 'moves up', done: 'sits right', dim: 'empty' },
  inputs: [{ name: 'stay', label: 'Six people: 1 stays, 0 leaves', type: 'array', default: '1 0 1 0 0 1', maxLen: 6 }],
  random: () => ({ stay: Array.from({ length: 6 }, () => rint(0, 1)).join(' ') }),
  plain: [
    ['start', 'some people have left'],
    ['pass', 'an empty chair: walk past'],
    ['sit', 'a person: to the next free chair'],
    ['row', 'where does the row end now?'],
    ['carry', 'carry the empty chairs away'],
  ],
  play: (t, v) => {
    const stay = wholes(v.stay, 0, 1, 6, 6)
    const names = ['Om', 'Ali', 'Zoe', 'Raj', 'Mia', 'Ben'].map((n, i) => (stay[i] ? n : '–'))
    const C = t.array('chairs', names, { label: 'the row of chairs', index: false, dense: true })
    let free = 0
    const paint = () => {
      C.clear()
      for (let k = 0; k < free; k++) C.role(k, 'done')
    }
    t.step('start', `${stay.filter((x) => !x).length} of six people have left. The others want to sit together at the front.`)
    for (let i = 0; i < 6; i++) {
      const who = names[i]
      if (!stay[i]) {
        paint()
        t.step('pass', 'An empty chair. Remember nothing, just walk past.')
        continue
      }
      paint()
      if (i !== free) {
        C.set(free, who)
        C.set(i, '–')
      }
      C.role(free, 'active')
      t.step('sit', i === free ? `${who} sits right already.` : `${who} moves up to the next free chair. One move, and it is the last one for ${who}.`)
      free++
    }
    paint()
    for (let k = free; k < 6; k++) C.role(k, 'dim')
    t.step('row', free === 6 ? 'Nobody left, so the row ends where it did before.' : `The row of people ends after ${free}. There are still six chairs.`)
    while (C.length > free) C.remove(C.length - 1)
    t.step('carry', free === 6 ? 'There is no chair to carry away.' : 'Now the empty chairs are carried away, all at once.')
  },
})

/** Three questions to one roll of paper. */
const till = story({
  id: 'pl-cpp-alg-story-till',
  title: 'What does the till say?',
  blurb: 'Three questions in the evening. Each is one walk, with one thing remembered.',
  legend: { active: 'this sale', pick: 'the largest' },
  inputs: [{ name: 'sales', label: 'Sales (2 to 5 numbers)', type: 'array', default: '40 95 20 60', maxLen: 5 }],
  random: () => ({ sales: rarr(rint(3, 5), 1, 19).map((x) => x * 5).join(' ') }),
  plain: [
    ['ask', 'the shop is shut: read the roll'],
    ['sum', 'how much? add each sale'],
    ['largest', 'the largest? remember the best'],
    ['count', 'how many over 50? count them'],
  ],
  play: (t, v) => {
    const sales = wholes(v.sales, 0, 999, 2, 5)
    const R = t.array('roll', sales, { label: 'the roll, in rupees', index: false })
    const A = t.array('answers', ['?', '?', '?'], { label: 'sum, largest, over 50', index: false })
    t.step('ask', `${sales.length} sales today, and three questions.`)
    let sum = 0
    sales.forEach((s, i) => {
      sum += s
      R.clear()
      R.role(i, 'active')
      A.set(0, sum)
      t.step('sum', i ? `Add ${s}. So far ${sum}.` : `Begin with 0 and add ${s}.`)
    })
    const best = sales.indexOf(Math.max(...sales))
    R.clear()
    R.role(best, 'pick')
    A.set(1, sales[best])
    t.step('largest', `A second walk. It remembers one sale, the best so far, and ends with ${sales[best]}.`)
    const n = sales.filter((s) => s > 50).length
    R.clear()
    A.set(2, n)
    t.step('count', `A third walk, with a question to each: over 50? ${n} time${n === 1 ? '' : 's'} yes.`)
  },
})

export const stories: Algorithm[] = [piles, race, guess, chairs, till]
