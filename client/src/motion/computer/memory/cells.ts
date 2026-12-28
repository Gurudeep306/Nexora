/* One bit: how a cell keeps it, how it leaks away, and what refreshing costs. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { computer, type Drawing, type PhotoMark, type Tone } from '../picture.ts'
import { charge, refresh } from '../rules/memory.ts'
import { count, formula, marks, now, tidy } from './say.ts'

/** In the figures a cell has lost half of its charge after so many ms, and below half it is read as 0. */
const HALF = 100
const GLASS = [1, 0, 1, 1, 0, 1]
const glass = (level: number, bits: (string | undefined)[], tone?: Tone): Panel => ({
  // The camera sees 14.4 cm, and the glasses stand 2.4 apart from 1.2 on.
  id: 'g', kind: 'photo', src: `memory/glasses-${Math.max(2, Math.min(10, Math.round(level * 5) * 2))}`, size: [14.4, 4.6],
  marks: bits.flatMap((b, i): PhotoMark[] => (b === undefined ? [] : [{ id: `b${i}`, shape: 'name', label: b, labelAt: [1.2 + i * 2.4, 4.2], tone: GLASS[i] ? tone : undefined }])),
})

const DRAM: Drawing = {
  cols: 31, rows: 17.6,
  parts: [
    { id: 'w', shape: 'lamp', name: 'W', at: [1, 7.5, 3, 3] },
    { id: 'gate', shape: 'nfet', at: [12, 6, 7, 6] },
    { id: 'cap', shape: 'box', name: 'Capacitor', hue: 'memory', at: [9.5, 13, 12, 4.4] },
    { id: 'amp', shape: 'box', name: 'Amplifier', hue: 'control', at: [20.4, 1, 10.4, 4.4] },
  ],
  wires: [
    { id: 'word', pts: [[4, 9], [12, 9]], name: 'word line', nameAt: [8, 7.6] },
    { id: 'bit', pts: [[20.4, 3.2], [15.5, 3.2], [15.5, 6]], name: 'bit line', nameAt: [11.6, 3.2] },
    { id: 'down', pts: [[15.5, 12], [15.5, 13]] },
  ],
}
const SRAM: Drawing = {
  cols: 32.4, rows: 24.4,
  parts: [
    { id: 'b', shape: 'lamp', name: 'B', at: [3.5, 0.4, 3, 3] },
    { id: 'nb', shape: 'lamp', name: 'B̅', at: [26, 0.4, 3, 3] },
    { id: 'w', shape: 'lamp', name: 'W', at: [13.6, 20.9, 3, 3] },
    { id: 'left', shape: 'nfet', at: [1.5, 4.5, 7, 6] },
    { id: 'right', shape: 'nfet', at: [24, 4.5, 7, 6] },
    { id: 'one', shape: 'not', at: [12, 8, 6, 5] },
    { id: 'two', shape: 'not', at: [12, 15, 6, 5] },
    { id: 'dq', shape: 'dot', at: [8.5, 10, 1, 1] },
    { id: 'dn', shape: 'dot', at: [20, 10, 1, 1] },
  ],
  wires: [
    { id: 'b-in', pts: [[5, 3.4], [5, 4.5]] },
    { id: 'nb-in', pts: [[27.5, 3.4], [27.5, 4.5]] },
    { id: 'word-l', pts: [[13.6, 22.4], [0.6, 22.4], [0.6, 7.5], [1.5, 7.5]], name: 'word line', nameAt: [7, 21.2] },
    { id: 'word-r', pts: [[16.6, 22.4], [23.4, 22.4], [23.4, 7.5], [24, 7.5]] },
    { id: 'q', pts: [[5, 10.5], [12, 10.5]] },
    { id: 'nq', pts: [[18, 10.5], [27.5, 10.5]] },
    { id: 'to-two', pts: [[20.5, 10.5], [20.5, 14], [10.5, 14], [10.5, 17.5], [12, 17.5]] },
    { id: 'to-one', pts: [[18, 17.5], [22, 17.5], [22, 6.6], [9, 6.6], [9, 10.5]] },
  ],
}

