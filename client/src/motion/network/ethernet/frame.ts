/* Ethernet and switches, chapter 5: the frame. Its fields, padding, addresses and the time it takes, from ../rules/ethernet.ts. */
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { net, type BitsPanel, type FormulaPanel, type LaneBar, type Panel, type Seg, type TablePanel, type Tone } from '../picture.ts'
import { given, num, tex } from '../access/say.ts'
import { frame, mac, perSecond, SIZES } from '../rules/ethernet.ts'

/* ------------------------------------------------------------ the fields */

interface Fields {
  data: number
  /** What the data is: "IP packet", "ARP message". */
  inside?: string
  type?: string
  fixed?: boolean
}
type Part = 'start' | 'to' | 'from' | 'type' | 'data' | 'crc'
const ORDER: Part[] = ['start', 'to', 'from', 'type', 'data', 'crc']
const LOOK: Record<Part, [name: string, reader: string]> = {
  start: ['start', 'the clock'],
  to: ['to', 'the switch'],
  from: ['from', 'the switch'],
  type: ['type', 'the receiver'],
  data: ['data', 'the layer above'],
  crc: ['CRC', 'the receiver'],
}
function fields(d: Fields, input: Input) {
  const data = given(input, 'data', d.data)
  const f = frame(data)
  const inside = d.inside ?? 'IP packet'
  const body = data + f.pad
  const bytes: Record<Part, number> = { start: 8, to: 6, from: 6, type: 2, data: body, crc: 4 }
  const n = net('The fields of a frame')
  const show = (on: Part[], now: Part[], counted = false): Panel[] => {
    const have = ORDER.filter((p) => on.includes(p))
    const tone = (p: Part): Tone | undefined => (now.includes(p) ? 'now' : counted ? (p === 'start' ? 'gone' : 'done') : 'seen')
    return [
      { id: 'unit', kind: 'unit', rows: [{ id: 'f', name: '', segs: have.map((p): Seg => ({ id: p, layer: p === 'data' ? 'network' : 'link', name: LOOK[p][0], note: `${bytes[p]}`, size: p === 'data' ? 14 : bytes[p], tone: tone(p) })) }] },
      { id: 'table', kind: 'table', cols: ['Field', 'Bytes', 'Read by'], rows: have.map((p) => ({ id: p, cells: [LOOK[p][0], String(bytes[p]), LOOK[p][1]], tone: now.includes(p) ? ('now' as const) : undefined })) } satisfies TablePanel,
    ]
  }
  n.step('The data comes from above', `An ${inside} of ${data} bytes.${f.pad ? ` It is short, so ${f.pad} bytes of zeros fill it up to ${SIZES.minData}.` : ''} Ethernet does not look inside.`.replace(/^An (?=[^aeioAEIO])/, 'A '), show(['data'], ['data']))
  n.step('For whom, and from whom?', 'Two hardware addresses of 6 bytes. The destination stands first, so a switch can decide before the rest has arrived.', show(['to', 'from', 'data'], ['to', 'from']))
  n.step('What is inside?', `The type tells the receiver who gets the data: ${d.type ?? '0x0800 means IPv4'}.`, show(['to', 'from', 'type', 'data'], ['type']))
  n.step('Has it arrived whole?', 'The CRC over all the fields goes to the end. A receiver that gets another result drops the frame without a word.', show(['to', 'from', 'type', 'data', 'crc'], ['crc']))
  n.step('Wake the receiver first', '7 bytes of 10101010 set the clock of the receiver. An eighth byte, 10101011, says: now it begins.', show(ORDER, ['start']))
  n.step('What counts as the frame?', 'From the destination to the CRC. The first 8 bytes take time on the wire, but nobody counts them.', show(ORDER, [], true), { result: `6 + 6 + 2 + ${body} + 4 = ${f.size} bytes` })
  return n.done()
}

/* --------------------------------------------------------------- padding */

