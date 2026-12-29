/*
  The closing scene of Digital Logic: a door lock with a code, from the parts
  of all chapters. Three digits of two bits are the code. A key puts its two
  bits on the wires, and the pulse that follows lets both counters look at
  them. Same rules as parts.ts: only the places are given here.
*/
import { bin, g, outs, type Part } from './kit.ts'
import type { Bit, Circuit } from './net.ts'

const CODE = ['A1', 'A0', 'B1', 'B0', 'C1', 'C0']
const nth = ['first', 'second', 'third']
const PLURAL = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

/** The counter of right digits. `held`: OPEN comes from a flip-flop of its own instead of from a gate. */
const steps = (held: boolean): Part => ({
  name: 'Digits that were right', short: 'Right digits', size: [22, held ? 20 : 16], scale: 4,
  pins: { OK: ['l', 3], STOP: ['l', 7], CLK: ['l', 13], CL: ['b', 11], S1: ['r', 3], S0: ['r', 7], OPEN: ['r', held ? 15 : 12] },
  circuit: {
    ins: ['OK', 'STOP', 'CLK', 'CL'],
    gates: [
      g('go', 'not', 'STOP'), g('up', 'xor', 'S1 S0'), g('d1', 'and', 'OK go up'), g('d0', 'and', 'OK go n0'), g('f1', 'dffc', 'd1 CLK CL', 'S1 n1'), g('f0', 'dffc', 'd0 CLK CL', 'S0 n0'),
      ...(held ? [g('last', 'and', 'd1 d0'), g('fo', 'dffc', 'last CLK CL', 'OPEN no')] : [g('OPEN', 'and', 'S1 S0')]),
    ],
    outs: outs('S1 S0 OPEN'), loop: {},
    board: held ? { w: 88, h: 80, at: { go: [8, 26], up: [18, 3], d1: [32, 7], d0: [32, 33], f1: [52, 7], f0: [52, 31], last: [42, 53], fo: [58, 58] } } : { w: 88, h: 64, at: { go: [8, 26], up: [18, 3], d1: [32, 7], d0: [32, 33], f1: [48, 7], f0: [48, 33], OPEN: [72, 45] } },
  },
  tell: (_, [s1, s0, open]) => (open ? `Two flip-flops hold 11: all three digits were right. ${held ? 'A third flip-flop took that over at the same edge, and it' : 'The AND gate at the end'} opens the door.` : `Two flip-flops hold ${s1}${s0}: ${PLURAL(s1 * 2 + s0, 'digit')} right so far. A right key counts on, a wrong one loads 00.`),
})

export const LOCK_PARTS: Record<string, Part> = {
  lockcode: {
    name: 'Which digit comes next', short: 'Next digit', size: [16, 22], scale: 4,
    pins: { A1: ['l', 2], A0: ['l', 5], B1: ['l', 9], B0: ['l', 12], C1: ['l', 16], C0: ['l', 19], S1: ['b', 5], S0: ['b', 10], E1: ['r', 6], E0: ['r', 16] },
    circuit: {
      ins: [...CODE, 'S1', 'S0'],
      gates: [g('hi', 'mux4', 'A1 B1 C1 0 S1 S0', 'E1'), g('lo', 'mux4', 'A0 B0 C0 0 S1 S0', 'E0')],
      outs: outs('E1 E0'),
      board: { w: 64, h: 88, at: { hi: [42, 14], lo: [42, 54] } },
    },
    tell: (i, o) => `Two multiplexers, one for each bit of a digit. S = ${i[6]}${i[7]} opens ${i[6] && i[7] ? 'the empty input' : `the way of the ${nth[i[6] * 2 + i[7]]} digit`}, so ${o.join('')} comes out.`,
  },
  locksame: {
    name: 'Is it the same digit?', short: 'Same?', size: [12, 14], scale: 4,
    pins: { E1: ['l', 2], E0: ['l', 5], K1: ['l', 9], K0: ['l', 12], OK: ['r', 7] },
    circuit: { ins: ['E1', 'E0', 'K1', 'K0'], gates: [g('x1', 'xnor', 'E1 K1'), g('x0', 'xnor', 'E0 K0'), g('OK', 'and', 'x1 x0')], outs: outs('OK'), board: { w: 48, h: 56, at: { x1: [19, 12], x0: [19, 36], OK: [34, 25] } } },
    tell: (i, [ok]) => `It holds ${i[0]}${i[1]} against ${i[2]}${i[3]}, place by place. ${ok ? 'Both places agree, so OK = 1.' : 'They differ, so OK = 0.'}`,
  },
  locksteps: steps(false),
  lockstepsr: steps(true),
  locktries: {
    name: 'Wrong tries', short: 'Wrong tries', size: [22, 16], scale: 4,
    pins: { OK: ['l', 3], OPEN: ['l', 7], CLK: ['l', 13], CL: ['b', 11], W1: ['r', 3], W0: ['r', 7], STOP: ['r', 12] },
    circuit: {
      ins: ['OK', 'OPEN', 'CLK', 'CL'],
      gates: [g('bad', 'nor', 'OK OPEN STOP'), g('keep', 'not', 'OPEN'), g('c', 'and', 'W0 bad'), g('x1', 'xor', 'W1 c'), g('x0', 'xor', 'W0 bad'), g('d1', 'and', 'x1 keep'), g('d0', 'and', 'x0 keep'), g('f1', 'dffc', 'd1 CLK CL', 'W1 m1'), g('f0', 'dffc', 'd0 CLK CL', 'W0 m0'), g('STOP', 'and', 'W1 W0')],
      outs: outs('W1 W0 STOP'), loop: {},
      board: { w: 88, h: 64, at: { bad: [7, 12], keep: [8, 29], c: [18, 13], x1: [29, 5], x0: [29, 34], d1: [41, 7], d0: [41, 33], f1: [54, 7], f0: [54, 33], STOP: [73, 45] } },
    },
    tell: (_, [w1, w0, stop]) => (stop ? 'Two flip-flops hold 11: three wrong tries. STOP goes back into both counters and freezes them.' : `Two flip-flops hold ${w1}${w0}: ${PLURAL(w1 * 2 + w0, 'wrong try').replace('trys', 'tries')} so far. Only an open door sets them back to 00.`),
  },
  lockface: {
    name: 'Display decoder', short: 'Display', size: [18, 18], scale: 4,
    pins: { W1: ['l', 5], W0: ['l', 12], ...Object.fromEntries([...'abcdefg'].map((s, k) => [s, ['r', 3 + 2 * k] as ['r', number]])) },
    circuit: {
      ins: ['W1', 'W0'],
      gates: [g('n', 'not', 'W0'), g('a', 'nand', 'W1 n'), g('b', 'nand', 'W1 W0'), g('c', 'buf', 'n'), g('e', 'buf', 'W0'), g('f', 'not', 'b')],
      outs: outs('a b c d=a e f g=a'),
      board: { w: 72, h: 72, at: { n: [11, 52], a: [34, 9], b: [26, 20], c: [48, 27], e: [48, 43], f: [48, 51] } },
    },
    tell: ([w1, w0]) => (w1 && w0 ? 'No tries are left, so it shows E.' : `${3 - w1 * 2 - w0} tries are left, and it switches on the segments of that digit.`),
  },
}

