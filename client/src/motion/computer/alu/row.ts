/* The whole row: adding and subtracting with the same adders, the four flags, and comparing. */
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import type { Panel, PlotPanel, TablePanel } from '../../network/picture.ts'
import { computer, type BoardPanel, type BoardPart, type BoardWire, type Drawing, type Tone } from '../picture.ts'
import { addSub, bitsOf, signedOf, valueOf, type Bit } from '../rules/alu.ts'
import { both, choice, formula, minus, number, part, row, switches, tap, wire, word } from './common.ts'

const N = 4
/** Four slices; the carry walks from the lowest at the right to the highest. */
const rowBoard = (wide: boolean): Drawing => {
  const [left, pitch] = wide ? [5, 12] : [1.4, 5.2]
  const x = (i: number) => left + (N - 1 - i) * pitch
  const M = left + N * pitch + (wide ? 2 : 0.4)
  const parts: BoardPart[] = []
  const wires: BoardWire[] = []
  for (let i = 0; i < N; i++) {
    const o = x(i)
    parts.push(
      part(`an${i}`, 'text', [o, 0, 2.4, 1.4], { name: `a${i}` }), part(`bn${i}`, 'text', [o + 2.6, 0, 2.4, 1.4], { name: `b${i}` }),
      part(`a${i}`, 'switch', [o, 1.6, 2.4, 2.4]), part(`b${i}`, 'switch', [o + 2.6, 1.6, 2.4, 2.4]),
      part(`x${i}`, 'box', [o + 2.5, 6.6, 2.5, 2.6], { name: '⊕', hue: 'control' }),
      part(`f${i}`, 'box', [o + 0.5, 11.6, 3.7, 4], { name: 'Add', hue: 'alu' }),
      part(`s${i}`, 'lamp', [o + 1.1, 18, 2.4, 2.4]), part(`sn${i}`, 'text', [o + 1.1, 20.6, 2.4, 1.4], { name: `s${i}` }),
    )
    wires.push(
      wire(`a-f${i}`, [[o + 1.2, 4], [o + 1.2, 11.6]]), wire(`b-x${i}`, [[o + 3.2, 4], [o + 3.2, 6.6]]), wire(`x-f${i}`, [[o + 3.4, 9.2], [o + 3.4, 11.6]]),
      wire(`m-x${i}`, [[i ? x(i - 1) + 4.4 : M + 1.2, 5.3], [o + 4.4, 5.3], [o + 4.4, 6.6]]),
      wire(`f-s${i}`, [[o + 2.3, 15.6], [o + 2.3, 18]]),
      wire(`c${i}`, [[i ? x(i - 1) + 0.5 : M + 1.2, 13.6], [o + 4.2, 13.6]], { bitAt: [i ? (x(i - 1) + 0.5 + o + 4.2) / 2 : o + 4.9, 12.4] }),
    )
  }
  wires.push(wire('c4', [[left + 0.5, 13.6], [left - 1.2, 13.6]], { bitAt: [left - 0.4, 12.4] }), wire('m', [[M + 1.2, 18], [M + 1.2, 5.3]]))
  parts.push(part('M', 'switch', [M, 18, 2.4, 2.4]), part('mn', 'text', [M, 20.6, 2.4, 1.4], { name: 'M' }))
  return { cols: Math.max(M + 2.4, wide ? 0 : 23.8) + (wide ? 3 : 0), rows: 22.2, parts, wires }
}

/** "100 − 30" as two numbers and a sign. */
function sumOf(text: string, n: number): { a: number; b: number; sub: boolean } {
  const m = /^\s*([−-]?\d+)\s*([+−-])\s*([−-]?\d+)\s*$/.exec(text)
  if (!m) throw new Error('Write two numbers with + or − between them: 100 − 30.')
  const [a, b] = [m[1], m[3]].map((x) => Number(x.replace('−', '-')))
  for (const v of [a, b]) if (v < -(2 ** (n - 1)) || v >= 2 ** n) throw new Error(`${minus(v)} does not fit in ${n} bits: take ${minus(-(2 ** (n - 1)))} to ${2 ** n - 1}.`)
  return { a, b, sub: m[2] !== '+' }
}
const FLAG = [['Z', 'zero'], ['C', 'carry'], ['N', 'sign'], ['V', 'overflow']] as const

