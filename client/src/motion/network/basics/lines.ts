/* Chapter 15, lesson 4: many signals on one line, by frequency and by time. */
import { view, type Views } from '../../compiler/view.ts'
import { net, type Bar, type BitsPanel, type LaneBar, type LanesPanel, type LinePanel } from '../picture.ts'
import { fdm, frame } from '../rules/physical.ts'
import { bps, tex } from './signals.ts'
import { formula, many, num, number, whole } from './shared.ts'

const T = String.raw
const letter = (i: number) => String.fromCharCode(65 + i)

export const lines: Views = {
  /** Every channel moves to its own band; the guards count too. */
  fdm: view<{ channels: number; width: number; guard: number; unit: string; what?: string; free?: boolean }>({
    controls: (d) => (d.free ? [number('n', 'Channels', 2, 5, d.channels)] : []),
    make: (d, input) => {
      const n = input.n ? whole(input, 'n', 2, 5) : d.channels
      const { total, bands } = fdm(n, d.width, d.guard)
      const what = d.what ?? 'voice'
      const each = n <= 5
      const own = (i: number, k: number): Bar[] => { const [a, b] = k === 0 || (k === 3 && i === 1) ? [0, d.width] : bands[i]; return [{ id: `c${i}`, from: a, to: b, label: letter(i), tone: k === 3 ? (i === 1 ? 'now' : 'gone') : k === 0 ? undefined : 'now' }] }
      const panel = (k: number, bare = false): LinePanel => ({
        kind: 'line', id: 'band', max: +(total * 1.15).toFixed(3), // the cable has room left
        rows: [
          ...(each ? bands.map((_, i) => ({ id: `r${i}`, name: letter(i), bars: k === 2 ? [{ id: `c${i}`, from: bands[i][0], to: bands[i][1], label: letter(i), tone: 'seen' as const }] : own(i, k) })) : []),
          { id: 'all', name: 'Cable', bars: k >= 2 || !each ? bands.flatMap(([a, b], i): Bar[] => [{ id: `l${i}`, from: a, to: b, label: each ? letter(i) : '', tag: '', tone: k === 3 && i === 1 ? 'now' : k === 2 ? 'done' : undefined }, ...(i < n - 1 && d.guard && !bare ? [{ id: `g${i}`, from: b, to: b + d.guard, label: '', tone: k === 2 ? ('now' as const) : ('gone' as const) }] : [])]) : [] },
        ],
        ticks: [{ at: 0, label: '0' }, { at: d.width, label: num(d.width) }, { at: total, label: `${num(total)} ${d.unit}` }],
      })
      const G = d.guard > 0
      const run = net('Every channel gets a band')
      const sum = formula([['t', T`${n} \times ${num(d.width)}${G ? T` + \now{${n - 1} \times ${num(d.guard)}}` : ''}`], ['v', T`= ${num(total)}\ \text{${d.unit}}`]])
      if (each) {
        run.step('All want the same place', `Each ${what} needs ${num(d.width)} ${d.unit}, and all begin at 0. Put together on one cable they would be one mixed noise.`, [panel(0)])
        run.step('Move each one up', `Each ${what} is put on its own carrier. Its shape stays the same, only its place among the frequencies is new.`, [panel(1)])
      }
      else run.step(`${n} bands`, `Each ${what} has its own ${num(d.width)} ${d.unit}. All travel at the same time.`, [panel(2, true), formula([['t', T`${n} \times ${num(d.width)} = ${num(n * d.width)}`]])])
      run.step(G ? 'One cable, with guards' : 'One cable, side by side', G ? `Filters are not perfect. Between two bands stays a guard of ${num(d.guard)} ${d.unit}. ${many(n, 'band')} have only ${many(n - 1, 'gap')}.` : 'All bands stand side by side and travel at the same time.', [panel(2), sum], { result: `${num(total)} ${d.unit}` })
      if (each) run.step('Take one out again', `At the far end a filter lets only band B pass and moves it back down. The others are not disturbed.`, [panel(3), formula([['t', T`W = \now{nB + (n-1)G}`]])])
      return run.done()
    },
  }),
  /** Fixed slots, one of them empty; then slots only for those who have something. */
  tdm: view<{ sources: string[][]; rate: number; rateUnit?: string; stat?: boolean; asked?: string }>({
    problems: (d) => (d.sources.every((s) => s.length === d.sources[0].length) ? [] : ['every source needs an entry for each round; "" for silence']),
    make: (d) => {
      const n = d.sources.length
      const rounds = d.sources[0].length
      const span = (rounds + 1) * n
      const rows = [...d.sources.map((_, i) => ({ id: `s${i}`, name: letter(i) })), { id: 'line', name: 'Line' }, ...(d.stat ? [{ id: 'stat', name: 'On demand' }] : [])]
      const inputs = d.sources.flatMap((s, i) => s.flatMap((v, r): LaneBar[] => (v ? [{ id: `i${i}.${r}`, row: `s${i}`, from: r * n, to: (r + 1) * n, name: v, tone: 'seen' }] : [])))
      const slots = Array.from({ length: rounds }, (_, r) => d.sources.map((s, i): LaneBar => ({ id: `o${i}.${r}`, row: 'line', from: (r + 1) * n + i, to: (r + 1) * n + i + 1, name: s[r] || '', short: '', tone: s[r] ? 'now' : 'gone' })))
      const empty = d.sources.flat().filter((v) => !v).length
      const demand = Array.from({ length: rounds }, (_, r) => d.sources.map((s) => s[r]).filter(Boolean).map((v, k): LaneBar => ({ id: `d${v}`, row: 'stat', from: (r + 1) * n + k, to: (r + 1) * n + k + 1, name: v, tone: 'now' }))).flat()
      const lanes = (bars: LaneBar[], braces: LanesPanel['braces'] = []): LanesPanel => ({ kind: 'lanes', id: 'slots', rows, bars: [...inputs, ...bars], span, ticks: [], braces })
      const rate = (x: number) => bps(x * 1000)
      const calm = (b: LaneBar): LaneBar => ({ ...b, tone: b.tone === 'gone' ? 'bad' : 'done' })
      const run = net('Taking turns')
      run.step(`${n} slow sources`, `Each sends ${rate(d.rate)}. Every unit is collected while it arrives and leaves in the next round.`, [lanes([])])
      run.step('One round, one frame', `The line gives each source one slot, always in the same order. ${n} slots fit into the time of one unit, so the line is ${n} times as fast.`, [lanes(slots[0], [{ id: 'f', row: 'line', from: n, to: 2 * n, label: 'frame' }]), formula([['r', T`${n} \times ${num(d.rate)} = \now{${tex(rate(n * d.rate))}}`]])], { result: rate(n * d.rate) })
      run.step('No addresses needed', 'The place in the frame says who is talking. The receiver only has to know where a frame begins.', [lanes(slots.flat(), []), formula([['r', T`\text{line rate} = \now{n \times \text{rate}}`]])])
      if (empty) run.step(`${many(empty, 'slot')} left empty`, 'A silent source keeps its slot. The slot travels all the same, with nothing in it.', [lanes(slots.flat().map(calm)), formula([['u', T`\frac{\text{used}}{\text{all}} = \frac{${n * rounds - empty}}{${n * rounds}} = \now{${num((n * rounds - empty) / (n * rounds), 2)}}`]])], { result: `${num((100 * (n * rounds - empty)) / (n * rounds), 1)}% used` })
      if (d.stat) run.step('Slots only on demand', 'Statistical TDM gives slots only to those who have something. Now the place no longer tells who it is, so each slot needs an address.', [lanes([...slots.flat().map((b): LaneBar => ({ ...b, tone: b.tone === 'gone' ? 'gone' : 'seen' })), ...demand])], { result: `${n * rounds - empty} slots instead of ${n * rounds}` })
      return run.done()
    },
  }),
  /** Slots of 8 bits and what the frame itself needs, 8000 times a second. */
  carrier: view<{ system: string; slots: number; bits: number; extra: number; persec: number; own?: number[]; wrap?: number }>({
    make: (d) => {
      const f = frame(d.slots, d.bits, d.extra, d.persec)
      const own = d.own ?? []
      const panel = (k: number): BitsPanel => ({
        kind: 'bits', id: 'frame', wrap: d.wrap ?? 8,
        rows: [{ id: 'f', name: k ? 'Slots of one frame' : 'One slot', cells: [
          ...(d.extra ? [{ id: 'F', v: k >= 2 ? 'F' : '', tone: k >= 2 ? ('now' as const) : ('gone' as const) }] : []),
          ...Array.from({ length: d.slots }, (_, i) => ({ id: `s${i}`, v: k || i === (own.includes(0) ? 1 : 0) ? String(d.extra ? i + 1 : i) : '', tone: k ? (k >= 2 && own.includes(i) ? ('now' as const) : k === 1 ? ('seen' as const) : undefined) : i === (own.includes(0) ? 1 : 0) ? ('now' as const) : ('gone' as const) })),
        ] }],
      })
      const voices = d.slots - own.length
      const run = net(d.system)
      run.step('One voice, one slot', `A voice is sampled ${num(d.persec)} times a second. One sample is ${d.bits} bits and goes into one slot.`, [panel(0), formula([['t', T`T = \frac{1}{${num(d.persec)}\ \text{Hz}} = \now{${num(f.us)}\ \mu\text{s}}`]])])
      run.step(`${d.slots} slots side by side`, `All slots must leave before the next sample of the first voice is ready, ${num(f.us)} µs later.`, [panel(1), formula([['b', T`${d.slots} \times ${d.bits} = \now{${d.slots * d.bits}}\ \text{bits}`]])])
      if (d.extra) run.step(`${many(d.extra, 'bit')} more: framing`, `The receiver must find where a frame begins. The bit F carries a known pattern from frame to frame.`, [panel(2), formula([['b', T`${d.slots} \times ${d.bits} + \now{${d.extra}} = ${f.bits}\ \text{bits}`]])])
      else if (own.length) run.step(`${voices} voices, not ${d.slots}`, `Slot ${own.join(' and slot ')} ${own.length > 1 ? 'are' : 'is'} kept for finding the frame and for signals such as ringing.`, [panel(2), formula([['b', T`${d.slots} - ${own.length} = \now{${voices}}\ \text{voices}`]])])
      run.step(`${num(d.persec)} frames a second`, `The rate is the bits of a frame, framing included, times the frames in a second.`, [panel(3), formula([['r', T`${f.bits} \times ${num(d.persec)}`], ['v', T`= \now{${tex(bps(f.rate, 4))}}`]])], { result: bps(f.rate, 4) })
      const lost = f.rate - voices * d.bits * d.persec
      run.step('What a voice gets', `Each voice still has its ${bps(d.bits * d.persec)}. ${lost ? `The other ${bps(lost)} serve the frame itself.` : ''}`.trim(), [panel(3), formula([['w', T`${voices} \times ${num((d.bits * d.persec) / 1000)} = ${num((voices * d.bits * d.persec) / 1000)}\ \text{kbps}`]])])
      return run.done()
    },
  }),
}
