/*
  A cache at work: who asks, the lines of the cache, and memory with its blocks.
  One access is one step. Under it the list with hits and misses, and, where it
  matters, the queue of who has to go next.
*/
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, Panel } from '../../network/picture.ts'
import { computer, type BoardPanel, type BoardPart, type BoardWire, type Drawing, type NetLesson, type Token, type Tone } from '../picture.ts'
import { misses, run, type Event, type Op, type Policy } from '../rules/cache.ts'
import { cap, int, MACHINE, numbers, plural, policyControl, POLICY, strip, waysControl, type Names } from './common.ts'

export interface Run {
  /** Lists to try. With `per`, they are addresses of words, and a block holds that many. */
  tries: string[]
  lines: number
  ways?: number
  /** What the reader may choose. */
  waysOf?: number[]
  policy?: Policy
  policies?: Policy[]
  per?: number
  /** How many blocks of memory stand in the picture; only the ones that are asked for when left out. */
  memory?: number
  queue?: boolean
  names?: Partial<Names>
  /** A name for each block, instead of its number. */
  things?: string[]
}
const MOST = 12

/** Where the lines and the blocks of memory stand. Sets are rows, the ways of a set stand beside each other. */
export function drawing(sets: number, ways: number, mem: number, names: Names, wide: boolean): Drawing {
  const parts: BoardPart[] = []
  const wires: BoardWire[] = []
  // A desk or a cupboard is no hardware, so it does not lie on a circuit board.
  const plain = names.who !== MACHINE.who
  const row = 3.1
  if (wide) {
    const [cw, mw] = [Math.max(5.2, Math.min(9, 20 / ways)), 6.6]
    const cols = mem > 8 ? 2 : 1
    const inner = sets > 1 ? 6.4 : 0.8
    const [cx, cacheW] = [17, inner + ways * cw + 0.8]
    const mx = 64 - (cols * mw + 1.6)
    const per = Math.ceil(mem / cols)
    const h = Math.max(sets * row, per * row, 8) + 3.2
    const cy = (h - 3.2 - sets * row) / 2
    parts.push({ id: 'who', shape: 'box', name: names.who, hue: 'register', at: [0, h / 2 - 2.5, 10.5, 5] })
    parts.push({ id: 'cache', shape: 'group', name: names.cache, hue: 'memory', at: [cx, cy, cacheW, sets * row + 3] })
    parts.push({ id: 'mem', shape: 'group', name: names.memory, hue: 'memory', at: [mx, 0, cols * mw + 1.6, per * row + 3] })
    for (let s = 0; s < sets; s++) {
      if (sets > 1) parts.push({ id: `s${s}`, shape: 'text', name: `${ways === 1 ? (names.set === 'set' ? 'line' : names.set) : names.set} ${s}`, at: [cx + 0.6, cy + 2.4 + s * row, 5.6, 2.7] })
      for (let w = 0; w < ways; w++) parts.push({ id: `l${s}.${w}`, shape: 'box', hue: 'memory', at: [cx + inner + w * cw, cy + 2.4 + s * row, cw - 0.4, 2.7] })
    }
    for (let i = 0; i < mem; i++) parts.push({ id: `m${i}`, shape: 'box', hue: 'memory', at: [mx + 0.8 + Math.floor(i / per) * mw, 2.4 + (i % per) * row, mw - 0.4, 2.7] })
    const mid = cy + 1.5 + (sets * row) / 2
    wires.push({ id: 'ask', pts: [[10.5, mid - 1], [cx, mid - 1]], arrow: 'end' }, { id: 'give', pts: [[cx, mid + 1], [10.5, mid + 1]], arrow: 'end' })
    wires.push({ id: 'fetch', pts: [[mx, mid - 1], [cx + cacheW, mid - 1]], arrow: 'end', bus: true }, { id: 'back', pts: [[cx + cacheW, mid + 1.2], [mx, mid + 1.2]], arrow: 'end', bus: true })
    return { plain, cols: 64, rows: h, parts, wires }
  }
  const W = 23.6
  const inner = sets > 1 ? 5.4 : 0.6
  const cw = Math.min(8, (W - inner - 0.6) / ways)
  const cacheW = inner + ways * cw + 0.4
  const cx = (W - cacheW) / 2
  const cy = 7.6
  const my = cy + sets * row + 3 + 4.4
  const mrows = Math.ceil(mem / 4)
  parts.push({ id: 'who', shape: 'box', name: names.who, hue: 'register', at: [4, 0, 15.6, 3.2] })
  parts.push({ id: 'cache', shape: 'group', name: names.cache, hue: 'memory', at: [cx, cy, cacheW, sets * row + 2.9] })
  parts.push({ id: 'mem', shape: 'group', name: names.memory, hue: 'memory', at: [0, my, W, mrows * row + 2.9] })
  for (let s = 0; s < sets; s++) {
    if (sets > 1) parts.push({ id: `s${s}`, shape: 'text', name: `${ways === 1 ? (names.set === 'set' ? 'line' : names.set) : names.set} ${s}`, at: [cx + 0.3, cy + 2.4 + s * row, 5, 2.7] })
    for (let w = 0; w < ways; w++) parts.push({ id: `l${s}.${w}`, shape: 'box', hue: 'memory', at: [cx + inner + w * cw, cy + 2.4 + s * row, cw - 0.3, 2.7] })
  }
  for (let i = 0; i < mem; i++) parts.push({ id: `m${i}`, shape: 'box', hue: 'memory', at: [0.5 + (i % 4) * 5.65, my + 2.4 + Math.floor(i / 4) * row, 5.4, 2.7] })
  const b = cy + sets * row + 2.9
  wires.push({ id: 'ask', pts: [[8, 3.2], [8, cy]], arrow: 'end' }, { id: 'give', pts: [[15.6, cy], [15.6, 3.2]], arrow: 'end' })
  wires.push({ id: 'fetch', pts: [[8, my], [8, b]], arrow: 'end', bus: true }, { id: 'back', pts: [[15.6, b], [15.6, my]], arrow: 'end', bus: true })
  return { plain, cols: W, rows: my + mrows * row + 2.9, parts, wires }
}

