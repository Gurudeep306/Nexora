/* What a drawn data path can do, and small data paths that go round in a loop. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel, TablePanel } from '../../network/picture.ts'
import { computer, type BoardPanel, type BoardPart, type BoardWire, type Drawing, type Tone } from '../picture.ts'
import { choice, part, plural, wire } from '../alu/common.ts'

interface Source { name: string; value: number }
/** Sources over a multiplexer over each input of the ALU. A side with one source has no multiplexer. */
function paths(a: Source[], b: Source[], out: string): Drawing {
  const parts: BoardPart[] = []
  const wires: BoardWire[] = []
  const side = (list: Source[], id: 'a' | 'b', x0: number) => {
    const w = (11.2 - (list.length - 1) * 0.6) / list.length
    list.forEach((s, i) => {
      const x = x0 + i * (w + 0.6)
      parts.push(part(`${id}${i}`, 'box', [x, 0.4, w, 4], { name: s.name, hue: 'register' }))
      if (list.length > 1) wires.push(wire(`w${id}${i}`, [[x + w / 2, 4.4], [x + w / 2, 7]], { arrow: 'end' }), wire(`p${id}${i}`, [[x + w / 2, 7], [x + w / 2, 8.4], [x0 + 5.6, 8.4], [x0 + 5.6, 9.8]]))
    })
    const mid = x0 + 5.6
    if (list.length > 1) {
      parts.push(part(`m${id}`, 'mux', [x0, 7, 11.2, 2.8], { dir: 'down', hue: 'control' }))
      wires.push(wire(`go${id}`, [[mid, 9.8], [mid, 13]], { arrow: 'end' }))
    } else wires.push(wire(`go${id}`, [[mid, 4.4], [mid, 13]], { arrow: 'end' }))
  }
  side(a, 'a', 0)
  side(b, 'b', 12.6)
  parts.push(part('alu', 'alu', [2.4, 13, 19, 5], { name: 'ALU', dir: 'down', hue: 'alu' }), part('out', 'reg', [5.4, 20.6, 13, 3], { name: out, hue: 'register' }))
  wires.push(wire('alu-out', [[11.9, 18], [11.9, 20.6]], { arrow: 'end' }))
  return { cols: 23.8, rows: 24, parts, wires }
}

