/* Time: hits and misses on one clock, the hit rate that is needed, writes, two levels, blocks that move in pieces, and the delay of a hit. */
import type { Control, Input } from '../../compiler/view.ts'
import type { FormulaPanel, LaneBar, LanesPanel, LinePanel, PlotPanel, TablePanel, Tone } from '../../network/picture.ts'
import { computer, type NetLesson } from '../picture.ts'
import { average, average2, fields } from '../rules/cache.ts'
import { cap, int, pickOne, plural, size, waysControl } from './common.ts'

const r2 = (v: number) => String(Math.round(v * 100) / 100)
const formula = (...l: [string, string][]): FormulaPanel => ({ id: 'f', kind: 'formula', lines: l.map(([id, tex]) => ({ id, tex })) })

/* --------------------------------------------------------- average */

export interface AverageData {
  /** Percent. */
  hit: number
  t: number
  /** extra: what a miss costs on top of the look; whole: everything a miss takes. */
  miss: number
  reading?: 'extra' | 'whole'
  /** The reader may switch between the two readings. */
  both?: boolean
  unit?: string
  names?: { hit: string; miss: string; many: string }
}
export const averageControls = (d: AverageData): Control[] => [
  { kind: 'number', key: 'hit', label: d.names ? `Often enough: ${d.names.hit}, %` : 'Hit rate, %', min: 50, max: 100, step: 5, value: d.hit },
  { kind: 'number', key: 'miss', label: d.names ? cap(d.names.miss) : 'A miss', min: 10, max: 200, step: 10, value: d.miss },
  ...(d.both ? [pickOne('reading', 'That number is', [['extra', 'on top of the look'], ['whole', 'the whole miss']], d.reading ?? 'extra')] : []),
]
export function averageLesson(d: AverageData, input: Input): NetLesson {
  const [hit, miss] = [int(input, 'hit', d.hit), int(input, 'miss', d.miss)]
  const reading = input.reading ?? d.reading ?? 'extra'
  const unit = d.unit ?? 'ns'
  const n = d.names ?? { hit: 'a hit', miss: 'a miss', many: 'accesses' }
  const N = 20
  const hits = Math.round((hit * N) / 100)
  const bad = N - hits
  const full = reading === 'extra' ? d.t + miss : miss
  if (full < d.t) throw new Error('A miss cannot be faster than a hit.')
  const total = hits * d.t + bad * full
  const avg = total / N
  const c = computer('Spread the misses')
  const bars = (k: number): LaneBar[] => {
    const out: LaneBar[] = []
    let t = 0
    for (let i = 0; i < hits; i++, t += d.t) out.push({ id: `h${i}`, row: 'real', from: t, to: t + d.t, tone: k === 0 ? 'now' : 'done' })
    for (let i = 0; i < bad && k >= 1; i++) {
      if (reading === 'extra') out.push({ id: `l${i}`, row: 'real', from: t, to: t + d.t, tone: k === 1 ? 'now' : 'done' })
      out.push({ id: `m${i}`, row: 'real', from: reading === 'extra' ? t + d.t : t, to: t + full, name: `${n.miss === 'a miss' ? 'miss' : ''}`, tone: k === 1 ? 'now' : 'bad' })
      t += full
    }
    if (k >= 3) for (let i = 0; i < N; i++) out.push({ id: `e${i}`, row: 'even', from: i * avg, to: (i + 1) * avg, tone: 'now' })
    return out
  }
  const panel = (k: number): LanesPanel => ({ id: 't', kind: 'lanes', span: total, unit, rows: [{ id: 'real', name: `${N} ${n.many}` }, { id: 'even', name: 'spread evenly' }], bars: bars(k), braces: k === 2 ? [{ id: 'all', row: 'real', from: 0, to: total, label: `${r2(total)} ${unit}`, tone: 'now' }] : [] })
  const m = r2(bad / N)
  c.step(`${plural(hits, 'time')} ${n.hit}`, `Out of ${N} ${n.many}, ${hits} are ${n.hit === 'a hit' ? 'hits' : `“${n.hit}”`}. Each takes ${d.t} ${unit}, so they hardly take room on the clock.`, [panel(0)], { result: `${hits} × ${d.t} = ${r2(hits * d.t)} ${unit}` })
  c.step(bad ? `${plural(bad, 'time')} ${n.miss}` : 'No miss at all', bad ? (reading === 'extra' ? `First the look, ${d.t} ${unit}, for nothing. Then ${miss} ${unit} more. So one of these takes ${d.t} + ${miss} = ${full} ${unit}.` : `The question gives the whole time of a miss: ${miss} ${unit}. The look is inside it already and is not added again.`) : 'With a hit rate of 100% the slow way is never taken.', [panel(1)], { result: `${bad} × ${full} = ${r2(bad * full)} ${unit}` })
  c.step('All of them together', `Few misses, yet they take ${total ? Math.round(((bad * full) / total) * 100) : 0}% of the time.`, [panel(2)], { result: `${r2(total)} ${unit} for ${N}` })
  c.step('Give each the same share', `Cut the whole time into ${N} equal pieces. One piece is the average, and no single access really takes this long.`, [panel(3)], { result: `${r2(total)} ÷ ${N} = ${r2(avg)} ${unit}` })
  c.step('The same as a formula', reading === 'extra' ? 'Every access looks first. Only the share that misses pays the penalty on top.' : 'Each kind counts with its share. Here the time of a miss is a whole time, so the hits get their own share.', [panel(3), formula(...(reading === 'extra' ? [['a', String.raw`T = \text{hit time} + \text{miss rate} \times \text{penalty}`], ['b', String.raw`T = ${d.t} + ${m} \times ${miss} = \now{${r2(average(d.t, bad / N, miss))}}`]] : [['a', String.raw`T = h \cdot T_{hit} + (1 - h) \cdot T_{miss}`], ['b', String.raw`T = ${r2(hits / N)} \times ${d.t} + ${m} \times ${miss} = \now{${r2(avg)}}`]]) as [string, string][])], { result: `${r2(avg)} ${unit}` })
  return c.done()
}

