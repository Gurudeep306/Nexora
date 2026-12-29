/* Multiplying and dividing with one adder: on paper, and in the registers. */
import { view, type Views } from '../../compiler/view.ts'
import type { BitRow, Panel } from '../../network/picture.ts'
import { computer, type BoardPanel, type Drawing, type Tone } from '../picture.ts'
import { bitsOf, divide, multiply, show, valueOf, type Bit } from '../rules/alu.ts'
import { choice, formula, minus, number, part, row, wire } from './common.ts'

/** M above, the adder, and the pair of registers that shifts. */
const machine = (wide: boolean, left: boolean): Drawing => {
  const w = wide ? 14 : 9.6
  const x2 = wide ? 26 : 12.6
  const c = wide ? 46 : 0
  return {
    cols: wide ? 60 : 23.8, rows: wide ? 21 : 28,
    parts: [
      part('M', 'box', [x2, 0.4, w, 4], { name: 'M', hue: 'register' }),
      part('alu', 'alu', [wide ? 8 : 2, 8, wide ? 22 : 16, 4.6], { name: left ? 'Subtract' : 'Add', dir: 'down', hue: 'alu' }),
      part('A', 'box', [wide ? 10 : 1, 16.4, w, 4], { name: 'A', hue: 'register' }),
      part('Q', 'box', [x2 + (wide ? 2 : 0.6), 16.4, w, 4], { name: 'Q', hue: 'register' }),
      part('ctl', 'box', wide ? [c, 7.4, 14, 5] : [6, 23.6, 14, 4], { name: 'Control', hue: 'control' }),
    ],
    wires: [
      wire('m-alu', wide ? [[28, 4.4], [28, 8]] : [[15, 4.4], [15, 8]], { arrow: 'end' }),
      wire('a-alu', wide ? [[10, 18.4], [5, 18.4], [5, 6], [12, 6], [12, 8]] : [[1, 18.4], [0.4, 18.4], [0.4, 6], [5, 6], [5, 8]], { arrow: 'end' }),
      wire('alu-a', wide ? [[19, 12.6], [19, 16.4]] : [[9, 12.6], [9, 16.4]], { arrow: 'end' }),
      wire('a-q', wide ? [[24, 18.4], [28, 18.4]] : [[10.6, 18.4], [13.2, 18.4]], { arrow: 'end' }),
      wire('q-ctl', wide ? [[42, 18.4], [53, 18.4], [53, 12.4]] : [[18, 20.4], [18, 23.6]], { arrow: 'end' }),
      wire('ctl-alu', wide ? [[46, 9.9], [28.4, 9.9]] : [[20, 25.6], [23, 25.6], [23, 10.2], [16.4, 10.2]], { arrow: 'end' }),
    ],
  }
}
/** The board for a drawing that shifts to the left: A gets its bits from Q. */
const turned = (d: Drawing): Drawing => ({ ...d, wires: d.wires.map((w) => (w.id === 'a-q' ? { ...w, pts: [...w.pts].reverse() } : w)) })

