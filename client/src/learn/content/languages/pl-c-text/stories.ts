import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Text in C, before any code: the everyday problem of each page, played out. */

const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]
const letters = (v: unknown, d: string, max: number) => String(v ?? '').replace(/[^A-Za-z]/g, '').slice(0, max) || d
const s = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

/** end: a train in the dark, with a lamp on its last coach. */
const train = story({
  id: 'pl-c-txt-story-train',
  title: 'A train in the dark',
  blurb: 'Nobody told you how long it is. Only the lamp at its end can say that it is over.',
  legend: { active: 'passing now', done: 'counted', found: 'the lamp', dim: 'not part of it' },
  inputs: [num('n', 'Coaches', 3, 0, 5)],
  random: () => ({ n: String(rint(1, 5)) }),
  plain: [
    ['start', 'nothing counted yet'],
    ['look', 'look at what passes now'],
    ['coach', '    no lamp: count it, wait for the next'],
    ['lamp', '    the lamp: the train is over'],
    ['done', 'say how many you counted'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 5, 'a number of coaches')
    const T = t.array('track', [...Array.from({ length: n }, () => 'coach'), 'lamp', ...Array.from({ length: 5 - n }, () => 'dark')], { label: 'what passes you', index: false })
    const paint = (seen: number) => {
      T.clear()
      for (let k = 0; k < seen; k++) T.role(k, 'done')
    }
    t.step('start', 'You hear a train. How long is it? Nobody has told you.', { counted: 0 })
    for (let i = 0; i < n; i++) {
      paint(i)
      T.role(i, 'active')
      t.step('look', 'Something passes. Does it carry a lamp?', { counted: i })
      t.step('coach', `No lamp. That makes ${s(i + 1, 'coach', 'coaches')}. More must follow.`, { counted: i + 1 })
    }
    paint(n)
    T.role(n, 'found')
    t.step('lamp', 'Here is the lamp. Whatever is on the track behind it is not this train.', { counted: n })
    paint(n)
    for (let k = n + 1; k <= 5; k++) T.role(k, 'dim')
    t.step('done', n ? `${s(n, 'coach', 'coaches')}. The lamp told you when to stop, and it is not a coach itself.` : 'Only a lamp, and no coach. Even a train of length 0 has an end you can see.', { counted: n })
  },
})

/** copy: a pot that knows nothing about the cup. */
const tea = story({
  id: 'pl-c-txt-story-tea',
  title: 'A big pot and a small cup',
  blurb: 'The pot never says stop. Whoever pours has to know the size of the cup.',
  legend: { write: 'poured now', done: 'in the cup' },
  inputs: [num('pot', 'Spoons of tea in the pot', 6, 1, 9), num('cup', 'Spoons the cup holds', 4, 2, 6)],
  random: () => ({ pot: String(rint(2, 9)), cup: String(rint(2, 6)) }),
  plain: [
    ['start', 'look at the cup before you pour'],
    ['pour', 'pour one spoon, if there is room'],
    ['full', 'cup full: stop, and see what is left'],
    ['fits', 'pot empty: everything fitted'],
  ],
  play: (t, v) => {
    const pot = whole(v.pot, 1, 9, 'spoons of tea')
    const cup = whole(v.cup, 2, 6, 'a cup size')
    const P = t.array('pot', [pot], { label: 'in the pot', index: false })
    const C = t.array('cup', Array.from({ length: cup }, () => ''), { label: `the cup, room for ${cup}`, index: false })
    t.step('start', `The cup holds ${cup}. The pot does not know that. You do, because you looked.`)
    const fits = Math.min(pot, cup)
    for (let i = 0; i < fits; i++) {
      C.clear()
      for (let k = 0; k < i; k++) C.role(k, 'done')
      C.set(i, 'tea')
      C.role(i, 'write')
      P.set(0, pot - i - 1)
      t.step('pour', `There was room, so pour. ${s(i + 1, 'spoon')} in the cup.`)
    }
    C.clear()
    for (let k = 0; k < fits; k++) C.role(k, 'done')
    if (pot > cup) t.step('full', `The cup is full. Stop here: ${s(pot - cup, 'spoon')} did not fit. One more, and it runs over the table.`)
    else t.step('fits', `The pot is empty, and nothing was spilled. You could know that before: ${pot} is not more than ${cup}.`)
  },
})

