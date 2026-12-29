/*
  Blocks that are more than one gate: closed they are a tile with a name, open
  they are a board of their own. Every measure is in grid units (route.ts).
  `size` and `pins` are the closed tile; the board inside is the same tile seen
  `scale` times as large, so its wires begin exactly where the pins are.
*/
import type { Bit, Circuit, Gate, Kind } from './net.ts'
import type { Side } from './route.ts'

export interface Board {
  w: number; h: number
  /** Corner of every gate, switch and lamp ("out:S0"); 'flip' for a gate that looks to the left. */
  at: Record<string, [x: number, y: number, flip?: 'flip']>
  /** Where the wire of a switch leaves or that of a lamp arrives; below and above when it is not said. */
  sides?: Record<string, Side>
  /** Names beside a wire. */
  tags?: [text: string, x: number, y: number][]
  /** Bits that are read together, the highest first. */
  words?: Word[]
  /** What has just been worked out, in a sentence. */
  tell?: (v: (name: string) => number) => { title: string; text: string }
}
export interface Word { name: string; bits: string[]; signed?: boolean }
export interface Part {
  name: string
  /** On the closed tile, when the name does not fit. */
  short: string
  size: [number, number]
  pins: Record<string, [Side, number]>
  scale: number
  circuit: Circuit
  /** The share of the view that it must fill before it opens. */
  opens?: [number, number]
  /** Or the width in pixels from which on it is open anyway. */
  wide?: number
  tell: (i: Bit[], o: Bit[]) => string
}

const g = (id: string, op: Kind, inn: string, out?: string): Gate => ({ id, op, in: inn.split(' '), ...(out ? { out: out.split(' ') } : {}) })
const outs = (s: string) => s.split(' ').map((x) => { const [name, from] = x.split('='); return { name, from: from ?? name } })
const num = (b: Bit[]) => b.reduce<number>((s, x) => s * 2 + x, 0)

