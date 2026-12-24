/* Chapter 15, lesson 3: bits on a carrier wave, constellations, and a voice as bits. */
import { view, type Views } from '../../compiler/view.ts'
import { net, type PlotPanel } from '../picture.ts'
import { curve, gap, keyed, nearest, quantize, sine, square, stars, type Key, type Pt, type Star } from '../rules/physical.ts'
import { bitsOf, bps, large, signal, tex } from './signals.ts'
import { choice, formula, many, num } from './shared.ts'

const T = String.raw
const KEYS: Record<Key, { name: string; step: string; why: string; rule: string }> = {
  ask: { name: 'ASK', step: 'ASK: change the height', why: 'Amplitude shift keying. A 1 is a strong wave, a 0 a weak one. Noise also changes heights, so ASK is the easiest to disturb.', rule: 'amplitude' },
  fsk: { name: 'FSK', step: 'FSK: change the speed', why: 'Frequency shift keying. A 1 turns twice as fast as a 0. Noise rarely changes a speed, but two frequencies need more bandwidth.', rule: 'frequency' },
  psk: { name: 'PSK', step: 'PSK: change the start', why: 'Phase shift keying. A 1 starts upwards and a 0 downwards, half a turn apart. Height and speed never change.', rule: 'phase' },
  qpsk: { name: 'QPSK', step: 'QPSK: two bits at a time', why: 'Four starting points, a quarter of a turn apart. Each one names two bits, so half as many symbols carry the same bits.', rule: 'phase' },
}
type Shape = { kind: 'ask' | 'psk' | 'qam'; m: number }
const shapeName = ({ kind, m }: Shape) => (kind === 'psk' && m === 4 ? 'QPSK' : kind === 'psk' && m === 2 ? 'BPSK' : `${m}-${kind.toUpperCase()}`)
const FIELD = { label: '', min: -1.45, max: 1.45, ticks: [] as number[] }
const at3 = (x: number) => +x.toFixed(3)
const between = (a: Star, b: Star) => Math.hypot(a.x - b.x, a.y - b.y)

