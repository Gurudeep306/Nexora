/*
  Figures of ports, UDP and sockets: which socket gets a segment, the 8 bytes of UDP, the checksum word by word, UDP or TCP for a program,
  and the calls of two programs with what each of them makes the kernel do.
*/
import { view, type View } from '../../compiler/view.ts'
import { net, type HeaderPanel, type MapPacket, type MapPanel, type Panel, type Send, type TablePanel, type TimePanel, type Tone } from '../picture.ts'
import { addWords, checksum, demux, type Ends, type Socket } from '../rules/tcp.ts'

const now = (on: boolean): Tone | undefined => (on ? 'now' : undefined)

/* ----------------------------------------------------- which socket gets it */

const IP = { A: '10.0.0.1', B: '10.0.0.2', S: '10.0.9.9' }
const CALLS = [{ who: 'A', port: 5000 }, { who: 'B', port: 5000 }, { who: 'A', port: 5001 }] as const
/** The same three packets under both rules. */
export const sockets: View = view<{ proto?: 'UDP' | 'TCP' }>({
  controls: (d) => [{ kind: 'choice', key: 'proto', label: 'All segments are', options: [['UDP', 'UDP'], ['TCP', 'TCP']], value: d.proto ?? 'UDP' }],
  make: (d, input) => {
    const proto = (input.proto ?? d.proto ?? 'UDP') as 'UDP' | 'TCP'
    const all: (Socket & { peerName: string })[] = proto === 'UDP'
      ? [{ id: 'one', proto, port: 80, peerName: 'anybody' }]
      : [{ id: 'a', proto, port: 80, peer: { ip: IP.A, port: 5000 }, peerName: 'A : 5000' }, { id: 'b', proto, port: 80, peer: { ip: IP.B, port: 5000 }, peerName: 'B : 5000' }, { id: 'l', proto, port: 80, peerName: 'none, listens' }]
    const got = new Map<string, string[]>()
    const panels = (hit?: string, packet?: MapPacket): Panel[] => [
      {
        kind: 'map', id: 'map', nodes: [
          { id: 'A', part: 'laptop', name: 'A', note: IP.A, at: [0, 0] }, { id: 'B', part: 'laptop', name: 'B', note: IP.B, at: [0, 1] },
          { id: 'R', part: 'router', name: 'Router', at: [1, 0] }, { id: 'S', part: 'server', name: 'Server', note: IP.S, at: [2, 0] },
        ],
        links: [{ a: 'A', b: 'R' }, { a: 'B', b: 'R' }, { a: 'R', b: 'S' }], packets: packet ? [packet] : [],
      } satisfies MapPanel,
      { kind: 'table', id: 't', beside: true, title: `Sockets on the server, ${proto} port 80`, cols: ['Other side', 'Has received'], rows: all.map((s) => ({ id: s.id, cells: [s.peerName, (got.get(s.id) ?? []).join(', ')], tone: now(s.id === hit) })) },
    ]
    const n = net('Which socket gets it?')
    n.step(proto === 'UDP' ? 'One socket at UDP port 80' : 'Three sockets at TCP port 80', proto === 'UDP' ? 'A UDP socket knows only its own address and port. Everybody who writes to this port comes in here.' : 'Two are connections, each with its own other side. The third one listens for new clients. All have the same local port.', panels())
    CALLS.forEach((c, i) => {
      const ends: Ends = { proto, from: { ip: IP[c.who], port: c.port }, to: { ip: IP.S, port: 80 } }
      const s = demux(all, ends)!
      got.set(s.id, [...(got.get(s.id) ?? []), `${c.who}:${c.port}`])
      const why = proto === 'UDP'
        ? [`Only the destination counts: port 80. The source goes along, so that the program can answer.`, `The same source port as before, from another machine. For UDP that makes no difference: same queue.`, `A second program on A. The same queue again: three senders, one socket.`]
        : [`All four values are compared: ${IP.A}, 5000, ${IP.S}, 80. They fit one connection.`, `The same source port, but another source address. So it is another connection.`, `No connection has port 5001 of A. A segment that fits none goes to the listening socket, which accepts only a SYN.`]
      n.step(`From ${c.who}, port ${c.port}`, why[i], panels(s.id, { id: `p${i}`, at: 'S', via: [c.who, 'R', 'S'], name: String(c.port), tone: 'now' }), i === 2 ? { result: proto === 'UDP' ? 'UDP: one queue for all' : 'TCP: one socket for each connection' } : {})
    })
    return n.done()
  },
})