export const PARTS: Record<string, Part> = {
  ha: {
    name: 'Half adder', short: 'HA', size: [8, 6], scale: 4,
    pins: { A: ['l', 2], B: ['l', 4], C: ['r', 2], S: ['r', 4] },
    circuit: { ins: ['A', 'B'], gates: [g('and', 'and', 'A B'), g('xor', 'xor', 'A B')], outs: outs('S=xor C=and'), board: { w: 32, h: 24, at: { and: [15, 5], xor: [15, 13] } } },
    tell: ([a, b], [s, c]) => `It adds two bits: ${a} + ${b} = ${a + b}, written as carry ${c} and sum ${s}. Inside, XOR makes the sum and AND makes the carry.`,
  },
  fa: {
    name: 'Full adder', short: 'FA', size: [12, 8], scale: 4,
    pins: { A: ['t', 2], B: ['t', 10], Cin: ['r', 4], S: ['b', 6], Cout: ['l', 4] },
    circuit: {
      ins: ['A', 'B', 'Cin'],
      gates: [g('ha1', 'ha', 'A B', 'p g'), g('ha2', 'ha', 'p Cin', 'S t'), g('or', 'or', 'g t')],
      outs: outs('S Cout=or'),
      board: { w: 48, h: 32, at: { ha1: [29, 4, 'flip'], ha2: [15, 15, 'flip'], or: [4, 13, 'flip'] } },
    },
    tell: ([a, b, c], [s, d]) => `It adds three bits: ${a} + ${b} + ${c} = ${a + b + c}, written as carry ${d} and sum ${s}. ${a !== b ? 'The two digits differ, so whatever carry comes in goes on to the left.' : a ? 'Both digits are 1, so it makes a carry by itself.' : 'Both digits are 0, so no carry can leave.'}`,
  },
  pfa: {
    name: 'Adder without a carry of its own', short: 'Column', size: [12, 8], scale: 4,
    pins: { A: ['t', 2], B: ['t', 10], P: ['b', 1], G: ['b', 3], S: ['b', 6], C: ['b', 10] },
    circuit: {
      ins: ['A', 'B', 'C'],
      gates: [g('p', 'xor', 'A B'), g('g', 'and', 'A B'), g('s', 'xor', 'p C')],
      outs: outs('P=p G=g S=s'),
      board: { w: 48, h: 32, at: { p: [22, 3, 'flip'], g: [22, 12, 'flip'], s: [27, 22, 'flip'] } },
    },
    tell: ([, , c], [p, gen, s]) => `This column calls out at once: ${gen ? 'I make a carry (G = 1)' : p ? 'I pass a carry on (P = 1)' : 'I stop every carry (P = G = 0)'}. When its carry ${c} has come, it writes ${s}.`,
  },
  cla: {
    name: 'Look-ahead unit', short: 'Look-ahead unit', size: [64, 26], scale: 2, opens: [0.78, 0.84], wide: 380,
    pins: { P3: ['t', 1], G3: ['t', 3], C3: ['t', 10], P2: ['t', 17], G2: ['t', 19], C2: ['t', 26], P1: ['t', 33], G1: ['t', 35], C1: ['t', 42], P0: ['t', 49], G0: ['t', 51], C0: ['r', 4], C4: ['l', 13] },
    circuit: {
      ins: ['P3', 'G3', 'P2', 'G2', 'P1', 'G1', 'P0', 'G0', 'C0'],
      gates: [
        g('a1', 'and', 'P0 C0'), g('C1', 'or', 'G0 a1'),
        g('b1', 'and', 'P1 G0'), g('b2', 'and', 'P1 P0 C0'), g('C2', 'or', 'G1 b1 b2'),
        g('c1', 'and', 'P2 G1'), g('c2', 'and', 'P2 P1 G0'), g('c3', 'and', 'P2 P1 P0 C0'), g('C3', 'or', 'G2 c1 c2 c3'),
        g('d1', 'and', 'P3 G2'), g('d2', 'and', 'P3 P2 G1'), g('d3', 'and', 'P3 P2 P1 G0'), g('d4', 'and', 'P3 P2 P1 P0 C0'), g('C4', 'or', 'G3 d1 d2 d3 d4'),
      ],
      outs: outs('C1 C2 C3 C4'),
      board: {
        w: 128, h: 52,
        at: {
          a1: [112, 16, 'flip'], C1: [96, 13, 'flip'],
          b1: [82, 14, 'flip'], b2: [82, 24, 'flip'], C2: [68, 15, 'flip'],
          c1: [54, 12, 'flip'], c2: [54, 21, 'flip'], c3: [54, 33, 'flip'], C3: [40, 17, 'flip'],
          d1: [24, 6, 'flip'], d2: [24, 14, 'flip'], d3: [24, 24, 'flip'], d4: [24, 36, 'flip'], C4: [8, 20, 'flip'],
        },
      },
    },
    tell: (_, o) => `It hears every column at the same moment and answers with all carries together: C4 C3 C2 C1 = ${[...o].reverse().join(' ')}. Inside, every carry is only an AND and an OR away.`,
  },
  add4: {
    name: '4-bit adder', short: '4-bit adder', size: [32, 8], scale: 2,
    pins: { A3: ['t', 2], B3: ['t', 6], A2: ['t', 10], B2: ['t', 14], A1: ['t', 18], B1: ['t', 22], A0: ['t', 26], B0: ['t', 30], C0: ['r', 4], S3: ['b', 4], S2: ['b', 12], S1: ['b', 20], S0: ['b', 28], C4: ['l', 4] },
    circuit: {
      ins: ['A3', 'B3', 'A2', 'B2', 'A1', 'B1', 'A0', 'B0', 'C0'],
      gates: [0, 1, 2, 3].map((k) => g(`fa${k}`, 'fa', `A${k} B${k} C${k}`, `S${k} C${k + 1}`)),
      outs: outs('S3 S2 S1 S0 C4'),
      board: { w: 64, h: 16, at: { fa3: [2, 4], fa2: [18, 4], fa1: [34, 4], fa0: [50, 4] } },
    },
    tell: (i, o) => {
      const [a, b] = [num([i[0], i[2], i[4], i[6]]), num([i[1], i[3], i[5], i[7]])]
      return `Four full adders in a row: ${a} + ${b}${i[8] ? ' + 1' : ''} = ${a + b + i[8]}, written as carry ${o[4]} and ${o.slice(0, 4).join('')}.`
    },
  },
  mc: {
    name: 'Multiplier cell', short: '× +', size: [12, 8], scale: 4,
    pins: { A: ['t', 2], X: ['t', 6], B: ['t', 10], Cin: ['r', 4], S: ['b', 6], Cout: ['l', 4] },
    circuit: {
      ins: ['A', 'X', 'B', 'Cin'],
      gates: [g('and', 'and', 'A B'), g('fa', 'fa', 'X and Cin', 'S Cout')],
      outs: outs('S Cout'),
      board: { w: 48, h: 32, at: { and: [30, 3, 'flip'], fa: [18, 12] } },
    },
    tell: ([a, x, b, c], [s, d]) => `It multiplies one bit by one bit, ${a} × ${b} = ${a * b}, and adds what comes from above (${x}) and from the right (${c}): ${a * b + x + c}, so carry ${d} goes left and sum ${s} goes down.`,
  },
}

