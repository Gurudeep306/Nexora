/* Where data stands on a disk: surfaces, cylinders, tracks, sectors, and the number of a sector. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { count, formula, now, s, size, tidy } from '../memory/say.ts'
import { computer, type PhotoMark, type Tone } from '../picture.ts'
import { capacity, numberOf, perTrack, placeOf } from '../rules/disk.ts'
import { lines } from '../rules/memory.ts'
import { drive, IN, OUT, radius, track, under } from './drive.ts'

/** The gaps between the songs of the record in the picture, and its middle. */
const [GAPS, MIDDLE] = [[5.02, 4.35, 3.7, 3.05, 2.4, 1.95], [6.2, 6.3] as [number, number]]
const ring = (id: string, a: number, b: number, tone?: Tone, fill = false): PhotoMark => ({ id, shape: 'ring', c: MIDDLE, r: [b, a], tone, fill })
const bytes = (n: number) => { const u = Math.min(4, Math.floor(Math.log2(n) / 10)); return `${tidy(n / 2 ** (10 * u), 2)} ${['B', 'KB', 'MB', 'GB', 'TB'][u]}` }
const tex = (t: string) => t.replace(/(\d+(?:\.\d+)?) ([KMGT]?B)\b/g, '$1\\text{ $2}')

export const places: Views = {
  /** A record player: a song is a ring, and the arm finds it. */
  record: view<{ song: number }>({
    controls: (d) => [{ kind: 'number', key: 'song', label: 'Song', min: 1, max: 5, value: d.song }],
    make: (_, input) => {
      const k = Number(input.song)
      const p = (marks: PhotoMark[]): Panel => ({ id: 'x', kind: 'photo', src: 'memory/record', size: [16, 12.6], max: 380, marks })
      const [a, b] = [GAPS[k - 1], GAPS[k]]
      const c = computer('Find a song on a record')
      c.step('Five songs, five rings', 'The music stands in a groove that runs round and round. A thin smooth gap separates the songs.', [p(GAPS.slice(0, 5).map((g, i) => ring(`s${i}`, g, GAPS[i + 1])))])
      c.step(`Song ${k}: the arm goes across`, 'You lift the arm and move it over the right ring. This is the only movement you have to make.', [p([ring('one', a, b, 'now', true)])])
      c.step('Then the record brings the music', 'The arm stands still now, and the record turns under it. Whatever stands on this circle comes past by itself.', [p([ring('one', a - 0.02, a - 0.16, 'now'), { id: 'n', shape: 'name', label: 'the needle waits here', labelAt: [9.3, 8.6] }])], { result: 'Two movements: across and round' })
      return c.done()
    },
  }),
  /** Platters pulled apart: surfaces, heads, a cylinder. */
  stack: view({
    controls: () => [{ kind: 'choice', key: 'track', label: 'Arm', options: [['0', 'outside'], ['1', 'in the middle'], ['2', 'inside']] }],
    make: (_, input) => {
      const p = (marks: PhotoMark[]): Panel => ({ id: 'x', kind: 'photo', src: `memory/stack-${input.track}`, size: [15, 10.5], max: 420, marks })
      const c = computer('Platters, heads, cylinders')
      c.step('4 platters, 8 surfaces', 'The platters turn together on one axle. Both sides of each are coated, so the number of surfaces is twice the number of platters.', [p([{ id: 'top', shape: 'name', label: 'surface 0', labelAt: [3.2, 1.55], tone: 'now' }, { id: 'under', shape: 'name', label: 'surface 1, below', labelAt: [3.2, 4.0] }])], { result: '4 × 2 = 8 surfaces' })
      c.step('One comb of arms', 'Every surface has a head of its own. But all arms hang on the same axis, so they can only move together.', [p([{ id: 'comb', shape: 'box', at: [6.6, 3.3, 5.6, 6.3], tone: 'now', label: '8 heads, one movement', labelAt: [9.6, 3.0] }])])
      c.step('The lit circles: one cylinder', 'Where the arm stands now, every head has its own track under it. These 8 tracks can be read without moving the arm. Together they are called a cylinder.', [p([{ id: 'cyl', shape: 'name', label: 'one cylinder: 8 tracks', labelAt: [6.2, 9.9], tone: 'now' }])], { result: 'As many cylinders as tracks on one surface' })
      return c.done()
    },
  }),
  /** Multiplied up from one sector. */
  capacity: view<{ surfaces: number; tracks: number; sectors: number; bytes: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'surfaces', label: 'Surfaces', options: [d.surfaces / 2, d.surfaces, d.surfaces * 2].map((v) => [String(v), String(v)]), value: String(d.surfaces) },
      { kind: 'choice', key: 'sectors', label: 'Sectors in a track', options: [d.sectors / 2, d.sectors, d.sectors * 2].map((v) => [String(v), String(v)]), value: String(d.sectors) },
    ],
    make: (d, input) => {
      const x = { ...d, surfaces: Number(input.surfaces), sectors: Number(input.sectors) }
      const r = radius(0.35)
      const at = under(r, 0)
      const [h, t, k, b] = [lines(x.surfaces), lines(x.tracks), lines(x.sectors), lines(x.bytes)]
      const table = (n: number): Panel => ({ id: 't', kind: 'table', beside: true, cols: ['', 'How many', 'Holds'], rows: [
        ['One sector', '1', bytes(x.bytes)], ['One track', `${x.sectors} sectors`, bytes(x.sectors * x.bytes)], ['One surface', `${x.tracks} tracks`, bytes(x.tracks * x.sectors * x.bytes)], ['The disk', `${x.surfaces} surfaces`, bytes(capacity(x))],
      ].map((row, i) => ({ id: `r${i}`, cells: i < n ? row : [row[0], '', ''], tone: now(i === n - 1) })) })
      const c = computer('How much fits on it?')
      c.step(`One sector: ${bytes(x.bytes)}`, 'The smallest piece that a disk reads or writes. It is drawn much wider than it is.', [drive(r, [track('t', r, { tone: undefined }), track('s', r, { arc: [at, at + 12], tone: 'now', fill: true, wide: 0.2 })]), table(1)])
      c.step(`One track: ${x.sectors} sectors`, 'A full circle on one surface.', [drive(r, [track('t', r, { tone: 'now', wide: 0.16 })]), table(2), formula(tex(String.raw`${x.sectors} \times ${bytes(x.bytes)} = \now{${bytes(x.sectors * x.bytes)}}`))])
      c.step(`One surface: ${x.tracks} tracks`, 'The tracks lie inside each other. There are as many of them as there are cylinders.', [drive(r, [{ ...track('t', (OUT + IN) / 2, { tone: 'now', wide: (OUT - IN) / 2 }), fill: true }]), table(3), formula(tex(String.raw`${x.tracks} \times ${bytes(x.sectors * x.bytes)} = \now{${bytes(x.tracks * x.sectors * x.bytes)}}`))])
      c.step(`${x.surfaces} surfaces`, 'The other surfaces lie below this one and are built alike.', [drive(r, [track('t', (OUT + IN) / 2, { tone: 'done', wide: (OUT - IN) / 2 })]), table(4), formula(String.raw`2^{${h}} \times 2^{${t}} \times 2^{${k}} \times 2^{${b}} = \now{2^{${h + t + k + b}}}`)], { result: bytes(capacity(x)) })
      c.step('Bits that name a sector', 'Surface, track and sector: each needs its own bits. The byte inside the sector is not asked for.', [drive(r, [track('t', r), track('s', r, { arc: [at, at + 12], tone: 'now', fill: true, wide: 0.2 })]), table(5), formula(String.raw`${h} + ${t} + ${k} = \now{${h + t + k}}\ \text{bits}`)], { result: `${h + t + k} bits for ${count(x.surfaces * x.tracks * x.sectors)} sectors` })
      return c.done()
    },
  }),
  /** The same density everywhere, or the same number of bits on every track. */
  density: view<{ tracks: number; inner: number; unit: string; way?: 'cav' | 'clv' }>({
    controls: (d) => [
      { kind: 'choice', key: 'way', label: 'Turning', options: [['cav', 'always equally fast'], ['clv', 'slower outside']], value: d.way ?? 'cav' },
      { kind: 'number', key: 'tracks', label: 'Tracks', min: 2, max: 8, value: d.tracks },
    ],
    make: (d, input) => {
      const n = Number(input.tracks)
      const clv = input.way === 'clv'
      const each = perTrack(n, d.inner, clv)
      const r = (i: number) => IN + ((OUT - IN) * i) / Math.max(1, n - 1)
      const total = each.reduce((a, b) => a + b, 0)
      const line = (k: number): Panel => ({ id: 'l', kind: 'line', beside: true, max: d.inner * n, rows: each.map((v, i) => ({ id: `r${i}`, name: `Track ${i + 1}`, bars: i < k ? [{ id: `b${i}`, from: 0, to: v, label: `${tidy(v)} ${d.unit}`, tag: '', tone: now(i === k - 1, 'done') }] : [] })) })
      const c = computer('What does an outer track hold?')
      const p = (k: number) => drive(r(Math.max(0, k - 1)), each.slice(0, k).map((_, i) => track(`t${i}`, r(i), { tone: i === k - 1 ? 'now' : 'done', wide: 0.07 })))
      c.step(`The innermost track: ${d.inner} ${d.unit}`, 'Here the bits stand as close together as the disk allows.', [p(1), line(1)])
      c.step(clv ? 'Twice as long, twice as many bits' : 'Twice as long, but not more bits', clv ? 'The bits stand equally close everywhere. So that they pass the head equally fast, the disk turns more slowly outside: constant linear velocity, CLV.' : 'The disk always turns equally fast: constant angular velocity, CAV. In one turn every track gives the same number of bits, so outside they stand further apart.', [p(Math.min(2, n)), line(Math.min(2, n))])
      c.step(`All ${n} tracks`, clv ? `The radii are 1, 2, 3, … times the first one, and so are the tracks.` : 'Each holds as much as the innermost one.', [p(n), line(n), formula(clv ? String.raw`${d.inner} \times (1 + 2 + \dots + ${n}) = \now{${total}}\ \text{${d.unit}}` : String.raw`${n} \times ${d.inner} = \now{${total}}\ \text{${d.unit}}`)], { result: `${total} ${d.unit}` })
      return c.done()
    },
  }),
  /** Cylinder, surface, sector: which number is it? */
  number: view<{ surfaces: number; sectors: number; cylinders: number; at: [number, number, number] }>({
    controls: (d) => [
      { kind: 'number', key: 'c', label: 'Cylinder', min: 0, max: d.cylinders - 1, value: d.at[0] },
      { kind: 'number', key: 'h', label: 'Surface', min: 0, max: d.surfaces - 1, value: d.at[1] },
      { kind: 'number', key: 's', label: 'Sector', min: 0, max: d.sectors - 1, value: d.at[2] },
    ],
    make: (d, input) => {
      const [C, H, S] = [Number(input.c), Number(input.h), Number(input.s)]
      const r = radius(C / Math.max(1, d.cylinders - 1))
      const per = d.surfaces * d.sectors
      const n = numberOf([C, H, S], d)
      const w = 360 / Math.max(d.sectors, 24)
      const at = under(r, 0)
      const done: PhotoMark[] = C ? [{ ...track('before', (OUT + r + 0.12) / 2, { tone: 'done', wide: Math.max(0.06, (OUT - r - 0.12) / 2) }), fill: true }] : []
      const table = (k: number): Panel => ({ id: 't', kind: 'table', beside: true, cols: ['Already passed', 'Sectors'], rows: [
        [`${s(C, 'full cylinder')}`, `${C} × ${per} = ${count(C * per)}`], [`${s(H, 'full track')}`, `${H} × ${d.sectors} = ${count(H * d.sectors)}`], [s(S, 'sector'), String(S)], ['Together', count(n)],
      ].map((x, i) => ({ id: `r${i}`, cells: i < k ? x : ['', ''], tone: now(i === k - 1) })) })
      const c = computer('The number of a sector')
      c.step(`Cylinder ${C}: ${C} are full before it`, `The numbers run over all ${d.surfaces} surfaces of a cylinder before the arm moves. So each one holds ${d.surfaces} × ${d.sectors} = ${per} sectors.`, [drive(r, [...done, track('t', r, { tone: 'now' })]), table(1)])
      c.step(`Surface ${H}: ${H} full tracks`, 'The arm stands still. Only another head is switched on.', [drive(r, [...done, track('t', r, { tone: 'now' }), { id: 'h', shape: 'name', label: `head ${H}`, labelAt: [7.9, 9.4], tone: 'now' }]), table(2)])
      c.step(`Sector ${S}: ${s(S, 'sector')} on this track`, 'Counting begins at 0. So the number of a sector says how many stand before it.', [drive(r, [...done, track('t', r), track('s', r, { arc: [at, at + w], tone: 'now', fill: true, wide: 0.18 })]), table(3)])
      c.step('Add them up', 'Three products, from the large to the small.', [drive(r, [...done, track('t', r), track('s', r, { arc: [at, at + w], tone: 'now', fill: true, wide: 0.18 })]), table(4), formula(String.raw`(${C} \times ${d.surfaces} + ${H}) \times ${d.sectors} + ${S} = \now{${n}}`)], { result: `Sector number ${count(n)}` })
      return c.done()
    },
  }),
  /** And back: divide twice. */
  back: view<{ surfaces: number; sectors: number; n: number; max: number; step?: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Sector number', min: 0, max: d.max, step: d.step ?? 1, value: d.n }],
    make: (d, input) => {
      const n = Number(input.n)
      const [C, H, S] = placeOf(n, d)
      const t = Math.floor(n / d.sectors)
      const table = (k: number): Panel => ({ id: 't', kind: 'table', cols: ['Divide', 'Quotient', 'Remainder'], rows: [[`${n} ÷ ${d.sectors}`, `${t} tracks`, `sector ${S}`], [`${t} ÷ ${d.surfaces}`, `cylinder ${C}`, `surface ${H}`]].map((x, i) => ({ id: `r${i}`, cells: i < k ? x : ['', '', ''], tone: now(i === k - 1) })) })
      const c = computer('From the number to the place')
      c.step(`Divide by ${d.sectors}: sectors of a track`, 'The remainder is the sector. The quotient says how many full tracks lie before it.', [table(1), formula(String.raw`${n} = ${t} \times ${d.sectors} + \now{${S}}`)], { result: `Sector ${S}` })
      c.step(`Divide by ${d.surfaces}: surfaces of a cylinder`, 'Now the remainder is the surface and the quotient the cylinder.', [table(2), formula(String.raw`${t} = \now{${C}} \times ${d.surfaces} + \now{${H}}`)], { result: `Cylinder ${C}, surface ${H}, sector ${S}` })
      c.step('Check it by going back', 'The three products must give the number again.', [table(3), formula(String.raw`(${C} \times ${d.surfaces} + ${H}) \times ${d.sectors} + ${S} = \now{${n}}`)], { result: `<${C}, ${H}, ${S}>` })
      return c.done()
    },
  }),
  /** The last sector of a file that stands in a row. */
  last: view<{ surfaces: number; sectors: number; bytes: number; at: [number, number, number]; kb: number; step: number }>({
    controls: (d) => [{ kind: 'number', key: 'kb', label: 'File, KB', min: d.step, max: d.kb * 2, step: d.step, value: d.kb }],
    make: (d, input) => {
      const kb = Number(input.kb)
      const n = (kb * 1024) / d.bytes
      const per = d.surfaces * d.sectors
      const from = numberOf(d.at, d)
      const to = from + n - 1
      const end = placeOf(to, d)
      const base = d.at[0] * per
      const show = Math.min(6, end[0] - d.at[0] + 1)
      const max = Math.max(3, show) * per
      const line = (k: number): Panel => ({ id: 'l', kind: 'line', max, ticks: Array.from({ length: Math.max(3, show) }, (_, i) => ({ at: i * per, label: `cyl. ${d.at[0] + i}` })), rows: [{ id: 'f', name: 'the file', bars: k ? [{ id: 'f', from: from - base, to: Math.min(max, k > 1 ? to + 1 - base : from - base + per / 12), label: k > 1 ? size(n) + ' sectors' : '', tag: '', tone: 'now' as Tone }] : [] }] })
      const c = computer('Where does the file end?')
      c.step(`${count(kb)} KB are ${count(n)} sectors`, `A sector holds ${d.bytes} bytes.`, [line(0), formula(String.raw`\frac{${kb} \times 1024}{${d.bytes}} = \now{${n}}`)])
      c.step(`It begins at <${d.at.join(', ')}>`, 'Turn the first place into a number.', [line(1), formula(String.raw`(${d.at[0]} \times ${d.surfaces} + ${d.at[1]}) \times ${d.sectors} + ${d.at[2]} = \now{${from}}`)])
      c.step('The last one is one less than you think', 'The first sector counts too. So the last number is start plus sectors minus one.', [line(2), formula(String.raw`${from} + ${n} - 1 = \now{${to}}`)])
      c.step(`Cylinder ${end[0]}`, `One cylinder has ${per} sectors.`, [line(2), formula(String.raw`\left\lfloor \frac{${to}}{${per}} \right\rfloor = \now{${end[0]}}`)], { result: `The last sector is <${end.join(', ')}>` })
      return c.done()
    },
  }),
}
