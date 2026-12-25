/*
  The big scene of the transport chapters: one download, from the ports to the last ACK, as a chain of acts. One run of rules/tcp.ts
  goes through all of them, so a segment lost in one act is repaired in the next. No number of the run is typed here.
*/
import { view, type Views } from '../../compiler/view.ts'
import { net, type HeaderPanel, type Panel, type TablePanel, type Tone, type RulerPanel } from '../picture.ts'
import { demux, transfer, type Ends, type Socket, type TcpState, type Wire } from '../rules/tcp.ts'
import { MACHINES, TO_SERVER, world } from '../world.ts'
import { curve, num, numbers, receiverRuler, segmentName, senderRuler, seqOf, stateAt, wire } from './parts.ts'

/** The file: 40 segments of 1000 bytes. Segments 10 and 40 are lost once, and the laptop's program sleeps for a while. */
export const RUN = transfer({ segments: 40, lose: [10, 40], nap: [720, 1300] })
const { mss, segments, buffer, oneWay, sendTime, client, server, request, rto, nap } = RUN.options

const need = <T,>(v: T | undefined, what: string): T => {
  if (v === undefined) throw new Error(`the download has no ${what}`)
  return v
}
const data = (k: number, again = false) => need(RUN.wires.find((w) => w.segment === k && !!w.again === again), `segment ${k}`)
const ackOf = (w: Wire) => need(RUN.wires.find((a) => a.kind === 'ack' && a.leaves === w.arrives), `ACK for ${w.segment}`)
const [LOST, LAST] = RUN.wires.filter((w) => w.kind === 'data' && w.arrives === undefined).map((w) => w.segment!)
const DUPS = RUN.states.filter((s) => s.dups > 0 && s.at <= need(RUN.states.find((x) => x.event === 'dup3'), 'third duplicate').at && ['dup', 'dup3'].includes(s.event))

/* ------------------------------------------------------- 1 the right program */

const HTTP: Ends = { proto: 'TCP', from: { ip: MACHINES.home.ports.wan.ip, port: 50123 }, to: { ip: MACHINES.server.ports.lan.ip, port: 80 } }
const PROGRAMS: (Socket & { name: string })[] = [
  { id: 'ssh', name: 'Remote login', proto: 'TCP', port: 22 },
  { id: 'web', name: 'Web server', proto: 'TCP', port: 80 },
  { id: 'dns', name: 'Name server', proto: 'UDP', port: 53 },
  { id: 'tls', name: 'Secure web', proto: 'TCP', port: 443 },
]
const programs = (tone: (s: Socket) => Tone | undefined, port = true): TablePanel => ({
  kind: 'table', id: 'programs', beside: true, title: 'Programs on the server', cols: ['Program', port ? 'Waits at' : 'Waits for'],
  rows: PROGRAMS.map((p) => ({ id: p.id, cells: [p.name, port ? `${p.proto} ${p.port}` : 'a message'], tone: tone(p) })),
})
const ports = (now?: 'from' | 'to'): HeaderPanel => ({
  kind: 'header', id: 'ports', layer: 'transport', title: 'The first 4 bytes of the TCP header',
  fields: [
    { id: 'from', name: 'Source port', bits: 16, value: String(HTTP.from.port), tone: now === 'from' ? 'now' : undefined },
    { id: 'to', name: 'Destination port', bits: 16, value: String(HTTP.to.port), tone: now === 'to' ? 'now' : undefined },
  ],
})
const SEGS = [{ layer: 'network' as const, name: 'IP' }, { layer: 'transport' as const, name: 'TCP' }]
function find() {
  const n = net('Which program gets it?')
  const winner = need(demux(PROGRAMS, HTTP), 'program at port 80')
  const at = (id: string, where: 'laptop' | 'server', segs = SEGS, tone: Tone = 'now') =>
    world({ only: TO_SERVER, packets: [{ id, at: where, segs, tone, ...(where === 'server' ? { via: TO_SERVER } : {}) }] })
  const none = () => undefined
  n.step('A packet has only two addresses', 'IP brings a packet to a machine. Its header names the two machines and nothing inside them.', [at('p', 'laptop', [SEGS[0]]), programs(none, false)])
  n.step('It arrives, and nobody knows whose it is', `${PROGRAMS.length} programs wait on this server. The address ${HTTP.to.ip} is right for all of them, so IP cannot choose.`, [at('p', 'server', [SEGS[0]], 'bad'), programs(() => 'seen', false)], { result: 'An address finds the machine, not the program' })
  n.step('Each waiting program has a number', 'A port is a number that a program has taken from its system. Well-known services keep fixed ones, so a client knows them beforehand.', [at('q', 'laptop', [SEGS[0]]), programs(() => 'seen')])
  n.step('TCP adds two ports', `The laptop's system picks a free number, ${HTTP.from.port}, for the browser. The other one, ${HTTP.to.port}, is where a web server waits.`, [at('q', 'laptop'), programs(none), ports('from')])
  n.step(`Port ${HTTP.to.port} picks the program`, `The server's system compares the destination port with the waiting sockets. Only the web server has TCP ${winner.port}.`, [at('q', 'server'), programs((s) => (s.id === winner.id ? 'now' : 'gone')), ports('to')], { result: 'You can say which program gets a segment' })
  return n.done()
}

