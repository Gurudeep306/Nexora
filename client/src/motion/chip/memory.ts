/*
  The blocks and boards of chapter 6: loops, latches, flip-flops and ripple
  counters. Same rules as parts.ts. A latch names its two gates q and qn, so
  that a starting value can be given to it (`begin` in net.ts). Synchronous
  circuits are not here: seq.ts builds them from their equations.
*/
import type { Bit, Circuit, Gate } from './net.ts'
import { bin, g, outs, type Part } from './kit.ts'

const latch = (clear = false): Gate[] => [
  g('nd', 'not', 'D'), g('s', 'nand', `D E${clear ? ' CL' : ''}`), g('r', 'nand', 'nd E'),
  g('q', 'nand', 's qn'), g('qn', 'nand', `r q${clear ? ' CL' : ''}`),
]
const flop = (clear = false): Gate[] => [
  g('n', 'not', 'CLK'), g('m', clear ? 'dlatchc' : 'dlatch', `D n${clear ? ' CL' : ''}`, 'M mn'), g('s', clear ? 'dlatchc' : 'dlatch', `M CLK${clear ? ' CL' : ''}`, 'Q qn'),
]
const tellLatch = ([d, e]: Bit[], [q]: Bit[]) => (e ? `E = 1: the window is open, and Q shows whatever D is: ${d}.` : `E = 0: the window is shut. Two NAND gates hold each other at Q = ${q}, whatever D does.`)
const tellFlop = ([d, c]: Bit[], [q]: Bit[]) => (c
  ? `CLK = 1: the first latch is shut and the second one shows what the first one caught, ${q}. D is ${d} now, and nobody looks at it.`
  : `CLK = 0: the first latch is open and follows D = ${d}. The second one is shut and holds Q = ${q}.`)

export const MEMORY_PARTS: Record<string, Part> = {
  dlatch: {
    name: 'D latch', short: 'D latch', size: [10, 8], scale: 6,
    pins: { D: ['l', 2], E: ['l', 6], Q: ['r', 2], "Q'": ['r', 6] },
    circuit: { ins: ['D', 'E'], gates: latch(), outs: outs("Q=q Q'=qn"), loop: {}, board: { w: 60, h: 48, at: { nd: [8, 22], s: [22, 8], r: [22, 30], q: [42, 9], qn: [42, 33] } } },
    tell: tellLatch,
  },
  dlatchc: {
    name: 'D latch with clear', short: 'D latch', size: [10, 10], scale: 6,
    pins: { D: ['l', 2], E: ['l', 6], CL: ['b', 5], Q: ['r', 2], "Q'": ['r', 6] },
    circuit: { ins: ['D', 'E', 'CL'], gates: latch(true), outs: outs("Q=q Q'=qn"), loop: {}, board: { w: 60, h: 60, at: { nd: [8, 22], s: [22, 8], r: [22, 30], q: [42, 9], qn: [42, 32] } } },
    tell: ([d, e, c], [q]) => (c ? tellLatch([d, e], [q]) : 'CLR\' = 0 holds the latch at 0, whatever D and E say.'),
  },
  dff: {
    name: 'D flip-flop', short: 'D FF', size: [10, 10], scale: 5,
    pins: { D: ['l', 2], CLK: ['l', 8], Q: ['r', 2], "Q'": ['r', 8] },
    circuit: { ins: ['D', 'CLK'], gates: flop(), outs: outs("Q Q'=qn"), loop: {}, board: { w: 50, h: 50, at: { n: [4, 24], m: [15, 8], s: [31, 8] }, tags: [['first latch', 20, 6], ['second latch', 36, 6]] } },
    tell: tellFlop,
  },
  dffc: {
    name: 'D flip-flop with clear', short: 'D FF', size: [10, 10], scale: 5,
    pins: { D: ['l', 2], CLK: ['l', 8], CL: ['b', 5], Q: ['r', 2], "Q'": ['r', 8] },
    circuit: { ins: ['D', 'CLK', 'CL'], gates: flop(true), outs: outs("Q Q'=qn"), loop: {}, board: { w: 50, h: 50, at: { n: [4, 26], m: [15, 8], s: [31, 8] }, tags: [['first latch', 20, 6], ['second latch', 36, 6]] } },
    tell: ([d, c, clr], [q]) => (clr ? tellFlop([d, c], [q]) : "CLR' = 0 empties both latches at once. It does not wait for the clock."),
  },
}