/* --------------------------------------------------------- which hit rate? */

export interface TargetData { t0: number; h0: number; t1: number; penalty: number; /** A wished average instead of an old design. */ wish?: number; unit?: string }
export const targetControls = (d: TargetData): Control[] => [{ kind: 'number', key: 't1', label: 'New hit time', min: 1, max: 40, value: d.t1 }, { kind: 'number', key: 'h', label: 'Hit rate, %', min: 50, max: 100, value: Math.round(d.h0 * 100) }]
export function targetLesson(d: TargetData, input: Input): NetLesson {
  const t1 = int(input, 't1', d.t1)
  const h = int(input, 'h', Math.round(d.h0 * 100))
  const unit = d.unit ?? 'ns'
  const goal = d.wish ?? average(d.t0, 1 - d.h0, d.penalty)
  const need = 100 * (1 - (goal - t1) / d.penalty)
  const top = Math.max(goal, t1 + d.penalty / 2) * 1.15
  const T = (x: number) => average(t1, 1 - x / 100, d.penalty)
  const c = computer('Which hit rate is enough?')
  const plot = (k: number): PlotPanel => ({
    id: 'p', kind: 'plot', x: { label: 'hit rate, %', min: 50, max: 100, ticks: [50, 60, 70, 80, 90, 100] }, y: { label: `average, ${unit}`, min: 0, max: Math.ceil(top / 10) * 10 },
    lines: k >= 1 ? [{ id: 'l', points: [[50, T(50)], [100, T(100)]], tone: 'done' }] : [],
    marks: [{ id: 'goal', axis: 'y', at: goal, label: `at most ${r2(goal)}`, tone: k === 0 ? 'now' : 'seen' }],
    points: k >= 1 ? [{ id: 'you', x: h, y: T(h), label: `${h}%: ${r2(T(h))}`, drag: 'h', tone: k === 1 ? 'now' : 'seen' }, ...(k >= 2 && need <= 100 && need >= 50 ? [{ id: 'need', x: need, y: goal, label: `${r2(need)}%`, tone: 'now' as Tone }] : [])] : [],
  })
  c.step('The wish is a line', d.wish === undefined ? `Today a hit takes ${d.t0} ${unit}, ${r2(d.h0 * 100)}% hit, and a miss costs ${d.penalty} ${unit} more. That gives an average nobody wants to exceed.` : `The average may be at most ${r2(goal)} ${unit}. This is a level line across the picture.`, [plot(0)], { result: d.wish === undefined ? `${d.t0} + ${r2(1 - d.h0)} × ${d.penalty} = ${r2(goal)} ${unit}` : `${r2(goal)} ${unit}` })
  c.step(d.wish === undefined ? 'The new cache is slower at a hit' : 'The cache at every hit rate', `A hit takes ${t1} ${unit} here. The more hits, the lower the average: a straight line that ends at ${t1} ${unit} for 100%. Pull the point along it.`, [plot(1)], { result: `at ${h}%: ${r2(T(h))} ${unit}` })
  c.step('Where they meet', need > 100 ? `They never meet: already a hit alone takes longer than ${r2(goal)} ${unit}. No hit rate can help.` : 'To the right of the meeting point the cache is fast enough, to the left it is not.', [plot(2)], { result: need > 100 ? 'not possible' : `at least ${r2(need)}%` })
  if (need <= 100) c.step('Without a picture', `Take the hit time away from the wish. What is left may be spent on misses, and each costs ${d.penalty} ${unit}.`, [plot(2), formula(['a', String.raw`1 - h \le \frac{${r2(goal)} - ${t1}}{${d.penalty}} = ${r2((goal - t1) / d.penalty)}`], ['b', String.raw`h \ge \now{${r2(need / 100)}}`])], { result: `hit rate ${r2(need)}% or more` })
  return c.done()
}