/* ------------------------------------------------------- 2 the handshake */

const both = (rows: [string, string, string][], now: number[] = []): TablePanel => ({
  kind: 'table', id: 'both', beside: true, cols: ['', 'Laptop', 'Server'],
  rows: rows.map((cells, i) => ({ id: cells[0], cells, tone: now.includes(i) ? 'now' : undefined })),
})
const opening = (w: Wire) => {
  if (w.kind === 'SYN') return `SYN, seq ${num(w.seq)}`
  if (w.kind === 'SYN+ACK') return `SYN+ACK, seq ${num(w.seq)}, ack ${num(w.ack!)}`
  if (w.kind === 'request') return `ACK ${num(w.ack!)} + ${request} bytes`
  return undefined
}
function shake() {
  const [syn, synack, req] = RUN.wires
  const n = net('Two sides agree on two numbers')
  const at = (now: number, states: [string, string], sends: [string, string], waits: [string, string], hot: number[]): Panel[] => [
    wire(RUN, { from: 0, to: 3 * oneWay + 10, now, name: opening }),
    both([['State', ...states], ['Sends from', ...sends], ['Wants next', ...waits]], hot),
  ]
  n.step('Before anything is sent', 'TCP numbers every byte. Each side chooses its own first number, and the other side has to learn it.', at(0, ['CLOSED', 'LISTEN'], [num(client), num(server)], ['?', '?'], [1]))
  n.step('SYN: here is my first number', `The laptop sends ${num(syn.seq)} and waits. SYN uses up one number, so the first byte of data will be ${num(syn.seq + 1)}.`, at(syn.arrives!, ['SYN-SENT', 'SYN-RECEIVED'], [num(client + 1), num(server)], ['?', num(client + 1)], [0]))
  n.step('SYN+ACK: got yours, here is mine', `ack ${num(synack.ack!)} means: ${num(client)} arrived, the next number I want is ${num(synack.ack!)}. In the same segment goes the server's own first number, ${num(synack.seq)}.`, at(synack.arrives!, ['ESTABLISHED', 'SYN-RECEIVED'], [num(client + 1), num(server + 1)], [num(server + 1), num(client + 1)], [2]))
  n.step('ACK: got yours too', `Only now does the server know that its number arrived. This third segment may carry data, and it does: a request of ${request} bytes.`, at(req.arrives!, ['ESTABLISHED', 'ESTABLISHED'], [num(client + 1 + request), num(server + 1)], [num(server + 1), num(client + 1 + request)], [0]), { result: `The request leaves after one round trip, ${2 * oneWay} ms` })
  return n.done()
}

/* ------------------------------------------------------- 3 slow start */