/** A question and its answer: the two ports change places. */
export const swap: View = view<{ proto?: 'UDP' | 'TCP'; client?: number; server?: number; service?: string }>({
  controls: (d) => [{ kind: 'number', key: 'client', label: 'Port of the client', min: 49152, max: 65535, step: 1, value: d.client ?? 50000 }],
  make: (d, input) => {
    const client = Number(input.client ?? d.client ?? 50000)
    const [server, proto, service] = [d.server ?? 80, d.proto ?? 'TCP', d.service ?? 'web server']
    const panels = (from: number, to: number, at: 'C' | 'S', sent: boolean, hot?: string, back = false): Panel[] => [
      { kind: 'map', id: 'map', nodes: [{ id: 'C', part: 'laptop', name: 'Client', note: `port ${client}`, at: [0, 0] }, { id: 'R', part: 'router', name: 'Router', at: [1, 0] }, { id: 'S', part: 'server', name: 'Server', note: `port ${server}`, at: [2, 0] }], links: [{ a: 'C', b: 'R' }, { a: 'R', b: 'S' }], packets: [{ id: back ? 'answer' : 'question', at, name: proto, tone: 'now', ...(sent ? { via: back ? ['S', 'R', 'C'] : ['C', 'R', 'S'] } : {}) }] },
      { kind: 'header', id: 'h', layer: 'transport', title: back ? 'Ports of the answer' : 'Ports of the question', fields: [{ id: 'from', name: 'Source port', bits: 16, value: String(from), tone: now(hot === 'from') }, { id: 'to', name: 'Destination port', bits: 16, value: String(to), tone: now(hot === 'to') }] },
    ]
    const n = net('There and back')
    n.step('The client takes a free port', `Its system picks ${client}. Nobody has to know this number beforehand.`, panels(client, server, 'C', false, 'from'))
    n.step(`The question goes to port ${server}`, `That is where the ${service} waits. The client knew this number.`, panels(client, server, 'S', true, 'to'))
    n.step('The answer turns the ports round', `The server reads the source port and uses it as the destination.`, panels(server, client, 'S', false, 'to', true))
    n.step('Back at the right program', `Port ${client} belongs to the program that asked.`, panels(server, client, 'C', true, undefined, true), { result: `${client} to ${server}, then ${server} to ${client}` })
    return n.done()
  },
})

/* --------------------------------------------------------- the UDP header */

