/* Chapter 15, lessons 1 and 2: waves, what a wire does to them, and the two limits of a channel. */
import { view, type Views } from '../../compiler/view.ts'
import { net, type PlotPanel, type TablePanel } from '../picture.ts'
import { alias, curve, fromDb, levels, middle, nyquist, partial, PER_BIT, read, shannon, sine, square, toDb, wear, type Pt } from '../rules/physical.ts'
import { choice, formula, many, num, number, time, whole } from './shared.ts'

const T = String.raw
/** 3400 Hz, 4 kHz, 1 MHz. */
export const hertz = (x: number) => (x >= 1e9 ? `${num(x / 1e9)} GHz` : x >= 1e6 ? `${num(x / 1e6)} MHz` : x >= 1e4 || (x >= 1000 && x % 1000 === 0) ? `${num(x / 1000)} kHz` : `${num(x)} Hz`)
export const bps = (x: number, d = 2) => (x >= 1e9 ? `${num(x / 1e9, d)} Gbps` : x >= 1e6 ? `${num(x / 1e6, d)} Mbps` : x >= 1000 ? `${num(x / 1000, d)} kbps` : `${num(x, d)} bps`)
/** 2 million instead of 2000000, in a sentence. */
export const large = (x: number) => (x >= 1e6 ? `${num(x / 1e6)} million` : num(x))
/** A true minus sign in a sentence. */
export const minus = (s: string) => s.replace(/^-/, '−')
export const tex = (s: string) => s.replace(/^([\d.−-]+) (.*)$/, (_, n, u) => String.raw`${n}\ \text{${u}}`)
export const bitsOf = (s: string) => {
  const b = [...s.replace(/\s/g, '')]
  if (b.length < 2 || b.length > 8 || b.some((c) => c !== '0' && c !== '1')) throw new Error('Write 2 to 8 bits, only 0 and 1.')
  return b.map(Number)
}
const QUIET = { label: '', min: -1.35, max: 1.35, ticks: [] as number[] }
/** A signal over some bits: thin lines between the bits, each with its bit on it. */
export const signal = (id: string, bits: number[], lines: PlotPanel['lines'], o: { title?: string; beside?: boolean; points?: PlotPanel['points']; marks?: PlotPanel['marks']; tall?: number; names?: string[]; x?: string } = {}): PlotPanel => ({
  kind: 'plot', id, title: o.title, beside: o.beside, x: { label: o.x ?? 'time', min: 0, max: bits.length, ticks: [] }, y: { ...QUIET, min: -(o.tall ?? 1.35), max: o.tall ?? 1.35 }, lines, points: o.points,
  marks: [...bits.map((b, i) => ({ id: `b${i}`, axis: 'x' as const, at: i, label: o.names?.[i] ?? String(b), tone: 'seen' as const })), ...(o.marks ?? [])],
})
/** Samples of a worn signal as a curve over its bits. */
const over = (s: number[]): Pt[] => s.map((v, i): Pt => [+((i + 0.5) / PER_BIT).toFixed(4), +v.toFixed(3)])
const NAMES = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth']

