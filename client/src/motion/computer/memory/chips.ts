/* Memory out of chips: numbers of places, lines, rows and columns of chips, decoders, and which chip answers. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { computer, type BoardPart, type BoardWire, type Drawing, type PhotoMark, type Tone } from '../picture.ts'
import { chips as count_, decoders, hex, layMap, lines, matches, patternOf, ranges } from '../rules/memory.ts'
import { bytes, count, formula, now, s, size } from './say.ts'

const bin = (n: number, bits: number) => n.toString(2).padStart(bits, '0')
const cells = (row: string, tone: (i: number) => Tone | undefined) => [...row].map((v, i) => ({ v, tone: tone(i) }))
/** The numbers of the address lines over a row, highest first; only every fourth when there are many. */
const heads = (n: number) => Array.from({ length: n }, (_, i) => (n > 12 && (n - 1 - i) % 4 && i ? '' : String(n - 1 - i)))
const group = (n: number) => (n % 4 === 0 ? 4 : undefined)

/* ---- letterboxes: 4 x 4 doors of 3 x 2, the first corner at (0.35, 0.35) of the picture */
const door = (n: number): [number, number] => [0.35 + (n % 4) * 3 + 0.1, 0.35 + Math.floor(n / 4) * 2 + 0.1]
const wall = (id: string, marks: PhotoMark[], title?: string): Panel => ({ id, kind: 'photo', src: 'memory/letterboxes', size: [12.7, 8.7], max: 300, title, marks })
const one = (n: number, tone: Tone, label?: string): PhotoMark => ({ id: 'door', shape: 'box', at: [...door(n), 2.8, 1.8], tone, fill: true, label, labelAt: label ? [door(n)[0] + 1.4, door(n)[1] + 0.95] : undefined })
const rowOf = (r: number, tone?: Tone): PhotoMark => ({ id: 'row', shape: 'box', at: [0.4, 0.38 + r * 2, 11.9, 1.94], tone })
const colOf = (c: number, tone?: Tone): PhotoMark => ({ id: 'col', shape: 'box', at: [0.38 + c * 3, 0.4, 2.94, 7.9], tone })

/** A grid of chips with the decoder that chooses a row. */
export function gridDrawing(wide: number, deep: number, total: number, says: { high: string; low: string; bits: string }): Drawing {
  const small = total < 30
  const [dw, cw, gx] = small ? [5, 4.1, 0.45] : [9, 8.6, 1.5]
  const [ch, gy] = [3.2, 1.6]
  const top = 5.6
  const used = dw + (small ? 1 : 3) + wide * cw + (wide - 1) * gx
  const x0 = deep > 1 ? dw + (small ? 1 : 3) : (used - wide * cw - (wide - 1) * gx) / 2
  const y = (r: number) => top + r * (ch + gy)
  const x = (k: number) => x0 + k * (cw + gx)
  const end = y(deep - 1) + ch
  const parts: BoardPart[] = []
  const wires: BoardWire[] = []
  if (deep > 1) {
    parts.push({ id: 'dec', shape: 'box', name: 'Decoder', short: 'Dec.', hue: 'control', at: [0, top, dw, end - top] })
    wires.push({ id: 'high', pts: [[dw / 2, 1.6], [dw / 2, top]], bus: true, arrow: 'end' })
    parts.push({ id: 'high-n', shape: 'text', name: says.high, at: [0, 0, dw, 1.5] })
  }
  parts.push({ id: 'low-n', shape: 'text', name: says.low, at: [x0, 0, wide * cw + (wide - 1) * gx, 1.5] })
  wires.push({ id: 'low', pts: [[x(0) + cw / 2, 1.6], [x(0) + cw / 2, 3], ...(wide > 1 ? [[x(wide - 1) + cw / 2, 3] as [number, number]] : [])], bus: true })
  for (let k = 0; k < wide; k++) {
    wires.push({ id: `low${k}`, pts: [[x(k) + cw / 2, 3], [x(k) + cw / 2, top]], bus: true, arrow: 'end' })
    for (let r = 0; r < deep; r++) {
      parts.push({ id: `c${r}${k}`, shape: 'box', name: `${r}.${k}`, hue: 'memory', at: [x(k), y(r), cw, ch] })
      if (deep > 1) wires.push({ id: `sel${r}${k}`, pts: [[k ? x(k - 1) + cw : dw, y(r) + ch / 2], [x(k), y(r) + ch / 2]] })
      if (r) wires.push({ id: `dat${r}${k}`, pts: [[x(k) + cw / 2, y(r - 1) + ch], [x(k) + cw / 2, y(r)]] })
    }
    wires.push({ id: `out${k}`, pts: [[x(k) + cw / 2, end], [x(k) + cw / 2, end + 1.6]], arrow: 'both' })
    parts.push({ id: `bits${k}`, shape: 'text', name: says.bits, at: [x(k), end + 1.8, cw, 1.5] })
  }
  return { cols: x0 + wide * cw + (wide - 1) * gx, rows: end + 3.4, parts, wires }
}