/** The first segments of the rounds: a pause on the wire separates them. */
const STARTS = RUN.wires.filter((w) => w.kind === 'data').filter((w, i, all) => i === 0 || w.leaves > all[i - 1].leaves + sendTime)
function grow() {
  const n = net('How fast can the server go?')
  const from = STARTS[0].leaves
  const to = data(LOST + 5).arrives!
  const at = (now: number, hot: Parameters<typeof numbers>[1]): Panel[] => [
    wire(RUN, { from, to, now, name: (w) => (w.segment! < LOST - 2 || w.segment === LOST ? segmentName(w) : undefined) }),
    numbers(stateAt(RUN, now), hot),
    curve(RUN, from, to, now, { beside: true, max: 9 }),
  ]
  const first = data(1)
  const arrived = ackOf(first).arrives!
  n.step('Nobody knows the speed of the path', `The laptop offers room for ${buffer} segments, but a link in the middle may be slow. So the server starts with a congestion window, cwnd, of 1 segment.`, at(from, ['cwnd']))
  n.step('One segment, then silence', 'It may have one segment in flight. It must wait until the ACK for it comes back.', at(arrived - 1, ['flight']))
  n.step('The ACK lets two go', 'One segment has left the network: that makes room for one. And the ACK is good news, so cwnd grows by 1: room for a second one.', at(data(3).arrives!, ['cwnd']))
  n.step('Two ACKs let four go', 'Every ACK does the same: one segment replaces the one that arrived, one is new. So the number doubles in each round trip.', at(data(7).arrives!, ['cwnd']))
  n.step('Four ACKs let eight go', `1, 2, 4, 8: cwnd has met ssthresh, ${RUN.options.threshold}, and slow start ends here. Look at segment ${LOST}: it does not reach the laptop.`, at(to, ['cwnd', 'ssthresh']), { result: 'You can say why the window doubles' })
  return n.done()
}

/* ------------------------------------------------------- 4 a hole */

const HOLE = [LOST - 2, LOST + 7] as const
function hole() {
  const n = net('One segment is missing')
  const from = data(LOST - 2).leaves
  const to = need(data(LOST + 5).arrives, 'arrival') + 10
  const ack = (w: Wire) => (w.kind === 'ack' && w.ack! >= seqOf(RUN, LOST) ? `ACK ${num(w.ack!)}` : [LOST - 1, LOST, LOST + 5].includes(w.segment!) ? segmentName(w) : undefined)
  const at = (k: number, tones: Record<number, Tone> = {}): Panel[] => {
    const now = need(data(k).arrives, 'arrival')
    return [receiverRuler(RUN, stateAt(RUN, now), ...HOLE, { title: 'At the laptop', tones }), wire(RUN, { from, to, now, name: ack })]
  }
  const wanted = seqOf(RUN, LOST)
  n.step(`Segment ${LOST - 1} arrives in order`, `The laptop has every byte up to ${num(wanted - 1)}. Its ACK says the next number it wants: ${num(wanted)}.`, at(LOST - 1, { [LOST - 1]: 'now' }))
  n.step(`${LOST + 1} arrives, ${LOST} does not`, `A router on the way had no room and dropped segment ${LOST}. Nobody is told. The laptop only sees numbers that begin at ${num(seqOf(RUN, LOST + 1))}: there is a hole.`, at(LOST + 1, { [LOST]: 'bad', [LOST + 1]: 'now' }))
  n.step('The ACK does not move', `The laptop keeps segment ${LOST + 1}, but an ACK can say only one thing: all before this number is here. So it repeats ${num(wanted)}.`, at(LOST + 2, { [LOST]: 'bad', [LOST + 2]: 'now' }))
  n.step('Every later segment repeats it', `${LOST + 1} to ${LOST + 5} are all kept behind the hole, and each one causes the same ACK. The window does not shrink: it is counted from the ACK number.`, at(LOST + 5, { [LOST]: 'bad', [LOST + 5]: 'now' }), { result: 'You can give the ACK number behind a hole' })
  return n.done()
}

/* ------------------------------------------------------- 5 duplicates */