export const udp: View = view<{ data?: number }>({
  controls: (d) => [{ kind: 'number', key: 'data', label: 'Bytes of data', min: 0, max: 65507, step: 1, value: d.data ?? 512 }],
  make: (d, input) => {
    const data = Number(input.data ?? d.data ?? 512)
    const len = data + 8
    const panels = (k: number, hot: string[], tex: string[]): Panel[] => {
      const f = (id: string, name: string, value: string, at: number): HeaderPanel['fields'][number] => ({ id, name, bits: 16, value: k >= at ? value : undefined, tone: now(hot.includes(id)) })
      return [
        { kind: 'unit', id: 'u', rows: [
          { id: 'app', name: 'The program gives', segs: [{ id: 'd', layer: 'app', name: 'data', note: `${data} B`, size: 4 }] },
          ...(k > 0 ? [{ id: 'udp', name: 'UDP sends', segs: [{ id: 'h', layer: 'transport' as const, name: 'UDP', note: '8 B', size: 1, tone: now(k === 1) }, { id: 'd', layer: 'app' as const, name: 'data', note: `${data} B`, size: 4 }] }] : []),
          ...(k > 3 ? [{ id: 'ip', name: 'IP sends', segs: [{ id: 'i', layer: 'network' as const, name: 'IP', note: '20 B', size: 1, tone: now(k === 4) }, { id: 'h', layer: 'transport' as const, name: 'UDP', note: '8 B', size: 1 }, { id: 'd', layer: 'app' as const, name: 'data', note: `${data} B`, size: 3 }] }] : []),
        ] },
        ...(tex.length ? [{ kind: 'formula' as const, id: 'f', beside: true, lines: tex.map((x, i) => ({ id: `l${i}`, tex: x })) }] : []),
        { kind: 'header', id: 'h', layer: 'transport', title: 'The UDP header', fields: [f('from', 'Source port', '50000', 1), f('to', 'Destination port', '53', 1), f('len', 'Length', String(len), 2), f('sum', 'Checksum', 'computed', 3)] },
      ]
    }
    const n = net('Eight bytes and nothing more')
    n.step('One write, one datagram', `The program hands over ${data} bytes. UDP never cuts them and never joins them with others.`, panels(0, [], []))
    n.step('Two ports, two bytes each', 'They say which program sends and which one shall receive. The source port is there for the answer.', panels(1, ['from', 'to'], [String.raw`\text{Length} = \now{8} + \,?`]))
    n.step('The length counts the header too', `The header is always 8 bytes. With the data that makes ${len}. The smallest possible value is 8.`, panels(2, ['len'], [String.raw`\text{Length} = 8 + \now{\text{data}}`, String.raw`= 8 + ${data} = ${len}`]))
    n.step('The checksum covers more than UDP', 'Header, data, and both IP addresses, so that a datagram at the wrong machine is noticed. It finds damage; nobody repairs it.', panels(3, ['sum'], [String.raw`\text{Length} = 8 + ${data} = ${len}`]))
    n.step('How much fits at most?', `An IPv4 packet has at most 65535 bytes, with its own 20. So one datagram holds at most 65507 bytes of data.`, panels(4, [], [String.raw`\text{data}_{\max} = 65535 \now{- 20} - 8`, String.raw`= 65507`]), { result: `Length ${len}, IP packet ${len + 20} bytes` })
    return n.done()
  },
})

/* ----------------------------------------------------------- the checksum */

