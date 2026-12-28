/* Adding as on paper, one column at a time, and the row of full adders that does the same. */
import { view } from '../../compiler/view.ts'
import type { BitRow, Panel } from '../../network/picture.ts'
import { computer, type BoardPanel, type BoardPart, type BoardWire, type Drawing, type Tone } from '../picture.ts'

export interface Column { a: number; b: number; in: number; sum: number; out: number }
/** Every column of a + b, the right one first; both are written with the same number of digits. */
export function columns(a: string, b: string, base = 2): Column[] {
  const n = Math.max(a.length, b.length)
  let carry = 0
  return Array.from({ length: n }, (_, i) => {
    const [x, y] = [a, b].map((s) => Number(s[s.length - 1 - i] ?? 0))
    const all = x + y + carry
    const c = { a: x, b: y, in: carry, sum: all % base, out: Math.floor(all / base) }
    carry = c.out
    return c
  })
}

const WORD = ['no 1', 'one 1', 'two 1s', 'three 1s']

export const paper = view<{ base: 2 | 10; tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'sum', label: d.base === 2 ? 'Add two binary numbers' : 'Add two numbers', tries: d.tries, max: 19 }],
  make: (d, input) => {
    const m = /^\s*(\d{1,8})\s*\+\s*(\d{1,8})\s*$/.exec(input.sum)
    if (!m) throw new Error('Write two numbers with a plus between them, up to 8 digits each.')
    const [a, b] = [m[1], m[2]]
    if (d.base === 2 && /[2-9]/.test(a + b)) throw new Error('A binary number has only the digits 0 and 1.')
    const cols = columns(a, b, d.base)
    const n = cols.length
    const last = cols[n - 1].out
    const c = computer('Adding on paper')
    const show = (done: number, end = false): Panel[] => {
      const row = (id: string, name: string, f: (i: number) => string, tone: (i: number) => Tone | undefined): BitRow => ({ id, name, cells: Array.from({ length: n + 1 }, (_, k) => ({ v: f(n - k), tone: tone(n - k) })) })
      const at = end ? n : done - 1
      const here = (i: number): Tone | undefined => (!end && i === at ? 'now' : undefined)
      return [{
        id: 'p', kind: 'bits', rows: [
          row('c', 'carry', (i) => (i > 0 && i <= done && cols[i - 1].out ? String(cols[i - 1].out) : ''), (i) => (!end && i === at + 1 && cols[at]?.out ? 'done' : !end && i === at && cols[at]?.in ? 'now' : undefined)),
          row('a', 'A', (i) => (i < n ? String(cols[i].a) : ''), here),
          row('b', 'B', (i) => (i < n ? String(cols[i].b) : ''), here),
          { ...row('s', 'sum', (i) => (i < Math.min(done, n) ? String(cols[i].sum) : i === n && end && last ? String(last) : ''), (i) => (end ? 'done' : i === at ? 'done' : undefined)), rule: true },
        ],
      }]
    }
    c.step('Write them under each other', 'Digits of the same worth stand in one column. We start at the right, because a column can only be finished when we know what the one before it hands over.', show(0))
    cols.forEach((k, i) => {
      const all = k.a + k.b + k.in
      const parts = `${k.a} + ${k.b}${k.in ? ` + ${k.in}` : ''}`
      const word = d.base === 2 ? `This column holds ${WORD[all]}. In binary ${all} is written ${all.toString(2).padStart(2, '0')}` : `Together ${all}`
      c.step(`Column ${i + 1}: ${parts} = ${all}`, `${word}. ${k.out ? `${k.sum} is written down, and ${k.out} is carried to the next column.` : `${k.sum} is written down, and nothing is carried.`}${k.in ? ' The carry from the column before was counted too.' : ''}`, show(i + 1), { result: `write ${k.sum}, carry ${k.out}` })
    })
    const text = `${last || ''}${[...cols].reverse().map((k) => k.sum).join('')}`
    const say = d.base === 2 ? `${parseInt(a, 2)} + ${parseInt(b, 2)} = ${parseInt(a, 2) + parseInt(b, 2)}` : `${a} + ${b} = ${Number(a) + Number(b)}`
    c.step(last ? 'The last carry is a digit too' : 'Done', last ? 'Nothing stands to the left any more, so the last carry comes down in front. The sum has one digit more than the numbers had.' : 'Each column did the same small job: up to three digits in, one digit and a carry out.', show(n, true), { result: `${text}${d.base === 2 ? `, which is ${say}` : ''}` })
    return c.done()
  },
})

