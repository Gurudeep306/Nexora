/* The levels of a memory: why they work, and what a request costs on average. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { computer, type At, type PhotoMark, type Tone } from '../picture.ts'
import { average, blockHits, caught, walk, type Level } from '../rules/memory.ts'
import { count, formula, now, s, tidy } from './say.ts'

const PLACES: [name: string, holds: string, time: string, box: At][] = [
  ['On the desk', '3 books', '5 seconds', [0.3, 0.35, 7.5, 8.1]],
  ['On the shelf', '30 books', '1 minute', [8.9, 0.35, 8.7, 8.1]],
  ['In the library', '30,000 books', '2 hours', [18.7, 0.35, 12.7, 8.1]],
]
/** Where the parts lie in the two pictures of `levels`, in cm from the top left. */
const PARTS: [name: string, inside: string, holds: string, time: string, ns: number, wide: At, tall: At][] = [
  ['Cache', 'SRAM in the processor', 'some MB', '1 ns', 1, [0.4, 2, 4.4, 4.2], [0.4, 0.5, 4.4, 4.2]],
  ['Main memory', 'DRAM', 'some GB', '100 ns', 100, [5.3, 2.4, 13.6, 3.6], [0.4, 5.9, 13.7, 3.5]],
  ['SSD', 'flash', '1 TB', '0.1 ms', 1e5, [9.2, 7.9, 8.4, 2.7], [5.6, 1.4, 8.4, 2.7]],
  ['Hard disk', 'magnetic', '10 TB', '10 ms', 1e7, [20.2, 0.2, 10.6, 15.1], [2, 9.8, 10.6, 15.1]],
]
const human = (ns: number) => (ns < 60 ? `${ns} s` : ns < 3600 ? `${tidy(ns / 60, 1)} min` : ns < 86400 * 60 ? `${tidy(ns / 86400, 1)} days` : `${tidy(ns / 86400, 0)} days`)

interface Falls { levels: Level[]; n: number; unit: string; both?: boolean; turn?: boolean; pull?: number }