const hex = (n: number) => n.toString(16).toUpperCase().padStart(4, '0')
const cells = (n: number, tone?: (i: number) => Tone | undefined) => [...n.toString(2).padStart(16, '0')].map((v, i) => ({ v, tone: tone?.(i) }))
export const sum: View = view<{ words: string[]; damage?: string }>({
  problems: (d) => (d.words?.length >= 2 && d.words.length <= 4 && d.words.every((w) => /^[0-9A-F]{4}$/.test(w)) ? [] : ['two to four words of four hex digits']),
  controls: (d) => [{ kind: 'choice', key: 'damage', label: 'On the way', options: [['none', 'nothing happens'], ['bit', 'one bit is flipped'], ['swap', 'two words change places']], value: d.damage ?? 'none' }],
  make: (d, input) => {
    const words = d.words.map((w) => parseInt(w, 16))
    const damage = input.damage ?? d.damage ?? 'none'
    const row = (id: string, name: string, v: number, tone?: Tone) => ({ id, name, cells: cells(v, () => tone) })
    const panel = (rows: ReturnType<typeof row>[]): Panel => ({ kind: 'bits', id: 'b', group: 4, wrap: 16, rows })
    const n = net('Sixteen bits that check the rest')
    const adds = addWords(words)
    n.step('Cut everything into 16-bit words', `${words.length} words here: ${words.map(hex).join(', ')}. An odd last byte would get a zero byte behind it.`, [panel([row('a', hex(words[0]), words[0], 'now')])])
    for (let i = 1; i < words.length; i++) {
      const { plain, sum: s } = adds[i]
      const over = plain > 0xffff
      n.step(`Add ${hex(words[i])}`, over ? `The sum needs a 17th bit. That carry is not thrown away: it is added again at the right end. ${hex(plain & 0xffff)} + 1 = ${hex(s)}.` : 'No carry out of the 16 bits this time.', [panel([row('a', hex(adds[i - 1].sum), adds[i - 1].sum), row('b', hex(words[i]), words[i], 'now'), row('s', hex(s), s, 'done')])])
    }
    const total = adds.at(-1)!.sum
    const c = checksum(words)
    n.step('Flip every bit', `That is the checksum, ${hex(c)}. Sum and checksum fill each other up: together they are all ones.`, [panel([row('a', hex(total), total), row('b', hex(c), c, 'now'), row('s', 'FFFF', 0xffff, 'done')])])
    const got = [...words]
    if (damage === 'bit') got[0] ^= 1 << 5
    if (damage === 'swap') [got[0], got[1]] = [got[1], got[0]]
    const seen = addWords(got).at(-1)!.sum
    const all = addWords([...got, c]).at(-1)!.sum
    const why = damage === 'none' ? 'Nothing was damaged, and the sum of all words with the checksum is all ones.' : damage === 'bit' ? `The first word came as ${hex(got[0])}. The sum is not all ones any more. The segment is dropped, and no word is said about it.` : 'The first two words changed places. A sum does not depend on the order, so this damage passes unseen.'
    n.step(all === 0xffff ? 'The receiver adds all: FFFF' : `The receiver adds all: ${hex(all)}`, why, [panel([row('a', hex(seen), seen), row('b', hex(c), c), row('s', hex(all), all, all === 0xffff ? 'done' : 'bad')])], { result: damage === 'none' ? `Checksum ${hex(c)}` : damage === 'bit' ? 'Damage found' : 'Damage not found' })
    return n.done()
  },
})

/* ------------------------------------------------------------- UDP or TCP */

