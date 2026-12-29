/* How long a disk takes: the arm moves, the platter turns, the sector passes. */
import { view, type Views } from '../../compiler/view.ts'
import type { LaneBar, Panel } from '../../network/picture.ts'
import { count, formula, now, s, tidy } from '../memory/say.ts'
import { computer, type PhotoMark, type Tone } from '../picture.ts'
import { access, fileTime, tour, turn, waitFor } from '../rules/disk.ts'
import { drive, radius, track, under } from './drive.ts'

const t = (v: number) => tidy(v, 3)
/** Seek, wait and read on one clock. */
const clock = (parts: [string, number][], span: number, k: number, unit = 'ms'): Panel => {
  let at = 0
  const bars: LaneBar[] = parts.slice(0, k).map(([, d], i) => { const from = at; at += d; return { id: `b${i}`, row: `r${i}`, from, to: at, name: `${t(d)} ${unit}`, short: String(t(d)), tone: now(i === k - 1, 'done') } })
  return { id: 'l', kind: 'lanes', beside: true, span, unit, rows: parts.map(([name], i) => ({ id: `r${i}`, name })), bars }
}

export const time: Views = {
  /** A bag on an airport belt: walk there, wait for it, lift it. */
  belt: view<{ at: number }>({
    controls: (d) => [{ kind: 'choice', key: 'at', label: 'When you arrive, your bag is', options: [['180', 'far away'], ['270', 'soon here'], ['225', 'on its way'], ['45', 'just gone past']], value: String(d.at) }],
    make: (_, input) => {
      const at = Number(input.at) % 360
      // The bag stands at the top of its picture, and the belt turns clockwise. You stand at the lower end: 180 degrees.
      const start = at === 180 ? 0 : at === 270 ? 120 : at === 225 ? 60 : 225
      const left = (180 - start + 360) % 360
      const MIDDLE: [number, number] = [6.5, 5.1]
      const p = (by: number, marks: PhotoMark[]): Panel => ({ id: 'x', kind: 'photo', src: 'memory/belt', size: [13, 10.2], max: 380, over: [{ id: 'bags', src: 'memory/belt-bags', spin: { by, about: MIDDLE } }], marks })
      const you: PhotoMark = { id: 'you', shape: 'name', label: 'you', labelAt: [6.5, 9.95], tone: 'now' }
      const wait = tidy(left / 360 * 60, 0)
      const c = computer('Your bag on the belt')
      c.step('You walk to the belt: 20 seconds', 'Meanwhile the belt turns and does not wait for you. Where your orange bag is when you arrive is pure chance.', [p(start - 60, [you]), clock([['Walk', 20], ['Wait', wait], ['Lift', 2]], 82, 1, 's')])
      c.step(`You wait: ${wait} seconds`, 'One round takes a minute. You cannot do anything to make it faster. Sometimes the bag comes at once, sometimes it has just gone past.', [p(start + left, [you]), clock([['Walk', 20], ['Wait', wait], ['Lift', 2]], 82, 2, 's')], { result: 'On average half a round: 30 seconds' })
      c.step('You lift it: 2 seconds', 'What you came for takes the least time of all.', [p(start + left, [you]), clock([['Walk', 20], ['Wait', wait], ['Lift', 2]], 82, 3, 's')], { result: `${22 + wait} seconds in all` })
      return c.done()
    },
  }),
  /** One access: seek, half a turn, transfer. */
  spin: view<{ rpm: number; seek: number; sectors: number; bytes: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'rpm', label: 'Turns in a minute', options: [['3600', '3600'], ['6000', '6000'], ['7200', '7200'], ['15000', '15,000']], value: String(d.rpm) },
      { kind: 'number', key: 'seek', label: 'Seek, ms', min: 1, max: 12, value: d.seek },
    ],
    make: (d, input) => {
      const [rpm, seek] = [Number(input.rpm), Number(input.seek)]
      const a = access(rpm, seek, d.sectors)
      const one = turn(rpm)
      const [r0, r1] = [radius(0.05), radius(0.8)]
      const w = 14
      // The platter turns on while the arm moves; whole turns are left out of the picture.
      const went = ((seek / one) * 360) % 360
      const begin = under(r1, went) + 180
      const parts: [string, number][] = [['Seek', a.seek], ['Wait', a.wait], ['Read', a.read]]
      const span = 12 + 8.4 + 0.6
      const p = (r: number, turned: number, tone: Tone) => drive(r, [track('t', r1), track('s', r1, { arc: [begin, begin + w], turned, tone, fill: true, wide: 0.2 })])
      const c = computer('One access to a disk')
      c.step('The head stands somewhere outside', 'We want the marked sector on an inner track. The platter turns all the time, counter-clockwise here.', [p(r0, 0, 'seen'), clock(parts, span, 0)])
      c.step(`Seek: the arm moves, ${t(seek)} ms`, 'It swings to the right track and has to come to rest there. Meanwhile the platter turns on.', [p(r1, went, 'seen'), clock(parts, span, 1)])
      c.step(`Wait: half a turn, ${t(a.wait)} ms`, 'Now the arm stands still. The sector may be right behind the head or right in front of it, so on average it is half a turn away.', [p(r1, went + 180, 'now'), clock(parts, span, 2), formula(String.raw`\frac{1}{2} \times \frac{60000}{${rpm}} = \now{${t(a.wait)}}\ \text{ms}`)])
      c.step(`Read: the sector passes, ${t(a.read)} ms`, `There are ${d.sectors} sectors on the track, so one takes a small part of a turn. The picture shows it much wider.`, [p(r1, went + 180 + w, 'done'), clock(parts, span, 3), formula(String.raw`\frac{${t(one)}}{${d.sectors}} = \now{${t(a.read)}}\ \text{ms}`)])
      c.step('Add the three', 'Nearly all of the time is spent before the first byte arrives.', [p(r1, went + 180 + w, 'done'), clock(parts, span, 4), formula(String.raw`${t(a.seek)} + ${t(a.wait)} + ${t(a.read)} = \now{${t(a.seek + a.wait + a.read)}}\ \text{ms}`)], { result: `${t(a.seek + a.wait + a.read)} ms for ${d.bytes} bytes` })
      return c.done()
    },
  }),
  /** The exact wait, when it is known where the head stands. */
  exact: view<{ rpm: number; sectors: number; over: number; want: number; seek: number; take?: number }>({
    controls: (d) => [{ kind: 'number', key: 'want', label: 'Wanted sector', min: 1, max: d.sectors, value: d.want }],
    make: (d, input) => {
      const want = Number(input.want)
      const n = d.sectors
      const w = 360 / n
      const take = d.take ?? 1
      // Sectors are numbered from 1; `over` is the sector whose end stands under the head when the arm sets out.
      const x = waitFor(d.rpm, n, d.over, want - 1, d.seek)
      const [r0, r1] = [radius(0.95), radius(0.1)]
      const zero = under(r1, 0) - d.over * w
      const deg = (ms: number) => (ms / x.one) * w
      const marks = (turned: number, tone: Tone): PhotoMark[] => [
        ...Array.from({ length: n }, (_, i) => i).filter((i) => i !== want - 1).map((i) => track(`s${i}`, r1, { arc: [zero + i * w + 1.2, zero + (i + 1) * w - 1.2], turned, wide: 0.16 })),
        track('want', r1, { arc: [zero + (want - 1) * w + 1.2, zero + want * w - 1.2], turned, wide: 0.2, tone, fill: true, label: String(want) }),
      ]
      const parts: [string, number][] = [['Seek', d.seek], ['Wait', x.wait], ['Read', x.one * take]]
      const span = d.seek + x.one * (n + take)
      const here = Math.floor(x.arrived + 1e-9)
      const c = computer('Not the average, but this very case')
      c.step(`The head has just passed sector ${d.over}`, `${n} sectors on a track, and one turn takes ${t(turn(d.rpm))} ms. So one sector passes in ${t(x.one)} ms.`, [drive(r0, marks(0, 'seen')), clock(parts, span, 0), formula(String.raw`\frac{${t(turn(d.rpm))}}{${n}} = \now{${t(x.one)}}\ \text{ms}`)])
      c.step(`Seek: ${t(d.seek)} ms`, `In this time ${t(d.seek / x.one)} sectors pass. When the arm arrives, the end of sector ${here === 0 ? n : here} is under the head.`, [drive(r1, marks(deg(d.seek), 'seen')), clock(parts, span, 1), formula(String.raw`${t(d.seek)} \div ${t(x.one)} = \now{${t(d.seek / x.one)}}\ \text{sectors}`)])
      c.step(`Wait: ${t(x.wait / x.one)} sectors`, `They pass before sector ${want} begins. Count them on the ring.`, [drive(r1, marks(deg(d.seek + x.wait), 'now')), clock(parts, span, 2), formula(String.raw`${t(x.wait / x.one)} \times ${t(x.one)} = \now{${t(x.wait)}}\ \text{ms}`)])
      c.step(`Read ${s(take, 'sector')}`, 'And add the three times.', [drive(r1, marks(deg(d.seek + x.wait + x.one * take), 'done')), clock(parts, span, 3), formula(String.raw`${t(d.seek)} + ${t(x.wait)} + ${t(x.one * take)} = \now{${t(d.seek + x.wait + x.one * take)}}\ \text{ms}`)], { result: `${t(d.seek + x.wait + x.one * take)} ms` })
      return c.done()
    },
  }),
  /** Many sectors: all over the disk, or in a row. */
  file: view<{ n: number; rpm: number; seek: number; sectors: number; way?: 'far' | 'row' }>({
    controls: (d) => [
      { kind: 'choice', key: 'way', label: 'The sectors stand', options: [['far', 'anywhere'], ['row', 'in a row']], value: d.way ?? 'far' },
      { kind: 'number', key: 'n', label: 'Sectors', min: d.n / 4, max: d.n * 2, step: d.n / 4, value: d.n },
    ],
    make: (d, input) => {
      const far = input.way === 'far'
      const n = Number(input.n)
      const a = access(d.rpm, d.seek, d.sectors)
      const r = radius(0.4)
      const spots = Array.from({ length: 9 }, (_, i): PhotoMark => track(`f${i}`, radius((i * 0.37) % 1), { arc: [i * 137, i * 137 + 11], tone: 'now', fill: true, wide: 0.17 }))
      const row = [track('f0', r, { arc: [under(r, 0), under(r, 0) + 200], tone: 'now', fill: true, wide: 0.17 })]
      const all = [fileTime(n, d.rpm, d.seek, d.sectors, true), fileTime(n, d.rpm, d.seek, d.sectors, false)]
      const line = (k: number): Panel => ({ id: 'l', kind: 'line', beside: true, max: all[0], rows: [{ id: 'a', name: 'Anywhere', bars: far ? (k ? [{ id: 'a', from: 0, to: all[0], label: `${t(all[0] / 1000)} s`, tag: '', tone: 'now' }] : []) : k > 1 ? [{ id: 'a', from: 0, to: all[0], label: `${t(all[0] / 1000)} s`, tag: '', tone: 'seen' }] : [] }, { id: 'b', name: 'In a row', bars: far ? (k > 1 ? [{ id: 'b', from: 0, to: all[1], label: `${t(all[1] / 1000)} s`, tag: '', tone: 'seen' }] : []) : k ? [{ id: 'b', from: 0, to: all[1], label: `${t(all[1] / 1000)} s`, tag: '', tone: 'now' }] : [] }] })
      const c = computer('A whole file')
      const each = t(a.seek + a.wait + a.read)
      c.step(far ? 'The sectors lie anywhere' : 'The sectors stand behind each other', far ? 'After each sector the arm has to move again, and then the disk has to bring the next one round.' : 'After the first sector the next one is already coming. The arm moves once, and the disk brings one sector after the other.', [drive(r, far ? spots : row), line(0)])
      c.step(far ? 'Every sector pays the full price' : 'Seek and wait are paid once', far ? 'Seek, half a turn and transfer, all three for each of them.' : 'Only the transfer is paid for every sector. The short step to the next track is not counted here.', [drive(r, far ? spots : row), line(0), formula(far ? String.raw`${t(a.seek)} + ${t(a.wait)} + ${t(a.read)} = \now{${each}}\ \text{ms}` : String.raw`${t(a.seek)} + ${t(a.wait)} = \now{${t(a.seek + a.wait)}}\ \text{ms once}`)])
      c.step(`${count(n)} sectors`, far ? 'The number of sectors multiplies everything.' : `${count(n)} times the transfer, and once the rest.`, [drive(r, far ? spots : row), line(1), formula(far ? String.raw`${n} \times ${each} = \now{${t(all[0])}}\ \text{ms}` : String.raw`${t(a.seek + a.wait)} + ${n} \times ${t(a.read)} = \now{${t(all[1])}}\ \text{ms}`)], { result: `${t((far ? all[0] : all[1]) / 1000)} seconds` })
      c.step('Beside the other way', 'The same bytes from the same disk. Only the places differ.', [drive(r, far ? spots : row), line(2)], { result: `${t(all[0] / 1000)} s against ${t(all[1] / 1000)} s` })
      return c.done()
    },
  }),
  /** The arm visits tracks in a given order. */
  tour: view<{ start: number; stops: number[]; step: number; each: number; rpm: number; sectors: number; max: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'order', label: 'Order', options: [['given', d.stops.join(', ')], ['up', [...d.stops].sort((a, b) => a - b).join(', ')]] },
      { kind: 'number', key: 'each', label: 'Sectors on each track', min: 1, max: 20, value: d.each },
    ],
    make: (d, input) => {
      const stops = input.order === 'up' ? [...d.stops].sort((a, b) => a - b) : d.stops
      const each = Number(input.each)
      const moves = tour(d.start, stops)
      const a = access(d.rpm, 0, d.sectors)
      const read = each * (a.wait + a.read)
      const pts: [number, number][] = [[0, d.start]]
      let at = 0
      stops.forEach((y, i) => { at += moves[i] * d.step; pts.push([at, y]); at += read; pts.push([at, y]) })
      const plot = (k: number): Panel => ({ id: 'p', kind: 'plot', x: { label: 'time, ms', min: 0, max: Math.ceil(at / 10) * 10 }, y: { label: 'track', min: 0, max: d.max }, lines: [{ id: 'l', points: pts.slice(0, k * 2 + 1), tone: 'now' }], points: stops.slice(0, k).map((y, i) => ({ id: `s${i}`, x: pts[i * 2 + 1][0], y, label: String(y), tone: i === k - 1 ? 'now' : 'done' })) })
      const c = computer('From track to track')
      stops.forEach((y, i) => c.step(`To track ${y}: ${s(moves[i], 'track')}`, `The arm goes from ${i ? stops[i - 1] : d.start} to ${y}. Then ${s(each, 'sector')} ${each === 1 ? 'is' : 'are'} read there. Each has a place of its own on the track, so each waits half a turn.`, [plot(i + 1), formula(String.raw`${moves[i]} \times ${d.step} + ${each} \times ${t(a.wait + a.read)} = \now{${t(moves[i] * d.step + read)}}\ \text{ms}`)]))
      const sum = moves.reduce((x, y) => x + y, 0)
      c.step('All moves, all sectors', 'The arm’s moves add up, and the reading is the same on every track.', [plot(stops.length), formula(String.raw`(${moves.join(' + ')}) \times ${d.step} = ${t(sum * d.step)}`, String.raw`${stops.length * each} \times ${t(a.wait + a.read)} = ${t(stops.length * read)}`, String.raw`T = \now{${t(at)}}\ \text{ms}`)], { result: `${t(at)} ms` })
      return c.done()
    },
  }),
}