/** compare: two shops, one name. */
const shops = story({
  id: 'pl-c-txt-story-shops',
  title: 'Two shops: the same one, or the same name?',
  blurb: 'Two different questions, and two different ways to answer them.',
  legend: { compare: 'compared now', done: 'the same', removed: 'different' },
  inputs: [
    { name: 'a', label: 'Sign of the first shop', type: 'string', default: 'Laxmi', hint: 'at most 7 letters' },
    { name: 'b', label: 'Sign of the second shop', type: 'string', default: 'Laxmi', hint: 'at most 7 letters' },
  ],
  random: () => {
    const [a, b] = pick([['Laxmi', 'Laxmi'], ['Laxmi', 'Lata'], ['Anand', 'Anand'], ['Om', 'Omkar'], ['Raj', 'Ram']])
    return { a, b }
  },
  plain: [
    ['start', 'two shops, each with a sign'],
    ['street', 'the same shop? compare the addresses'],
    ['letter', 'the same name? compare letter by letter'],
    ['differ', '    a difference: two names'],
    ['same', 'both signs end together: one name'],
  ],
  play: (t, v) => {
    const a = letters(v.a, 'Laxmi', 7)
    const b = letters(v.b, 'Laxmi', 7)
    const S = t.array('street', ['3 Lake Road', '8 Hill Road'], { label: 'the addresses', index: false })
    const A = t.array('a', [...a], { label: 'sign in Lake Road', dense: true, index: false })
    const B = t.array('b', [...b], { label: 'sign in Hill Road', dense: true, index: false })
    t.step('start', 'Two shops. A letter came for one of them. Is it one shop or two?')
    S.role(0, 'compare').role(1, 'compare')
    t.step('street', 'The addresses differ, so these are two shops. That took one look, and nobody read a sign.')
    S.clear()
    const same = (n: number) => {
      A.clear()
      B.clear()
      for (let k = 0; k < n; k++) {
        A.role(k, 'done')
        B.role(k, 'done')
      }
    }
    let i = 0
    while (i < a.length && i < b.length && a[i] === b[i]) {
      same(i)
      A.role(i, 'compare')
      B.role(i, 'compare')
      t.step('letter', `Letter ${i + 1}: ${a[i]} and ${b[i]}. The same, so read on.`)
      i++
    }
    same(i)
    if (i === a.length && i === b.length) {
      t.step('same', `Both signs end here. The same name, ${a}, on two different shops. Both answers are right.`)
      return
    }
    if (i < a.length) A.role(i, 'removed')
    if (i < b.length) B.role(i, 'removed')
    t.step('differ', i < a.length && i < b.length ? `Letter ${i + 1}: ${a[i]} and ${b[i]}. Different, so the names are too. The rest need not be read.` : `One sign ends, the other goes on. So the names are different.`)
  },
})

