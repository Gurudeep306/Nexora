/* The floating-point unit, and the multiplier that adds all rows at once. What they do is worked out in ../rules/fpu.ts. */
import { view, type Views } from '../../compiler/view.ts'
import type { BitRow, Cell, Panel } from '../../network/picture.ts'
import { bars, choice, formula, minus, number, part, plural, row, tap, wire } from '../alu/common.ts'
import { computer, type BoardPanel, type Drawing, type Tone } from '../picture.ts'
import { bitsOf, show } from '../rules/alu.ts'
import { add, BIAS, guesses, levels, productTimes, read, save, times, toFloat, tree, valueOfFloat, type Float } from '../rules/fpu.ts'

const bin = (v: number, n: number) => show(bitsOf(v, n))
/** 1.011 */
const point = (m: number) => `${bin(m, 4)[0]}.${bin(m, 4).slice(1)}`
const pow = (e: number) => `2^{${e}}`
const say = (f: Float) => minus(valueOfFloat(f))

/** Cells of a number with its point after `whole` digits. */
const cells = (digits: string, whole: number, tone?: (i: number) => Tone | undefined): Cell[] => {
  const all = [...digits].map((v, i): Cell => ({ v, tone: tone?.(i) }))
  return [...all.slice(0, whole), { v: '.' }, ...all.slice(whole)]
}

/** Places without a digit stay empty; `all`: so does the point. */
const blank = (row: Cell[], all: boolean): Cell[] => row.map((c) => (c.v === ' ' || (all && c.v === '.') ? { ...c, v: '' } : c))

/* ------------------------------------------------ eight switches */

const eight = (wide: boolean): Drawing => {
  const [s, gap] = wide ? [3.4, 5.4] : [2.6, 3.5]
  const x = (i: number) => (wide ? 3 : 1) + i * gap + (i > 0 ? (wide ? 4 : 1.2) : 0) + (i > 4 ? (wide ? 4 : 1.2) : 0)
  const right = x(7) + s + (wide ? 3 : 1)
  const side = wide ? 1.6 : 0.55
  return {
    cols: right, rows: 9.2,
    parts: [
      part('gs', 'group', [x(0) - side, 0.4, s + 2 * side, 8.4], { name: wide ? 'Sign' : 'S', hue: 'io' }),
      part('ge', 'group', [x(1) - side, 0.4, x(4) + s - x(1) + 2 * side, 8.4], { name: wide ? 'Exponent E' : 'E', hue: 'control' }),
      part('gf', 'group', [x(5) - side, 0.4, x(7) + s - x(5) + 2 * side, 8.4], { name: wide ? 'Fraction f' : 'f', hue: 'alu' }),
      ...Array.from({ length: 8 }, (_, i) => part(`b${i}`, 'switch', [x(i), 4, s, s])),
    ],
    wires: [],
  }
}

/* ---------------------------------------------------- the adder */

