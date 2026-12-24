import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Iterating, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const NAMES = ['Asha', 'Ravi', 'Meena', 'Dev', 'Zoya']

/** "Next, please!", until nobody comes. */
const doctor = story({
  id: 'pl-it-story-doctor',
  title: '“Next, please!”',
  blurb: 'The doctor can’t see the waiting room. One call at a time tells everything.',
  legend: { active: 'with the doctor' },
  inputs: [num('people', 'People in the waiting room', 3, 0, 5)],
  random: () => ({ people: String(rint(0, 5)) }),
  plain: [
    ['start', 'the door is shut: nobody knows how many wait'],
    ['comes', 'call “next, please”: someone comes'],
    ['nobody', 'call “next, please”: nobody comes, so go home'],
  ],
  play: (t, v) => {
    const n = whole(v.people, 0, 5, 'a number of people')
    const Q = t.array('room', NAMES.slice(0, n), { label: 'waiting (the doctor can’t see this)', index: false })
    const D = t.array('doctor', [], { label: 'with the doctor', capacity: 1, index: false })
    t.step('start', 'The doctor doesn’t know how many are waiting. Perhaps nobody.', { calls: 0 })
    for (let k = 0; k < n; k++) {
      Q.remove(0)
      if (D.length) D.set(0, NAMES[k])
      else D.push(NAMES[k])
      D.role(0, 'active')
      t.step('comes', `“Next, please!” ${NAMES[k]} comes in. Is anyone else waiting? Only the next call can tell.`, { calls: k + 1 })
    }
    if (D.length) D.remove(0)
    D.clear()
    t.step('nobody', `“Next, please!” Nobody comes. ${n ? `${n} ${n === 1 ? 'person' : 'people'}, ${n + 1} calls: the last one said that it was over.` : 'One call was enough to know that the room is empty.'}`, { calls: n + 1 })
  },
})

/** Two sheets: staple first, or sort one of them alone? */
const staple = story({
  id: 'pl-it-story-staple',
  title: 'Who has which mark?',
  blurb: 'Two sheets in the same order. Put one of them in order, and see what becomes of the other.',
  legend: { window: 'tied together', removed: 'wrong mark', done: 'right' },
  inputs: [
    { name: 'marks', label: 'Marks of ravi, asha and meena', type: 'array', default: '78 91 85', maxLen: 3 },
    num('tie', '1 = staple each name to its mark first, 0 = don’t', 0, 0, 1),
  ],
  random: () => ({ marks: rarr(3, 40, 99).join(' '), tie: String(rint(0, 1)) }),
  plain: [
    ['start', 'names on one sheet, marks on another'],
    ['tie', 'staple each name to its mark'],
    ['sort', 'put the marks in order, best first'],
    ['done', 'does each name still have its own mark?'],
  ],
  play: (t, v) => {
    const marks = wholes(v.marks, 0, 100, 3, 3)
    const tie = whole(v.tie, 0, 1, 'a choice') === 1
    const names = ['ravi', 'asha', 'meena']
    const own = new Map(names.map((n, i) => [n, marks[i]]))
    const G = t.grid('sheets', [names, marks], { label: 'the two sheets', rowLabels: ['name', 'mark'] })
    t.step('start', `The first name belongs to the first mark: ravi has ${marks[0]}.`)
    if (tie) {
      for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) G.role(r, c, 'window')
      t.step('tie', 'Staple each name to its mark. From now on, the two can only move together.')
      G.clear()
    }
    const order = [0, 1, 2].sort((a, b) => marks[b] - marks[a] || a - b)
    order.forEach((from, c) => {
      G.set(1, c, marks[from])
      if (tie) G.set(0, c, names[from])
    })
    t.step('sort', tie ? 'Best mark first. Each name travels with its mark.' : 'Best mark first. Nobody told the names to move.')
    let wrong = 0
    for (let c = 0; c < 3; c++) {
      const bad = own.get(String(G.rows[0][c])) !== G.rows[1][c]
      if (bad) wrong++
      G.role(1, c, bad ? 'dim' : 'done')
    }
    const c = [0, 1, 2].find((k) => own.get(String(G.rows[0][k])) !== G.rows[1][k])
    if (c !== undefined) G.role(1, c, 'removed')
    const who = c === undefined ? '' : String(G.rows[0][c])
    t.step('done', c !== undefined ? `Now it says that ${who} has ${G.rows[1][c]}. It was ${own.get(who)}. ${wrong} of 3 names have a wrong mark, and nothing on the sheets shows it.` : tie ? `${G.rows[0][0]} is first with ${G.rows[1][0]}, and everyone has their own mark.` : 'The marks were in order already, so nothing went wrong. That was luck.')
  },
})

