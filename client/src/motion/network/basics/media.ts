/* Chapter 15, lesson 5: wires, light and radio, and the devices that only see signals. */
import { view, type Views } from '../../compiler/view.ts'
import { net, type PlotPanel, type TablePanel, type TimePanel } from '../picture.ts'
import { critical, curve, pair, PER_BIT, refract, relay, square, wear, type Pt } from '../rules/physical.ts'
import { bitsOf, signal } from './signals.ts'
import { choice, formula, many, num, time } from './shared.ts'

const T = String.raw
const C = 3e5 // km/s
const rad = (g: number) => (g * Math.PI) / 180
const at3 = (x: number) => +x.toFixed(3)
const signed = (x: number) => `${x < 0 ? '−' : '+'}${num(Math.abs(x), 2)}`

export const media: Views = {
  /** The same disturbance on a straight and on a twisted pair. */
  pair: view<{ volts: number; noise: number; far: number; source?: string }>({
    make: (d) => {
      const source = d.source ?? 'a motor'
      const flat = pair(d.volts, d.noise, d.far, false)
      const twist = pair(d.volts, d.noise, d.far, true)
      const clean = pair(d.volts, 0, d.far, false)
      const draw = (twisted: boolean, noisy: boolean): PlotPanel => {
        const w = (sign: number): Pt[] => (twisted ? curve((x) => sign * 0.5 * Math.cos(2 * Math.PI * x), 0, 4, 120) : [[0, sign * 0.5], [4, sign * 0.5]])
        return { kind: 'plot', id: 'wires', x: { label: 'along the cable', min: 0, max: 4, ticks: [] }, y: { label: '', min: -1, max: 1.7, ticks: [] }, lines: [{ id: twisted ? 'ta' : 'a', name: 'A', points: w(1), tone: 'now' }, { id: twisted ? 'tb' : 'b', name: 'B', points: w(-1), tone: 'done' }], points: noisy ? [{ id: 'motor', x: 2, y: 1.25, label: source, tone: 'bad' }] : [], marks: [] }
      }
      const table = (p?: typeof flat, lit = false): TablePanel => ({ kind: 'table', id: 'volts', cols: ['Volts', 'Sent', 'Added', 'Arrives'], rows: [
        { id: 'a', cells: ['Wire A', signed(d.volts), p ? signed(p.a - d.volts) : '', p ? signed(p.a) : ''], tones: [undefined, undefined, p && p !== clean ? 'bad' : undefined, undefined] },
        { id: 'b', cells: ['Wire B', signed(-d.volts), p ? signed(p.b + d.volts) : '', p ? signed(p.b) : ''], tones: [undefined, undefined, p && p !== clean ? 'bad' : undefined, undefined] },
        { id: 'd', cells: ['A − B', num(2 * d.volts), '', p ? num(p.a - p.b, 2) : ''], tone: lit ? (p && Math.abs(p.a - p.b - 2 * d.volts) > 1e-9 ? 'bad' : 'now') : undefined },
      ] })
      const n = net('Why the pair is twisted')
      n.step('Two wires, opposite volts', 'The signal goes on wire A and its mirror image on wire B. The receiver looks only at the difference.', [draw(false, false), table()], { result: `${num(2 * d.volts)} volts apart` })
      n.step(`${source[0].toUpperCase()}${source.slice(1)} beside a straight pair`, 'Wire A lies nearer to it than B, so A picks up more. The difference changes, and the receiver sees a wrong value.', [draw(false, true), table(flat, true)], { result: `${num(flat.a - flat.b, 2)} instead of ${num(2 * d.volts)}` })
      n.step('Twist the wires', 'Now each wire is the near one half of the time. Both pick up the same.', [draw(true, true), table(twist)])
      n.step('Subtract', 'What both have in common disappears in the difference. Only the signal is left.', [draw(true, true), table(twist, true), formula([['s', T`(s + \now{d}) - (-s + \now{d}) = 2s`]])], { result: `${num(twist.a - twist.b, 2)} volts, as sent` })
      return n.done()
    },
  }),
  /** Light at the wall of the glass: some leaves, or none. */
  fibre: view<{ n1: number; n2: number; deg: number; tries?: number[]; km?: number }>({
    controls: (d) => (d.tries ? [choice('deg', 'Angle', d.tries.map((x) => [String(x), `${x}°`]), String(d.deg))] : []),
    make: (d, input) => {
      const deg = input.deg ? Number(input.deg) : d.deg
      const c = critical(d.n1, d.n2)
      const km = d.km ?? 100
      const dir = (a: number, up: boolean): Pt => [at3(Math.sin(rad(a)) * 0.95), at3((up ? 1 : -1) * Math.cos(rad(a)) * 0.95)]
      const wall = (a: number, k: string, o: { back?: boolean; edge?: boolean } = {}): PlotPanel => {
        const [x, y] = dir(a, false)
        const r = refract(d.n1, d.n2, a)
        const ray = o.edge ? [{ id: `out${k}`, points: [[0, 0], [0.95, 0]] as Pt[], tone: 'bad' as const }] : o.back === undefined ? [] : r === undefined ? [{ id: `back${k}`, points: [[0, 0], [x, y]] as Pt[], tone: 'now' as const }] : [{ id: `out${k}`, points: [[0, 0], dir(r, true)] as Pt[], tone: 'bad' as const }]
        return { kind: 'plot', id: 'wall', title: 'At the wall', square: true, x: { label: '', min: -1.1, max: 1.1, ticks: [] }, y: { label: '', min: -1, max: 1, ticks: [] }, lines: [{ id: 'normal', points: [[0, -0.95], [0, 0.95]], tone: 'seen', dash: true }, { id: `in${k}`, points: [[-x, y], [0, 0]], tone: 'now' }, ...ray], marks: [{ id: 'edge', axis: 'y', at: 0, label: '' }], points: [] }
      }
      // A piece of the fibre: length 24, the glass from -1 to 1. Light starts in the middle.
      const along = (a: number, k: string, go: boolean): PlotPanel => {
        const r = refract(d.n1, d.n2, a)
        const reach = Math.tan(rad(a))
        const pts: Pt[] = [[0, 0]]
        let [x, y, up] = [0, 0, true]
        while (go && x < 24 && pts.length < 40) {
          const step = (up ? 1 - y : y + 1) * reach
          if (x + step >= 24) { pts.push([24, at3(y + ((up ? 1 : -1) * (24 - x)) / reach)]); break }
          x += step; y = up ? 1 : -1; pts.push([at3(x), y]); up = !up
          if (r !== undefined) break
        }
        const hit = pts.at(-1)!
        return { kind: 'plot', id: 'along', title: 'Along the fibre', beside: true, x: { label: '', min: 0, max: 24, ticks: [] }, y: { label: '', min: -2, max: 2, ticks: [] }, marks: [{ id: 'top', axis: 'y', at: 1, label: 'cladding' }, { id: 'low', axis: 'y', at: -1, label: '' }], lines: [{ id: `ray${k}`, points: go ? pts : [[0, 0]], tone: 'now' }, ...(go && r !== undefined ? [{ id: `leak${k}`, points: [hit, [at3(hit[0] + Math.min(2.5, Math.tan(rad(r)))), at3(1 + Math.min(1, 2.5 / Math.tan(rad(r))))]] as Pt[], tone: 'bad' as const }] : [])], points: [] }
      }
      const steep = Math.round(c / 2 / 5) * 5
      const out = refract(d.n1, d.n2, steep)!
      const n = net('Light stays in the glass')
      n.step('Glass in glass', `The core slows light ${d.n1} times, the cladding around it ${d.n2} times. These numbers are the refractive indices, and the core must have the larger one.`, [wall(steep, 's'), along(steep, 's', false), formula([['v', T`v = \frac{c}{n_1} = \frac{3 \times 10^8}{${d.n1}} = \now{${num(3 / d.n1, 2)} \times 10^8\ \text{m/s}}`]])])
      n.step(`Steep: ${steep}°`, `The angle is measured from the upright line. In the cladding the light bends away from that line, to ${num(out, 0)}°. It is lost.`, [wall(steep, 's', { back: false }), along(steep, 's', true), formula([['s', T`n_1 \sin\theta_1 = n_2 \sin\theta_2`]])], { result: 'light leaks out' })
      n.step('The angle where it stops', 'The flatter it comes, the more it bends. At one angle the light outside would run along the wall, at 90°. Its sine is 1.', [wall(c, 'c', { edge: true }), along(steep, 's', true), formula([['s', T`n_1 \sin\theta_c = n_2 \times 1`], ['c', T`\theta_c = \sin^{-1}\frac{${d.n2}}{${d.n1}} = \now{${num(c, 1)}^\circ}`]])], { result: `${num(c, 1)}°` })
      const stays = deg > c
      n.step(`${stays ? 'Flat enough' : 'Not flat enough'}: ${deg}°`, stays ? 'No angle outside fits any more. All the light is thrown back, again and again, with no loss at the wall.' : `${deg}° is below ${num(c, 1)}°. A part still leaves at every touch, and soon nothing is left.`, [wall(deg, 'f', { back: true }), along(deg, 'f', true), formula([['c', T`${deg}^\circ ${stays ? '>' : '<'} \now{${num(c, 1)}^\circ}`]])], { result: stays ? 'total internal reflection' : 'light leaks out' })
      if (stays) n.step(`${num(km)} km of fibre`, `Light in glass needs ${num((d.n1 * km * 1000) / C, 3)} ms for ${num(km)} km. Through empty space it would be ${num((km * 1000) / C, 3)} ms.`, [wall(deg, 'f', { back: true }), along(deg, 'f', true), formula([['t', T`t = \frac{n_1 d}{c} = \now{${num((d.n1 * km * 1000) / C, 3)}\ \text{ms}}`]])], { result: time((d.n1 * km * 1000) / C) })
      return n.done()
    },
  }),
  /** Up to a satellite and down again. */
  sky: view<{ orbit: string; tries?: string[] }>({
    controls: (d) => (d.tries ? [choice('orbit', 'Orbit', d.tries.map((x) => [x, `${x}`]), d.orbit)] : []),
    make: (d, input) => {
      const orbit = input.orbit ?? d.orbit
      const [km, why] = ({ GEO: [36000, 'One round takes a day, so the satellite stands still over one place. Three of them see almost the whole Earth.'], MEO: [20000, 'One round takes about 12 hours. Navigation satellites fly here.'], LEO: [600, 'One round takes about 97 minutes. A satellite is soon out of sight, so thousands take turns.'] } as Record<string, [number, string]>)[orbit]
      const hop = (km / C) * 1000
      const at = (k: number) => +(k * hop).toFixed(3)
      const panel = (k: number): TimePanel => ({ kind: 'time', id: 'time', unit: 'ms', span: at(4.15), now: at(k), lanes: [{ id: 'a', name: 'A', x: 0 }, { id: 's', name: orbit, x: 1 }, { id: 'b', name: 'B', x: 2 }], sends: [['a', 's'], ['s', 'b'], ['b', 's'], ['s', 'a']].map(([from, to], i) => ({ id: `h${i}`, from, to, at: at(i), tt: 0, tp: at(1), name: i < 2 ? 'question' : 'answer', tone: i === k - 1 ? ('now' as const) : ('done' as const) })) })
      const ms = (k: number) => num(k * hop, 1)
      const eq = Number.isInteger(hop) ? '=' : T`\approx`
      const n = net('Up and down again')
      n.step(`${orbit}: about ${num(km)} km up`, why, [panel(0)])
      n.step('Up', 'Through space a signal has the full speed of light, 300000 km a second.', [panel(1), formula([['u', T`\frac{${num(km)}}{300000} ${eq} \now{${ms(1)}\ \text{ms}}`]])], { result: `${ms(1)} ms` })
      n.step('And down', 'The satellite sends it on, on another frequency. One way is two of these crossings.', [panel(2), formula([['u', T`2 \times ${ms(1)} ${eq} \now{${ms(2)}\ \text{ms}}`]])], { result: `${ms(2)} ms one way` })
      n.step('The answer comes the same way', `Question and answer cross four times. ${km > 30000 ? 'No faster link and no faster server makes this shorter.' : 'On the ground it goes on through fibre.'}`, [panel(4), formula([['u', T`4 \times ${ms(1)} ${eq} \now{${ms(4)}\ \text{ms}}`]])], { result: `${ms(4)} ms round trip` })
      return n.done()
    },
  }),
  /** A table that is filled row by row, and a question it answers. */
  compare: view<{ cols: string[]; rows: { cells: string[]; name: string; why: string }[]; ask?: { name: string; why: string; row: number; result: string } }>({
    make: (d) => {
      const table = (k: number, pick?: number): TablePanel => ({ kind: 'table', id: 'media', cols: d.cols, rows: d.rows.map((r, i) => ({ id: `r${i}`, cells: r.cells.map((c, j) => (j && i > k ? '' : c)), tone: pick === undefined ? (i === k ? 'now' : undefined) : i === pick ? 'now' : undefined })) })
      const n = net('Media side by side')
      d.rows.forEach((r, i) => n.step(r.name, r.why, [table(i)]))
      if (d.ask) n.step(d.ask.name, d.ask.why, [table(d.rows.length, d.ask.row)], { result: d.ask.result })
      return n.done()
    },
  }),
  /** The same tired signal through amplifiers and through repeaters. */
  repair: view<{ bits: string; hops: number; spread: number; seed: number }>({
    make: (d) => {
      const bits = bitsOf(d.bits)
      const run = relay(bits, d.hops, d.spread, d.seed)
      const start = wear(bits, {})
      const pts = (s: number[]): Pt[] => s.map((v, i): Pt => [+((i + 0.5) / PER_BIT).toFixed(4), +Math.max(-1.9, Math.min(1.9, v)).toFixed(3)])
      const wrong = (b: number[]) => b.filter((x, i) => x !== bits[i]).length
      const draw = (id: string, title: string, s: number[], bad: boolean) => signal(id, bits, [{ id: 'sent', points: curve(square(bits), 0, bits.length - 0.0001, bits.length * 20), tone: 'seen', dash: true }, { id: 'l', points: pts(s), tone: bad ? 'bad' : 'now' }], { title, beside: id === 'rep', tall: 2 })
      const show = (k: number) => {
        const h = k ? run[k - 1] : undefined
        const lost = h ? wrong(h.ampBits) : 0
        return [draw('amp', 'Amplifiers', h?.amp ?? start, lost > 0), draw('rep', 'Repeaters', h?.rep ?? start, !!h && wrong(h.repBits) > 0), { kind: 'table', id: 'count', cols: ['After', 'Amplifiers', 'Repeaters'], rows: run.map((r, i) => ({ id: `h${i}`, cells: [many(i + 1, 'stretch').replace('stretchs', 'stretches'), i < k ? `${wrong(r.ampBits)} wrong` : '', i < k ? `${wrong(r.repBits)} wrong` : ''], tone: i === k - 1 ? ('now' as const) : undefined, tones: i < k ? [undefined, wrong(r.ampBits) ? ('bad' as const) : undefined, wrong(r.repBits) ? ('bad' as const) : undefined] : undefined })) } satisfies TablePanel]
      }
      const n = net('Repeater or amplifier?')
      n.step('Two equal lines', 'Both lines carry the same bits. Each stretch of cable halves the signal and adds noise. At the end of a stretch stands a box.', show(0))
      n.step('After one stretch', 'The amplifier makes the signal as high as before, and the noise with it. The repeater reads each bit and writes it anew.', show(1))
      for (let k = 2; k < d.hops; k++) n.step(`After ${k} stretches`, k === 2 ? 'The amplifier passes on the old noise and adds new. The repeater starts clean each time.' : 'The noise on the amplified line grows with every stretch.', show(k))
      const last = run.at(-1)!
      const [a, b] = [wrong(last.ampBits), wrong(last.repBits)]
      n.step(`After ${d.hops} stretches`, `${a ? `The noise of all stretches has piled up behind the amplifiers: ${many(a, 'bit')} wrong.` : 'Noise piles up behind the amplifiers, but no value has crossed the middle yet.'} ${b ? 'A repeater that reads a bit wrongly writes it wrongly, clean and strong. The next one cannot know.' : 'The repeaters read every bit rightly.'}`, show(d.hops), { result: b ? 'a wrong bit stays wrong' : a ? 'repeat bits, do not amplify noise' : 'no bit wrong yet' })
      return n.done()
    },
  }),
}