/** Decoders 2 x 4: one in front, four behind it. */
function treeDrawing(small: boolean): Drawing {
  const X = small ? { s: 0, a: 5, b: 13.2, o: 20.2 } : { s: 1, a: 12, b: 27, o: 42 }
  const [dw, ow] = small ? [5.2, 3.5] : [9, 7]
  const parts: BoardPart[] = [
    { id: 'a3', shape: 'switch', name: 'A13', at: [X.s, 6, 3, 3] }, { id: 'a2', shape: 'switch', name: 'A12', at: [X.s, 11, 3, 3] },
    { id: 'a1', shape: 'switch', name: 'A11', at: [X.s, 29.6, 3, 3] }, { id: 'a0', shape: 'switch', name: 'A10', at: [X.s, 34.6, 3, 3] },
    { id: 'first', shape: 'box', name: 'First', hue: 'control', at: [X.a, 5, dw, 10] },
  ]
  const wires: BoardWire[] = [
    { id: 'w3', pts: [[X.s + 3, 7.5], [X.a, 7.5]] }, { id: 'w2', pts: [[X.s + 3, 12.5], [X.a, 12.5]] },
  ]
  // A11 and A10 climb past all four, on two lines of their own.
  const [r1, r0] = small ? [11.9, 12.5] : [23.6, 25]
  wires.push({ id: 'w1', pts: [[X.s + 3, 31.1], [r1, 31.1], [r1, 5]] }, { id: 'w0', pts: [[X.s + 3, 36.1], [r0, 36.1], [r0, 7]] })
  for (let g = 0; g < 4; g++) {
    const y = g * 9.4
    parts.push({ id: `d${g}`, shape: 'box', name: String(g), hue: 'control', at: [X.b, y, dw, 8.6] })
    wires.push({ id: `high${g}`, pts: [[r1, y + 5], [X.b, y + 5]] }, { id: `low${g}`, pts: [[r0, y + 7], [X.b, y + 7]] })
    parts.push({ id: `j${g}`, shape: 'dot', at: [r1 - 0.4, y + 4.6, 0.8, 0.8] }, { id: `k${g}`, shape: 'dot', at: [r0 - 0.4, y + 6.6, 0.8, 0.8] })
    const via = X.a + dw + (small ? 0.5 : 1.4) + (small ? 0.25 : 0.7) * Math.abs(1.5 - g)
    wires.push({ id: `en${g}`, pts: [[X.a + dw, 6.4 + g * 2.4], [via, 6.4 + g * 2.4], [via, y + 1.6], [X.b, y + 1.6]] })
    for (let k = 0; k < 4; k++) {
      const n = g * 4 + k
      parts.push({ id: `o${n}`, shape: 'box', name: String(n), hue: 'memory', at: [X.o, y + 0.1 + k * 2.2, ow, 1.8] })
      wires.push({ id: `out${n}`, pts: [[X.b + dw, y + 1 + k * 2.2], [X.o, y + 1 + k * 2.2]] })
    }
  }
  return { cols: X.o + ow, rows: 38, parts, wires }
}

interface Lines { words: number[]; bits: number[]; at?: [words: number, bits: number]; byte?: boolean; shared?: boolean }
interface Grid { memory: [number, number][]; chip: [number, number][] }
interface Select { pattern: string; live?: number[]; names?: string }
interface Map_ { bits: number; parts: { name: string; size: number; at?: number }[]; tries: string[]; unit?: string }