/** ctype: one quick question for each thing that comes in. */
const post = story({
  id: 'pl-c-txt-story-post',
  title: 'Sorting the post',
  blurb: 'The same short questions for every item, in the same order.',
  legend: { active: 'on the scale', done: 'sorted', write: 'one more in this tray' },
  inputs: [{ name: 'g', label: 'Weights in grams (2 to 6 numbers)', type: 'array', default: '20 800 45 3000', maxLen: 6 }],
  random: () => ({ g: rarr(rint(3, 5), 1, 9).map((x, i) => (i % 2 ? x * 400 : x * 10)).join(' ') }),
  plain: [
    ['start', 'three empty trays'],
    ['letter', 'up to 50 g? the tray for letters'],
    ['parcel', 'else up to 2000 g? the tray for parcels'],
    ['heavy', 'else: the counter for heavy things'],
    ['done', 'nothing left: every item has one place'],
  ],
  play: (t, v) => {
    const g = wholes(v.g, 1, 9000, 2, 6)
    const I = t.array('in', g, { label: 'came in today, in grams', index: false })
    const n = [0, 0, 0]
    const T = t.grid('trays', [[...n]], { label: 'the trays', colLabels: ['letters', 'parcels', 'heavy'] })
    t.step('start', `${g.length} items, and three trays. One look at a time.`)
    g.forEach((x, i) => {
      const k = x <= 50 ? 0 : x <= 2000 ? 1 : 2
      I.clear()
      for (let m = 0; m < i; m++) I.role(m, 'done')
      I.role(i, 'active')
      T.clear()
      T.set(0, k, ++n[k])
      T.role(0, k, 'write')
      t.step(['letter', 'parcel', 'heavy'][k], [`${x} g. Up to 50? Yes: a letter. No other question is needed.`, `${x} g. Up to 50? No. Up to 2000? Yes: a parcel.`, `${x} g. Two times no, so it goes to the counter for heavy things.`][k])
    })
    I.clear()
    T.clear()
    for (let m = 0; m < g.length; m++) I.role(m, 'done')
    t.step('done', `${n[0]} + ${n[1]} + ${n[2]} is ${g.length}. Each item went into exactly one tray.`)
  },
})

/** tokens: one ribbon, cut at its dots. */
const ribbon = story({
  id: 'pl-c-txt-story-ribbon',
  title: 'Cutting a ribbon at its dots',
  blurb: 'Each cut gives one piece. No dot survives, and neither does the long ribbon.',
  legend: { active: 'the piece just cut', removed: 'cut here', done: 'cut before' },
  inputs: [{ name: 'w', label: 'Width of each piece, in hands (1 to 4 numbers)', type: 'array', default: '2 1 3', maxLen: 4 }],
  random: () => ({ w: rarr(rint(2, 3), 1, 3).join(' ') }),
  plain: [
    ['start', 'one long ribbon, with dots on it'],
    ['cut', 'cut at the next dot: one piece more'],
    ['last', 'no dot left: the rest is the last piece'],
    ['done', 'look for the long ribbon'],
  ],
  play: (t, v) => {
    const w = wholes(v.w, 1, 3, 1, 4)
    const all = w.flatMap((n, i) => [...Array.from({ length: n }, () => '═'), ...(i < w.length - 1 ? ['●'] : [])])
    const R = t.array('ribbon', all, { label: 'the ribbon', dense: true, index: false })
    t.step('start', `One ribbon with ${s(w.length - 1, 'dot')} on it.`, { pieces: 0 })
    let at = 0
    const cuts: number[] = []
    w.forEach((n, i) => {
      R.clear()
      for (let k = 0; k < at; k++) if (!cuts.includes(k)) R.role(k, 'done')
      for (let k = at; k < at + n; k++) R.role(k, 'active')
      if (i < w.length - 1) {
        R.set(at + n, '✂')
        R.role(at + n, 'removed')
        cuts.push(at + n)
        t.step('cut', `Cut at the dot. A piece of ${s(n, 'hand')} is free, and you know where to go on.`, { pieces: i + 1 })
      } else t.step('last', `No dot follows. What is left, ${s(n, 'hand')}, is the last piece.`, { pieces: i + 1 })
      at += n + 1
    })
    R.clear()
    t.step('done', w.length > 1 ? `${w.length} pieces. The dots are gone, and so is the long ribbon. If you still needed it, you had to copy it first.` : 'No dot, so no cut. The ribbon is one piece, as before.', { pieces: w.length })
  },
})

export const stories: Algorithm[] = [train, tea, shops, post, ribbon]
