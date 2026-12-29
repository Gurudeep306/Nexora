/* The address and its three fields: a real address taken apart, the widths from the sizes, the sizes from a width, and the lines folded into sets. */
import type { Control, Input } from '../../compiler/view.ts'
import type { Bar, BitsPanel, FormulaPanel, LinePanel, Panel, Tone } from '../../network/picture.ts'
import { computer, type MemoryPanel, type NetLesson } from '../picture.ts'
import { binary, fields, log2, split, type Fields } from '../rules/cache.ts'
import { int, pickOne, plural, size, waysControl } from './common.ts'

const sup = (n: number) => String(n).replace(/\d/g, (x) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(x)])
const tex = (n: number) => (n >= 1024 && Number.isInteger(log2(n)) ? `2^{${log2(n)}}` : String(n))

/* ------------------------------------------------- one address, bit by bit */

export interface SplitData {
  /** Written in hex (0x…) or in decimal. */
  tries: string[]
  bits: number
  size: number
  block: number
  ways?: number
  waysOf?: number[]
  /** What the lines hold now, tag by set: only for a cache of up to 16 sets. */
  holds?: Record<string, number>
  /** 'word' when every address names a word. */
  unit?: 'byte' | 'word'
}
export function readAddress(src: string, bits: number): number {
  const t = src.trim()
  const n = /^0x[0-9a-f]+$/i.test(t) ? parseInt(t.slice(2), 16) : /^\d+$/.test(t) ? Number(t) : NaN
  if (Number.isNaN(n)) throw new Error('Write an address such as 0x2C or 44.')
  if (n >= 2 ** bits) throw new Error(`An address has ${bits} bits here, so the largest is 0x${(2 ** bits - 1).toString(16).toUpperCase()}.`)
  return n
}
export const splitControls = (d: SplitData): Control[] => [
  { kind: 'text', key: 'addr', label: 'Address', tries: d.tries, max: 12 },
  ...(d.waysOf ? [waysControl(d.waysOf, d.ways ?? 1, d.size / d.block)] : []),
]
export function splitLesson(d: SplitData, input: Input): NetLesson {
  const ways = int(input, 'ways', d.ways ?? 1)
  const f = fields({ bits: d.bits, size: d.size, block: d.block, ways })
  const addr = readAddress(input.addr, d.bits)
  const s = split(addr, f.sets, d.block)
  const unit = d.unit ?? 'byte'
  const c = computer('An address is cut twice')
  const what = ways === 1 ? 'line' : 'set'
  const all = binary(addr, d.bits)
  const [a, b] = [f.tag, f.tag + f.index]
  // How far the cutting has come: 1 offset, 2 index, 3 tag.
  const bar = (n: number): BitsPanel => ({
    id: 'a', kind: 'bits', wrap: 16, group: d.bits > 12 ? 4 : undefined,
    rows: [{ id: 'bits', cells: [...all].map((v, i) => ({ v, tone: i >= b ? (n === 1 ? 'now' : n > 1 ? 'seen' : undefined) : i >= a ? (n === 2 ? 'now' : n > 2 ? 'seen' : undefined) : n === 3 ? 'now' : undefined })) }],
    ranges: [
      ...(n >= 3 && f.tag ? [{ id: 'tag', row: 'bits', from: 0, to: a - 1, label: `tag ${f.tag}`, tone: 'now' as Tone }] : []),
      ...(n >= 2 && f.index ? [{ id: 'index', row: 'bits', from: a, to: b - 1, label: `index ${f.index}`, tone: n === 2 ? ('now' as Tone) : undefined }] : []),
      ...(n >= 1 && f.offset ? [{ id: 'offset', row: 'bits', from: b, to: d.bits - 1, label: `offset ${f.offset}`, tone: n === 1 ? ('now' as Tone) : undefined }] : []),
    ],
  })
  const table = (n: number): Panel => ({ id: 't', kind: 'table', cols: ['Field', 'Bits', 'Value'], rows: [
    { id: 'o', cells: ['offset', n >= 1 ? binary(s.offset, f.offset) || '–' : '', n >= 1 ? String(s.offset) : ''], tone: n === 1 ? 'now' : undefined },
    { id: 'i', cells: ['index', n >= 2 ? binary(s.set, f.index) || '–' : '', n >= 2 ? String(s.set) : ''], tone: n === 2 ? 'now' : undefined },
    { id: 'g', cells: ['tag', n >= 3 ? binary(s.tag, f.tag) || '–' : '', n >= 3 ? String(s.tag) : ''], tone: n === 3 ? 'now' : undefined },
  ] })
  const small = d.holds && f.sets <= 16 && ways === 1
  const lines = (n: number): Panel[] => (small ? [{
    id: 'l', kind: 'memory', title: 'Lines and the tags they hold',
    cells: Array.from({ length: f.sets }, (_, i) => ({ addr: String(i), v: d.holds![i] === undefined ? 'empty' : binary(d.holds![i], f.tag), tone: n >= 2 && i === s.set ? (n >= 4 ? (d.holds![i] === s.tag ? 'done' : 'bad') : 'now') : undefined })),
    pointers: n >= 2 ? [{ id: 'p', name: 'index', at: String(s.set), tone: 'now' }] : [],
  } satisfies MemoryPanel] : [])
  const show = (n: number) => [bar(n), table(n), ...lines(n)]
  c.step(`Address 0x${addr.toString(16).toUpperCase()} in bits`, `${size(d.size, unit === 'word' ? 'W' : 'B')} of cache, ${plural(d.block, unit)} in a block${ways > 1 ? `, ${ways} lines in a set` : ''}. The address alone must say where to look, so we cut it into parts.`, show(0))
  c.step(`The last ${plural(f.offset, 'bit')}: the offset`, `A block holds ${plural(d.block, unit)}, and ${d.block} = 2${sup(f.offset)}. So ${plural(f.offset, 'bit')} say which ${unit} of the block is meant. The whole block moves together, so they do not choose the ${what}.`, show(1), { result: `${unit} ${s.offset} of the block` })
  c.step(f.index ? `The next ${plural(f.index, 'bit')}: the index` : 'No index at all', f.index ? `${d.size} ÷ ${d.block}${ways > 1 ? ` ÷ ${ways}` : ''} = ${f.sets} ${what}s, and ${f.sets} = 2${sup(f.index)}. These bits choose the ${what}. They change from one block to the next, so neighbours get different places.` : 'There is one set only, and the block may stand in any line. So nothing has to be chosen.', show(2), { result: f.index ? `${what} ${s.set}` : 'every line is looked at' })
  c.step(`All the rest: the tag`, `Many blocks share this ${what}. They differ only in the bits that are left, so the line keeps these bits as a name tag. ${d.bits} − ${f.index} − ${f.offset} = ${f.tag}.`, show(3), { result: `tag ${f.tag}, index ${f.index}, offset ${f.offset}` })
  if (small) {
    const held = d.holds![s.set]
    c.step(held === s.tag ? 'The tags are equal: a hit' : held === undefined ? 'The line is empty: a miss' : 'Another tag: a miss', held === s.tag ? `Line ${s.set} holds exactly this block. The offset then picks ${unit} ${s.offset} of it.` : held === undefined ? `Its valid bit is 0, so whatever stands there does not count. Block ${s.block} must be fetched.` : `Line ${s.set} is taken by a block with the tag ${binary(held, f.tag)}. Same line, other block: it will have to leave.`, show(4), { result: held === s.tag ? 'hit' : 'miss' })
  }
  return c.done()
}