export const chips: Views = {
  /** One wall of letterboxes, or two of them: a number is cut into the places that find the door. */
  doors: view<{ walls?: 2; start: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Number', min: 0, max: d.walls ? 31 : 15, value: d.start }],
    make: (d, input) => {
      const n = Number(input.n)
      const m = n % 16
      const [r, k] = [Math.floor(m / 4), m % 4]
      const b = bin(n, d.walls ? 5 : 4)
      const [wb, rb, kb] = [d.walls ? b[0] : '', b.slice(-4, -2), b.slice(-2)]
      const bits = (step: number): Panel => ({ id: 'b', kind: 'bits', rows: [{ id: 'n', name: `${n} =`, cells: [...b].map((v, i) => ({ v, tone: d.walls ? (i ? (step > 1 ? now(step === 2) : undefined) : now(step === 1)) : i < 2 ? now(step === 1) : now(step === 2) })) }], ranges: d.walls ? [{ id: 'w', row: 'n', from: 0, to: 0, label: 'wall' }, { id: 'r', row: 'n', from: 1, to: 4, label: 'door' }] : [{ id: 'r', row: 'n', from: 0, to: 1, label: 'row' }, { id: 'c', row: 'n', from: 2, to: 3, label: 'column' }] })
      const c = computer(d.walls ? 'Two walls of letterboxes' : 'Sixteen letterboxes')
      if (d.walls) {
        const both = (step: number): Panel[] => [0, 1].map((w): Panel => ({ ...wall(`w${w}`, String(w) === wb ? (step > 1 ? [one(m, 'now', String(n))] : step ? [{ id: 'all', shape: 'box', at: [0.1, 0.1, 12.5, 8.5], tone: 'now' }] : []) : step ? [{ id: 'all', shape: 'box', at: [0, 0, 12.7, 8.7], tone: 'gone' }] : [], `Wall ${w}: ${w * 16} to ${w * 16 + 15}`), beside: w === 1 } as Panel))
        c.step('32 doors on two walls', 'Both walls are built alike. On each of them the doors count from 0 to 15, so “door 3” alone could mean two different doors.', [...both(0), bits(0)])
        c.step(`The first bit chooses the wall: ${wb}`, `${n} is ${b} in binary. The other wall does not have to look at the rest at all.`, [...both(1), bits(1)])
        c.step(`The other four choose the door: ${b.slice(1)}`, `That is door ${m} on this wall. The same four bits go to every wall, but only one of them is awake.`, [...both(2), bits(2)], { result: `Wall ${wb}, door ${m}` })
        return c.done()
      }
      c.step('16 doors, 4 bits', 'Written in binary, the numbers 0 to 15 need four bits. With one bit more there could be twice as many doors.', [wall('w', []), bits(0)])
      c.step(`The first two bits: row ${r}`, `${rb} chooses one row out of four.`, [wall('w', [rowOf(r, 'now')]), bits(1)])
      c.step(`The last two bits: column ${k}`, `${kb} chooses one column out of four.`, [wall('w', [rowOf(r), colOf(k, 'now')]), bits(2)])
      c.step('Where they cross stands the door', 'A memory chip finds a cell in the same way. For 16 rows and columns it needs only 8 wires to choose among 256 cells.', [wall('w', [rowOf(r), colOf(k), one(m, 'now', String(n))]), bits(0)], { result: `Row ${r}, column ${k}: door ${n}` })
      return c.done()
    },
  }),
  /** A real memory module: eight chips side by side make a wide word. */
  module: view<{ row: number }>({
    controls: (d) => [{ kind: 'choice', key: 'bits', label: 'One chip gives', options: [['4', '4 bits'], ['8', '8 bits'], ['16', '16 bits']], value: '8' }, { kind: 'number', key: 'row', label: 'Address', min: 0, max: 15, value: d.row }],
    make: (_, input) => {
      const [bits, a] = [Number(input.bits), Number(input.row)]
      const photo = (k: number, tone: Tone): Panel => ({
        id: 'x', kind: 'photo', src: 'memory/module', size: [14.1, 3.9],
        marks: Array.from({ length: 8 }, (_, i): PhotoMark => ({ id: `c${i}`, shape: 'box', at: [0.79 + i * 1.42 + (i > 3 ? 0.95 : 0), 1.05, 1.17, 1.38], tone: i < k ? tone : undefined, fill: i < k, label: i < k ? String(bits) : undefined, labelAt: [1.37 + i * 1.42 + (i > 3 ? 0.95 : 0), 2.9] })),
      })
      const line = (k: number): Panel => ({ id: 'l', kind: 'line', max: 8 * bits, rows: [{ id: 'w', name: 'the word', bars: Array.from({ length: k }, (_, i) => ({ id: `b${i}`, from: i * bits, to: (i + 1) * bits, label: `${i * bits}–${(i + 1) * bits - 1}`, tag: '', tone: now(i === k - 1, 'done') })) }], ticks: [0, 2, 4, 6, 8].map((i) => ({ at: i * bits, label: String(i * bits) })) })
      const c = computer('One word from eight chips')
      c.step(`Address ${a} goes to every chip`, 'All eight chips hang on the same address lines. So each of them opens the same place.', [photo(8, 'seen'), line(0)])
      c.step(`The first chip gives ${bits} bits`, 'More does not come out of it. It has only as many data pins as this.', [photo(1, 'now'), line(1)])
      c.step('The other seven do the same', 'Each chip has its own data wires, and nobody has to wait for anybody.', [photo(8, 'done'), line(8), formula(String.raw`8 \times ${bits} = \now{${8 * bits}}\ \text{bits}`)], { result: `One word of ${8 * bits} bits` })
      return c.done()
    },
  }),
  /** How many address lines and data lines a memory needs. */
  lines: view<Lines>({
    controls: (d) => [
      { kind: 'choice', key: 'words', label: 'Words', options: d.words.map((w) => [String(w), size(w)]), value: String(d.at?.[0] ?? d.words[0]) },
      { kind: 'choice', key: 'bits', label: 'Bits in a word', options: d.bits.map((w) => [String(w), String(w)]), value: String(d.at?.[1] ?? d.bits[0]) },
    ],
    make: (d, input) => {
      const [words, wide] = [Number(input.words), Number(input.bits)]
      const n = lines(words)
      const tail = Math.min(10, n)
      const head = words / 2 ** tail
      const more = d.byte ? lines(wide / 8) : 0
      const all = n + more
      const row = (step: number): Panel => {
        const lit = (i: number): Tone | undefined => (step === 1 && i >= n - tail && i < n ? 'now' : step === 2 && i < n - tail ? 'now' : step === 9 && i >= n ? 'now' : undefined)
        const width = step === 9 ? all : n
        return { id: 'b', kind: 'bits', heads: heads(width), group: group(width), wrap: 12, rows: [{ id: 'low', name: 'first', cells: cells('0'.repeat(width), lit) }, { id: 'high', name: 'last', cells: cells('1'.repeat(width), lit) }] }
      }
      const c = computer('Wires for a memory')
      c.step('Every word has a number', `${size(words)} words, numbered from 0. The first number is all zeros, the last one all ones. Each bit of the number needs a wire.`, [row(0)])
      c.step(tail === 10 ? 'K is ten wires' : `${words} is ${tail} wires`, tail === 10 ? 'In memories, K means 1024, and that is ten doublings.' : 'Double until you reach the number of words, and count.', [row(1), formula(String.raw`${tail === 10 ? '1\\text{K}' : words} = 2^{\now{${tail}}}`)])
      if (n > 10) c.step(`${size(head)} needs ${n - 10} more`, `${size(words)} is ${size(head)} times 1K, and in a product the exponents add up.`, [row(2), formula(String.raw`${size(head)}${head >= 1024 ? '' : '\\text{K}'} = 2^{${n - 10}} \times 2^{10} = 2^{\now{${n}}}`.replace(/^(\d+)K/, '$1\\text{K} \\times 1\\text{K}').replace(/^(\d+)M/, '$1\\text{M} \\times 1\\text{K}'))], { result: `${n} address lines` })
      if (d.byte) c.step('Now every byte has a number', more ? `A word of ${wide} bits holds ${wide / 8} bytes, and each of them gets a number of its own. ${s(more, 'line')} more at the low end.` : 'A word is one byte, so nothing changes.', [row(9), formula(String.raw`${size(words)} \times ${wide / 8}\ \text{bytes} = 2^{${n}} \times 2^{${more}} = 2^{\now{${all}}}`.replace(/^(\d+)([KMG])/, '$1\\text{$2}'))], { result: `${all} lines when bytes are numbered` })
      if (d.shared) c.step('Half of the pins are enough', 'A DRAM chip takes its address in two halves over the same pins: first the row, then the column.', [row(0), formula(String.raw`\left\lceil \frac{${n}}{2} \right\rceil = \now{${Math.ceil(n / 2)}}\ \text{address pins}`)], { result: `${Math.ceil(n / 2)} pins instead of ${n}` })
      c.step('Data lines: as many as the bits of a word', `A word comes out in one piece. The number of words plays no part here, as the width of a word played none for the address.`, [row(d.byte ? 9 : 0), formula(String.raw`\text{capacity} = \text{words} \times \text{bits}`, String.raw`2^{${n}} \times ${wide} = 2^{${n + lines(wide)}} = \now{${wide * 2 ** (n % 10) < 8192 && (wide * 2 ** (n % 10)) % 8 === 0 ? `${(wide * 2 ** (n % 10)) / 8}\\text{ ${['', 'K', 'M', 'G'][Math.floor(n / 10)]}B}` : `${count(words * wide)}\\text{ bits}`}}`)], { result: `${all} address lines, ${wide} data lines` })
      return c.done()
    },
  }),
  /** Chips beside each other make the word wider, chips below each other make more words. */
  grid: view<Grid>({
    controls: (d) => [
      { kind: 'choice', key: 'memory', label: 'Memory', options: d.memory.map(([w, b]) => [`${w}x${b}`, `${size(w)} × ${b}`]) },
      { kind: 'choice', key: 'chip', label: 'Chip', options: d.chip.map(([w, b]) => [`${w}x${b}`, `${size(w)} × ${b}`]) },
      { kind: 'tap', key: 'row', label: 'Row that is asked', options: ['0', '1', '2', '3'], value: '1' },
    ],
    make: (_, input) => {
      const [[mw, mb], [cw, cb]] = [input.memory, input.chip].map((x) => x.split('x').map(Number))
      const g = count_({ words: mw, bits: mb }, { words: cw, bits: cb })
      const row = Number(input.row) % g.deep
      const ids = Array.from({ length: g.deep }, (_, r) => Array.from({ length: g.wide }, (_, k) => [r, k])).flat()
      const says = { high: s(g.choose, 'line'), low: `${g.inside} lines`, bits: `${cb} bits` }
      const board = (lit: (r: number, k: number) => Tone | undefined, on = false, dec = false): Panel => ({
        id: 'g', kind: 'board', wide: gridDrawing(g.wide, g.deep, 62, says), narrow: gridDrawing(g.wide, g.deep, 23.8, says),
        values: { ...Object.fromEntries(ids.map(([r, k]) => [`c${r}${k}`, `${size(cw)}×${cb}`])), ...(g.deep > 1 ? { dec: on ? String(row) : '' } : {}) },
        tones: { ...Object.fromEntries(ids.flatMap(([r, k]) => { const t = lit(r, k); return t ? [[`c${r}${k}`, t]] : [] })), ...(dec ? { dec: 'now' as Tone } : {}) },
        bits: Object.fromEntries(g.deep > 1 ? ids.map(([r, k]) => [`sel${r}${k}`, on ? ((r === row ? 1 : 0) as 0 | 1) : ('x' as const)]) : []),
        taps: g.deep > 1 ? Object.fromEntries(ids.map(([r, k]) => [`c${r}${k}`, { set: { key: 'row', value: String(r) }, label: `Ask row ${r}` }])) : undefined,
      })
      const c = computer('A memory out of chips')
      c.step(`One chip: ${size(cw)} words of ${cb} bits`, `The memory shall have ${size(mw)} words of ${mb} bits. One chip has too little of ${g.wide > 1 && g.deep > 1 ? 'both' : g.wide > 1 ? 'the width' : 'the words'}.`, [board((r, k) => now(!r && !k))])
      c.step(g.wide > 1 ? 'Side by side: the word gets wider' : 'One chip is wide enough', g.wide > 1 ? `Every chip gives ${cb} of the ${mb} bits. All of a row work at the same time, at the same address.` : `It gives all ${mb} bits of a word.`, [board((r) => (r ? undefined : 'seen')), formula(String.raw`${mb} \div ${cb} = \now{${g.wide}}\ \text{in a row}`)])
      c.step(g.deep > 1 ? 'Below each other: more words' : 'One row is enough', g.deep > 1 ? `Each row holds other ${size(cw)} words. Only one row may answer.` : `It has all ${size(mw)} words.`, [board((_, k) => (k ? undefined : 'seen')), formula(String.raw`${size(mw)} \div ${size(cw)} = \now{${g.deep}}\ \text{row${g.deep > 1 ? 's' : ''}}`.replace(/(\d)([KM])/g, '$1\\text{$2}'))])
      c.step('Multiply', 'The number of chips is the width times the depth.', [board(() => 'done'), formula(String.raw`${g.wide} \times ${g.deep} = \now{${g.total}}\ \text{chips}`)], { result: `${g.total} chips` })
      if (g.deep > 1) c.step(`The upper ${s(g.choose, 'line')}: row ${row}`, `${g.inside} lines go to every chip and find the word inside it. What is left of the address goes to the decoder, which wakes one row. Tap a chip to ask its row.`, [board((r) => (r === row ? 'done' : undefined), true, true), formula(String.raw`${lines(mw)} = \now{${g.choose}} + ${g.inside}`)], { result: `Row ${row} answers with ${mb} bits` })
      return c.done()
    },
  }),
  /** Small decoders behind each other. */
  tree: view<{ start: string }>({
    controls: (d) => ['a3', 'a2', 'a1', 'a0'].map((key, i) => ({ kind: 'tap' as const, key, label: `A${13 - i}`, options: ['0', '1'], value: d.start[i] })),
    make: (_, input) => {
      const v = ['a3', 'a2', 'a1', 'a0'].map((k) => Number(input[k]) as 0 | 1)
      const [g, k] = [v[0] * 2 + v[1], v[2] * 2 + v[3]]
      const n = g * 4 + k
      const board = (step: number): Panel => ({
        id: 't', kind: 'board', wide: treeDrawing(false), narrow: treeDrawing(true),
        values: { a3: String(v[0]), a2: String(v[1]), a1: String(v[2]), a0: String(v[3]), first: step ? String(g) : '', ...(step > 1 ? { [`d${g}`]: String(k) } : {}) },
        tones: { ...(step === 1 ? { first: 'now' } : {}), ...(step === 2 ? { [`d${g}`]: 'now' } : {}), ...(step > 2 ? { [`o${n}`]: 'now' } : {}) },
        bits: {
          w3: v[0], w2: v[1], w1: v[2], w0: v[3], ...Object.fromEntries([0, 1, 2, 3].flatMap((i) => [[`low${i}`, v[3]], [`high${i}`, v[2]]])),
          ...Object.fromEntries([0, 1, 2, 3].map((i) => [`en${i}`, step ? ((i === g ? 1 : 0) as 0 | 1) : ('x' as const)])),
          ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`out${i}`, step > 1 ? ((i === n ? 1 : 0) as 0 | 1) : ('x' as const)])),
        },
        taps: Object.fromEntries(['a3', 'a2', 'a1', 'a0'].map((key, i) => [key, { set: { key, value: v[i] ? '0' : '1' }, label: `A${13 - i} is ${v[i]}. Tap to change it.` }])),
      })
      const c = computer('Decoders behind each other')
      c.step('16 rows, but only decoders with 4 outputs', 'Four address lines choose one row out of 16. Tap them. A decoder 2 × 4 takes only two of them.', [board(0)])
      c.step(`The first one looks at A13 A12: ${v[0]}${v[1]}`, `It wakes decoder ${g}. The other three get no enable and keep all their outputs at 0.`, [board(1)])
      c.step(`Decoder ${g} looks at A11 A10: ${v[2]}${v[3]}`, 'These two lines go to all four. But only the one that is awake uses them.', [board(2)])
      c.step(`Row ${n} is on`, 'Count from the end: 16 outputs need 4 decoders, and their 4 enables need 1 more.', [board(3), formula(String.raw`\frac{16}{4} + \frac{4}{4} = 4 + 1 = \now{5}`)], { result: `5 decoders; row ${n} answers` })
      return c.done()
    },
  }),
  /** The addresses that wake one chip, from the bits its select logic looks at. */
  select: view<Select>({
    problems: (d) => (/^[01?]*x+$|^[01x?]+$/.test(d.pattern) ? [] : ['a pattern is made of 0, 1, x and ?']),
    controls: (d) => (d.live ?? []).map((bit) => ({ kind: 'choice' as const, key: `b${bit}`, label: `A${bit}`, options: [['0', '0'], ['1', '1'], ['?', 'not looked at']] as [string, string][], value: d.pattern[d.pattern.length - 1 - bit] })),
    make: (d, input) => {
      const n = d.pattern.length
      const pattern = [...d.pattern].map((ch, i) => input[`b${n - 1 - i}`] ?? ch).join('')
      const all = ranges(pattern)
      const open = [...pattern].filter((ch) => ch === '?').length
      const free = [...pattern].filter((ch) => ch === 'x').length
      const fixed = n - open - free
      const [low, high] = [pattern.replace(/[x?]/g, '0'), pattern.replace(/[x?]/g, '1')]
      const show = (v: string) => (v === '?' ? '–' : v)
      const rows = (step: number): Panel => ({
        id: 'b', kind: 'bits', heads: heads(n), group: group(n), wrap: 8,
        rows: [
          { id: 'p', name: 'needs', cells: [...pattern].map((v) => ({ v: show(v), tone: step === 0 && (v === '0' || v === '1') ? 'now' : step === 1 && v === 'x' ? 'now' : step === 9 && v === '?' ? 'bad' : v === '0' || v === '1' ? 'done' : undefined })) },
          ...(step > 1 ? [{ id: 'l', name: 'lowest', cells: cells(low, (i) => ('x?'.includes(pattern[i]) ? now(step === 2) : 'done')) }] : []),
          ...(step > 2 ? [{ id: 'h', name: 'highest', cells: cells(high, (i) => ('x?'.includes(pattern[i]) ? now(step === 3) : 'done')) }] : []),
        ],
      })
      const space = 2 ** n
      const line: Panel = { id: 's', kind: 'line', max: space, ticks: [0, 0.25, 0.5, 0.75].map((t) => ({ at: t * space, label: hex(t * space, n) })), rows: [{ id: 'r', name: 'it answers here', bars: all.slice(0, 32).map(([a, b], i) => ({ id: `r${i}`, from: a, to: b + 1, label: hex(a, n), tag: '', tone: 'now' as Tone })) }] }
      const c = computer('Which addresses wake the chip?')
      if (fixed) c.step(`The select logic looks at ${s(fixed, 'line')}`, 'The chip is awake only when each of them has the value that is written here.', [rows(0)])
      else c.step('The select logic looks at nothing', 'Then the chip is always awake.', [rows(0)])
      c.step(`${s(free, 'line')} go into the chip`, `Marked x: they may have any value, because they choose a place inside the chip. It has ${size(2 ** free)} of them.`, [rows(1), formula(String.raw`2^{${free}} = \now{${count(2 ** free).replace(/,/g, '{,}')}}\ \text{places}`)])
      if (open) c.step(`${s(open, 'line')} go nowhere`, 'Marked with a bar: neither the select logic nor the chip sees them. So for the chip two addresses that differ only there are the same.', [rows(9), formula(String.raw`2^{${open}} = \now{${2 ** open}}\ \text{addresses for each place}`)])
      c.step('Lowest address: every free line 0', 'Read it off in groups of four bits, from the right.', [rows(2)], { result: hex(parseInt(low, 2), n) })
      c.step('Highest address: every free line 1', 'The fixed bits stay as they are.', [rows(3)], { result: hex(parseInt(high, 2), n) })
      const name = (r: [number, number]) => `${hex(r[0], n)} to ${hex(r[1], n)}`
      c.step(all.length === 1 ? 'One stretch in the whole address space' : `${all.length} stretches in the address space`, all.length === 1 ? 'All free lines stand at the low end, so the addresses follow each other without a gap.' : 'A free line stands above a tested one, so there are gaps. Lowest and highest alone would be a wrong answer here.', [rows(3), line], { result: all.length <= 2 ? all.map(name).join(' and ') : `${all.length} times ${size(all[0][1] - all[0][0] + 1)}, the first ${name(all[0])}` })
      return c.done()
    },
  }),
  /** Chips of all sizes laid into the address space, and one address that is looked up. */
  map: view<Map_>({
    controls: (d) => [{ kind: 'text', key: 'address', label: 'Address (hex)', tries: d.tries, max: Math.ceil(d.bits / 4) }],
    make: (d, input) => {
      const text = input.address.trim().replace(/^0x|h$/gi, '')
      if (!/^[0-9a-f]+$/i.test(text) || parseInt(text, 16) >= 2 ** d.bits) throw new Error(`Type a hex address below ${hex(2 ** d.bits - 1, d.bits)}.`)
      const address = parseInt(text, 16)
      const laid = d.parts.every((p) => p.at !== undefined) ? d.parts.map((p) => ({ ...p, from: p.at!, to: p.at! + p.size - 1 })) : layMap(d.parts)
      const pat = laid.map((p) => patternOf(p.from, p.size, d.bits))
      const space = 2 ** d.bits
      const unit = d.unit ?? 'B'
      const table = (k: number, hit = -2): Panel => ({ id: 't', kind: 'table', cols: ['Chip', 'From', 'To', 'Select bits'], rows: laid.map((p, i) => ({ id: `p${i}`, cells: i <= k ? [p.name, hex(p.from, d.bits), hex(p.to, d.bits), pat[i].replace(/x+$/, '')] : [p.name, '', '', ''], tone: hit > -2 ? (hit === i ? 'now' : undefined) : now(i === k) })) })
      const line = (k: number, pointer = false, hit = -1): Panel => ({ id: 's', kind: 'line', max: space, ticks: [0, 0.25, 0.5, 0.75].map((t) => ({ at: t * space, label: hex(t * space, d.bits) })), rows: [{ id: 'r', name: 'address space', bars: laid.slice(0, k + 1).map((p, i) => ({ id: `p${i}`, from: p.from, to: p.to + 1, label: p.name, tag: '', tone: pointer ? (hit === i ? 'now' : 'done') : now(i === k, 'done') })) }], ...(pointer ? { pointer: { at: address, label: hex(address, d.bits) } } : {}) })
      const c = computer('A map of the memory')
      laid.forEach((p, i) => {
        const free = lines(p.size)
        const gap = i ? p.from - laid[i - 1].to - 1 : 0
        c.step(`${p.name}: ${unit === 'B' ? bytes(p.size) : `${size(p.size)} words`}`, `${s(free, 'line')} go into it, the other ${d.bits - free} choose it. ${i === 0 ? 'It begins at 0.' : gap > 0 ? `It begins at the next multiple of its own size, so a gap stays in front of it.` : 'It begins right behind the one before, and that is a multiple of its size.'}`, [line(i), table(i), formula(String.raw`${hex(p.from, d.bits)} + ${hex(p.size - 1, d.bits)} = \now{${hex(p.to, d.bits)}}`.replace(/[0-9A-F]{2,}/g, (h) => `\\text{${h}}`).replace('\\text{ow}', '\\now'))])
      })
      const hit = laid.findIndex((_, i) => matches(pat[i], address))
      c.step(`Who answers at ${hex(address, d.bits)}?`, hit >= 0 ? `Its first bits are ${bin(address, d.bits).slice(0, d.bits - lines(laid[hit].size))}, and that is the pattern of ${laid[hit].name}. The rest is the place inside.` : 'Its first bits fit none of the patterns. No chip is awake, and what comes back means nothing.', [line(laid.length - 1, true, hit), table(laid.length - 1, hit)], { result: hit >= 0 ? `${laid[hit].name}, place ${hex(address - laid[hit].from, lines(laid[hit].size))}` : 'Nobody' })
      return c.done()
    },
  }),
  /** Decoders needed, level by level, for any number of rows. */
  levels: view<{ rows: number; outs: number }>({
    controls: (d) => [
      { kind: 'number', key: 'rows', label: 'Rows', min: 4, max: 64, step: 4, value: d.rows },
      { kind: 'choice', key: 'outs', label: 'Decoder', options: [['4', '2 × 4'], ['8', '3 × 8']], value: String(d.outs) },
    ],
    make: (_, input) => {
      const [rows, outs] = [Number(input.rows), Number(input.outs)]
      const ls = decoders(rows, outs)
      const name = `${lines(outs)} × ${outs}`
      const c = computer('Count the decoders from the end')
      const table = (k: number): Panel => ({ id: 't', kind: 'table', cols: ['Level', 'Must reach', 'Decoders'], rows: ls.map((v, i) => ({ id: `l${i}`, cells: [i === 0 ? 'last' : i === ls.length - 1 ? 'first' : 'before it', i <= k ? s(i ? ls[i - 1] : rows, i ? 'enable' : 'row') : '', i <= k ? String(v) : ''], tone: now(i === k, i < k ? 'done' : undefined) })) })
      ls.forEach((v, i) => c.step(i ? `${s(ls[i - 1], 'enable')} to switch` : `${s(rows, 'row')} to choose from`, i ? 'Every decoder of the level behind needs an enable, so they are rows for the level in front.' : `One decoder ${name} reaches ${outs} rows. Round up: a piece of a decoder does not exist.`, [table(i), formula(String.raw`\left\lceil \frac{${i ? ls[i - 1] : rows}}{${outs}} \right\rceil = \now{${v}}`)]))
      const total = ls.reduce((a, b) => a + b, 0)
      c.step('Add them up', ls.length > 1 ? 'Stop at the level with a single decoder.' : 'One decoder is enough here.', [table(ls.length), formula(String.raw`${ls.join(' + ')} = \now{${total}}`)], { result: `${s(total, 'decoder')} ${name}` })
      return c.done()
    },
  }),
}
