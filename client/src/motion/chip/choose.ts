/*
  The blocks of chapter 5: multiplexers, decoders, encoders, comparators and
  parity. Same rules as parts.ts: whole grid units, the wires are worked out.
*/
import type { Circuit, Gate } from './net.ts'
import { bin, bits, four, g, num, outs, type Part } from './kit.ts'

const eight = [0, 1, 2, 3, 4, 5, 6, 7]
const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

const mux4: Gate[] = [
  g('n1', 'not', 'S1'), g('n0', 'not', 'S0'),
  g('a0', 'and', 'I0 n1 n0'), g('a1', 'and', 'I1 n1 S0'), g('a2', 'and', 'I2 S1 n0'), g('a3', 'and', 'I3 S1 S0'),
  g('Y', 'or', 'a0 a1 a2 a3'),
]
const dec2: Gate[] = [
  g('n1', 'not', 'A1'), g('n0', 'not', 'A0'),
  g('D0', 'and', 'n1 n0 E'), g('D1', 'and', 'n1 A0 E'), g('D2', 'and', 'A1 n0 E'), g('D3', 'and', 'A1 A0 E'),
]

export const CHOOSE_PARTS: Record<string, Part> = {
  mux2: {
    name: '2:1 multiplexer', short: '2:1', size: [8, 8], scale: 4,
    pins: { I0: ['l', 2], I1: ['l', 6], S: ['b', 4], Y: ['r', 4] },
    circuit: {
      ins: ['I0', 'I1', 'S'],
      gates: [g('n', 'not', 'S'), g('a0', 'and', 'I0 n'), g('a1', 'and', 'I1 S'), g('Y', 'or', 'a0 a1')],
      outs: outs('Y'),
      board: { w: 32, h: 32, at: { n: [4, 13], a0: [14, 6], a1: [14, 22], Y: [23, 13] } },
    },
    tell: ([, , s], [y]) => `S = ${s}, so the way is open for I${s}, and its ${y} comes out. The other AND gate is held at 0.`,
  },
  mux4: {
    name: '4:1 multiplexer', short: '4:1', size: [10, 10], scale: 5,
    pins: { I0: ['l', 2], I1: ['l', 4], I2: ['l', 6], I3: ['l', 8], S1: ['b', 2], S0: ['b', 5], Y: ['r', 5] },
    circuit: {
      ins: ['I0', 'I1', 'I2', 'I3', 'S1', 'S0'], gates: mux4, outs: outs('Y'),
      board: { w: 50, h: 50, at: { n1: [13, 43], n0: [15, 2], a0: [29, 8], a1: [29, 18], a2: [29, 28], a3: [29, 38], Y: [40, 20] } },
    },
    tell: (i, [y]) => `S1 S0 = ${i[4]}${i[5]}, so the way is open for I${i[4] * 2 + i[5]}, and its ${y} comes out. The other three AND gates are held at 0.`,
  },
  dec2: {
    name: '2:4 decoder', short: '2:4', size: [10, 10], scale: 5,
    pins: { A1: ['l', 3], A0: ['l', 5], E: ['l', 8], D0: ['r', 2], D1: ['r', 4], D2: ['r', 6], D3: ['r', 8] },
    circuit: {
      ins: ['A1', 'A0', 'E'], gates: dec2, outs: outs('D0 D1 D2 D3'),
      board: { w: 50, h: 50, at: { n1: [10, 13], n0: [10, 23], D0: [35, 6], D1: [35, 16], D2: [35, 26], D3: [35, 36] } },
    },
    tell: ([a, b, e]) => (e ? `E = 1 and the code is ${a}${b}, so line ${a * 2 + b} is on and the other three are off.` : 'E = 0, so all four lines are off, whatever the code says.'),
  },
  dec3: {
    name: '3:8 decoder', short: '3:8', size: [12, 18], scale: 4,
    pins: { A: ['l', 4], B: ['l', 9], C: ['l', 12], ...Object.fromEntries(eight.map((k) => [`D${k}`, ['r', 2 + 2 * k] as ['r', number]])) },
    circuit: {
      ins: ['A', 'B', 'C'],
      gates: [g('n', 'not', 'A'), g('lo', 'dec2', 'B C n', 'D0 D1 D2 D3'), g('hi', 'dec2', 'B C A', 'D4 D5 D6 D7')],
      outs: outs('D0 D1 D2 D3 D4 D5 D6 D7'),
      board: { w: 48, h: 72, at: { n: [9, 14], lo: [24, 14], hi: [24, 48] } },
    },
    tell: (i) => `The code is ${i.join('')}, so line ${num(i)} is on, and only that one. A decides which of the two smaller decoders may speak.`,
  },
  cmp: {
    name: 'Comparator for one place', short: 'A : B', size: [12, 12], scale: 4,
    pins: { A: ['t', 3], B: ['t', 9], E: ['l', 6], G: ['b', 3], L: ['b', 9], Eq: ['r', 6] },
    circuit: {
      ins: ['A', 'B', 'E'],
      gates: [g('x', 'xnor', 'A B'), g('nA', 'not', 'A'), g('nB', 'not', 'B'), g('G', 'and', 'E A nB'), g('L', 'and', 'E nA B'), g('Eq', 'and', 'x E')],
      outs: outs('G L Eq'),
      board: { w: 48, h: 48, at: { x: [22, 4], nB: [20, 17, 'flip'], nA: [16, 25], G: [5, 34], L: [27, 34], Eq: [38, 21] } },
    },
    tell: ([a, b, e], [gt, lt]) => (!e ? 'A higher place has already decided, so this one keeps quiet: all its outputs are 0.' : gt || lt ? `All higher places were equal, and here ${a} meets ${b}. This place decides: A is ${gt ? 'larger' : 'smaller'}.` : `Here both have ${a}. Nothing is decided yet, so the question goes on to the right.`),
  },
}