interface Need { need: string; udp: string; tcp: string; for: 'UDP' | 'TCP'; why: string }
const APPS: Record<string, { name: string; needs: Need[]; end: string }> = {
  file: { name: 'File download', end: 'Every byte must be there.', needs: [
    { need: 'No byte missing', udp: 'may lose', tcp: 'sends again', for: 'TCP', why: 'One wrong byte can spoil a program or a picture. Somebody must notice a loss and repair it.' },
    { need: 'The right order', udp: 'as they come', tcp: 'kept', for: 'TCP', why: 'Packets may take different ways. TCP puts them in order before the program sees them.' },
    { need: 'Low delay', udp: 'yes', tcp: 'may wait', for: 'UDP', why: 'Pleasant, but a file that comes a second later is as good.' }] },
  call: { name: 'Voice call', end: 'A late word is as bad as a lost one.', needs: [
    { need: 'Low delay', udp: 'yes', tcp: 'may wait', for: 'UDP', why: 'Sound that comes after its moment cannot be played any more.' },
    { need: 'No byte missing', udp: 'may lose', tcp: 'sends again', for: 'TCP', why: 'Not needed: 20 ms of silence are hardly heard. Sending again would hold up everything behind it.' },
    { need: 'A steady rate', udp: 'as you like', tcp: 'slows down', for: 'UDP', why: 'Speech makes the same number of bytes in every second. TCP would send less when it notices congestion.' }] },
  dns: { name: 'DNS question', end: 'One small question, one small answer.', needs: [
    { need: 'No round trip before', udp: 'none', tcp: 'one RTT', for: 'UDP', why: 'The question fits into one packet. A handshake would double the time.' },
    { need: 'No memory at the server', udp: 'none', tcp: 'a connection', for: 'UDP', why: 'A name server answers a great many clients. With UDP it can forget each of them at once.' },
    { need: 'Repair of a loss', udp: 'ask again', tcp: 'sends again', for: 'TCP', why: 'The program does it: no answer after a while, so it asks once more. For long answers DNS uses TCP.' }] },
  mail: { name: 'Email', end: 'Every byte must be there.', needs: [
    { need: 'No byte missing', udp: 'may lose', tcp: 'sends again', for: 'TCP', why: 'A letter with holes is of no use, and the reader could not know.' },
    { need: 'The right order', udp: 'as they come', tcp: 'kept', for: 'TCP', why: 'A message with a picture is many segments long.' }] },
  many: { name: 'One sender, many receivers', end: 'A connection has exactly two ends.', needs: [
    { need: 'Multicast', udp: 'yes', tcp: 'no', for: 'UDP', why: 'A TCP connection has one other side with one ACK number. Many receivers do not fit into it.' },
    { need: 'No byte missing', udp: 'may lose', tcp: 'sends again', for: 'TCP', why: 'If it is needed, the program must do it itself, above UDP.' }] },
}
export const choose: View = view<{ app?: string }>({
  problems: (d) => (!d.app || APPS[d.app] ? [] : [`no program ${d.app}`]),
  controls: (d) => [{ kind: 'choice', key: 'app', label: 'Program', options: Object.entries(APPS).map(([k, a]): [string, string] => [k, a.name]), value: d.app ?? 'file' }],
  make: (d, input) => {
    const app = APPS[input.app ?? d.app ?? 'file']
    const winner = app.needs[0].for
    const table = (k: number): TablePanel => ({
      kind: 'table', id: 't', title: app.name, cols: ['It asks for', 'UDP', 'TCP'],
      rows: app.needs.slice(0, k).map((x, i) => ({ id: `n${i}`, cells: [x.need, x.udp, x.tcp], tones: [undefined, x.for === 'UDP' ? (i === k - 1 ? 'now' : 'done') : undefined, x.for === 'TCP' ? (i === k - 1 ? 'now' : 'done') : undefined] })),
    })
    const n = net('UDP or TCP?')
    app.needs.forEach((x, i) => n.step(x.need, x.why, [table(i + 1)]))
    n.step(`${app.name}: ${winner}`, `${app.end} The first line decides; the others can be arranged by the program or are not needed.`, [table(app.needs.length)], { result: winner })
    return n.done()
  },
})

/* --------------------------------------------------- the calls of a program */