/** A sale: three stations for every price. */
const sale = story({
  id: 'pl-it-story-sale',
  title: 'Three people at the sale',
  blurb: 'One lets things through, one writes new tags, one adds up. Each does a single job.',
  legend: { active: 'in the hand', removed: 'not in the sale', new: 'a new tag' },
  inputs: [{ name: 'prices', label: 'Prices (2 to 5 numbers)', type: 'array', default: '250 80 100', maxLen: 5 }],
  random: () => ({ prices: Array.from({ length: rint(3, 5) }, () => rint(4, 30) * 10).join(' ') }),
  plain: [
    ['start', 'the old prices, and a sum of 0'],
    ['out', 'first person: below 100, not in the sale'],
    ['in', 'first person: 100 or more, let it through'],
    ['tag', 'second person: write a tag, 10 less'],
    ['add', 'third person: add the new price to the sum'],
    ['done', 'nothing left: say the sum'],
  ],
  play: (t, v) => {
    const prices = wholes(v.prices, 1, 999, 2, 5)
    const P = t.array('old', prices, { label: 'old prices', index: false })
    const N = t.array('new', [], { label: 'new tags', index: false })
    let sum = 0
    t.step('start', `${prices.length} things. Only those that cost 100 or more are in the sale.`, { sum })
    prices.forEach((p, k) => {
      P.role(k, p >= 100 ? 'active' : 'removed')
      N.clear()
      if (p < 100) {
        t.step('out', `${p} is below 100. The other two people never see it.`, { sum })
        P.role(k, 'dim')
        return
      }
      t.step('in', `${p} is 100 or more. On to the second person.`, { sum })
      N.push(p - 10)
      N.role(N.length - 1, 'new')
      t.step('tag', `10 less: a new tag with ${p - 10}. The old tag stays as it was.`, { sum })
      sum += p - 10
      t.step('add', `The sum grows to ${sum}.`, { sum })
      P.role(k, null)
    })
    N.clear()
    P.clear()
    t.step('done', N.length ? `${N.length} new tag${N.length === 1 ? '' : 's'}, and together ${sum}.` : 'Nothing was in the sale. No tag was written, and the sum is still the 0 it began with.', { sum })
  },
})

/** Try numbers one at a time until one reads the same from both ends. */
const mirror = story({
  id: 'pl-it-story-mirror',
  title: 'The first mirror number',
  blurb: 'Nobody knows how far you must go. So never prepare more than one number.',
  legend: { compare: 'the two ends', found: 'the same from both ends' },
  inputs: [num('above', 'Above which number?', 99, 9, 990)],
  random: () => ({ above: String([99, 135, 250, 57, 996 - 10 * rint(1, 9)][rint(0, 4)]) }),
  plain: [
    ['start', 'no number is written down yet'],
    ['no', 'take the next number: the ends differ'],
    ['yes', 'take the next number: the ends agree, stop'],
  ],
  play: (t, v) => {
    const above = whole(v.above, 9, 990)
    const A = t.array('digits', [...String(above + 1)].map(() => ''), { label: 'the number you try', index: false })
    t.step('start', `Which is the first number above ${above} that reads the same from both ends? It could be near or far.`, { tried: 0 })
    for (let x = above + 1, tried = 1; ; x++, tried++) {
      const d = [...String(x)]
      while (A.length < d.length) A.push('')
      d.forEach((c, k) => A.set(k, Number(c)))
      A.clear()
      const end = d.length - 1
      const same = d[0] === d[end]
      A.role(0, same ? 'found' : 'compare')
      A.role(end, same ? 'found' : 'compare')
      if (same) {
        t.step('yes', `${x}: ${d[0]} and ${d[end]} agree${d.length === 3 ? ', and the middle is its own mirror' : ''}. Stop. You tried ${tried} number${tried === 1 ? '' : 's'}, and nobody ever thought of ${x + 1}.`, { tried })
        return
      }
      t.step('no', `${x}: ${d[0]} and ${d[end]} differ. Forget it, take the next.`, { tried })
    }
  },
})

/** One number for every nod; two are kept in mind. */
const friend = story({
  id: 'pl-it-story-friend',
  title: 'One number for every nod',
  blurb: 'Your friend keeps two numbers in mind, and says one of them each time you nod.',
  legend: { active: 'said now' },
  inputs: [num('nods', 'How often do you nod?', 5, 0, 8)],
  random: () => ({ nods: String(rint(3, 8)) }),
  plain: [
    ['start', 'keep 0 and 1 in mind, and wait'],
    ['say', 'a nod: say the first number'],
    ['ready', 'the second moves up, their sum comes behind it; wait'],
    ['done', 'no more nods: nothing more happens'],
  ],
  play: (t, v) => {
    const nods = whole(v.nods, 0, 8, 'a number of nods')
    const M = t.array('mind', [0, 1], { label: 'kept in mind', index: false })
    const S = t.array('said', [], { label: 'said aloud', index: false, dense: true })
    let a = 0
    let b = 1
    t.step('start', 'Two numbers in mind, and nothing is said yet. Your friend waits for you.', { nods: 0 })
    for (let k = 1; k <= nods; k++) {
      S.clear()
      S.push(a)
      S.role(k - 1, 'active')
      M.clear()
      t.step('say', `You nod. Your friend says ${a}.`, { nods: k })
      const sum = a + b
      a = b
      b = sum
      M.set(0, a)
      M.set(1, b)
      S.clear()
      t.step('ready', `Now ${a} and ${b} are in mind. And your friend waits again.`, { nods: k })
    }
    t.step('done', nods ? `${nods} nod${nods === 1 ? '' : 's'}, ${nods} number${nods === 1 ? '' : 's'}. There would always be one more, but nobody asks for it.` : 'You never nodded, so not one number was said. The endless row costs nothing.', { nods })
  },
})

export const stories: Algorithm[] = [doctor, staple, sale, mirror, friend]
