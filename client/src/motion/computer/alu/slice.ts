/* One bit of an ALU: several answers stand ready, a multiplexer lets one through. And the codes of a whole arithmetic unit. */
import { view, type Views } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { computer, type BoardPanel, type Drawing, type Tone } from '../picture.ts'
import { OPERATION, SECOND, SLICE, arith, bitsOf, signedOf, slice, valueOf } from '../rules/alu.ts'
import { both, choice, minus, number, part, switches, tap, wire, word } from './common.ts'

/* ---------------------------------------------- one of several sources */

interface Sources { sources: { name: string; value: string }[]; out: string; ask: string; start?: number; codes?: boolean }
const selectBoard = (d: Sources, wide: boolean): Drawing => {
  const n = d.sources.length
  const [a, m, o, w] = wide ? [16, 24, 38, 14] : [10.2, 12.4, 16, 7.8]
  const h = n * 5
  return {
    cols: o + w, rows: h,
    parts: [
      ...d.sources.map((s, i) => part(`s${i}`, 'box', [0, i * 5 + 0.5, a, 4], { name: s.name, hue: 'register' })),
      part('mux', 'mux', [m, 0, 2.8, h], { hue: 'control' }),
      part('out', 'box', [o, h / 2 - 2.2, w, 4.4], { name: d.out, hue: 'io' }),
    ],
    wires: [
      ...d.sources.map((_, i) => wire(`w${i}`, [[a, i * 5 + 2.5], [m, i * 5 + 2.5]])),
      ...d.sources.map((_, i) => wire(`in${i}`, i * 5 + 2.5 === h / 2 ? [[m, h / 2], [m + 2.8, h / 2]] : [[m, i * 5 + 2.5], [m + 1.4, i * 5 + 2.5], [m + 1.4, h / 2], [m + 2.8, h / 2]])),
      wire('go', [[m + 2.8, h / 2], [o, h / 2]], { arrow: 'end' }),
    ],
  }
}

/* ------------------------------------------------------- one bit slice */

const sliceBoard = (wide: boolean): Drawing => {
  // Columns: the switches, the two trunk wires, the gates, the multiplexer, the lamp.
  const [s, ta, tb, g, m, l] = wide ? [6, 14, 16, 24, 38, 50] : [2.2, 6.6, 8, 10, 17, 20.9]
  const gw = wide ? 7 : 4.6
  const aw = wide ? 8 : 5.4
  return {
    cols: wide ? 58 : 23.8, rows: 28.6,
    parts: [
      part('a', 'switch', [s, 0.4, 3, 3], { name: 'a' }), part('b', 'switch', [s, 8.9, 3, 3], { name: 'b' }), part('c', 'switch', [s, 16.8, 3, 3], { name: 'c' }),
      part('and', 'and', [g, 0.8, gw, 4], { hue: 'alu' }), part('or', 'or', [g, 7.4, gw, 4], { hue: 'alu' }), part('add', 'box', [g, 14, aw, 5.4], { name: 'Adder', short: 'Add', hue: 'alu' }),
      part('mux', 'mux', [m, 0.6, 2.8, 18], { hue: 'control' }),
      part('out', 'lamp', [l, 8.2, 2.8, 2.8]), part('outn', 'text', [l - 0.3, 5.8, 3.2, 1.8], { name: 'out' }),
      part('carry', 'lamp', [g + 0.4, 21.2, 2.6, 2.6], { name: 'c out' }),
      part('s1', 'switch', [wide ? m - 9 : 10.8, 25.4, 3, 3], { name: 'S1' }), part('s0', 'switch', [m + 0.7, 25.4, 3, 3], { name: 'S0' }),
      part('da', 'dot', [ta - 0.5, 1.4, 1, 1]), part('da2', 'dot', [ta - 0.5, 7.9, 1, 1]), part('db', 'dot', [tb - 0.5, 9.9, 1, 1]),
    ],
    wires: [
      wire('a-and', [[s + 3, 1.9], [g, 1.9]]), wire('a-or', [[ta, 1.9], [ta, 8.4], [g + 0.5, 8.4]]), wire('a-add', [[ta, 8.4], [ta, 15.2], [g, 15.2]]),
      wire('b-or', [[s + 3, 10.4], [g + 0.5, 10.4]]), wire('b-and', [[tb, 10.4], [tb, 3.8], [g, 3.8]]), wire('b-add', [[tb, 10.4], [tb, 16.7], [g, 16.7]]),
      wire('c-add', [[s + 3, 18.3], [g, 18.3]]),
      wire('and-mux', [[g + gw, 2.8], [m, 2.8]]), wire('or-mux', [[g + gw, 9.4], [m, 9.4]]), wire('add-mux', [[g + aw, 16.2], [m, 16.2]]),
      wire('mux-out', [[m + 2.8, 9.6], [l, 9.6]]),
      wire('add-carry', [[g + 1.7, 19.4], [g + 1.7, 21.2]]),
      wire('s1-mux', [[wide ? m - 7.5 : 12.3, 25.4], [wide ? m - 7.5 : 12.3, 24.4], [m + 0.7, 24.4], [m + 0.7, 17.7]]), wire('s0-mux', [[m + 2.2, 25.4], [m + 2.2, 15.8]]),
    ],
  }
}