type Order = 'right' | 'no-bind' | 'no-listen' | 'accept-first'
const ONE = 50
interface Call { at: number; who: 'Server' | 'Client'; call: string; kernel: string; title: string; text: string; bad?: boolean }
export const calls: View = view<{ order?: Order; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'order', label: 'The server program', options: [['right', 'does it right'], ['no-bind', 'forgets bind'], ['no-listen', 'forgets listen'], ['accept-first', 'calls accept before listen']], value: d.order ?? 'right' }]),
  make: (d, input) => {
    const order = (input.order ?? d.order ?? 'right') as Order
    const refused = order === 'no-bind' || order === 'no-listen'
    const sends: Send[] = order === 'accept-first' ? [] : [
      { id: 'syn', from: 'c', to: 's', at: 70, tt: 0, tp: ONE, name: 'SYN to 80', layer: 'transport' },
      ...(refused ? [{ id: 'rst', from: 's', to: 'c', at: 70 + ONE, tt: 0, tp: ONE, name: 'RST', layer: 'transport' as const, tone: 'bad' as const }] : [
        { id: 'sa', from: 's', to: 'c', at: 70 + ONE, tt: 0, tp: ONE, name: 'SYN+ACK', layer: 'transport' as const },
        { id: 'ack', from: 'c', to: 's', at: 70 + 2 * ONE, tt: 0, tp: ONE, name: 'ACK', layer: 'transport' as const },
        { id: 'data', from: 'c', to: 's', at: 70 + 3 * ONE, tt: 0, tp: ONE, name: '100 bytes', layer: 'transport' as const },
      ]),
    ]
    const list: Call[] = [
      { at: 5, who: 'Server', call: 'socket()', kernel: 'an empty socket', title: 'socket: a place in the kernel', text: 'The program gets a number for it. It has no address, no port and no other side. Nothing travels.' },
      ...(order === 'no-bind' ? [] : [{ at: 20, who: 'Server' as const, call: 'bind(80)', kernel: 'port 80 is taken', title: 'bind: this port is mine', text: 'Clients must know the port beforehand, so a server chooses it. Still nothing travels.' }]),
      ...(order === 'accept-first' ? [{ at: 40, who: 'Server' as const, call: 'accept()', kernel: 'error', title: 'accept on an active socket: error', text: 'The socket does not listen, so it has no queue to take a client from. The call returns at once with an error.', bad: true }] : []),
      ...(order === 'no-listen' || order === 'accept-first' ? [] : [
        { at: 35, who: 'Server' as const, call: 'listen()', kernel: order === 'no-bind' ? 'waits at port 41873' : 'passive, with a queue', title: order === 'no-bind' ? 'listen without a port' : 'listen: from active to passive', text: order === 'no-bind' ? 'The kernel has to take a free port itself, here 41873. No client can guess that number.' : 'From now on the kernel answers a SYN to port 80, and keeps finished connections in a queue. The program itself does not wait.' },
        ...(order === 'right' ? [{ at: 50, who: 'Server' as const, call: 'accept()', kernel: 'queue empty: sleep', title: 'accept: give me a client', text: 'The queue is empty, so the program sleeps here. No segment is sent by this call.' }] : []),
      ]),
      ...(order === 'accept-first' ? [] : [{ at: 80, who: 'Client' as const, call: 'connect(80)', kernel: 'free port, SYN', title: 'connect: the only call that sends SYN', text: 'The client needs no bind: its kernel takes a free port. The program sleeps until the answer comes.' }]),
      ...(refused ? [{ at: 70 + 2 * ONE, who: 'Client' as const, call: 'connect', kernel: 'error: refused', title: 'RST: connection refused', text: order === 'no-listen' ? 'Port 80 is taken, but its socket is not passive. For the kernel nobody waits there.' : 'Nobody waits at port 80. The server sits at 41873 and hears nothing of this.', bad: true }] : []),
      ...(order === 'right' ? [
        { at: 70 + 2 * ONE, who: 'Client' as const, call: 'connect', kernel: 'returns', title: 'connect returns after one RTT', text: 'The SYN+ACK is here, so the client is connected. Both kernels did this; the server program is still asleep.' },
        { at: 70 + 3 * ONE, who: 'Server' as const, call: 'accept', kernel: 'returns a new socket', title: 'accept returns a new socket', text: 'It belongs to this client alone. The old socket goes on listening. Both have the local port 80.' },
        { at: 70 + 4 * ONE, who: 'Server' as const, call: 'recv()', kernel: 'returns 100 bytes', title: 'recv: on the new socket', text: 'The client called send. The server reads from the socket that accept returned, never from the listening one.' },
      ] : []),
    ]
    const span = order === 'accept-first' ? 120 : refused ? 200 : 290
    const panels = (k: number): Panel[] => [
      { kind: 'time', id: 'wire', span, now: list[k].at, unit: '', lanes: [{ id: 'c', name: 'Client', x: 0 }, { id: 's', name: 'Server', x: ONE }], sends, moments: list.slice(0, k + 1).map((c, i) => ({ id: `m${i}`, lane: c.who === 'Client' ? 'c' : 's', at: c.at, label: '', side: c.who === 'Client' ? ('left' as const) : ('right' as const), tone: c.bad ? ('bad' as const) : now(i === k) })) } satisfies TimePanel,
      { kind: 'table', id: 'log', beside: true, cols: ['Program', 'Call', 'The kernel'], rows: list.slice(0, k + 1).map((c, i) => ({ id: `c${i}`, cells: [c.who, c.call, c.kernel], tone: c.bad ? ('bad' as const) : now(i === k) })) },
    ]
    const n = net('Two programs and their kernels')
    list.forEach((c, k) => n.step(c.title, c.text, panels(k), k === list.length - 1 ? { result: order === 'right' ? 'socket, bind, listen, accept, recv' : c.title } : {}))
    return n.done()
  },
})

