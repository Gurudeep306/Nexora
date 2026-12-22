import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Bits and bitwise operators: five pictures. Every number is drawn as the row
 * of bits it is. The code beside them is in in/<language>.ts.
 */

const num = (inp: Inputs, k: string, d: number, max: number) =>
  Math.min(max, Math.max(0, typeof inp[k] === 'number' && Number.isFinite(inp[k]) ? Math.trunc(inp[k]) : d))
const bits = (n: number, width: number) => Array.from({ length: width }, (_, i) => (n >> (width - 1 - i)) & 1)

/* ── Page 1: what a row of bits is worth ── */

export const row: Algorithm = {
  id: 'pl-bit-row',
  title: 'A number is a row of switches',
  legend: { active: 'looked at now', done: 'counted', dim: 'off' },
  inputs: [{ name: 'n', label: 'A number', type: 'number', default: '13', min: 0, max: 31 }],
  random: () => ({ n: String(rint(5, 31)) }),
  code: {},
  run: (inp) => {
    const n = num(inp, 'n', 13, 31)
    const b = bits(n, 5)
    return trace((t) => {
      const g = t.grid('row', [[16, 8, 4, 2, 1], b, ['', '', '', '', '']], { rowLabels: ['worth', 'bit', 'adds'] })
      t.step('start', `${n}, as the computer keeps it: five switches, on (1) or off (0).`)
      let sum = 0
      b.forEach((on, i) => {
        g.clear()
        for (let k = 0; k < i; k++) g.role(1, k, b[k] ? 'done' : 'dim')
        g.role(1, i, 'active')
        const worth = 16 >> i
        if (i === 1) t.ask({ q: `The next bit is ${on}. What does it add?`, answer: on ? '8' : '0', wrong: ['0', '1', '8'] })
        g.set(2, i, on ? worth : 0)
        sum += on ? worth : 0
        t.step('add', on ? `On, and worth ${worth}. So far: ${sum}.` : `Off: it adds nothing.`)
      })
      g.clear()
      for (let k = 0; k < 5; k++) g.role(1, k, b[k] ? 'done' : 'dim')
      t.print(String(n))
      t.step('print', `Together ${n}. Each place is worth twice the one to its right.`)
    })
  },
}

/* ── Page 2: two rows combined ── */

export const combine: Algorithm = {
  id: 'pl-bit-combine',
  title: 'Two rows of bits, one answer',
  legend: { active: 'the answer bit', compare: 'the two bits above', found: 'the answer', done: 'finished' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '12', min: 0, max: 15 },
    { name: 'b', label: 'b', type: 'number', default: '10', min: 0, max: 15 },
  ],
  random: () => ({ a: String(rint(1, 15)), b: String(rint(1, 15)) }),
  code: {},
  run: (inp) => {
    const a = num(inp, 'a', 12, 15)
    const b = num(inp, 'b', 10, 15)
    return trace((t) => {
      const g = t.grid('rows', [[...bits(a, 4), a], [...bits(b, 4), b], ...[0, 1, 2].map(() => ['', '', '', '', ''])], {
        rowLabels: ['a', 'b', 'a & b', 'a | b', 'a ^ b'],
        colLabels: ['8', '4', '2', '1', 'value'],
      })
      t.step('start', `${a} and ${b}, bit above bit.`)
      const line = (r: number, value: number, step: string, bit: (x: number, y: number, z: number) => string, end: string) => {
        const out = bits(value, 4)
        out.forEach((z, c) => {
          g.clear()
          g.role(0, c, 'compare').role(1, c, 'compare').role(r, c, 'active')
          g.set(r, c, z)
          if (r === 2 && c === 1) t.ask({ q: `& needs two ones. Here are ${g.rows[0][c]} and ${g.rows[1][c]}. What comes out?`, answer: String(z), wrong: [String(1 - z)] })
          t.step(step, bit(g.rows[0][c] as number, g.rows[1][c] as number, z))
        })
        g.clear()
        g.set(r, 4, value)
        g.role(r, 4, 'found')
        t.print(String(value))
        t.step(step, end)
      }
      line(2, a & b, 'and', (x, y, z) => (z ? 'Both are 1, so the answer is 1.' : x || y ? 'Only one of them is 1. Not enough for &.' : 'Two zeros give 0.'), `& keeps what both have: ${a & b}.`)
      line(3, a | b, 'or', (x, y, z) => (!z ? 'Two zeros give 0.' : x && y ? 'Both are 1: still 1.' : 'One of them is 1. That is enough for |.'), `| keeps what either has: ${a | b}.`)
      line(4, a ^ b, 'xor', (_x, _y, z) => (z ? 'They differ, so ^ gives 1.' : 'They are the same, so ^ gives 0.'), `^ shows where they differ: ${a ^ b}.`)
    })
  },
}

/* ── Page 3: the row slides ── */