/* ---------------------------------------------------- a row of full adders */

const W = 7
const row = (n: number): Drawing => {
  const left = 4.6
  const x = (i: number) => left + (n - 1 - i) * W
  const parts: BoardPart[] = [{ id: 'out', shape: 'lamp', at: [0.8, 9.2, 2.6, 2.6] }, { id: 'outn', shape: 'text', at: [0, 6.6, 4.4, 2], name: 'carry' }]
  const wires: BoardWire[] = []
  for (let i = 0; i < n; i++) {
    parts.push({ id: `a${i}`, shape: 'switch', at: [x(i) + 0.2, 2.2, 2.6, 2.6] }, { id: `b${i}`, shape: 'switch', at: [x(i) + 3.2, 2.2, 2.6, 2.6] })
    parts.push({ id: `an${i}`, shape: 'text', at: [x(i) + 0.2, 0.2, 2.6, 1.8], name: 'A' }, { id: `bn${i}`, shape: 'text', at: [x(i) + 3.2, 0.2, 2.6, 1.8], name: 'B' })
    parts.push({ id: `f${i}`, shape: 'box', at: [x(i), 8, 6, 5], name: 'adder', hue: 'alu' }, { id: `s${i}`, shape: 'lamp', at: [x(i) + 1.7, 15.4, 2.6, 2.6] })
    wires.push({ id: `wa${i}`, pts: [[x(i) + 1.5, 4.8], [x(i) + 1.5, 8]] }, { id: `wb${i}`, pts: [[x(i) + 4.5, 4.8], [x(i) + 4.5, 8]] }, { id: `ws${i}`, pts: [[x(i) + 3, 13], [x(i) + 3, 15.4]] })
    wires.push({ id: `c${i}`, pts: [[x(i), 10.5], [i === n - 1 ? 3.4 : x(i) - 1, 10.5]] })
  }
  return { cols: left + n * W - 0.6, rows: 18.4, parts, wires }
}

export const ripple = view<{ a: string; b: string }>({
  controls: (d) => (['a', 'b'] as const).flatMap((k) => [...d[k]].map((v, j) => ({ kind: 'tap' as const, key: `${k}${d[k].length - 1 - j}`, label: `${k.toUpperCase()}, place ${2 ** (d[k].length - 1 - j)}`, options: ['0', '1'], value: v }))),
  problems: (d) => (d.a.length === d.b.length && d.a.length <= 4 && /^[01]+$/.test(d.a + d.b) ? [] : ['a and b are written with the same number of bits, at most 4']),
  make: (d, input) => {
    const n = d.a.length
    const read = (k: 'a' | 'b') => Array.from({ length: n }, (_, j) => input[`${k}${n - 1 - j}`] ?? d[k][j]).join('')
    const [a, b] = [read('a'), read('b')]
    const cols = columns(a, b)
    const wide = row(n)
    const [A, B] = [parseInt(a, 2), parseInt(b, 2)]
    const taps = Object.fromEntries(cols.flatMap((k, i) => ([['a', k.a], ['b', k.b]] as const).map(([w, v]) => [`${w}${i}`, { set: { key: `${w}${i}`, value: v ? '0' : '1' }, label: `${w.toUpperCase()} at place ${2 ** i} is ${v}. Tap to change it.` }])))
    const c = computer(`${n} adders in a row`)
    const board = (done: number, tones: Record<string, Tone> = {}): BoardPanel => ({
      id: 'r', kind: 'board', wide, taps, tones,
      values: { ...Object.fromEntries(cols.flatMap((k, i) => [[`a${i}`, String(k.a)], [`b${i}`, String(k.b)], ...(i < done ? [[`s${i}`, String(k.sum)], [`f${i}`, `${k.a}+${k.b}+${k.in}`]] : [])])), ...(done === n ? { out: String(cols[n - 1].out) } : {}) },
      bits: Object.fromEntries(cols.flatMap((k, i) => [[`wa${i}`, k.a as 0 | 1], [`wb${i}`, k.b as 0 | 1], [`c${i}`, i < done ? (k.out as 0 | 1) : ('x' as const)], [`ws${i}`, i < done ? (k.sum as 0 | 1) : ('x' as const)]])),
    })
    c.step(`${A} + ${B}`, `A is ${a} and B is ${b}. Every column has an adder of its own. All of them have their two bits at once, but each still waits for the carry of its right neighbour.`, [board(0)])
    cols.forEach((k, i) => {
      const all = k.a + k.b + k.in
      const from = i ? `The carry ${k.in} has arrived from the right.` : 'There is nothing to the right, so the carry that comes in is 0.'
      const what = k.out ? (k.a && k.b ? 'Two 1s of its own always make a carry.' : 'One 1 of its own and a carry make a new carry: it is passed on.') : k.in ? 'Both its bits are 0, so the carry stops here.' : 'Fewer than two 1s: no carry.'
      c.step(`Place ${2 ** i}: ${k.a} + ${k.b} + ${k.in} = ${all}`, `${from} ${what}`, [board(i + 1, { [`f${i}`]: 'now', [`c${i}`]: 'seen' })], i === n - 1 ? { result: `${A} + ${B} = ${A + B}: carry ${k.out}, sum ${cols.map((x) => x.sum).reverse().join('')}` } : { result: `sum ${k.sum}, carry ${k.out}` })
    })
    return c.done()
  },
})