export const cells: Views = {
  /** Glasses that dry out: full is 1, empty is 0. */
  water: view<{ every: number }>({
    controls: (d) => [{ kind: 'number', key: 'every', label: 'Pour again after (minutes)', min: 40, max: 160, step: 20, value: d.every }],
    make: (_, input) => {
      const every = Number(input.every)
      const [half, end] = [charge(every / 2, HALF), charge(every, HALF)]
      const safe = end >= 0.5
      const read = (v: number) => GLASS.map((b) => (b && v >= 0.5 ? '1' : '0'))
      const c = computer('Six bits in six glasses')
      c.step('Full is 1, empty is 0', 'Six glasses on a table hold six bits. Anyone who walks past can read them.', [glass(1, read(1))], { result: read(1).join(' ') })
      c.step(`After ${every / 2} minutes`, 'The water dries out slowly. Nobody touched a glass, and still the full ones are not full any more.', [glass(half, read(half), 'seen')], { result: `${Math.round(half * 100)}% left` })
      c.step(`After ${every} minutes`, safe ? 'Less than before, but every glass is still more than half full. So everybody can tell what it was.' : 'Now the glasses are less than half full. Whoever reads them sees an empty glass, and the ones are lost.', [glass(end, read(end), safe ? 'now' : 'bad')], { result: `${Math.round(end * 100)}% left: ${read(end).join(' ')}` })
      c.step(safe ? 'Look, and pour again' : 'Pouring comes too late', safe ? 'Look at each glass. More than half full: fill it up. Less than half: leave it empty. Then the bits are as fresh as at the start.' : 'You look at each glass and fill up those that are more than half full. There is none left, so all six stay empty.', [glass(safe ? 1 : end, read(end), safe ? 'done' : 'bad')], { result: safe ? 'All six bits are saved' : 'The bits are gone. Pour earlier.' })
      return c.done()
    },
  }),
  /** The same in a cell: charge over time, with a refresh every so often. */
  leak: view<{ every: number }>({
    controls: (d) => [{ kind: 'number', key: 'every', label: 'Refresh every (ms)', min: 20, max: 160, step: 20, value: d.every }],
    make: (_, input) => {
      const every = Number(input.every)
      const end = 320
      const safe = charge(every, HALF) >= 0.5
      const curve = (from: number, to: number, start: number): [number, number][] => Array.from({ length: Math.max(2, Math.ceil((to - from) / 4) + 1) }, (_, i, a) => { const t = from + ((to - from) * i) / (a.length - 1); return [t, tidy(start * charge(t - from, HALF) * 100, 3)] })
      const at = Array.from({ length: Math.floor((end - 1) / every) }, (_, i) => (i + 1) * every)
      const saw: [number, number][] = safe ? [0, ...at].flatMap((t, i, a) => [...curve(t, a[i + 1] ?? end, 1)]) : curve(0, end, 1)
      const plot = (points: [number, number][], tone: Tone | undefined, dot?: [number, number], alone = false): Panel => ({
        id: 'p', kind: 'plot', x: { label: 'time, ms', min: 0, max: end, ticks: [0, 80, 160, 240, 320] }, y: { label: 'charge, %', min: 0, max: 105, ticks: [0, 25, 50, 75, 100] },
        lines: [{ id: alone ? 'alone' : 'c', points, tone }], marks: [{ id: 'm', axis: 'y', at: 50, label: 'below: read as 0', tone: 'bad' }], points: dot ? [{ id: 'd', x: dot[0], y: dot[1], tone: 'now' }] : [],
      })
      const c = computer('Charge leaks away')
      c.step('A 1 is written', 'The capacitor is full. At once the charge begins to leak through a transistor that never closes completely.', [plot(curve(0, 8, 1), 'now', [0, 100])])
      c.step(`${every} ms later`, `${Math.round(charge(every, HALF) * 100)}% of the charge is left. The dashed line shows where a 1 can no longer be told from a 0.`, [plot(curve(0, every, 1), 'now', [every, tidy(charge(every, HALF) * 100, 3)])], { result: safe ? 'Still a 1' : 'Already read as 0' })
      if (safe) {
        c.step('Read it, and write it back', 'Now the row is refreshed: the amplifier sees more than half, so it fills the cell up again.', [plot(saw.filter(([t], i) => t < every || (t === every && saw[i][1] >= 0)).slice(0, saw.findIndex(([t], i) => t === every && i > 0 && saw[i - 1][0] === every) + 1), 'now', [every, 100])])
        c.step('Again and again', `Every ${every} ms the charge jumps back to the top. It never comes near the line, as long as nobody forgets it.`, [plot(saw, 'done')], { result: 'The bit lives as long as the power is on' })
      } else c.step('The refresh comes too late', 'The amplifier sees less than half, takes it for a 0 and writes a clean 0 back. The mistake is now fresh as well.', [plot(curve(0, end, 1), 'bad', [every, tidy(charge(every, HALF) * 100, 3)])], { result: 'The bit is lost. Refresh more often.' })
      return c.done()
    },
  }),
  /** DRAM cut open, a photograph. */
  inside: view({
    make: () => {
      const c = computer('A piece of a DRAM chip')
      const p = (marks: PhotoMark[]): Panel[] => [{ id: 'x', kind: 'photo', src: 'memory/cells', size: [1300, 880], marks, max: 400 }]
      c.step('28 bits', 'Each tall column keeps one bit. In a real chip they are some hundred times thinner than a hair, and billions of them stand side by side.', p([{ id: 'one', shape: 'box', at: [372, 235, 104, 400], tone: 'now', label: 'one bit', labelAt: [424, 200] }]))
      c.step('The column is a capacitor', 'It holds electric charge as a glass holds water. It is built high because there is no room to make it wide.', p([{ id: 'one', shape: 'box', at: [372, 235, 104, 400], tone: 'now', label: 'capacitor', labelAt: [424, 200] }]))
      c.step('Under it: one transistor, on a word line', 'The golden bar is the word line. When it is switched on, it opens all the cells above it at the same time: a whole row.', p([{ id: 'word', shape: 'line', pts: [[205, 548], [460, 760]], tone: 'now', label: 'word line', labelAt: [250, 700] }]))
      c.step('The copper wire is the bit line', 'It leads the charge out of the cell, or into it. Each bit line serves many rows, but only one row may be open at a time.', p([{ id: 'word', shape: 'line', pts: [[205, 548], [460, 760]], label: 'word line', labelAt: [250, 700] }, { id: 'bit', shape: 'line', pts: [[376, 694], [1086, 474]], tone: 'now', label: 'bit line', labelAt: [1010, 560] }]), { result: 'A row is opened, its bits leave on the bit lines' })
      return c.done()
    },
  }),
  /** Write, wait, read: once with a loop of two gates, once with a capacitor. */
  cell: view<{ kind?: 'dram' | 'sram' }>({
    controls: (d) => [
      { kind: 'choice', key: 'kind', label: 'Cell', options: [['sram', 'SRAM'], ['dram', 'DRAM']], value: d.kind ?? 'sram' },
      { kind: 'choice', key: 'bit', label: 'Write a', options: [['1', '1'], ['0', '0']], value: '1' },
    ],
    make: (_, input) => {
      const one = input.bit === '1'
      const [v, n] = one ? (['1', '0'] as const) : (['0', '1'] as const)
      const b = (x: string) => Number(x) as 0 | 1
      if (input.kind === 'dram') {
        const c = computer('A DRAM cell: one transistor, one capacitor')
        const p = (w: 0 | 1, line: 0 | 1 | 'x', cap: string, amp: string, tones: Record<string, Tone>): Panel[] => [{ id: 'd', kind: 'board', wide: DRAM, values: { w: String(w), gate: String(w), cap, amp }, bits: { word: w, bit: line, down: w ? line : 'x' }, tones }]
        const left = one ? `${Math.round(charge(60, HALF) * 100)}%` : '0%'
        c.step(`Write ${v}`, `The word line W is on, so the transistor joins the capacitor to the bit line. ${one ? 'Charge flows in.' : 'What was in it flows out.'}`, p(1, b(v), one ? '100%' : '0%', `writes ${v}`, { cap: 'now' }))
        c.step('Leave it alone', `The word line is off, and the capacitor is cut off from everything. ${one ? 'But the charge leaks away, little by little.' : 'An empty one stays empty.'}`, p(0, 'x', left, '', { cap: one ? 'now' : 'seen' }))
        c.step('Read: the cell empties itself', 'The word line is on again. The little charge spreads over the long bit line, and the amplifier notices the small change.', p(1, one ? 1 : 0, one ? 'nearly 0' : '0%', `sees ${v}`, { amp: 'now' }))
        c.step('Write it back at once', 'Reading has destroyed the bit. So the amplifier puts it back before the row is closed. A refresh is the same thing, only that nobody wants the bit.', p(1, b(v), one ? '100%' : '0%', `writes ${v}`, { cap: 'done' }), { result: `The bit is ${v}, and fresh again` })
        return c.done()
      }
      const c = computer('An SRAM cell: two gates that hold each other')
      const p = (w: 0 | 1, driven: boolean, tones: Record<string, Tone>, lines = true): Panel[] => [{ id: 's', kind: 'board', wide: SRAM, values: { b: lines ? v : '', nb: lines ? n : '', w: String(w), left: String(w), right: String(w) }, bits: { 'b-in': lines ? b(v) : 'x', 'nb-in': lines ? b(n) : 'x', 'word-l': w, 'word-r': w, q: b(v), nq: b(n), 'to-one': driven ? b(v) : b(v), 'to-two': b(n) }, tones }]
      c.step(`Write ${v}`, `The two bit lines bring ${v} and its opposite ${n}. The word line W is on, so both transistors are closed and the two gates have to follow.`, p(1, true, { left: 'now', right: 'now' }))
      c.step('Leave it alone', `Both transistors are open. The upper gate turns ${v} into ${n}, the lower one turns ${n} into ${v}. Each gives the other what it needs, so nothing leaks away.`, p(0, false, { one: 'now', two: 'now' }, false))
      c.step('Read', 'The word line is on, and now the gates drive the bit lines. They are strong enough to do it, so the bit stays in the cell.', p(1, false, { b: 'now' }), { result: `B shows ${v}. Nothing has to be written back.` })
      return c.done()
    },
  }),
  /** Four chips on a table, and what is left when the power goes. */
  kinds: view<{ power?: 'on' | 'off' }>({
    controls: (d) => [{ kind: 'choice', key: 'power', label: 'Power', options: [['on', 'on'], ['off', 'switched off']], value: d.power ?? 'on' }],
    make: (_, input) => {
      const off = input.power === 'off'
      const KINDS: [name: string, keeps: string, job: string, why: string, lasts: boolean][] = [
        ['SRAM', '6 transistors that hold each other', 'cache', 'Fast, and it needs no refresh. But six transistors for one bit take much room, so it is used where little is needed.', false],
        ['DRAM', '1 transistor, 1 capacitor', 'main memory', 'One transistor and one capacitor are enough. That makes it small and cheap, but it has to be refreshed.', false],
        ['EPROM', 'charge locked in for years', 'fixed programs', 'Its charge sits behind glass and stays without power. Through the little window, ultraviolet light sets it free again.', true],
        ['Flash', 'the same, erased by blocks', 'SSD, phone', 'Erased by electricity, a whole block at a time. It is slower to write than DRAM, but it keeps everything.', true],
      ]
      const c = computer('Four ways to keep a bit')
      const p = (k: number): Panel[] => {
        const mark = (at: [number, number], i: number): PhotoMark => ({ id: `k${i}`, shape: 'box', at: [at[0], at[1], 4, 1.9], tone: off && i <= k && !KINDS[i][4] ? 'bad' : i === k ? 'now' : undefined, label: off && i <= k ? `${KINDS[i][0]}: ${KINDS[i][4] ? 'still there' : 'empty'}` : KINDS[i][0], labelAt: [at[0] + 2, at[1] + 1.9] })
        return [
          { id: 'x', kind: 'photo', src: 'memory/kinds', size: [18.4, 3], narrow: { src: 'memory/kinds-tall', size: [9.2, 5] }, marks: KINDS.map((_, i) => mark([i * 4.6 + 0.3, 0.6], i)), narrowMarks: KINDS.map((_, i) => mark([(i % 2) * 4.6 + 0.3, 0.4 + Math.floor(i / 2) * 2.4], i)) },
          { id: 't', kind: 'table', cols: ['', 'A bit is', 'Used for'], rows: KINDS.map((x, i) => ({ id: x[0], cells: i <= k ? [x[0], x[1], x[2]] : [x[0], '', ''], tone: now(i === k) })) },
        ]
      }
      KINDS.forEach((x, i) => c.step(off ? `${x[0]} without power` : x[0], off ? (x[4] ? 'The charge is locked in. It does not need the power to stay.' : i ? 'Nobody refreshes the capacitors any more. Within a moment they are empty.' : 'The two gates can only hold each other while they have power. Then the bit is gone at once.') : x[3], p(i), i === 3 ? { result: off ? 'SRAM and DRAM forget, EPROM and flash do not' : 'Fast and small, or slow and large' } : {}))
      return c.done()
    },
  }),
  /** Transistors for a memory of so many KB. */
  cost: view<{ kb: number }>({
    controls: (d) => [{ kind: 'number', key: 'kb', label: 'Memory, KB', min: 32, max: 1024, step: 32, value: d.kb }],
    make: (_, input) => {
      const kb = Number(input.kb)
      const bits = kb * 1024 * 8
      const c = computer('What the bits cost')
      const bar = (n: number): Panel => ({ id: 'l', kind: 'line', max: 6 * bits, rows: [{ id: 's', name: 'SRAM', bars: n > 1 ? [{ id: 'a', from: 0, to: 6 * bits, label: `${count(6 * bits)} transistors`, tag: '', tone: now(n === 2, 'done') }] : [] }, { id: 'd', name: 'DRAM', bars: n > 2 ? [{ id: 'b', from: 0, to: bits, label: count(bits), tag: count(bits), tone: now(n === 3) }] : [] }] })
      c.step('First the bits', 'A byte has 8 bits, and every bit needs a cell of its own.', [bar(1), formula(String.raw`${kb} \times 1024 \times 8 = \now{${bits}}\ \text{cells}`)])
      c.step('SRAM: six for each', 'Four of them build the two gates, two are the doors to the bit lines.', [bar(2), formula(String.raw`${bits} \times 6 = \now{${6 * bits}}`)])
      c.step('DRAM: one for each', 'One door, and a capacitor behind it. The capacitor is no transistor, but it needs a place as well.', [bar(3), formula(String.raw`${bits} \times 1 = \now{${bits}}`)], { result: 'Six times as many for SRAM' })
      return c.done()
    },
  }),
  /** All rows once in a period. */
  refresh: view<{ rows: number; ns: number; ms: number; chips?: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'rows', label: 'Rows', options: [d.rows / 2, d.rows, d.rows * 2].map((v): [string, string] => [String(v), count(v)]), value: String(d.rows) },
      { kind: 'number', key: 'ns', label: 'One row, ns', min: d.ns / 2, max: d.ns * 1.5, step: d.ns / 4, value: d.ns },
      { kind: 'choice', key: 'ms', label: 'Period', options: [d.ms, d.ms * 2, d.ms * 4].map((v): [string, string] => [String(v), `${v} ms`]), value: String(d.ms) },
    ],
    make: (d, input) => {
      const [rows, ns, ms] = [Number(input.rows), Number(input.ns), Number(input.ms)]
      const r = refresh(rows, ns, ms)
      const busy = tidy(r.busy / 1e6, 4)
      const c = computer('All rows, once in every period')
      const few = (k: number): Panel => ({ id: 'few', kind: 'line', max: 6 * ns, ticks: Array.from({ length: 7 }, (_, i) => ({ at: i * ns, label: String(i * ns) })), rows: [{ id: 'r', name: 'ns', bars: Array.from({ length: k }, (_, i) => ({ id: `r${i}`, from: i * ns, to: (i + 1) * ns, label: `row ${i}`, tag: String(i), tone: now(i === k - 1, 'done') })) }] })
      const all = (k: number): Panel => ({ id: 'all', kind: 'line', max: ms, ticks: marks(ms), rows: [{ id: 'p', name: 'ms', bars: [{ id: 'b', from: 0, to: Math.min(ms, r.busy / 1e6), label: 'refresh', tag: '', tone: now(k < 2, 'done') }, ...(k > 1 && r.share < 1 ? [{ id: 'f', from: r.busy / 1e6, to: ms, label: 'read and write', tag: '', tone: 'now' as Tone }] : [])] }] })
      if (d.chips) {
        const mark = (i: number): PhotoMark => ({ id: `c${i}`, shape: 'box', at: [0.4 + 0.45 + i * 1.42 + (i > 3 ? 0.95 : 0) - 0.06, 1.05, 1.17, 1.38], tone: 'now', fill: true })
        c.step(`One refresh: row 0 in all ${d.chips} chips`, 'The chips hang on the same address lines. So the same row opens in every chip, and all of them are refreshed at the same time.', [{ id: 'x', kind: 'photo', src: 'memory/module', size: [14.1, 3.9], marks: Array.from({ length: 8 }, (_, i) => mark(i)) }, few(1)], { result: `${ns} ns, however many chips there are` })
        c.step('Then row 1, row 2, …', 'Only the number of rows in one chip counts.', [{ id: 'x', kind: 'photo', src: 'memory/module', size: [14.1, 3.9], marks: Array.from({ length: 8 }, (_, i) => mark(i)) }, few(6)])
        c.step(`All ${count(rows)} rows`, 'The width of the memory and its size do not appear in this formula.', [{ id: 'x', kind: 'photo', src: 'memory/module', size: [14.1, 3.9], marks: Array.from({ length: 8 }, (_, i) => mark(i)) }, formula(String.raw`${rows} \times ${ns}\ \text{ns} = \now{${r.busy}\ \text{ns}}`)], { result: `${count(r.busy)} ns` })
        return c.done()
      }
      c.step('One row is brushed', `A whole row is read and written back in ${ns} ns. All its cells are refreshed together, a thousand or more.`, [few(1)])
      c.step('Then the next one', 'Meanwhile the memory cannot be used for anything else: its amplifiers are busy.', [few(6)])
      c.step(`All ${count(rows)} rows`, `This is the time that refreshing needs in every period.`, [few(6), formula(String.raw`${rows} \times ${ns}\ \text{ns} = \now{${busy}\ \text{ms}}`)], { result: `${busy} ms of work` })
      c.step(`It must be done within ${ms} ms`, 'After that the first row would have lost its bits. So every period of this length holds one full round.', [all(1), formula(String.raw`\text{share} = \frac{\text{rows} \times t_{\text{row}}}{\text{period}} = \frac{${busy}}{${ms}} = \now{${tidy(r.share * 100)}\%}`)], { result: `${tidy(r.share * 100)}% of the time is lost` })
      if (r.share < 1) c.step('The rest is for you', 'In the rest of the time the memory reads and writes. Questions ask for one share or for the other, so read to the end.', [all(2), formula(String.raw`100\% - ${tidy(r.share * 100)}\% = \now{${tidy(100 - r.share * 100)}\%}`)], { result: `${tidy(100 - r.share * 100)}% for reading and writing` })
      else c.step('This does not work', 'Refreshing alone would need more time than there is. Such a memory cannot be built.', [all(1)], { result: 'Fewer rows, or a longer period' })
      return c.done()
    },
  }),
  /** The same work, spread evenly. */
  spread: view<{ rows: number; ns: number; ms: number }>({
    controls: (d) => [{ kind: 'choice', key: 'rows', label: 'Rows', options: [d.rows / 2, d.rows, d.rows * 2].map((v): [string, string] => [String(v), count(v)]), value: String(d.rows) }],
    make: (d, input) => {
      const rows = Number(input.rows)
      const r = refresh(rows, d.ns, d.ms)
      const us = tidy(r.every / 1000, 4)
      const max = 5 * r.every
      const c = computer('One row at a time')
      const line = (k: number): Panel => ({ id: 'l', kind: 'line', max, ticks: Array.from({ length: 6 }, (_, i) => ({ at: i * r.every, label: String(tidy(i * us, 2)) })), rows: [{ id: 'r', name: 'µs', bars: Array.from({ length: k }, (_, i) => ({ id: `r${i}`, from: i * r.every, to: i * r.every + Math.max(d.ns, max / 50), label: '', tag: '', tone: now(i === k - 1, 'done') })) }] })
      c.step('Not all rows at once', 'A processor that asks in the middle of a full round would wait for a long time. So the rows are spread over the period.', [line(1)])
      c.step('Every row has its turn', `${count(rows)} rows share ${d.ms} ms, at equal distances.`, [line(2), formula(String.raw`\frac{${d.ms}\ \text{ms}}{${rows}} = \now{${us}\ \mu\text{s}}`)], { result: `One row every ${us} µs` })
      c.step('The share stays the same', 'The work is the same, only cut into small pieces. The longest wait is now a single row.', [line(5), formula(String.raw`\frac{${d.ns}\ \text{ns}}{${us}\ \mu\text{s}} = \now{${tidy(r.share * 100)}\%}`)], { result: `Never more than ${d.ns} ns of waiting` })
      return c.done()
    },
  }),
}
