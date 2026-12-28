/* Programs and the cache: a walk over an array, variables that push each other out, and what the size of a block does. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, PlotPanel, TablePanel, Tone } from '../../network/picture.ts'
import { computer, type NetLesson } from '../picture.ts'
import { blockOf, log2, misses, reads, run, split, walk, type Walk } from '../rules/cache.ts'
import { cap, pickOne, plural } from './common.ts'
import { readAddress } from './address.ts'

/* --------------------------------------------------------- a walk */

export interface ArrayData extends Walk {
  lines: number
  ways?: number
  by?: 'rows' | 'cols'
  /** The reader may turn the loops round. */
  turn?: boolean
  passes?: number
  /** Cache sizes to choose from, in lines. */
  linesOf?: number[]
  /** Sizes of a block to choose from; the cache keeps its size, so its lines change with them. */
  perOf?: number[]
  back?: boolean
  names?: { element: string; block: string }
}
export const arrayControls = (d: ArrayData): Control[] => [
  ...(d.turn ? [pickOne('by', 'Walk', [['rows', 'row by row'], ['cols', 'column by column']], d.by ?? 'rows')] : []),
  ...(d.perOf ? [pickOne('per', 'Words in a block', d.perOf.map((n): [string, string] => [String(n), String(n)]), String(d.per))] : []),
  ...(d.linesOf ? [pickOne('lines', 'Lines in the cache', d.linesOf.map((n): [string, string] => [String(n), String(n)]), String(d.lines))] : []),
]
export function arrayLesson(d: ArrayData, input: Input): NetLesson {
  const by = (input.by ?? d.by ?? 'rows') as 'rows' | 'cols'
  if (input.per) d = { ...d, per: Number(input.per), lines: (d.lines * d.per) / Number(input.per) }
  const lines = Number(input.lines ?? d.lines)
  const ways = Math.min(d.ways ?? 1, lines)
  const passes = d.passes ?? 1
  const name = d.names ?? { element: 'element', block: 'block' }
  const one = walk(d, by)
  if (d.back) one.reverse()
  const seq = Array.from({ length: passes }, () => one).flat()
  const es = run(reads(seq.map((x) => blockOf(d, x))), { sets: lines / ways, ways })
  const c = computer(`${d.rows > 1 ? 'A matrix' : 'An array'} and the cache`)
  // One step for each row or column of the walk; a single row goes block by block.
  const inner = d.rows === 1 ? d.per : by === 'rows' ? d.cols : d.rows
  const chunks = Math.ceil(one.length / inner)
  const aligned = (d.start ?? 0) % d.per === 0 && d.cols % d.per === 0
  const grid = (upto: number): BitsPanel => {
    const from = Math.floor(Math.max(0, upto - 1) / one.length) * one.length
    const mark = new Map<string, { v: string; tone: Tone }>()
    for (let i = from; i < upto; i++) mark.set(seq[i].join(), { v: es[i].hit ? 'H' : 'M', tone: es[i].hit ? 'done' : 'bad' })
    return { id: 'a', kind: 'bits', title: `The array; a gap ends a ${name.block}`, group: aligned ? d.per : undefined, wrap: d.rows === 1 ? 8 : undefined, rows: Array.from({ length: d.rows }, (_, r) => ({ id: `r${r}`, name: d.rows > 1 ? `row ${r}` : undefined, cells: Array.from({ length: d.cols }, (_, k) => mark.get(`${r},${k}`) ?? { v: '' }) })) }
  }
  const held = (upto: number): BitsPanel => ({ id: 'c', kind: 'bits', title: `The cache: which ${name.block} is in which line`, wrap: 8, rows: [{ id: 'l', cells: Array.from({ length: lines }, (_, i) => { const x = upto ? es[upto - 1].lines[Math.floor(i / ways)][i % ways] : null; return { v: x ? String(x.block) : '', tone: x && upto && es.slice(Math.max(0, upto - inner), upto).some((e) => e.op.block === x.block) ? ('seen' as Tone) : undefined } }) }] })
  c.step('In memory, row after row', `${d.rows > 1 ? `${d.rows} rows of ${d.cols} ${name.element}s stand behind each other in memory. ` : ''}${plural(d.per, name.element)} share a ${name.block}, and the cache has ${plural(lines, 'line')}${ways > 1 ? ` in sets of ${ways}` : ''}. ${d.rows > 1 ? (by === 'rows' ? 'The loop walks along the rows.' : 'The loop walks down the columns.') : d.back ? 'The loop runs from the end to the start.' : 'The loop goes from start to end.'}`, [grid(0), held(0)])
  const total = chunks * passes
  // Never more than 10 steps: later rows go together.
  const jump = Math.ceil(total / 10)
  for (let k = jump; k < total + jump; k += jump) {
    const [a, b] = [(k - jump) * inner, Math.min(seq.length, k * inner)]
    const part = es.slice(a, b)
    const m = misses(part)
    const pass = passes > 1 ? `Pass ${Math.floor(a / one.length) + 1}, ` : ''
    const which = d.rows === 1 ? `${name.block} ${part[0].op.block}` : `${by === 'rows' ? 'row' : 'column'} ${((k - jump) % chunks)}${jump > 1 ? ' and on' : ''}`
    const why = m === 0 ? 'Everything is still there from before.' : m === part.length ? (d.per > 1 ? `Every step lands in another ${name.block}. Before the loop comes back to a neighbour, that ${name.block} has been pushed out.` : `Every ${name.element} is a ${name.block} of its own, so nothing is brought along.`) : `The first ${name.element} of a ${name.block} misses and brings its neighbours, so the next ones hit.`
    c.step(cap(`${pass}${which}: ${plural(m, 'miss')}`), why, [grid(b), held(b)], { result: `${misses(es.slice(0, b))} of ${b} missed` })
  }
  const all = misses(es)
  c.step(`${plural(all, 'miss')} in ${seq.length} steps`, all * d.per === seq.length ? `One in ${d.per}: as many as there are ${name.block}s. Data that was never here before cannot do better.` : all === seq.length ? `Not one hit. The same ${name.element}s were asked for as in the other order: only the order is to blame.` : `${new Set(es.map((e) => e.op.block)).size} ${name.block}s had to come in once. The other misses are ${name.block}s that came back after they were pushed out.`, [grid(seq.length), held(seq.length)], { result: `miss rate ${Math.round((all / seq.length) * 1000) / 10}%` })
  return c.done()
}