const pair = (op: 'nor' | 'nand'): Circuit => {
  const nor = op === 'nor'
  const [top, low] = nor ? ['R', 'S'] : ["S'", "R'"]
  return {
    ins: nor ? ['S', 'R'] : ["S'", "R'"],
    gates: [g('q', op, `${top} qn`), g('qn', op, `q ${low}`)],
    outs: outs("Q=q Q'=qn"), loop: { q: 0, qn: 1 },
    board: {
      w: 54, h: 38, at: { [top]: [4, 4], q: [25, 4], [low]: [4, 30], qn: [25, 26], 'out:Q': [46, 5], "out:Q'": [46, 27] },
      sides: { [top]: 'r', [low]: 'r', 'out:Q': 'l', "out:Q'": 'l' },
      show: nor ? ['S', 'R', 'q', 'qn'] : ["S'", "R'", 'q', 'qn'],
      tell: (v) => {
        const [s, r] = nor ? [v('S'), v('R')] : [1 - v("S'"), 1 - v("R'")]
        const [q, qn] = [v('Q'), v("Q'")]
        const one = nor ? 1 : 0
        if (s && r) return { title: `Both at ${one}: Q = Q' = ${q}.`, text: `Each gate is forced by its own switch, so the two outputs are no longer opposite. This input is forbidden because of what comes next: let both go at the same moment.` }
        if (s) return { title: 'Set: Q = 1.', text: nor ? "S = 1 forces the lower NOR to 0. The upper one now sees two 0s and gives 1." : "S' = 0 forces the upper NAND to 1. The lower one now sees two 1s and gives 0." }
        if (r) return { title: 'Reset: Q = 0.', text: nor ? 'R = 1 forces the upper NOR to 0. The lower one now sees two 0s and gives 1.' : "R' = 0 forces the lower NAND to 1. The upper one now sees two 1s and gives 0." }
        return q === qn ? { title: 'Q and Q\' are chasing each other.', text: 'Both gates see the same thing at the same moment, so both change together, again and again.' }
          : { title: `Hold: Q stays ${q}.`, text: `Both switches rest at ${1 - one}, and each gate keeps the other where it is. The same switches can go with Q = 0 or with Q = 1: this is memory.` }
      },
    },
  }
}
const COUNT = ['Q2', 'Q1', 'Q0']
/** Flip-flops in a row, each clocked by the one before it. */
const ripple = (from: 'q' | 'n', mod?: 6): Circuit => {
  const t = [0, 1, 2]
  const op = mod ? 'dffc' : 'dff'
  return {
    ins: ['CLK'],
    gates: [...t.map((k) => g(`f${k}`, op, `n${k} ${k ? (from === 'n' ? `n${k - 1}` : `Q${k - 1}`) : 'CLK'}${mod ? ' clr' : ''}`, `Q${k} n${k}`)), ...(mod ? [g('clr', 'nand', 'Q2 Q1')] : [])],
    outs: outs('Q2 Q1 Q0'), loop: { Q0: 0, Q1: 0, Q2: 0 }, names: { clr: "CLR'" },
    board: {
      w: mod ? 96 : 84, h: mod ? 48 : 34,
      at: { CLK: [2, 18], ...Object.fromEntries(t.map((k) => [`f${k}`, [14 + 23 * k, 12] as [number, number]])), ...Object.fromEntries(t.map((k) => [`out:Q${k}`, [29 + 23 * k, 2] as [number, number]])), ...(mod ? { clr: [84, 32] as [number, number] } : {}) },
      sides: { CLK: 'r', ...Object.fromEntries(t.map((k) => [`out:Q${k}`, 'b' as const])) },
      clock: 'CLK', beat: 12, words: [{ name: 'N', bits: COUNT }], show: ['CLK', 'Q0', 'Q1', 'Q2', ...(mod ? ['clr'] : [])], state: { bits: COUNT },
      tell: (v) => ({
        title: `The counter stands at ${v('N')}, which is ${bin(v('N'), 3)}.`,
        text: mod ? "The NAND gate watches for Q2 = Q1 = 1, which is 6. The moment that comes, CLR' = 0 empties all three, without waiting for the clock."
          : `Each flip-flop gets its own Q' back, so it turns over at every edge of its clock. That clock is the ${from === 'n' ? "Q' of the one before it, which rises when Q falls" : 'Q of the one before it'}.`,
      }),
    },
  }
}