/* ---------------------------------------- the codes of the whole unit */

const CODES: Drawing = {
  cols: 23.8, rows: 38,
  parts: [
    part('s1', 'switch', [7, 0.2, 3, 3], { name: 'S1' }), part('s0', 'switch', [16.4, 0.2, 3, 3], { name: 'S0' }),
    ...SECOND.map((name, i) => part(`y${i}`, 'reg', [0, 6 + i * 3.4, 10, 2.8], { name: ['B', 'B′', '0s', '1s'][i] ?? name, hue: 'register' })),
    part('mux', 'mux', [12, 5.4, 2.8, 14], { hue: 'control' }),
    part('A', 'reg', [0, 21, 10, 2.8], { name: 'A', hue: 'register' }),
    part('c', 'switch', [20.4, 20.8, 3, 3], { name: 'c' }),
    part('alu', 'alu', [5.6, 26, 13.6, 5], { name: 'Adder', dir: 'down', hue: 'alu' }),
    part('F', 'reg', [5.4, 34.2, 14, 3], { name: 'Result', hue: 'register' }),
  ],
  wires: [
    wire('w-s1', [[8.5, 3.2], [8.5, 4.4], [12.8, 4.4], [12.8, 6.2]]), wire('w-s0', [[17.9, 3.2], [17.9, 4.4], [14, 4.4], [14, 7.4]]),
    ...SECOND.map((_, i) => wire(`w${i}`, [[10, 7.4 + i * 3.4], [12, 7.4 + i * 3.4]])),
    wire('y-alu', [[14.8, 12.4], [16.6, 12.4], [16.6, 26]], { arrow: 'end' }), wire('a-alu', [[7.6, 23.8], [7.6, 26]], { arrow: 'end' }),
    wire('w-c', [[21.9, 23.8], [21.9, 28.4], [18, 28.4]], { arrow: 'end' }), wire('alu-f', [[12.4, 31], [12.4, 34.2]], { arrow: 'end' }),
  ],
}