function padding(d: { data: number; fixed?: boolean }, input: Input) {
  const data = given(input, 'data', d.data)
  const f = frame(data)
  const n = net('From data to time on the wire')
  const body = data + f.pad
  type Row = 'data' | 'frame' | 'wire'
  const show = (upto: Row, padded: boolean, lines: FormulaPanel['lines']): Panel[] => {
    const rows: Row[] = ['data', 'frame', 'wire']
    const on = (r: Row) => rows.indexOf(r) <= rows.indexOf(upto)
    const lit = (r: Row): Tone => (r === upto ? 'now' : 'seen')
    return [
      {
        id: 'line',
        kind: 'line',
        max: f.wire,
        ticks: [0, f.size, f.wire].map((at) => ({ at, label: at === f.size && f.wire > 700 ? '' : String(at) })),
        rows: [
          { id: 'data', name: 'data', bars: [...(data ? [{ id: 'd', from: 0, to: data, label: String(data), tone: padded ? ('seen' as const) : lit('data') }] : []), ...(padded && f.pad ? [{ id: 'pad', from: data, to: body, label: `+ ${f.pad}`, tone: lit('data') }] : [])] },
          { id: 'frame', name: 'frame', bars: on('frame') ? [{ id: 'f', from: 0, to: f.size, label: String(f.size), tone: lit('frame') }] : [] },
          { id: 'wire', name: 'wire', bars: on('wire') ? [{ id: 'w', from: 0, to: f.wire, label: String(f.wire), tone: lit('wire') }] : [] },
        ],
      },
      { id: 'sum', kind: 'formula', lines },
    ]
  }
  n.step(`${data} bytes of data`, `A frame has room for ${SIZES.minData} to ${SIZES.maxData} bytes.`, show('data', false, [{ id: 'd', tex: String.raw`\text{data} = \now{${tex(data)}}` }]))
  if (f.pad) n.step('Too short: fill it up', `A collision must be noticed while the frame is being sent. So ${f.pad} bytes of zeros are added. The length field of IP tells the receiver what to throw away.`, show('data', true, [{ id: 'd', tex: String.raw`\text{data} = ${data} + \now{${f.pad}} = ${body}` }]))
  else n.step('Long enough', `At least ${SIZES.minData} bytes, so nothing is added.`, show('data', true, [{ id: 'd', tex: String.raw`\text{data} = \now{${tex(body)}} \ge 46` }]))
  const D = { id: 'd', tex: String.raw`\text{data} = ${tex(body)}` }
  n.step('Add header and CRC', '14 bytes of header and 4 bytes of CRC.', show('frame', true, [D, { id: 'f', tex: String.raw`\text{frame} = ${tex(body)} + \now{18} = ${tex(f.size)}` }]), { result: `frame: ${f.size} bytes` })
  n.step('Add what only takes time', '8 bytes at the start, and a gap of 12 byte times before the next frame may follow.', show('wire', true, [D, { id: 'f', tex: String.raw`\text{frame} = ${tex(f.size)}` }, { id: 'w', tex: String.raw`\text{wire} = ${tex(f.size)} + \now{20} = ${tex(f.wire)}` }]), { result: `on the wire: ${f.wire} bytes` })
  return n.done()
}

/* ------------------------------------------------------------- addresses */

interface Address {
  addresses: string[]
}
function address(d: Address, input: Input) {
  const a = input.address ?? d.addresses[0]
  const m = mac(a)
  const hex = m.bytes.map((b) => b.toString(16).padStart(2, '0'))
  const first = m.bytes[0].toString(2).padStart(8, '0')
  const n = net('A hardware address')
  const show = (cells: (k: number) => Tone | undefined, ranges: BitsPanel['ranges'], bits?: { tone: (k: number) => Tone | undefined; label?: string }): Panel[] => [
    { id: 'hex', kind: 'bits', title: 'Six bytes, in hex', rows: [{ id: 'a', cells: hex.map((v, k) => ({ v, tone: cells(k) })) }], ranges: ranges?.map((r) => ({ ...r, row: 'a' })) },
    { id: 'bits', kind: 'bits', title: 'The first byte, in bits', group: 4, rows: [{ id: 'b', cells: [...first].map((v, k) => ({ v: bits ? v : '', tone: bits?.tone(k) })) }], ranges: bits?.label ? [{ id: 'g', row: 'b', from: 7, to: 7, label: bits.label, side: 'under', tone: 'now' }] : [] },
  ]
  const R = (id: string, from: number, to: number, label: string, tone?: Tone) => ({ id, row: 'a', from, to, label, tone })
  n.step('48 bits, written as six bytes', 'Each byte is two hex digits. There are 281 million million such addresses.', show(() => 'seen', []))
  if (m.kind === 'broadcast') n.step('All ones: everybody', 'Every card on the LAN takes this frame, and every switch sends it to all ports.', show(() => 'now', [R('all', 0, 5, 'broadcast', 'now')], { tone: () => 'seen' }))
  else if (m.local) n.step('Set by hand', 'The second lowest bit of the first byte is 1: no maker has given out this address. It must be unique only on its own LAN.', show((k) => (k === 0 ? 'now' : 'seen'), [], { tone: (k) => (k === 6 ? 'now' : 'seen') }))
  else n.step('The maker, then the card', 'The first three bytes are bought by the maker, who numbers the cards with the other three. So the address is unique in the whole world.', show((k) => (k < 3 ? 'now' : 'seen'), [R('maker', 0, 2, 'maker', 'now'), R('card', 3, 5, 'card')]))
  n.step('One card or a group?', 'The lowest bit of the first byte decides. It is the first bit on the wire.', show((k) => (k === 0 ? 'now' : 'seen'), [], { tone: (k) => (k === 7 ? 'now' : 'seen'), label: m.kind === 'one' ? '0: one' : '1: group' }), { result: { one: 'for one card', group: 'for a group of cards', broadcast: 'for everybody' }[m.kind] })
  return n.done()
}

