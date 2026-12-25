/*
  The finale, acts 1 to 7: the layers, why packets, bits on a wire, delays, frames, a damaged frame, two senders at once.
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
  const show = (s: Send[], k: number, tex: string): Panel[] => [{ id: 'time', kind: 'time', unit: 'ms', span: end(whole) + 3, lanes, sends: s }, table('t', ['Way', 'Last bit after', 'An idle link'], upTo(ROWS, k), { beside: true }), formula(tex)]
  const back: Send[] = links.map((_, i) => ({ id: `ok${i}`, from: lanes[3 - i].id, to: lanes[2 - i].id, at: 3 + i, tt: 0, tp: 1 }))
  const call = [...oneBand('call', 0, 0), ...back]
  const ROWS = [['circuit', `${c.landed} ms`, 'stands empty'], ['whole file', `${end(whole)} ms`, 'is shared'], ['three packets', `${end(three)} ms`, 'is shared']]
  const pieces = sends(three, (h) => `P${h.packet + 1}`)
  n.step('A circuit', `A file of 24 kbit, three links of 1 Mbps, 1 ms each. First a path is reserved: ${c.setup} ms there and back. Then the bits run through without a stop.`, show([...call, ...oneBand('file', c.setup, bits / rate, 'file')], 0, String.raw`T = \now{2 \cdot 3\,T_p} + \tfrac{L}{R} + 3\,T_p = ${c.landed}\ \text{ms}`))
  n.step('Store and forward', 'No path is reserved. But a router must have the whole unit before it sends it on. So the file is sent three times, one after the other.', show(sends(whole, () => 'file'), 1, String.raw`T = \now{3} \cdot \tfrac{L}{R} + 3\,T_p = ${end(whole)}\ \text{ms}`))
  n.step('Cut it into packets', 'Now all three links work at the same time. While one packet leaves R2, the next leaves R1.', show(pieces, 2, String.raw`T_t = \tfrac{L/3}{R} = \now{8\ \text{ms}}`))
  n.step('The formula', 'The first packet needs k = 3 sendings. Each of the P − 1 others arrives one sending later.', show(pieces, 2, String.raw`T = (3 + \now{P - 1})\,T_t + 3\,T_p = ${end(three)}\ \text{ms}`))
  n.step('Who wins?', 'A circuit is faster for one long file. But while its owner is silent, it stands empty. Packets of many people share a link. A virtual circuit is in between: a fixed path with a short number, but shared links.', show(pieces, 2, String.raw`T = (k + P - 1)\,T_t + k\,T_p`), { result: 'IP sends datagrams: each packet finds its own way' })
  return n.done()
}

/* -------------------------------------------------------------- 3: bits */

function bits(): Lesson {
  const n = net('Bits on the wire')
  const code = 'G'.charCodeAt(0)
  const G = code.toString(2).padStart(8, '0')
  const show = (kind: 'nrz' | 'manchester' | null, tex: string[], rough = 0): Panel[] => [
    { id: 'b', kind: 'bits', rows: [{ id: 'g', name: 'G', cells: [...G].map((v) => ({ v, tone: kind ? undefined : 'now' })) }] },
    {
      id: 'w', kind: 'plot', x: { label: 'Bit', min: 0, max: 8, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8] }, y: { label: 'Voltage', min: -1.5, max: 1.5, ticks: [-1, 0, 1] },
      lines: kind ? [{ id: 'v', tone: 'now', points: waveform(G, kind).flatMap(([a, z], i): [number, number][] => [[i, a], [i + 0.5, a], [i + 0.5, z], [i + 1, z]]).flatMap(([x, y], i, all): [number, number][] => (rough && all[i + 1]?.[1] === y ? Array.from({ length: 6 }, (_, k): [number, number] => [x + (k * (all[i + 1][0] - x)) / 6, y + rough * Math.sin(7 * (x + k / 6) + 3 * i)]) : [[x, y]])) }] : [],
    },
    formula(tex.map((t, i) => ({ id: `f${i}`, tex: t }))),
  ]
  n.step('The first letter', '“GET” begins with G. These eight bits must become a voltage.', show(null, [String.raw`G = ${code} = ${G}_2`]))
  n.step('High is 1, low is 0', 'Simple (NRZ). But a long run of equal bits has no edge, and the clock of the receiver drifts away.', show('nrz', [String.raw`\text{at most } \now{1} \text{ change for each bit}`]))
  n.step('An edge in every bit', 'Manchester, the old Ethernet: a 1 rises in the middle, a 0 falls. The clock is in the signal, but it needs twice the changes.', show('manchester', [String.raw`\text{up to } \now{2} \text{ changes for each bit}`]))
  n.step('How fast can a cable be?', 'Without noise, B hertz carry 2B changes a second. With V levels each change is log₂ V bits. This is Nyquist.', show('nrz', [String.raw`C = \now{2B} \log_2 \now{V}`, String.raw`2 \cdot 5\,\text{MHz} \cdot \log_2 2 = 10\ \text{Mbps}`]))
  n.step('Noise sets the limit', 'More levels stand closer together, until noise mixes them up. Shannon gives the end of it, whatever the code. Here the signal is 1023 times as strong as the noise.', show('nrz', [String.raw`C = B \log_2\left(1 + \now{\tfrac{S}{N}}\right)`, String.raw`5\,\text{MHz} \cdot \log_2 1024 = 50\ \text{Mbps}`], 0.25), { result: 'a bit is a voltage, a wave or light' })
  return n.done()
}

