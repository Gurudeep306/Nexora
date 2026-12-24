/* Medium access, chapter 4: the channel divided by time, by frequency and by code. The numbers come from ../rules/access.ts. */
import { motion } from '../../record.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { net, type Panel, type TimePanel } from '../picture.ts'
import { cdma, decode, fdm, tdm, walsh } from '../rules/access.ts'
import { and, given, num, tex } from './say.ts'
import { PACE } from './cable.ts'

const LETTERS = 'ABCDEFGH'
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0')

/* ----------------------------------------------------------- fixed slots */

interface Slots {
  hosts: number
  /** bits in a burst, Mbps, metres */
  bits: number
  rate: number
  length: number
  fixed?: boolean
}
function slots(d: Slots, input: Input) {
  const [hosts, bits, length] = [given(input, 'hosts', d.hosts), given(input, 'bits', d.bits), given(input, 'length', d.length)]
  const [tt, tp] = [bits / d.rate, length / PACE]
  const c = tdm(hosts, tt, tp)
  const each = bits / c.cycle
  const n = net('Fixed slots')
  // Four hosts are drawn at most: the first ones, spread over the cable.
  const drawn = Math.min(hosts, 4)
  const names = Array.from({ length: drawn }, (_, i) => LETTERS[i])
  const show = (now: number | undefined, who: number, lines: { id: string; tex: string }[], braces: TimePanel['braces'] = []): Panel[] => [
    {
      id: 'cable',
      kind: 'time',
      shared: true,
      span: drawn * c.slot + tp * 0.1,
      unit: 'µs',
      now,
      lanes: names.map((name, i) => ({ id: name, name, x: i, tone: i === who ? 'now' : undefined })),
      sends: names.flatMap((name, i) =>
        [names[0], names[drawn - 1]]
          .filter((to) => to !== name)
          .map((to) => {
            const way = (Math.abs(names.indexOf(to) - i) / (drawn - 1)) * tp
            return { id: `${name}${to}`, from: name, to, at: c.starts[i], tt, tp: way, tone: i === who ? ('now' as const) : ('seen' as const) }
          }),
      ),
      braces,
    },
    { id: 'sum', kind: 'formula', beside: true, lines },
  ]
  const slot = String.raw`\text{slot} = \frac{L}{R} + T_p = ${tex(tt)} + ${tex(tp)} = ${tex(c.slot)}\ \text{µs}`
  const burst = { id: 'tt', lane: names[0], from: 0, to: tt, label: 'L / R', side: 'left' as const }
  const tail = { id: 'tp', lane: names[0], from: tt, to: c.slot, label: 'Tp', side: 'left' as const }
  n.step('A sends in its slot', `Its burst of ${num(bits)} bits takes ${num(tt)} µs to push out at ${num(d.rate)} Mbps.`, show(tt, 0, [{ id: 'slot', tex: String.raw`\text{slot} = \now{\frac{L}{R}} + \dots` }], [{ ...burst, tone: 'now' }]))
  n.step('The slot is not over yet', `The last bit still travels to the far end: ${num(tp)} µs. If B started now, the two signals would meet on the cable.`, show(c.slot, 0, [{ id: 'slot', tex: slot.replace('+ T_p', String.raw`+ \now{T_p}`) }], [burst, { ...tail, tone: 'now' }]))
  n.step('Then the next host, and the next', `Each of the ${hosts} hosts gets one slot in a cycle, whether it has something to send or not.${hosts > drawn ? ` The first ${drawn} are drawn.` : ''}`, show(drawn * c.slot, drawn - 1, [{ id: 'slot', tex: slot }, { id: 'cycle', tex: String.raw`\text{cycle} = \now{${hosts}} \cdot ${tex(c.slot)} = ${tex(c.cycle)}\ \text{µs}` }], [burst, tail]))
  n.step('One host sends L bits in each cycle', 'So its rate is L divided by the cycle. The channel is used only for the first part of each slot.', show(undefined, -1, [{ id: 'slot', tex: slot }, { id: 'cycle', tex: String.raw`\text{cycle} = ${hosts} \cdot ${tex(c.slot)} = ${tex(c.cycle)}\ \text{µs}` }, { id: 'rate', tex: String.raw`\text{one host} = \frac{${tex(bits)}}{${tex(c.cycle)}} = \now{${tex(each)}\ \text{Mbps}}` }], [burst, tail]), { result: `${num(each)} Mbps for each host, channel used ${num(c.use * 100, 1)}% of the time` })
  return n.done()
}