/* --------------------------------------------- connect before accept: the queue */

export const queue: View = view<{ clients?: number; room?: number }>({
  controls: (d) => [{ kind: 'choice', key: 'clients', label: 'Clients that call', options: [['1', '1'], ['2', '2'], ['3', '3']], value: String(d.clients ?? 1) }],
  make: (d, input) => {
    const many = Number(input.clients ?? d.clients ?? 1)
    const room = d.room ?? 2
    const GAP = 60
    const sends: Send[] = []
    for (let i = 0; i < many; i++) {
      const t = 20 + i * GAP
      sends.push({ id: `syn${i}`, from: 'c', to: 's', at: t, tt: 0, tp: ONE, name: `SYN ${i + 1}`, layer: 'transport' })
      if (i < room) sends.push({ id: `sa${i}`, from: 's', to: 'c', at: t + ONE, tt: 0, tp: ONE, name: i === 0 ? 'SYN+ACK' : '', layer: 'transport' }, { id: `ack${i}`, from: 'c', to: 's', at: t + 2 * ONE, tt: 0, tp: ONE, name: i === 0 ? 'ACK' : '', layer: 'transport' })
    }
    const full = many > room
    const inside = Math.min(many, room)
    const done = 20 + (many - 1) * GAP + 3 * ONE
    const panels = (t: number, waiting: number, server: string, connect: string[], hot?: 'q' | 's' | 'c'): Panel[] => [
      { kind: 'time', id: 'wire', span: done + 40, now: t, unit: '', lanes: [{ id: 'c', name: many > 1 ? 'Clients' : 'Client', x: 0 }, { id: 's', name: 'Server', x: ONE }], sends },
      { kind: 'table', id: 'q', beside: true, cols: ['', ''], rows: [
        { id: 'prog', cells: ['Server program', server], tone: now(hot === 's') },
        ...Array.from({ length: room }, (_, i) => ({ id: `q${i}`, cells: [`Queue, place ${i + 1}`, i < waiting ? `client ${i + 1}` : 'empty'], tone: now(hot === 'q' && i === waiting - 1) })),
        ...connect.map((c, i) => ({ id: `c${i}`, cells: [`connect of client ${i + 1}`, c], tone: hot === 'c' ? now(true) : undefined })),
      ] },
    ]
    const idle = Array.from({ length: many }, () => 'not yet')
    const n = net('Who shakes hands?')
    n.step('The server program is stopped after listen', 'Its turn on the processor is over. It has not called accept. But the socket is passive, and the kernel is always there.', panels(5, 0, 'not running', idle))
    n.step('A SYN arrives', 'The kernel answers it. It does not need the program for that.', panels(20 + ONE + 6, 0, 'not running', idle.map((_, i) => (i === 0 ? 'waits' : 'not yet'))))
    n.step('connect returns successfully', 'The SYN+ACK is here. The client is connected to a program that is still not running, and may even send data.', panels(20 + 2 * ONE, 0, 'not running', idle.map((_, i) => (i === 0 ? 'has returned' : 20 + i * GAP <= 20 + 2 * ONE ? 'waits' : 'not yet')), 'c'))
    n.step(inside > 1 ? 'Finished connections wait in the queue' : 'The finished connection waits in the queue', full ? `The queue has ${room} places. Client 3 gets no answer to its SYN: its connect goes on waiting, and its kernel sends the SYN again.` : `The kernel keeps it, with all data that comes. The queue has ${room} places.`, panels(done, inside, 'not running', idle.map((_, i) => (i < room ? 'has returned' : 'waits')), 'q'))
    n.step('accept only takes one out', 'The program runs again and calls accept. It returns at once, because the work was done long ago.', panels(done + 30, inside - 1, 'has client 1', idle.map((_, i) => (i < room ? 'has returned' : 'waits')), 's'), { result: full ? 'Queue full: connect waits' : 'connect returns before accept is called' })
    return n.done()
  },
})