function duplicates() {
  const n = net('The same ACK again')
  const wanted = num(seqOf(RUN, LOST))
  const firstAck = ackOf(data(LOST - 1))
  const from = data(LOST - 2).leaves
  const to = data(LOST, true).leaves + sendTime
  const rows = [firstAck, ...DUPS.map((s) => need(RUN.wires.find((w) => w.id === s.wire), 'duplicate'))]
  const count = (upto: number): TablePanel => ({
    kind: 'table', id: 'acks', beside: true, title: 'What the server receives', cols: ['At', 'ACK', 'It is'],
    rows: rows.slice(0, upto).map((w, i) => ({ id: `a${w.id}`, cells: [`${w.arrives} ms`, num(w.ack!), i ? `duplicate ${i}` : 'new'], tone: i === upto - 1 ? 'now' : 'seen' })),
  })
  const at = (i: number, now = rows[i].arrives!): Panel[] => [
    wire(RUN, { from, to: to + 5, now, name: (w) => (w.segment === LOST ? String(LOST) : w === firstAck ? `ACK ${wanted}` : undefined), tone: (w) => (rows.slice(0, i + 1).includes(w) ? 'seen' : undefined) }),
    count(i + 1),
  ]
  const lostAt = data(LOST).leaves
  const again = data(LOST, true).leaves
  n.step('A new ACK', `${wanted} for the first time. It confirms segment ${LOST - 1}, and nothing looks wrong yet.`, at(0))
  n.step('The same number: one duplicate', `Something arrived at the laptop, or there would be no ACK. But it was not the segment at ${wanted}. That one may be lost, or only late.`, at(1))
  n.step('A second one', 'Packets can overtake each other on the way. After one or two duplicates TCP still waits: the late segment may be there any moment.', at(2))
  n.step(`The third: send ${LOST} again`, 'Three later segments have passed it. That is hardly a late one any more, so the server acts and does not wait for its timer.', at(3, to), { result: `Sent again ${again - lostAt} ms after the loss. The timer alone would need more than ${rto} ms` })
  return n.done()
}

/* ------------------------------------------------------- 6 fast recovery */

function recover() {
  const n = net('Half the speed, not zero')
  const third = need(DUPS.at(-1), 'third duplicate')
  const flight = third.next - third.una
  const first = LOST - 1
  const last = first + 13
  const show = (t: number, tones: Record<number, Tone>, tex: string[], hot: Parameters<typeof numbers>[1], change: Partial<TcpState> = {}): Panel[] => {
    const s = { ...stateAt(RUN, t), ...change }
    return [senderRuler(RUN, s, first, last, { title: 'At the server', tones }), numbers(s, hot, false), { kind: 'formula', id: 'f', beside: true, lines: tex.map((x, i) => ({ id: `l${i}`, tex: x })) }]
  }
  const sentAt = (t: number) => RUN.states.find((s) => s.event === 'send' && s.at === t)
  const inside = need(RUN.states.find((s) => s.event === 'dup' && s.at > third.at && (sentAt(s.at)?.next ?? 0) > s.next), 'new segment')
  const end = need(RUN.states.find((s) => s.event === 'acked' && s.at > third.at), 'end of the recovery')
  const half = String.raw`\text{ssthresh} = \now{${flight} / 2} = ${num(third.ssthresh)}`
  n.step('What was in flight?', `${flight} segments are out, ${LOST} to ${third.next}. That was too much for the path: a router dropped one of them.`, show(DUPS[1].at, { [LOST]: 'now' }, [String.raw`\text{in flight} = \now{${flight}}`], ['flight']))
  n.step('Remember the half', `The path could not carry ${flight}, so TCP aims at half of it. ssthresh stores this value.`, show(third.at, { [LOST]: 'now' }, [half], ['ssthresh'], { cwnd: DUPS[1].cwnd }))
  n.step('Three have already left', `Three duplicates mean that three segments have reached the laptop. So cwnd is ${num(third.ssthresh)} + 3 = ${num(third.cwnd)}, and each further duplicate adds 1: it reports one more arrival.`, show(third.at, { [LOST]: 'now' }, [half, String.raw`\text{cwnd} = ${num(third.ssthresh)} + \now{3} = ${num(third.cwnd)}`], ['cwnd']))
  n.step('New segments go out meanwhile', `After ${inside.dups} duplicates cwnd is ${num(inside.cwnd)}, more than the ${flight} in flight. Segment ${inside.next + 1} may leave before the hole is repaired, so the line does not run empty during the repair.`, show(inside.at, { [LOST]: 'seen', [inside.next + 1]: 'now' }, [half, String.raw`\text{cwnd} = ${num(third.ssthresh)} + \now{${inside.dups}} = ${num(inside.cwnd)}`], ['cwnd', 'flight']))
  n.step('One ACK jumps over it all', `Segment ${LOST} fills the hole, and the laptop had kept the rest. Its ACK is ${num(seqOf(RUN, end.una + 1))}: ${end.una - third.una} segments at once. The extra segments are taken off again: cwnd = ssthresh.`, show(end.at, {}, [half, String.raw`\text{cwnd} = \now{${num(end.cwnd)}}`], ['cwnd']), { result: 'Three duplicates: go on from half, not from 1' })
  return n.done()
}

