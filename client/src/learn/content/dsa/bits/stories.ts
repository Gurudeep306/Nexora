import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, sup, whole } from '../story'

/* Bit manipulation — animations of where the idea is used. */

const bitsOf = (x: number, w: number) => Array.from({ length: w }, (_, i) => (x >> (w - 1 - i)) & 1)

/* ───────────────────────── A lost disk ───────────────────────── */

export const bitRaid: Algorithm = {
  id: 'bit-raid',
  story: true,
  title: 'A disk dies, and XOR brings its data back',
  blurb: 'A spare disk stores the XOR of the others. When one disk is lost, XOR of all that is left is exactly what it held.',
  legend: { write: 'just worked out', removed: 'lost', window: 'back again' },
  inputs: [
    { name: 'a', label: 'Disk A (0 to 15)', type: 'number', default: '13', min: 0, max: 15 },
    { name: 'b', label: 'Disk B (0 to 15)', type: 'number', default: '6', min: 0, max: 15 },
    { name: 'c', label: 'Disk C (0 to 15)', type: 'number', default: '3', min: 0, max: 15 },
  ],
  random: () => ({ a: String(rint(0, 15)), b: String(rint(0, 15)), c: String(rint(0, 15)) }),
  code: {
    pseudo: `
three disks with data                  // @start
spare ← A ^ B ^ C                      // @parity
disk B stops working                   // @lost
B ← A ^ C ^ spare                      // @rebuild
A and C cancelled, B is left           // @done`,
    cpp: `
int rebuild(int A, int B, int C) {     // @start
    int spare = A ^ B ^ C;             // @parity
    B = 0;                             // @lost
    B = A ^ C ^ spare;                 // @rebuild
    return B;                          // @done
}`,
    java: `
static int rebuild(int A, int B, int C) {   // @start
    int spare = A ^ B ^ C;             // @parity
    B = 0;                             // @lost
    B = A ^ C ^ spare;                 // @rebuild
    return B;                          // @done
}`,
    python: `
def rebuild(A, B, C):                  # @start
    spare = A ^ B ^ C                  # @parity
    B = None                           # @lost
    B = A ^ C ^ spare                  # @rebuild
    return B                           # @done`,
    js: `
function rebuild(A, B, C) {            // @start
  const spare = A ^ B ^ C;             // @parity
  B = null;                            // @lost
  B = A ^ C ^ spare;                   // @rebuild
  return B;                            // @done
}`,
    c: `
int rebuild(int A, int B, int C) {     // @start
    int spare = A ^ B ^ C;             // @parity
    B = 0;                             // @lost
    B = A ^ C ^ spare;                 // @rebuild
    return B;                          // @done
}`,
  },
  run: ({ a, b, c }) =>
    trace((t) => {
      const v = [a, b, c].map((x) => Math.floor(x as number))
      if (v.some((x) => !(x >= 0 && x <= 15))) throw new Error('Use numbers from 0 to 15.')
      const rows: (number | null)[][] = v.map((x) => bitsOf(x, 4))
      const G = t.grid('d', [...rows, [null, null, null, null]], { label: 'one row per disk', rowLabels: ['A', 'B', 'C', 'spare'], colLabels: ['8', '4', '2', '1'] })
      const spare = v[0] ^ v[1] ^ v[2]
      const p = bitsOf(spare, 4)
      t.step('start', `Three disks hold data: ${v[0]}, ${v[1]} and ${v[2]}. A fourth one is there for a bad day.`, { A: v[0], B: v[1], C: v[2] })
      for (let i = 0; i < 4; i++) {
        const col = v.map((x) => bitsOf(x, 4)[i])
        G.clear().set(3, i, p[i])
        G.role(3, i, 'write')
        t.step('parity', `Column ${2 ** (3 - i)}: ${col.join(' ^ ')} = ${p[i]}. The spare makes the number of 1s in this column even.`, { ones: col.filter(Boolean).length })
      }
      G.clear()
      for (let i = 0; i < 4; i++) {
        G.set(1, i, '?')
        G.role(1, i, 'dim')
      }
      G.role(1, 0, 'removed')
      t.step('lost', 'Disk B dies. Its data is gone, and there is no copy of it anywhere.', { A: v[0], B: '?', C: v[2], spare })
      const bb = bitsOf(v[1], 4)
      for (let i = 0; i < 4; i++) {
        G.clear()
        for (let k = i + 1; k < 4; k++) G.role(1, k, 'dim')
        G.set(1, i, bb[i])
        G.role(1, i, 'write')
        t.step('rebuild', `Column ${2 ** (3 - i)}: ${bitsOf(v[0], 4)[i]} ^ ${bitsOf(v[2], 4)[i]} ^ ${p[i]} = ${bb[i]}. Only a ${bb[i]} makes the number of 1s even again.`, { A: v[0], C: v[2], spare })
      }
      G.clear()
      for (let i = 0; i < 4; i++) G.role(1, i, 'window')
      t.step('done', `Disk B holds ${v[1]} again. A and C each came twice, once by themselves and once inside the spare, so they cancelled.`, { B: v[1] })
    }),
}