/** The blocks of memory in the picture, in order. */
export function shownBlocks(asked: number[], memory?: number): number[] {
  if (memory && Math.max(...asked) < memory) return Array.from({ length: memory }, (_, i) => i)
  const all = [...new Set(asked)].sort((a, b) => a - b)
  if (all.length > 16) throw new Error('This picture has room for 16 different blocks.')
  return all
}

/** The blocks of one set, the next to go at the front; they glide as their order changes. */
export const queuePanel = (e: Event, ways: number, label: (b: number) => string, policy: Policy): BitsPanel => ({
  id: 'queue', kind: 'bits', title: policy === 'opt' ? 'Needed last stands first' : policy === 'fifo' ? 'In the order they came in' : 'In the order of their last use',
  rows: [{ id: 'q', cells: Array.from({ length: ways }, (_, i) => (e.queue[i] === undefined ? { id: `free${i}`, v: '' } : { id: `b${e.queue[i]}`, v: label(e.queue[i]), tone: e.queue[i] === e.op.block ? 'now' : undefined })) }],
  ranges: e.queue.length === ways && ways > 1 ? [{ id: 'first', row: 'q', from: 0, to: 0, label: 'goes next', side: 'under' }] : [],
})

export const runControls = (d: Run): Control[] => [
  { kind: 'text', key: 'list', label: d.names?.ask ? `${cap(d.names.ask)}` : d.per ? 'Words asked for' : 'Blocks asked for', tries: d.tries, max: 60 },
  ...(d.waysOf ? [waysControl(d.waysOf, d.ways ?? 1, d.lines)] : []),
  ...(d.policies ? [policyControl(d.policies, d.policy ?? 'lru')] : []),
]

