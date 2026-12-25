import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf, typed } from '../own'

/* Special methods, before any code: “who are you?”, tickets in drawers, pieces of a cake, questions to a bus conductor. */

const names = story({
  id: 'pl-py-dun-story-names',
  title: 'Who are you?',
  blurb: 'A friend and an office ask the same question. They don’t want the same answer.',
  legend: { active: 'the answer', dim: 'not there' },
  inputs: [
    { name: 'a', label: 'Who asks', type: 'string', default: 'friend', hint: 'friend or office' },
    { name: 'n', label: 'Has a short name', type: 'string', default: 'yes', hint: 'yes or no' },
  ],
  random: () => ({ a: ['friend', 'office'][rint(0, 1)], n: ['yes', 'no'][rint(0, 1)] }),
  plain: [
    ['ask', 'someone asks: who are you?'],
    ['short', 'a friend: the short name will do'],
    ['none', '    there is no short name'],
    ['full', 'the full name, exact enough for a form'],
    ['done', 'which of the two can’t be missing?'],
  ],
  play: (t, v) => {
    const who = oneOf(v.a, ['friend', 'office'] as const)
    const has = oneOf(v.n, ['yes', 'no'] as const) === 'yes'
    const M = t.map('you', { label: 'what you can say' })
    M.set('short', has ? 'Pinky' : '—').set('full', 'Priya Rao, 7B')
    t.step('ask', who === 'friend' ? 'A friend asks. Friends like it short.' : 'The office asks. They must not mix you up with anybody.')
    if (who === 'friend') {
      M.mark('short', has ? 'active' : 'dim')
      t.step(has ? 'short' : 'none', has ? '“Pinky.” That is enough for a friend.' : 'You have no short name. So what now? Say nothing?')
    }
    if (who === 'office' || !has) {
      M.clear()
      M.mark('full', 'active')
      t.step('full', who === 'office' ? '“Priya Rao, class 7B.” Now it is clear who is meant.' : 'Better the full name than none: “Priya Rao, class 7B.”')
    }
    M.clear()
    t.step('done', 'The full name can stand in for the short one. The other way round it doesn’t work, so the full one comes first.')
  },
})

const ROWS: Record<number, number[]> = { 1: [4, 9], 2: [7], 3: [5, 12] }
const drawers = story({
  id: 'pl-py-dun-story-drawers',
  title: 'Has this seat been sold?',
  blurb: 'The sold tickets lie in drawers, one drawer for each row.',
  legend: { active: 'open now', compare: 'compared', found: 'the same seat', dim: 'stays shut' },
  inputs: [num('r', 'Row', 3, 1, 3), num('s', 'Seat', 12, 1, 12)],
  random: () => ({ r: String(rint(1, 3)), s: String([4, 5, 7, 9, 12][rint(0, 4)]) }),
  plain: [
    ['start', 'someone asks for a row and a seat'],
    ['open', 'the row says which drawer'],
    ['look', 'compare with each ticket in there'],
    ['same', '    the same row and seat: sold'],
    ['free', 'no such ticket in the drawer: free'],
  ],
  play: (t, v) => {
    const r = whole(v.r, 1, 3, 'a row')
    const s = whole(v.s, 1, 12, 'a seat')
    const G = t.grid('drawers', [1, 2, 3].map((k) => [ROWS[k][0], ROWS[k][1] ?? '']), { label: 'seats sold', rowLabels: ['row 1', 'row 2', 'row 3'] })
    t.step('start', `Row ${r}, seat ${s}. Is there a ticket for it already?`, { compared: 0 })
    const shut = () => [0, 1, 2].filter((k) => k !== r - 1).forEach((k) => G.role(k, 0, 'dim').role(k, 1, 'dim'))
    shut()
    t.step('open', `Only drawer ${r} can hold it. The other two stay shut.`, { compared: 0 })
    let n = 0
    for (const [i, x] of ROWS[r].entries()) {
      G.clear()
      shut()
      G.role(r - 1, i, x === s ? 'found' : 'compare')
      n++
      t.step(x === s ? 'same' : 'look', x === s ? `Seat ${x} is seat ${s}. Another piece of paper, but the same seat: sold.` : `Seat ${x} is not seat ${s}. Next one.`, { compared: n })
      if (x === s) return
    }
    G.clear()
    shut()
    t.step('free', `The drawer has no other ticket. The seat is free, and we compared only ${n} of 5.`, { compared: n })
  },
})