/* ------------------------------------------------------- 7 avoidance */

function avoid() {
  const n = net('Now carefully')
  const acks = RUN.states.filter((s) => s.event === 'acked' && s.phase === 'congestion avoidance' && s.at >= need(RUN.states.find((x) => x.event === 'acked' && x.ssthresh < RUN.options.threshold), 'recovery').at)
  const [zero, ...rest] = acks
  const from = zero.at
  const to = acks[8].at
  const at = (i: number, tex: string[]): Panel[] => [curve(RUN, from, to, acks[i].at, { max: 9, title: 'The window at the server' }), numbers(stateAt(RUN, acks[i].at), ['cwnd']), { kind: 'formula', id: 'f', lines: tex.map((x, k) => ({ id: `l${k}`, tex: x })) }]
  const full = rest.findIndex((s) => s.cwnd >= zero.cwnd + 0.9) + 1
  const term = (i: number) => String.raw`\text{cwnd} = ${num(acks[i - 1].cwnd)} + \now{\frac{1}{${num(acks[i - 1].cwnd)}}} = ${num(acks[i].cwnd)}`
  n.step(`cwnd is ${num(zero.cwnd)}, and so is ssthresh`, `Doubling from here would soon reach the size that failed. From ssthresh on, the server asks for one more segment in a whole round trip, not for each ACK.`, at(0, [String.raw`\text{aim: } + 1 \text{ in a round trip}`]))
  n.step('One ACK brings one slice', `${num(zero.cwnd)} segments in flight bring ${num(zero.cwnd)} ACKs in a round trip. So each ACK may add only one part in ${num(zero.cwnd)}.`, at(1, [term(1)]))
  n.step('The next slice is a little smaller', 'The window has grown, so the same rule now gives a smaller part.', at(2, [term(2)]))
  n.step('After a round of ACKs: about one more', `${full} ACKs later cwnd is ${num(acks[full].cwnd)}. The small error is why exam questions simply say: plus 1 in each round trip.`, at(full, [term(full)]))
  n.step('A gentle slope', 'Slow start was a steep stair. This one climbs by one segment in each round trip and tests the path carefully.', at(8, [String.raw`+1 \text{ MSS in each RTT}`]), { result: 'Below ssthresh: double. From ssthresh on: plus 1' })
  return n.done()
}

/* ------------------------------------------------------- 8 the full buffer */

const ZERO = need(RUN.wires.find((w) => w.window === 0), 'closed window')
function tank(t: number): RulerPanel {
  const s = stateAt(RUN, t)
  const from = seqOf(RUN, s.read + 1)
  const got = seqOf(RUN, s.got + 1)
  return {
    kind: 'ruler', id: 'tank', title: `The laptop's receive buffer: ${num(buffer * mss)} bytes`, from, to: from + buffer * mss, step: mss,
    cells: Array.from({ length: buffer }, (_, i) => {
      const at = from + i * mss
      return { id: `c${at}`, from: at, to: at + mss, name: at < got ? String(s.read + 1 + i) : '', ...(at < got ? { tone: 'seen' as const } : {}) }
    }),
    windows: [{ id: 'free', from: got, to: from + buffer * mss, label: `free: rwnd = ${num(from + buffer * mss - got)}` }],
    edges: [{ id: 'got', name: 'ACK', at: got }],
  }
}
function sleep() {
  const n = net('The reader falls asleep')
  const awake = need(RUN.states.filter((s) => s.at < nap[0]).at(-1), 'state before the nap')
  const from = awake.at
  const to = ZERO.arrives! + 5
  const arrivals = RUN.states.filter((s) => s.event === 'arrive' && s.at >= nap[0] && s.at <= ZERO.leaves)
  const at = (t: number, hot: Parameters<typeof numbers>[1]): Panel[] => [tank(t), numbers(stateAt(RUN, t), hot, false), wire(RUN, { from, to, now: t, beside: true, name: (w) => (w.kind === 'ack' && [arrivals[0].at, ZERO.leaves].includes(w.leaves) ? `rwnd ${num(w.window!)}` : segmentName(w)) })]
  const mid = arrivals[4]
  const both2 = need(RUN.states.find((s) => s.at > mid.at && s.rwnd < Math.floor(s.cwnd)), 'moment when rwnd is smaller')
  n.step('The buffer is empty', `So far the laptop's program has read every byte at once. All ${num(buffer * mss)} bytes are free, and every ACK says so in its window field: rwnd.`, at(awake.at, ['rwnd']))
  n.step('The program stops reading', 'It is busy with something else. TCP still accepts segments, but now they stay in the buffer. The free part becomes smaller, and the next ACK carries the smaller number.', at(arrivals[0].at, ['rwnd']))
  n.step('Each segment takes a cell', `${stateAt(RUN, mid.at).got - mid.read} segments wait. The end of the window stands still, because the program frees nothing; only its beginning moves.`, at(mid.at, ['rwnd']))
  n.step('Now the reader is the limit', `cwnd would allow ${Math.floor(both2.cwnd)} segments, rwnd only ${both2.rwnd}. The server obeys the smaller one: one limit protects the network, the other the receiver.`, at(both2.at, ['cwnd', 'rwnd']))
  n.step('Full', `The last cell is taken. The ACK is ${num(ZERO.ack!)} and its window is 0. The server does not know this yet: the last number it heard was ${stateAt(RUN, ZERO.leaves).rwnd}.`, at(ZERO.leaves, ['rwnd']))
  n.step('The server has to stop', 'It has more to send and the network is free, but the window says 0.', at(ZERO.arrives!, ['rwnd', 'flight']), { result: 'May send: min(cwnd, rwnd) − in flight' })
  return n.done()
}