export const ways: Views = {
  /** Every pair that can reach the ALU. */
  pairs: view<{ a: Source[]; b: Source[]; out: string; start?: [number, number]; kinds?: Record<string, string> }>({
    controls: (d) => [
      ...(d.a.length > 1 ? [choice('a', 'Left', d.a.map((s, i): [string, string] => [String(i), s.name]), String(d.start?.[0] ?? 0))] : []),
      ...(d.b.length > 1 ? [choice('b', 'Right', d.b.map((s, i): [string, string] => [String(i), s.name]), String(d.start?.[1] ?? 0))] : []),
    ],
    make: (d, input) => {
      const [i, j] = [Number(input.a ?? 0), Number(input.b ?? 0)]
      const [x, y] = [d.a[i], d.b[j]]
      const drawing = paths(d.a, d.b, d.out)
      const values = Object.fromEntries([...d.a.map((s, k) => [`a${k}`, String(s.value)]), ...d.b.map((s, k) => [`b${k}`, String(s.value)])])
      const taps = Object.fromEntries([...(d.a.length > 1 ? d.a.map((s, k) => [`a${k}`, { set: { key: 'a', value: String(k) }, label: `Take ${s.name} at the left` }]) : []), ...(d.b.length > 1 ? d.b.map((s, k) => [`b${k}`, { set: { key: 'b', value: String(k) }, label: `Take ${s.name} at the right` }]) : [])])
      const b = (o: Partial<BoardPanel>): BoardPanel => ({ id: 'b', kind: 'board', wide: drawing, taps, values, ...o })
      const t = (on: boolean): TablePanel => ({ id: 't', kind: 'table', beside: true, cols: ['Left', 'Right', 'ALU gets'], rows: d.a.flatMap((p, k) => d.b.map((q, l) => ({ id: `r${k}${l}`, cells: [p.name, q.name, on ? `${p.value} and ${q.value}` : ''], tone: on && k === i && l === j ? ('now' as Tone) : undefined }))) })
      const w = (s: 'a' | 'b', k: number, n: number, tone: Tone) => ({ ...(n > 1 ? { [`w${s}${k}`]: tone, [`p${s}${k}`]: tone, [`m${s}`]: 'seen' as Tone } : {}), [`go${s}`]: tone })
      const via = (s: 'a' | 'b', k: number, n: number) => [...(n > 1 ? [`w${s}${k}`, `p${s}${k}`] : []), `go${s}`]
      const c = computer('Which ways are there?')
      c.step('Look at the inputs of the ALU, one at a time', `${d.a.length > 1 ? `The left input can come from ${d.a.map((s) => s.name).join(' or ')}` : `The left input has only one source, ${d.a[0].name}`}. ${d.b.length > 1 ? `The right one from ${d.b.map((s) => s.name).join(' or ')}` : `The right one has only ${d.b[0].name}`}.`, [b({}), t(false)])
      c.step(`Left ${x.name}, right ${y.name}`, 'The two choices have wires of their own. One does not care about the other.', [b({ tones: { ...w('a', i, d.a.length, 'now'), ...w('b', j, d.b.length, 'now') }, tokens: [{ id: 'x', name: String(x.value), via: via('a', i, d.a.length) }, { id: 'y', name: String(y.value), via: via('b', j, d.b.length) }] }), t(true)])
      c.step(`${x.value} + ${y.value} = ${x.value + y.value} goes to ${d.out}`, 'With this pair the ALU can add, subtract or do whatever else it knows.', [b({ values: { ...values, out: String(x.value + y.value) }, tones: { ...w('a', i, d.a.length, 'seen'), ...w('b', j, d.b.length, 'seen'), alu: 'now', 'alu-out': 'now' }, tokens: [{ id: 'z', name: String(x.value + y.value), via: ['alu-out'] }] }), t(true)], { result: `${d.a.length} × ${d.b.length} = ${plural(d.a.length * d.b.length, 'pair')} of sources` })
      return c.done()
    },
  }),
  /** Counts the ones of a word: look at the first bit, shift, again. */
  ones: view<{ tries: string[]; even?: boolean }>({
    controls: (d) => [{ kind: 'text', key: 'w', label: `Word of ${d.tries[0].length} bits`, tries: d.tries, max: 10 }],
    make: (d, input) => {
      const n = d.tries[0].length
      const w = input.w.trim()
      if (!new RegExp(`^[01]{${n}}$`).test(w)) throw new Error(`Write ${n} bits, such as ${d.tries[0]}.`)
      if (d.even && w.at(-1) === '1') throw new Error('This path counts on an even number: the last bit has to be 0.')
      const look = d.even ? n - 1 : n
      const c = computer('Count the ones')
      let [bits, count] = [w, 0]
      const words = [['reset', '1 0 0'], [`shift, ${look} times`, '0 1 0'], ['give out', '0 0 1']]
      const p = (k: number, i: number, out = false): Panel[] => [
        { id: 'r', kind: 'bits', rows: [{ id: 'w', name: 'Shift register', cells: [...bits].map((v, j) => ({ id: `b${j + i}`, v, tone: j === 0 && k === 1 ? ('now' as Tone) : undefined })) }] },
        { id: 'c', kind: 'table', cols: ['Counter', 'Output', 'Microinstruction', 'Reset, shift, load'], rows: words.map(([a, b], j) => ({ id: `m${j}`, cells: [j === k ? String(count) : '', j === 2 && out ? String(count) : '', a, b], tone: j === k ? 'now' : undefined })) },
      ]
      c.step('Set the counter to 0', 'One microinstruction does only this. Otherwise the count of the last word would go on.', p(0, 0))
      for (let i = 0; i < look; i++) {
        const one = bits[0] === '1'
        if (one) count++
        c.step(`The first bit is ${bits[0]}${one ? ': count' : ''}`, `${one ? `The counter goes to ${count}. ` : 'The counter stays. '}${i < look - 1 ? 'In the same cycle the word moves one place to the left.' : d.even ? 'The last bit of an even number is 0. It need not be looked at.' : 'This was the last bit.'}`, p(1, i))
        bits = `${bits.slice(1)}0`
      }
      c.step(`${count} is the answer`, `Resetting once, shifting ${look} times, giving out once. At most ${look} ones can come, so the counter needs ${Math.ceil(Math.log2(look + 1))} bits.`, p(2, look, true), { result: `${w} has ${plural(count, 'one')}` })
      return c.done()
    },
  }),
  /** Two registers and a subtractor: the greatest common divisor. */
  gcd: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'ab', label: 'A and B', tries: d.tries, max: 7 }],
    make: (_, input) => {
      const m = /^\s*(\d{1,3})[\s,]+(\d{1,3})\s*$/.exec(input.ab)
      let [a, b] = m ? [Number(m[1]), Number(m[2])] : [0, 0]
      if (!a || !b) throw new Error('Write two numbers from 1 on, such as 18 12.')
      const hist: [number, number, string][] = [[a, b, 'start']]
      while (a !== b && hist.length < 12) { if (a > b) a -= b; else b -= a; hist.push([a, b, '']) }
      if (a !== b) throw new Error('These two need more than 11 cycles. Take numbers that are closer together.')
      const c = computer('Subtract until they are equal')
      const line = (i: number) => { const [x, y] = hist[i]; return x === y ? 'A = B: stop' : x > y ? 'A ← A − B' : 'B ← B − A' }
      const p = (k: number): Panel[] => [{ id: 't', kind: 'table', cols: ['Cycle', 'A', 'B', 'the control unit says'], rows: hist.map(([x, y], i) => ({ id: `h${i}`, cells: [String(i), i <= k ? String(x) : '', i <= k ? String(y) : '', i <= k ? line(i) : ''], tone: i === k ? 'now' : undefined, tones: i === k && i ? [undefined, hist[i - 1][0] !== x ? 'done' : undefined, hist[i - 1][1] !== y ? 'done' : undefined, undefined] : undefined })) }]
      hist.forEach(([x, y], i) => c.step(`A = ${x}, B = ${y}`, x === y ? 'The difference is 0. The zero flag tells the control unit to stop.' : `${x > y ? `A is larger, so B is taken away from it` : `B is larger, so A is taken away from it`}. The sign of A − B decides which register gets the result.`, p(i), x === y ? { result: `The answer ${x} after ${plural(i, 'subtraction')}` } : {}))
      return c.done()
    },
  }),
}