const lcm = (a: number, b: number) => {
  let x = a
  while (x % b) x += a
  return x
}
const cake = story({
  id: 'pl-py-dun-story-cake',
  title: 'A half and a third of a cake',
  blurb: 'Pieces of different size can’t be counted together. So cut again.',
  legend: { done: 'on the plate', window: 'added now' },
  inputs: [num('a', 'First piece: one of', 2, 2, 4), num('b', 'Second piece: one of', 3, 2, 4)],
  random: () => ({ a: String(rint(2, 4)), b: String(rint(2, 4)) }),
  plain: [
    ['start', 'two pieces of different cuts'],
    ['cut', 'cut the cake so that both fit'],
    ['first', 'lay down the first piece'],
    ['second', 'add the second one'],
    ['done', 'count: that is the sum'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 2, 4, 'a number')
    const b = whole(v.b, 2, 4, 'a number')
    const n = lcm(a, b)
    const C = t.array('cake', [''], { label: 'the cake', index: false, dense: true })
    t.step('start', `One piece of ${a}, and one piece of ${b}. How much is that together?`)
    while (C.length < n) C.push('')
    t.step('cut', `Cut the cake into ${n}. Now 1 of ${a} is ${n / a} small piece${n / a === 1 ? '' : 's'}, and 1 of ${b} is ${n / b}.`)
    for (let i = 0; i < n / a; i++) C.role(i, 'done')
    t.step('first', `The first piece: ${n / a} of ${n}.`)
    for (let i = n / a; i < n / a + n / b; i++) C.role(i, 'window')
    t.step('second', `And the second one: ${n / b} more.`)
    C.clear()
    const s = n / a + n / b
    for (let i = 0; i < s; i++) C.role(i, 'done')
    t.step('done', `${s} of ${n}${s === n ? ', the whole cake' : ''}. On paper you just write a plus sign. Somebody has to know what plus means for pieces of cake.`)
  },
})

const bus = story({
  id: 'pl-py-dun-story-bus',
  title: 'Ask the conductor',
  blurb: 'Nobody looks into the bus. You ask, and the conductor answers.',
  legend: { active: 'the answer now', dim: 'read out' },
  inputs: [{ name: 'p', label: 'Passengers, seat 0 first', type: 'string', default: 'Om Asha Ravi', hint: '2 to 4 names of up to 5 letters' }],
  random: () => ({ p: ['Om Asha Ravi', 'Zoya Om', 'Ravi Meena Asha Om'][rint(0, 2)] }),
  plain: [
    ['start', 'a bus and its conductor'],
    ['many', 'how many are there?'],
    ['seat', 'who sits in seat 1?'],
    ['next', 'read out all the names: the next one'],
    ['end', 'no one is left: “that was all”'],
  ],
  play: (t, v) => {
    const p = typed(v.p, /^[a-z]{1,5}(\s+[a-z]{1,5}){1,3}$/i, 'Type 2 to 4 names of up to 5 English letters.').split(/\s+/)
    const B = t.array('bus', p, { label: 'the bus' })
    t.step('start', 'How the names are kept is the conductor’s business. You only know the questions.')
    t.step('many', `“How many are there?” “${p.length}.”`)
    B.role(1, 'active')
    t.step('seat', `“Who sits in seat 1?” “${p[1]}.”`)
    p.forEach((x, i) => {
      B.clear()
      for (let k = 0; k < i; k++) B.role(k, 'dim')
      B.role(i, 'active')
      t.step('next', `“${i ? 'And the next one' : 'Read out the names, please'}?” “${x}.”`)
    })
    B.clear()
    for (let k = 0; k < p.length; k++) B.role(k, 'dim')
    t.step('end', '“And the next?” “That was all.” If the names are kept in another way tomorrow, your questions stay the same.')
  },
})

export const stories: Algorithm[] = [names, drawers, cake, bus]
