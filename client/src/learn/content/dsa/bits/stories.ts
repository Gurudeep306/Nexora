import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/* Bit manipulation — animations of where the idea is used. */

const bitsOf = (x: number, w: number) => Array.from({ length: w }, (_, i) => (x >> (w - 1 - i)) & 1)

/* ───────────────────────── A lost disk ───────────────────────── */

export const bitRaid: Algorithm = {
  id: 'bit-raid',
  title: 'A disk dies, and XOR brings its data back',
  blurb: 'A spare disk stores the XOR of the others. When one disk is lost, XOR of all that is left is exactly what it held.',
  legend: { write: 'just worked out', removed: 'lost', done: 'back again' },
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
      for (let i = 0; i < 4; i++) G.role(1, i, 'done')
      t.step('done', `Disk B holds ${v[1]} again. A and C each came twice, once by themselves and once inside the spare, so they cancelled.`, { B: v[1] })
    }),
}

/* ───────────────────────── One colour out of three ───────────────────────── */

export const bitRgb: Algorithm = {
  id: 'bit-rgb',
  title: 'Take the green out of a colour',
  blurb: 'Red, green and blue share one number. Slide green to the right end, then cut off everything above it.',
  legend: { window: 'the green part', removed: 'cut off', done: 'the green value' },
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
      for (let i = 8; i < 12; i++) G.role(3, i, 'done')
      t.step('done', `What is left is ${Gn}, the green. Full colours do the same with 8 bits each: (x >> 8) & 255.`, { green: Gn })
    }),
}

export const stories: Algorithm[] = [bitRaid, bitRgb]