/* ------------------------------------------------- widths from the sizes */

export interface FieldsData {
  bits: number
  size: number
  block: number
  ways?: number
  sizes?: number[]
  blocks?: number[]
  waysOf?: number[]
  unit?: 'byte' | 'word'
}
const U = (d: { unit?: string }) => (d.unit === 'word' ? 'W' : 'B')
export const fieldControls = (d: FieldsData): Control[] => [
  { kind: 'number', key: 'bits', label: 'Address, bits', min: 16, max: 40, value: d.bits, step: 1 },
  ...(d.sizes ? [pickOne('size', 'Cache', d.sizes.map((n): [string, string] => [String(n), size(n, U(d))]), String(d.size))] : []),
  ...(d.blocks ? [pickOne('block', 'Block', d.blocks.map((n): [string, string] => [String(n), size(n, U(d))]), String(d.block))] : []),
  ...(d.waysOf ? [waysControl(d.waysOf, d.ways ?? 1, -1)] : []),
]
/** The address as one bar; a field appears when it is known. */
export const addressBar = (bits: number, f: { tag: number; index: number; offset: number }, n: number): LinePanel => {
  const bars: Bar[] = []
  const [a, b] = [f.tag, f.tag + f.index]
  if (n < 1) bars.push({ id: 'rest', from: 0, to: bits, label: `${bits} bits`, tone: 'seen' })
  else if (n < 2) bars.push({ id: 'rest', from: 0, to: b, label: `? (${b} left)`, tag: '?', tone: 'seen' })
  else if (n < 3) bars.push({ id: 'rest', from: 0, to: a, label: `? (${a} left)`, tag: '?', tone: 'seen' })
  else bars.push({ id: 'rest', from: 0, to: a, label: `tag ${f.tag}`, tag: String(f.tag), tone: 'now' })
  if (n >= 2 && f.index) bars.push({ id: 'index', from: a, to: b, label: `index ${f.index}`, tag: String(f.index), tone: n === 2 ? 'now' : undefined })
  if (n >= 1 && f.offset) bars.push({ id: 'offset', from: b, to: bits, label: `offset ${f.offset}`, tag: String(f.offset), tone: n === 1 ? 'now' : undefined })
  return { id: 'bar', kind: 'line', max: bits, rows: [{ id: 'a', name: '', bars }] }
}
const lines = (...l: ([string, string] | false)[]): FormulaPanel => ({ id: 'f', kind: 'formula', lines: l.filter((x): x is [string, string] => !!x).map(([id, t]) => ({ id, tex: t })) })