/* -------------------------------------------------------- 4: how long */

function delays(): Lesson {
  const n = net('How long is it on the way?')
  const far = LINKS.find((l) => l.a === 'r1' && l.b === 'r2')!
  const near = LINKS.find((l) => l.a === 'laptop')!
  const size = trip(TRIP.get)[0].raw.length * 8
  const f = nearEnd(size, far.mbps, far.ms)
  const only: Name[] = ['r1', 'r2']
  const show = (k: number, t: number, tex: string): Panel[] => [
    { ...world({ only }), packets: [{ id: 'p', at: t >= 1 ? 'r2' : t > 0 ? ['r1', 'r2', t] : 'r1', name: 'GET', tone: 'now' }], links: [{ a: 'r1', b: 'r2', label: `${far.mbps} Mbps · ${far.ms} ms` }] },
    { id: 'l', kind: 'line', max: f.total, ticks: [{ at: 0, label: '0' }, { at: f.total, label: `${f.total} ms` }], rows: [{ id: 'tt', name: 'send', bars: [{ id: 'tt', from: 0, to: f.tt, label: `${f.tt}`, tag: '', tone: k === 0 ? 'now' : 'done' }] }, { id: 'tp', name: 'travel', bars: k ? [{ id: 'tp', from: f.tt, to: f.total, label: `${far.ms}`, tone: k === 1 ? 'now' : 'done' }] : [] }] },
    formula(tex),
  ]
  n.step('Time to push it out', `The frame has ${size} bits. On this link of ${far.mbps} Mbps the last bit leaves after ${f.tt} ms. (On the ${near.mbps} Mbps cable at home it is five times faster.)`, show(0, 0, String.raw`T_t = \frac{L}{R} = \frac{${size}\ \text{bit}}{${far.mbps}\ \text{Mbps}} = \now{${f.tt}\ \text{ms}}`))
  n.step('Time to travel', `Every bit needs ${far.ms} ms to R2, however fast the link is. More Mbps shorten the train, not the way.`, show(1, 0.5, String.raw`T_p = \frac{d}{v} = \frac{2000\ \text{km}}{2 \cdot 10^8\ \text{m/s}} = \now{${far.ms}\ \text{ms}}`))
  n.step('One link, both times', 'The last bit leaves after the first time and arrives after the second. A router adds the time to think and the time in its queue.', show(2, 1, String.raw`T = T_t + T_p = \now{${f.total}\ \text{ms}}`))
  n.step('How many bits are on the way?', `The link holds ${f.held} bits, and our frame has ${size}. A sender that waits for each answer leaves it nearly empty. That is why TCP has a window.`, show(2, 1, String.raw`R \cdot T_p = ${far.mbps}\ \text{Mbps} \cdot ${far.ms}\ \text{ms} = \now{${f.held}\ \text{bit}}`), { result: 'sending, travelling, thinking, queueing' })
  return n.done()
}

/* ----------------------------------------------------------- 5: frames */

const cells = (s: string, tone?: Tone): Cell[] => [...s].map((v) => ({ v, tone }))
function frames(): Lesson {
  const n = net('Where does a frame begin?')
  const data = '0111111010'
  const at = data.indexOf('11111') + 5
  const out = stuff(data).at(-1)!.out
  const row = (id: string, name: string, c: Cell[]): BitRow => ({ id, name, cells: c })
  const FLAG = '01111110'
  const D = row('d', 'Data', cells(data))
  const show = (rows: BitRow[], fields: number): Panel[] => [
    { id: 'b', kind: 'bits', rows },
    { id: 'u', kind: 'unit', rows: [{ id: 'u', name: '', segs: ([['Start', 'physical'], ['MAC to', 'link'], ['MAC from', 'link'], ['Type', 'link'], ['Data', 'network'], ['Check', 'link']] as const).map(([name, layer], i) => ({ id: name, name, layer, tone: fields === i ? 'now' : undefined })) }] },
  ]
  n.step('An endless row of bits', 'A cable carries only bits. Where does one frame end and the next begin? A flag marks both ends.', show([row('f', 'Flag', cells(FLAG, 'now')), D], 0))
  n.step('The data look like a flag', 'Here the same eight bits stand in the data. The receiver would stop too early.', show([row('f', 'Flag', cells(FLAG)), row('d', 'Data', [...data].map((v, i) => ({ v, tone: i < 8 ? 'bad' : undefined })))], 4))
  n.step('Stuff a 0', 'After five 1s in a row the sender adds a 0, always. Now six 1s stand only in a flag.', show([row('f', 'Flag', cells(FLAG)), D, row('s', 'Sent', [...out].map((v, i) => ({ v, tone: i === at ? 'now' : undefined })))], 4))
  n.step('Take it out again', 'The receiver drops the 0 after every five 1s and has the data back, bit for bit.', show([row('f', 'Flag', cells(FLAG)), row('d', 'Got', cells(data, 'done')), row('s', 'Sent', [...out].map((v, i) => ({ v, tone: i === at ? 'gone' : undefined })))], 4))
  n.step('Ethernet does it another way', 'A fixed pattern of 8 bytes opens each frame, and silence closes it. Then come two MAC addresses, the type, 46 to 1500 bytes of data and a check.', show([row('f', 'Flag', cells(FLAG)), D, row('s', 'Sent', cells(out))], 5), { result: '18 bytes of header and check' })
  return n.done()
}

