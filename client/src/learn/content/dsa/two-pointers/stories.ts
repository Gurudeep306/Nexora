import type { Algorithm } from '../../../engine/types'
import { scene } from '../fixed-scene'

/* Two pointers: one everyday scene for each lesson, shown before its algorithm. */

const boats = scene(
  'tp-boats',
  'Two to a boat, at most 100 kg',
  'A guide sends people across a river. The heaviest one still waiting decides each boat: can the lightest one come along?',
  { compare: 'heaviest and lightest waiting', dim: 'already across' },
  `
line up by weight
while someone is waiting
  heaviest + lightest ≤ 100?
    yes: both go                         // @both
    no: the heaviest goes alone          // @alone
everybody is across                      // @done`,
  (t) => {
    const w = [30, 40, 50, 60, 70, 90]
    const A = t.array('line', w, { label: 'people in line, lightest first (kg)' })
    const M = t.meter('boats', 'boats used')
    M.role = 'done'
    let lo = 0
    let hi = w.length - 1
    while (lo <= hi) {
      for (let i = 0; i < w.length; i++) A.role(i, i < lo || i > hi ? 'dim' : null)
      A.ptr('light', lo).ptr('heavy', hi)
      A.role(lo, 'compare').role(hi, 'compare')
      M.add()
      if (lo === hi) {
        t.step('alone', `Only the one with ${w[lo]} kg is left. Boat ${M.value}.`, { boat: M.value })
        lo++
      } else if (w[lo] + w[hi] <= 100) {
        t.step('both', `${w[hi]} + ${w[lo]} = ${w[hi] + w[lo]}. They fit, so both take boat ${M.value}. Both fingers move.`, { boat: M.value })
        lo++
        hi--
      } else {
        t.step('alone', `${w[hi]} + ${w[lo]} = ${w[hi] + w[lo]}. Too heavy, even with the lightest. So ${w[hi]} fits with nobody and goes alone in boat ${M.value}.`, { boat: M.value })
        hi--
      }
    }
    A.clear().ptr('light', null).ptr('heavy', null)
    for (let i = 0; i < w.length; i++) A.role(i, 'dim')
    t.step('done', `${M.value} boats. Each decision settled at least one person for good, so six people took at most six looks.`, { boat: M.value })
  },
)

const photos = scene(
  'tp-photos',
  'Remove the blurred photos without a second album',
  'One finger looks at every photo. The other waits at the next free place. Good photos are copied forward, and the rest is cut off at the end.',
  { active: 'photo looked at', done: 'kept', compare: 'next free place', dim: 'left over' },
  `
w ← first place
for each photo, from left to right
  blurred? do nothing                    // @skip
  good? put it at w, move w              // @keep
cut the album after w                    // @cut`,
  (t) => {
    const p = ['A', 'x', 'B', 'x', 'x', 'C', 'D']
    const A = t.array('album', p, { label: 'album (x = blurred)' })
    let w = 0
    for (let r = 0; r < p.length; r++) {
      const v = A.get(r) as string
      A.ptr('look', r).ptr('free', w)
      A.clear()
      for (let i = 0; i < w; i++) A.role(i, 'done')
      A.role(r, 'active')
      if (v === 'x') t.step('skip', `Place ${r} is blurred. Step over it. The free place stays at ${w}.`, { look: r, free: w })
      else {
        A.set(w, v)
        A.role(r, null).role(w, 'active')
        t.step('keep', r === w ? `${v} is good and already in the right place.` : `${v} is good. Copy it to place ${w}. Nothing had to be shifted.`, { look: r, free: w + 1 })
        w++
      }
    }
    A.clear().ptr('look', null).ptr('free', w)
    for (let i = 0; i < p.length; i++) A.role(i, i < w ? 'done' : 'dim')
    t.step('cut', `The first ${w} places are the clean album, in the old order. What stands behind them is left over and is cut off.`, { free: w })
  },
)