export const signals: Views = {
  /** A wheel draws a wave: period, frequency, amplitude, phase. */
  wave: view<{ hz: number; deg: number; amp?: number; free?: boolean }>({
    controls: (d) => (d.free ? [number('hz', 'Turns in a second', 1, 5, d.hz), choice('deg', 'Starts at', ['0', '90', '180', '270'].map((x) => [x, `${x}°`]), String(d.deg))] : []),
    make: (d, input) => {
      const hz = input.hz ? whole(input, 'hz', 1, 5) : d.hz
      const deg = input.deg ? Number(input.deg) : d.deg
      const amp = d.amp ?? 1
      const rad = (g: number) => (g * Math.PI) / 180
      const at = (g: number): Pt => [+(amp * Math.cos(rad(g))).toFixed(3), +(amp * Math.sin(rad(g))).toFixed(3)]
      const wheel = (from: number, turned: number): PlotPanel => ({
        kind: 'plot', id: 'wheel', title: 'The wheel', square: true, x: { label: '', min: -1.3, max: 1.3, ticks: [] }, y: { label: '', min: -1.3, max: 1.3, ticks: [] },
        lines: [{ id: 'rim', points: Array.from({ length: 49 }, (_, i) => at(i * 7.5)), tone: 'seen', dash: true }, { id: 'arc', points: turned ? Array.from({ length: Math.round(turned / 7.5) + 1 }, (_, i) => at(from + i * 7.5)) : [], tone: 'now' }, { id: `hand${from + turned}`, points: [[0, 0], at(from + turned)] }],
        points: [{ id: `p${from + turned}`, x: at(from + turned)[0], y: at(from + turned)[1], tone: 'now' }],
      })
      const T1 = 1 / hz
      const wave = (f: (t: number) => number, to: number, old = false, marks: PlotPanel['marks'] = []): PlotPanel => ({
        kind: 'plot', id: 'wave', title: 'Its height against time', beside: true, x: { label: 'seconds', min: 0, max: 1, ticks: [0, 0.5, 1] }, y: { label: '', min: -1.3, max: 1.3, ticks: [-1, 0, 1] },
        lines: [...(old ? [{ id: 'w0', points: curve(sine(amp, hz, 0), 0, 1, 120), dash: true, tone: 'seen' as const }] : []), { id: old ? 'w1' : 'w', points: to ? curve(f, 0, to, Math.max(6, Math.round(120 * to))) : [], tone: 'now' }], marks,
      })
      const plain = sine(amp, hz, 0)
      const period = [{ id: 'T', axis: 'x' as const, at: T1, label: `T = ${num(T1)} s` }]
      const n = net('A wheel draws a wave')
      n.step('A point on a wheel', 'Follow only how high the point is. It begins at the right, at height 0.', [wheel(0, 0), wave(plain, 0)])
      n.step('A quarter of a turn', `The point is at the top. This greatest height is the amplitude, here ${num(amp)}.`, [wheel(0, 90), wave(plain, T1 / 4)])
      n.step('Half a turn', 'Height 0 again, and on the way down. In a wire, the height is the voltage.', [wheel(0, 180), wave(plain, T1 / 2)])
      n.step('One whole turn', 'From here everything repeats. The time for one turn is the period T.', [wheel(0, 360), wave(plain, T1, false, period), formula([['t', T`T = ${num(T1)}\ \text{s}`, 'wave.T']])])
      n.step(`${hz === 1 ? 'One turn' : `${hz} turns`} in a second`, `Count the turns in one second: that is the frequency f, in hertz. ${hz} times T fills the second, so f and T are each other's inverse.`, [wheel(0, 360), wave(plain, 1, false, period), formula([['t', T`f = \now{\frac{1}{T}} = \frac{1}{${num(T1)}} = ${hz}\ \text{Hz}`]])], { result: `${hz} Hz` })
      if (deg) n.step(`Start at ${deg}°`, `The wheel turns as fast as before, but its point starts elsewhere. The whole wave moves by ${deg} of 360 degrees. That is the phase.`, [wheel(deg, 0), wave(sine(amp, hz, deg), 1, true), formula([['p', T`\text{shift} = \now{\frac{${deg}}{360}}\,T = ${num((deg / 360) * T1)}\ \text{s}`]])], { result: `${num((deg / 360) * T1)} s earlier` })
      return n.done()
    },
  }),
  /** Bits out of sines, and a wire that takes the fast ones away. */
  harmonics: view<{ rate: number; bits: string; hz: number; tries?: string[] }>({
    controls: (d) => (d.tries ? [choice('bits', 'Bits', d.tries.map((x) => [x, x]), d.bits)] : []),
    make: (d, input) => {
      const text = input.bits ?? d.bits
      const bits = bitsOf(text)
      // The shortest piece that repeats: one turn of the slowest sine.
      const turn = [1, 2, 4, 8].find((k) => bits.length % k === 0 && bits.every((b, i) => b === bits[i % k]))!
      const piece = bits.slice(0, turn)
      const f1 = d.rate / turn
      const most = Math.floor(d.hz / f1 + 1e-9)
      const parts = Array.from({ length: 30 }, (_, i) => i + 1).filter((k) => Math.max(...curve(partial(piece, k), 0, turn, 40).map((p, i) => Math.abs(p[1] - curve(partial(piece, k - 1), 0, turn, 40)[i][1]))) > 0.02)
      const shown = [parts[0], parts[1], parts[3]]
      const line = (top: number, bad = false) => signal('s', bits, [{ id: 'bits', points: curve(square(bits), 0, bits.length - 0.0001, bits.length * 20), tone: 'seen', dash: true }, ...(top ? [{ id: 'sum', points: curve(partial(piece, top), 0, bits.length, 160), tone: bad ? ('bad' as const) : ('now' as const) }] : [])], { tall: 1.5 })
      const table = (upTo: number, cut?: number): TablePanel => ({ kind: 'table', id: 'parts', cols: ['Sine', 'Frequency', cut === undefined ? 'Added' : 'Passes?'], rows: parts.slice(0, 4).map((k, i) => ({ id: `k${k}`, cells: [`${NAMES[i]}`, hertz(k * f1), cut === undefined ? (k <= upTo ? 'yes' : '') : k <= cut ? 'yes' : 'no'], tone: cut === undefined ? (k === upTo ? 'now' : undefined) : k <= cut ? 'done' : 'bad' })) })
      const passed = parts.filter((k) => k <= most)
      const seen = most ? curve(partial(piece, most), 0, bits.length, bits.length * PER_BIT).map((p) => p[1]) : []
      const good = passed.length > 0 && read(seen.slice(0, bits.length * PER_BIT)).every((b, i) => b === bits[i])
      const simple = read(curve(partial(piece, shown[0]), 0, bits.length, bits.length * PER_BIT).map((p) => p[1]).slice(0, bits.length * PER_BIT)).every((b, i) => b === bits[i])
      const n = net('Bits are made of sines')
      n.step('The bits', `${bps(d.rate)}: each bit lasts ${time(1000 / d.rate)}. The pattern repeats after ${many(turn, 'bit')}, so its slowest sine has ${hertz(f1)}.`, [line(0), table(0), formula([['f', T`f_1 = \frac{\text{bit rate}}{${turn}} = ${tex(hertz(f1))}`]])])
      n.step('One sine alone', simple ? 'Round, but already high where the bit is 1 and low where it is 0.' : 'Round, and far from the bits. One slow wave cannot follow them.', [line(shown[0]), table(shown[0])])
      n.step(simple ? 'Add a faster, smaller one' : 'Add the next, faster one', `${hertz(shown[1] * f1)} joins. ${simple ? 'The tops become flatter and the edges steeper.' : 'The sum begins to follow the bits.'}`, [line(shown[1]), table(shown[1])])
      n.step('Four sines', 'Every further sine sharpens the edges. For perfect corners you would need endless many.', [line(shown[2]), table(shown[2])])
      n.step(`A wire of ${hertz(d.hz)}`, passed.length === 0 ? `It lets no frequency above ${hertz(d.hz)} pass, and even the slowest sine is faster. Nothing of the bits arrives.` : `It lets no frequency above ${hertz(d.hz)} pass. The corners go round.${good ? ' In the middle of each bit the height still tells 1 from 0.' : ' Some bits can no longer be told apart.'}`, [line(most && passed.length ? most : 0, !good), table(0, most), formula([['b', T`B = ${tex(hertz(d.hz))}`]])], { result: good ? 'round, but readable' : 'lost' })
      return n.done()
    },
  }),
  /** The same symbols a second with more and more levels. */
  baud: view<{ baud: number; levels: number[]; bits: string }>({
    controls: () => [],
    make: (d) => {
      const all = d.bits.split('').map(Number)
      const S = 4
      const n = net('Symbols and bits')
      const table = (upTo: number): TablePanel => ({ kind: 'table', id: 'rows', cols: ['Levels', 'Bits each', 'Bit rate'], rows: d.levels.map((m, i) => ({ id: `m${m}`, cells: [String(m), i <= upTo ? String(Math.log2(m)) : '', i <= upTo ? bps(d.baud * Math.log2(m)) : ''], tone: i === upTo ? 'now' : undefined })) })
      const draw = (m: number): PlotPanel => {
        const w = Math.log2(m)
        const groups = Array.from({ length: S }, (_, i) => Array.from({ length: w }, (_, k) => all[(i * w + k) % all.length]).join(''))
        const h = groups.map((g) => (2 * parseInt(g, 2)) / (m - 1) - 1)
        return signal('s', groups.map(() => 0), [{ id: 'line', points: h.flatMap((v, i): Pt[] => [[i, +v.toFixed(3)], [i + 1, +v.toFixed(3)]]), tone: 'now' }], { names: groups, marks: m > 16 ? [] : Array.from({ length: m }, (_, i) => ({ id: `l${i}`, axis: 'y' as const, at: +((2 * i) / (m - 1) - 1).toFixed(3), label: '', tone: 'seen' as const })), tall: 1.7 })
      }
      n.step('A symbol is one state', `The line changes ${num(d.baud)} times a second and holds each state in between. One state is one symbol, so this is ${num(d.baud)} baud.`, [draw(d.levels[0]), table(-1)])
      d.levels.forEach((m, i) => n.step(`${m} levels: ${many(Math.log2(m), 'bit')}`, i === 0 ? `With ${m} possible heights a symbol tells one of ${m} things. That takes ${many(Math.log2(m), 'bit')}.` : `The line changes as often as before. But one of ${m} heights says more: ${Math.log2(m)} bits, because 2 to the power ${Math.log2(m)} is ${m}.`, [draw(m), table(i), formula([['r', T`${num(d.baud)} \times \log_2 ${m} = \now{${num(d.baud * Math.log2(m))}}`]])]))
      const last = d.levels.at(-1)!
      n.step('Rate from baud', 'Symbols a second times bits in a symbol. The logarithm asks: how many bits name one of M states?', [draw(last), table(d.levels.length - 1), formula([['r', T`R = \now{S \times \log_2 M}`]])], { result: bps(d.baud * Math.log2(last)) })
      return n.done()
    },
  }),
  /** One frame's bits get weak, smeared and noisy, and one is read wrongly. */
  wear: view<{ bits: string; gain: number; smear: number; spread: number; seed: number }>({
    make: (d) => {
      const bits = bitsOf(d.bits)
      const states = [{}, { gain: d.gain }, { gain: d.gain, smear: d.smear }, { gain: d.gain, smear: d.smear, spread: d.spread, seed: d.seed }].map((o) => wear(bits, o))
      const got = read(states[3])
      const wrong = got.map((b, i) => (b !== bits[i] ? i : -1)).filter((i) => i >= 0)
      const draw = (k: number, look = false) => signal('s', bits, [...(k ? [{ id: 'sent', points: over(states[0]), tone: 'seen' as const, dash: true }] : []), { id: 'line', points: over(states[k]), tone: 'now' }], { points: look ? middle(states[3]).map((v, i) => ({ id: `m${i}`, x: i + 0.5 + 0.5 / PER_BIT, y: +v.toFixed(3), tone: wrong.includes(i) ? ('bad' as const) : undefined })) : [], marks: look ? [{ id: 'zero', axis: 'y', at: 0, label: '' }] : [] })
      const table = (): TablePanel => ({ kind: 'table', id: 'read', cols: ['', ...bits.map(() => ' ')], rows: [{ id: 'sent', cells: ['sent', ...bits.map(String)] }, { id: 'got', cells: ['read', ...got.map(String)], tones: [undefined, ...got.map((_, i) => (wrong.includes(i) ? ('bad' as const) : undefined))] }] })
      const n = net('What the wire does')
      n.step('Sent', 'High for 1, low for 0. Clean edges, full strength.', [draw(0)])
      n.step(d.gain < 1 ? 'Attenuation: weaker' : 'Hardly any loss', d.gain < 1 ? `The wire turns part of the energy into heat. After this stretch the height is ${num(100 * d.gain)}% of what was sent.` : 'A short stretch takes away so little that the height is still what was sent.', [draw(1)])
      n.step('Distortion: smeared', 'Fast sines suffer more than slow ones and do not arrive together. So the edges lean over, and one bit runs into the next.', [draw(2)])
      n.step('Noise: strangers join', 'Warm electrons, motors and other wires add their own voltage. It is random, so nobody can subtract it.', [draw(3)])
      n.step('The receiver looks once', `In the middle of each bit it asks: above the line or below? ${wrong.length ? `The noise pushed ${wrong.length === 1 ? 'one value' : `${wrong.length} values`} to the wrong side.` : 'All values are on the right side.'}`, [draw(3, true), table()], { result: wrong.length ? `${many(wrong.length, 'bit')} wrong` : 'all right' })
      return n.done()
    },
  }),
  /** Factors multiply, decibels add. */
  decibel: view<{ start: number; parts: { name: string; db: number }[] }>({
    make: (d) => {
      const at = d.parts.reduce<number[]>((a, p) => [...a, a.at(-1)! + p.db], [0])
      // Two digits are what one reckons with: −3 dB is a half.
      const two = (x: number) => num(+x.toPrecision(2), 6)
      const mw = (db: number) => two(d.start * fromDb(db))
      const like = (x: number) => (Math.abs(+x.toPrecision(2) / x - 1) < 1e-9 ? '=' : T`\approx`)
      const table = (upTo: number): TablePanel => ({ kind: 'table', id: 'rows', cols: ['After', 'dB', 'Factor', 'mW'], rows: [{ id: 'r', cells: ['start', '', '', num(d.start)] }, ...d.parts.map((p, i) => ({ id: `r${i}`, cells: [p.name, `${p.db > 0 ? '+' : '−'}${Math.abs(p.db)}`, i <= upTo ? two(fromDb(p.db)) : '', i <= upTo ? mw(at[i + 1]) : ''], tone: i === upTo ? ('now' as const) : undefined }))] })
      const plot = (upTo: number): PlotPanel => ({ kind: 'plot', id: 'level', x: { label: 'along the way', min: 0, max: d.parts.length, ticks: [] }, y: { label: 'dB against the start', min: Math.min(...at) - 3, max: Math.max(...at) + 3 }, lines: [{ id: 'l', points: at.slice(0, upTo + 2).map((v, i): Pt => [i, v]), tone: 'now' }], points: [{ id: 'p', x: upTo + 1, y: at[upTo + 1], tone: 'now' }] })
      const n = net('Decibels')
      n.step('Compare two powers', `Take the ratio, its logarithm to the base 10, and ten times that. Half the power is ${minus(num(toDb(0.5), 1))} dB, a tenth is −10 dB.`, [table(-1), plot(-1), formula([['d', T`\text{dB} = 10 \log_{10} \now{\frac{P_2}{P_1}}`]])])
      d.parts.forEach((p, i) => n.step(`${p.name}: ${p.db > 0 ? '+' : '−'}${Math.abs(p.db)} dB`, `${p.db < 0 ? 'A loss.' : 'A gain.'} The power is multiplied by ${two(fromDb(p.db))}. In decibels you simply ${p.db < 0 ? `take away ${-p.db}` : `add ${p.db}`}.`, [table(i), plot(i), formula([['f', T`10^{${p.db}/10} ${like(fromDb(p.db))} \now{${two(fromDb(p.db))}}`]])]))
      const all = at.at(-1)!
      n.step('Add them all', 'A logarithm turns products into sums. So the whole way is one sum of small numbers.', [table(d.parts.length - 1), plot(d.parts.length - 1), formula([['s', T`${d.parts.map((p, i) => (i && p.db > 0 ? `+ ${p.db}` : String(p.db))).join(' ')} = \now{${num(all)}}\ \text{dB}`], ['p', T`${num(d.start)} \times 10^{${num(all)}/10} ${like(d.start * fromDb(all))} ${mw(all)}\ \text{mW}`]])], { result: `${minus(num(all))} dB, ${mw(all)} mW` })
      return n.done()
    },
  }),

  /* ------------------------------------------------- lesson 2: the two limits */

  /** Two samples a turn, then two symbols a turn, then log2 M bits in each. */
  nyquist: view<{ hz: number; levels: number; tries?: number[] }>({
    controls: (d) => (d.tries ? [choice('m', 'Levels', d.tries.map((m) => [String(m), String(m)]), String(d.levels))] : []),
    make: (d, input) => {
      const m = input.m ? Number(input.m) : d.levels
      const w = Math.log2(m)
      const turns = 4
      const f = (t: number) => Math.cos(2 * Math.PI * t)
      const show = (perTurn: number, guess: boolean): PlotPanel => {
        const slow = alias(1, perTurn)
        const count = Math.floor(turns * perTurn + 1e-9)
        return { kind: 'plot', id: 'wave', x: { label: `${turns} turns of the fastest wave`, min: 0, max: turns, ticks: [] }, y: QUIET, lines: [{ id: 'fast', points: curve(f, 0, turns, 160), tone: 'seen' }, ...(guess ? [{ id: `slow${perTurn}`, points: curve((t) => Math.cos(2 * Math.PI * slow * t), 0, turns, 60), tone: 'bad' as const, dash: true }] : [])], points: Array.from({ length: count + 1 }, (_, i) => ({ id: `s${perTurn}.${i}`, x: +(i / perTurn).toFixed(4), y: +f(i / perTurn).toFixed(3), tone: 'now' as const })) }
      }
      const heights = Array.from({ length: 2 * turns }, (_, i) => (m === 2 ? i % 2 : (i * 5 + 3) % m))
      const symbols = (k: number): PlotPanel => ({ kind: 'plot', id: 'wave', x: { label: `${2 * turns} symbols`, min: 0, max: turns, ticks: [] }, y: QUIET, lines: [{ id: 'step', points: heights.flatMap((h, i): Pt[] => { const v = k === 2 ? (i % 2 ? -1 : 1) : +((2 * h) / (m - 1) - 1).toFixed(3); return [[i / 2, v], [(i + 1) / 2, v]] }), tone: 'now' }, ...(k === 2 ? [{ id: 'fast', points: curve((t) => Math.sin(2 * Math.PI * t), 0, turns, 160), tone: 'seen' as const }] : [])], marks: k > 2 && m <= 16 ? Array.from({ length: m }, (_, i) => ({ id: `l${i}`, axis: 'y' as const, at: +((2 * i) / (m - 1) - 1).toFixed(3), label: '', tone: 'seen' as const })) : [] })
      const n = net('The limit without noise')
      n.step('One look in each turn', 'The channel carries nothing faster than this wave. We look once in each turn and always see the same height. A flat line would look the same.', [show(1, true)])
      n.step('Four looks in three turns', 'Better, but a wave that turns only once in that time goes through the same points. We still cannot tell which one it was.', [show(4 / 3, true)])
      n.step('Two looks in each turn', 'Top, bottom, top, bottom. No slower wave does that. Two looks a turn catch everything the channel can carry, and more looks find nothing new.', [show(2, false), formula([['s', T`\text{looks a second} = \now{2B}`]])])
      n.step('So two symbols a turn', `Now send: one symbol for the upper half, one for the lower. A channel of ${hertz(d.hz)} has ${large(d.hz)} turns a second.`, [symbols(2), formula([['s', T`2B = 2 \times ${num(d.hz)} = \now{${num(2 * d.hz)}}`], ['t', T`\text{symbols a second}`]])])
      n.step(`${m} levels`, `${m === 2 ? 'With two heights a symbol is one bit.' : `Each symbol picks one of ${m} heights, and that is ${w} bits.`} Without noise nothing stops you from taking more.`, [m === 2 ? symbols(2) : symbols(m), formula([['s', T`C = 2B \now{\log_2 M}`], ['t', T`= ${num(2 * d.hz)} \times ${w} = ${num(nyquist(d.hz, m))}`]])], { result: bps(nyquist(d.hz, m)) })
      return n.done()
    },
  }),
  /** Levels must stand further apart than the noise reaches. */
  shannon: view<{ hz: number; db: number; tries?: number[] }>({
    controls: (d) => (d.tries ? [choice('db', 'Signal to noise', d.tries.map((x) => [String(x), `${x} dB`]), String(d.db))] : []),
    make: (d, input) => {
      const db = input.db ? Number(input.db) : d.db
      const snr = fromDb(db)
      const m = levels(snr)
      const whole = Math.max(1, Math.floor(m + 1e-9))
      const unit = d.hz >= 1e6 ? T`${num(d.hz / 1e6)}\ \text{M}` : num(d.hz)
      const [top, low] = [Math.sqrt(snr + 1), 1]
      const y = { label: 'volts', min: +(-top * 1.15).toFixed(3), max: +(top * 1.15).toFixed(3), ticks: [] as number[] }
      const hiss = wear([1, 1, 1, 1, 1, 1], { gain: 0, spread: 1, seed: 7 }).map((v) => Math.max(-1, Math.min(1, v * 0.6)))
      const x = { label: 'time', min: 0, max: 6, ticks: [] as number[] }
      const band = (at: number, h: number, id: string, label: string) => [{ id: `${id}u`, axis: 'y' as const, at: +(at + h).toFixed(3), label }, { id: `${id}d`, axis: 'y' as const, at: +(at - h).toFixed(3), label: '' }]
      const centres = Array.from({ length: whole }, (_, i) => +((2 * i - (whole - 1)) * low).toFixed(3))
      const pick = [0, whole - 1, 1 % whole, Math.floor(whole / 2), whole - 1, 0]
      const sent = (noisy: boolean): Pt[] => hiss.map((v, i): Pt => [+((i + 0.5) / PER_BIT).toFixed(3), +(centres[pick[Math.floor(i / PER_BIT)]] + (noisy ? v * low : 0)).toFixed(3)])
      const n = net('The limit with noise')
      n.step('First the ratio', `${db} dB is a way of writing. The formula needs the plain ratio of the powers.`, [{ kind: 'plot', id: 'v', x, y, lines: [] }, formula([['r', T`\frac{S}{N} = 10^{${db}/10} = \now{${num(snr, 1)}}`]])])
      n.step('Noise alone', 'A silent line is not still. Its power is N, and voltage is the root of power: the noise reaches about √N up and down.', [{ kind: 'plot', id: 'v', x, y, lines: [{ id: 'l', points: hiss.map((v, i): Pt => [+((i + 0.5) / PER_BIT).toFixed(3), +v.toFixed(3)]), tone: 'bad' }], marks: band(0, low, 'n', '√N') }])
      n.step('Signal and noise', 'Powers add, so what arrives stays inside the root of S + N.', [{ kind: 'plot', id: 'v', x, y, lines: [{ id: 'l', points: sent(true), tone: 'now' }], marks: band(0, +top.toFixed(3), 's', '√(S + N)') }])
      n.step('How many levels fit?', `Each level needs its own strip, as high as the noise. ${whole < 2 ? 'Not even two fit in one look, so a single look cannot carry a bit.' : `About ${num(m, 1)} strips fit. Closer, and the noise would carry one level into the next.`}`, [{ kind: 'plot', id: 'v', x, y, lines: [{ id: 'l', points: sent(true), tone: 'now' }], marks: whole <= 12 ? Array.from({ length: whole + 1 }, (_, i) => ({ id: `e${i}`, axis: 'y' as const, at: +((2 * i - whole) * low).toFixed(3), label: '' })) : [] }, formula([['m', T`M = \frac{\sqrt{S+N}}{\sqrt{N}} = \now{\sqrt{1 + \tfrac{S}{N}}}`]])])
      n.step('Put it into 2B log M', 'The root is a half in the logarithm, and it cancels the 2. This is Shannon’s limit. No clever sender passes it.', [{ kind: 'plot', id: 'v', x, y, lines: [{ id: 'l', points: sent(true), tone: 'now' }] }, formula([['a', T`2B \log_2 \sqrt{1 + \tfrac{S}{N}}`], ['c', T`C = \now{B \log_2\left(1 + \tfrac{S}{N}\right)}`]])])
      n.step('With numbers', `${hertz(d.hz)} and ${db} dB. ${snr > 20 ? `For a large ratio the 1 hardly counts, and each 3 dB more give one more bit for every hertz.` : 'Here the 1 still counts.'}`, [{ kind: 'plot', id: 'v', x, y, lines: [{ id: 'l', points: sent(true), tone: 'now' }] }, formula([['c', T`C = ${unit} \times \log_2 ${num(1 + snr, 1)}`], ['v', T`= ${unit} \times ${num(Math.log2(1 + snr), 2)} = ${tex(bps(shannon(d.hz, snr)))}`]])], { result: `at most ${bps(shannon(d.hz, snr))}` })
      return n.done()
    },
  }),
  /** Nyquist rises with the levels, Shannon does not: they cross. */
  limits: view<{ hz: number; db: number; bits: number; free?: boolean }>({
    controls: (d) => (d.free ? [number('bits', 'Bits in a symbol', 1, 10, d.bits)] : []),
    make: (d, input) => {
      const k = input.bits ? whole(input, 'bits', 1, 10) : d.bits
      const C = shannon(d.hz, fromDb(d.db))
      const unit = C >= 1e6 ? 1e6 : 1000
      const cross = C / (2 * d.hz)
      const best = Math.floor(cross + 1e-9)
      const max = Math.max(10, k)
      const y = { label: unit === 1e6 ? 'Mbps' : 'kbps', min: 0, max: +((1.1 * 2 * d.hz * max) / unit).toFixed(3) }
      const plot = (o: { s?: boolean; at?: number; you?: boolean; ok?: boolean; mark?: boolean }): PlotPanel => ({ kind: 'plot', id: 'p', x: { label: 'bits in a symbol', min: 0, max, ticks: [0, 2, 4, 6, 8, 10] }, y, lines: [{ id: 'n', name: 'Nyquist', points: [[0, 0], [max, +((2 * d.hz * max) / unit).toFixed(4)]] }, ...(o.s ? [{ id: 's', name: 'Shannon', points: [[0, +(C / unit).toFixed(4)], [max, +(C / unit).toFixed(4)]] as Pt[], tone: 'now' as const }] : [])], points: o.at === undefined ? [] : [{ id: o.you ? 'you' : 'best', x: o.at, y: +((2 * d.hz * o.at) / unit).toFixed(4), tone: o.ok ? 'now' : 'bad', ...(d.free && o.you ? { drag: 'bits' } : {}) }], marks: o.mark ? [{ id: 'c', axis: 'x', at: +cross.toFixed(3), label: num(cross, 2) }] : [] })
      const n = net('Which limit holds?')
      n.step('Nyquist rises', `More levels put more bits into each of the ${large(2 * d.hz)} symbols a second. Nyquist knows nothing of noise, so this line has no end.`, [plot({}), formula([['n', T`2B \log_2 M`]])])
      n.step('Shannon does not', `Levels do not appear in his formula. With ${d.db} dB the ceiling is ${bps(C)}, however clever the symbols are.`, [plot({ s: true }), formula([['s', T`B \log_2\left(1 + \tfrac{S}{N}\right)`]])])
      n.step('Where they meet', 'Up to here a symbol can be filled. Beyond it, the levels are closer than the noise allows.', [plot({ s: true, mark: true }), formula([['e', T`\log_2 M = \frac{C}{2B} = \now{${num(cross, 2)}}`]])])
      n.step(best < 1 ? 'Less than one bit' : `Whole bits: ${best}`, best < 1 ? 'Even two levels ask for more than the ceiling. One bit must be spread over several symbols.' : `M is a power of two, so go down to ${many(best, 'bit')}: ${2 ** best} levels. One bit more would pass the ceiling.`, [best < 1 ? plot({ s: true, mark: true }) : plot({ s: true, mark: true, at: best, ok: true }), formula([['e', best < 1 ? T`C < 2B` : T`M = 2^{${best}} = \now{${2 ** best}}`]])], { result: best < 1 ? 'below 1 bit a symbol' : `${2 ** best} levels, ${bps(2 * d.hz * best)}` })
      if (d.free || k !== best) n.step(`Your choice: ${many(k, 'bit')}`, k <= cross ? `${2 ** k} levels stay under the ceiling. The rate is what Nyquist says.` : `${2 ** k} levels ask for ${bps(2 * d.hz * k)}. The noise mixes them up, and Shannon’s ceiling holds.`, [plot({ s: true, mark: true, at: k, you: true, ok: k <= cross }), formula([['e', T`\min(${num((2 * d.hz * k) / unit, 2)},\ ${num(C / unit, 2)}) = \now{${num(Math.min(2 * d.hz * k, C) / unit, 2)}}`]])], { result: k <= cross ? bps(2 * d.hz * k) : `not above ${bps(C)}` })
      return n.done()
    },
  }),
}