export function fieldsLesson(d: FieldsData, input: Input): NetLesson {
  const s = { bits: int(input, 'bits', d.bits), size: int(input, 'size', d.size), block: int(input, 'block', d.block), ways: int(input, 'ways', d.ways ?? 1) }
  const f = fields(s)
  const unit = d.unit ?? 'byte'
  const c = computer('From the sizes to the fields')
  const what = s.ways === 1 ? 'lines' : 'sets'
  const o: [string, string] = ['o', String.raw`\text{offset} = \log_2 ${tex(s.block)} = ${f.offset}`]
  const l: [string, string] = ['l', String.raw`\text{lines} = \frac{${tex(s.size)}}{${tex(s.block)}} = ${tex(f.lines)}`]
  const e: [string, string] = ['s', String.raw`\text{sets} = \frac{${tex(f.lines)}}{${s.ways}} = ${tex(f.sets)}`]
  const i: [string, string] = ['i', String.raw`\text{index} = \log_2 ${tex(f.sets)} = ${f.index}`]
  const now = ([id, t]: [string, string]): [string, string] => [id, t.replace(/= (\d+)$/, String.raw`= \now{$1}`)]
  c.step('What is given', `An address of ${s.bits} bits names one ${unit}. The cache holds ${size(s.size, U(d))}, a block ${size(s.block, U(d))}${s.ways > 1 ? `, and ${s.ways} lines make a set` : ''}. We cut the bar from its right end.`, [addressBar(s.bits, f, 0), lines(['o', String.raw`2^{${s.bits}} \text{ ${unit}s of memory}`])])
  c.step(`Which ${unit} of the block?`, `One block is ${s.block} ${unit}s long, and to name one of them takes ${plural(f.offset, 'bit')}. The size of a block alone decides this.`, [addressBar(s.bits, f, 1), lines(now(o))], { result: `offset ${f.offset}` })
  c.step('How many lines are there?', `The cache is cut into pieces of one block each. Tags and valid bits are extra and never count in the size of a cache.`, [addressBar(s.bits, f, 1), lines(o, l)], { result: `${f.lines} lines` })
  if (s.ways > 1) c.step('How many sets?', `${s.ways} lines stand together in a set. The address chooses the set only, not the line in it.`, [addressBar(s.bits, f, 1), lines(o, l, e)], { result: `${f.sets} ${f.sets === 1 ? 'set' : 'sets'}` })
  c.step(f.index ? `Which ${what === 'lines' ? 'line' : 'set'}?` : 'Nothing to choose', f.index ? `To name one of ${f.sets} ${what} takes ${plural(f.index, 'bit')}.` : 'All lines form one set, so the index has no bits.', [addressBar(s.bits, f, 2), lines(o, ...(s.ways > 1 ? [e] : [l]), now(i))], { result: `index ${f.index}` })
  c.step('The rest is the tag', 'Whatever the index and the offset do not say, the tag must say. Otherwise two different blocks would look the same.', [addressBar(s.bits, f, 3), lines(['g', String.raw`\text{tag} = ${s.bits} - ${f.index} - ${f.offset} = \now{${f.tag}}`])], { result: `tag ${f.tag}, index ${f.index}, offset ${f.offset}` })
  return c.done()
}