/* ------------------------------------------------------------ whole boards */

const four = [3, 2, 1, 0]
const bits = (n: string, list = four) => list.map((k) => n + k)
const bin = (v: number, n = 4) => v.toString(2).padStart(n, '0')
const signed = (v: number, n = 4) => (v >= 2 ** (n - 1) ? v - 2 ** n : v)
const neg = (v: number) => (v < 0 ? `−${-v}` : String(v))
const each = <T>(f: (k: number) => [string, T]) => Object.fromEntries(four.map(f)) as Record<string, T>
/** Where column k stands, bit 0 at the right. */
const col = (k: number, pitch = 16, left = 9) => left + pitch * (3 - k)

const tellAdd = (v: (n: string) => number) => {
  const [a, b, c] = [v('A'), v('B'), v('C0')]
  let run = 0
  let best = 0
  for (let k = 0; k < 4; k++) {
    const [x, y] = [v(`A${k}`), v(`B${k}`)]
    run = x && y ? 1 : x !== y && (k ? v(`C${k}`) : c) ? run + 1 : 0
    best = Math.max(best, run)
  }
  return {
    title: `${a} + ${b}${c ? ' + 1' : ''} = ${a + b + c}.`,
    text: best < 1 ? 'No column makes a carry, so nobody has to wait.' : best === 1 ? 'A carry goes one column to the left and stops there.' : `A carry runs through ${best} columns in a row.`,
  }
}
const adder: Omit<Board, 'w' | 'h' | 'at'> = { words: [{ name: 'A', bits: bits('A') }, { name: 'B', bits: bits('B') }, { name: 'S', bits: ['C4', ...bits('S')] }], tell: tellAdd }

const addsub = (own: boolean): Circuit => {
  const x = (k: number) => col(k, 20, 22)
  const start = own ? 'C0' : 'K'
  return {
    ins: [...bits('A'), ...bits('B'), 'K', ...(own ? ['C0'] : [])],
    gates: [...[0, 1, 2, 3].flatMap((k) => [g(`Y${k}`, 'xor', `B${k} K`), g(`fa${k}`, 'fa', `A${k} Y${k} ${k ? `C${k}` : start}`, `S${k} C${k + 1}`)]), g('V', 'xor', 'C4 C3')],
    outs: outs('S3 S2 S1 S0 C=C4 V'),
    board: {
      w: 110, h: 46,
      at: {
        ...each((k) => [`A${k}`, [x(k), 2]]), ...each((k) => [`B${k}`, [x(k) + 14, 2]]), ...each((k) => [`Y${k}`, [x(k) + 11, 12, 'flip']]), ...each((k) => [`fa${k}`, [x(k), 23]]), ...each((k) => [`out:S${k}`, [x(k) + 4, 39]]),
        K: [104, 7], ...(own ? { C0: [104, 25] } : {}), V: [11, 33, 'flip'], 'out:C': [2, 25], 'out:V': [2, 34],
      },
      sides: { K: 'l', C0: 'l', 'out:C': 'r', 'out:V': 'r' },
      words: [{ name: 'A', bits: bits('A'), signed: !own }, { name: 'B', bits: bits('B'), signed: !own }, { name: 'S', bits: bits('S'), signed: !own }],
      tell: (v) => {
        const [a, b, k, c, s] = [v('A'), v('B'), v('K'), own ? v('C0') : v('K'), v('S')]
        if (own) {
          const what = [['A + B', 'A + B + 1'], ['A − B − 1', 'A − B']][k][c]
          return { title: `K = ${k} and C0 = ${c}: this is ${what}.`, text: `The adder sees ${a} + ${k ? 15 - b : b} + ${c}, and its four sum bits are ${bin(s)}, which is ${s}.` }
        }
        const [sa, sb, ss] = [signed(a), signed(b), signed(s)]
        const p = (n: number) => (n < 0 ? `(${neg(n)})` : String(n))
        return {
          title: `${neg(sa)} ${k ? '−' : '+'} ${p(sb)} ${v('V') ? `should be ${neg(k ? sa - sb : sa + sb)}, but the lamps show ${neg(ss)}` : `= ${neg(ss)}`}.`,
          text: `${k ? 'K = 1 flips every bit of B and adds 1.' : 'K = 0 lets B through as it is.'} ${v('V') ? 'The last two carries differ, so V warns: the answer does not fit.' : 'The last two carries are equal, so the answer fits.'}`,
        }
      },
    },
  }
}

