/* Inside the cache: the circuit of two ways that answers an address, and the bits that are kept beside the data. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, FormulaPanel, Tone } from '../../network/picture.ts'
import { computer, type BoardPanel, type BoardPart, type Drawing, type NetLesson, type Token } from '../picture.ts'
import { binary, fields, split } from '../rules/cache.ts'
import { int, pickOne, plural, size, waysControl } from './common.ts'
import { readAddress } from './address.ts'

/* --------------------------------------------------------- the circuit */

export interface CircuitData {
  tries: string[]
  bits: number
  /** Four sets, two ways: [tag, word] for each way, or null. */
  holds: ([number, string] | null)[][]
  block: number
}
const SETS = 4
const places = (at: Record<string, BoardPart['at']>): BoardPart[] => {
  const p = (id: string, shape: BoardPart['shape'], name?: string, hue?: BoardPart['hue'], more: Partial<BoardPart> = {}): BoardPart => ({ id, shape, name, hue, at: at[id], ...more })
  return [
    p('tag', 'box', 'tag', 'register'), p('index', 'box', 'index', 'register'), p('offset', 'box', 'offset', 'register'),
    ...[0, 1].flatMap((w) => [p(`w${w}`, 'group', `Way ${w}`, 'memory'), ...Array.from({ length: SETS }, (_, s) => p(`t${w}${s}`, 'box', undefined, 'control')), ...Array.from({ length: SETS }, (_, s) => p(`d${w}${s}`, 'box', undefined, 'memory'))]),
    p('eq0', 'box', '= ?', 'alu'), p('eq1', 'box', '= ?', 'alu'), p('or', 'or'), p('hit', 'lamp', 'hit'), p('mux', 'mux', undefined, 'alu', { dir: 'down' }), p('out', 'box', 'word', 'register'),
  ]
}
const rows = (w: number, x: number, y: number, tw: number, dw: number): Record<string, BoardPart['at']> => Object.fromEntries(Array.from({ length: SETS }, (_, s) => [[`t${w}${s}`, [x, y + s * 3, tw, 2.7]], [`d${w}${s}`, [x + tw + 0.3, y + s * 3, dw, 2.7]]]).flat() as [string, BoardPart['at']][])
const WIDE: Drawing = {
  cols: 62, rows: 43.4,
  parts: places({
    tag: [8, 0, 10, 4.2], index: [18.4, 0, 8, 4.2], offset: [26.8, 0, 8, 4.2],
    w0: [10, 7.4, 20, 15], w1: [40, 7.4, 20, 15], ...rows(0, 11, 9.9, 8, 9.8), ...rows(1, 41, 9.9, 8, 9.8),
    eq0: [11.5, 25.4, 7, 3.4], eq1: [41.5, 25.4, 7, 3.4], or: [46.6, 37, 5.4, 4], hit: [55, 37.5, 3, 3], mux: [22, 31, 14, 3.2], out: [23.5, 37, 11, 4.4],
  }),
  wires: [
    { id: 'sel0', pts: [[22, 4.2], [22, 7.4]], arrow: 'end' },
    { id: 'sel1', pts: [[24.4, 4.2], [24.4, 5.8], [50, 5.8], [50, 7.4]], arrow: 'end' },
    { id: 'tagw0', pts: [[13, 4.2], [13, 5.8], [7.6, 5.8], [7.6, 27], [11.5, 27]], arrow: 'end' },
    { id: 'tagw1', pts: [[15, 4.2], [15, 6.6], [37.6, 6.6], [37.6, 27], [41.5, 27]], arrow: 'end' },
    { id: 'cmp0', pts: [[15, 22.4], [15, 25.4]], arrow: 'end' }, { id: 'cmp1', pts: [[45, 22.4], [45, 25.4]], arrow: 'end' },
    { id: 'yes0', pts: [[15, 28.8], [15, 42.8], [45.6, 42.8], [45.6, 39.9], [47.2, 39.9]], bitAt: [16.2, 32] }, { id: 'yes1', pts: [[45, 28.8], [45, 38.1], [47.2, 38.1]], bitAt: [46.2, 34] },
    { id: 'orhit', pts: [[52, 39], [55, 39]] }, { id: 'pick', pts: [[45, 32.6], [35.2, 32.6]], arrow: 'end' },
    { id: 'data0', pts: [[25, 22.4], [25, 31]], arrow: 'end' }, { id: 'data1', pts: [[54, 22.4], [54, 30], [33, 30], [33, 31]], arrow: 'end' },
    { id: 'word', pts: [[29, 34.2], [29, 37]], arrow: 'end' },
  ],
}
const NARROW: Drawing = {
  cols: 32.6, rows: 47,
  parts: places({
    tag: [2, 0, 9, 4.2], index: [11.4, 0, 8.6, 4.2], offset: [20.4, 0, 8.6, 4.2],
    w0: [2.2, 8, 14, 15], w1: [18.4, 8, 14, 15], ...rows(0, 2.8, 10.5, 5.6, 6.8), ...rows(1, 19, 10.5, 5.6, 6.8),
    eq0: [2.8, 26, 6, 3.4], eq1: [19, 26, 6, 3.4], or: [4.4, 33, 5.4, 4], hit: [10.8, 33.5, 3, 3], mux: [18, 37, 10, 3.2], out: [17.5, 42.4, 11, 4.4],
  }),
  wires: [
    { id: 'sel0', pts: [[13, 4.2], [13, 8]], arrow: 'end' },
    { id: 'sel1', pts: [[18.8, 4.2], [18.8, 6], [27, 6], [27, 8]], arrow: 'end' },
    { id: 'tagw0', pts: [[4, 4.2], [4, 6], [1, 6], [1, 27.6], [2.8, 27.6]], arrow: 'end' },
    { id: 'tagw1', pts: [[8, 4.2], [8, 7], [17.3, 7], [17.3, 27.6], [19, 27.6]], arrow: 'end' },
    { id: 'cmp0', pts: [[5.6, 23], [5.6, 26]], arrow: 'end' }, { id: 'cmp1', pts: [[21.8, 23], [21.8, 26]], arrow: 'end' },
    { id: 'yes0', pts: [[3.6, 29.4], [3.6, 34.1], [5, 34.1]], bitAt: [4.8, 31.4] }, { id: 'yes1', pts: [[21.8, 29.4], [21.8, 31.4], [17.2, 31.4], [17.2, 40], [3.6, 40], [3.6, 35.9], [5, 35.9]], bitAt: [23.2, 30.8] },
    { id: 'orhit', pts: [[9.8, 35], [10.8, 35]] }, { id: 'pick', pts: [[17.2, 38.6], [18.8, 38.6]], arrow: 'end' },
    { id: 'data0', pts: [[12, 23], [12, 24.6], [30, 24.6], [30, 36], [20, 36], [20, 37]], arrow: 'end' }, { id: 'data1', pts: [[28, 23], [28, 34.8], [26, 34.8], [26, 37]], arrow: 'end' },
    { id: 'word', pts: [[23, 40.2], [23, 42.4]], arrow: 'end' },
  ],
}
export function circuitLesson(d: CircuitData, input: Input): NetLesson {
  const f = fields({ bits: d.bits, size: SETS * 2 * d.block, block: d.block, ways: 2 })
  const addr = readAddress(input.addr, d.bits)
  const s = split(addr, SETS, d.block)
  const held = d.holds[s.set]
  const eq = held.map((l) => (l && l[0] === s.tag ? 1 : 0) as 0 | 1)
  const way = eq.indexOf(1)
  const c = computer('Two ways answer an address')
  const store = Object.fromEntries([0, 1].flatMap((w) => d.holds.flatMap((set, i) => [[`t${w}${i}`, set[w] ? binary(set[w]![0], f.tag) : ''], [`d${w}${i}`, set[w] ? set[w]![1] : '']])))
  const show = (title: string, why: string, n: number, tones: Record<string, Tone>, tokens: Token[] = [], result?: string) => {
    const b: BoardPanel = { id: 'k', kind: 'board', wide: WIDE, narrow: NARROW, tones, tokens, values: { ...store, tag: binary(s.tag, f.tag), index: binary(s.set, f.index), offset: binary(s.offset, f.offset), hit: n >= 3 ? (way >= 0 ? '1' : '0') : '', out: n >= 4 && way >= 0 ? held[way]![1] : '' }, bits: n >= 3 ? { yes0: eq[0], yes1: eq[1], pick: eq[1], orhit: way >= 0 ? 1 : 0 } : {} }
    c.step(title, why, [b], { result })
  }
  const row = (t: Tone): Record<string, Tone> => Object.fromEntries([0, 1].flatMap((w) => [[`t${w}${s.set}`, t], [`d${w}${s.set}`, t]]))
  show('The address arrives', `0x${addr.toString(16).toUpperCase()} is cut into tag, index and offset. No arithmetic is needed: the wires simply go to different places.`, 0, { tag: 'seen', index: 'seen', offset: 'seen' }, [], `tag ${binary(s.tag, f.tag)}, set ${s.set}`)
  show(`The index opens set ${s.set}`, 'It goes to both ways at the same time. In each of them exactly one row comes out: a tag at the left, a word at the right.', 1, { index: 'seen', sel0: 'now', sel1: 'now', ...row('seen') }, [{ id: 'i0', name: String(s.set), via: ['sel0'] }, { id: 'i1', name: String(s.set), via: ['sel1'] }])
  show('Both tags are compared', `The tag of the address goes to a comparator in each way. Two ways, two comparators, each ${f.tag} bits wide. They work side by side, not one after the other.`, 2, { tag: 'seen', tagw0: 'now', tagw1: 'now', eq0: 'now', eq1: 'now', cmp0: 'seen', cmp1: 'seen', [`t0${s.set}`]: 'seen', [`t1${s.set}`]: 'seen' })
  const said = [0, 1].map((w) => (held[w] ? `way ${w} holds ${binary(held[w]![0], f.tag)}` : `way ${w} is empty, its valid bit is 0`)).join(', ')
  show(way >= 0 ? `Way ${way} says yes: a hit` : 'Both say no: a miss', `We look for ${binary(s.tag, f.tag)}: ${said}. The OR gate needs one yes, and there can never be two.`, 3, { [`eq${Math.max(0, way)}`]: way >= 0 ? 'now' : 'bad', ...(way < 0 ? { eq1: 'bad' as Tone } : {}), or: 'seen', hit: way >= 0 ? 'done' : 'bad' }, [], way >= 0 ? 'hit = 1' : 'hit = 0')
  if (way >= 0) show('The multiplexer lets it through', `Both words were ready long ago. The comparators only say which one is right, so way ${way} passes. The offset then picks the byte in it.`, 4, { [`eq${way}`]: 'seen', [`d${way}${s.set}`]: 'seen', [`data${way}`]: 'now', mux: 'now', word: 'seen', out: 'done' }, [{ id: 'w', name: held[way]![1], via: [`data${way}`] }], `word ${held[way]![1]}`)
  else show('Nothing passes', 'The words of both ways were read as well, but nobody may use them. The address now goes on to memory, and the block that comes takes one of the two lines.', 4, { hit: 'bad', mux: 'gone' }, [], 'fetch the block')
  return c.done()
}