/* ------------------------------------------------- backwards from a width */

export interface BackData {
  find: 'ways' | 'size' | 'bits' | 'tag'
  bits: number
  size: number
  ways: number
  /** Which control the reader has. */
  waysOf?: number[]
  sizes?: number[]
  tags?: number[]
  unit?: 'byte' | 'word'
}
export const backControls = (d: BackData): Control[] => [
  ...(d.waysOf && d.find !== 'ways' ? [waysControl(d.waysOf, d.ways, -1)] : []),
  ...(d.sizes && d.find !== 'size' ? [pickOne('size', 'Cache', d.sizes.map((n): [string, string] => [String(n), size(n, U(d))]), String(d.size))] : []),
  ...(d.tags && d.find !== 'tag' ? [pickOne('tag', 'Tag, bits', d.tags.map((n): [string, string] => [String(n), String(n)]))] : []),
]
/** tag + log2(one way) = address: whichever of the four is missing. The block size never appears. */
export function backLesson(d: BackData, input: Input): NetLesson {
  let { bits, size: bytes, ways } = d
  ways = int(input, 'ways', ways)
  bytes = int(input, 'size', bytes)
  let tag = input.tag !== undefined ? Number(input.tag) : bits - log2(bytes / ways)
  if (d.find === 'ways') ways = bytes / 2 ** (bits - tag)
  if (d.find === 'size') bytes = ways * 2 ** (bits - tag)
  if (d.find === 'bits') bits = tag + log2(bytes / ways)
  if (d.find === 'tag') tag = bits - log2(bytes / ways)
  if (ways < 1) throw new Error('With a tag this short, one way alone would be larger than the whole cache.')
  const inside = bits - tag
  const way = 2 ** inside
  const c = computer('Two pieces are enough')
  const u = U(d)
  const known = (k: BackData['find'], v: string) => (k === d.find ? '?' : v)
  const bar = (n: number): LinePanel => ({ id: 'bar', kind: 'line', max: bits, rows: [{ id: 'a', name: '', bars: [
    { id: 'tag', from: 0, to: tag, label: `tag ${n >= 2 || d.find !== 'tag' ? tag : '?'}`, tag: n >= 2 || d.find !== 'tag' ? String(tag) : '?', tone: n === 2 && d.find === 'tag' ? 'now' : undefined },
    { id: 'in', from: tag, to: bits, label: n >= 1 ? `index + offset ${inside}` : 'index + offset', tag: n >= 1 ? String(inside) : '?', tone: n === 1 ? 'now' : 'seen' },
  ] }] })
  const w = String.raw`\text{one way} = ${tex(way)}`
  c.step('What is given, what is asked', `Address: ${known('bits', `${bits} bits`)}. Cache: ${known('size', size(bytes, u))}. Lines in a set: ${known('ways', String(ways))}. Tag: ${known('tag', `${tag} bits`)}. Nobody says how large a block is, and we shall not need it.`, [bar(0)])
  if (d.find === 'ways' || d.find === 'size') {
    c.step('Index and offset together', `They are what the tag leaves over: ${bits} − ${tag} = ${inside} bits. Together they name one ${d.unit ?? 'byte'} inside one way, that is one line from every set.`, [bar(1), lines(['w', String.raw`\text{index} + \text{offset} = ${bits} - ${tag} = \now{${inside}}`])], { result: `${inside} bits` })
    c.step('So one way is known', `${inside} bits name 2${sup(inside)} ${d.unit ?? 'byte'}s. A direct mapped cache would be exactly this large.`, [bar(2), lines(['w', w])], { result: size(way, u) })
    if (d.find === 'ways') c.step('How many ways fit?', 'The whole cache is made of such ways, side by side.', [bar(3), lines(['w', w], ['a', String.raw`\text{ways} = \frac{${tex(bytes)}}{${tex(way)}} = \now{${ways}}`])], { result: `${ways} lines in a set` })
    else c.step('All ways together', `${ways} ways of this size make the cache.`, [bar(3), lines(['w', w], ['a', String.raw`\text{size} = ${ways} \cdot ${tex(way)} = \now{${tex(bytes)}}`])], { result: size(bytes, u) })
  } else {
    c.step('One way of the cache', `${ways === 1 ? 'With one line in a set, one way is the whole cache.' : `Take one line from every set: that is one way, ${size(bytes, u)} ÷ ${ways}.`}`, [bar(0), lines(['w', String.raw`\text{one way} = \frac{${tex(bytes)}}{${ways}} = ${tex(way)}`])], { result: size(way, u) })
    c.step('Index and offset name a place in it', `2^${inside} places need ${inside} bits, however large a block is: larger blocks take from the index what they add to the offset.`, [bar(1), lines(['w', w], ['i', String.raw`\text{index} + \text{offset} = \now{${inside}}`])], { result: `${inside} bits` })
    if (d.find === 'tag') c.step('The rest is the tag', 'Whatever does not name a place inside the way must be kept as the tag.', [bar(2), lines(['w', w], ['g', String.raw`\text{tag} = ${bits} - ${inside} = \now{${tag}}`])], { result: `tag ${tag}` })
    else c.step('Put the address together', 'Tag, index and offset are the whole address.', [bar(2), lines(['w', w], ['g', String.raw`\text{address} = ${tag} + ${inside} = \now{${bits}}`])], { result: `memory: ${size(2 ** bits, u)}` })
  }
  return c.done()
}