/* --------------------------------------------------------- reads and writes */

export interface MixData { reads: number; hit: number; times: { rh: number; rm: number; wh: number; wm: number } }
export const mixControls = (d: MixData): Control[] => [{ kind: 'number', key: 'reads', label: 'Reads, %', min: 0, max: 100, step: 10, value: d.reads }, { kind: 'number', key: 'hit', label: 'Hit rate, %', min: 50, max: 100, step: 5, value: d.hit }]
export function mixLesson(d: MixData, input: Input): NetLesson {
  const [reads, hit] = [int(input, 'reads', d.reads), int(input, 'hit', d.hit)]
  const kinds = ([['rh', 'read, hit', reads, hit], ['rm', 'read, miss', reads, 100 - hit], ['wh', 'write, hit', 100 - reads, hit], ['wm', 'write, miss', 100 - reads, 100 - hit]] as const).map(([id, name, a, b]) => ({ id, name, share: (a * b) / 10000, t: d.times[id] }))
  const total = kinds.reduce((a, k) => a + k.share * k.t, 0)
  const c = computer('Four kinds of access')
  const table = (n: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Kind', 'Share', 'Time', 'Part'], rows: kinds.map((k, i) => ({ id: k.id, cells: [k.name, n >= 2 ? r2(k.share * 100) + '%' : '', `${k.t} ns`, n >= 3 + i ? r2(k.share * k.t) : ''], tone: n === 3 + i ? 'now' : undefined })) })
  const line = (n: number): LinePanel => {
    let x = 0
    const bars = kinds.map((k) => { const w = n >= 3 ? k.share * k.t : k.share; const b = { id: k.id, from: x, to: x + w, label: k.name, tag: '' }; x += w; return b })
    return { id: 'b', kind: 'line', max: n >= 3 ? total : 1, title: n >= 3 ? 'What each kind adds to the average' : 'How often each kind comes', rows: [{ id: 'a', name: '', bars: bars.filter((b) => b.to > b.from).map((b) => ({ ...b, tone: n >= 3 && kinds[n - 3]?.id === b.id ? 'now' : undefined })) }] }
  }
  c.step('Two questions, four kinds', `Is it a read or a write? Does it hit or miss? Each of the four has a time of its own.`, [table(1)])
  c.step('How often does each come?', `${reads}% are reads, and ${hit}% of all accesses hit. Multiply the two shares, and the four together make 100%.`, [table(2), line(2)], { result: `${reads}% × ${hit}% = ${r2(kinds[0].share * 100)}% read and hit` })
  let sum = 0
  kinds.forEach((k, i) => {
    sum += k.share * k.t
    c.step(cap(k.name), `${r2(k.share * 100)}% of the accesses take ${k.t} ns. Share times time is what this kind adds to the average.${k.share && k.share * k.t > total / 3 && k.share < 0.2 ? ' Rare, but expensive.' : ''}`, [table(3 + i), line(3 + i)], { result: `${r2(sum)} ns so far` })
  })
  c.step('The average', 'The parts are added. That is all: every average time question is this table.', [table(8), line(8)], { result: `${r2(total)} ns` })
  return c.done()
}

/* --------------------------------------------------------- two levels */

export interface LevelsData {
  many: number
  /** Percent; the miss rate of each level of what reaches it. */
  m1: number
  m2: number
  t1: number
  t2: number
  t3: number
  /** Accesses in an instruction: the picture then starts from 1000 instructions. */
  per?: number
  time?: boolean
  names?: { who: string; l1: string; l2: string; mem: string; unit?: string }
}
export const levelControls = (d: LevelsData): Control[] => [
  { kind: 'number', key: 'm1', label: `${d.names ? 'Not at the first' : 'L1 misses'}, %`, min: 0, max: 50, step: 5, value: d.m1 },
  { kind: 'number', key: 'm2', label: `${d.names ? 'Not at the second' : 'L2 misses'}, %`, min: 0, max: 100, step: 5, value: d.m2 },
]
export function levelsLesson(d: LevelsData, input: Input): NetLesson {
  const [m1, m2] = [int(input, 'm1', d.m1), int(input, 'm2', d.m2)]
  const n = d.names ?? { who: 'accesses', l1: 'L1', l2: 'L2', mem: 'Memory' }
  const unit = d.names?.unit ?? 'ns'
  const asked = d.per ? d.many * d.per : d.many
  const [a, b] = [(asked * m1) / 100, (asked * m1 * m2) / 10000]
  const c = computer('What falls through')
  const line = (k: number): LinePanel => ({
    id: 'l', kind: 'line', max: asked, rows: [
      { id: 'one', name: `asked at ${n.l1}`, bars: [{ id: 'x', from: 0, to: asked, label: r2(asked), tone: k === 0 ? 'now' : 'seen' }] },
      { id: 'two', name: `asked at ${n.l2}`, bars: k >= 1 && a ? [{ id: 'x', from: 0, to: a, label: r2(a), tone: k === 1 ? 'now' : 'seen' }] : [] },
      { id: 'mem', name: `asked at ${n.mem.toLowerCase()}`, bars: k >= 2 && b ? [{ id: 'x', from: 0, to: b, label: r2(b), tone: k === 2 ? 'now' : 'seen' }] : [] },
    ],
  })
  const tot = [asked * d.t1, a * d.t2, b * d.t3]
  const table = (k: number): TablePanel => ({ id: 't', kind: 'table', cols: ['', 'asked', 'each', 'together'], rows: [[n.l1, asked, d.t1], [n.l2, a, d.t2], [n.mem, b, d.t3]].map(([name, x, t], i) => ({ id: `r${i}`, cells: [cap(String(name)), k >= i ? r2(Number(x)) : '', `${t} ${unit}`, k >= i ? r2(tot[i]) : ''], tone: k === i ? 'now' : undefined })) })
  const side = (k: number) => (d.time === false ? [] : [table(k)])
  c.step(d.per ? `${d.many} instructions, ${r2(asked)} accesses` : `${asked} ${n.who} start at ${n.l1}`, d.per ? `Each instruction is fetched, and some read or write data: ${d.per} accesses for one instruction on average. All of them ask ${n.l1} first.` : `${cap(n.l1)} is always asked first. It is the fastest, so nobody is spared this look.`, [line(0), ...side(0)], { result: d.time === false ? `${d.many} × ${d.per} = ${r2(asked)}` : `${r2(asked)} × ${d.t1} ${unit}` })
  c.step(`${r2(a)} go on to ${n.l2}`, `${m1}% find nothing at ${n.l1}. Only these arrive at ${n.l2}, and only they pay for it.`, [line(1), ...side(1)], { result: `${r2(asked)} × ${r2(m1 / 100)} = ${r2(a)}` })
  c.step(`${r2(b)} go all the way`, `${m2}% of those that asked ${n.l2} find nothing there either. This is the local miss rate: a share of what arrived, not of everything.`, [line(2), ...side(2)], { result: `${r2(a)} × ${r2(m2 / 100)} = ${r2(b)}` })
  c.step('Local or global?', `${cap(n.l2)} loses ${m2}% of its own visitors. Of all ${r2(asked)} that is only ${r2((b / asked) * 100)}%, the global miss rate. Look which of the two a question means.`, [line(3), formula(['g', String.raw`\text{global} = ${r2(m1 / 100)} \times ${r2(m2 / 100)} = \now{${String(Math.round((b / asked) * 1e6) / 1e6)}}`], ...(d.per ? [['i', String.raw`\text{per instruction} = \frac{${r2(b)}}{${d.many}}`] as [string, string]] : []))], { result: `local ${m2}%, global ${r2((b / asked) * 100)}%` })
  if (d.time !== false) c.step('The average time', `Divide all the time by the ${r2(asked)}. Each level adds its time only for the share that reaches it.`, [line(3), formula(['a', String.raw`T = t_1 + m_1 (t_2 + m_2 \cdot t_3)`], ['b', String.raw`T = ${d.t1} + ${r2(m1 / 100)} (${d.t2} + ${r2(m2 / 100)} \times ${d.t3}) = \now{${r2(average2(d.t1, m1 / 100, d.t2, m2 / 100, d.t3))}}`])], { result: `${r2(tot.reduce((x, y) => x + y, 0))} ÷ ${r2(asked)} = ${r2(average2(d.t1, m1 / 100, d.t2, m2 / 100, d.t3))} ${unit}` })
  return c.done()
}

/* --------------------------------------------------------- a block in pieces */

export interface PiecesData {
  /** Words in a block of L1 and of L2. */
  b1: number
  b2: number
  /** Words that cross at once between L1 and L2, and between L2 and memory. */
  w1: number
  w2: number
  t1: number
  t2: number
  t3: number
  /** Where the word is found. */
  at?: 'L2' | 'memory'
  widths?: number[]
}
export const pieceControls = (d: PiecesData): Control[] => (d.widths ? [pickOne('w', 'Words at once', d.widths.map((n): [string, string] => [String(n), String(n)]), String(d.at === 'L2' ? d.w1 : d.w2))] : [])
export function piecesTime(d: PiecesData) {
  const down = d.at === 'L2' ? 0 : Math.ceil(d.b2 / d.w2)
  const up = Math.ceil(d.b1 / d.w1)
  return { down, up, total: down * (d.t3 + d.t2) + up * (d.t2 + d.t1) }
}
export function piecesLesson(d0: PiecesData, input: Input): NetLesson {
  const d = input.w ? (d0.at === 'L2' ? { ...d0, w1: Number(input.w) } : { ...d0, w2: Number(input.w) }) : d0
  const { down, up, total } = piecesTime(d)
  const c = computer('A block moves in pieces')
  const bars: LaneBar[] = []
  const ends: number[] = []
  let t = 0
  for (let i = 0; i < down; i++) {
    bars.push({ id: `r${i}`, row: 'mem', from: t, to: t + d.t3, name: 'read', short: 'r' }, { id: `w${i}`, row: 'l2', from: t + d.t3, to: t + d.t3 + d.t2, name: 'write', short: 'w' })
    ends.push((t += d.t3 + d.t2))
  }
  for (let i = 0; i < up; i++) {
    bars.push({ id: `x${i}`, row: 'l2', from: t, to: t + d.t2, name: 'read', short: 'r' }, { id: `y${i}`, row: 'l1', from: t + d.t2, to: t + d.t2 + d.t1, name: 'write', short: 'w' })
    ends.push((t += d.t2 + d.t1))
  }
  const rows = [...(down ? [{ id: 'mem', name: 'memory' }] : []), { id: 'l2', name: 'L2' }, { id: 'l1', name: 'L1' }]
  const panel = (now: number): LanesPanel => ({ id: 'l', kind: 'lanes', span: total, unit: 'ns', rows, now, bars: bars.map((b) => ({ ...b, tone: b.to > now ? undefined : 'seen' })) })
  c.step('What has to move?', `${down ? `A block of L2 has ${d.b2} words, and ${d.w2} cross from memory at once: ${plural(down, 'piece')}. ` : ''}A block of L1 has ${d.b1} words, and ${d.w1} cross from L2 at once: ${plural(up, 'piece')}.`, [panel(0)], { result: `${down ? `${d.b2} ÷ ${d.w2} = ${down}, ` : ''}${d.b1} ÷ ${d.w1} = ${up}` })
  const many = ends.length > 9 ? Math.ceil(ends.length / 9) : 1
  for (let i = many - 1; i < ends.length + many - 1; i += many) {
    const k = Math.min(i, ends.length - 1)
    const isDown = k < down
    c.step(isDown ? `Piece ${k + 1} of ${down} from memory` : `Piece ${k - down + 1} of ${up} from L2 to L1`, isDown ? `Read ${d.t3} ns from memory, then write ${d.t2} ns into L2. The next piece waits, because the way is taken.` : `Read ${d.t2} ns from L2, then write ${d.t1} ns into L1. Both levels are busy for one piece.`, [panel(ends[k])], { result: `${ends[k]} ns` })
  }
  c.step('Add it up', 'Pieces times (read there + write here), for each way that is taken.', [panel(total), formula(...([...(down ? [['a', String.raw`${down} \times (${d.t3} + ${d.t2}) = ${down * (d.t3 + d.t2)}`]] : []), ['b', String.raw`${up} \times (${d.t2} + ${d.t1}) = ${up * (d.t2 + d.t1)}`], ['c', String.raw`\text{together } \now{${total}} \text{ ns}`]] as [string, string][]))], { result: `${total} ns` })
  return c.done()
}

/* --------------------------------------------------------- the delay of a hit */

export interface DelayData {
  bits: number
  size: number
  block: number
  ways: number
  waysOf?: number[]
  /** ns for one bit of a comparator, for a multiplexer, and to read the tags. */
  perBit: number
  mux: number
  read?: number
}
export const delayControls = (d: DelayData): Control[] => [...(d.waysOf ? [waysControl(d.waysOf, d.ways, -1)] : [])]
/** The parts of a hit in their order: the tag is read, compared, and one way let through. */
export function delayParts(d: DelayData, ways: number) {
  const f = fields({ bits: d.bits, size: d.size, block: d.block, ways })
  return { f, read: d.read ?? 0, compare: f.tag * d.perBit, mux: ways > 1 ? d.mux * Math.log2(ways) : 0 }
}
export function delayLesson(d: DelayData, input: Input): NetLesson {
  const ways = int(input, 'ways', d.ways)
  const p = delayParts(d, ways)
  const one = delayParts(d, 1)
  const sum = (x: typeof p) => x.read + x.compare + x.mux
  const span = Math.max(sum(p), sum(one), delayParts(d, Math.max(ways, ...(d.waysOf ?? [1]))).compare + (d.read ?? 0) + d.mux * 3) * 1.02
  const c = computer('A race inside the cache')
  const rows = [...(p.read ? [{ id: 'read', name: 'read tags' }] : []), { id: 'cmp', name: 'compare' }, { id: 'mux', name: 'choose way' }]
  const bars: LaneBar[] = [
    ...(p.read ? [{ id: 'r', row: 'read', from: 0, to: p.read, name: r2(p.read) }] : []),
    ...Array.from({ length: 1 }, () => ({ id: 'c', row: 'cmp', from: p.read, to: p.read + p.compare, name: `${r2(p.compare)} ns`, short: r2(p.compare) })),
    ...(p.mux ? [{ id: 'm', row: 'mux', from: p.read + p.compare, to: sum(p), name: `${r2(p.mux)} ns`, short: r2(p.mux) }] : []),
  ]
  const panel = (now: number, tone?: string): LanesPanel => ({ id: 'l', kind: 'lanes', span, unit: 'ns', rows, now, bars: bars.map((b) => ({ ...b, tone: b.id === tone ? 'now' : 'seen' })) })
  c.step('First the width of the tag', `${size(d.size)}, blocks of ${size(d.block)}, ${plural(ways, 'line')} in a set, addresses of ${d.bits} bits. The comparator works on the tag, so its width decides its time.`, [panel(0), formula(['t', String.raw`\text{tag} = ${d.bits} - ${p.f.index} - ${p.f.offset} = \now{${p.f.tag}}`])], { result: `tag ${p.f.tag} bits` })
  if (p.read) c.step('Read the tags of the set', 'The index opens one set in every way. All tags come out at the same time.', [panel(p.read, 'r')], { result: `${r2(p.read)} ns` })
  c.step(ways > 1 ? `${ways} comparators at the same time` : 'One comparator', `${ways > 1 ? 'Each way has its own, and all of them start together, so the time counts once and not for each way. ' : ''}${p.f.tag} bits, ${d.perBit} ns for each bit.`, [panel(p.read + p.compare, 'c')], { result: `${p.f.tag} × ${d.perBit} = ${r2(p.compare)} ns` })
  if (p.mux) c.step('The multiplexer lets one way through', `It has to wait for the comparators, because their answer tells it which way to choose. ${ways > 2 ? `With 2-to-1 multiplexers it takes ${Math.log2(ways)} stages for ${ways} ways.` : ''}`, [panel(sum(p), 'm')], { result: `${r2(p.compare)} + ${r2(p.mux)}${p.read ? ` + ${r2(p.read)}` : ''} = ${r2(sum(p))} ns` })
  else c.step('No multiplexer', 'There is only one line where the block can be. Its data can already be on the way while the tags are compared.', [panel(sum(p), 'c')], { result: `${r2(sum(p))} ns` })
  if (ways > 1) c.step('Against one line in a set', `Direct mapped: the tag has ${one.f.tag} bits, ${p.f.tag - one.f.tag} fewer, and no multiplexer is needed. More ways miss less often, but every hit is slower.`, [panel(sum(p)), formula(['a', String.raw`\text{direct: } ${one.f.tag} \times ${d.perBit}${one.read ? ` + ${one.read}` : ''} = ${r2(sum(one))} \text{ ns}`], ['b', String.raw`\text{${ways} ways: } \now{${r2(sum(p))}} \text{ ns}`])], { result: `${r2(sum(p))} ns against ${r2(sum(one))} ns` })
  return c.done()
}