export function runLesson(d: Run, input: Input): NetLesson {
  const names: Names = { ...MACHINE, ...d.names }
  const ways = int(input, 'ways', d.ways ?? 1)
  const sets = d.lines / ways
  const policy = (input.policy ?? d.policy ?? 'lru') as Policy
  const per = d.per ?? 1
  const things = d.things
  const asked = numbers(input.list, MOST, 9999, things)
  const blocks = asked.map((a) => Math.floor(a / per))
  const label = (b: number) => things?.[b] ?? (per > 1 ? `${b * per}–${b * per + per - 1}` : String(b))
  const said = (b: number) => things?.[b] ?? (per > 1 ? `${names.block} ${b} (${label(b)})` : `${names.block} ${b}`)
  const es = run(blocks.map((block): Op => ({ kind: 'R', block })), { sets, ways, policy })
  const mem = shownBlocks(blocks, d.memory)
  // Reads bring nothing back to memory, so that wire is not on the board.
  const oneWay = (g: Drawing): Drawing => ({ ...g, wires: g.wires.filter((w) => w.id !== 'back') })
  const wide = oneWay(drawing(sets, ways, mem.length, names, true))
  const narrow = oneWay(drawing(sets, ways, mem.length, names, false))
  const c = computer(`${names.cache} at work`)
  const ask = asked.map((a) => things?.[a] ?? String(a))
  const marks = es.map((e) => (e.hit ? 'H' : 'M'))
  const place = (s: number) => (sets === 1 ? 'any line' : ways === 1 ? `${names.set === 'set' ? 'line' : names.set} ${s}` : `${names.set} ${s}`)
  const board = (e: Event | null, tones: Record<string, Tone>, tokens: Token[] = []): BoardPanel => {
    const values: Record<string, string> = Object.fromEntries(mem.map((b, i) => [`m${i}`, label(b)]))
    e?.lines.forEach((s, i) => s.forEach((l, w) => { values[`l${i}.${w}`] = l ? label(l.block) : '' }))
    // A tap on a block asks for it: it joins the list.
    const taps = asked.length < MOST ? Object.fromEntries(mem.map((b, i) => [`m${i}`, { set: { key: 'list', value: `${input.list.trim().replace(/,$/, '')}, ${things?.[b] ?? b * per}` }, label: `Ask for ${said(b)} next` }])) : undefined
    return { id: 'c', kind: 'board', wide, narrow, values, tones, tokens, taps }
  }
  const under = (i: number): Panel[] => [strip(ask, marks, i, { asks: names.ask === MACHINE.ask ? 'asked' : names.ask }), ...(d.queue && sets === 1 ? [queuePanel(es[Math.max(0, i)], ways, label, policy)] : [])]
  const empty = d.queue && sets === 1 ? [{ ...queuePanel({ ...es[0], queue: [] }, ways, label, policy) }] : []
  c.step(`${names.cache === 'Cache' ? 'The cache is empty' : `${names.cache}: nothing there yet`}`, `${sets === 1 ? `Room for ${plural(ways, names.block)}, and each may stand anywhere.` : ways === 1 ? `Each ${names.block} has exactly one place: its number divided by ${sets}, and the remainder counts.` : `The remainder after dividing by ${sets} names the ${names.set}. In it the ${names.block} takes either of ${ways} places.`}${per > 1 ? ` A block holds ${per} words that stand next to each other.` : ''}`, [board(null, {}), strip(ask, marks, -1, { asks: names.ask === MACHINE.ask ? 'asked' : names.ask }), ...empty])
  es.forEach((e, i) => {
    const b = e.op.block
    const m = `m${mem.indexOf(b)}`
    const line = `l${e.set}.${e.way}`
    const calc = sets > 1 ? `${b} mod ${sets} = ${e.set}, so only ${place(e.set)} counts. ` : ''
    const word = per > 1 ? `Word ${asked[i]} is in block ${b}, since ${asked[i]} ÷ ${per} gives ${b}, rest ${asked[i] % per}. ` : ''
    const sum = `${plural(i + 1 - misses(es.slice(0, i + 1)), 'hit')}, ${plural(misses(es.slice(0, i + 1)), 'miss')}`
    if (e.hit) {
      const order = ways > 1 && d.queue ? (policy === 'lru' ? ' It was just used, so it moves to the end of the queue.' : policy === 'fifo' ? ' FIFO looks only at the arrival, so the queue does not change.' : '') : ''
      c.step(`${per > 1 ? `Word ${asked[i]}` : cap(said(b))}: a hit`, `${word}${calc}It is there already, so nobody goes to ${names.who === MACHINE.who ? '' : 'the '}${names.memory.toLowerCase()}.${order}`, [board(e, { [line]: 'now', give: 'now' }, [{ id: 'v', name: ask[i], via: ['give'] }]), ...under(i)], { result: sum })
    } else {
      const why = !e.out ? `A place is free, and the ${names.block} is brought.`
        : ways === 1 ? `${cap(said(e.out.block))} stands in its only place and has to leave, even if other lines are free.`
        : policy === 'lru' ? `No place is free. ${cap(said(e.out.block))} was not used for the longest time, so it goes.`
        : policy === 'fifo' ? `No place is free. ${cap(said(e.out.block))} came in first, so it goes.`
        : `No place is free. ${cap(said(e.out.block))} is needed again last of all, or never, so it goes.`
      c.step(`${per > 1 ? `Word ${asked[i]}` : cap(said(b))}: a miss`, `${word}${calc}${why}`, [board(e, { [line]: 'now', fetch: 'now', [m]: 'seen' }, [{ id: 'v', name: label(b), via: ['fetch'] }]), ...under(i)], { result: sum })
    }
  })
  return c.done()
}

