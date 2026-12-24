/*
  The finale, acts 1 to 5: the layers, why packets, bits on a wire, a damaged frame, two senders at once.
*/
import type { Lesson } from '../../model.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type BitRow, type Cell, type Panel, type Send, type Tone } from '../picture.ts'
import { cable } from '../rules/access.ts'
import { circuit, cut, run as storeAndForward, type Hop } from '../rules/delay.ts'
import { crc, divide, flip, stuff, waveform } from '../rules/errors.ts'
import { nearEnd } from './numbers.ts'
import { LINKS, world, type Name } from '../world.ts'
import { formula, segs, table, travels, trip, TRIP, upTo } from './common.ts'

/* ------------------------------------------------------------ 1: layers */

const NEAR: Name[] = ['laptop', 'switch', 'home', 'r1']
function layers(): Lesson {
  const n = net('Five layers, one message')
  const get = trip(TRIP.get)
  const frame = get[0]
  const ROWS = [['Application', 'message', 'the page /'], ['Transport', 'segment', `port ${frame.open.ip!.dport}`], ['Network', 'packet', frame.open.ip!.dst], ['Link', 'frame', `MAC …${frame.open.dmac.slice(-5)}`], ['Physical', 'bits', '–']]
  const show = (rows: number, k: number, tone: Parameters<typeof segs>[3], way?: Name[]): Panel[] => [
    world({ only: NEAR, packets: way ? [travels('p', way, 'GET')] : [], tones: { [way?.at(-1) ?? 'laptop']: 'now' } }),
    { id: 'u', kind: 'unit', rows: [{ id: 'u', name: '', segs: segs(frame, 'GET /', k, tone) }] },
    table('t', ['Layer', 'Its unit', 'Written for'], upTo(ROWS, rows)),
  ]
  n.step('The browser asks', `“GET /” is a text of ${frame.open.ip!.data} bytes. The browser knows nothing of cables.`, show(0, 0, { app: 'now' }))
  n.step('TCP adds its header', 'It says which program is meant, and numbers the bytes so that nothing gets lost.', show(1, 1, { tcp: 'now' }))
  n.step('IP adds its header', 'It says which machine is meant, anywhere in the world.', show(2, 2, { ip: 'now' }))
  n.step('Ethernet adds its header', 'It says who is next on this one cable, and puts a check at the end.', show(3, 3, { eth: 'now' }))
  n.step('Bits leave the card', `${frame.raw.length} bytes, so ${frame.raw.length * 8} bits. The switch reads the Ethernet header and passes the frame on.`, show(4, 3, {}, ['laptop', 'switch', 'home']))
  n.step('The router opens two layers', 'It takes the frame off and reads the IP header. TCP and the text are none of its business.', show(4, 2, { ip: 'now' }, ['home']))
  n.step('A new frame for the next cable', `New MAC addresses: …${get[1].open.smac.slice(-5)} to …${get[1].open.dmac.slice(-5)}. This happens at every router. Only the server opens everything.`, show(4, 3, { eth: 'now' }, ['home', 'r1']), { result: 'end to end above, hop by hop below' })
  return n.done()
}

/* ------------------------------------------------------- 2: why packets */