export const rows: Views = {
  /** Going back is going forward by the rest of the circle. */
  dial: view<{ size: number; a: number; b: number }>({
    controls: (d) => [number('a', 'Start at', 0, d.size - 1, d.a), number('b', 'Go back by', 1, d.size - 1, d.b)],
    make: (d, input) => {
      const [n, a, b] = [d.size, Number(input.a), Number(input.b)]
      const at = (v: number, r = 1): [number, number] => [r * Math.sin((2 * Math.PI * v) / n), r * Math.cos((2 * Math.PI * v) / n)]
      const arc = (from: number, by: number, r: number): [number, number][] => Array.from({ length: Math.abs(by) * 4 + 1 }, (_, i) => at(from + (Math.sign(by) * i) / 4, r))
      const end = (a - b + n) % n
      const name = (v: number) => String(n === 12 && v === 0 ? 12 : v)
      const dial = (lines: PlotPanel['lines'], lit: Record<number, Tone>): PlotPanel => ({ id: 'd', kind: 'plot', square: true, x: { label: '', min: -1.35, max: 1.35, ticks: [] }, y: { label: '', min: -1.35, max: 1.35, ticks: [] }, lines, points: Array.from({ length: n }, (_, v) => ({ id: `p${v}`, x: at(v)[0], y: at(v)[1], label: name(v), tone: lit[v] })) })
      const back = { id: 'back', points: arc(a, -b, 0.72), tone: 'seen' as Tone }
      const on = { id: 'on', points: arc(a, n - b, 0.5), tone: 'now' as Tone }
      const c = computer('Back is forward')
      c.step(`The hand stands at ${name(a)}`, `The circle has ${n} places. After the last one it begins again, just as ${n === 12 ? 'a clock does' : 'a register with a fixed number of bits does'}.`, [dial([], { [a]: 'now' })])
      c.step(`Go back by ${b}`, `The hand ends at ${name(end)}. For this we had to turn the other way round.`, [dial([back], { [a]: 'seen', [end]: 'now' })], { result: `${name(a)} − ${b} leads to ${name(end)}` })
      c.step(`Or go forward by ${n - b}`, `Back by ${b} and forward by ${n - b} make one whole turn together. So both ways end at the same place.`, [dial([back, on], { [a]: 'seen', [end]: 'done' }), formula(String.raw`${a} - ${b} \;\to\; ${a} + (${n} - ${b}) = ${a + n - b}${a + n - b >= n ? String.raw` = ${n} + \now{${end}}` : ''}`)], { result: `Subtracting ${b} is adding ${n - b}` })
      return c.done()
    },
  }),
  /** The adder and subtractor, four slices, every bit a switch. */
  row: view<{ a: number; b: number; m: '0' | '1' }>({
    controls: (d) => [
      choice('M', 'Do', [['0', 'add (M = 0)'], ['1', 'subtract (M = 1)']], d.m),
      ...(['a', 'b'] as const).flatMap((k) => bitsOf(d[k], N).map((v, i): Control => tap(`${k}${i}`, `${k}${i}`, String(v)))),
    ],
    make: (_, input) => {
      const read = (k: string, i: Input) => Array.from({ length: N }, (_x, j) => Number(i[k + j]) as Bit)
      const [a, b] = [read('a', input), read('b', input)]
      const sub = input.M === '1'
      const r = addSub(a, b, sub)
      const m = (sub ? 1 : 0) as Bit
      const [wide, narrow] = [rowBoard(true), rowBoard(false)]
      const { M: _m, ...bitsIn } = input
      const taps = { ...switches(bitsIn), M: { set: { key: 'M', value: sub ? '0' : '1' }, label: `M is ${m}. Tap to ${sub ? 'add' : 'subtract'}.` } }
      const c = computer('One row that adds and subtracts')
      // level 0: the inputs; 1: B turned or not; 2 + i: slice i is ready
      const bd = (level: number, tones: Record<string, Tone>): BoardPanel[] => {
        const bits: Record<string, 0 | 1 | 'x'> = { m }
        const values: Record<string, string> = { M: String(m) }
        for (let i = 0; i < N; i++) {
          Object.assign(bits, { [`a-f${i}`]: a[i], [`b-x${i}`]: b[i], [`m-x${i}`]: m, [`x-f${i}`]: level > 0 ? r.b2[i] : 'x', [`f-s${i}`]: level > 1 + i ? r.sum[i] : 'x', [`c${i}`]: i === 0 ? m : level > i ? r.carries[i] : 'x' })
          Object.assign(values, { [`a${i}`]: String(a[i]), [`b${i}`]: String(b[i]), ...(level > 1 + i ? { [`s${i}`]: String(r.sum[i]) } : {}) })
        }
        bits.c4 = level > N ? r.carries[N] : 'x'
        return [{ id: 'b', kind: 'board', wide, narrow, taps, bits, values, tones }]
      }
      c.step(`A = ${word(a)}, B = ${word(b)}`, `A is ${both(a)}. B is ${both(b)}. Tap any bit to change it. M says whether to add or to subtract.`, bd(0, {}))
      c.step(sub ? 'M = 1 turns every bit of B round' : 'M = 0 leaves B as it is', sub ? `XOR with 1 turns a bit round: ${word(b)} becomes ${word(r.b2)}. The same wire M is the first carry, so the missing 1 comes in at the right.` : 'XOR with 0 changes nothing. The first carry is 0 as well.', bd(1, { m: 'now', ...Object.fromEntries(b.map((_x, i) => [`x-f${i}`, 'seen' as Tone])) }))
      for (let i = 0; i < N; i++) {
        const t = a[i] + r.b2[i] + r.carries[i]
        c.step(`Slice ${i}: ${a[i]} + ${r.b2[i]} + ${r.carries[i]} = ${t}`, `It writes ${r.sum[i]} and hands ${r.carries[i + 1]} on. ${i < N - 1 ? 'The next slice could not be sure of its answer before this carry came.' : 'This is the last carry: it leaves the row.'}`, bd(2 + i, { [`f${i}`]: 'now', [`c${i + 1}`]: 'now' }))
      }
      c.step(`${word(a)} ${sub ? '−' : '+'} ${word(b)} = ${word(r.sum)}`, sub ? `A + (B turned round) + 1 is A − B. ${r.flags.C ? 'The last carry is 1: nothing had to be borrowed.' : 'The last carry is 0: read without a sign, B was larger than A.'}` : `${r.flags.C ? 'The last carry is 1: without a sign the sum does not fit in 4 bits.' : 'The last carry is 0: without a sign the sum fits.'}`, bd(6, Object.fromEntries(a.map((_x, i) => [`f-s${i}`, 'done' as Tone]))), { result: `The result is ${both(r.sum)}` })
      return c.done()
    },
  }),
  /** Zero, carry, sign, overflow of any sum. */
  flags: view<{ n: number; tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'sum', label: `Two numbers of ${d.n} bits`, tries: d.tries, max: 14 }],
    make: (d, input) => {
      const n = d.n
      const { a, b, sub } = sumOf(input.sum, n)
      const [A, B] = [bitsOf(a, n), bitsOf(b, n)]
      const { b2, sum, carries, flags } = addSub(A, B, sub)
      const c = computer('Four flags')
      const top = n - 1
      const how: Record<string, string> = { Z: 'every bit of the result is 0', C: 'the carry out of the highest place', N: 'the highest bit of the result', V: `carry in ⊕ carry out, highest place` }
      const show = (known: number, lit: string, tones: Record<string, Record<number, Tone>> = {}): Panel[] => [
        { id: 'b', kind: 'bits', rows: [row('c', 'Carries', carries, { lit: tones.c, known: known >= 0 ? n + 1 : 0 }), row('a', 'A', A, { shift: 1 }), row('y', sub ? 'B turned round' : 'B', b2, { shift: 1 }), row('s', 'Result', sum, { shift: 1, rule: true, lit: tones.s, known: known >= 0 ? n : 0 })] },
        { id: 't', kind: 'table', cols: ['Flag', 'It is', 'Now'], rows: FLAG.map(([f, name], i) => ({ id: f, cells: [`${f}, ${name}`, how[f], i < known ? String(flags[f]) : ''], tone: f === lit ? 'now' : undefined })) },
      ]
      c.step(sub ? `${minus(a)} − ${minus(b)}: add B turned round, and 1` : `${minus(a)} + ${minus(b)}`, sub ? 'The first carry, at the right, is the 1 that a subtraction needs. From here on it is an ordinary sum.' : 'Both numbers stand in the registers as bits. The adder does not know whether they have a sign.', show(-1, ''))
      c.step('The adder has finished', 'Above each place stands the carry that came into it. The carry at the far end left the row.', show(0, ''))
      c.step(`Z = ${flags.Z}`, flags.Z ? 'All bits are 0. One NOR gate with all result bits at its inputs sees that.' : 'At least one bit is 1, so the result is not zero.', show(1, 'Z', { s: Object.fromEntries(sum.map((_x, i) => [i, 'seen' as Tone])) }))
      c.step(`C = ${flags.C}`, sub ? (flags.C ? 'In a subtraction a 1 means: no borrow, A was large enough.' : 'In a subtraction a 0 means: a borrow. Without a sign, B is larger than A.') : flags.C ? `Without a sign the sum is ${valueOf(A) + valueOf(B)}, and that is more than ${n} bits can hold.` : 'Without a sign the sum fits.', show(2, 'C', { c: { [n]: 'now' } }))
      c.step(`N = ${flags.N}`, 'It is a copy of the highest bit. Read with a sign, 1 there means a number below zero.', show(3, 'N', { s: { [top]: 'now' } }))
      c.step(`V = ${flags.V}`, flags.V ? 'The two highest carries differ. With a sign, the true result does not fit, and the sign bit now lies.' : 'The two highest carries are equal, so with a sign the result is right.', show(4, 'V', { c: { [n]: 'now', [top]: 'now' } }))
      const [us, ss] = [sub ? valueOf(A) - valueOf(B) : valueOf(A) + valueOf(B), sub ? signedOf(A) - signedOf(B) : signedOf(A) + signedOf(B)]
      const uok = us === valueOf(sum)
      c.step(uok && !flags.V ? 'Right both ways' : !uok && flags.V ? 'Wrong both ways' : uok ? 'Right only without a sign' : 'Right only with a sign', `Without a sign: ${valueOf(A)} ${sub ? '−' : '+'} ${valueOf(B)} is ${minus(us)}, and ${valueOf(sum)} stands there. With a sign: ${minus(signedOf(A))} ${sub ? '−' : '+'} ${signedOf(B) < 0 ? `(${minus(signedOf(B))})` : signedOf(B)} is ${minus(ss)}, and ${minus(signedOf(sum))} stands there.`, show(4, ''), { result: `Z ${flags.Z}, C ${flags.C}, N ${flags.N}, V ${flags.V}` })
      return c.done()
    },
  }),
  /** Which is smaller? Subtract, and look at the flags. */
  compare: view<{ n: number; tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'pair', label: 'A and B, as bits', tries: d.tries, max: 2 * d.n + 4 }],
    make: (d, input) => {
      const n = d.n
      const m = input.pair.trim().split(/[\s,]+/)
      if (m.length !== 2 || m.some((x) => !new RegExp(`^[01]{${n}}$`).test(x))) throw new Error(`Write two numbers of ${n} bits each: ${d.tries[0]}.`)
      const [A, B] = m.map((x) => bitsOf(parseInt(x, 2), n))
      const { b2, sum, carries, flags } = addSub(A, B, true)
      const less = flags.N !== flags.V
      const c = computer('Which one is smaller?')
      const bitsP = (done: boolean, lit: Record<number, Tone> = {}, litC: Record<number, Tone> = {}): Panel => ({ id: 'b', kind: 'bits', rows: [row('c', 'Carries', carries, { known: done ? n + 1 : 0, lit: litC }), row('a', 'A', A, { shift: 1 }), row('y', done ? 'B turned round' : 'B', done ? b2 : B, { shift: 1 }), row('s', 'A − B', sum, { shift: 1, rule: true, known: done ? n : 0, lit })] })
      const table = (k: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Read as', 'A', 'B', 'A < B when', 'so'], rows: [
        { id: 'u', cells: ['without a sign', String(valueOf(A)), String(valueOf(B)), 'C = 0', k > 0 ? (flags.C ? 'no' : 'yes') : ''], tone: k === 1 ? 'now' : undefined },
        { id: 's', cells: ['with a sign', minus(signedOf(A)), minus(signedOf(B)), 'N ≠ V', k > 1 ? (less ? 'yes' : 'no') : ''], tone: k === 2 ? 'now' : undefined },
      ] })
      c.step(`${m[0]} and ${m[1]}`, 'The same bits are two different numbers, depending on whether the highest bit counts as a sign. The program has to say which one it means.', [bitsP(false), table(0)])
      c.step('Subtract, and throw the result away', 'Only the flags are kept. If the result were stored, a register would be lost for nothing.', [bitsP(true), table(0)], { result: `Z ${flags.Z}, C ${flags.C}, N ${flags.N}, V ${flags.V}` })
      c.step(`Without a sign: C = ${flags.C}`, flags.C ? 'A carry came out, so nothing had to be borrowed: A is at least as large as B.' : 'No carry came out, so something had to be borrowed: A is smaller.', [bitsP(true, {}, { [n]: 'now' }), table(1)], { result: `${valueOf(A)} < ${valueOf(B)} is ${flags.C ? 'false' : 'true'}` })
      c.step(`With a sign: N = ${flags.N}, V = ${flags.V}`, flags.V ? 'The difference did not fit, so its sign bit is wrong. V says so, and N is read the other way round.' : 'The difference fits, so its sign can be believed.', [bitsP(true, { [n - 1]: 'now' }, { [n]: 'seen', [n - 1]: 'seen' }), table(2)], { result: `${minus(signedOf(A))} < ${minus(signedOf(B))} is ${less ? 'true' : 'false'}` })
      return c.done()
    },
  }),
}