/* ----------------------------------------------------------- policies side by side */

export interface Compare { tries: string[]; ways: number; waysOf?: number[]; things?: string[] }
/** One list under every policy, as the table on paper: a column for each access. */
export function compare(d: Compare, input: Input): NetLesson {
  const ways = int(input, 'ways', d.ways)
  const blocks = numbers(input.list, MOST, 99)
  const c = computer('One list, three rules')
  const all = (['fifo', 'lru', 'opt'] as Policy[]).map((p) => ({ p, es: run(blocks.map((block): Op => ({ kind: 'R', block })), { sets: 1, ways, policy: p }) }))
  const panel = (upto: number, now?: Policy): BitsPanel => ({
    id: 't', kind: 'bits', wrap: 7,
    rows: [{ id: 'ask', name: 'asked', cells: blocks.map((b) => ({ v: String(b) })) }, ...all.map(({ p, es }, k) => ({ id: p, name: POLICY[p], cells: es.map((e) => (k < upto ? { v: e.hit ? 'H' : 'M', tone: (e.hit ? 'done' : p === now ? 'bad' : 'seen') as Tone } : { v: '' })) }))],
  })
  c.step('The same list for all three', `The cache has ${ways} lines and every block may stand anywhere. Only the rule who has to go is different.`, [panel(0)])
  const say = { fifo: 'The block that came in first goes, however often it was used since then.', lru: 'The block that was not used for the longest time goes. The past stands in for the future.', opt: 'The block that is needed last goes. A real cache cannot know that, so this is only the best to compare with.' }
  all.forEach(({ p, es }, k) => c.step(`${POLICY[p]}: ${plural(misses(es), 'miss')}`, say[p], [panel(k + 1, p)], { result: all.slice(0, k + 1).map((x) => `${POLICY[x.p]} ${misses(x.es)}`).join(', ') }))
  const [f, l, o] = all.map((x) => misses(x.es))
  c.step('Compare', `Optimal never misses more often than the others. ${l < f ? 'LRU beats FIFO on this list.' : l > f ? 'On this list FIFO beats LRU: LRU is a good guess, not a law.' : 'On this list LRU and FIFO miss equally often.'} Try another list.`, [panel(3)], { result: `FIFO ${f}, LRU ${l}, Optimal ${o}` })
  return c.done()
}