/* --------------------------------------------------------- variables */

export interface VarsData { tries: string[]; bits: number; size: number; block: number; ways?: number; passes?: number }
export const varsControls = (d: VarsData): Control[] => [{ kind: 'text', key: 'vars', label: 'Variables', tries: d.tries, max: 70 }]
const hex = (n: number) => n.toString(16).toUpperCase()
export function varsLesson(d: VarsData, input: Input): NetLesson {
  const vars = input.vars.split(/[,;]+/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const m = /^([A-Z])\s*=\s*(?:0x)?([0-9a-f]+)$/i.exec(t)
    if (!m) throw new Error(`“${t}” cannot be read. Write a letter and an address in hex: P=A248, Q=C28A.`)
    return { name: m[1].toUpperCase(), addr: readAddress(`0x${m[2]}`, d.bits) }
  })
  if (vars.length < 2 || vars.length > 5) throw new Error('This picture has room for 2 to 5 variables.')
  if (new Set(vars.map((v) => v.name)).size < vars.length) throw new Error('Give every variable a letter of its own.')
  const ways = d.ways ?? 1
  const sets = d.size / d.block / ways
  const passes = d.passes ?? 3
  const at = vars.map((v) => ({ ...v, ...split(v.addr, sets, d.block) }))
  const es = run(reads(Array.from({ length: passes }, () => at.map((v) => v.block)).flat()), { sets, ways })
  const what = ways === 1 ? 'Line' : 'Set'
  const c = computer('Who throws out whom?')
  const table = (n: number, by?: (i: number) => Tone | undefined): TablePanel => ({ id: 't', kind: 'table', cols: ['', 'Address', 'Tag', what], rows: at.map((v, i) => ({ id: v.name, cells: [v.name, hex(v.addr), i < n ? hex(v.tag) : '', i < n ? String(v.set) : ''], tone: by ? by(i) : i === n - 1 ? 'now' : undefined })) })
  const marks = (p: number): BitsPanel => ({ id: 'm', kind: 'bits', heads: vars.map((v) => v.name), rows: Array.from({ length: passes }, (_, r) => ({ id: `p${r}`, name: `round ${r + 1}`, cells: at.map((_, i) => { const e = es[r * vars.length + i]; return r < p ? { v: e.hit ? 'H' : 'M', tone: (e.hit ? 'done' : 'bad') as Tone } : { v: '' } }) })) })
  c.step('Addresses first', `The program uses ${vars.map((v) => v.name).join(', ')} again and again in this order. Before counting anything we find out where each of them stands. A block has ${d.block} bytes, and there are ${sets} ${what.toLowerCase()}s.`, [table(0), marks(0)])
  at.forEach((v, i) => {
    const mate = at.slice(0, i).find((u) => u.block === v.block)
    const foe = at.slice(0, i).find((u) => u.set === v.set && u.block !== v.block)
    c.step(`${v.name} stands in ${what.toLowerCase()} ${v.set}`, `Cut off the last ${log2(d.block)} bits, then take ${log2(sets)} more. ${mate ? `The same tag and ${what.toLowerCase()} as ${mate.name}: they share a block, so one brings the other.` : foe ? `The ${what.toLowerCase()} of ${foe.name}, but another tag: ${ways === 1 ? 'they cannot both stay.' : `they share ${ways} places.`}` : `Nobody else is there so far.`}`, [table(i + 1), marks(0)], { result: `tag ${hex(v.tag)}, ${what.toLowerCase()} ${v.set}` })
  })
  for (let r = 0; r < passes; r++) {
    const part = es.slice(r * vars.length, (r + 1) * vars.length)
    c.step(`Round ${r + 1}: ${plural(misses(part), 'miss')}`, r === 0 ? 'Everything is new, so only a variable whose block was just brought by another one can hit.' : misses(part) ? 'Who misses now has a rival: the other one came by since the last round and took the place.' : 'Nobody has a rival, so everything has stayed.', [table(at.length, (i) => (part[i].hit ? 'done' : 'bad')), marks(r + 1)], { result: `${misses(es.slice(0, (r + 1) * vars.length))} misses so far` })
  }
  const later = es.slice(-vars.length)
  c.step('And so it goes on', `Every round from the second on is the same.${later.some((e) => e.hit) ? ` Always there: ${at.filter((_, i) => later[i].hit).map((v) => v.name).join(', ')}.` : ''}${later.some((e) => !e.hit) ? ` Always missing: ${at.filter((_, i) => !later[i].hit).map((v) => v.name).join(', ')}.` : ''}`, [table(at.length), marks(passes)], { result: `${misses(later)} misses in every further round` })
  return c.done()
}