/* ───────────────────────── One colour out of three ───────────────────────── */

export const bitRgb: Algorithm = {
  id: 'bit-rgb',
  story: true,
  title: 'Take the green out of a colour',
  blurb: 'Red, green and blue share one number. Slide green to the right end, then cut off everything above it.',
  legend: { window: 'the green part' },
  inputs: [
    { name: 'r', label: 'Red (0 to 15)', type: 'number', default: '15', min: 0, max: 15 },
    { name: 'g', label: 'Green (0 to 15)', type: 'number', default: '9', min: 0, max: 15 },
    { name: 'b', label: 'Blue (0 to 15)', type: 'number', default: '3', min: 0, max: 15 },
  ],
  random: () => ({ r: String(rint(1, 15)), g: String(rint(1, 15)), b: String(rint(1, 15)) }),
  code: {
    pseudo: `
x holds red, green, blue: 4 bits each  // @start
y ← x >> 4     (blue falls off)        // @shift
g ← y & 15     (red is cut off)        // @mask
return g                               // @done`,
    cpp: `
int green(int x) {                     // @start
    int y = x >> 4;                    // @shift
    int g = y & 15;                    // @mask
    return g;                          // @done
}`,
    java: `
static int green(int x) {              // @start
    int y = x >> 4;                    // @shift
    int g = y & 15;                    // @mask
    return g;                          // @done
}`,
    python: `
def green(x):                          # @start
    y = x >> 4                         # @shift
    g = y & 15                         # @mask
    return g                           # @done`,
    js: `
function green(x) {                    // @start
  const y = x >> 4;                    // @shift
  const g = y & 15;                    // @mask
  return g;                            // @done
}`,
    c: `
int green(int x) {                     // @start
    int y = x >> 4;                    // @shift
    int g = y & 15;                    // @mask
    return g;                          // @done
}`,
  },
  run: ({ r, g, b }) =>
    trace((t) => {
      const [R, Gn, B] = [r, g, b].map((x) => Math.floor(x as number))
      if ([R, Gn, B].some((x) => !(x >= 0 && x <= 15))) throw new Error('Use values from 0 to 15.')
      const x = (R << 8) | (Gn << 4) | B
      const hex = x.toString(16).toUpperCase().padStart(3, '0')
      const row = (v: number) => bitsOf(v, 12) as (number | null)[]
      const none = () => Array(12).fill(null) as (number | null)[]
      const G = t.grid('c', [row(x), none(), none(), none()], { label: 'red, green and blue: 4 bits each', rowLabels: ['x', 'x >> 4', '15', 'and'] })
      for (let i = 4; i < 8; i++) G.role(0, i, 'window')
      t.step('start', `The web colour #${hex} is one number, ${x}. Its first 4 bits are red (${R}), then green (${Gn}), then blue (${B}). We want the green alone.`, { x, red: R, green: Gn, blue: B })
      row(x >> 4).forEach((v, i) => G.set(1, i, v))
      G.clear()
      for (let i = 8; i < 12; i++) G.role(1, i, 'window')
      t.step('shift', `Slide 4 places to the right. Blue falls off the end and green now stands last. But red still stands in front of it: ${x >> 4} is not the answer yet.`, { y: x >> 4 })
      row(15).forEach((v, i) => G.set(2, i, v))
      t.step('mask', '15 is 1111. Under an AND, its zeros cut off the red, and its four ones let the green through.', { y: x >> 4, mask: 15 })
      row(Gn).forEach((v, i) => G.set(3, i, v))
      G.clear()
      for (let i = 8; i < 12; i++) G.role(3, i, 'window')
      t.step('done', `What is left is ${Gn}, the green. Full colours do the same with 8 bits each: (x >> 8) & 255.`, { green: Gn })
    }),
}

/* ───────────────────────── The other lessons ───────────────────────── */