/* --------------------------------------------------------- slots or bands */

interface Bands {
  /** Frames waiting at each host. */
  frames: number[]
  /** Time for one frame at the full rate. */
  tt: number
  tries?: number[][]
  unit?: string
}
function bands(d: Bands, input: Input) {
  const frames = input.frames ? input.frames.split(' ').map(Number) : d.frames
  if (frames.length !== d.frames.length || frames.some((k) => !Number.isInteger(k) || k < 0 || k > 3)) throw new Error(`Write ${d.frames.length} numbers from 0 to 3, one for each host: ${d.frames.join(' ')}`)
  const n = frames.length
  const unit = d.unit ?? 'ms'
  const names = frames.map((_, i) => LETTERS[i])
  const done = fdm(frames, d.tt)
  const end = Math.max(...done.slots, ...done.bands)
  const m = motion({ id: 'bands', eyebrow: 'Medium access', title: 'Slots or bands' })
  const S = m.timeline('slots', { title: 'Time slots: the full rate, one after another', lanes: ['channel'] })
  const F = m.timeline('bands', { title: `Frequency bands: 1/${n} of the rate, side by side`, lanes: names })
  S.bar('', 0, 0.001, { id: 's0', tone: 'muted' })
  const rounds = Math.max(...frames)
  frames.forEach((k, i) => k && F.bar(names[i], 0, 0.001, { id: `f${i}`, lane: i }))
  m.removeBlock('s0')
  delete S.s.spans!.s0
  for (let r = 0; r < rounds; r++) for (let i = 0; i < n; i++) S.bar(r < frames[i] ? names[i] : '–', (r * n + i) * d.tt, (r * n + i + 1) * d.tt, { id: `s${r}.${i}`, tone: 'muted' })
  const at = (t: number) => {
    S.clock(t)
    F.clock(t)
    frames.forEach((k, i) => k && F.extend(`f${i}`, Math.max(0.001, Math.min(t, done.bands[i]))))
    for (let r = 0; r < rounds; r++) for (let i = 0; i < n; i++) m.mark(`s${r}.${i}`, r >= frames[i] ? 'muted' : (r * n + i + 1) * d.tt <= t ? 'done' : 'base')
  }
  const wait = frames.map((k, i) => (k ? `${names[i]} has ${k}` : `${names[i]} has none`))
  at(0)
  m.step('The same frames, two ways', `${and(wait)}. One frame takes ${num(d.tt)} ${unit} at the full rate.`)
  at(n * d.tt)
  m.step(`After ${num(n * d.tt)} ${unit}`, `With slots, one full cycle has passed. With bands, every host has sent one frame at 1/${n} of the rate, so one frame took ${n} times as long.`)
  at(end)
  const idle = frames.some((k) => k < rounds)
  m.step(idle ? 'Silent hosts still cost' : 'Both are finished', idle ? 'A slot without a frame passes empty, and a band without a frame stays unused. Nobody else may take them.' : 'Everybody had something to send all the time. Then nothing is wasted by either way.', { result: names.map((x, i) => (frames[i] ? `${x}: slots ${num(done.slots[i])}, bands ${num(done.bands[i])} ${unit}` : '')).filter(Boolean).join(' · ') })
  return m.done()
}

/* ----------------------------------------------------------------- codes */