/* --------------------------------------------------------- the size of a block */

/** A small program: it walks through a table, and in between it uses single bytes that lie far apart. */
export function program(): number[] {
  const out: number[] = []
  let seed = 5
  const far = Array.from({ length: 12 }, () => (seed = (seed * 48271) % 2147483647) % 65536)
  for (let i = 0; i < 6000; i++) out.push(i % 3 ? 70000 + (Math.floor(i / 3) * 2 + (i % 3)) * 4 % 4096 : far[(seed = (seed * 48271) % 2147483647) % far.length])
  return out
}
export const BLOCKS = [4, 8, 16, 32, 64, 128, 256]
export const missRates = (bytes: number, trace = program()) => BLOCKS.map((b) => (misses(run(reads(trace.map((a) => Math.floor(a / b))), { sets: 1, ways: bytes / b })) / trace.length) * 100)
export interface BlocksData { size: number; sizes: number[] }
const memo = new Map<number, number[]>()
export function blocksLesson(d: BlocksData, input: Input): NetLesson {
  const bytes = Number(input.size ?? d.size)
  if (!memo.has(bytes)) memo.set(bytes, missRates(bytes))
  const rate = memo.get(bytes)!
  const best = rate.indexOf(Math.min(...rate))
  const c = computer('How large should a block be?')
  const plot = (n: number, now: number): PlotPanel => ({
    id: 'p', kind: 'plot', x: { label: 'bytes in a block, doubled each time', min: 2, max: 8, ticks: BLOCKS.map((b) => log2(b)) }, y: { label: 'misses, %', min: 0, max: 100, ticks: [0, 25, 50, 75, 100] },
    lines: [{ id: 'l', points: rate.slice(0, n).map((r, i): [number, number] => [log2(BLOCKS[i]), r]), tone: 'now' }],
    points: [{ id: 'q', x: log2(BLOCKS[now]), y: rate[now], label: `${BLOCKS[now]} bytes: ${Math.round(rate[now])}%`, tone: 'now' }],
  })
  c.step('One program, one cache size', `The cache holds ${bytes} bytes in all. The program walks through a table and uses single bytes far apart in between. We run it again with larger and larger blocks: the axis shows 2 for 4 bytes, 3 for 8.`, [plot(1, 0)], { result: `${BLOCKS[0]} bytes: ${Math.round(rate[0])}% misses` })
  if (best > 1) c.step('Larger blocks bring more neighbours', 'The walk through the table asks for the next word soon. When it came along with the last miss, it is a hit.', [plot(Math.ceil((best + 1) / 2) + 1, Math.ceil((best + 1) / 2))], { result: `${Math.round(rate[Math.ceil((best + 1) / 2)])}% misses` })
  c.step(best ? `The best size here: ${BLOCKS[best]} bytes` : 'No larger block helps here', best < BLOCKS.length - 1 ? `The cache now has ${bytes / BLOCKS[best]} lines. That is just enough for the places the program uses at the same time.` : 'This cache is large enough that even the largest block leaves enough lines.', [plot(best + 1, best)], { result: `${Math.round(rate[best])}% misses` })
  if (best < BLOCKS.length - 1) c.step('Too large: too few lines', `With ${BLOCKS.at(-1)} bytes in a block only ${plural(bytes / BLOCKS.at(-1)!, 'line')} ${bytes / BLOCKS.at(-1)! === 1 ? 'is' : 'are'} left. A single byte from far away takes a whole line, and useful blocks are pushed out.`, [plot(BLOCKS.length, BLOCKS.length - 1)], { result: `${Math.round(rate.at(-1)!)}% misses` })
  c.step('And each miss costs more', `A larger block also takes longer to bring: twice the bytes, more trips over the bus. So the best size lies a little before the lowest point of the curve.`, [plot(BLOCKS.length, best)], { result: 'misses fall, then rise; the penalty only rises' })
  return c.done()
}