/* ------------------------------------------------- round and round */

export interface WrapData {
  /** Blocks to ask for. */
  tries: string[]
  sets: number
  setsOf?: number[]
  ways?: number
  rounds?: number
  names?: { block: string; set: string; round: string; intro?: string }
}
export const wrapControls = (d: WrapData): Control[] => [
  { kind: 'text', key: 'block', label: `${d.names ? d.names.block[0].toUpperCase() + d.names.block.slice(1) : 'Block'}`, tries: d.tries, max: 4 },
  ...(d.setsOf ? [pickOne('sets', d.names?.set ? `${d.names.set[0].toUpperCase()}${d.names.set.slice(1)}s` : 'Lines', d.setsOf.map((n): [string, string] => [String(n), String(n)]), String(d.sets))] : []),
]
/** The blocks of memory laid over the lines, round after round: the column is the place, the row is the tag. */
export function wrapLesson(d: WrapData, input: Input): NetLesson {
  const sets = int(input, 'sets', d.sets)
  const n = d.names ?? { block: 'block', set: (d.ways ?? 1) > 1 ? 'set' : 'line', round: 'tag' }
  const k = Number(input.block)
  if (!/^\d+$/.test(input.block.trim()) || k >= sets * 8) throw new Error(`Write a ${n.block} from 0 to ${sets * 8 - 1}.`)
  const rounds = Math.max(d.rounds ?? 4, Math.floor(k / sets) + 1)
  const [col, row] = [k % sets, Math.floor(k / sets)]
  const c = computer('Round and round')
  const grid = (upto: number, tone: (b: number) => Tone | undefined): BitsPanel => ({
    id: 'g', kind: 'bits', title: 'Blocks of memory, laid out over the places of the cache', heads: Array.from({ length: sets }, (_, i) => String(i)),
    rows: Array.from({ length: rounds }, (_, r) => ({ id: `r${r}`, name: `${n.round} ${r}`, cells: Array.from({ length: sets }, (_, i) => ({ v: r < upto ? String(r * sets + i) : '', tone: r < upto ? tone(r * sets + i) : undefined })) })),
  })
  c.step(`${sets} ${n.set}s, one ${n.block} each`, `${n.intro ?? `The numbers over the picture are the ${n.set}s.`} The first ${sets} ${n.block}s fill them from left to right: ${n.block} 0 to ${n.set} 0, ${n.block} 1 to ${n.set} 1.`, [grid(1, () => 'now')])
  c.step('Then it begins again', `${n.block[0].toUpperCase()}${n.block.slice(1)} ${sets} has no ${n.set} of its own, so it goes to ${n.set} 0 again. After every ${sets} ${n.block}s a new round begins.`, [grid(2, (b) => (b >= sets ? 'now' : undefined))], { result: `${sets} mod ${sets} = 0` })
  c.step('The remainder is the place', `Every number stands in the column of its remainder after division by ${sets}. That is all the machine has to work out.`, [grid(rounds, (b) => (b % sets === col ? 'seen' : undefined))], { result: `${n.set} = ${n.block} mod ${sets}` })
  c.step(`Where does ${k} go?`, `${k} = ${row} × ${sets} + ${col}. The remainder ${col} is the ${n.set}, and the quotient ${row} says in which round we are.`, [grid(rounds, (b) => (b === k ? 'now' : b % sets === col ? 'seen' : undefined))], { result: `${n.set} ${col}, ${n.round} ${row}` })
  const others = Array.from({ length: rounds }, (_, r) => r * sets + col).filter((b) => b !== k)
  c.step('Who wants the same place?', `${others.join(', ')} have the same remainder. ${(d.ways ?? 1) > 1 ? `The ${n.set} has room for ${d.ways} of them at a time.` : `Only one of them can be here at a time, and the ${n.round} says which one it is.`}`, [grid(rounds, (b) => (b === k ? 'done' : b % sets === col ? 'bad' : undefined))], { result: `they differ by multiples of ${sets}` })
  return c.done()
}