const unit = (wide: boolean): Drawing => {
  const D = { dir: 'down' as const }
  return wide
    ? {
        cols: 62, rows: 41,
        parts: [
          part('ea', 'box', [2, 0.4, 11, 4], { name: 'Exponent A', short: 'exp A', hue: 'register' }), part('eb', 'box', [15, 0.4, 11, 4], { name: 'Exponent B', short: 'exp B', hue: 'register' }),
          part('ma', 'box', [32, 0.4, 13, 4], { name: 'Digits of A', hue: 'register' }), part('mb', 'box', [48, 0.4, 13, 4], { name: 'Digits of B', hue: 'register' }),
          part('cmp', 'alu', [6, 7.6, 16, 4.6], { name: 'Difference', hue: 'alu', ...D }),
          part('swap', 'box', [32, 7.6, 29, 4], { name: 'Swap: the smaller to the right', hue: 'control' }),
          part('right', 'box', [47, 15, 14, 4], { name: 'Shift right', hue: 'alu' }),
          part('sum', 'alu', [34, 22, 24, 4.8], { name: 'Add or subtract', hue: 'alu', ...D }),
          part('norm', 'box', [36, 29.8, 20, 4], { name: 'Shift to 1.xxx', hue: 'alu' }),
          part('round', 'box', [36, 36.6, 20, 4], { name: 'Round', hue: 'alu' }),
          part('exp', 'box', [5, 29.8, 18, 4], { name: 'Larger exponent', hue: 'register' }),
          part('out', 'box', [5, 36.6, 18, 4], { name: 'Result', hue: 'register' }),
        ],
        wires: [
          wire('ea-c', [[9, 4.4], [9, 7.6]], { arrow: 'end' }), wire('eb-c', [[19, 4.4], [19, 7.6]], { arrow: 'end' }),
          wire('ma-s', [[38.5, 4.4], [38.5, 7.6]], { arrow: 'end' }), wire('mb-s', [[54.5, 4.4], [54.5, 7.6]], { arrow: 'end' }),
          wire('c-s', [[22, 9.6], [32, 9.6]], { arrow: 'end' }), wire('c-r', [[16, 12.2], [16, 17], [47, 17]], { arrow: 'end' }),
          wire('c-e', [[12, 12.2], [12, 29.8]], { arrow: 'end' }),
          wire('s-u', [[39, 11.6], [39, 22]], { arrow: 'end' }), wire('s-r', [[54, 11.6], [54, 15]], { arrow: 'end' }), wire('r-u', [[54, 19], [54, 22]], { arrow: 'end' }),
          wire('u-n', [[46, 26.8], [46, 29.8]], { arrow: 'end' }), wire('n-e', [[36, 31.8], [23, 31.8]], { arrow: 'end' }),
          wire('n-o', [[46, 33.8], [46, 36.6]], { arrow: 'end' }), wire('o-out', [[36, 38.6], [23, 38.6]], { arrow: 'end' }), wire('e-out', [[14, 33.8], [14, 36.6]], { arrow: 'end' }),
        ],
      }
    : {
        cols: 32.4, rows: 41,
        parts: [
          part('ea', 'box', [0.2, 0.4, 6.4, 4], { name: 'exp A', hue: 'register' }), part('eb', 'box', [7.4, 0.4, 6.4, 4], { name: 'exp B', hue: 'register' }),
          part('ma', 'box', [15.8, 0.4, 7.9, 4], { name: 'digits A', hue: 'register' }), part('mb', 'box', [24.3, 0.4, 7.9, 4], { name: 'digits B', hue: 'register' }),
          part('cmp', 'alu', [0.8, 7.6, 12.4, 4.6], { name: 'Diff.', hue: 'alu', ...D }),
          part('swap', 'box', [15.8, 7.6, 16.4, 4], { name: 'Swap', hue: 'control' }),
          part('right', 'box', [22, 15, 10.2, 4], { name: 'Shift right', hue: 'alu' }),
          part('sum', 'alu', [16, 22, 16, 4.8], { name: 'Add', hue: 'alu', ...D }),
          part('norm', 'box', [17.6, 29.8, 13, 4], { name: 'Shift to 1.xxx', hue: 'alu' }),
          part('round', 'box', [17.6, 36.6, 13, 4], { name: 'Round', hue: 'alu' }),
          part('exp', 'box', [0.6, 29.8, 12, 4], { name: 'Larger exp.', hue: 'register' }),
          part('out', 'box', [0.6, 36.6, 12, 4], { name: 'Result', hue: 'register' }),
        ],
        wires: [
          wire('ea-c', [[3.4, 4.4], [3.4, 7.6]], { arrow: 'end' }), wire('eb-c', [[10.6, 4.4], [10.6, 7.6]], { arrow: 'end' }),
          wire('ma-s', [[19.7, 4.4], [19.7, 7.6]], { arrow: 'end' }), wire('mb-s', [[28.2, 4.4], [28.2, 7.6]], { arrow: 'end' }),
          wire('c-s', [[12.4, 9.6], [15.8, 9.6]], { arrow: 'end' }), wire('c-r', [[8.6, 12.2], [8.6, 17], [22, 17]], { arrow: 'end' }),
          wire('c-e', [[5.4, 12.2], [5.4, 29.8]], { arrow: 'end' }),
          wire('s-u', [[19.4, 11.6], [19.4, 22]], { arrow: 'end' }), wire('s-r', [[28.2, 11.6], [28.2, 15]], { arrow: 'end' }), wire('r-u', [[28.2, 19], [28.2, 22]], { arrow: 'end' }),
          wire('u-n', [[24, 26.8], [24, 29.8]], { arrow: 'end' }), wire('n-e', [[17.6, 31.8], [12.6, 31.8]], { arrow: 'end' }),
          wire('n-o', [[24, 33.8], [24, 36.6]], { arrow: 'end' }), wire('o-out', [[17.6, 38.6], [12.6, 38.6]], { arrow: 'end' }), wire('e-out', [[6.6, 33.8], [6.6, 36.6]], { arrow: 'end' }),
        ],
      }
}
const [UNIT, UNIT_NARROW] = [unit(true), unit(false)]

/** "10 + 1.75" or "9 - 8" of a file. */
const two = (t: string): [Float, Float] => {
  const [a, op, b] = t.split(' ')
  return [toFloat(Number(a)), toFloat((op === '-' ? -1 : 1) * Number(b))]
}
const nice = (t: string) => t.replace('-', '−').replace('*', '×')
const pick = (tries: string[]) => (tries.length > 1 ? [choice('t', 'Numbers', tries.map((t): [string, string] => [t, nice(t)]))] : [])