export const levels: Views = {
  /** Three books on the desk, thirty on the shelf, the rest in the library. */
  books: view<{ start?: string }>({
    controls: (d) => [{ kind: 'choice', key: 'at', label: 'The book is', options: [['0', 'on the desk'], ['1', 'on the shelf'], ['2', 'in the library']], value: d?.start ?? '1' }],
    make: (_, input) => {
      const at = Number(input.at)
      const p = (k: number, found = false): Panel[] => [
        { id: 'x', kind: 'photo', src: 'memory/books', size: [31.8, 8.8], marks: PLACES.map((q, i): PhotoMark => ({ id: `p${i}`, shape: 'box', at: q[3], tone: i === k ? (found ? 'done' : 'now') : i > k ? 'gone' : undefined })) },
        { id: 't', kind: 'table', cols: ['Place', 'Holds', 'You need'], rows: PLACES.map((q, i) => ({ id: `r${i}`, cells: [q[0], q[1], q[2]], tone: i === k ? (found ? 'done' : 'now') : undefined })) },
      ]
      const c = computer('Where is the book?')
      for (let i = 0; i <= at; i++) c.step(i === at ? `${PLACES[i][0]}: here it is` : `${PLACES[i][0]}: not here`, i === at ? (i ? 'You bring it to the desk. If you need it again in a minute, it is right in front of you.' : 'Everything you use all the time is here. The desk is small, but you hardly ever have to get up.') : i ? 'Then there is only the long way.' : 'Three books are on the desk. You look at them first, because that takes no time.', p(i, i === at), i === at ? { result: PLACES[i][2] } : {})
      c.step('Why this works so well', 'Of a hundred times you reach for a book, ninety times it is one of the three. So most of the time you have a desk that seems to hold the whole library.', p(at, true))
      return c.done()
    },
  }),
  /** The real parts side by side, at true size. */
  scale: view<{ as?: 'real' | 'human' }>({
    controls: (d) => [{ kind: 'choice', key: 'as', label: 'Time', options: [['real', 'as it is'], ['human', 'if 1 ns were 1 second']], value: d?.as ?? 'real' }],
    make: (_, input) => {
      const asHuman = input.as === 'human'
      const time = (i: number) => (asHuman ? human(PARTS[i][4]) : PARTS[i][3])
      const p = (k: number): Panel[] => {
        const mark = (tall: boolean) => (q: (typeof PARTS)[number], i: number): PhotoMark => ({ id: `p${i}`, shape: 'box', at: tall ? q[6] : q[5], tone: i === k ? 'now' : undefined })
        return [
          { id: 'x', kind: 'photo', src: 'memory/levels', size: [31, 15.5], narrow: { src: 'memory/levels-tall', size: [14.6, 25.2] }, max: 420, marks: PARTS.map(mark(false)), narrowMarks: PARTS.map(mark(true)) },
          { id: 't', kind: 'table', cols: ['Level', 'Holds', 'Time'], rows: PARTS.map((q, i) => ({ id: `r${i}`, cells: i <= k ? [q[0], q[2], time(i)] : [q[0], '', ''], tone: now(i === k) })) },
        ]
      }
      const say = ['It sits in the processor itself, a few millimetres from the ALU. SRAM is large and dear, so there is only a little of it.', 'A module with DRAM chips. One transistor for a bit makes it a thousand times larger, and about a hundred times slower.', 'Flash keeps its bits without power. From here on, memory is asked for whole blocks, not for words.', 'The largest and cheapest place for a byte. But something has to move in it, and that takes milliseconds.']
      const c = computer('Four levels, at true size')
      PARTS.forEach((q, i) => c.step(`${q[0]}: ${q[1]}`, say[i], p(i), { result: asHuman ? `${q[3]}, which would be ${time(i)}` : `${q[2]}, ${q[3]}` }))
      return c.done()
    },
  }),
  /** The addresses a loop really uses, as points over time. */
  locality: view<{ items: number }>({
    controls: (d) => [{ kind: 'choice', key: 'step', label: 'The loop reads', options: [['1', 'every number'], ['4', 'every 4th number']] }, { kind: 'number', key: 'items', label: 'Rounds', min: 4, max: 12, step: 2, value: d.items }],
    make: (_, input) => {
      const [n, step] = [Number(input.items), Number(input.step)]
      // Three instructions at 0, 1, 2; the sum in a register; the array from 20 on.
      const code = Array.from({ length: n }, (_, i) => [0, 1, 2].map((k) => ({ id: `c${i}.${k}`, x: i * 4 + k, y: k }))).flat()
      const data = Array.from({ length: n }, (_, i) => ({ id: `d${i}`, x: i * 4 + 3, y: 20 + i * step }))
      const plot = (a: Tone | undefined, b: Tone | undefined): Panel => ({ id: 'p', kind: 'plot', x: { label: 'time, trips to memory', min: 0, max: 48, ticks: [0, 12, 24, 36, 48] }, y: { label: 'address', min: 0, max: 68, ticks: [0, 20, 40, 60] }, lines: [], points: [...(a ? code.map((q) => ({ ...q, tone: a })) : []), ...(b ? data.map((q) => ({ ...q, tone: b })) : [])] })
      const near = step < 4
      const c = computer('What a loop asks for')
      c.step('The instructions of the loop', 'Three instructions run again and again. Their points form three lines: the same addresses, over and over.', [plot('now', undefined)], { result: 'Close in time: temporal locality' })
      c.step('The numbers it adds up', near ? 'Each number stands right behind the last one. The points climb, one address at a time.' : 'It takes every 4th number. The points climb steeply, but the steps are still small against a whole memory.', [plot('done', 'now')], { result: 'Close in space: spatial locality' })
      c.step('Everything else stays empty', `Out of a million addresses, this loop needs ${3 + n}. If just these stand in a small fast memory, it runs as if all of memory were fast.`, [plot('done', 'done')], { result: `${3 + n} different addresses in ${n * 4} trips` })
      return c.done()
    },
  }),
  /** A matrix by rows or by columns, with blocks. */
  walk: view<{ way?: 'row' | 'col'; block: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'way', label: 'Read', options: [['row', 'row by row'], ['col', 'column by column']], value: d.way ?? 'row' },
      { kind: 'choice', key: 'block', label: 'Words in a block', options: [['2', '2'], ['4', '4'], ['8', '8']], value: String(d.block) },
    ],
    make: (_, input) => {
      const byRow = input.way === 'row'
      const block = Number(input.block)
      const trace = walk(4, 8, byRow)
      const hits = blockHits(trace, block)
      const total = hits.filter(Boolean).length
      const p = (k: number): Panel => ({ id: 'b', kind: 'bits', group: block < 8 ? block : undefined, rows: Array.from({ length: 4 }, (_, r) => ({ id: `r${r}`, name: `Row ${r}`, cells: Array.from({ length: 8 }, (_, col) => { const at = trace.indexOf(r * 8 + col); return { v: at < k ? String(at + 1) : '', tone: at < k ? (hits[at] ? ('done' as Tone) : ('bad' as Tone)) : undefined } }) })) })
      const first = hits.slice(0, 8).filter(Boolean).length
      const c = computer('Two ways through a matrix')
      c.step('The first number', `Memory brings a whole block of ${block} neighbours, and they stay close at hand. The number in a box says when it is read; red had to be brought.`, [p(1)], { result: 'A miss' })
      c.step('The next seven', byRow ? 'The neighbours are the ones that come next. Nearly all of them are already there.' : 'The next one stands a whole row further on, in another block. What was brought along is not used.', [p(8)], { result: `${s(first, 'hit')} in 8` })
      c.step('All 32', byRow ? `Only the first number of each block is a miss.` : 'When the loop comes back for the second column, the block has long been replaced. Here only the last block is kept.', [p(32), formula(byRow ? String.raw`h = 1 - \frac{1}{${block}} = \now{${tidy(total / 32, 3)}}` : String.raw`h = \frac{${total}}{32} = \now{${tidy(total / 32, 3)}}`)], { result: `${total} hits in 32: ${tidy((total / 32) * 100, 1)}%` })
      return c.done()
    },
  }),
  /** Requests fall through the levels; each one catches its share. */
  falls: view<Falls>({
    controls: (d) => [
      { kind: 'number', key: 'hit', label: `${d.levels[d.pull ?? 0].name} has it, %`, min: 50, max: 100, step: 5, value: Math.round(d.levels[d.pull ?? 0].hit * 100) },
      ...(d.both ? [{ kind: 'choice' as const, key: 'way', label: 'Asked', options: [['turn', 'one after another'], ['once', 'all at once']] as [string, string][], value: d.turn === false ? 'once' : 'turn' }] : []),
    ],
    make: (d, input) => {
      const inTurn = d.both ? input.way === 'turn' : d.turn !== false
      const ls = d.levels.map((l, i) => (i === (d.pull ?? 0) ? { ...l, hit: Number(input.hit) / 100 } : l))
      const got = caught(ls, d.n)
      const spent = ls.map((l, i) => (inTurn ? ls.slice(0, i + 1).reduce((a, b) => a + b.time, 0) : l.time))
      let left = d.n
      const come = got.map((g) => { const v = left; left -= g; return v })
      const line = (k: number): Panel => ({ id: 'l', kind: 'line', max: d.n, rows: ls.map((l, i) => ({ id: `r${i}`, name: l.name, bars: i > k ? [] : [
        ...(got[i] > 1e-9 ? [{ id: `g${i}`, from: 0, to: got[i], label: `${count(tidy(got[i]))} found`, tag: '', tone: now(i === k, 'done') }] : []),
        ...(come[i] - got[i] > 1e-6 ? [{ id: `m${i}`, from: got[i], to: come[i], label: `${count(tidy(come[i] - got[i]))} go on`, tag: '', tone: 'seen' as Tone }] : []),
      ] })) })
      const table = (k: number): Panel => ({ id: 't', kind: 'table', cols: ['Found in', 'Requests', `Each, ${d.unit}`], rows: ls.map((l, i) => ({ id: `r${i}`, cells: [l.name, i <= k ? count(tidy(got[i])) : '', i <= k ? (inTurn && i ? `${ls.slice(0, i + 1).map((x) => tidy(x.time)).join(' + ')} = ${tidy(spent[i])}` : String(tidy(spent[i]))) : ''], tone: now(i === k) })) })
      const c = computer(`${count(d.n)} requests`)
      ls.forEach((l, i) => c.step(`${l.name} catches ${count(tidy(got[i]))}`, `${count(tidy(come[i]))} requests arrive here, and ${tidy(l.hit * 100)}% find what they want. ${i === 0 ? `Each of them took ${tidy(l.time)} ${d.unit}.` : inTurn ? 'They have already waited for every level in front of this one.' : 'All levels were asked at the same moment, so only this one’s time counts.'}`, [line(i), table(i)]))
      const avg = average(ls, inTurn)
      const total = got.reduce((a, g, i) => a + g * spent[i], 0)
      const terms = got.map((g, i) => String.raw`${tidy(g)} \times ${tidy(spent[i])}`)
      c.step('The average', 'Requests times time, added up, and divided by the number of requests.', [line(ls.length), table(ls.length), formula(...(terms.length > 2 ? [`${terms.slice(0, 2).join(' + ')}`, String.raw`{} + ${terms.slice(2).join(' + ')} = ${tidy(total)}`] : [String.raw`${terms.join(' + ')} = ${tidy(total)}`]), String.raw`\frac{${tidy(total)}}{${d.n}} = \now{${tidy(avg, 3)}}\ \text{${d.unit}}`)], { result: `${tidy(avg, 3)} ${d.unit} on average` })
      return c.done()
    },
  }),
  /** Which hit ratio is needed for an average that is wanted. */
  needed: view<{ fast: number; slow: number; want: number; unit: string; hit: number }>({
    controls: (d) => [{ kind: 'number', key: 'hit', label: 'Hit ratio, %', min: 50, max: 100, value: d.hit }],
    make: (d, input) => {
      const h = Number(input.hit)
      const avg = (x: number) => d.fast + (1 - x / 100) * d.slow
      const need = 100 * (1 - (d.want - d.fast) / d.slow)
      const plot = (k: number): Panel => ({ id: 'p', kind: 'plot', x: { label: 'hit ratio, %', min: 50, max: 100, ticks: [50, 60, 70, 80, 90, 100] }, y: { label: d.unit, min: 0, max: Math.ceil(avg(50) / 10) * 10 }, lines: [{ id: 'a', points: [[50, avg(50)], [100, avg(100)]] }], points: [{ id: 'h', x: h, y: avg(h), tone: 'now', drag: 'hit' }, ...(k > 1 ? [{ id: 'n', x: need, y: d.want, tone: 'done' as Tone, label: `${tidy(need)}%` }] : [])], marks: k ? [{ id: 'w', axis: 'y', at: d.want, label: `wanted: ${d.want} ${d.unit}`, tone: 'seen' }] : [] })
      const c = computer('How good must the first level be?')
      c.step(`${h}% hits: ${tidy(avg(h))} ${d.unit}`, 'Pull the point. Every hit more saves a trip to the slow level, so the line is straight.', [plot(0), formula(String.raw`${d.fast} + (1 - ${h / 100}) \times ${d.slow} = \now{${tidy(avg(h))}}`)])
      c.step(`Wanted: at most ${d.want} ${d.unit}`, avg(h) <= d.want + 1e-9 ? 'Your point is below the line: fast enough.' : 'Your point is above the line: too slow.', [plot(1)], { result: avg(h) <= d.want + 1e-9 ? 'Good enough' : 'Not good enough' })
      c.step('Solve for h', 'The miss ratio stands alone on one side. The hit ratio is what is left up to 1.', [plot(2), formula(String.raw`(1 - h) \times ${d.slow} \le ${d.want} - ${d.fast}`, String.raw`1 - h \le \frac{${tidy(d.want - d.fast)}}{${d.slow}} = ${tidy(1 - need / 100, 4)}`, String.raw`h \ge \now{${tidy(need / 100, 4)}}`)], { result: `At least ${tidy(need)}%` })
      return c.done()
    },
  }),
}