/* ------------------------------------------------------------ whole boards */

/** The two-input functions, by their column F(0,0) F(0,1) F(1,0) F(1,1). */
const NAMED: Record<string, string> = { '0000': 'the constant 0', '0001': 'AND', '0010': "AB'", '0011': 'A itself', '0100': "A'B", '0101': 'B itself', '0110': 'XOR', '0111': 'OR', 1000: 'NOR', 1001: 'XNOR', 1010: 'NOT B', 1011: "A + B'", 1100: 'NOT A', 1101: "A' + B", 1110: 'NAND', 1111: 'the constant 1' }
const parityRow = (k: number) => 3 + 11 * (3 - k)
const each = <T>(ks: number[], f: (k: number) => [string, T]) => Object.fromEntries(ks.map(f)) as Record<string, T>

export const CHOOSE_BOARDS: Record<string, Circuit> = {
  seven: {
    ins: ['A', 'B', 'C', 'D'],
    gates: [
      g('nB', 'not', 'B'), g('nC', 'not', 'C'), g('nD', 'not', 'D'),
      g('BD', 'and', 'B D'), g('bd', 'and', 'nB nD'), g('CD', 'and', 'C D'), g('cd', 'and', 'nC nD'), g('BcD', 'and', 'B nC D'), g('bC', 'and', 'nB C'), g('Cd', 'and', 'C nD'), g('Bc', 'and', 'B nC'), g('Bd', 'and', 'B nD'),
      g('a', 'or', 'A C BD bd'), g('b', 'or', 'nB CD cd'), g('c', 'or', 'B nC D'), g('d', 'or', 'A bd BcD bC Cd'), g('e', 'or', 'bd Cd'), g('f', 'or', 'A cd Bc Bd'), g('g', 'or', 'A bC Cd Bc'),
    ],
    outs: outs('a b c d e f g'),
    board: {
      w: 132, h: 100,
      at: {
        A: [2, 6], B: [2, 26], C: [2, 48], D: [2, 72], nB: [12, 30], nC: [12, 52], nD: [12, 76],
        ...each([0, 1, 2, 3, 4, 5, 6, 7, 8], (k) => [['BD', 'bd', 'CD', 'cd', 'BcD', 'bC', 'Cd', 'Bc', 'Bd'][k], [42, 4 + 10 * k + (k > 4 ? 2 : 0)]]),
        a: [78, 2], b: [78, 16], c: [78, 28], d: [78, 40], e: [78, 56], f: [78, 66], g: [78, 80],
        'out:a': [92, 5], 'out:b': [92, 18], 'out:c': [92, 30], 'out:d': [92, 44], 'out:e': [92, 57], 'out:f': [92, 69], 'out:g': [92, 83],
      },
      face: [103, 26, 24],
      sides: { A: 'r', B: 'r', C: 'r', D: 'r', ...each(eight.slice(0, 7), (k) => [`out:${'abcdefg'[k]}`, 'l']) },
      words: [{ name: 'Digit', bits: ['A', 'B', 'C', 'D'] }],
      tell: (v) => {
        const n = v('Digit')
        const on = [...'abcdefg'].filter((s) => v(s))
        if (n > 9) return { title: `The code is ${bin(n)}, and that is no digit.`, text: 'Codes 10 to 15 never arrive, so nobody said what they should show. The circuit was made smaller by letting them show anything.' }
        return { title: `The code ${bin(n)} is the digit ${n}.`, text: on.length === 7 ? 'All seven segments are on.' : `Segments ${list(on)} are on.` }
      },
    },
  },
  mux4: {
    ins: ['I0', 'I1', 'I2', 'I3', 'S1', 'S0'], gates: mux4, outs: outs('Y'),
    board: {
      w: 68, h: 60, at: { ...each([0, 1, 2, 3], (k) => [`I${k}`, [2, 8 + 10 * k]]), S1: [10, 54], S0: [24, 54], n1: [15, 46], n0: [29, 46], a0: [40, 8], a1: [40, 18], a2: [40, 28], a3: [40, 38], Y: [52, 20], 'out:Y': [62, 23] },
      sides: { I0: 'r', I1: 'r', I2: 'r', I3: 'r', S1: 't', S0: 't', 'out:Y': 'l' },
      words: [{ name: 'S', bits: ['S1', 'S0'] }],
      tell: (v) => ({ title: `S = ${v('S')}, so Y follows I${v('S')}: ${v('Y')}.`, text: `Only one AND gate has both of its select inputs at 1. Flip I${v('S')} and Y moves; flip any other data input and nothing happens.` }),
    },
  },
  'mux-table': {
    ins: ['I0', 'I1', 'I2', 'I3', 'A', 'B'],
    gates: [g('mux', 'mux4', 'I0 I1 I2 I3 A B', 'F')], outs: outs('F'),
    board: {
      w: 48, h: 40, at: { ...each([0, 1, 2, 3], (k) => [`I${k}`, [2, 3 + 7 * k]]), mux: [18, 11], A: [18, 33], B: [26, 33], 'out:F': [40, 14] },
      sides: { I0: 'r', I1: 'r', I2: 'r', I3: 'r', A: 't', B: 't', 'out:F': 'l' },
      tell: (v) => {
        const col = [0, 1, 2, 3].map((k) => v(`I${k}`)).join('')
        return { title: `The column reads ${col}: this is ${NAMED[col]}.`, text: `A = ${v('A')} and B = ${v('B')} choose row ${v('A') * 2 + v('B')} of the table, and its ${v('F')} comes out. Nothing is worked out here: the answer is looked up.` }
      },
    },
  },
  'mux-adder': {
    ins: ['A', 'B', 'C'],
    gates: [g('n', 'not', 'A'), g('sum', 'mux4', 'A n n A B C', 'S'), g('carry', 'mux4', '0 A A 1 B C', 'K')],
    outs: outs('Carry=K Sum=S'),
    board: {
      w: 58, h: 52, at: { A: [2, 8], n: [12, 14], B: [2, 38], C: [2, 45], sum: [28, 4], carry: [28, 29], 'out:Sum': [50, 7], 'out:Carry': [50, 32] },
      sides: { A: 'r', B: 'r', C: 'r', 'out:Sum': 'l', 'out:Carry': 'l' },
      tell: (v) => {
        const [k, a] = [v('B') * 2 + v('C'), v('A')]
        return { title: `${a} + ${v('B')} + ${v('C')} = ${a + v('B') + v('C')}: carry ${v('Carry')}, sum ${v('Sum')}.`, text: `B and C choose input ${k} of both. There the sum has ${k === 1 || k === 2 ? "A'" : 'A'} and the carry has ${['0', 'A', 'A', '1'][k]}.` }
      },
    },
  },
  mux8: {
    ins: [...eight.map((k) => `I${k}`), 'S2', 'S1', 'S0'],
    gates: [g('low', 'mux4', 'I0 I1 I2 I3 S1 S0', 'P'), g('high', 'mux4', 'I4 I5 I6 I7 S1 S0', 'Q'), g('last', 'mux2', 'P Q S2', 'Y')],
    outs: outs('Y'),
    board: {
      w: 68, h: 64, at: { ...each(eight, (k) => [`I${k}`, [2, 2 + 6 * k + (k > 3 ? 3 : 0)]]), low: [20, 8], high: [20, 35], last: [44, 22], S1: [20, 58], S0: [28, 58], S2: [46, 58], 'out:Y': [60, 24] },
      sides: { ...each(eight, (k) => [`I${k}`, 'r']), S2: 't', S1: 't', S0: 't', 'out:Y': 'l' },
      tags: [['P', 35, 11.6], ['Q', 35, 38.6]],
      words: [{ name: 'S', bits: ['S2', 'S1', 'S0'] }],
      tell: (v) => {
        const s = v('S')
        return { title: `S = ${bin(s, 3)}, so Y follows I${s}: ${v('Y')}.`, text: `S1 S0 = ${bin(s % 4, 2)} opens input ${s % 4} of both 4:1 multiplexers, so I${s % 4} and I${(s % 4) + 4} come through. Then S2 = ${s >> 2} keeps the ${s > 3 ? 'lower' : 'upper'} one.` }
      },
    },
  },
  dec24: {
    ins: ['A1', 'A0', 'E'], gates: dec2, outs: outs('D0 D1 D2 D3'),
    board: {
      w: 62, h: 48, at: { A1: [2, 8], A0: [2, 20], E: [2, 36], n1: [14, 10], n0: [14, 22], ...each([0, 1, 2, 3], (k) => [`D${k}`, [38, 4 + 10 * k]]), ...each([0, 1, 2, 3], (k) => [`out:D${k}`, [54, 6 + 10 * k]]) },
      sides: { A1: 'r', A0: 'r', E: 'r', ...each([0, 1, 2, 3], (k) => [`out:D${k}`, 'l']) },
      words: [{ name: 'A', bits: ['A1', 'A0'] }],
      tell: (v) => (v('E') ? { title: `The code is ${v('A1')}${v('A0')}, so line D${v('A')} is on.`, text: 'Each AND gate waits for one code only. Exactly one of them gets its own, and the other three stay off.' } : { title: 'E = 0: every line is off.', text: 'Each AND gate also needs E, so without it no code can switch a line on.' }),
    },
  },
  dec38: {
    ins: ['A2', 'A1', 'A0'],
    gates: [g('n', 'not', 'A2'), g('low', 'dec2', 'A1 A0 n', 'D0 D1 D2 D3'), g('high', 'dec2', 'A1 A0 A2', 'D4 D5 D6 D7')],
    outs: outs('D0 D1 D2 D3 D4 D5 D6 D7'),
    board: {
      w: 58, h: 56, at: { A2: [2, 8], A1: [2, 22], A0: [2, 34], n: [12, 14], low: [26, 8], high: [26, 35], ...each(eight, (k) => [`out:D${k}`, [50, 2 + 6 * k + (k > 3 ? 3 : 0)]]) },
      sides: { A2: 'r', A1: 'r', A0: 'r', ...each(eight, (k) => [`out:D${k}`, 'l']) },
      words: [{ name: 'A', bits: ['A2', 'A1', 'A0'] }],
      tell: (v) => ({ title: `The code is ${bin(v('A'), 3)}, so line D${v('A')} is on.`, text: `A2 = ${v('A2')} lets only the ${v('A2') ? 'lower' : 'upper'} decoder speak. It reads A1 A0 = ${v('A1')}${v('A0')} and switches on its line ${v('A') % 4}.` }),
    },
  },
  'dec-adder': {
    ins: ['A', 'B', 'C'],
    gates: [g('dec', 'dec3', 'A B C', 'D0 D1 D2 D3 D4 D5 D6 D7'), g('S', 'or', 'D1 D2 D4 D7'), g('K', 'or', 'D3 D5 D6 D7')],
    outs: outs('Carry=K Sum=S'),
    board: {
      w: 60, h: 34, at: { A: [2, 6], B: [2, 15], C: [2, 24], dec: [11, 7], S: [42, 4], K: [42, 20], 'out:Sum': [53, 7], 'out:Carry': [53, 23] },
      sides: { A: 'r', B: 'r', C: 'r', 'out:Sum': 'l', 'out:Carry': 'l' },
      tell: (v) => {
        const r = v('A') * 4 + v('B') * 2 + v('C')
        return { title: `${v('A')} + ${v('B')} + ${v('C')} = ${v('A') + v('B') + v('C')}: carry ${v('Carry')}, sum ${v('Sum')}.`, text: `Line D${r} is on. ${r ? `It goes to ${[1, 2, 4].includes(r) ? 'the OR gate of the sum only' : r === 7 ? 'both OR gates' : 'the OR gate of the carry only'}.` : 'It goes to no OR gate, so both lamps stay dark.'}` }
      },
    },
  },
  encoder4: {
    ins: ['D3', 'D2', 'D1', 'D0'], gates: [g('X1', 'or', 'D3 D2'), g('X0', 'or', 'D3 D1')], outs: outs('X1 X0'),
    board: {
      w: 44, h: 42, at: { D3: [2, 3], D2: [2, 13], D1: [2, 23], D0: [2, 34], X1: [20, 8], X0: [20, 22], 'out:X1': [36, 9], 'out:X0': [36, 23] },
      sides: { D3: 'r', D2: 'r', D1: 'r', D0: 'r', 'out:X1': 'l', 'out:X0': 'l' },
      words: [{ name: 'X', bits: ['X1', 'X0'] }],
      tell: (v) => {
        const ask = [3, 2, 1, 0].filter((k) => v(`D${k}`))
        const x = `${v('X1')}${v('X0')}`
        if (!ask.length) return { title: 'Nobody asks, and the code is 00.', text: 'That is also the code of D0. This encoder cannot tell the two apart.' }
        if (ask.length === 1) return { title: `D${ask[0]} asks, and the code is ${x}.`, text: ask[0] ? 'With one input at 1 the code is right.' : 'D0 goes to no gate at all: its code is what is left when the others are 0.' }
        return { title: `D${ask.join(' and D')} ask, and the code is ${x}, which is ${v('X')}.`, text: ask.includes(v('X')) ? 'The codes of all who ask are mixed by OR. This time the mix happens to be the highest of them.' : `The codes of all who ask are mixed by OR, and D${v('X')} did not even ask. The answer is wrong.` }
      },
    },
  },
  priority4: {
    ins: ['D3', 'D2', 'D1', 'D0'],
    gates: [g('X1', 'or', 'D3 D2'), g('n', 'not', 'D2'), g('t', 'and', 'n D1'), g('X0', 'or', 'D3 t'), g('V', 'or', 'X1 D1 D0')],
    outs: outs('X1 X0 V'),
    board: {
      w: 62, h: 46, at: { D3: [2, 3], D2: [2, 13], D1: [2, 25], D0: [2, 37], X1: [38, 4], n: [13, 17], t: [25, 19], X0: [38, 17], V: [38, 32], 'out:X1': [54, 5], 'out:X0': [54, 18], 'out:V': [54, 34] },
      sides: { D3: 'r', D2: 'r', D1: 'r', D0: 'r', 'out:X1': 'l', 'out:X0': 'l', 'out:V': 'l' },
      words: [{ name: 'X', bits: ['X1', 'X0'] }],
      tell: (v) => {
        const ask = [3, 2, 1, 0].filter((k) => v(`D${k}`))
        if (!ask.length) return { title: 'Nobody asks, so V = 0.', text: 'The code 00 means nothing now. V tells the reader of the code to ignore it.' }
        return { title: `${ask.length > 1 ? `D${ask.join(' and D')} ask` : `D${ask[0]} asks`}, and the code is ${v('X1')}${v('X0')}: D${ask[0]}${ask.length > 1 ? ' wins' : ''}.`, text: ask.length > 1 ? 'The highest number goes first. Those below it change nothing in the code.' : 'V = 1 says that the code can be trusted.' }
      },
    },
  },
  compare4: {
    ins: [...bits('A'), ...bits('B')],
    gates: [...four.map((k) => g(`c${k}`, 'cmp', `A${k} B${k} ${k === 3 ? '1' : `E${k + 1}`}`, `G${k} L${k} E${k}`)), g('G', 'or', 'G3 G2 G1 G0'), g('L', 'or', 'L3 L2 L1 L0')],
    outs: outs('G E=E0 L'),
    board: {
      w: 92, h: 60,
      at: { ...each(four, (k) => [`c${k}`, [6 + 18 * (3 - k), 12]]), ...each(four, (k) => [`A${k}`, [7 + 18 * (3 - k), 2]]), ...each(four, (k) => [`B${k}`, [13 + 18 * (3 - k), 2]]), G: [74, 32], L: [74, 46], 'out:E': [86, 16], 'out:G': [86, 35], 'out:L': [86, 49] },
      sides: { 'out:E': 'l', 'out:G': 'l', 'out:L': 'l' },
      tags: [['equal', 21, 16.4], ['equal', 39, 16.4], ['equal', 57, 16.4]],
      words: [{ name: 'A', bits: bits('A') }, { name: 'B', bits: bits('B') }],
      tell: (v) => {
        const [a, b] = [v('A'), v('B')]
        const k = four.find((j) => v(`A${j}`) !== v(`B${j}`))
        if (k === undefined) return { title: `${a} = ${b}.`, text: 'No place differs, so the question runs through all four and comes out as E = 1.' }
        return { title: `${a} ${a > b ? '>' : '<'} ${b}.`, text: `Place ${k} is the first from the left that differs, and it decides. ${k ? 'The places to its right are never asked, whatever they hold.' : 'It is the last one, so this is the longest wait.'}` }
      },
    },
  },
  parity: {
    ins: [...bits('D'), ...bits('X'), 'XP'],
    gates: [
      g('p1', 'xor', 'D3 D2'), g('p2', 'xor', 'D1 D0'), g('P', 'xor', 'p1 p2'),
      ...four.map((k) => g(`R${k}`, 'xor', `X${k} D${k}`)), g('RP', 'xor', 'XP P'),
      g('q1', 'xor', 'R3 R2'), g('q2', 'xor', 'R1 R0'), g('q3', 'xor', 'q1 q2'), g('F', 'xor', 'q3 RP'),
    ],
    outs: outs('F'),
    board: {
      w: 112, h: 74,
      at: {
        ...each(four, (k) => [`D${k}`, [2, parityRow(k) + 2]]), ...each(four, (k) => [`X${k}`, [44, parityRow(k) - 1]]), ...each(four, (k) => [`R${k}`, [56, parityRow(k)]]),
        p1: [18, 48], p2: [18, 61], P: [32, 55], XP: [44, 53], RP: [56, 55], q1: [70, 9], q2: [70, 31], q3: [82, 20], F: [92, 36], 'out:F': [104, 37],
      },
      sides: { ...each(four, (k) => [`D${k}`, 'r']), ...each(four, (k) => [`X${k}`, 'r']), XP: 'r', 'out:F': 'l' },
      tags: [['sent', 38, 5.5], ['received', 66, 5]],
      words: [{ name: 'D', bits: bits('D') }],
      tell: (v) => {
        const n = [...bits('X'), 'XP'].filter((x) => v(x)).length
        const d = bin(v('D'))
        const sent = `The sender adds P = ${v('P')} to ${d}, so that the number of 1s is even.`
        return n === 0 ? { title: 'Nothing was flipped, and F = 0.', text: `${sent} It still is when it arrives.` }
          : n % 2 ? { title: `${n} ${n === 1 ? 'bit was' : 'bits were'} flipped, and F = 1: the error is seen.`, text: `${sent} An odd number of flips makes it odd. Which bit it was, F cannot say.` }
          : { title: `${n} bits were flipped, but F = 0: nobody notices.`, text: `${sent} An even number of flips leaves it even, so the check is passed with wrong data.` }
      },
    },
  },
}