export const carriers: Views = {
  /** The same bits on one wave, by height, by speed, by start. */
  keys: view<{ bits: string; turns?: number; tries?: string[]; only?: Key[] }>({
    controls: (d) => (d.tries ? [{ kind: 'text', key: 'bits', label: 'Your bits', tries: d.tries, max: 8 }] : []),
    make: (d, input) => {
      const bits = bitsOf(input.bits ?? d.bits)
      const turns = d.turns ?? 2
      const keys = (d.only ?? ['ask', 'fsk', 'psk', 'qpsk']).filter((k) => k !== 'qpsk' || bits.length % 2 === 0)
      const N = bits.length * 32
      const data = (): PlotPanel => signal('data', bits, [{ id: 'bits', points: curve(square(bits), 0, bits.length - 0.0001, bits.length * 20), tone: 'seen' }], { title: 'The bits', tall: 1.5 })
      const line = (id: string, f: (t: number) => number, pairs = false): PlotPanel => ({ ...signal('wave', bits, [{ id, points: curve(f, 0, bits.length - 0.0001, N), tone: 'now' }], { title: 'On the way', tall: 1.5 }), marks: bits.flatMap((_, i) => (pairs && i % 2 ? [] : [{ id: `b${i}`, axis: 'x' as const, at: i, label: pairs ? `${bits[i]}${bits[i + 1]}` : '', tone: 'seen' as const }])) })
      const n = net('Bits on a carrier wave')
      n.step('The bits', 'A flat voltage does not travel through air, and a telephone line or a radio band passes only some frequencies.', [data(), line('none', () => 0)])
      n.step('A carrier', 'A wave that fits the channel. It says nothing yet: every turn is the same. But it has a height, a speed and a start, and each can hold a bit.', [data(), line('carrier', sine(1, turns, 0))])
      for (const k of keys) n.step(KEYS[k].step, KEYS[k].why, [data(), line(k, keyed(bits, k, turns), k === 'qpsk')], { result: k === 'qpsk' ? `${bits.length / 2} symbols` : `${KEYS[k].rule} tells the bit` })
      return n.done()
    },
  }),
  /** A wave is a point; many points carry many bits; noise pushes a point into its neighbour's field. */
  points: view<{ kind: Shape['kind']; m: number; tries?: [Shape['kind'], number][]; baud: number; push?: number }>({
    controls: (d) => (d.tries ? [choice('shape', 'Constellation', d.tries.map(([kind, m]) => [`${kind}${m}`, shapeName({ kind, m })]), `${d.kind}${d.m}`)] : []),
    make: (d, input) => {
      const [, kind, count] = (input.shape ?? `${d.kind}${d.m}`).match(/^([a-z]+)(\d+)$/)!
      const shape: Shape = { kind: kind as Shape['kind'], m: Number(count) }
      const all = stars(shape.kind, shape.m)
      const w = Math.log2(shape.m)
      const small = shape.m <= 16
      const me = all.find((s) => s.x > 0.3 && s.y >= 0 && (shape.m <= 4 || s.x < 0.99 || shape.kind === 'psk')) ?? all.at(-1)!
      const near = all.filter((s) => s !== me).reduce((a, b) => (Math.hypot(b.x - me.x, b.y - me.y) < Math.hypot(a.x - me.x, a.y - me.y) - 1e-9 ? b : a))
      const amp = Math.hypot(me.x, me.y)
      const deg = Math.round((Math.atan2(me.y, me.x) * 180) / Math.PI)
      // The noise points at the neighbour. It is the same length for every constellation, so crowded ones fail.
      const push = d.push ?? 0.45
      const towards = (far: number) => ({ x: at3(me.x + ((near.x - me.x) / between(me, near)) * far), y: at3(me.y + ((near.y - me.y) / between(me, near)) * far) })
      const hit = towards(push)
      const got = nearest(all, hit.x, hit.y)
      const wrong = got !== me
      const field = (o: { all?: boolean; names?: boolean; hand?: boolean; lit?: Star[]; spot?: boolean }): PlotPanel => ({
        kind: 'plot', id: 'field', square: true, x: { ...FIELD }, y: { ...FIELD },
        lines: [{ id: 'h', points: [[-1.4, 0], [1.4, 0]], tone: 'seen' }, { id: 'v', points: [[0, -1.4], [0, 1.4]], tone: 'seen' }, ...(o.hand ? [{ id: 'hand', points: [[0, 0], [at3(me.x), at3(me.y)]] as Pt[], tone: 'now' as const }] : []), ...(o.spot ? [{ id: 'push', points: [[at3(me.x), at3(me.y)], [hit.x, hit.y]] as Pt[], tone: 'bad' as const }] : [])],
        points: [...all.filter((s) => o.all || s === me).map((s) => ({ id: s.bits, x: at3(s.x), y: at3(s.y), label: o.names && small ? s.bits : undefined, tone: o.lit?.includes(s) ? ('now' as const) : ('seen' as const) })), ...(o.spot ? [{ id: 'spot', ...hit, tone: 'bad' as const }] : [])],
      })
      const wave = (s: Star, id: string): PlotPanel => ({ kind: 'plot', id: 'wave', title: 'The wave it stands for', beside: true, x: { label: 'one symbol', min: 0, max: 2, ticks: [] }, y: { ...FIELD }, lines: [{ id: 'plain', points: curve(sine(1, 1, 0), 0, 2, 80), tone: 'seen', dash: true }, { id, points: curve(sine(Math.hypot(s.x, s.y), 1, (Math.atan2(s.y, s.x) * 180) / Math.PI), 0, 2, 80), tone: 'now' }] })
      const n = net('Points instead of waves')
      n.step('One wave, one point', `Distance from the middle is the height of the wave, here ${num(amp, 2)}. The angle is its phase, here ${deg}°. Dashed: a wave with phase 0.`, [field({ hand: true, lit: [me] }), wave(me, 'w1')])
      n.step(`${shape.m} points: ${shapeName(shape)}`, `The sender may use ${shape.m} different waves. The picture of all of them is the constellation. To name one of ${shape.m} takes ${many(w, 'bit')}.`, [field({ all: true, names: true, lit: [me] }), wave(me, 'w1')], { result: `${many(w, 'bit')} a symbol` })
      if (w > 1) n.step('Neighbours differ in one bit', small ? `${me.bits} and ${near.bits} stand side by side. If noise confuses them, only one bit is wrong. This order is called a Gray code.` : 'Points side by side have names that differ in one bit. If noise confuses them, only one bit is wrong. This is a Gray code.', [field({ all: true, names: true, lit: [me, near] }), wave(near, 'w2')])
      n.step(wrong ? 'Noise throws it over' : 'Noise moves the point', wrong ? 'The receiver takes the nearest point. The noise was longer than half the distance between two points, so it takes the wrong one.' : 'The receiver takes the nearest point. The noise was shorter than half the distance between two points, so it is still the right one.', [field({ all: true, lit: [got], spot: true }), wave({ ...me, ...hit }, 'w3'), formula([['g', T`\frac{\text{distance}}{2} = \now{${num(gap(all) / 2, 2)}} ${wrong ? '<' : '>'} \text{noise } ${num(push, 2)}`]])], { result: wrong ? 'read wrongly' : 'read rightly' })
      n.step('The bit rate', `${large(d.baud)} symbols a second, ${many(w, 'bit')} in each. Twice as many points give only one bit more.`, [field({ all: true, names: true }), wave(me, 'w1'), formula([['r', T`R = S \log_2 M`], ['v', d.baud >= 1e6 ? T`= ${num(d.baud / 1e6)}\ \text{M} \times ${w} = \now{${num((d.baud * w) / 1e6)}\ \text{M}}` : T`= ${num(d.baud)} \times ${w} = \now{${num(d.baud * w)}}`]])], { result: bps(d.baud * w) })
      return n.done()
    },
  }),
  /** Sample, round, write down. */
  pcm: view<{ fmax: number; rate?: number; bits: number; channels?: number; what: string }>({
    make: (d) => {
      const rate = d.rate ?? 2 * d.fmax
      const ch = d.channels ?? 1
      const [count, small] = [8, 2]
      const f = (t: number) => 0.62 * Math.sin((2 * Math.PI * (t + 0.35)) / 7.3) + 0.3 * Math.sin((2 * Math.PI * (t + 1.1)) / 3.1)
      const xs = Array.from({ length: count }, (_, i) => i + 0.5)
      const q = xs.map((x) => quantize(f(x), small))
      const plot = (k: number): PlotPanel => ({
        kind: 'plot', id: 'voice', x: { label: 'time', min: 0, max: count, ticks: [] }, y: { label: '', min: -1.15, max: 1.15, ticks: [] },
        lines: [{ id: 'v', points: curve(f, 0, count, 120), tone: k ? 'seen' : 'now' }, ...(k >= 2 ? xs.map((x, i) => ({ id: `e${i}`, points: [[x, at3(f(x))], [x, at3(q[i].value)]] as Pt[], tone: 'bad' as const })) : [])],
        points: k ? [...(k === 2 ? xs.map((x, i) => ({ id: `o${i}`, x, y: at3(f(x)), tone: 'seen' as const })) : []), ...xs.map((x, i) => ({ id: `s${i}`, x, y: at3(k >= 2 ? q[i].value : f(x)), tone: 'now' as const, label: k >= 3 ? q[i].step.toString(2).padStart(small, '0') : undefined }))] : [],
        marks: k >= 2 ? Array.from({ length: 2 ** small }, (_, i) => ({ id: `l${i}`, axis: 'y' as const, at: at3(((i + 0.5) / 2 ** small) * 2 - 1), label: '', tone: 'seen' as const })) : [],
      })
      const n = net('From sound to bits')
      n.step(`${d.what} is a curve`, `Its fastest part makes ${num(d.fmax)} turns a second. The curve has a value at every moment, far too many to send.`, [plot(0)])
      n.step('Look: sampling', `Two looks for each turn of the fastest part keep all of it. That is Nyquist again${rate > 2 * d.fmax ? `, and a little more is taken for safety: ${num(rate)} a second` : ''}.`, [plot(1), formula([['s', T`f_s ${rate > 2 * d.fmax ? T`\ge` : '='} \now{2 f_{\max}} = ${num(2 * d.fmax)}`]])])
      n.step('Round: quantising', `Each value goes to the middle of its strip. What lies between the grey point and the blue one is lost for ever: rounding noise. Drawn with ${2 ** small} levels, in truth there are ${num(2 ** d.bits)}.`, [plot(2)])
      n.step('Write: coding', `Each level has a number. Drawn with ${small} bits, in truth ${d.bits}.`, [plot(3), formula([['n', T`2^{${d.bits}} = ${num(2 ** d.bits)}\ \text{levels}`]])])
      n.step('The bit rate', `Samples a second times bits in a sample${ch > 1 ? `, for ${ch} channels` : ''}.`, [plot(3), formula([['r', T`R = f_s \times n${ch > 1 ? T` \times ${ch}` : ''}`], ['v', T`= ${num(rate)} \times ${d.bits}${ch > 1 ? T` \times ${ch}` : ''} = \now{${tex(bps(rate * d.bits * ch, 4))}}`]])], { result: bps(rate * d.bits * ch, 4) })
      return n.done()
    },
  }),
}