/* ------------------------------------------------- lines fold into sets */

export interface FoldData { lines: number; tries: string[]; bits: number; block: number }
export function foldLesson(d: FoldData, input: Input): NetLesson {
  const k = Number(input.block)
  if (!/^\d+$/.test(input.block.trim()) || k > 999) throw new Error('Write the number of a block, up to 999.')
  const c = computer('Lines fold into sets')
  for (let w = 1; w <= d.lines; w *= 2) {
    const sets = d.lines / w
    const f: Fields = fields({ bits: d.bits, size: d.lines * d.block, block: d.block, ways: w })
    const at = k % sets
    // Line i stands in set i mod sets: folding the row over keeps a line where it was, or moves it under its new neighbour.
    const grid: BitsPanel = {
      id: 'g', kind: 'bits', title: 'The lines; above each column, the number of its set', heads: Array.from({ length: sets }, (_, i) => String(i)),
      rows: Array.from({ length: w }, (_, r) => ({ id: `w${r}`, cells: Array.from({ length: sets }, (_, s) => ({ id: `line${r * sets + s}`, v: '', tone: s === at ? ('now' as Tone) : undefined })) })),
    }
    const title = w === 1 ? 'One line in a set: direct mapped' : w === d.lines ? 'One set: fully associative' : `${w} lines in a set`
    const why = w === 1 ? `Block ${k} may stand in one line only: ${k} mod ${sets} = ${at}. The index has ${plural(f.index, 'bit')}.` : w === d.lines ? `Block ${k} may stand in any of the ${d.lines} lines. The index is gone, and the tag is the whole number of the block.` : `The row of lines is folded once more. Half as many sets, so the index loses a bit, and the tag takes it over. Block ${k}: ${k} mod ${sets} = ${at}, and ${w} lines to choose from.`
    c.step(title, why, [grid, addressBar(d.bits, f, 4)], { result: `tag ${f.tag}, index ${f.index}, offset ${f.offset}` })
  }
  return c.done()
}