function packets(): Lesson {
  const n = net('Why packets?')
  const [bits, rate] = [24000, 1000]
  const links = [1, 1, 1].map((prop) => ({ rate, prop }))
  const lanes = ['Laptop', 'R1', 'R2', 'Server'].map((name, x) => ({ id: name, name, x }))
  const c = circuit(bits, rate, links.map((l) => l.prop))
  const whole = storeAndForward([{ name: 'file', bits }], links)
  const three = storeAndForward(cut(bits / 8, 1000), links)
  const end = (hops: Hop[]) => Math.max(...hops.map((h) => h.landed))
  const sends = (hops: Hop[], name: (h: Hop) => string): Send[] => hops.map((h) => ({ id: `${name(h)}-${h.link}`, from: lanes[h.link].id, to: lanes[h.link + 1].id, at: h.start, tt: h.sent - h.start, tp: 1, name: name(h) }))
  const oneBand = (id: string, at: number, tt: number, name?: string): Send[] => links.map((_, i) => ({ id: `${id}${i}`, from: lanes[i].id, to: lanes[i + 1].id, at: at + i, tt, tp: 1, name: i === 1 ? name : undefined }))
  const show = (s: Send[], rows: [string, string][]): Panel[] => [{ id: 'time', kind: 'time', unit: 'ms', span: end(whole) + 3, lanes, sends: s }, table('t', ['Way', 'Last bit after'], upTo(rows, rows.length - 1), { beside: true })]
  const back: Send[] = links.map((_, i) => ({ id: `ok${i}`, from: lanes[3 - i].id, to: lanes[2 - i].id, at: 3 + i, tt: 0, tp: 1 }))
  const call = [...oneBand('call', 0, 0), ...back]
  const [A, B, C]: [string, string][] = [['circuit', `${c.landed} ms`], ['whole file', `${end(whole)} ms`], ['three packets', `${end(three)} ms`]]
  n.step('A circuit', `A file of 24 kbit, three links of 1 Mbps, 1 ms each. First a path is reserved: ${c.setup} ms there and back. Then the bits run through without a stop.`, show([...call, ...oneBand('file', c.setup, bits / rate, 'file')], [A]))
  n.step('Store and forward', 'No path is reserved. But a router must have the whole unit before it sends it on. So the file is sent three times, one after the other.', show(sends(whole, () => 'file'), [A, B]))
  n.step('Cut it into packets', 'Now all three links work at the same time. While one packet leaves R2, the next leaves R1.', show(sends(three, (h) => `P${h.packet + 1}`), [A, B, C]))
  n.step('The formula', 'The first packet needs k sendings. Each further one arrives one sending later.', [show(sends(three, (h) => `P${h.packet + 1}`), [A, B, C])[0], formula([{ id: 'a', tex: String.raw`T = (k + \now{P - 1})\,T_t + k\,T_p` }, { id: 'b', tex: String.raw`= (3 + 2) \cdot 8 + 3 \cdot 1 = ${end(three)}\ \text{ms}` }], true)])
  n.step('Who wins?', 'A circuit is faster for one long file. But while its owner is silent, it stands empty. Packets of many people share the link, so the Internet uses packets.', [table('w', ['', 'Circuit', 'Virtual circuit', 'Datagram'], [['Path', 'reserved', 'fixed', 'free'], ['Set-up', 'yes', 'yes', 'no'], ['Header', 'none', 'VC number', 'address'], ['Idle link', 'wasted', 'shared', 'shared']].map((cells) => ({ cells })))], { result: 'IP is a datagram network' })
  return n.done()
}

/* -------------------------------------------------------------- 3: bits */

function bits(): Lesson {
  const n = net('Bits on the wire')
  const G = 'G'.charCodeAt(0).toString(2).padStart(8, '0')
  const letter: Panel = { id: 'b', kind: 'bits', rows: [{ id: 'g', name: 'G', cells: [...G].map((v) => ({ v })) }] }
  const wave = (code: 'nrz' | 'manchester', name: string): Panel => ({
    id: 'w', kind: 'plot', x: { label: 'Bit', min: 0, max: 8, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8] }, y: { label: 'Voltage', min: -1.5, max: 1.5, ticks: [-1, 0, 1] },
    lines: [{ id: 'v', name, tone: 'now', points: waveform(G, code).flatMap(([a, b], i): [number, number][] => [[i, a], [i + 0.5, a], [i + 0.5, b], [i + 1, b]]) }],
  })
  const near = LINKS.find((l) => l.a === 'laptop')!
  const far = LINKS.find((l) => l.a === 'r1' && l.b === 'r2')!
  const size = trip(TRIP.get)[0].raw.length * 8
  const f = nearEnd(size, far.mbps, far.ms)
  n.step('The first letter', `“GET” begins with G, code ${'G'.charCodeAt(0)}. These eight bits must become a voltage.`, [letter])
  n.step('High is 1, low is 0', 'Simple (NRZ). But a long run of equal bits has no edge, and the clock of the receiver drifts away.', [letter, wave('nrz', 'NRZ')])
  n.step('An edge in every bit', 'Manchester, the old Ethernet: a 1 rises in the middle, a 0 falls. The clock is in the signal, but it needs twice the bandwidth.', [letter, wave('manchester', 'Manchester')])
  n.step('How fast can a cable be?', 'Without noise, B hertz carry 2B changes a second. With V levels each change is log₂ V bits: Nyquist.', [formula([{ id: 'a', tex: String.raw`C = \now{2B} \log_2 \now{V}` }, { id: 'b', tex: String.raw`2 \cdot 5\,\text{MHz} \cdot \log_2 2 = 10\ \text{Mbps}` }])])
  n.step('Noise sets the limit', 'More levels stand closer together, until noise mixes them up. Shannon gives the end of it, whatever the code.', [formula([{ id: 'a', tex: String.raw`C = B \log_2\left(1 + \now{\tfrac{S}{N}}\right)` }, { id: 'b', tex: String.raw`5\,\text{MHz} \cdot \log_2 (1 + 1023) = 50\ \text{Mbps}` }])])
  const line = (k: number): Panel => ({ id: 'l', kind: 'line', max: f.total, ticks: [{ at: 0, label: '0' }, { at: f.total, label: `${f.total} ms` }], rows: [{ id: 'tt', name: 'Tt', bars: [{ id: 'tt', from: 0, to: f.tt, label: `${f.tt}`, tag: '', tone: k === 0 ? 'now' : 'done' }] }, { id: 'tp', name: 'Tp', bars: k ? [{ id: 'tp', from: f.tt, to: f.total, label: `${far.ms}`, tone: k === 1 ? 'now' : 'done' }] : [] }] })
  n.step('Time to push it out', `The frame has ${size} bits. On the link from R1 to R2, ${far.mbps} Mbps, the last bit leaves after ${f.tt} ms. (On the ${near.mbps} Mbps cable at home it is five times faster.)`, [line(0), formula(String.raw`T_t = \frac{L}{R} = \frac{${size}\ \text{bit}}{${far.mbps}\ \text{Mbps}} = \now{${f.tt}\ \text{ms}}`)])
  n.step('Time to travel', `Every bit needs ${far.ms} ms to R2, however fast the link is. More Mbps shorten the train, not the way.`, [line(1), formula(String.raw`T_p = \frac{d}{v} = \frac{2000\ \text{km}}{2 \cdot 10^8\ \text{m/s}} = \now{${far.ms}\ \text{ms}}`)])
  n.step('How many bits are on the way?', `The link holds ${f.held} bits. Our frame fills only a small part of it. This will matter for the window.`, [line(2), formula(String.raw`R \cdot T_p = ${far.mbps}\ \text{Mbps} \cdot ${far.ms}\ \text{ms} = \now{${f.held}\ \text{bit}}`)], { result: `R1 to R2: ${f.total} ms` })
  return n.done()
}

