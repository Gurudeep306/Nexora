/* Time in an adder: the carry that walks, the carry that is seen from afar; and shifting by any number at once. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel, TablePanel } from '../../network/picture.ts'
import { computer, type Tone } from '../picture.ts'
import { aheadTimes, bitsOf, lookAhead, rippleTimes, shiftRows, signedOf, valueOf, type ShiftKind } from '../rules/alu.ts'
import { bars, choice, formula, minus, number, plural, row, word } from './common.ts'

const KINDS: [ShiftKind, string][] = [['left', 'left'], ['right', 'right, fill 0'], ['arith', 'right, keep the sign'], ['rotate', 'round to the right']]

export const fast: Views = {
  /** A message handed from one to the next, or called out once. */
  pass: view<{ n: number; each: number }>({
    controls: (d) => [number('n', 'People in the row', 3, 8, d.n)],
    make: (d, input) => {
      const n = Number(input.n)
      const span = 8 * d.each
      const rowsAt = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Person ${i + 1}` }))
      const p = (now: number, call: boolean): Panel[] => [{ id: 'l', kind: 'lanes', span, unit: 's', now, rows: rowsAt, bars: rowsAt.map((r, i) => (call ? { id: `b${i}`, row: r.id, from: 0, to: d.each, name: 'hears', short: '', tone: 'done' as Tone } : { id: `b${i}`, row: r.id, from: i * d.each, to: (i + 1) * d.each, name: 'listens', short: '', tone: 'now' as Tone })) }]
      const c = computer('Whisper or call')
      c.step('The first one hears it', 'Everybody else waits. Nobody can hand on what has not arrived yet.', p(d.each, false))
      c.step('It goes from ear to ear', 'Each one listens first and speaks then. Two at the same time are impossible.', p(Math.ceil(n / 2) * d.each, false))
      c.step(`After ${n * d.each} s the last one knows`, `Every further person costs ${d.each} s more. The row works, but it gets slower with its length.`, p(n * d.each, false), { result: `${n} × ${d.each} s = ${n * d.each} s` })
      c.step('Now it is called out once', 'All hear it from the source at the same time. The row may be as long as you like.', p(d.each, true), { result: `${d.each} s for all ${n}` })
      return c.done()
    },
  }),
  /** The carry walks through the slices. */
  ripple: view<{ n: number; x: number; g: number; unit?: string }>({
    controls: (d) => [number('n', 'Bits', 2, 8, d.n), number('x', 'XOR gate', 1, 4, d.x), number('g', 'AND, OR gate', 1, 4, d.g)],
    make: (d, input) => {
      const [n, x, g] = [input.n, input.x, input.g].map(Number)
      const u = d.unit ?? 'ns'
      const t = rippleTimes(n, x, g)
      const total = Math.max(t.carry[n], t.sum[n - 1])
      const names = Array.from({ length: n }, (_, i) => ({ id: `s${i}`, name: `Slice ${i}` }))
      const p = (now: number, at: number, tex?: string[]): Panel[] => [{ id: 'l', kind: 'lanes', span: Math.ceil(total * 1.05), unit: u, now, rows: names, bars: names.flatMap((r, i) => [
        { id: `x${i}`, row: r.id, from: 0, to: x, name: 'XOR', tone: i === at ? ('seen' as Tone) : undefined },
        { id: `c${i}`, row: r.id, from: t.carry[i + 1] - 2 * g, to: t.carry[i + 1], name: 'carry', short: 'c', tone: i === at ? ('now' as Tone) : undefined },
      ]) }, ...(tex ? [formula(...tex)] : [])]
      const c = computer('The carry walks')
      c.step(`At ${x} ${u} every slice has a ⊕ b`, 'This needs no carry, so all slices do it at the same time. But no slice above the lowest knows its carry yet.', p(x, -1))
      for (let i = 0; i < n; i++) c.step(i ? `Slice ${i} gets its carry at ${t.carry[i]} ${u}` : 'The lowest slice works out its carry', `${i ? 'It was waiting for this. Now an' : 'An'} AND and an OR gate: ${g} + ${g} ${u}. Its own carry is right at ${t.carry[i + 1]} ${u}.`, p(t.carry[i + 1], i))
      c.step('Add up the longest way', `One XOR at the start, then an AND and an OR in every slice. The last sum needs one more XOR after the carry into its slice.`, p(total, n - 1, [String.raw`T_{\text{carry}} = ${x} + ${n} \times (${g} + ${g}) = \now{${t.carry[n]}}\ \text{${u}}`, String.raw`T_{\text{last sum}} = ${x} + ${n - 1} \times (${g} + ${g}) + ${x} = \now{${t.sum[n - 1]}}\ \text{${u}}`]), { result: `The adder is ready after ${total} ${u}` })
      return c.done()
    },
  }),
  /** Generate and propagate: where a carry comes from, seen at once. */
  ahead: view<{ a: number; b: number; first?: '0' | '1' }>({
    controls: (d) => [number('a', 'A', 0, 15, d.a), number('b', 'B', 0, 15, d.b), choice('c', 'First carry', [['0', '0'], ['1', '1']], d.first ?? '0')],
    make: (_, input) => {
      const [A, B, first] = [bitsOf(Number(input.a), 4), bitsOf(Number(input.b), 4), Number(input.c)]
      const { g, p, carries } = lookAhead(A, B, first)
      const terms = (i: number) => [...Array.from({ length: i }, (_x, k) => i - 1 - k).map((j) => ({ t: `g${j}${Array.from({ length: i - 1 - j }, (_y, k) => ` p${i - 1 - k}`).join('')}`, on: g[j] === 1 && p.slice(j + 1, i).every(Boolean) })), { t: `c0${Array.from({ length: i }, (_y, k) => ` p${i - 1 - k}`).join('')}`, on: first === 1 && p.slice(0, i).every(Boolean) }]
      const c = computer('Look ahead')
      const b = (level: number, lit: Record<string, Record<number, Tone>> = {}): Panel => ({ id: 'b', kind: 'bits', rows: [
        row('a', 'A', A, { shift: 1 }), row('y', 'B', B, { shift: 1 }),
        row('g', 'g, makes one', g, { shift: 1, known: level > 0 ? 4 : 0, lit: lit.g }), row('p', 'p, hands on', p, { shift: 1, known: level > 0 ? 4 : 0, lit: lit.p }),
        row('c', 'carry into it', carries, { known: level > 1 ? 5 : 1, lit: lit.c }),
      ], heads: ['4', '3', '2', '1', '0'] })
      const eq = (k: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Carry', 'is 1 when one of these is', 'now'], rows: [1, 2, 3, 4].map((i) => ({ id: `c${i}`, cells: [`c${i}`, terms(i).map((x) => x.t).join(' + '), k > 0 ? String(carries[i]) : ''], tone: k === i ? 'now' : undefined })) })
      const ones = (v: number[]) => Object.fromEntries(v.flatMap((x, i) => (x ? [[i, 'seen' as Tone]] : [])))
      c.step('Look at each place alone', 'Two questions can be answered without knowing any carry: does this place make one by itself, and would it hand one on?', [b(0), eq(0)])
      c.step('After one gate: g and p', `1 + 1 always makes a carry: g = a AND b. If exactly one bit is 1, a carry that comes in goes on: p = a ⊕ b. All places know this at once.`, [b(1, { g: ones(g), p: ones(p) }), eq(0)], { result: `g = ${word(g)}, p = ${word(p)}` })
      const why = (i: number) => {
        const t = terms(i).find((x) => x.on)
        return t ? `The term ${t.t} is 1: ${t.t.startsWith('g') ? `place ${t.t[1]} makes a carry` : 'the first carry'}${t.t.includes(' ') ? ', and every place after it hands it on' : ''}.` : 'No term is 1: no carry is made below that would be handed on this far.'
      }
      c.step(`All four carries together`, `One row of AND gates, one OR gate. ${why(4)} No carry had to wait for another.`, [b(2, { c: { 1: 'now', 2: 'now', 3: 'now', 4: 'now' } }), eq(4)], { result: `Carries ${word(carries)}` })
      const s = p.map((x, i) => x ^ carries[i])
      c.step('One XOR more, and the sum is there', `Each sum bit is p ⊕ its carry: ${word(s)}. That makes 1 + 2 + 1 = 4 gates one after another, whatever the numbers are.`, [b(2), eq(4), formula(String.raw`T = \underbrace{1}_{g,\,p} + \underbrace{2}_{\text{carries}} + \underbrace{1}_{\text{sum}} = \now{4}\ \text{gates}`)], { result: `${valueOf(A)} + ${valueOf(B)}${first ? ' + 1' : ''} = ${valueOf([...s, carries[4]])}` })
      return c.done()
    },
  }),
  /** Both adders on one ruler. */
  race: view<{ n: number; k?: number }>({
    controls: (d) => [choice('n', 'Bits', [4, 8, 16, 32, 64].map((v): [string, string] => [String(v), String(v)]), String(d.n))],
    make: (d, input) => {
      const n = Number(input.n)
      const k = d.k ?? 4
      const [r, a] = [rippleTimes(n, 1, 1), aheadTimes(n, k)]
      const by = [2, 4, 5, 10, 15, 20, 30, 50].find((s) => s * 5 >= 2 * n)!
      const max = by * 5
      const m = Math.max(1, n / k)
      const p = (x: number, y: number, tex?: string[]): Panel[] => [bars('l', max, [0, 1, 2, 3, 4, 5].map((i) => by * i), [
        { id: 'r', name: 'Ripple', bars: x ? [{ id: 'r', from: 0, to: x, label: `${x}`, tone: y ? undefined : 'now' }] : [] },
        { id: 'a', name: `Look ahead, ${k} bits`, bars: y ? [{ id: 'a', from: 0, to: y, label: `${y}`, tone: 'now' }] : [] },
      ]), ...(tex ? [formula(...tex)] : [])]
      const [rt, at] = [r.sum[n - 1], a.sum[n - 1]]
      const c = computer('Two adders, one ruler')
      c.step(`${n} bits, the carry walks`, `Every gate counts 1. The carry goes through an AND and an OR in ${n - 1} slices, with an XOR before and after.`, p(rt, 0, [String.raw`1 + 2 \times ${n - 1} + 1 = \now{${rt}}`]), { result: `The last sum bit comes after ${rt} gates` })
      c.step(m > 1 ? `${m} groups of ${k} look ahead` : 'One group looks ahead', m > 1 ? `Inside a group no carry walks. From group to group it still does, but a whole group costs only 2 gates.` : 'All four carries are worked out at once.', p(rt, at, [m > 1 ? String.raw`1 + 2 \times ${m - 1} + 2 + 1 = \now{${at}}` : String.raw`1 + 2 + 1 = \now{${at}}`]), { result: `${at} gates instead of ${rt}: ${+(rt / at).toFixed(1)} times faster` })
      return c.done()
    },
  }),
  /** Rows of multiplexers: by 1, by 2, by 4. */
  shift: view<{ n: 4 | 8; word: number; by: number; kind: ShiftKind; kinds?: ShiftKind[] }>({
    controls: (d) => [
      number('by', 'Shift by', 0, d.n - 1, d.by),
      ...((d.kinds ?? KINDS.map((k) => k[0])).length > 1 ? [choice('kind', 'Direction', KINDS.filter(([k]) => (d.kinds ?? KINDS.map((x) => x[0])).includes(k)), d.kind)] : []),
    ],
    make: (d, input) => {
      const [n, by, kind] = [d.n, Number(input.by), (input.kind ?? d.kind) as ShiftKind]
      const start = bitsOf(d.word, n)
      const all = shiftRows(start, by, kind)
      const L = all.length
      const s = bitsOf(by, L)
      const c = computer('Shift by any number')
      let ids = start.map((_, i) => `b${i}`)
      let bits: number[] = start
      const table = (k: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Row of multiplexers', 'Its wire', 'It'], rows: all.map((r, i) => ({ id: `r${i}`, cells: [`by ${r.by}`, `S${i} = ${s[i]}`, i <= k ? (r.on ? `shifts by ${r.by}` : 'lets it pass') : ''], tone: i === k ? 'now' : undefined })) })
      const p = (k: number, fresh: Set<string> = new Set()): Panel[] => [{ id: 'w', kind: 'bits', heads: Array.from({ length: n }, (_, i) => String(n - 1 - i)), rows: [{ id: 'w', name: 'Word', cells: bits.map((v, i) => ({ id: ids[i], v: String(v), tone: fresh.has(ids[i]) ? ('seen' as Tone) : undefined })).reverse() }] }, table(k)]
      c.step(`${by} = ${word(s)} in binary`, `Each bit of the distance is a wire to one row of multiplexers. ${by} is made of ${all.filter((r) => r.on).map((r) => r.by).join(' + ') || 'nothing at all'}.`, p(-1))
      all.forEach((r, i) => {
        const was = ids
        const fresh = new Set<string>()
        ids = r.from.map((j, at) => {
          if (j >= 0) return was[j]
          const id = `n${i}.${at}`
          fresh.add(id)
          return id
        })
        bits = r.bits
        c.step(r.on ? `The row “by ${r.by}” shifts` : `The row “by ${r.by}” lets the word pass`, r.on ? `S${i} is 1. Every multiplexer takes the bit ${r.by === 1 ? 'next to it' : `${r.by} places away`}, all at the same moment. ${kind === 'rotate' ? 'What falls out comes in again at the other end.' : kind === 'arith' ? 'The empty places get a copy of the sign.' : 'The empty places get 0.'}` : `S${i} is 0. Every multiplexer takes the bit straight above it.`, p(i, fresh))
      })
      const value = kind === 'left' ? `${d.word} × ${2 ** by} = ${d.word * 2 ** by}${d.word * 2 ** by >= 2 ** n ? `, of which ${n} bits are kept` : ''}` : kind === 'right' ? `${d.word} ÷ ${2 ** by}, rounded down, is ${Math.floor(d.word / 2 ** by)}` : kind === 'arith' ? `${minus(signedOf(start))} ÷ ${2 ** by}, rounded down, is ${minus(signedOf(bits))}` : 'No bit is lost'
      c.step(`${word(bits)} after ${plural(L, 'row')}`, `The word went through ${L} multiplexers one after another, whatever the distance. ${n} multiplexers stand in each row.`, [...p(L - 1), formula(String.raw`n \log_2 n = ${n} \times ${L} = \now{${n * L}}\ \text{multiplexers}`)], { result: value })
      return c.done()
    },
  }),
}