/* ----------------------------------------------------- frames in a second */

function rate(d: { data: number; mbps: number; fixed?: boolean }, input: Input) {
  const [data, mbps] = [given(input, 'data', d.data), given(input, 'mbps', d.mbps)]
  const f = frame(data)
  const time = (8 * f.wire) / mbps
  const n = net('Frames in a second')
  const part = (bytes: number) => (8 * bytes) / mbps
  const bars: LaneBar[] = [0, 1, 2].flatMap((k) => [
    { id: `s${k}`, row: 'wire', from: k * time, to: k * time + part(8), tone: 'seen' as const },
    { id: `f${k}`, row: 'wire', from: k * time + part(8), to: k * time + part(8 + f.size), name: 'frame', tone: 'done' as const },
    { id: `g${k}`, row: 'wire', from: k * time + part(8 + f.size), to: (k + 1) * time, tone: 'gone' as const },
  ])
  const show = (now: number, lit: string, lines: FormulaPanel['lines'], brace?: [number, string]): Panel[] => [
    { id: 'lanes', kind: 'lanes', span: 3 * time, unit: 'µs', now, rows: [{ id: 'wire', name: 'wire' }], bars: bars.map((b) => (b.id === lit ? { ...b, tone: 'now' as const } : b)), braces: brace ? [{ id: 'one', row: 'wire', from: 0, to: brace[0], label: brace[1], tone: 'now' }] : [] },
    { id: 'sum', kind: 'formula', lines },
  ]
  n.step('One frame', `${f.size} bytes, and 8 bytes at the start that wake the receiver.`, show(part(8 + f.size), 'f0', [{ id: 'b', tex: String.raw`8 + \now{${tex(f.size)}} + \dots` }]))
  n.step('Then a gap', 'The next frame may start only after 12 byte times of silence.', show(time, 'g0', [{ id: 'b', tex: String.raw`8 + ${tex(f.size)} + \now{12} = ${tex(f.wire)}\ \text{bytes}` }]))
  const B = { id: 'b', tex: String.raw`8 + ${tex(f.size)} + 12 = ${tex(f.wire)}\ \text{bytes}` }
  const T = { id: 't', tex: String.raw`T = \frac{${tex(f.wire)} \cdot 8}{${tex(mbps)}} = \now{${tex(time)}\ \text{µs}}` }
  n.step('The time of one frame', `${num(8 * f.wire)} bits at ${mbps} Mbps.`, show(time, '', [B, T], [time, `${num(time)} µs`]))
  n.step('How many fit in a second?', 'The frames follow each other without a pause: this is wire speed.', show(3 * time, '', [B, { ...T, tex: T.tex.replace(/\\now\{(.*)\}$/, '$1') }, { id: 'n', tex: String.raw`\frac{10^6}{${tex(time)}} = \now{${tex(Math.floor(perSecond(mbps * 1e6, data)))}}` }]), { result: `at most ${tex(Math.floor(perSecond(mbps * 1e6, data))).replace(/\\,/g, ' ')} frames in a second` })
  return n.done()
}

const dataControl = (d: { data: number; fixed?: boolean }): Control[] => (d.fixed ? [] : [{ kind: 'number', key: 'data', label: 'Data, bytes', min: 0, max: 1500, value: d.data, step: 10 }])
export const frameViews: Views = {
  fields: view<Fields>({ controls: dataControl, make: fields }),
  padding: view<{ data: number; fixed?: boolean }>({ controls: dataControl, make: padding }),
  address: view<Address>({ controls: (d) => (d.addresses.length > 1 ? [{ kind: 'choice', key: 'address', label: 'Address', options: d.addresses.map((a) => [a, a]), value: d.addresses[0] }] : []), make: address }),
  rate: view<{ data: number; mbps: number; fixed?: boolean }>({ controls: (d) => [...dataControl(d), ...(d.fixed ? [] : [{ kind: 'choice', key: 'mbps', label: 'Rate, Mbps', options: ['10', '100', '1000'].map((x) => [x, x] as [string, string]), value: String(d.mbps) } as Control])], make: rate }),
}