/** Four flip-flops side by side, all on one clock; what goes into the first one makes the difference. */
const march = (first: 'X' | 'ring' | 'johnson' | 'lfsr'): Circuit => {
  const t = [3, 2, 1, 0]
  const to = { X: 'X', ring: 'Q0', johnson: 'n0', lfsr: 'xor' }[first]
  return {
    ins: [...(first === 'X' ? ['X'] : []), 'CLK'],
    gates: [...t.map((k, i) => g(`f${k}`, 'dff', `${i ? `Q${k + 1}` : to} CLK`, `Q${k} n${k}`)), ...(first === 'lfsr' ? [g('xor', 'xor', 'Q1 Q0')] : [])],
    outs: outs('Q3 Q2 Q1 Q0'), loop: { Q3: first === 'X' ? 0 : 1, Q2: 0, Q1: 0, Q0: 0 },
    board: {
      w: 98, h: 44,
      at: { CLK: [2, 37], ...(first === 'X' ? { X: [2, 12] as [number, number] } : {}), ...(first === 'lfsr' ? { xor: [82, 30, 'flip'] as [number, number, 'flip'] } : {}), ...Object.fromEntries(t.flatMap((k, i) => [[`f${k}`, [13 + 20 * i, 12] as [number, number]], [`out:Q${k}`, [25 + 20 * i, 2] as [number, number]]])) },
      sides: { CLK: 'r', X: 'r', ...Object.fromEntries(t.map((k) => [`out:Q${k}`, 'b' as const])) },
      clock: 'CLK', beat: 9, show: ['CLK', ...(first === 'X' ? ['X'] : []), 'Q3', 'Q2', 'Q1', 'Q0'],
      state: { bits: ['Q3', 'Q2', 'Q1', 'Q0'], ins: first === 'X' ? ['X'] : [] },
      tell: (v) => {
        const now = t.map((k) => v(`Q${k}`)).join('')
        const into = first === 'X' ? v('X') : first === 'ring' ? v('Q0') : first === 'johnson' ? 1 - v('Q0') : v('Q1') ^ v('Q0')
        const why = { X: `X = ${into} waits at the left`, ring: `Q0 = ${into} runs back to the left`, johnson: `Q0 runs back turned round, as ${into}`, lfsr: `Q1 ⊕ Q0 = ${into} runs back to the left` }[first]
        return { title: `The register holds ${now}.`, text: `${why}, so after the next edge it holds ${into}${now.slice(0, 3)}: every bit has moved one place to the right.` }
      },
    },
  }
}