/* --------------------------------------------------------- the tag memory */

export interface EntryData {
  bits: number
  size: number
  block: number
  ways: number
  waysOf?: number[]
  sizes?: number[]
  /** Bits beside the tag. */
  extra: { name: string; short: string; bits: number; why: string }[]
  unit?: 'byte' | 'word'
}
export const entryControls = (d: EntryData): Control[] => [
  ...(d.sizes ? [pickOne('size', 'Cache', d.sizes.map((n): [string, string] => [String(n), size(n, d.unit === 'word' ? 'W' : 'B')]), String(d.size))] : []),
  ...(d.waysOf ? [waysControl(d.waysOf, d.ways, -1)] : []),
]
export function entryLesson(d: EntryData, input: Input): NetLesson {
  const [bytes, ways] = [int(input, 'size', d.size), int(input, 'ways', d.ways)]
  const f = fields({ bits: d.bits, size: bytes, block: d.block, ways })
  const c = computer('What stands beside the data')
  const cells = (n: number) => [...Array.from({ length: f.tag }, () => ({ v: 'T', tone: (n === 0 ? 'now' : 'seen') as Tone })), ...d.extra.flatMap((x, i) => (i < n ? Array.from({ length: x.bits }, () => ({ v: x.short, tone: (i === n - 1 ? 'now' : 'seen') as Tone })) : []))]
  const width = f.tag + d.extra.reduce((a, x) => a + x.bits, 0)
  const row = (n: number): BitsPanel => ({ id: 'e', kind: 'bits', wrap: 14, title: 'Beside the data of one line', rows: [{ id: 'l', cells: [...cells(n), ...Array.from({ length: width - cells(n).length }, () => ({ v: '' }))] }] })
  const lines = (...l: [string, string][]): FormulaPanel => ({ id: 'f', kind: 'formula', lines: l.map(([id, tex]) => ({ id, tex })) })
  c.step(`The tag: ${f.tag} bits`, `Every line must say which block it holds. ${d.bits} bits of address, less ${f.index} for the index and ${f.offset} for the offset.`, [row(0), lines(['a', String.raw`${d.bits} - ${f.index} - ${f.offset} = \now{${f.tag}}`])], { result: `${f.tag} bits` })
  let sum = f.tag
  d.extra.forEach((x, i) => {
    sum += x.bits
    c.step(`${x.name}: ${plural(x.bits, 'bit')} more`, x.why, [row(i + 1), lines(['a', String.raw`${sum - x.bits} + ${x.bits} = \now{${sum}}`])], { result: `${sum} bits for one line` })
  })
  c.step('How many lines?', `Every line has its own entry, whatever the number of ways. So we multiply by lines, not by sets.`, [row(d.extra.length), lines(['l', String.raw`\text{lines} = \frac{${bytes}}{${d.block}} = \now{${f.lines}}`])], { result: `${f.lines} lines` })
  const bitsAll = sum * f.lines
  c.step('Multiply', `${sum} bits for each of ${f.lines} lines. This memory comes on top: the size of a cache in a question means its data only.`, [row(d.extra.length), lines(['l', String.raw`${sum} \times ${f.lines} = \now{${bitsAll}} \text{ bits}`], ['k', String.raw`= ${bitsAll / 1024} \text{ Kbits} = ${bitsAll / 8192} \text{ KB}`])], { result: `${bitsAll} bits, ${Math.round((bitsAll / (bytes * (d.unit === 'word' ? 32 : 8))) * 1000) / 10}% on top of the data` })
  return c.done()
}
