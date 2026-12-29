/* Two caches in a row, block by block: who has what, and what happens above when a block leaves below. */
import type { Control, Input } from '../../compiler/view.ts'
import { computer, type BoardPanel, type BoardPart, type BoardWire, type Drawing, type NetLesson, type Token, type Tone } from '../picture.ts'
import { runTwo, type Shape, type Two } from '../rules/cache.ts'
import { numbers, pickOne, strip } from './common.ts'
import { shownBlocks } from './run.ts'

export interface TwoData { tries: string[]; l1: Shape; l2: Shape; inclusive?: boolean; fixed?: boolean }
export const twoControls = (d: TwoData): Control[] => [
  { kind: 'text', key: 'list', label: 'Blocks asked for', tries: d.tries, max: 50 },
  ...(d.fixed ? [] : [pickOne('rule', 'When L2 loses a block', [['yes', 'L1 drops it too'], ['no', 'L1 keeps it']], d.inclusive === false ? 'no' : 'yes')]),
]
function draw(a: Shape, b: Shape, mem: number, wide: boolean): Drawing {
  const parts: BoardPart[] = []
  const wires: BoardWire[] = []
  const row = 3.1
  const level = (id: string, name: string, s: Shape, x: number, y: number, w: number) => {
    parts.push({ id, shape: 'group', name, hue: 'memory', at: [x, y, w * s.ways + 1, s.sets * row + 2.9] })
    for (let i = 0; i < s.sets; i++) for (let k = 0; k < s.ways; k++) parts.push({ id: `${id}.${i}.${k}`, shape: 'box', hue: 'memory', at: [x + 0.5 + k * w, y + 2.4 + i * row, w - 0.3, 2.7] })
    return [w * s.ways + 1, s.sets * row + 2.9]
  }
  if (wide) {
    const per = Math.ceil(mem / 2)
    const h = Math.max(a.sets, b.sets, per, 2) * row + 2.9
    const mid = (s: number) => Math.max(0, (h - s * row - 2.9) / 2)
    const [w1] = level('a', 'L1', a, 13, mid(a.sets), 5)
    const x2 = 13 + w1 + 6
    const [w2] = level('b', 'L2', b, x2, mid(b.sets), 5)
    const mx = 64 - 12
    parts.push({ id: 'cpu', shape: 'box', name: 'CPU', hue: 'register', at: [0, h / 2 - 2, 7.6, 4] }, { id: 'mem', shape: 'group', name: 'Memory', hue: 'memory', at: [mx, mid(per), 12, per * row + 2.9] })
    for (let i = 0; i < mem; i++) parts.push({ id: `m${i}`, shape: 'box', hue: 'memory', at: [mx + 0.6 + (i % 2) * 5.5, mid(per) + 2.4 + Math.floor(i / 2) * row, 5.2, 2.7] })
    wires.push({ id: 'w1', pts: [[13, h / 2], [7.6, h / 2]], arrow: 'end' }, { id: 'w2', pts: [[x2, h / 2], [13 + w1, h / 2]], arrow: 'end', bus: true }, { id: 'w3', pts: [[mx, h / 2], [x2 + w2, h / 2]], arrow: 'end', bus: true })
    return { cols: 64, rows: h, parts, wires }
  }
  const W = 23.6
  const cx = (s: Shape, w: number) => (W - w * s.ways - 1) / 2
  const mrows = Math.ceil(mem / 4)
  parts.push({ id: 'cpu', shape: 'box', name: 'CPU', hue: 'register', at: [7, 0, 9.6, 3.2] })
  let y = 6.6
  const [, h1] = level('a', 'L1', a, cx(a, 5.4), y, 5.4)
  wires.push({ id: 'w1', pts: [[W / 2, y], [W / 2, 3.2]], arrow: 'end' })
  const y2 = y + h1 + 3.6
  const [, h2] = level('b', 'L2', b, cx(b, 5.4), y2, 5.4)
  wires.push({ id: 'w2', pts: [[W / 2, y2], [W / 2, y + h1]], arrow: 'end', bus: true })
  y = y2 + h2 + 3.6
  wires.push({ id: 'w3', pts: [[W / 2, y], [W / 2, y2 + h2]], arrow: 'end', bus: true })
  parts.push({ id: 'mem', shape: 'group', name: 'Memory', hue: 'memory', at: [0, y, W, mrows * row + 2.9] })
  for (let i = 0; i < mem; i++) parts.push({ id: `m${i}`, shape: 'box', hue: 'memory', at: [0.5 + (i % 4) * 5.65, y + 2.4 + Math.floor(i / 4) * row, 5.4, 2.7] })
  return { cols: W, rows: y + mrows * row + 2.9, parts, wires }
}
export function twoLesson(d: TwoData, input: Input): NetLesson {
  const inclusive = input.rule ? input.rule === 'yes' : d.inclusive !== false
  const blocks = numbers(input.list, 11, 99)
  const es = runTwo(blocks, d.l1, d.l2, inclusive)
  const mem = shownBlocks(blocks)
  const [wide, narrow] = [draw(d.l1, d.l2, mem.length, true), draw(d.l1, d.l2, mem.length, false)]
  const c = computer('Two levels')
  const board = (e: Two | null, tones: Record<string, Tone>, tokens: Token[] = []): BoardPanel => ({ id: 'k', kind: 'board', wide, narrow, tones, tokens, values: { ...Object.fromEntries(mem.map((b, i) => [`m${i}`, String(b)])), ...(e ? Object.fromEntries((['l1', 'l2'] as const).flatMap((k, n) => e[k].flatMap((s, i) => s.map((x, w) => [`${'ab'[n]}.${i}.${w}`, x === null ? '' : String(x)])))) : {}) } })
  const spot = (ls: (number | null)[][], id: string, b: number) => { const s = ls.findIndex((r) => r.includes(b)); return s < 0 ? undefined : `${id}.${s}.${ls[s].indexOf(b)}` }
  const marks = es.map((e) => ({ L1: '1', L2: '2', memory: 'M' })[e.at])
  const list = blocks.map(String)
  const under = (i: number) => strip(list, marks, i, { says: 'found in', good: ['1', '2'] })
  c.step('Both levels are empty', `L1 holds ${d.l1.sets * d.l1.ways} blocks, L2 holds ${d.l2.sets * d.l2.ways}. A block that comes from memory is kept in both. ${inclusive ? 'The promise: whatever is in L1 is also in L2.' : 'Nobody promises that L2 has everything that L1 has.'}`, [board(null, {}), under(-1)])
  es.forEach((e, i) => {
    const tones: Record<string, Tone> = {}
    const [a, b] = [spot(e.l1, 'a', e.op), spot(e.l2, 'b', e.op)]
    if (a) tones[a] = 'now'
    if (e.at !== 'L1' && b) tones[b] = 'seen'
    for (const x of e.alone) { const p = spot(e.l1, 'a', x); if (p) tones[p] = 'bad' }
    const via = { L1: ['w1'], L2: ['w2'], memory: ['w3'] }[e.at]
    tones[via[0]] = 'now'
    let why = e.at === 'L1' ? 'L1 has it. L2 is not even asked, so it does not learn that this block is in use.' : e.at === 'L2' ? 'L1 misses, L2 has it. The block is copied up.' : 'Both miss. The block comes from memory and is kept in both levels.'
    if (e.out2 !== undefined) why += ` L2 is full there: ${e.out2} was unused longest and leaves L2.`
    if (e.forced !== undefined) why += ` L1 still had ${e.forced}, so it must drop it too, although it may be in use there.`
    else if (e.alone.length) why += ` Now L1 has ${e.alone.join(' and ')} and L2 does not: the promise is broken.`
    c.step(e.forced !== undefined ? `${e.op}: and L1 has to drop ${e.forced}` : `${e.op}: ${e.at === 'memory' ? 'from memory' : `found in ${e.at}`}`, why, [board(e, tones, [{ id: 'v', name: String(e.op), via }]), under(i)], { result: e.alone.length ? `only in L1: ${e.alone.join(', ')}` : 'everything in L1 is in L2' })
  })
  return c.done()
}