const scale = story({
  id: 'bit-weights',
  title: 'Five weights for every load up to 31 kg',
  blurb: 'A shop has one weight each of 16, 8, 4, 2 and 1 kg. Which ones go on the scale?',
  inputs: [num('n', 'Load in kg', 21, 0, 31)],
  random: () => ({ n: String(rint(1, 31)) }),
  legend: { active: 'tried now', window: 'on the scale' },
  plain: [
    ['start', 'begin with the heaviest weight'],
    ['on', 'it fits: put it on, write 1'],
    ['off', 'too heavy: leave it, write 0'],
    ['done', 'read the row of 0s and 1s'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 0, 31, 'a load')
    const W = [16, 8, 4, 2, 1]
    const G = t.grid('g', [W.map(() => null)], { label: 'on the scale?', colLabels: W.map((w) => `${w}`) })
    t.step('start', `A sack of ${N} kg. There is only one weight of each kind. Start with the heaviest.`, { left: N })
    let left = N
    const on: number[] = []
    W.forEach((w, i) => {
      const yes = w <= left
      if (yes) {
        left -= w
        on.push(i)
      }
      G.clear().set(0, i, yes ? 1 : 0)
      for (const k of on) if (k !== i) G.role(0, k, 'window')
      G.role(0, i, 'active')
      t.step(yes ? 'on' : 'off', yes ? `${w} kg fits. Still to balance: ${left} kg.` : `${w} kg is more than the ${left} kg that are left. Leave it.`, { left })
    })
    G.clear()
    for (const k of on) G.role(0, k, 'window')
    t.step('done', `${N} = ${on.length ? on.map((i) => W[i]).join(' + ') : '0'}, written ${G.rows[0].join('')}. Each load has exactly one such row. That row is the number in binary.`, { binary: G.rows[0].join('') })
  },
})

const survey = story({
  id: 'bit-survey',
  title: 'Two questions, eight people',
  blurb: 'Who said yes to both? Who to at least one? Who changed the answer? Look down each column.',
  inputs: [
    { name: 'a', label: 'Do you drink tea? (8 × 0 or 1)', type: 'string', default: '11010010' },
    { name: 'b', label: 'Do you drink coffee?', type: 'string', default: '10011010' },
  ],
  random: () => {
    const f = () => Array.from({ length: 8 }, () => rint(0, 1)).join('')
    return { a: f(), b: f() }
  },
  legend: { window: 'yes' },
  plain: [
    ['start', 'one column for each person'],
    ['and', 'AND: both said yes'],
    ['or', 'OR: at least one yes'],
    ['xor', 'XOR: exactly one yes'],
  ],
  play: (t, { a, b }) => {
    const p = (x: unknown) => {
      const s = String(x).replace(/\s/g, '')
      if (!/^[01]{8}$/.test(s)) throw new Error('Use exactly eight digits, each 0 or 1.')
      return [...s].map(Number)
    }
    const A = p(a)
    const B = p(b)
    const none = () => Array(8).fill(null)
    const G = t.grid('g', [A, B, none(), none(), none()], { label: 'one column for each person', rowLabels: ['tea', 'coffee', 'both', 'any', 'one only'], colLabels: [...'ABCDEFGH'] })
    t.step('start', 'Each row is one number for the computer, with 8 bits. It handles all eight people at once.', {})
    const rows: ['and' | 'or' | 'xor', string, (x: number, y: number) => number][] = [
      ['and', 'drink both. A 1 needs a 1 above it in both rows', (x, y) => x & y],
      ['or', 'drink at least one of them. A single 1 is enough', (x, y) => x | y],
      ['xor', 'drink exactly one. The two rows differ there', (x, y) => x ^ y],
    ]
    rows.forEach(([k, why, f], r) => {
      G.clear()
      const v = A.map((x, i) => f(x, B[i]))
      v.forEach((x, i) => {
        G.set(r + 2, i, x)
        if (x) G.role(r + 2, i, 'window')
      })
      const c = v.filter(Boolean).length
      t.step(k, `${k.toUpperCase()}: ${c} ${c === 1 ? 'person' : 'people'} ${why}.`, { yes: c })
    })
  },
})