const radio = scene(
  'tp-radio',
  'Fill exactly ten minutes with two songs',
  'The songs are sorted by length. Start with the shortest and the longest, and let each sum say which one is useless.',
  { compare: 'the two songs tried', dim: 'cannot be part of it', found: 'exactly 10 minutes' },
  `
shortest and longest song
  too long: the long one is useless      // @long
  too short: the short one is useless    // @short
  exactly 10: play them                  // @found`,
  (t) => {
    const s = [1, 2, 3, 4, 6, 7, 11]
    const A = t.array('songs', s, { label: 'song lengths in minutes, sorted' })
    let lo = 0
    let hi = s.length - 1
    let looks = 0
    while (lo < hi) {
      const sum = s[lo] + s[hi]
      looks++
      A.clear()
      for (let i = 0; i < s.length; i++) if (i < lo || i > hi) A.role(i, 'dim')
      A.ptr('short', lo).ptr('long', hi)
      A.role(lo, 'compare').role(hi, 'compare')
      if (sum === 10) {
        A.role(lo, 'found').role(hi, 'found')
        t.step('found', `${s[lo]} + ${s[hi]} = 10. Found after ${looks} sums. All pairs together would have been ${(s.length * (s.length - 1)) / 2}.`, { sum, looks })
        return
      }
      if (sum > 10) {
        t.step('long', `${s[lo]} + ${s[hi]} = ${sum}. Too long. ${s[hi]} is too long even beside the shortest song, so it fits with none.`, { sum, looks })
        hi--
      } else {
        t.step('short', `${s[lo]} + ${s[hi]} = ${sum}. Too short. ${s[lo]} is too short even beside the longest one left, so it fits with none.`, { sum, looks })
        lo++
      }
    }
  },
)

const thali = scene(
  'tp-thali',
  'Three dishes for exactly ₹100',
  'Choose the first dish, and what is left is a problem you know already: two dishes for the rest of the money.',
  { active: 'first dish, fixed', compare: 'the two others', dim: 'not in play', found: 'exactly ₹100' },
  `
for each first dish
  money left ← 100 − its price           // @fix
  find two dishes for the rest:
    too dear: move the right finger      // @dear
    too cheap: move the left finger      // @cheap
    exact: a meal                        // @hit`,
  (t) => {
    const p = [10, 15, 25, 30, 45, 60]
    const A = t.array('menu', p, { label: 'menu, sorted by price (₹)' })
    let meals = 0
    for (let i = 0; i < p.length - 2 && p[i] + p[i + 1] + p[i + 2] <= 100; i++) {
      const rest = 100 - p[i]
      let lo = i + 1
      let hi = p.length - 1
      const paint = () => {
        A.clear()
        for (let k = 0; k < p.length; k++) if (k !== i && (k < lo || k > hi)) A.role(k, 'dim')
        A.role(i, 'active')
      }
      A.ptr('left', null).ptr('right', null)
      paint()
      t.step('fix', `First dish: ₹${p[i]}. That leaves ₹${rest} for two dishes further right.`, { rest, meals })
      while (lo < hi) {
        paint()
        A.ptr('left', lo).ptr('right', hi)
        const s = p[lo] + p[hi]
        A.role(lo, 'compare').role(hi, 'compare')
        if (s === rest) {
          meals++
          A.role(lo, 'found').role(hi, 'found')
          t.step('hit', `${p[lo]} + ${p[hi]} = ${rest}. Meal ${meals}: ${p[i]}, ${p[lo]} and ${p[hi]}.`, { rest, meals })
          lo++
          hi--
        } else if (s > rest) {
          t.step('dear', `${p[lo]} + ${p[hi]} = ${s}, more than ${rest}. Take a cheaper right one.`, { rest, meals })
          hi--
        } else {
          t.step('cheap', `${p[lo]} + ${p[hi]} = ${s}, less than ${rest}. Take a dearer left one.`, { rest, meals })
          lo++
        }
      }
    }
    A.clear().ptr('left', null).ptr('right', null)
    t.step('fix', `${meals} meals. With any other first dish even the cheapest three cost more than ₹100. Three loops would have tried all 20 triples.`, { meals })
  },
)

const triage = scene(
  'tp-triage',
  'The waiting room: urgent, normal, can wait',
  'Eight patients in a row of chairs. A nurse walks along once and puts urgent ones (1) in front and those who can wait (3) at the back.',
  { active: 'patient looked at', done: 'in the right group' },
  `
front group and back group are empty
while there are patients not looked at
  1 urgent: swap to the front group      // @front
  2 normal: stays here                   // @stay
  3 can wait: swap to the back group     // @back
three groups                             // @done`,
  (t) => {
    const a = [2, 3, 1, 2, 3, 1, 1, 2]
    const A = t.array('chairs', a, { label: 'chairs (1 urgent, 2 normal, 3 can wait)' })
    let lo = 0
    let mid = 0
    let hi = a.length - 1
    const paint = () => {
      A.clear()
      for (let i = 0; i < a.length; i++) if (i < mid || i > hi) A.role(i, 'done')
    }
    while (mid <= hi) {
      const v = A.get(mid)
      paint()
      A.role(mid, 'active').ptr('nurse', mid).ptr('front', lo).ptr('back', hi)
      if (v === 1) {
        t.step('front', `Chair ${mid} is urgent. Swap with chair ${lo}, the end of the front group, and walk on.`, { front: lo, back: hi })
        A.swap(lo++, mid++)
      } else if (v === 2) {
        t.step('stay', `Chair ${mid} is normal. The middle is the right place, so walk on.`, { front: lo, back: hi })
        mid++
      } else {
        t.step('back', `Chair ${mid} can wait. Swap with chair ${hi}. The nurse stays, because nobody has looked at the person who came from there.`, { front: lo, back: hi })
        A.swap(mid, hi--)
      }
    }
    paint()
    A.ptr('nurse', null).ptr('front', null).ptr('back', null)
    t.step('done', 'Three groups after one walk. Each patient was looked at once, and no second room was needed.')
  },
)