export const slices: Views = {
  /** Things that all work at once, and one that is let through. */
  select: view<Sources>({
    controls: (d) => [choice('pick', d.ask, d.sources.map((s, i): [string, string] => [String(i), s.name]), String(d.start ?? 0))],
    make: (d, input) => {
      const k = Number(input.pick)
      const [wide, narrow] = [selectBoard(d, true), selectBoard(d, false)]
      const all = Object.fromEntries(d.sources.map((s, i) => [`s${i}`, s.value]))
      const taps = Object.fromEntries(d.sources.map((s, i) => [`s${i}`, { set: { key: 'pick', value: String(i) }, label: `Let ${s.name} through` }]))
      const b = (o: Partial<BoardPanel>): BoardPanel[] => [{ id: 'b', kind: 'board', wide, narrow, taps, values: all, ...o }]
      const waits = Object.fromEntries(d.sources.map((_, i) => [`w${i}`, 'seen' as Tone]))
      const c = computer('One is let through')
      c.step(`All ${d.sources.length} are ready`, 'Each of them does its work all the time and offers its answer. Nobody waits to be asked.', b({ tones: waits }))
      c.step(`${d.sources[k].name} is chosen`, 'The choosing wires open one way through and close all the others. They change nothing in what the sources do.', b({ tones: { mux: 'now', [`w${k}`]: 'now', [`in${k}`]: 'now' } }))
      c.step(`${d.out} gets ${d.sources[k].value}`, 'Only the chosen answer arrives. The others are still there, but nobody uses them.', b({ values: { ...all, out: d.sources[k].value }, tones: { [`w${k}`]: 'seen', [`in${k}`]: 'seen', go: 'now', out: 'now' }, tokens: [{ id: 'v', name: d.sources[k].value, via: [`w${k}`, `in${k}`, 'go'] }] }), { result: `${d.out} = ${d.sources[k].value}` })
      return c.done()
    },
  }),
  /** The one-bit slice, live. */
  slice: view<{ a?: string; b?: string; c?: string; s?: number }>({
    controls: (d) => [
      choice('s', 'Let through', [['0', 'AND (00)'], ['1', 'OR (01)'], ['2', 'sum (10)']], String(d.s ?? 2)),
      tap('a', 'a', d.a ?? '1'), tap('b', 'b', d.b ?? '1'), tap('c', 'carry in', d.c ?? '0'),
    ],
    make: (_, input) => {
      const [a, b, cin, s] = [input.a, input.b, input.c, input.s].map(Number)
      const r = slice(a, b, cin, 0, 0, s)
      const [s1, s0] = [s >> 1, s % 2]
      const c = computer('One bit of an ALU')
      const [wide, narrow] = [sliceBoard(true), sliceBoard(false)]
      const taps = { ...switches({ a: input.a, b: input.b, c: input.c }, { c: 'The carry in' }), s1: { set: { key: 's', value: String(s === 2 ? 0 : 2) }, label: `S1 is ${s1}. Tap to change it.` }, s0: { set: { key: 's', value: String(s === 1 ? 0 : 1) }, label: `S0 is ${s0}. Tap to change it.` } }
      const ins = { 'a-and': a, 'a-or': a, 'a-add': a, 'b-and': b, 'b-or': b, 'b-add': b, 'c-add': cin } as Record<string, 0 | 1>
      const wires = [...wide.wires.map((w) => w.id)]
      const bd = (n: number, tones: Record<string, Tone>, tokens: BoardPanel['tokens'] = []): BoardPanel[] => {
        const known: Record<string, 0 | 1 | 'x'> = Object.fromEntries(wires.map((w) => [w, 'x']))
        Object.assign(known, ins)
        if (n > 0) known['and-mux'] = r.and
        if (n > 1) known['or-mux'] = r.or
        if (n > 2) Object.assign(known, { 'add-mux': r.sum, 'add-carry': r.carry })
        if (n > 3) Object.assign(known, { 's1-mux': s1, 's0-mux': s0 })
        if (n > 4) known['mux-out'] = r.out
        return [{ id: 'b', kind: 'board', wide, narrow, taps, bits: known, tones, tokens, values: { a: input.a, b: input.b, c: input.c, s1: String(s1), s0: String(s0), ...(n > 2 ? { carry: String(r.carry), add: String(r.sum) } : {}), ...(n > 4 ? { out: String(r.out) } : {}) } }]
      }
      c.step(`a = ${a}, b = ${b}, carry in = ${cin}`, 'Tap a switch to change it. The same two bits go to all three circuits at the same moment.', bd(0, {}))
      c.step(`AND gives ${r.and}`, 'AND is 1 only when both bits are 1.', bd(1, { and: 'now' }))
      c.step(`OR gives ${r.or}`, 'OR is 1 as soon as one of the bits is 1. This gate did not wait for AND: both answered at once.', bd(2, { or: 'now' }))
      c.step(`The adder gives ${r.sum}, carry ${r.carry}`, `${a} + ${b} + ${cin} = ${a + b + cin}. The adder is there even when nobody asked for a sum.`, bd(3, { add: 'now', carry: 'seen' }))
      c.step(`S1 S0 = ${s1}${s0}: the ${SLICE[s]} may pass`, 'Three answers stand at the multiplexer. The two choosing wires open the way for exactly one.', bd(4, { mux: 'now', 's1-mux': 'seen', 's0-mux': 'seen' }))
      const from = ['and-mux', 'or-mux', 'add-mux'][s]
      c.step(`out = ${r.out}`, `The other two answers are not wrong. They are simply not let through${s === 2 ? '.' : ', and nobody looks at the carry this time.'}`, bd(5, { [from]: 'now', out: 'now', 'mux-out': 'now' }), { result: `${a} ${['AND', 'OR', '+'][s]} ${b}${s === 2 ? ` + ${cin}` : ''} gives ${r.out}${s === 2 ? `, carry ${r.carry}` : ''}` })
      return c.done()
    },
  }),
  /** Four choices for the second number, and a first carry: eight operations out of one adder. */
  codes: view<{ a: number; b: number; code?: string; table?: boolean }>({
    controls: (d) => [
      number('a', 'A', 0, 15, d.a), number('b', 'B', 0, 15, d.b),
      tap('s1', 'S1', d.code?.[0] ?? '0'), tap('s0', 'S0', d.code?.[1] ?? '0'), tap('c', 'first carry', d.code?.[2] ?? '0'),
    ],
    make: (d, input) => {
      const [A, B] = [bitsOf(Number(input.a), 4), bitsOf(Number(input.b), 4)]
      const [s, cin] = [Number(input.s1) * 2 + Number(input.s0), Number(input.c)]
      const r = arith(A, B, s, cin)
      const name = OPERATION[s][cin]
      const c = computer('One adder, eight operations')
      const taps = switches({ s1: input.s1, s0: input.s0, c: input.c }, { c: 'The first carry' })
      const table: TablePanel = { id: 't', kind: 'table', beside: true, cols: ['S1 S0', 'c', 'adds', 'gives'], rows: OPERATION.flatMap((row, i) => row.map((op, k) => ({ id: `r${i}${k}`, cells: [`${i >> 1} ${i % 2}`, String(k), `A + ${['B', 'B′', '0000', '1111'][i]}${k ? ' + 1' : ''}`, op] }))) }
      const lit = (on: boolean) => ({ ...table, rows: table.rows.map((x) => ({ ...x, tone: on && x.id === `r${s}${cin}` ? ('now' as Tone) : undefined })) })
      const base = { A: word(A), y0: word(B), y1: word(B.map((x) => 1 - x)), y2: '0000', y3: '1111', s1: input.s1, s0: input.s0, c: input.c }
      const b = (more: Record<string, string>, tones: Record<string, Tone>, tokens: BoardPanel['tokens'], found = false) => [{ id: 'b', kind: 'board' as const, wide: CODES, taps, values: { ...base, ...more }, tones, tokens }, ...(d.table === false ? [] : [lit(found)])]
      c.step('Four things stand ready for the second input', 'B itself, B with every bit turned round, only zeros, only ones. The adder below knows nothing of this choice.', b({}, { 'w-s1': 'seen', 'w-s0': 'seen' }, []))
      c.step(`S1 S0 = ${input.s1}${input.s0} lets ${SECOND[s] === '0' ? 'the zeros' : SECOND[s] === '1' ? 'the ones' : SECOND[s]} through`, ['The second number is B, as it is.', 'With B turned round, the adder is on its way to a subtraction.', 'Zeros change nothing, so only A and the carry count.', 'Four ones are −1. So adding them takes one away.'][s], b({}, { mux: 'now', [`w${s}`]: 'now', [`y${s}`]: 'seen', 'y-alu': 'now' }, [{ id: 'y', name: word(r.y), via: ['y-alu'] }]))
      c.step(`The first carry is ${cin}`, cin ? 'A 1 comes in on the right, where no carry comes from anywhere. It adds 1 to the result.' : 'Nothing extra is added on the right.', b({}, { c: 'now', 'w-c': 'now', 'a-alu': 'seen', 'y-alu': 'seen' }, []))
      c.step(`${word(A)} + ${word(r.y)} + ${cin} = ${word(r.sum)}`, `A is ${both(A)}. The result is ${both(r.sum)}. A carry out of the highest place is not kept.`, b({ F: word(r.sum) }, { alu: 'seen', F: 'now', 'alu-f': 'now' }, [{ id: 'f', name: word(r.sum), via: ['alu-f'] }], true), { result: `The code ${input.s1}${input.s0}${cin} means ${name}: ${valueOf(r.sum)}${signedOf(r.sum) < 0 ? `, or ${minus(signedOf(r.sum))}` : ''}` })
      return c.done()
    },
  }),
}