/** x with seven places: one before the point, three behind it, then G, R, S. */
const seven = (id: string, name: string, x: number | null, o: { tone?: (i: number) => Tone | undefined; rule?: boolean } = {}): BitRow => {
  const digits = x === null ? '        ' : (x >= 128 ? '1' : ' ') + bin(x, 7)
  return { id, name, rule: o.rule, cells: blank(cells(digits, 2, x === null ? undefined : o.tone), x === null) }
}

export const views: Views = {
  /** Eight bits, tapped by the reader, and what they mean. */
  number: view<{ bits: string }>({
    controls: (d) => [...d.bits].map((v, i) => tap(`b${i}`, `Bit ${7 - i}`, v)),
    make: (_, input) => {
      const bits = Array.from({ length: 8 }, (_x, i) => input[`b${i}`]).join('')
      const r = read(bits)
      const [E, f] = [bits.slice(1, 5), bits.slice(5)]
      const values = Object.fromEntries([...bits].map((v, i) => [`b${i}`, v]))
      const taps = Object.fromEntries([...bits].map((v, i) => [`b${i}`, { set: { key: `b${i}`, value: v === '1' ? '0' : '1' }, label: `Bit ${7 - i} is ${v}. Tap to change it.` }]))
      const b = (now: string, ...tex: string[]): Panel[] => [{ id: 'b', kind: 'board', wide: eight(true), narrow: eight(false), values, taps, tones: now ? { [now]: 'now' } : {} } as BoardPanel, formula(...tex)]
      const c = computer('Read a small float')
      const sign = r.s ? '-' : '+'
      const rule = String.raw`(-1)^{s} \times 1.f \times 2^{E - ${BIAS}}`
      c.step(`The sign is ${r.s ? '−' : '+'}`, 'One bit for the sign, as on paper. The rest of the number does not change with it.', b('gs', rule, String.raw`\now{${sign}}`))
      if (r.kind === 'normal') {
        c.step(`The exponent is ${minus(r.E - BIAS)}`, `${E} is ${r.E}. The format stores the exponent ${BIAS} too large, so that very small numbers need no second sign. ${r.E} − ${BIAS} = ${minus(r.E - BIAS)}.`, b('ge', rule, String.raw`${sign}\ \now{2^{${r.E - BIAS}}}`))
        c.step(`The digits are 1.${f}`, 'Every binary number that is not 0 begins with a 1. So this 1 is not stored: a digit for free.', b('gf', rule, String.raw`${sign}\ \now{1.${f}_2} \times 2^{${r.E - BIAS}} = ${sign === '-' ? '-' : ''}${1 + r.f / 8} \times ${2 ** (r.E - BIAS)}`), { result: `${bits[0]} ${E} ${f} is ${minus(r.value)}` })
      } else if (r.kind === 'small') {
        c.step('The exponent field is 0', 'This pattern is kept apart: here the free 1 is missing. Otherwise the number 0 could not be written at all.', b('ge', String.raw`(-1)^{s} \times 0.f \times 2^{${1 - BIAS}}`))
        c.step(`The digits are 0.${f}`, r.f ? 'Very small numbers get smaller step by step, down to 0.' : 'All digits are 0, so this is zero.', b('gf', String.raw`${sign}\ \now{0.${f}_2} \times 2^{${1 - BIAS}}`), { result: `${bits[0]} ${E} ${f} is ${minus(r.value)}` })
      } else {
        c.step('The exponent field is all ones', 'This pattern is kept apart for results that are no numbers.', b('ge', String.raw`E = 15`))
        c.step(r.kind === 'none' ? 'Not a number' : 'Infinity', r.kind === 'none' ? 'What should 0 ÷ 0 be? The unit answers NaN, “not a number”, and the program goes on.' : 'A result that is too large becomes infinity. It does not jump round to a small number, as whole numbers do.', b('gf', r.kind === 'none' ? String.raw`\text{NaN}` : String.raw`${sign}\infty`), { result: r.kind === 'none' ? 'NaN' : `${r.s ? '−' : '+'}∞` })
      }
      return c.done()
    },
  }),

  /** The same work with three decimal digits: metres. */
  decimal: view<{ a: number; b: number; shift: number; top: number }>({
    make: (d) => {
      const [a, b] = [String(d.a), String(d.b)]
      const len = 3 + d.shift
      const exact = d.a * 10 ** d.shift + d.b
      const kept = Math.round(exact / 10 ** d.shift)
      const metres = (v: number, e: number) => (v * 10 ** e) / 100
      const ten = (e: number) => `× 10${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]} m`
      const c = computer('Add in the same unit')
      const line = (id: string, name: string, s: string, o: { tone?: (i: number) => Tone | undefined; rule?: boolean } = {}): BitRow => ({ id, name, rule: o.rule, cells: blank(cells(s.padEnd(len), 1, s ? o.tone : undefined), !s) })
      const p = (k: number): Panel[] => [{ id: 'b', kind: 'bits', rows: [
        line('a', ten(d.top), a),
        line('b', ten(k ? d.top : d.top - d.shift), k ? '0'.repeat(d.shift) + b : b, { tone: (i) => (k === 1 ? (i < d.shift ? 'seen' : 'now') : undefined) }),
        line('s', 'Sum', k > 1 ? String(exact) : '', { rule: true, tone: (i) => (k === 2 ? 'now' : k > 2 && i > 2 ? 'gone' : undefined) }),
        line('r', 'Kept', k > 2 ? String(kept) : '', { tone: () => 'done' }),
      ] }]
      c.step(`${metres(d.a, d.top)} m and ${metres(d.b, d.top - d.shift)} m, three digits each`, 'The first digits stand under each other, but they are not worth the same: thousands above, tens below. So they cannot be added yet.', p(0))
      c.step('Write the smaller one with the larger power', `Its digits move ${d.shift} places to the right, and zeros come in front. The length is still the same.`, p(1))
      c.step('Now add place by place', 'All digits in a column are worth the same.', p(2))
      c.step('Keep three digits', 'There is room for three only. What stands behind them is rounded away.', p(3), { result: `${metres(kept, d.top)} m, the exact sum is ${metres(d.a, d.top) + metres(d.b, d.top - d.shift)} m` })
      return c.done()
    },
  }),

  /** The way of two numbers through the adder. */
  adder: view<{ tries: string[] }>({
    controls: (d) => pick(d.tries),
    make: (d, input) => {
      const t = input.t ?? d.tries[0]
      const [a, b] = two(t)
      const r = add(a, b)
      const c = computer('Through the floating-point adder')
      const at0: Record<string, string> = { ea: String(a.e), eb: String(b.e), ma: point(a.m), mb: point(b.m) }
      const p = (values: Record<string, string>, tones: Record<string, Tone>, tokens: BoardPanel['tokens'] = []): Panel[] => [{ id: 'b', kind: 'board', wide: UNIT, narrow: UNIT_NARROW, values: { ...at0, ...values }, tones, tokens }]
      let v: Record<string, string> = {}
      c.step(`${nice(t)}: four numbers go in`, `The exponents go one way, the digits another. ${say(a)} is ${point(a.m)} × 2 to the power ${minus(a.e)}, and ${minus(Math.abs(valueOfFloat(b)))} is ${point(b.m)} × 2 to the power ${minus(b.e)}.`, p(v, { ea: 'seen', eb: 'seen', ma: 'seen', mb: 'seen' }))
      v = { cmp: String(r.shift), swap: r.swapped ? 'swapped' : 'stays' }
      c.step(`Compare the exponents: ${r.shift ? `${r.shift} apart` : 'equal'}`, `A small subtractor finds the difference. Its sign sets the multiplexers: the smaller number always goes to the right side, so only one shifter is needed.`, p(v, { cmp: 'now', 'ea-c': 'now', 'eb-c': 'now', 'c-s': 'seen', swap: 'seen' }))
      v = { ...v, right: point7(r.aligned), exp: String(r.big.e) }
      c.step(`Shift the smaller one ${plural(r.shift, 'place')} to the right`, `Now both have the exponent ${minus(r.big.e)}. The shifter has three places more behind the digits. What falls out is not forgotten at once.`, p(v, { right: 'now', 'c-r': 'seen', 's-r': 'seen', exp: 'seen', 'c-e': 'seen' }, [{ id: 't', name: point(r.small.m), via: ['s-r'] }]))
      v = { ...v, sum: '', norm: '' }
      const raw = r.raw >= 128 ? `1${bin(r.raw - 128, 7)}` : bin(r.raw, 7)
      const rawText = `${raw.slice(0, -6)}.${raw.slice(-6).replace(/0{1,3}$/, '')}`
      v.sum = rawText
      c.step(r.subtract ? 'Subtract the digits' : 'Add the digits', `This is the adder of a whole ALU, only for the digits. ${r.subtract ? 'The signs differ, so it subtracts.' : 'The signs are equal, so it adds.'} It gives ${rawText}.`, p(v, { sum: 'now', 's-u': 'seen', 'r-u': 'seen' }))
      v.norm = r.raw ? point7(r.normal) : '0'
      if (r.raw) v.exp = String(r.big.e + r.move)
      c.step(!r.raw ? 'Nothing is left: the result is 0' : r.move ? `Move ${plural(Math.abs(r.move), 'place')} ${r.move > 0 ? 'right' : 'left'}, exponent ${r.move > 0 ? '+' : '−'} ${Math.abs(r.move)}` : 'Already in the form 1.xxx', !r.raw ? 'No 1 can be found to put before the point. The unit writes the pattern of zero.' : r.move > 0 ? 'Two digits stand before the point. One step to the right, and the exponent goes up by one: the value stays the same.' : r.move < 0 ? 'The front digits cancelled each other. A counter of leading zeros tells the shifter how far to go.' : 'Exactly one 1 stands before the point. The shifter lets everything pass.', p(v, { norm: 'now', 'u-n': 'seen', ...(r.move ? { exp: 'seen' as Tone, 'n-e': 'seen' as Tone } : {}) }))
      if (r.out) {
        v = { ...v, round: point(r.out.m), exp: String(r.out.e), out: say(r.out) }
        c.step(`Round, and pack: ${say(r.out)}`, r.rounded.rest ? `Only three digits behind the point can be stored. ${r.rounded.tie ? 'The rest is exactly half, so the even neighbour is taken.' : r.rounded.up ? 'The rest is more than half, so the last digit goes up.' : 'The rest is less than half, so it is dropped.'}` : 'Behind the last digit there are only zeros. The result is exact.', p(v, { round: 'now', out: 'done', 'n-o': 'seen', 'o-out': 'now', 'e-out': 'seen' }, [{ id: 't', name: point(r.out.m), via: ['o-out'] }]), { result: truth(t, a, b, r.out) })
      }
      return c.done()
    },
  }),

  /** The digits of a sum, with the three guard places. */
  add: view<{ tries: string[] }>({
    controls: (d) => pick(d.tries),
    make: (d, input) => {
      const t = input.t ?? d.tries[0]
      const [a, b] = two(t)
      const r = add(a, b)
      const c = computer('Add two floats')
      const G = (i: number): Tone | undefined => (i > 4 ? 'seen' : undefined)
      const p = (k: number, tex: string): Panel[] => [{ id: 'b', kind: 'bits', heads: ['', '', '', '', '', '', 'G', 'R', 'S'], rows: [
        seven('x', say({ ...r.big, s: 0 }), r.big.m * 8),
        seven('y', minus(Math.abs(valueOfFloat(r.small))), k > 0 ? r.aligned : r.small.m * 8, { tone: (i) => (k === 1 ? 'now' : k > 1 ? G(i) : undefined) }),
        seven('s', r.subtract ? 'Difference' : 'Sum', k > 1 ? r.raw : null, { rule: true, tone: (i) => (k === 2 ? 'now' : G(i)) }),
        seven('n', 'As 1.xxx', k > 2 ? r.normal : null, { tone: (i) => (k === 3 ? 'now' : k > 3 && i > 4 ? 'gone' : undefined) }),
      ] }, formula(tex)]
      const bigE = pow(r.big.e)
      c.step(`${point(r.big.m)} and ${point(r.small.m)} are not worth the same`, `The first counts with 2 to the power ${minus(r.big.e)}, the second with 2 to the power ${minus(r.small.e)}. Digits under each other must not be added yet.`, p(0, String.raw`${point(r.big.m)} \times ${bigE} ${r.subtract ? '-' : '+'} ${point(r.small.m)} \times ${pow(r.small.e)}`))
      c.step(`Align: ${plural(r.shift, 'place')} to the right`, r.shift > 3 ? 'The digits leave the four places. G and R catch the first two that fall out. S is 1 if anything at all came after them.' : r.shift ? 'Now both count in the same unit. The places G, R and S catch what goes past the last digit.' : 'The exponents are equal, nothing has to move.', p(1, String.raw`${r.big.e} - ${pw(r.small.e)} = \now{${r.shift}}`))
      c.step(r.subtract ? 'Subtract' : 'Add', 'All seven places take part. With only four, the rounding at the end could go the wrong way.', p(2, String.raw`\text{exponent } ${r.big.e}`))
      if (!r.out) return c.done()
      c.step(r.move ? `Back to 1.xxx: ${r.move > 0 ? 'right' : 'left'} by ${Math.abs(r.move)}` : 'It has the form 1.xxx', r.move > 0 ? 'The sum has two digits before the point. One place to the right, exponent plus 1.' : r.move < 0 ? 'The first digits have cancelled. The digits go left, and zeros come in from behind: that information is gone.' : 'Nothing to do, but the hardware has to look every time.', p(3, String.raw`\text{exponent } ${r.big.e} ${r.move ? `${r.move > 0 ? '+' : '-'} ${Math.abs(r.move)} = \now{${r.big.e + r.move}}` : ''}`))
      const g = bin(r.rounded.rest, 3)
      c.step(`Round: G, R, S are ${g}`, !r.rounded.rest ? 'All three are 0. The result is exact.' : r.rounded.tie ? `100 is exactly half. Then the neighbour whose last digit is 0 is taken, here ${r.rounded.up ? 'upwards' : 'downwards'}. So errors do not always go the same way.` : r.rounded.up ? 'More than 100, so more than half: one up.' : 'Less than 100, so less than half: drop it.', p(4, String.raw`\now{${point(r.out.m)}} \times ${pow(r.out.e)} = ${valueOfFloat(r.out)}`), { result: truth(t, a, b, r.out) })
      return c.done()
    },
  }),

  /** A product: exponents are added, digits multiplied. */
  multiply: view<{ tries: string[] }>({
    controls: (d) => pick(d.tries),
    make: (d, input) => {
      const t = input.t ?? d.tries[0]
      const [x, , y] = t.split(' ')
      const [a, b] = [toFloat(Number(x)), toFloat(Number(y))]
      const r = times(a, b)
      const c = computer('Multiply two floats')
      const eight = bin(r.product, 8)
      const low = 3 + r.move
      const p = (k: number, ...tex: string[]): Panel[] => [{ id: 'b', kind: 'bits', rows: [
        { id: 'x', name: say(a), cells: [{ v: '' }, ...cells(bin(a.m, 4), 1)] },
        { id: 'y', name: say(b), cells: [{ v: '' }, ...cells(bin(b.m, 4), 1)] },
        { id: 'p', name: 'Product', rule: true, cells: blank(cells(k > 1 ? eight : ' '.repeat(8), 2, (i) => (k === 2 ? 'now' : k > 2 ? (i >= 8 - low ? 'gone' : i === 0 && !r.move ? undefined : 'done') : undefined)), k < 2) },
      ] }, formula(...tex)]
      c.step('No aligning is needed', 'Powers are multiplied by adding their exponents. So the two halves of the work do not wait for each other.', p(0, String.raw`(${point(a.m)} \times ${point(b.m)}) \times 2^{${a.e} + ${pw(b.e)}}`))
      c.step(`Exponents: ${minus(a.e)} + ${b.e < 0 ? `(${minus(b.e)})` : b.e} = ${minus(r.e)}`, `In the stored form both carry the bias. One of the two has to be taken away again: ${a.e + BIAS} + ${b.e + BIAS} − ${BIAS} = ${r.e + BIAS}.`, p(1, String.raw`E = ${a.e + BIAS} + ${b.e + BIAS} - ${BIAS} = \now{${r.e + BIAS}}`))
      c.step(`Digits: ${a.m} × ${b.m} = ${r.product}`, 'A multiplier for whole numbers does this. Four bits times four bits give eight, with two before the point.', p(2, String.raw`${point(a.m)} \times ${point(b.m)} = \now{${eight.slice(0, 2)}.${eight.slice(2)}}`))
      c.step(r.move ? 'Two digits before the point: exponent + 1' : 'One digit before the point: it fits', `${r.move ? 'The product of two numbers from 1 to 2 is below 4. So one step is always enough.' : 'The product stayed below 2, no step is needed.'} ${r.rounded.rest ? (r.rounded.tie ? `The rest is exactly half: the even neighbour, ${r.rounded.up ? 'up' : 'down'}.` : r.rounded.up ? 'The rest is more than half: one up.' : 'The rest is less than half: drop it.') : 'The rest is 0: exact.'}`, p(3, String.raw`\now{${point(r.out.m)}} \times ${pow(r.out.e)} = ${valueOfFloat(r.out)}`), { result: `${nice(t)} ${Math.abs(valueOfFloat(r.out)) === Math.abs(valueOfFloat(a) * valueOfFloat(b)) ? '=' : `= ${valueOfFloat(a) * valueOfFloat(b)}, stored as`} ${say(r.out)}` })
      return c.done()
    },
  }),

  /** Three numbers into two, without a carry that walks. */
  save: view<{ a: number; b: number; c: number; n?: number }>({
    controls: (d) => (['a', 'b', 'c'] as const).map((k) => number(k, k.toUpperCase(), 0, 2 ** (d.n ?? 5) - 1, d[k])),
    make: (d, input) => {
      const n = d.n ?? 5
      const [a, b, x] = ['a', 'b', 'c'].map((k) => Number(input[k]))
      const r = save(a, b, x)
      const c = computer('Three into two')
      const total = a + b + x
      const all = Object.fromEntries(Array.from({ length: n }, (_, i) => [i, 'now' as Tone]))
      const p = (k: number): Panel[] => [{ id: 'b', kind: 'bits', rows: [
        row('a', 'A', bitsOf(a, n), { shift: 2 }), row('b', 'B', bitsOf(b, n), { shift: 2 }), row('c', 'C', bitsOf(x, n), { shift: 2 }),
        row('s', 'Sums', bitsOf(r.sum, n), { shift: 2, rule: true, known: k > 0 ? n : 0, lit: k === 1 ? all : undefined }),
        row('k', 'Carries', bitsOf(r.carry / 2, n), { shift: 1, known: k > 1 ? n : 0, lit: k === 2 ? all : undefined }),
        row('t', 'Together', bitsOf(total, n + 2), { rule: true, known: k > 2 ? n + 2 : 0 }),
      ] }]
      c.step('Three numbers, one full adder for each place', `A full adder takes three bits. Until now the third one was a carry from the right. Now it is simply the bit of a third number.`, p(0))
      c.step('Every place writes its sum bit', 'All places work at the same time. Nobody waits for a neighbour.', p(1))
      c.step('Every place writes its carry', 'It is worth twice as much, so it stands one place to the left. It is written down, not handed on: the carry is saved.', p(2), { result: `${a} + ${b} + ${x} = ${r.sum} + ${r.carry}` })
      c.step('Two numbers are left', 'Only now one real addition is needed, with a carry that walks or is looked up ahead. For three numbers or for sixty: only once, at the very end.', p(3), { result: `${r.sum} + ${r.carry} = ${total}` })
      return c.done()
    },
  }),

  /** All rows of a product, three into two on every level. */
  tree: view<{ m: number; q: number; n: number }>({
    controls: (d) => [number('m', 'M', 1, 2 ** d.n - 1, d.m), number('q', 'Q', 0, 2 ** d.n - 1, d.q)],
    make: (d, input) => {
      const n = d.n
      const [m, q] = [Number(input.m), Number(input.q)]
      const all = tree(m, q, n)
      const W = 2 * n
      const HUES: Tone[] = ['now', 'seen', 'done']
      const c = computer('A tree of carry-save adders')
      const p = (k: number, lit: boolean, sum = false): Panel[] => {
        const { lines, groups } = all[k]
        const of = (i: number) => groups.findIndex((g) => g.includes(i))
        const rows: BitRow[] = lines.map((l, i) => ({ id: `r${i}`, name: k === 0 ? `row ${i}` : l.id[0] === 's' ? 'sums' : l.id[0] === 'c' ? 'carries' : `row ${l.id.slice(1)}`, shift: W - 1 - l.to, cells: [...bin(Math.floor(l.v / 2 ** l.from), l.to - l.from + 1)].map((v) => ({ v, tone: lit && of(i) >= 0 ? HUES[of(i)] : undefined })) }))
        // The rows of the first level keep their room, so nothing jumps.
        while (rows.length < n) rows.push({ id: `r${rows.length}`, name: '', cells: Array.from({ length: W }, () => ({ v: '', tone: 'gone' as Tone })) })
        return [{ id: 'b', kind: 'bits', rows: [...rows, { id: 'sum', name: 'Product', rule: true, cells: [...(sum ? bin(m * q, W) : ' '.repeat(W))].map((v) => ({ v: v.trim(), tone: sum ? ('done' as Tone) : undefined })) }] }]
      }
      c.step(`${n * n} AND gates write all rows at once`, `Row i is M times bit i of Q. On paper you write them one after another. Here every bit has an AND gate of its own, so one gate later all ${n} rows are there.`, p(0, false))
      all.slice(0, -1).forEach((l, k) => {
        c.step(`Level ${k + 1}: ${l.groups.length === 1 ? 'one group' : `${l.groups.length} groups`} of three`, `${plural(l.lines.length, 'row')}. ${l.lines.length % 3 ? `${l.lines.length % 3 === 1 ? 'One row is' : 'Two rows are'} left over and wait${l.lines.length % 3 === 1 ? 's' : ''} for the next level.` : 'Each belongs to a group.'} Each group goes through its own row of full adders.`, p(k, true))
        c.step(`${plural(all[k + 1].lines.length, 'row')} left`, 'Every group of three has become a row of sums and a row of carries. This took two gates, however long the rows are.', p(k + 1, false), { result: `${l.lines.length} → ${all[k + 1].lines.length} rows` })
      })
      c.step('One real addition', `The last two rows go into a fast adder. ${m} × ${q} = ${m * q}, after ${plural(all.length - 1, 'level')} instead of ${n} rounds.`, p(all.length - 1, false, true), { result: `${bin(m * q, W)} = ${m * q}` })
      return c.done()
    },
  }),

  /** How fast the rows melt away. */
  levels: view<{ n: number; sizes: number[] }>({
    controls: (d) => (d.sizes.length > 1 ? [choice('n', 'Rows', d.sizes.map((v): [string, string] => [String(v), String(v)]), String(d.n))] : []),
    make: (d, input) => {
      const n = Number(input.n ?? d.n)
      const l = levels(n)
      const max = Math.max(...d.sizes)
      const L = Math.max(...d.sizes.map((s) => levels(s).length))
      const c = computer('Rows on every level')
      const p = (k: number): Panel[] => [bars('l', max, [0, max / 4, max / 2, (3 * max) / 4, max], Array.from({ length: L }, (_, i) => ({ id: `l${i}`, name: i ? `Level ${i}` : 'Start', bars: i <= k && i < l.length ? [{ id: 'b', from: 0, to: l[i], label: String(l[i]), tone: (i === k ? 'now' : 'seen') as Tone }] : [] })))]
      c.step(`${n} rows`, 'Every three rows become two. What is left over goes on as it is.', p(0))
      for (let i = 1; i < l.length; i++) c.step(`After level ${i}: ${l[i]}`, `${l[i - 1]} = 3 × ${Math.floor(l[i - 1] / 3)} + ${l[i - 1] % 3}, and 2 × ${Math.floor(l[i - 1] / 3)} + ${l[i - 1] % 3} = ${l[i]}.`, p(i), i === l.length - 1 ? { result: `${plural(l.length - 1, 'level')} for ${n} rows` } : {})
      return c.done()
    },
  }),

  /** One adder, a field of adders, a tree. */
  race: view<{ n: number; sizes: number[] }>({
    controls: (d) => [choice('n', 'Bits', d.sizes.map((v): [string, string] => [String(v), String(v)]), String(d.n))],
    make: (_, input) => {
      const n = Number(input.n)
      const t = productTimes(n)
      const by = [25, 50, 100, 200, 250, 500, 1000].find((s) => s * 5 >= t.one)!
      const L = levels(n).length - 1
      const c = computer('Three multipliers')
      const p = (k: number, ...tex: string[]): Panel[] => [bars('l', by * 5, [0, 1, 2, 3, 4, 5].map((i) => by * i), [
        { id: 'o', name: 'One adder', bars: k > 0 ? [{ id: 'o', from: 0, to: t.one, label: String(t.one), tone: k === 1 ? 'now' : undefined }] : [] },
        { id: 'a', name: 'Row by row', bars: k > 1 ? [{ id: 'a', from: 0, to: t.array, label: String(t.array), tone: k === 2 ? 'now' : undefined }] : [] },
        { id: 't', name: 'Tree', bars: k > 2 ? [{ id: 't', from: 0, to: t.tree, label: String(t.tree), tone: 'now' }] : [] },
      ]), formula(...tex)]
      c.step(`One adder, ${n} rounds`, `The machine of the last lesson. Its adder looks ahead and needs ${t.one / n} gates, but it is used ${n} times.`, p(1, String.raw`${n} \times ${t.one / n} = \now{${t.one}}`), { result: `${t.one} gates one after another` })
      c.step(`${n - 2} carry-save rows below each other`, `Each row takes in one line more: two gates. At the end one fast adder of ${2 * n} bits, ${t.add} gates.`, p(2, String.raw`1 + 2 \times ${n - 2} + ${t.add} = \now{${t.array}}`), { result: `${t.array} gates` })
      c.step(`A tree of ${plural(L, 'level')}`, 'It has just as many full adders. They only stand side by side instead of below each other.', p(3, String.raw`1 + 2 \times ${L} + ${t.add} = \now{${t.tree}}`), { result: `${t.tree} gates: ${+(t.one / t.tree).toFixed(1)} times faster than one adder` })
      return c.done()
    },
  }),

  /** One over y, by a table and a few products. */
  newton: view<{ ys: number[]; bits: number }>({
    controls: (d) => [choice('y', 'Divisor', d.ys.map((v): [string, string] => [String(v), String(v)]))],
    make: (d, input) => {
      const y = Number(input.y)
      const all = guesses(y, d.bits, 3)
      const c = computer('Divide by guessing better')
      const show = (v: number) => v.toFixed(12)
      const p = (k: number, ...tex: string[]): Panel[] => [{ id: 't', kind: 'table', cols: ['', 'Guess for 1 ÷ y', 'Bits that are right'], rows: all.map((g, i) => ({ id: `r${i}`, cells: [i ? `step ${i}` : 'table', i <= k ? show(g.r) : '', i <= k ? String(g.right) : ''], tone: i === k ? ('now' as Tone) : undefined })) }, formula(...tex)]
      c.step('A small table gives the first guess', `The first bits of y choose a line of a table. It holds 1 ÷ y with only ${d.bits} bits behind the point.`, p(0, String.raw`r_0 \approx \frac{1}{${y}}`))
      for (let i = 1; i < all.length; i++) c.step(`Step ${i}: two products and a subtraction`, i === 1 ? 'y times the guess should be 1. What is missing to 1 tells how to correct the guess.' : 'The error is squared every time. A small number squared is a very small number.', p(i, String.raw`r_{${i}} = r_{${i - 1}} \,(2 - ${y}\, r_{${i - 1}})`), i === all.length - 1 ? { result: `${all.map((g) => g.right).join(', ')} bits are right` } : {})
      return c.done()
    },
  }),
}

/** 0.001110 without empty places at the end. */
function point7(x: number): string {
  const s = bin(x, 7)
  return `${s[0]}.${s.slice(1).replace(/0{1,3}$/, '')}`
}
/** A power below zero in brackets. */
function pw(e: number): string {
  return e < 0 ? `(${e})` : String(e)
}
function truth(t: string, a: Float, b: Float, out: Float): string {
  const [exact, got] = [valueOfFloat(a) + valueOfFloat(b), valueOfFloat(out)]
  return exact === got ? `${nice(t)} = ${minus(got)}, exactly` : `${nice(t)} = ${minus(exact)}, stored as ${minus(got)}`
}
