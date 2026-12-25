/*
  Examples to copy: one short figure for each kind of panel and each kind of move
  (docs/ui/network-figures.md). /viz-lab?machine=cn/cn-00-example plays them as a scene.
*/
import { view, type Views } from '../../compiler/view.ts'
import { net, type BitRow, type Cell, type HeaderField, type Panel, type Seg } from '../picture.ts'
import { sender } from '../panels/ruler.ts'
import { MACHINES, SITE, TO_SERVER, world, type Name } from '../world.ts'

/** Long division without borrowing, one entry for each row that is subtracted. */
function divide(bits: string, by: string) {
  const work = [...bits].map(Number)
  const rows: { at: number; left: string }[] = []
  for (let i = 0; i + by.length <= work.length; i++) {
    if (!work[i]) continue
    for (let j = 0; j < by.length; j++) work[i + j] ^= Number(by[j])
    rows.push({ at: i, left: work.join('') })
  }
  return { rows, rest: work.slice(1 - by.length).join('') }
}

const segs = (n: number): Seg[] => [
  ...(n > 2 ? [{ id: 'eth', layer: 'link' as const, name: 'Ethernet', note: '18 B', size: 18, tone: n === 3 ? ('now' as const) : undefined }] : []),
  ...(n > 1 ? [{ id: 'ip', layer: 'network' as const, name: 'IP', note: '20 B', size: 20, tone: n === 2 ? ('now' as const) : undefined }] : []),
  ...(n > 0 ? [{ id: 'tcp', layer: 'transport' as const, name: 'TCP', note: '20 B', size: 20, tone: n === 1 ? ('now' as const) : undefined }] : []),
  { id: 'data', layer: 'app' as const, name: 'GET /', note: '100 B', size: 100 },
]
const short = (n: number) => segs(n).map((s) => ({ layer: s.layer, name: s.layer === 'link' ? 'E' : s.layer === 'app' ? 'GET' : s.name }))

/** The Internet checksum over the words of the header, its own field taken as 0. */
function checksum(ttl: number): string {
  const ips = [MACHINES.laptop, MACHINES.server].flatMap((m) => m.ports.lan.ip.split('.').map(Number))
  const words = [0x4500, 140, 7214, 0x4000, ttl * 256 + 6, ...[0, 2, 4, 6].map((i) => ips[i] * 256 + ips[i + 1])]
  let sum = words.reduce((a, b) => a + b, 0)
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16)
  return (~sum & 0xffff).toString(16).padStart(4, '0')
}

const header = (ttl: number, was?: number): HeaderField[] => [
  { id: 'ver', name: 'Version', short: 'Ver', bits: 4, value: '4' },
  { id: 'hlen', name: 'HLEN', bits: 4, value: '5' },
  { id: 'tos', name: 'Service', bits: 8, value: '0' },
  { id: 'len', name: 'Total length', bits: 16, value: '140' },
  { id: 'id', name: 'Identification', bits: 16, value: '7214' },
  { id: 'flags', name: 'Flags', bits: 3, value: 'DF' },
  { id: 'offset', name: 'Fragment offset', bits: 13, value: '0' },
  { id: 'ttl', name: 'Time to live', short: 'TTL', bits: 8, value: String(ttl), was: was === undefined ? undefined : String(was), tone: was === undefined ? undefined : 'now' },
  { id: 'proto', name: 'Protocol', bits: 8, value: '6' },
  { id: 'sum', name: 'Header checksum', bits: 16, value: checksum(ttl) },
  { id: 'src', name: 'Source address', bits: 32, value: MACHINES.laptop.ports.lan.ip },
  { id: 'dst', name: 'Destination address', bits: 32, value: MACHINES.server.ports.lan.ip },
]