/* ------------------------------------------------------- 9 the probe */

const PROBE = need(RUN.wires.find((w) => w.kind === 'probe'), 'probe')
const ANSWER = need(RUN.wires.find((w) => w.answer), 'answer to the probe')
function ask() {
  const n = net('Is there room again?')
  const from = ZERO.leaves
  const to = data(36).leaves + 10
  const name = (w: Wire) => (w === ZERO || w === ANSWER ? `rwnd ${num(w.window!)}` : w === PROBE ? 'probe: 1 byte' : undefined)
  const at = (now: number, o: Partial<Parameters<typeof wire>[1]>, hot: Parameters<typeof numbers>[1] = ['rwnd']): Panel[] => [wire(RUN, { from, to, now, name, ...o }), numbers(stateAt(RUN, now), hot)]
  const awake = { id: 'read', lane: 'client', at: nap[1], label: 'reads', side: 'left' as const }
  n.step('Both sides wait', 'The server waits for a window. The laptop has nothing to acknowledge, so it sends nothing.', at(ZERO.arrives! + 100, {}))
  n.step('If the good news got lost …', 'When the program reads again, the laptop may send the new window. But an ACK without data is never sent again if it is lost. Both sides would then wait for ever.', at(nap[1], { moments: [{ ...awake, tone: 'now' }] }))
  n.step('So the server asks', `It has a timer for this case. ${rto} ms after the window closed it sends one single byte, a window probe.`, at(PROBE.leaves + 1, { moments: [awake], braces: [{ id: 'timer', lane: 'server', from: ZERO.arrives!, to: PROBE.leaves, label: `${rto}`, side: 'right' }] }))
  n.step('Every probe gets an answer', `The answer is an ACK with today's window: ${num(ANSWER.window!)}. Had it been 0 again, the server would ask again later, and wait longer each time.`, at(ANSWER.arrives!, { moments: [awake] }))
  n.step('It flows again', `cwnd was not touched by all this: ${Math.floor(stateAt(RUN, ANSWER.arrives!).cwnd)} segments leave one after another.`, at(data(36).leaves + sendTime, {}, ['cwnd', 'flight']), { result: 'Zero window: stop, then ask' })
  return n.done()
}

/* ------------------------------------------------------- 10 the timer */