const switches = story({
  id: 'bit-switch-panel',
  title: 'One switch on the panel',
  blurb: 'A card with one hole lies over the panel. Through the hole you reach one switch, and no other.',
  inputs: [num('i', 'Lamp number', 2, 0, 7), { name: 'p', label: 'Lamps now, 7 … 0', type: 'string', default: '10010001' }],
  random: () => ({ i: String(rint(0, 7)), p: Array.from({ length: 8 }, () => rint(0, 1)).join('') }),
  legend: { active: 'the hole', write: 'result' },
  plain: [
    ['start', 'eight lamps, one number'],
    ['card', 'card ← 1 moved to place i'],
    ['on', 'switch on: lamps OR card'],
    ['flip', 'press the button: lamps XOR card'],
    ['off', 'switch off: lamps AND the turned card'],
  ],
  play: (t, { i, p }) => {
    const k = whole(i, 0, 7, 'a lamp')
    const s = String(p).replace(/\s/g, '')
    if (!/^[01]{8}$/.test(s)) throw new Error('Use exactly eight digits, each 0 or 1.')
    const x = parseInt(s, 2)
    const m = 1 << k
    const c = 7 - k
    const none = () => Array(8).fill(null) as (number | null)[]
    const G = t.grid('g', [bitsOf(x, 8), none(), none()], { label: 'lamps and card', rowLabels: ['lamps', 'card', 'after'], colLabels: ['7', '6', '5', '4', '3', '2', '1', '0'] })
    const put = (r: number, v: number) => bitsOf(v, 8).forEach((b, j) => G.set(r, j, b))
    t.step('start', `Eight lamps are the bits of one number: ${x}. Lamp ${k} is ${x & m ? 'on' : 'off'}. We want to reach it alone.`, { lamps: x })
    put(1, m)
    G.role(1, c, 'active')
    t.step('card', `The card has a single 1, at place ${k}: 1 << ${k} = ${m}.`, { lamps: x, card: m })
    const show = (step: 'on' | 'flip' | 'off', v: number, text: string) => {
      put(2, v)
      G.clear()
      G.role(2, c, 'write')
      t.step(step, text, { after: v })
    }
    show('on', x | m, `OR: under the 1 the lamp is on, whatever it was. Under each 0 nothing changes.`)
    show('flip', x ^ m, `XOR: under the 1 the lamp changes, from ${x & m ? 'on to off' : 'off to on'}. The others stay.`)
    put(1, 255 ^ m)
    show('off', x & ~m, `Turn the card over: 1s everywhere, a 0 at place ${k}. AND lets all lamps through but this one, so it is off.`)
  },
})

const photos = story({
  id: 'bit-photo-twins',
  title: 'Are these two photos nearly the same?',
  blurb: 'Each photo has a short fingerprint of bits. Count the places where two fingerprints differ.',
  inputs: [num('a', 'Fingerprint 1', 180, 0, 255), num('b', 'Fingerprint 2', 150, 0, 255)],
  random: () => ({ a: String(rint(0, 255)), b: String(rint(0, 255)) }),
  legend: { window: 'they differ', active: 'counted and wiped' },
  plain: [
    ['start', 'two fingerprints'],
    ['xor', 'XOR: a 1 wherever they differ'],
    ['wipe', 'wipe the last 1, count one'],
    ['done', 'few differences: nearly the same'],
  ],
  play: (t, { a, b }) => {
    const A = whole(a, 0, 255, 'a fingerprint')
    const B = whole(b, 0, 255, 'a fingerprint')
    const G = t.grid('g', [bitsOf(A, 8), bitsOf(B, 8), Array(8).fill(null)], { label: 'fingerprints', rowLabels: ['photo 1', 'photo 2', 'differ'] })
    t.step('start', 'Comparing whole photos dot by dot is slow. A program makes a short row of bits from each photo, so that similar photos get similar rows.', {})
    let x = A ^ B
    bitsOf(x, 8).forEach((v, i) => {
      G.set(2, i, v)
      if (v) G.role(2, i, 'window')
    })
    t.step('xor', `XOR puts a 1 where the rows differ. Now count these 1s.`, { count: 0 })
    let c = 0
    while (x) {
      const low = x & -x
      x &= x - 1
      c++
      G.clear()
      bitsOf(x, 8).forEach((v, i) => {
        G.set(2, i, v)
        if (v) G.role(2, i, 'window')
      })
      G.role(2, 7 - Math.log2(low), 'active')
      t.step('wipe', `Wipe the last 1. That is number ${c}. No step is spent on the zeros.`, { count: c })
    }
    G.clear()
    t.step('done', `They differ in ${c} of 8 places. ${c <= 2 ? 'Probably the same picture, only smaller or a little brighter.' : 'Probably different pictures.'} The steps were ${c}, one for each 1.`, { count: c })
  },
})