export const views: Views = {
  /** Panels `map` and `unit`: a unit is wrapped, then travels over several links. */
  wrap: view({
    make: () => {
      const n = net('Wrapped, then sent')
      const near: Name[] = ['laptop', 'switch', 'home', 'r1']
      const unit = (k: number): Panel => ({ id: 'unit', kind: 'unit', rows: [{ id: 'u', name: '', segs: segs(k) }] })
      const says = ['The program wants a page. This is all it has to say.', 'TCP writes in front which program asked, so that the answer finds it.', 'IP writes in front which machine it is for: every router on the way reads this.', 'Ethernet writes in front which card on this one cable comes next.']
      says.forEach((why, k) => n.step(['The request', 'TCP adds its header', 'IP adds its header', 'Ethernet adds its header'][k], why, [world({ only: near, packets: [{ id: 'p', at: 'laptop', segs: short(k) }], tones: { laptop: 'now' } }), unit(k)]))
      n.step('Across the switch', 'The switch reads only the outermost header and passes the frame on as it is.', [world({ only: near, packets: [{ id: 'p', at: 'home', via: ['laptop', 'switch'], segs: short(3) }], tones: { home: 'now' } }), unit(3)])
      n.step('A copy for everybody', 'A broadcast is copied: one frame came in, one leaves on every other port.', [world({ packets: [{ id: 'a', at: 'phone', via: ['switch'], from: 'p', name: 'ARP' }, { id: 'b', at: 'printer', via: ['switch'], from: 'p', name: 'ARP' }, { id: 'c', at: 'home', via: ['switch'], from: 'p', name: 'ARP' }], only: ['laptop', 'phone', 'printer', 'switch', 'home', 'r1'] })])
      return n.done()
    },
  }),
  /** Panels `map` and `header`: one field changes at each router. */
  hop: view({
    make: () => {
      const n = net('One field falls at each router')
      const at = (stop: Name, via: Name[], ttl: number, was?: number): Panel[] => [
        world({ only: TO_SERVER, packets: [{ id: 'p', at: stop, via, name: 'IP', tone: 'now' }], tones: { [stop]: 'now' } }),
        { id: 'ip', kind: 'header', layer: 'network', title: 'The IPv4 header', fields: header(ttl, was) },
      ]
      n.step('It leaves with 64', `The laptop writes both addresses once. ${SITE} is ${MACHINES.server.ports.lan.ip}.`, at('laptop', [], 64))
      n.step('63 after the home router', 'Every router takes one away. A packet that runs in a circle therefore dies.', at('home', ['laptop', 'switch'], 63, 64))
      n.step('62 after R1', 'The addresses stay. (NAT is left out here; it would change the source.)', at('r1', ['home'], 62, 63))
      return n.done()
    },
  }),
  /** Panel `bits`: rows under each other, brackets, a row that is subtracted. */
  crc: view<{ message: string; by: string }>({
    controls: (d) => [{ kind: 'text', key: 'message', label: 'Message, 0 and 1', tries: [d.message, '101100'], max: 10 }],
    make: (d, input) => {
      if (!/^1[01]{2,9}$/.test(input.message)) throw new Error('Write 3 to 10 bits that start with 1.')
      const r = d.by.length - 1
      const all = input.message + '0'.repeat(r)
      const { rows, rest } = divide(all, d.by)
      const cells = (t: string, tone?: Cell['tone']): Cell[] => [...t].map((v) => ({ v, tone }))
      const n = net('CRC: divide without borrowing')
      const top: BitRow = { id: 'top', name: 'Sent', cells: all.split('').map((v, i) => ({ v, tone: i >= input.message.length ? 'seen' : undefined })) }
      const show = (more: BitRow[]): Panel[] => [{ id: 'b', kind: 'bits', rows: [top, ...more], ranges: [{ id: 'zeros', row: 'top', from: input.message.length, to: all.length - 1, label: `${r} zeros` }] }]
      n.step(`Append ${r} zeros`, `The divisor ${d.by} has degree ${r}, so the remainder has ${r} bits and needs that many places.`, show([]))
      const done: BitRow[] = []
      rows.forEach(({ at, left }, i) => {
        const line: BitRow = { id: `d${i}`, cells: cells(d.by, 'now'), shift: at }
        n.step(`Put the divisor under bit ${at + 1}`, 'It starts under the first 1 that is left. Equal bits give 0, different bits give 1: there is no carry.', show([...done.slice(-2), line]))
        done.push({ ...line, cells: cells(d.by, 'gone') }, { id: `r${i}`, cells: cells(left), rule: true })
      })
      n.step(`The remainder is ${rest}`, 'These bits take the place of the zeros. The receiver divides again and must get 0.', show([{ id: `r${rows.length - 1}`, name: '', cells: [...rows.at(-1)!.left].map((v, i) => ({ v, tone: i >= input.message.length ? 'now' : 'gone' })) }]), { result: `CRC = ${rest}` })
      return n.done()
    },
  }),
  /** Panels `plot` and `formula`: the point can be pulled. */
  curve: view<{ a: number }>({
    controls: (d) => [{ kind: 'number', key: 'a', label: 'a', min: 0, max: 8, step: 0.5, value: d.a }],
    make: (_, input) => {
      const a = Number(input.a)
      const f = (x: number) => 1 / (1 + 2 * x)
      const pts = (to: number) => Array.from({ length: Math.round(to * 5) + 1 }, (_, i): [number, number] => [i / 5, f(i / 5)])
      const n = net('How busy is the wire?')
      const plot = (to: number, point: boolean): Panel => ({ id: 'plot', kind: 'plot', x: { label: 'a = Tp / Tt', min: 0, max: 8 }, y: { label: 'Share of the time the sender works', min: 0, max: 1 }, lines: [{ id: 'eta', name: '1 / (1 + 2a)', points: pts(to), tone: 'now' }], points: point ? [{ id: 'you', x: a, y: f(a), label: f(a).toFixed(2), drag: 'a' }] : [] })
      const lines = (k: number): Panel => ({ id: 'f', kind: 'formula', beside: true, lines: [
        { id: 'one', tex: k === 0 ? String.raw`\eta = \frac{\now{T_t}}{T_t + 2T_p}` : String.raw`\eta = \frac{T_t}{T_t + 2T_p}` },
        ...(k > 0 ? [{ id: 'two', tex: String.raw`= \frac{1}{1 + 2\now{a}}` }] : []),
        ...(k > 1 ? [{ id: 'three', tex: String.raw`= \frac{1}{1 + 2 \times ${a}} = ${f(a).toFixed(3)}`, tone: 'done' as const }] : []),
      ] })
      n.step('Work, then wait', 'The sender works for one transmission time and then waits for a round trip.', [plot(0, false), lines(0)])
      n.step('Only the ratio counts', 'Divide above and below by the transmission time. One number is left: a.', [plot(8, false), lines(1)])
      n.step(`For a = ${a}`, 'Pull the point: a long wire or a short frame leaves the sender idle.', [plot(8, true), lines(2)])
      return n.done()
    },
  }),
  /** Panels `time` and `table`. */
  wait: view({
    make: () => {
      const n = net('Send one, wait for its answer')
      const lanes = (s: string, r: string) => [{ id: 'S', name: 'Sender', x: 0, note: s }, { id: 'R', name: 'Receiver', x: 1, note: r }]
      const frame = { id: 'f0', from: 'S', to: 'R', at: 0, tt: 10, tp: 15, name: 'Frame 0' }
      const ack = { id: 'a0', from: 'R', to: 'S', at: 25, tt: 0.8, tp: 15, name: 'ACK 1' }
      const table = (k: number): Panel => ({ id: 't', kind: 'table', beside: true, cols: ['Part', 'Time'], rows: [['tt', 'Frame leaves', '10 ms'], ['tp', 'Last bit crosses', '15 ms'], ['tp2', 'Answer crosses', '15 ms']].slice(0, k).map(([id, a, b], i) => ({ id, cells: [a, b], tone: i === k - 1 ? 'now' : undefined })) })
      const time = (o: object): Panel => ({ id: 'st', kind: 'time', span: 44, unit: 'ms', lanes: lanes('ready', 'waiting'), sends: [], ...o }) as Panel
      n.step('Nothing is sent yet', 'Down is time, across is distance.', [time({ now: 0 }), table(0)])
      n.step('The frame leaves', 'Ten milliseconds pass until the last bit is on the wire.', [time({ now: 10, sends: [frame], braces: [{ id: 'tt', lane: 'S', from: 0, to: 10, label: 'Tt', tone: 'now' }], lanes: lanes('waiting', 'waiting') }), table(1)])
      n.step('It arrives', 'The last bit needs 15 ms more to cross.', [time({ now: 25, sends: [frame], braces: [{ id: 'tt', lane: 'S', from: 0, to: 10, label: 'Tt' }], lanes: lanes('waiting', 'has 0') }), table(2)])
      n.step('The answer is back', 'Only now may the next frame leave: 10 of 40 ms were used.', [time({ now: 40, sends: [frame, ack], braces: [{ id: 'tt', lane: 'S', from: 0, to: 10, label: 'Tt' }, { id: 'rtt', lane: 'S', from: 10, to: 40, label: '2 Tp', tone: 'now' }], lanes: lanes('ready', 'has 0') }), table(3)], { result: 'η = 10 / 40 = 25%' })
      return n.done()
    },
  }),
  /** Panel `ruler`: the window moves over the bytes. */
  ruler: view({
    make: () => {
      const n = net('A window slides over the bytes')
      const range = { from: 0, to: 6000, step: 1000 }
      const at = (acked: number, next: number): Panel[] => [sender(range, { id: 'bytes', acked, next, limit: acked + 3000 })]
      n.step('Three segments may leave', 'The window holds 3,000 bytes and nothing is on its way yet.', at(0, 0))
      n.step('All three are on their way', 'The window is full, so the sender has to wait.', at(0, 3000))
      n.step('The first is acknowledged', 'The left edge moves over it and the right edge moves as far: one more may leave.', at(1000, 3000))
      return n.done()
    },
  }),
}