function timer() {
  const n = net('The last segment is lost')
  const from = data(LAST - 3).leaves
  const again = data(LAST, true)
  const to = again.arrives! + oneWay + 5
  const lastAck = need(RUN.states.filter((s) => s.event === 'acked' && s.at < again.leaves).at(-1), 'last ACK')
  const at = (now: number, hot: Parameters<typeof numbers>[1], brace = false): Panel[] => [
    wire(RUN, { from, to, now, name: (w) => (w.segment === LAST ? String(LAST) : undefined), braces: brace ? [{ id: 'rto', lane: 'server', from: lastAck.at, to: again.leaves, label: `timer ${rto} ms`, side: 'right', tone: now < again.leaves ? 'now' : undefined }] : [] }),
    numbers(stateAt(RUN, now), hot),
  ]
  const early = data(LOST, true).leaves - data(LOST).leaves
  n.step(`Segment ${LAST} does not arrive`, 'It was the last one of the file. This time nothing follows it.', at(data(LAST).leaves + sendTime + 30, ['flight']))
  n.step('No later segment, no duplicate', `The laptop repeats an ACK only when something arrives. After ${LAST - 1} nothing does, so the server hears nothing at all.`, at(lastAck.at, ['flight']))
  n.step('Only the timer is left', `It was started again with the last good ACK, at ${lastAck.at} ms, and runs for ${rto} ms. Real hosts wait at least about a second.`, at(again.leaves - 1, ['flight'], true))
  n.step('Time is up: start from 1', `Silence is a worse sign than duplicates: perhaps nothing gets through. So ssthresh becomes half of what was in flight, at least 2, and cwnd goes down to 1.`, at(again.leaves, ['cwnd', 'ssthresh'], true))
  n.step(`${LAST} arrives, and the file is complete`, `This loss cost ${again.leaves - data(LAST).leaves} ms. In the middle of the file it was ${early} ms, because later segments gave it away.`, at(again.arrives! + oneWay, ['cwnd']), { result: 'Duplicates: half. Timeout: 1' })
  return n.done()
}

/* ------------------------------------------------------- 11 goodbye */

function goodbye() {
  const n = net('Two ends, two goodbyes')
  const [fin, ack, fin2, ack2] = RUN.wires.slice(-4)
  const from = fin.leaves
  const to = ack2.arrives! + 90
  const name = (w: Wire) => (w === fin ? `FIN ${num(w.seq)}` : w === ack ? `ACK ${num(w.ack!)} + FIN ${num(fin2.seq)}` : w === ack2 ? `ACK ${num(w.ack!)}` : undefined)
  const at = (now: number, states: [string, string], sends: [string, string], hot: number[], extra: Partial<Parameters<typeof wire>[1]> = {}): Panel[] => [
    wire({ ...RUN, wires: RUN.wires.filter((w) => w !== fin2) }, { from, to, now, name, ...extra }), both([['State', ...states], ['May still send', ...sends]], hot),
  ]
  n.step('The server has nothing more to send', `All ${num(segments * mss)} bytes are acknowledged. The server closes first.`, at(from, ['ESTABLISHED', 'ESTABLISHED'], ['yes', 'yes'], []))
  n.step('FIN: my direction ends here', `FIN uses one number, like SYN: ${num(fin.seq)}. It closes one direction only. The laptop could still send.`, at(fin.arrives!, ['CLOSE-WAIT', 'FIN-WAIT-1'], ['yes', 'no'], [0]))
  n.step('The laptop has nothing to add', `It confirms with ACK ${num(ack.ack!)}, and its own FIN goes with it. With more to send, the two would travel apart: that is why closing can take four segments.`, at(ack.arrives!, ['LAST-ACK', 'TIME-WAIT'], ['no', 'no'], [0]))
  n.step('The last ACK', `The laptop gets ACK ${num(ack2.ack!)} and forgets the connection. But nobody confirms this ACK, so the server cannot know that it arrived.`, at(ack2.arrives!, ['CLOSED', 'TIME-WAIT'], ['no', 'no'], [0]))
  n.step('Who closes first, waits', 'If that ACK was lost, the FIN comes a second time, and someone must answer it. So the server stays for twice the longest life of a segment, 2 MSL.', at(to, ['CLOSED', 'TIME-WAIT'], ['no', 'no'], [0], { braces: [{ id: 'msl', lane: 'server', from: ack2.leaves, to, label: '2 MSL', side: 'right', tone: 'now' }] }), { result: 'You can follow a file from the first SYN to the last ACK' })
  return n.done()
}

const act = (make: () => ReturnType<typeof find>) => view<object>({ make })
/** In the order of the story. */
export const acts = {
  'get-port': act(find), 'get-open': act(shake), 'get-grow': act(grow), 'get-hole': act(hole), 'get-again': act(duplicates), 'get-half': act(recover),
  'get-slope': act(avoid), 'get-full': act(sleep), 'get-probe': act(ask), 'get-timer': act(timer), 'get-close': act(goodbye),
} satisfies Views