const board = scene(
  'tp-board',
  'One departure board from two railway lines',
  'Each line has its own timetable, already in order. The next train on the board is always at the front of one of the two lists.',
  { compare: 'the two fronts', active: 'written on the board', dim: 'already on the board' },
  `
while both lists have a train
  compare the two fronts
  write the earlier one, move on         // @take
one list is empty: copy the other        // @copy
the board is in order                    // @done`,
  (t) => {
    const a = ['7:10', '7:40', '8:05']
    const b = ['7:15', '7:20', '8:30', '9:00']
    const mins = (s: string) => Number(s.split(':')[0]) * 60 + Number(s.split(':')[1])
    const A = t.array('north', a, { label: 'north line' })
    const B = t.array('south', b, { label: 'south line' })
    const O = t.array('board', Array(7).fill(''), { label: 'the board' })
    let i = 0
    let j = 0
    const paint = () => {
      A.clear()
      B.clear()
      O.clear()
      for (let k = 0; k < i; k++) A.role(k, 'dim')
      for (let k = 0; k < j; k++) B.role(k, 'dim')
    }
    while (i < a.length && j < b.length) {
      paint()
      A.role(i, 'compare')
      B.role(j, 'compare')
      const k = i + j
      const north = mins(a[i]) <= mins(b[j])
      O.set(k, north ? a[i] : b[j])
      O.role(k, 'active')
      t.step('take', `Fronts: ${a[i]} and ${b[j]}. ${north ? a[i] : b[j]} leaves first, so it goes on the board. Nothing behind a front can be earlier.`, { compared: k + 1 })
      if (north) i++
      else j++
    }
    while (i < a.length || j < b.length) {
      const k = i + j
      const v = i < a.length ? a[i++] : b[j++]
      O.set(k, v)
      paint()
      O.role(k, 'active')
      t.step('copy', `The other line has no more trains. ${v} is simply copied.`)
    }
    paint()
    t.step('done', 'Seven trains in order after five comparisons. Neither timetable was sorted again.')
  },
)

const rain = scene(
  'tp-rain',
  'How deep is the water above each roof?',
  'Rain falls on a row of houses. Stand on one roof and look left and right: the lower of the two highest walls decides the water.',
  { active: 'the roof we stand on', compare: 'highest on each side', write: 'water depth' },
  `
for each roof
  highest on the left, itself included
  highest on the right, itself included  // @look
  depth ← lower of the two − roof        // @depth
add the depths                           // @done`,
  (t) => {
    const h = [3, 1, 2, 0, 4, 1, 2]
    const A = t.array('roofs', h, { label: 'height of each roof', bars: true })
    const W = t.array('water', h.map(() => ''), { label: 'depth of the water above it' })
    let sum = 0
    h.forEach((x, i) => {
      const l = Math.max(...h.slice(0, i + 1))
      const r = Math.max(...h.slice(i))
      const li = h.indexOf(l)
      const ri = h.lastIndexOf(r)
      const d = Math.min(l, r) - x
      A.clear()
      W.clear()
      A.role(i, 'active')
      if (li !== i) A.role(li, 'compare')
      if (ri !== i && ri !== li) A.role(ri, 'compare')
      W.set(i, d)
      sum += d
      t.step('depth', `Roof ${i} has height ${x}. Highest on the left ${l}, on the right ${r}. The water runs over at ${Math.min(l, r)}, so its depth is ${Math.min(l, r)} − ${x} = ${d}.`, { left: l, right: r, sum })
    })
    A.clear()
    W.clear()
    t.step('done', `Together ${sum}. But every roof looked at the whole street, which is n × n steps. Two fingers will do it in one walk.`, { sum })
  },
)

export const stories: Algorithm[] = [boats, photos, radio, thali, triage, board, rain]