const array = (): Circuit => {
  const x = (w: number) => 4 + 16 * (7 - w)
  const y = (r: number) => (r ? 9 + 18 * r : 12)
  const gates: Gate[] = four.map((j) => g(`m${j}`, 'and', `A${j} B0`))
  const at: Board['at'] = { ...each((j) => [`A${j}`, [x(j) - 4, 2]]), B0: [134, 15], 'out:P7': [x(7) + 4, 79] }
  for (const j of four) at[`m${j}`] = [x(j) - 1, y(0)]
  for (let r = 1; r < 4; r++) {
    at[`B${r}`] = [134, y(r) - 6]
    for (let j = 0; j < 4; j++) {
      const above = r === 1 ? (j < 3 ? `m${j + 1}` : '0') : j < 3 ? `s${r - 1}${j + 1}` : `c${r - 1}4`
      gates.push(g(`cell${r}${j}`, 'mc', `A${j} ${above} B${r} ${j ? `c${r}${j}` : '0'}`, `s${r}${j} c${r}${j + 1}`))
      at[`cell${r}${j}`] = [x(r + j), y(r)]
    }
  }
  for (let w = 0; w < 7; w++) at[`out:P${w}`] = [x(w) + 4, 79]
  return {
    ins: [...bits('A'), ...bits('B')], gates,
    outs: outs('P7=c34 P6=s33 P5=s32 P4=s31 P3=s30 P2=s20 P1=s10 P0=m0'),
    board: {
      w: 140, h: 85, at, sides: { B0: 'l', B1: 'l', B2: 'l', B3: 'l' },
      words: [{ name: 'A', bits: bits('A') }, { name: 'B', bits: bits('B') }, { name: 'P', bits: [7, 6, 5, 4, 3, 2, 1, 0].map((k) => `P${k}`) }],
      tell: (v) => {
        const rows = [0, 1, 2, 3].filter((r) => v(`B${r}`)).map((r) => v('A') * 2 ** r)
        return { title: `${v('A')} × ${v('B')} = ${v('P')}.`, text: rows.length > 1 ? `Each 1 in B adds one row: ${rows.join(' + ')}.` : rows.length ? 'Only one bit of B is 1, so only one row holds a number.' : 'B is 0, so every row is 0.' }
      },
    },
  }
}