/* ------------------------------------------------------------- connected UDP */

export const peer: View = view<{ then?: 'C' | 'none' }>({
  controls: (d) => [{ kind: 'choice', key: 'then', label: 'The second connect names', options: [['C', 'C'], ['none', 'nobody']], value: d.then ?? 'C' }],
  make: (d, input) => {
    const then = input.then ?? d.then ?? 'C'
    const panels = (who: string, sent: string, packet?: MapPacket, hot?: number): Panel[] => [
      { kind: 'map', id: 'map', nodes: [{ id: 'P', part: 'laptop', name: 'P', note: 'port 5000', at: [0, 0] }, { id: 'R', part: 'router', name: 'Router', at: [1, 0] }, { id: 'B', part: 'server', name: 'B', at: [2, 0] }, { id: 'C', part: 'server', name: 'C', at: [2, 1] }], links: [{ a: 'P', b: 'R' }, { a: 'R', b: 'B' }, { a: 'R', b: 'C' }], packets: packet ? [packet] : [] },
      { kind: 'table', id: 's', beside: true, title: 'The UDP socket of P', cols: ['', ''], rows: [{ id: 'peer', cells: ['Other side', who], tone: now(hot === 0) }, { id: 'call', cells: ['Call', sent], tone: now(hot === 1) }] },
    ]
    const go = (id: string, a: string, b: string, tone: Tone = 'now'): MapPacket => ({ id, at: b, via: [a, 'R', b], name: 'UDP', tone })
    const n = net('connect without a connection')
    n.step('Without connect: anybody', 'Each sendto names its receiver. B now, C next: one socket can talk to both.', panels('nobody fixed', 'sendto(B)', go('p1', 'P', 'B'), 1))
    n.step('connect(B) writes one line', 'The kernel notes B as the other side. No packet is sent: UDP has no handshake, and B does not hear of it.', panels('B', 'connect(B)', undefined, 0))
    n.step('send needs no address now', 'The kernel puts in B by itself.', panels('B', 'send()', go('p2', 'P', 'B'), 1))
    n.step('A packet from C is not for this socket', 'The other side is fixed, so only B gets through. The kernel does not hand over what comes from C. One other side at a time.', panels('B', 'recv(): nothing', go('p3', 'C', 'P', 'bad')))
    if (then === 'C') {
      n.step('connect(C): the line is overwritten', 'A second connect is allowed on a UDP socket. There is no connection that could be in the way.', panels('C', 'connect(C)', undefined, 0))
      n.step('Now everything goes to C', 'And B is shut out in turn.', panels('C', 'send()', go('p4', 'P', 'C'), 1), { result: 'One other side at a time, changed as often as you like' })
    } else {
      n.step('connect to nobody: the line is wiped out', 'With the address family AF_UNSPEC the socket is as free as in the beginning.', panels('nobody fixed', 'connect(none)', undefined, 0))
      n.step('Again with anybody', 'sendto may name any receiver, and packets from all come in.', panels('nobody fixed', 'sendto(C)', go('p4', 'P', 'C'), 1), { result: 'A UDP socket can be disconnected again' })
    }
    return n.done()
  },
})