const y0 = [3, 9, 17, 23, 31, 37]
const lock = (held: boolean): Circuit => ({
  ins: [...CODE, 'K1', 'K0', 'CLK', "CLR'"],
  gates: [
    g('code', 'lockcode', `${CODE.join(' ')} S1 S0`, 'E1 E0'),
    g('same', 'locksame', 'E1 E0 K1 K0', 'OK'),
    g('steps', held ? 'lockstepsr' : 'locksteps', "OK STOP CLK CLR'", 'S1 S0 OPEN'),
    g('tries', 'locktries', "OK OPEN CLK CLR'", 'W1 W0 STOP'),
    g('face', 'lockface', 'W1 W0', 'a b c d e f g'),
  ],
  outs: outs('OPEN STOP a b c d e f g'), loop: { S1: 0, S0: 0, W1: 0, W0: 0 },
  board: {
    w: 116, h: 100,
    at: {
      ...Object.fromEntries(CODE.map((n, i): [string, [number, number]] => [n, [2, y0[i]]])), K1: [2, 47], K0: [2, 54], CLK: [2, 74], "CLR'": [2, 90],
      code: [15, 11], same: [40, 19], steps: [66, 8], tries: [34, 62], face: [66, 62],
      'out:OPEN': [106, 14], 'out:STOP': [106, 38], ...Object.fromEntries([...'abcdefg'].map((s, k): [string, [number, number]] => [`out:${s}`, [89, 52 + 6 * k]])),
    },
    sides: { ...Object.fromEntries([...CODE, 'K1', 'K0', 'CLK', "CLR'"].map((n) => [n, 'r' as const])), 'out:OPEN': 'l', 'out:STOP': 'l', ...Object.fromEntries([...'abcdefg'].map((s) => [`out:${s}`, 'l' as const])) },
    face: [96, 60, 16],
    clock: 'CLK', beat: 12, show: ['CLK', 'OK', 'OPEN', 'STOP'],
    words: [{ name: '1st digit', bits: ['A1', 'A0'] }, { name: '2nd digit', bits: ['B1', 'B0'] }, { name: '3rd digit', bits: ['C1', 'C0'] }, { name: 'K', bits: ['K1', 'K0'] }, { name: 'S', bits: ['S1', 'S0'] }, { name: 'W', bits: ['W1', 'W0'] }, { name: 'E', bits: ['E1', 'E0'] }],
    pad: {
      keys: [0, 1, 2, 3].map((k) => ({ name: String(k), set: { K1: (k >> 1) as Bit, K0: (k & 1) as Bit } })),
      clear: { name: "Owner's key", dip: "CLR'" },
      code: CODE.filter((_, i) => i % 2 === 0).map((n, i) => ({ name: nth[i], bits: [n, CODE[2 * i + 1]] })),
      demo: ['3', '1', '0', '3', '1', '2', '0'],
    },
    tell: (v) => {
      const [s, w, e] = [v('S'), v('W'), v('E')]
      if (v('STOP')) return { title: 'Three wrong tries: the lock is dead.', text: "STOP = 1 freezes both counters, so even the right code does nothing now. Only the owner's key empties the flip-flops." }
      if (v('OPEN')) return { title: 'The door is open.', text: 'Both counters stand still until the next key. That key shuts the door, and all three tries are back.' }
      const now = v('OK') ? `Key ${v('K')} is still on the wires, and it is the digit that comes next: OK = 1.` : `The lock now waits for ${e} (${bin(e, 2)}).`
      return { title: s ? `${PLURAL(s, 'digit')} right, ${3 - s} to go.` : w ? `Wrong key. ${PLURAL(3 - w, 'try').replace('trys', 'tries')} left.` : 'The door is shut.', text: s ? now : w ? `The counter of right digits is back at 0. ${now}` : now }
    },
  },
})
export const LOCK_BOARDS: Record<string, Circuit> = { lock: lock(false), 'lock-held': lock(true) }