export const shift: Algorithm = {
  id: 'pl-bit-shift',
  title: 'The row slides',
  legend: { dim: 'zeros moved in' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const W = 8
      const a = t.array('row', bits(5, W), { label: 'n = 5', index: false, dense: true })
      const show = (n: number, zeros: number) => {
        a.clear()
        a.opts.label = `n = ${n}`
        for (let k = W - zeros; k < W; k++) a.role(k, 'dim')
      }
      const left = () => {
        a.remove(0)
        a.push(0)
      }
      t.step('start', '5 is 101 in bits.')
      left()
      show(10, 1)
      t.step('left', 'One place to the left. Every bit is now worth twice as much: 10.')
      t.ask({ q: 'n is 10. Two more places to the left. What is n then?', answer: '40', wrong: ['20', '12'] })
      left()
      left()
      show(40, 3)
      t.step('left2', 'Two more places: times 4. That makes 40.')
      for (let k = 0; k < 4; k++) {
        a.remove(W - 1)
        a.insert(0, 0)
      }
      show(2, 0)
      t.step('right', 'Four places to the right. The last 1 falls off the end and is gone.')
      t.print(String(2))
      t.step('print', '40 divided by 16 is 2.5. Shifting keeps the whole part: 2.')
    }),
}

/* ── Page 4: one switch at a time ── */

export const masks: Algorithm = {
  id: 'pl-bit-masks',
  title: 'On, off, flip, ask',
  legend: { active: 'the switch', done: 'left alone', found: 'the answer' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const g = t.grid('switches', [[1, 0, 1], ['', '', ''], ['', '', '']], { rowLabels: ['p', 'mask', 'new p'], colLabels: ['read', 'write', 'run'] })
      t.step('start', 'Three permissions in one number: 101 is 5. Read and run are on.')
      let p = 5
      const go = (mask: number[], c: number, next: number, step: string, first: string, then: string) => {
        g.clear()
        g.rows = [bits(p, 3), mask, ['', '', '']]
        g.role(1, c, 'active')
        t.step(step, first)
        if (step === 'set') t.ask({ q: 'The sign is |. Which switches are on afterwards?', answer: 'All three', wrong: ['Only write', 'Read and run'] })
        g.rows[2] = bits(next, 3)
        g.clear()
        for (let k = 0; k < 3; k++) if (k !== c) g.role(2, k, 'done')
        g.role(2, c, 'active')
        t.step(step, then)
        p = next
      }
      go([0, 1, 0], 1, 7, 'set', 'A mask is a row with a 1 at the switch you mean. This one is 2.', '| switches write on. The others stay as they were.')
      go([0, 1, 1], 0, 3, 'clear', 'To switch read off, turn the mask around: 0 there, 1 everywhere else.', '& keeps only what the mask lets through. Read is off.')
      go([0, 0, 1], 2, 2, 'flip', 'The mask for run is 1.', '^ flips it: it was on, now it is off.')
      g.clear()
      g.rows = [bits(p, 3), [0, 1, 0], ['', '', '']]
      g.role(1, 1, 'active')
      t.step('test', 'Is write on? Let only that switch through.')
      g.rows[2] = [0, 1, 0]
      g.clear().role(2, 1, 'found')
      t.print(String(2))
      t.step('test', 'Not zero, so yes. If write were off, the answer would be 0.')
    }),
}

/* ── Page 5: a colour in one number ── */

export const colour: Algorithm = {
  id: 'pl-bit-colour',
  title: 'Three numbers inside one',
  legend: { active: 'the part we want', dim: 'in the way', done: 'taken out' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const g = t.grid('colour', [['FF', '88', '00', ''], ['', '', '', ''], ['', '', '', ''], ['', '', '', '']], {
        rowLabels: ['color', 'red', 'green', 'blue'],
        colLabels: ['8 bits', '8 bits', '8 bits', 'value'],
      })
      t.step('start', 'The orange #FF8800. Each pair of hex digits is 8 bits: red, green, blue.')
      g.role(0, 0, 'active')
      t.step('red', 'We want red. It is 16 places from the right end.')
      g.rows[1] = ['', '', 'FF', 255]
      g.clear().role(1, 2, 'active')
      t.step('red', 'Slide 16 places. Green and blue fall off, and red is left: 255.')
      g.rows[2] = ['', 'FF', '88', '']
      g.clear().role(1, 3, 'done').role(2, 2, 'active').role(2, 1, 'dim').arrow([0, 1], [2, 2])
      t.step('slide', 'Green needs only 8 places. But red is still in front of it.')
      t.ask({ q: 'Red is still in front of green. What takes it away?', answer: 'A mask', wrong: ['One more slide', 'Printing in hex'] })
      g.rows[2] = ['', '', '88', 136]
      g.clear().role(1, 3, 'done').role(2, 2, 'active')
      t.step('mask', '& 0xFF lets only the last 8 bits through: 136.')
      g.rows[3] = ['', '', '00', 0]
      g.clear().role(1, 3, 'done').role(2, 3, 'done').role(3, 2, 'active').arrow([0, 2], [3, 2])
      t.step('blue', 'Blue is already at the right end. Only the mask is needed.')
      g.clear().role(1, 3, 'done').role(2, 3, 'done').role(3, 3, 'done')
      t.print('255 136 0')
      t.step('print', 'Three small numbers, kept in one. Pictures store millions of them like this.')
    }),
}

export const algorithms: Algorithm[] = [row, combine, shift, masks, colour]