interface Codes {
  /** 1, 0 or - (silent) for each sender. */
  bits: string
  /** Which sender the receiver wants. */
  want?: number
  tries?: string[]
}
function codes(d: Codes, input: Input) {
  const text = (input.bits ?? d.bits).trim()
  if (!/^[01-]+$/.test(text) || text.length !== d.bits.length) throw new Error(`Write ${d.bits.length} signs, one for each sender: 1, 0, or - for silence`)
  const bits = [...text].map((c) => (c === '-' ? null : (Number(c) as 0 | 1)))
  const size = 2 ** Math.ceil(Math.log2(bits.length))
  const chips = walsh(Math.max(size, 4)).slice(0, bits.length)
  const k = given(input, 'want', (d.want ?? 0) + 1) - 1
  const air = cdma(bits, chips)
  const back = decode(air, chips[k])
  const names = bits.map((_, i) => LETTERS[i])
  const n = net('Codes')
  type Rows = Extract<Panel, { kind: 'bits' }>['rows']
  const code: Rows = names.map((x, i) => ({ id: `c${i}`, name: `chips of ${x}`, cells: chips[i].map((v) => ({ v: signed(v) })) }))
  const sent: Rows = names.map((x, i) => ({ id: `s${i}`, name: bits[i] === null ? `${x} is silent` : `${x} sends ${bits[i]}`, cells: chips[i].map((v) => ({ v: bits[i] === null ? '0' : signed(bits[i] ? v : -v), tone: bits[i] === null ? ('gone' as const) : undefined })) }))
  const sum: Rows[number] = { id: 'air', name: 'in the air', rule: true, cells: air.map((v) => ({ v: signed(v) })) }
  const show = (rows: Rows): Panel[] => [{ id: 'chips', kind: 'bits', rows }]
  const lit = (r: Rows[number]): Rows[number] => ({ ...r, cells: r.cells.map((c) => ({ ...c, tone: 'now' as const })) })
  n.step('Every sender has its own pattern', 'Multiply any two patterns place by place and add: the sum is 0. Such patterns are orthogonal.', show(code))
  n.step('A 1 is the pattern, a 0 is its opposite', 'To send 0, a host turns every sign round. A silent host sends nothing.', show(sent))
  n.step('The signals add up in the air', 'All send at the same time, in the same band. The receiver hears only this sum.', show([...sent, lit(sum)]))
  n.step(`Multiply by the pattern of ${names[k]}`, `The receiver wants ${names[k]}, so it multiplies the sum by that pattern, place by place.`, show([sum, { ...code[k], rule: false }, lit({ id: 'prod', name: 'product', rule: true, cells: back.products.map((v) => ({ v: signed(v) })) })]))
  const total = back.products.reduce((a, b) => a + b, 0)
  n.step('Add, and divide by the length', `${signed(total)} / ${chips[0].length} = ${signed(total / chips[0].length)}. ${back.bit === null ? `Zero means that ${names[k]} was silent.` : `That is a ${back.bit}.`} Everybody else has cancelled out.`, show([sum, { ...code[k] }, { id: 'prod', name: 'product', rule: true, cells: back.products.map((v) => ({ v: signed(v), tone: 'done' as const })) }]), { result: back.bit === null ? `${names[k]} was silent` : `${names[k]} sent ${back.bit}` })
  return n.done()
}

export const shareViews: Views = {
  slots: view<Slots>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'hosts', label: 'Hosts', min: 2, max: 20, value: d.hosts }, { kind: 'number', key: 'bits', label: 'Burst, bits', min: 50, max: 2000, value: d.bits, step: 50 } as Control, { kind: 'number', key: 'length', label: 'Cable, m', min: 200, max: 4000, value: d.length, step: 200 } as Control]),
    make: slots,
  }),
  bands: view<Bands>({ controls: (d) => (d.tries ? [{ kind: 'text', key: 'frames', label: 'Frames at each host', tries: d.tries.map((t) => t.join(' ')), max: 12 }] : []), make: bands }),
  codes: view<Codes>({
    controls: (d) => [...(d.tries ? [{ kind: 'text', key: 'bits', label: 'Bits to send', tries: d.tries, max: 4 } as Control] : []), { kind: 'number', key: 'want', label: 'Receiver listens to sender', min: 1, max: d.bits.length, value: (d.want ?? 0) + 1 }],
    make: codes,
  }),
}