const pizza = story({
  id: 'bit-pizza',
  title: 'Every pizza on one list',
  blurb: 'Each topping is a yes or a no. Count from 0 upwards, and the digits write the menu for you.',
  inputs: [num('n', 'Toppings', 3, 1, 3)],
  legend: { window: 'on this pizza' },
  plain: [
    ['start', 'one column for each topping'],
    ['next', 'write the next number in binary: 1 means yes'],
    ['done', 'every choice came once'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 1, 3, 'a number of toppings')
    const T = ['corn', 'onion', 'olive'].slice(0, N).reverse()
    const M = 1 << N
    const G = t.grid('g', Array.from({ length: M }, () => T.map(() => null)), { label: 'the menu', rowLabels: Array.from({ length: M }, (_, i) => `${i}`), colLabels: T })
    t.step('start', `${N} topping${N > 1 ? 's' : ''}, each yes or no. You could write ${N} loops, one inside the other. Or simply count.`, { pizzas: 0 })
    for (let m = 0; m < M; m++) {
      const b = bitsOf(m, N)
      G.clear()
      b.forEach((v, i) => {
        G.set(m, i, v)
        if (v) G.role(m, i, 'window')
      })
      const on = T.filter((_, i) => b[i]).reverse()
      t.step('next', `${m} is ${b.join('')}: ${on.length ? on.join(' and ') : 'plain'}.`, { pizzas: m + 1 })
    }
    G.clear()
    t.step('done', `${M} pizzas = 2${sup(N)}. None is missing and none comes twice, because no two numbers have the same digits. One more topping doubles the menu.`, { pizzas: M })
  },
})

const carry = story({
  id: 'bit-school-carry',
  title: 'Adding in two separate jobs',
  blurb: 'One person writes the digits and forgets the carries. A second writes only the carries. Then they repeat.',
  inputs: [num('a', 'First number', 478, 0, 999), num('b', 'Second number', 256, 0, 999)],
  random: () => ({ a: String(rint(100, 999)), b: String(rint(100, 999)) }),
  legend: { window: 'carries' },
  plain: [
    ['start', 'write the numbers one under the other'],
    ['digits', 'job 1: add each column, drop the carry'],
    ['carry', 'job 2: write the carries, one place to the left'],
    ['done', 'no carry left: job 1 has the answer'],
  ],
  play: (t, { a, b }) => {
    let A = whole(a, 0, 999, 'a number')
    let B = whole(b, 0, 999, 'a number')
    const sum = A + B
    const dig = (x: number) => [1000, 100, 10, 1].map((p) => Math.floor(x / p) % 10)
    const G = t.grid('g', [dig(A), dig(B), Array(4).fill(null), Array(4).fill(null)], { label: 'on paper', rowLabels: ['a', 'b', 'digits', 'carries'] })
    let r = 0
    t.step('start', `${A} + ${B}. In school you do two things at once: the digit, and the carry. Let two people do them.`, { round: 0 })
    while (B) {
      r++
      const x = dig(A)
      const y = dig(B)
      const d = x.map((v, i) => (v + y[i]) % 10)
      const c = x.map((v, i) => (v + y[i] >= 10 ? 1 : 0))
      G.clear()
      x.forEach((v, i) => {
        G.set(0, i, v)
        G.set(1, i, y[i])
        G.set(2, i, d[i])
        G.set(3, i, null)
      })
      const dn = Number(d.join(''))
      t.step('digits', `Round ${r}, job 1: each column by itself. ${x.map((v, i) => (v + y[i] >= 10 ? `${v} + ${y[i]} = ${v + y[i]}, write ${d[i]}` : '')).filter(Boolean).join('; ') || 'No column reaches 10'}.`, { round: r })
      const cn = Number(c.join('')) * 10
      dig(cn).forEach((v, i) => {
        G.set(3, i, v)
        if (v) G.role(3, i, 'window')
      })
      t.step('carry', `Job 2: ${cn ? `the carries, one place to the left, are ${cn}. Now add ${dn} and ${cn} in the same way.` : 'there is no carry.'}`, { round: r })
      A = dn
      B = cn
    }
    G.clear()
    t.step('done', `${sum}. In binary job 1 is XOR, and job 2 is AND, moved one place to the left. That is how a chip adds.`, { round: r, sum: A })
  },
})

export const stories: Algorithm[] = [bitRaid, bitRgb, scale, survey, switches, photos, pizza, carry]