export const BOARDS: Record<string, Circuit> = {
  'full-adder': {
    ins: ['A', 'B', 'Cin'],
    gates: [g('ha1', 'ha', 'A B', 'p g'), g('ha2', 'ha', 'p Cin', 'S t'), g('Cout', 'or', 'g t')],
    outs: outs('Cout S'),
    board: {
      w: 56, h: 28, at: { A: [2, 3], B: [2, 11], Cin: [2, 21], ha1: [14, 6], ha2: [28, 14], Cout: [40, 7], 'out:Cout': [50, 9], 'out:S': [50, 18] },
      sides: { A: 'r', B: 'r', Cin: 'r', 'out:Cout': 'l', 'out:S': 'l' }, tags: [['g', 24, 6.8], ['p', 24, 11.6], ['t', 37, 14.6]],
      tell: (v) => ({ title: `${v('A')} + ${v('B')} + ${v('Cin')} = ${v('A') + v('B') + v('Cin')}: carry ${v('Cout')}, sum ${v('S')}.`, text: v('Cout') ? (v('g') ? 'The first half adder made the carry (g = 1).' : 'The second half adder made the carry (t = 1): it passed Cin on.') : 'Fewer than two inputs are 1, so there is no carry.' }),
    },
  },
  ripple4: {
    ins: [...bits('A'), ...bits('B'), 'C0'],
    gates: [0, 1, 2, 3].map((k) => g(`fa${k}`, 'fa', `A${k} B${k} C${k}`, `S${k} C${k + 1}`)),
    outs: outs('C4 S3 S2 S1 S0'),
    board: {
      w: 80, h: 34, ...adder,
      at: { ...each((k) => [`A${k}`, [col(k), 2]]), ...each((k) => [`B${k}`, [col(k) + 8, 2]]), ...each((k) => [`fa${k}`, [col(k), 12]]), ...each((k) => [`out:S${k}`, [col(k) + 4, 26]]), C0: [75, 14], 'out:C4': [1, 14] },
      sides: { C0: 'l', 'out:C4': 'r' }, tags: [['C3', 23, 14.6], ['C2', 39, 14.6], ['C1', 55, 14.6]],
    },
  },
  cla4: {
    ins: [...bits('A'), ...bits('B'), 'C0'],
    gates: [...[0, 1, 2, 3].map((k) => g(`col${k}`, 'pfa', `A${k} B${k} C${k}`, `P${k} G${k} S${k}`)), g('unit', 'cla', 'P3 G3 P2 G2 P1 G1 P0 G0 C0', 'C1 C2 C3 C4')],
    outs: outs('C4 S3 S2 S1 S0'),
    board: {
      w: 82, h: 62, ...adder,
      at: { ...each((k) => [`A${k}`, [col(k), 2]]), ...each((k) => [`B${k}`, [col(k) + 8, 2]]), ...each((k) => [`col${k}`, [col(k), 11]]), ...each((k) => [`out:S${k}`, [col(k) + 4, 23]]), unit: [9, 33], C0: [77, 35], 'out:C4': [1, 44] },
      sides: { C0: 'l', 'out:C4': 'r' },
    },
  },
  addsub4: addsub(false),
  control4: addsub(true),
  bcd: {
    ins: [...bits('A'), ...bits('B'), 'C0'],
    gates: [
      g('add1', 'add4', 'A3 B3 A2 B2 A1 B1 A0 B0 C0', 'Z3 Z2 Z1 Z0 C4'),
      g('x', 'and', 'Z3 Z2'), g('y', 'and', 'Z3 Z1'), g('Cout', 'or', 'C4 x y'),
      g('add2', 'add4', 'Z3 0 Z2 Cout Z1 Cout Z0 0 0', 'S3 S2 S1 S0 E'),
    ],
    outs: outs('Cout S3 S2 S1 S0'),
    board: {
      w: 80, h: 72,
      at: {
        ...each((k) => [`A${k}`, [32 + 8 * (3 - k), 2]]), ...each((k) => [`B${k}`, [36 + 8 * (3 - k), 7]]), C0: [73, 16],
        add1: [32, 14], x: [22, 27, 'flip'], y: [22, 36, 'flip'], Cout: [11, 29, 'flip'], add2: [32, 50], 'out:Cout': [2, 31], ...each((k) => [`out:S${k}`, [34 + 8 * (3 - k), 64]]),
      },
      sides: { C0: 'l', 'out:Cout': 'r' }, tags: [['Z3', 34.6, 24], ['Z2', 42.6, 24], ['Z1', 50.6, 24], ['Z0', 58.6, 24]],
      words: [{ name: 'A', bits: bits('A') }, { name: 'B', bits: bits('B') }, { name: 'S', bits: bits('S') }],
      tell: (v) => {
        const [a, b, c] = [v('A'), v('B'), v('C0')]
        const z = a + b + c
        const sum = `${a} + ${b}${c ? ' + 1' : ''} = ${z}`
        if (a > 9 || b > 9) return { title: `${a > 9 ? 'A' : 'B'} is ${a > 9 ? a : b}, and that is no decimal digit.`, text: 'A BCD digit goes from 0 to 9, so this circuit promises nothing here.' }
        return v('Cout')
          ? { title: `${sum}: carry 1 and digit ${v('S')}.`, text: `The first adder gives ${v('C4')} ${bin(z % 16)}, which is more than 9. So the second one adds 6.` }
          : { title: `${sum}: carry 0 and digit ${v('S')}.`, text: `The first adder gives ${bin(z)}, a proper digit already. The second one adds 0.` }
      },
    },
  },
  array4: array(),
}