export const MEMORY_BOARDS: Record<string, Circuit> = {
  'or-loop': {
    ins: ['X'], gates: [g('q', 'or', 'X q')], outs: outs('Q=q'), loop: { q: 0 },
    board: {
      w: 38, h: 22, at: { X: [3, 5], q: [15, 5], 'out:Q': [30, 6] }, sides: { X: 'r', 'out:Q': 'l' }, show: ['X', 'q'],
      tell: (v) => (v('X') ? { title: 'X = 1, so Q = 1.', text: 'The 1 also runs back to the lower input.' } : v('Q')
        ? { title: 'X = 0, and Q is still 1.', text: 'The gate feeds itself its own 1. X has let go, but nothing can bring Q back to 0: this loop catches one 1 and keeps it.' }
        : { title: 'X = 0 and Q = 0.', text: 'The loop holds a 0. Switch X on once, then off again.' }),
    },
  },
  majority: {
    ins: ['A', 'B'], gates: [g('a1', 'and', 'A q'), g('a2', 'and', 'A B'), g('a3', 'and', 'q B'), g('q', 'or', 'a1 a2 a3')], outs: outs('Q=q'), loop: { q: 0 },
    board: {
      w: 62, h: 42, at: { A: [3, 5], B: [3, 32], a1: [22, 5], a2: [22, 17], a3: [22, 29], q: [38, 16], 'out:Q': [54, 18] }, sides: { A: 'r', B: 'r', 'out:Q': 'l' }, show: ['A', 'B', 'q'],
      tell: (v) => {
        const [a, b, q] = [v('A'), v('B'), v('Q')]
        return a === b ? { title: `A = B = ${a}, so Q = ${q}.`, text: 'Two of the three votes agree already, so the vote of Q itself does not count.' }
          : { title: `A and B differ, and Q stays ${q}.`, text: `One vote for 0 and one for 1: the old Q decides, and it votes for itself. Here the circuit remembers.` }
      },
    },
  },
  ring: {
    ins: ['E'], gates: [g('n1', 'nand', 'E q'), g('n2', 'not', 'n1'), g('q', 'not', 'n2')], outs: outs('Q=q'), loop: { n1: 1, n2: 0, q: 1 },
    board: {
      w: 62, h: 24, at: { E: [3, 5], n1: [15, 5], n2: [28, 6], q: [41, 6], 'out:Q': [54, 6] }, sides: { E: 'r', 'out:Q': 'l' }, show: ['E', 'n1', 'n2', 'q'],
      tell: (v) => (v('E') ? { title: 'E = 1: the ring never comes to rest.', text: 'The bit is turned round three times on its way, so it always comes back as the opposite of what left. One round takes three gate times, so Q has a period of six.' }
        : { title: 'E = 0: the ring is stopped.', text: 'The NAND gate gives 1 whatever comes back, and the other two follow.' }),
    },
  },
  'nor-latch': pair('nor'),
  'nand-latch': pair('nand'),
  'd-latch': {
    ins: ['D', 'E'], gates: latch(), outs: outs("Q=q Q'=qn"), loop: { q: 0, qn: 1 },
    board: {
      w: 72, h: 44, at: { D: [3, 5], E: [3, 27], nd: [12, 17], s: [27, 5], r: [27, 27], q: [46, 6], qn: [46, 30], 'out:Q': [64, 7], "out:Q'": [64, 31] }, sides: { D: 'r', E: 'r', 'out:Q': 'l', "out:Q'": 'l' }, show: ['D', 'E', 'q'],
      tell: (v) => ({ title: v('E') ? `E = 1, so Q follows D: ${v('Q')}.` : `E = 0, and Q stays ${v('Q')}.`, text: v('E') ? 'One of the two middle gates gives 0: the upper one sets the pair, the lower one resets it. They can never both do it, because one gets D and the other D\'.' : `Both middle gates give 1 now, so the pair on the right only listens to itself. ${v('D') === v('Q') ? 'Flip D: nothing will move behind them.' : 'D is different already, and nothing behind them moves.'}` }),
    },
  },
  camera: {
    ins: ['D', 'CLK'], gates: [g('l', 'dlatch', 'D CLK', 'ql ln'), g('f', 'dff', 'D CLK', 'qf fn')], outs: outs('QL=ql QF=qf'), loop: { ql: 0, qf: 0 },
    board: {
      w: 54, h: 42, at: { D: [3, 5], CLK: [3, 33], l: [22, 5], f: [22, 25], 'out:QL': [44, 5], 'out:QF': [44, 25] }, sides: { D: 'r', CLK: 'r', 'out:QL': 'l', 'out:QF': 'l' },
      tags: [['latch', 38, 4.5], ['flip-flop', 38, 24.5]], show: ['D', 'CLK', 'ql', 'qf'],
      tell: (v) => ({
        title: v('CLK') ? `CLK = 1: the latch follows D, the flip-flop keeps ${v('QF')}.` : `CLK = 0: both keep what they have, ${v('QL')} and ${v('QF')}.`,
        text: v('CLK') ? 'Flip D now, more than once. The latch is a window and lets every change through; the flip-flop took its picture when CLK rose.' : 'Set D, then switch CLK on. At that edge both take D over.',
      }),
    },
  },
  'jk-level': {
    ins: ['J', 'K', 'CLK'], gates: [g('s', 'nand', 'qn J CLK'), g('r', 'nand', 'CLK K q'), g('q', 'nand', 's qn'), g('qn', 'nand', 'q r')], outs: outs('Q=q'), loop: { q: 0, qn: 1 }, names: { qn: "Q'" },
    board: {
      w: 64, h: 50, at: { J: [3, 10], CLK: [3, 21], K: [3, 32], s: [21, 8], r: [21, 30], q: [40, 10], qn: [40, 30], 'out:Q': [56, 11] }, sides: { J: 'r', CLK: 'r', K: 'r', 'out:Q': 'l' }, show: ['CLK', 'q', 'qn'],
      tell: (v) => jk(v('J'), v('K'), v('CLK'), v('Q'), true),
    },
  },
  'jk-edge': {
    ins: ['J', 'K', 'CLK'], gates: [g('a', 'and', 'J qn'), g('nk', 'not', 'K'), g('b', 'and', 'nk Q'), g('d', 'or', 'a b'), g('f', 'dff', 'd CLK', 'Q qn')], outs: outs('Q'), loop: { Q: 0 }, names: { d: 'D' },
    board: {
      w: 80, h: 44, at: { J: [3, 8], K: [3, 18], CLK: [3, 36], nk: [12, 18], a: [23, 8], b: [23, 18], d: [36, 13], f: [50, 14], 'out:Q': [72, 14] }, sides: { J: 'r', CLK: 'r', K: 'r', 'out:Q': 'l' }, show: ['CLK', 'd', 'Q'],
      tell: (v) => jk(v('J'), v('K'), v('CLK'), v('Q'), false),
    },
  },
  shot: {
    ins: ['D', 'CLK'], gates: [g('f', 'dff', 'D CLK', 'Q qn')], outs: outs('Q'), loop: { Q: 0 },
    board: { w: 44, h: 22, at: { D: [3, 6], CLK: [3, 12], f: [17, 6], 'out:Q': [36, 6] }, sides: { D: 'r', CLK: 'r', 'out:Q': 'l' }, show: ['D', 'CLK', 'Q'], tell: (v) => ({ title: `Q = ${v('Q')}.`, text: '' }) },
  },
  shift: march('X'),
  'shift-ring': march('ring'),
  'shift-johnson': march('johnson'),
  'shift-lfsr': march('lfsr'),
  'ripple-up': ripple('n'),
  'ripple-down': ripple('q'),
  'ripple-mod6': ripple('n', 6),
}
function jk(j: number, k: number, c: number, q: number, level: boolean) {
  const does = j && k ? 'turn over' : j ? 'set' : k ? 'reset' : 'hold'
  if (!level) return { title: `J = ${j}, K = ${k}: at the next edge it will ${does}. Q = ${q}.`, text: j && k ? 'D is the opposite of Q. The edge takes it over once; the new D that follows has to wait for the next edge.' : 'JQ\' + K\'Q makes the D of the next edge.' }
  if (!c) return { title: `CLK = 0: Q holds ${q}.`, text: `With J = ${j} and K = ${k} it will ${does} when the clock comes.` }
  return j && k ? { title: 'J = K = 1 and CLK = 1: Q races round.', text: 'Q turns over, and the new Q comes back to the first gates while the clock is still 1. So it turns over again, and again, until the clock falls.' }
    : { title: `J = ${j}, K = ${k}: ${does}. Q = ${q}.`, text: 'Only one of the first two gates can act, so there is one change at most.' }
}