/* ------------------------------------------------------ 6: a bit flips */

function errors(): Lesson {
  const n = net('A bit flips')
  const generator = '1011'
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
  n.step('Who repairs it?', 'Ethernet only finds the error. TCP at the two ends will miss the bytes and send them again. A Hamming code could turn the bit back at once, but it needs more check bits in every frame.', [sum(bad, left, 'Arrives')], { result: 'find it here, repair it at the ends' })
  return n.done()
}

/* ------------------------------------------------------ 7: two at once */

function collision(): Lesson {
  const n = net('Two talk at once')
  const [tp, tt] = [4, 12]
  const run = cable([{ name: 'Laptop', x: 0, ready: 0, tt, dice: [1] }, { name: 'Phone', x: tp, ready: 3, tt, dice: [0] }], { listen: 'one', detect: true, jam: 1, slot: 2 * tp })
  const sends: Send[] = run.talks.map((s, i) => ({ id: `s${i}`, from: s.host, to: s.host === 'Laptop' ? 'Phone' : 'Laptop', at: s.from, tt: s.to - s.from, tp, name: s.to - s.from === tt ? 'frame' : undefined }))
  const show = (now: number, rows: string[][], tex: string): Panel[] => [
    { id: 'time', kind: 'time', unit: 'µs', shared: true, span: 46, now, lanes: [{ id: 'Laptop', name: 'Laptop', x: 0 }, { id: 'Phone', name: 'Phone', x: 1 }], sends },
    table('t', ['Time', 'Who', 'Does'], upTo(rows, rows.length - 1), { beside: true }),
    formula(tex),
  ]
  const of = (kind: string, host: string) => run.events.find((e) => e.kind === kind && e.host === host)!.t
  const ROWS: string[][] = [
    ['0', 'laptop', 'starts'], [String(of('start', 'Phone')), 'phone', 'starts'], [String(of('notice', 'Phone')), 'phone', 'hears it, stops'], [String(of('notice', 'Laptop')), 'laptop', 'hears it, stops'],
  ]
  const least = String.raw`T_t \ge 2\,T_p \;\Rightarrow\; L \ge \now{2\,T_p\,R}`
  n.step('One cable for all', 'Take the old Ethernet: one cable, everybody hears everybody. The laptop listens, hears nothing, and starts.', show(2, ROWS.slice(0, 1), String.raw`T_p = ${tp}\ \text{µs}`))
  n.step('The phone starts too', `At 3 µs it listens as well. The first bit of the laptop needs ${tp} µs and is not here yet. The cable seems free.`, show(3.4, ROWS.slice(0, 2), String.raw`3 < \now{T_p} = ${tp}`))
  n.step('Collision', 'The two signals meet and spoil each other. The phone notices first and stops.', show(of('stop', 'Phone'), ROWS.slice(0, 3), String.raw`\text{phone: after } \now{T_p} = ${tp}`))
  n.step('The laptop learns it late', `Only at ${of('notice', 'Laptop')} µs does the wave come back. If it had finished by then, it would never know.`, show(of('stop', 'Laptop'), ROWS.slice(0, 4), String.raw`\text{laptop: after } 3 + ${tp} = \now{7} < 2\,T_p`))
  n.step('Hence the smallest frame', 'At worst the news takes two travel times. The sender must still be sending then: 64 bytes on 10 Mbps Ethernet.', show(of('stop', 'Laptop'), ROWS.slice(0, 4), least))
  n.step('Both throw dice', 'After the first collision each waits 0 or 1 slots, after the second 0 to 3, and so on. The phone drew 0, the laptop 1.', show(24, [...ROWS.slice(1), ['12', 'phone', 'sends alone']], String.raw`\text{wait } k \cdot 2\,T_p,\quad 0 \le k < \now{2^i}`))
  n.step('Everybody gets through', `The laptop hears the phone, waits for silence, and sends at ${run.talks.at(-1)!.from} µs. Today a switch gives every machine its own cable, and collisions are gone. Only in the air it goes on: Wi-Fi avoids collisions and waits for an ACK.`, show(46, [...ROWS.slice(2), ['12', 'phone', 'sends alone'], [String(run.talks.at(-1)!.from), 'laptop', 'sends alone']], least), { result: 'nobody had to give orders' })
  return n.done()
}

export const views: Views = { layers: view({ make: layers }), packets: view({ make: packets }), bits: view({ make: bits }), delays: view({ make: delays }), frames: view({ make: frames }), errors: view({ make: errors }), collision: view({ make: collision }) }