/* ------------------------------------------------------ 4: a bit flips */

function errors(): Lesson {
  const n = net('A bit flips')
  const [data, generator] = ['1101111110', '1011']
  const cells = (s: string, tone?: Tone): Cell[] => [...s].map((v) => ({ v, tone }))
  const at = data.indexOf('11111') + 5
  const out = stuff(data).at(-1)!.out
  const stuffed = [...out].map((v, i): Cell => ({ v, tone: i === at ? 'now' : undefined }))
  const frame = (mid: BitRow, title?: string): Panel => ({ id: 'b', kind: 'bits', title, rows: [mid] })
  n.step('Where does a frame begin?', 'A flag, 01111110, marks both ends. But what if the data hold the same bits?', [frame({ id: 'd', name: 'Data', cells: cells(data).map((c, i) => ({ ...c, tone: i >= at - 5 && i < at ? 'now' : undefined })) })])
  n.step('Stuff a 0', 'After five 1s in a row the sender adds a 0. So six 1s stand only in a flag. The receiver takes the 0 out again.', [frame({ id: 'd', name: 'Sent', cells: stuffed })])
  const word = '1101'
  const good = crc(word, generator)
  const rows = (w: string, d: ReturnType<typeof divide>, name: string): BitRow[] => {
    const taken = d.steps.filter((s) => s.takes)
    return [{ id: 'w', name, cells: [...w].map((v, i) => ({ v, tone: i >= word.length ? 'seen' : undefined })) }, ...taken.flatMap((s, i): BitRow[] => [{ id: `g${i}`, name: '', cells: cells(generator, 'gone'), shift: s.at }, { id: `l${i}`, name: '', cells: [...s.row].map((v, k) => ({ v, tone: i === taken.length - 1 && k >= word.length ? 'now' : undefined })), rule: true }])]
  }
  const sum = (w: string, d: ReturnType<typeof divide>, name: string): Panel => ({ id: 'c', kind: 'bits', rows: rows(w, d, name) })
  n.step('The check at the end', `The sender divides by ${generator}, without borrowing. Three zeros make room for the remainder. It is ${good.rest}.`, [sum(`${word}000`, good, 'Divide')])
  n.step('Send data and remainder', `${good.frame} leaves the card. The receiver divides it by the same number. Nothing is left over, so the frame is good.`, [sum(good.frame, divide(good.frame, generator), 'Arrives')], { result: 'remainder 000' })
  const bad = flip(good.frame, [2])
  const left = divide(bad, generator)
  n.step('Noise turns one bit', `Now ${bad} arrives. The remainder is ${left.rest}, not 000. The frame is thrown away. Nobody is told.`, [sum(bad, left, 'Arrives')], { result: `remainder ${left.rest}: drop it` })
  n.step('Who repairs it?', 'Ethernet only finds the error. TCP at the two ends will miss the bytes and send them again. A Hamming code could turn the bit back at once, for more check bits in every frame.', [table('t', ['Method', 'Finds', 'Repairs'], [['Parity', '1 wrong bit', 'no'], ['CRC, degree r', 'every burst up to r', 'no'], ['Checksum', 'most errors', 'no'], ['Hamming, d = 3', '2 wrong bits', 'or 1 bit']].map((c, i) => ({ cells: c, tone: i === 1 ? 'now' : undefined })))])
  return n.done()
}