export const work: Views = {
  /** Long multiplication as it is written on paper. */
  paper: view<{ m: number; q: number; n?: number }>({
    controls: (d) => [number('m', 'M', 1, 2 ** (d.n ?? 4) - 1, d.m), number('q', 'Q', 0, 2 ** (d.n ?? 4) - 1, d.q)],
    make: (d, input) => {
      const n = d.n ?? 4
      const [m, q] = [Number(input.m), Number(input.q)]
      const [M, Q] = [bitsOf(m, n), bitsOf(q, n)]
      const c = computer('Multiply on paper')
      const p = (k: number, sum: boolean): Panel[] => {
        const parts: BitRow[] = Q.map((bit, i) => row(`p${i}`, `bit ${i} is ${bit}`, M.map((x) => x * bit), { shift: n - i, known: i <= k ? n : 0, lit: i === k && !sum ? Object.fromEntries(M.map((_x, j) => [j, (bit ? 'now' : 'gone') as Tone])) : undefined }))
        return [{ id: 'b', kind: 'bits', rows: [row('m', 'M', M, { shift: n }), row('q', 'Q', Q, { shift: n, lit: k >= 0 && !sum ? { [k]: 'now' } : undefined }), { ...parts[0], rule: true }, ...parts.slice(1), row('s', 'Sum', bitsOf(m * q, 2 * n), { rule: true, known: sum ? 2 * n : 0 })] }]
      }
      c.step(`${m} × ${q} as in school`, 'Take the digits of Q one after another, from the right. For each write M times this digit, one place further to the left.', p(-1, false))
      Q.forEach((bit, i) => c.step(`Bit ${i} of Q is ${bit}: write ${bit ? 'M' : 'zeros'}`, bit ? `Times 1 is M itself, moved by ${i}. In binary nothing has to be multiplied.` : 'Times 0 is 0. The line could be left out, but its place counts.', p(i, false)))
      c.step('Add the lines', `Every line was M or nothing. So all that is needed is an adder and a way to shift. The product needs up to ${2 * n} bits.`, p(n - 1, true), { result: `${show(bitsOf(m * q, 2 * n))} = ${m * q}` })
      return c.done()
    },
  }),
  /** The same in registers: add or not, then shift C, A and Q to the right. */
  multiply: view<{ m: number; q: number; n?: number; board?: boolean }>({
    controls: (d) => [number('m', 'M', 0, 2 ** (d.n ?? 4) - 1, d.m), number('q', 'Q', 0, 2 ** (d.n ?? 4) - 1, d.q)],
    make: (d, input) => {
      const n = d.n ?? 4
      const [m, q] = [Number(input.m), Number(input.q)]
      const M = bitsOf(m, n)
      const all = multiply(m, q, n)
      const c = computer('Shift and add')
      type Regs = (typeof all)[number]['after']
      const [wide, narrow] = [machine(true, false), machine(false, false)]
      // A bit keeps its id while it moves: its place in the register plus the shifts so far.
      const p = (r: Regs, k: number, o: { lit?: 'q0' | 'sum' | 'shift'; tones?: Record<string, Tone>; say?: string; tokens?: BoardPanel['tokens'] } = {}): Panel[] => {
        const cell = (v: Bit, place: number, tone?: Tone) => ({ id: `w${place + k}`, v: String(v), tone })
        const cells = [cell(r.c, 2 * n, o.lit === 'sum' ? 'now' : undefined), ...r.a.map((v, i) => cell(v, n + i, o.lit === 'sum' ? 'now' : undefined)).reverse(), ...r.q.map((v, i) => cell(v, i, o.lit === 'q0' && i === 0 ? 'now' : i >= n - k ? 'done' : undefined)).reverse()]
        const reg: Panel = { id: 'r', kind: 'bits', rows: [row('m', 'M', M, { shift: 1 }), { id: 'w', name: 'C, A, Q', cells }], ranges: [{ id: 'ra', row: 'w', from: 1, to: n, label: 'A', side: 'under' }, { id: 'rq', row: 'w', from: n + 1, to: 2 * n, label: 'Q', side: 'under' }] }
        return d.board === false ? [reg] : [{ id: 'b', kind: 'board', wide, narrow, values: { M: show(M), A: show(r.a), Q: show(r.q), ctl: o.say ?? '' }, tones: o.tones, tokens: o.tokens }, reg]
      }
      c.step(`M = ${m}, Q = ${q}, A = 0`, `M waits. Q holds the multiplier, and A collects the sum. The bits of Q are used up one by one, and the room they leave is taken by the product.`, p(all[0].before, 0))
      all.forEach((s, k) => {
        c.step(s.bit ? `Cycle ${k + 1}: the last bit of Q is 1, add M` : `Cycle ${k + 1}: the last bit of Q is 0`, s.bit ? `${show(s.before.a)} + ${show(M)} = ${s.sum.c}${show(s.sum.a)}. The carry is kept in C, or the product would lose it.` : 'M times 0 is 0. Nothing is added, but the shift comes all the same.', p(s.sum, k, { lit: s.bit ? 'sum' : 'q0', say: `Q0 = ${s.bit}`, tones: s.bit ? { alu: 'now', 'alu-a': 'now', 'q-ctl': 'seen', 'ctl-alu': 'seen', 'm-alu': 'seen', 'a-alu': 'seen' } : { ctl: 'now', 'q-ctl': 'now' }, tokens: s.bit ? [{ id: 't', name: show(s.sum.a), via: ['alu-a'] }] : [] }))
        c.step('Shift C, A and Q one place to the right', `On paper the next line moves left. Here the sum moves right instead, so that M can stay where it is. The used bit falls out.`, p(s.after, k + 1, { lit: 'shift', say: `${k + 1} of ${n}`, tones: { 'a-q': 'now', A: 'seen', Q: 'seen' } }), { result: k === n - 1 ? `A and Q together: ${show([...s.after.q, ...s.after.a])} = ${valueOf([...s.after.q, ...s.after.a])}` : `${k + 1} bit${k ? 's' : ''} of the product ${k ? 'are' : 'is'} final` })
      })
      return c.done()
    },
  }),
  /** Trying the divisor: with repair, or without. */
  divide: view<{ x: number; d: number; n?: number; way?: 'restore' | 'not'; ways?: false; board?: boolean }>({
    controls: (d) => [number('x', 'Dividend', 0, 2 ** (d.n ?? 4) - 1, d.x), number('d', 'Divisor', 1, 2 ** (d.n ?? 4) - 1, d.d), ...(d.ways === false ? [] : [choice('way', 'Below zero?', [['restore', 'put it back'], ['not', 'go on, add next time']], d.way ?? 'restore')])],
    make: (d, input) => {
      const n = d.n ?? 4
      const [x, dv] = [Number(input.x), Number(input.d)]
      const restore = (input.way ?? d.way ?? 'restore') === 'restore'
      const run = divide(x, dv, n, restore)
      const c = computer('Shift and subtract')
      const [wide, narrow] = [turned(machine(true, true)), turned(machine(false, true))]
      // A has one bit more than the numbers, for its sign.
      const A = (v: number) => bitsOf(v, n + 1)
      const p = (a: number, q: Bit[], k: number, o: { tone?: Tone; fresh?: boolean; tones?: Record<string, Tone>; say?: string; blank?: boolean } = {}): Panel[] => {
        const cell = (v: string, place: number, tone?: Tone) => ({ id: `w${place - k + 40}`, v, tone })
        const cells = [...A(a).map((v, i) => cell(String(v), n + i, o.tone)).reverse(), ...q.map((v, i) => cell(o.blank && i === 0 ? '' : String(v), i, i === 0 && o.fresh ? 'now' : i < k ? 'done' : undefined)).reverse()]
        const reg: Panel = { id: 'r', kind: 'bits', rows: [row('m', 'M', bitsOf(dv, n + 1)), { id: 'w', name: 'A, Q', cells }], ranges: [{ id: 'ra', row: 'w', from: 0, to: n, label: 'A, remainder', side: 'under' }, { id: 'rq', row: 'w', from: n + 1, to: 2 * n, label: 'Q', side: 'under' }] }
        return d.board === false ? [reg] : [{ id: 'b', kind: 'board', wide, narrow, values: { M: show(bitsOf(dv, n)), A: minus(a), Q: o.blank ? `${show(q).slice(0, -1)}_` : show(q), ctl: o.say ?? '' }, tones: o.tones }, reg]
      }
      c.step(`${x} ÷ ${dv}: the dividend stands in Q`, `A holds the remainder and starts at 0. It has one bit more, so that it can go below zero. M holds the divisor.`, p(0, bitsOf(x, n), 0))
      run.steps.forEach((s, k) => {
        const before = k ? run.steps[k - 1].after.a : 0
        c.step(`Cycle ${k + 1}: shift to the left`, `The next bit of the dividend comes down to the remainder, as on paper: ${minus(before)} becomes ${minus(s.shifted.a)}. At the right end of Q a place is free.`, p(s.shifted.a, s.shifted.q, k + 1, { blank: true, say: `${k + 1} of ${n}`, tones: { 'a-q': 'now', A: 'seen', Q: 'seen' } }))
        c.step(`${minus(s.shifted.a)} ${s.op} ${dv} = ${minus(s.tried)}: write ${s.bit}`, s.bit ? `Not below zero, so the divisor fits. The new remainder ${minus(s.after.a)} stays, and a 1 goes into Q.` : restore ? `Below zero: the divisor does not fit. It is added again, A is ${minus(s.after.a)} as before, and a 0 goes into Q.` : `Below zero: a 0 goes into Q. Nothing is repaired. The next cycle adds the divisor instead of subtracting it.`, p(s.after.a, s.after.q, k + 1, { fresh: true, tone: s.restored ? 'bad' : undefined, say: s.bit ? 'fits' : 'too much', tones: { alu: 'now', 'alu-a': 'now', 'ctl-alu': 'seen' } }), { result: s.restored ? `${minus(s.tried)} + ${dv} = ${minus(s.after.a)}` : undefined })
      })
      const end = run.steps.at(-1)!.after
      c.step(run.last ? `Repair once: ${minus(end.a)} + ${dv} = ${run.r}` : 'Read the two registers', run.last ? 'The remainder ended below zero. One last addition puts that right; the quotient is right already.' : 'The quotient has grown in Q, bit by bit, while the dividend moved out. The remainder is left in A.', [...p(run.r, end.q, n, { tone: 'done' }), formula(String.raw`${x} = ${dv} \times \now{${run.q}} + \now{${run.r}}`)], { result: `Quotient ${run.q}, remainder ${run.r}` })
      return c.done()
    },
  }),
}