/* ---------------------------------------------- the same row, looked at too early */

/** What the row of adders shows after 1, 2, … adder times, when every carry starts at 0; place 1 comes first, the last carry last. */
export function settling(a: string, b: string): number[][] {
  const n = a.length
  const [x, y] = [a, b].map((s) => [...s].reverse().map(Number))
  let carry = Array<number>(n + 1).fill(0)
  return Array.from({ length: n }, () => {
    const all = x.map((v, i) => v + y[i] + carry[i])
    carry = [0, ...all.map((v) => (v > 1 ? 1 : 0))]
    return [...all.map((v) => v % 2), carry[n]]
  })
}

export const settle = view<{ tries: string[]; ns: number }>({
  controls: (d) => [{ kind: 'text', key: 'sum', label: 'Add two binary numbers', tries: d.tries, max: 15 }],
  problems: (d) => (d.ns > 0 ? [] : ['ns is the time of one adder']),
  make: (d, input) => {
    const m = /^\s*([01]{2,6})\s*\+\s*([01]{2,6})\s*$/.exec(input.sum)
    if (!m) throw new Error('Write two binary numbers with a plus between them, 2 to 6 digits each.')
    const n = Math.max(m[1].length, m[2].length)
    const [a, b] = [m[1].padStart(n, '0'), m[2].padStart(n, '0')]
    const seen = settling(a, b)
    const end = seen[n - 1]
    const num = (bits: number[]) => bits.reduce((s, v, i) => s + v * 2 ** i, 0)
    const c = computer('What the lamps show while the carry runs')
    const show = (done: number): Panel[] => [{
      id: 'p', kind: 'bits', rows: seen.map((bits, t): BitRow => ({
        id: `t${t}`, name: `${(t + 1) * d.ns} ns`,
        cells: [...bits].reverse().map((v, k) => ({ v: t < done ? String(v) : '', tone: t < done && v !== end[n - k] ? 'bad' : t === n - 1 && done === n ? 'done' : undefined })),
      })),
    }]
    seen.forEach((bits, t) => {
      const right = num(bits) === num(end)
      const wrong = bits.filter((v, i) => v !== end[i]).length
      const why = t === 0
        ? `Every adder has worked out its own two bits. No carry has arrived yet, so all of them still count with a carry of 0.`
        : right && num(seen[t - 1]) === num(end) ? 'Nothing changes any more. For these two numbers the carry did not have to go further.'
          : 'The carries have moved on by one adder. The adders that got a new carry have worked again.'
      c.step(`After ${(t + 1) * d.ns} ns the lamps say ${num(bits)}`, `${why} ${right ? (t === n - 1 ? 'Now even the longest possible chain has ended.' : 'The answer is right, but the row cannot know that.') : `${wrong} of the ${n + 1} lamps ${wrong === 1 ? 'is' : 'are'} still wrong.`}`, show(t + 1), t === n - 1 ? { result: `${parseInt(a, 2)} + ${parseInt(b, 2)} = ${num(end)}, safe after ${n} × ${d.ns} = ${n * d.ns} ns` } : {})
    })
    return c.done()
  },
})