/* ------------------------------------------------------ 5: two at once */

function collision(): Lesson {
  const n = net('Two talk at once')
  const [tp, tt] = [4, 12]
  const run = cable([{ name: 'Laptop', x: 0, ready: 0, tt, dice: [1] }, { name: 'Phone', x: tp, ready: 3, tt, dice: [0] }], { listen: 'one', detect: true, jam: 1, slot: 2 * tp })
  const sends: Send[] = run.talks.map((s, i) => ({ id: `s${i}`, from: s.host, to: s.host === 'Laptop' ? 'Phone' : 'Laptop', at: s.from, tt: s.to - s.from, tp, name: s.to - s.from === tt ? 'frame' : undefined }))
  const show = (now: number, rows: string[][], tex?: string): Panel[] => [
    { id: 'time', kind: 'time', unit: 'µs', shared: true, span: 46, now, lanes: [{ id: 'Laptop', name: 'Laptop', x: 0 }, { id: 'Phone', name: 'Phone', x: 1 }], sends },
    tex ? formula(tex, true) : table('t', ['Time', 'Who', 'Does'], upTo(rows, rows.length - 1), { beside: true }),
  ]
  const of = (kind: string, host: string) => run.events.find((e) => e.kind === kind && e.host === host)!.t
  const ROWS: string[][] = [
    ['0', 'laptop', 'starts'], [String(of('start', 'Phone')), 'phone', 'starts'], [String(of('notice', 'Phone')), 'phone', 'hears it, stops'], [String(of('notice', 'Laptop')), 'laptop', 'hears it, stops'],
  ]
  n.step('One cable for all', 'Take the old Ethernet: one cable, everybody hears everybody. The laptop listens, hears nothing, and starts.', show(2, ROWS.slice(0, 1)))
  n.step('The phone starts too', `At 3 µs it listens as well. The first bit of the laptop needs ${tp} µs and is not here yet. The cable seems free.`, show(3.4, ROWS.slice(0, 2)))
  n.step('Collision', 'The two signals meet and spoil each other. The phone notices first and stops.', show(of('stop', 'Phone'), ROWS.slice(0, 3)))
  n.step('The laptop learns it late', `Only at ${of('notice', 'Laptop')} µs does the wave come back. If it had finished by then, it would never know. So a frame must last at least two travel times.`, show(of('stop', 'Laptop'), ROWS.slice(0, 4)))
  n.step('Hence the smallest frame', '64 bytes on 10 Mbps Ethernet: the sender still talks when the news comes back.', show(of('stop', 'Laptop'), [], String.raw`T_t \ge \now{2\,T_p} \;\Rightarrow\; L \ge 2\,T_p\,R`))
  n.step('Both throw dice', 'After the first collision each waits 0 or 1 slots, after the second 0 to 3, and so on. The phone drew 0, the laptop 1.', show(24, [...ROWS.slice(2), ['12', 'phone', 'sends alone']]))
  n.step('Everybody gets through', 'The laptop listens, waits for silence, and sends. Nobody had to give orders.', show(46, [...ROWS.slice(3), ['12', 'phone', 'sends alone'], [String(run.talks.at(-1)!.from), 'laptop', 'sends alone']]))
  n.step('And today?', 'A switch gives every machine its own cable: no collisions, the same frame. In the air it goes on: Wi-Fi cannot hear while it sends, so it avoids collisions and waits for an ACK.', [world({ only: ['laptop', 'phone', 'printer', 'switch', 'home'], links: { 'laptop>switch': { tone: 'now' }, 'phone>switch': { tone: 'now' } } })], { result: 'one cable each' })
  return n.done()
}

export const views: Views = { layers: view({ make: layers }), packets: view({ make: packets }), bits: view({ make: bits }), errors: view({ make: errors }), collision: view({ make: collision }) }
