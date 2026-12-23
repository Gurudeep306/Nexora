/*
  The header pictures: its fields and who reads them, options, the checksum, a loop, what each box on the way changes, and
  what IP does not promise. Numbers come from ../rules/ip.ts, machines from ../world.ts.
*/
import { net, type HeaderField, type HeaderPanel, type MapPacket, type NetLesson, type Panel, type Tone } from '../picture.ts'
import { checksumAfter, fragment, headerWords, onesSum, parseIp, type Ipv4Header } from '../rules/ip.ts'
import { LINKS, MACHINES, TO_SERVER, world, type Name } from '../world.ts'

const n = (x: number) => x.toLocaleString('en-US')
export const hex = (w: number) => w.toString(16).padStart(4, '0')
export const LAPTOP = MACHINES.laptop.ports.lan.ip
export const PUBLIC = MACHINES.home.ports.wan.ip
export const SERVER = MACHINES.server.ports.lan.ip
const PROTOCOL: Record<number, string> = { 1: 'ICMP', 2: 'IGMP', 6: 'TCP', 17: 'UDP', 89: 'OSPF' }

export type Marks = Record<string, { tone?: Tone; was?: string }>
/** The header of a packet, its checksum worked out. */
export function headerPanel(h: Ipv4Header & { from: string; to: string }, marks: Marks = {}, shown?: string[]): HeaderPanel {
  const sum = headerWords(h)[5]
  const fields: HeaderField[] = [
    { id: 'version', name: 'Version', bits: 4, value: '4' },
    { id: 'hlen', name: 'HLEN', bits: 4, value: '5' },
    { id: 'tos', name: 'Service', bits: 8, value: '0' },
    { id: 'total', name: 'Total length', bits: 16, value: n(h.total) },
    { id: 'id', name: 'Identification', bits: 16, value: n(h.id) },
    { id: 'flags', name: 'Flags', bits: 3, value: h.dontFragment ? 'DF' : h.moreFragments ? 'MF' : '0' },
    { id: 'offset', name: 'Fragment offset', bits: 13, value: n(h.offset ?? 0) },
    { id: 'ttl', name: 'TTL', bits: 8, value: `${h.ttl}` },
    { id: 'protocol', name: 'Protocol', bits: 8, value: PROTOCOL[h.protocol] ?? `${h.protocol}` },
    { id: 'sum', name: 'Header checksum', bits: 16, value: hex(sum) },
    { id: 'source', name: 'Source address', bits: 32, value: h.from },
    { id: 'target', name: 'Destination address', bits: 32, value: h.to },
  ]
  return { id: 'header', kind: 'header', layer: 'network', fields: fields.map((f) => ({ ...f, ...marks[f.id], value: !shown || shown.includes(f.id) ? f.value : undefined })) }
}
export const packetOf = (from: string, to: string, o: Partial<Ipv4Header> = {}) => ({ total: 1500, id: 7238, ttl: 64, protocol: 6, source: parseIp(from), target: parseIp(to), from, to, ...o })
const now = (...ids: string[]): Marks => Object.fromEntries(ids.map((i) => [i, { tone: 'now' as const }]))

/* ── What is in the header? ── */

export function fieldsLesson(total: number, protocol: number): NetLesson {
  const h = packetOf(LAPTOP, SERVER, { total, protocol })
  const all = ['version', 'hlen', 'tos', 'total', 'id', 'flags', 'offset', 'ttl', 'protocol', 'sum', 'source', 'target']
  let seen: string[] = []
  const l = net('Each field has a reader')
  const way: Name[] = ['laptop', 'home', 'r1', 'r2', 'server']
  const map = (readers: Name[]) => world({ only: ['laptop', 'switch', 'home', 'r1', 'r2', 'server'], tones: Object.fromEntries(readers.map((r) => [r, readers.length === 1 ? 'now' : 'seen'])) })
  const add = (title: string, why: string, ids: string[], readers: Name[], result?: string) => {
    seen = [...seen, ...ids]
    l.step(title, why, [map(readers), headerPanel(h, now(ids[0]), seen)], result ? { result } : {})
  }
  add('Where to?', 'Every router reads the destination address to choose the next link. No router needs the source: that is for the answer.', ['target', 'source'], ['home', 'r1', 'r2'])
  add('Where does the header end?', 'HLEN counts words of 4 bytes: 5 × 4 = 20. Without options it is always 5. Version says that this is IPv4.', ['hlen', 'version', 'tos'], way.slice(1), '20 bytes')
  add('Where does the packet end?', `Total length counts bytes, header included. So the data has ${n(total)} − 20 = ${n(total - 20)} bytes. A short Ethernet frame is filled up, and this field tells the filling from the data.`, ['total'], ['server'])
  add('Which piece is it?', 'If a router cuts the packet, all pieces keep the identification. The offset gives the place in steps of 8 bytes; MF says that more follow.', ['id', 'flags', 'offset'], ['server'])
  add('Is it lost in a loop?', 'Each router takes 1 away. At 0 the packet is thrown away.', ['ttl'], ['home', 'r1', 'r2'])
  add('Is the header still right?', 'One wrong bit in the address would send it to a stranger. So every router checks the sum, over the header only.', ['sum'], ['home', 'r1', 'r2', 'server'])
  add('Who gets the data?', `The number ${protocol} means ${PROTOCOL[protocol] ?? 'another protocol'}. The target host hands the data to it. Ports are not here: they are in the TCP or UDP header.`, ['protocol'], ['server'])
  void all
  return l.done()
}

/* ── Options ── */

export function optionsLesson(routers: number): NetLesson {
  const l = net('Room for options')
  const slots = Math.floor((15 * 4 - 20 - 3) / 4)
  const taken = Math.min(routers, slots)
  const words = 5 + Math.ceil((3 + slots * 4) / 4)
  const row = (used: number): Panel => ({ id: 'words', kind: 'bits', wrap: 5, rows: [{ id: 'w', name: 'Words of 4 bytes', cells: Array.from({ length: 15 }, (_, i) => ({ v: i < 5 ? 'fixed' : i === 5 ? '3 B' : i - 6 < used ? `R${i - 5}` : '·', tone: i < 5 ? 'done' as const : i - 5 === used && used > 0 ? 'now' as const : undefined })) }] })
  const f = (lines: [string, string][]): Panel => ({ id: 'sum', kind: 'formula', lines: lines.map(([id, tex]) => ({ id, tex })) })
  l.step('HLEN has 4 bits', 'So it says 15 at most: 15 words of 4 bytes.', [row(0), f([['h', String.raw`15 \times 4 = \now{60}\ \text{bytes}`]])])
  l.step('20 are always used', 'What is left is the room for options.', [row(0), f([['h', String.raw`60 - \now{20} = 40\ \text{bytes}`]])])
  l.step('Record Route takes 3 for itself', 'One byte says which option it is, one how long it is, one where the next address goes.', [row(0), f([['h', String.raw`40 - \now{3} = 37`]])])
  l.step(`Room for ${slots} addresses`, 'An address has 4 bytes, and a part of an address is of no use. So round down.', [row(0), f([['h', String.raw`\lfloor 37 / \now{4} \rfloor = ${slots}`]])], { result: `${slots} addresses, HLEN ${words}` })
  for (let i = 1; i <= Math.min(taken, 3); i++) l.step(`Router ${i} writes its address`, 'The sender keeps all the slots free from the start. So the header does not grow on the way.', [row(i), f([['h', String.raw`\lfloor 37 / 4 \rfloor = ${slots}`]])])
  if (taken > 3) l.step(`Routers 4 to ${taken}`, 'Each one takes the next slot.', [row(taken), f([['h', String.raw`\lfloor 37 / 4 \rfloor = ${slots}`]])])
  l.step(routers > slots ? 'The list is full' : 'The way is written down', routers > slots ? `Router ${slots + 1} finds no free slot. It passes the packet on without writing. Paths today are often longer, so traceroute is used instead.` : `${taken} of ${slots} slots are used.`, [row(taken), f([['h', String.raw`\lfloor 37 / 4 \rfloor = ${slots}`]])])
  return l.done()
}

/* ── The checksum ── */

const WORDS = ['Version, HLEN, service', 'Total length', 'Identification', 'Flags, offset', 'TTL, protocol', 'Checksum', 'Source, front', 'Source, back', 'Destination, front', 'Destination, back']
export function checksumLesson(ttl: number, total: number): NetLesson {
  const h = packetOf(LAPTOP, SERVER, { ttl, total, protocol: 1, id: 0x1c46, dontFragment: true })
  const w = headerWords(h), empty = w.map((x, i) => (i === 5 ? 0 : x))
  const plain = empty.reduce((a, b) => a + b, 0)
  const rows = (words: number[], hot?: number): Panel => ({ id: 'words', kind: 'table', cols: ['Field', 'Word'], rows: words.map((x, i) => ({ id: `${i}`, cells: [WORDS[i], hex(x)], tone: i === hot ? 'now' as const : undefined })) })
  const f = (lines: [string, string][]): Panel => ({ id: 'sum', kind: 'formula', beside: true, lines: lines.map(([id, s]) => ({ id, tex: s })) })
  const t = (x: number | string) => String.raw`\mathtt{${typeof x === 'number' ? x.toString(16) : x}}`
  const next = headerWords({ ...h, ttl: ttl - 1 })
  const c = plain >> 16
  const l = net('The header checks itself')
  l.step('Ten words of 16 bits', 'Put 0 where the checksum will stand.', [rows(empty, 5), f([])])
  l.step('Add them all', `The sum is longer than 16 bits: ${c} was carried out at the front.`, [rows(empty), f([['s', String.raw`\textstyle\sum = ${t(plain)}`]])])
  l.step('Bring the carry back', 'Add what fell out at the front to the end. So no bit is lost, and it does not matter in which order you add.', [rows(empty), f([['s', String.raw`\textstyle\sum = ${t(plain)}`], ['c', String.raw`${t(hex(plain % 65536))} + \now{${t(c)}} = ${t(hex(onesSum(empty)))}`]])])
  l.step('Turn every bit round', 'This is the checksum. The sender writes it into its place.', [rows(w, 5), f([['c', String.raw`${t('ffff')} - ${t(hex(onesSum(empty)))} = \now{${t(hex(w[5]))}}`]])], { result: `checksum ${hex(w[5])}` })
  l.step('A router checks', 'It adds all ten words, the checksum too. A number and its opposite make only ones.', [rows(w), f([['c', String.raw`\textstyle\sum = \now{${t('ffff')}}`]])], { result: 'the header is right' })
  l.step(`Then TTL goes from ${ttl} to ${ttl - 1}`, 'TTL is the front half of its word, so the word falls by 0100. The old checksum is now wrong.', [rows(next.map((x, i) => (i === 5 ? w[5] : x)), 4), f([['m', String.raw`${t(hex(w[4]))} \to ${t(hex(next[4]))}`]])])
  l.step('Mend it, do not add again', 'The sum fell by 0100, so its opposite rises by 0100. Every router does this for every packet, so it must be quick.', [rows(next, 5), f([['m', String.raw`${t(hex(w[4]))} \to ${t(hex(next[4]))}`], ['n', String.raw`${t(hex(w[5]))} + ${t('0100')} = \now{${t(hex(checksumAfter(w[5], w[4], next[4])))}}`]])], { result: `new checksum ${hex(next[5])}` })
  return l.done()
}

/* ── A loop ── */

export function loopLesson(ttl: number, counts: boolean): NetLesson {
  const only: Name[] = ['laptop', 'switch', 'home', 'r1', 'r2', 'r3']
  const path: Name[] = ['laptop', 'home', ...Array.from({ length: 24 }, (_, i) => (['r1', 'r2', 'r3'] as const)[i % 3])]
  const l = net('A packet that never arrives')
  const pack = (i: number, left: number, tone: Tone = 'now'): MapPacket[] => [{ id: 'p', at: path[i], via: i === 1 ? ['switch'] : undefined, name: counts ? `TTL ${left}` : 'IP', tone }]
  const show = (i: number, left: number, tone?: Tone) => [world({ only, packets: pack(i, left, tone) })]
  l.step('Three tables that disagree', 'R1 says: by R2. R2 says: by R3. R3 says: by R1. This happens for a short time while routes change.', show(0, ttl))
  let left = ttl
  const stops = counts ? ttl : 8
  for (let i = 1; i <= stops; i++) {
    if (counts) left -= 1
    const at = MACHINES[path[i]].name
    if (counts && left === 0) {
      l.step(`${at} throws it away`, `TTL goes from 1 to 0. ${at} drops the packet and tells the sender: ICMP type 11, time exceeded.`, show(i, 0, 'bad'), { result: `gone after ${ttl} routers` })
      break
    }
    l.step(counts ? `${at}: TTL ${left + 1} becomes ${left}` : `${at} passes it on`, counts ? 'Each router takes 1 away before it sends the packet on.' : i < 4 ? 'Nothing in the packet says how long it has been on the way.' : 'It has been here before. No router remembers it.', show(i, left))
  }
  if (!counts) l.step('It goes round for ever', 'Every new packet to this target joins the ring. Soon the links carry nothing else. A counter in the packet is the cure.', show(stops, 0, 'bad'), { result: 'the loop fills up' })
  return l.done()
}

/* ── What does a box on the way change? ── */

export type Box = 'switch' | 'router' | 'narrow' | 'nat'
export function changeLesson(box: Box): NetLesson {
  const l = net('Before and after')
  const mtu = 576
  const before = packetOf(LAPTOP, SERVER)
  const at: Name = box === 'switch' ? 'switch' : box === 'nat' || box === 'router' ? 'home' : 'r1'
  const only: Name[] = ['laptop', 'switch', 'home', 'r1', 'r2', 'server']
  const map = (tone: Tone = 'now') => world({ only, packets: [{ id: 'p', at, via: at === 'switch' ? undefined : ['switch'], name: 'IP', tone }] })
  const sum = (h: Ipv4Header) => hex(headerWords(h)[5])
  const name = { switch: 'The switch', router: 'A router', narrow: 'A router with a narrow link', nat: 'A router with NAT' }[box]
  l.step(`${name} gets the packet`, box === 'nat' ? 'The laptop has a private address. No answer could find its way back to it.' : box === 'narrow' ? `The next link takes only ${mtu} bytes. The packet has ${n(before.total)}.` : 'Watch which fields change. All others go on as they came.', [map(), headerPanel(before)])
  if (box === 'switch') return l.step('Nothing changes', 'A switch works on the frame, one layer below. It does not open the IP header.', [map('done'), headerPanel(before)], { result: 'no field' }).done()
  let h = { ...before, ttl: before.ttl - 1 }
  l.step('TTL falls by 1', 'Every router does this to every packet.', [map(), headerPanel(h, { ttl: { tone: 'now', was: `${before.ttl}` } })])
  const marks: Marks = { ttl: { tone: 'done', was: `${before.ttl}` } }
  if (box === 'nat') {
    h = { ...h, source: parseIp(PUBLIC), from: PUBLIC }
    l.step('The source address is replaced', `${PUBLIC} is the public address of this router. The port changes too, but that is in the TCP header.`, [map(), headerPanel(h, { ...marks, source: { tone: 'now', was: LAPTOP } })])
    marks.source = { tone: 'done', was: LAPTOP }
  }
  if (box === 'narrow') {
    const first = fragment({ start: 0, data: before.total - 20, more: false, header: 20 }, mtu)[0]
    h = { ...h, total: first.data + 20, moreFragments: true }
    l.step('Length and flags change', 'This is the first piece. In the others the offset changes too.', [map(), headerPanel(h, { ...marks, total: { tone: 'now', was: n(before.total) }, flags: { tone: 'now', was: '0' } })])
    marks.total = { tone: 'done', was: n(before.total) }
    marks.flags = { tone: 'done', was: '0' }
  }
  l.step('So the checksum changes', 'It covers the header, and the header is no longer the same.', [map(), headerPanel(h, { ...marks, sum: { tone: 'now', was: sum(before) } })])
  marks.sum = { tone: 'done', was: sum(before) }
  l.step('This is what leaves', { router: 'Always TTL and checksum, and nothing else. Both addresses stay as they were.', narrow: 'The addresses, the protocol and the identification stay. The target needs them to join the pieces.', nat: 'The destination address stays: the packet still goes to the same server.', switch: '' }[box], [map('done'), headerPanel(h, marks)], { result: { router: 'TTL, checksum', narrow: 'TTL, checksum, length, MF, offset', nat: 'source address, TTL, checksum', switch: '' }[box] })
  return l.done()
}

/* ── What IP does not promise ── */

export function promiseLesson(): NetLesson {
  const only: Name[] = ['laptop', 'switch', 'home', 'r1', 'r2', 'r3', 'server']
  const l = net('IP tries, no more')
  type P = [string, Name | null, string[]?, Tone?, string?]
  const map = (...ps: P[]) => world({ only, packets: ps.filter((p) => p[1]).map(([id, at, via, tone, from]) => ({ id, at: at!, via, name: id[0], tone, from })) })
  const list = (rows: [string, string, string][]): Panel => ({ id: 'list', kind: 'table', cols: ['What can happen', 'IP', 'Repaired by'], rows: rows.map((cells, i) => ({ id: `${i}`, cells, tone: i === rows.length - 1 ? 'now' : undefined })) })
  const R: [string, string, string][] = [['Other order', 'does not notice', 'TCP, sequence numbers'], ['Lost', 'does not notice', 'TCP, timer'], ['Twice', 'does not notice', 'TCP, sequence numbers']]
  l.step('Three packets for one server', 'IP treats each one alone. It keeps no list of what it has sent.', [map(['1', 'home', ['switch'], 'seen'], ['2', 'home', ['switch'], 'seen'], ['3', 'home', ['switch'], 'seen']), list([])])
  l.step('They take two ways', 'R1 may choose a new way at any moment. Packet 1 goes by R3, packet 2 goes straight to R2.', [map(['1', 'r3', ['r1'], 'now'], ['2', 'r2', ['r1'], 'seen'], ['3', 'r1', undefined, 'seen']), list([])])
  l.step('2 arrives before 1', 'The long way took more time. IP gives the data up in the order it comes.', [map(['1', 'r2', undefined, 'seen'], ['2', 'server', undefined, 'now'], ['3', 'r1', undefined, 'seen']), list(R.slice(0, 1))])
  l.step('3 is thrown away', 'The queue of R1 was full. R1 tells nobody, and IP does not send it again.', [map(['1', 'server', undefined, 'seen'], ['2', 'server', undefined, 'seen'], ['3', 'r1', undefined, 'bad']), list(R.slice(0, 2))])
  l.step('3 is sent again by TCP', 'TCP at the laptop got no acknowledgement. If only the acknowledgement was lost, the server gets the same data twice.', [map(['1', 'server', undefined, 'seen'], ['2', 'server', undefined, 'seen'], ['3 again', 'home', ['switch'], 'now']), list(R)])
  l.step('One promise: best effort', 'Because routers remember nothing, they stay simple and fast. Order and safety are made at the two ends.', [map(['1', 'server', undefined, 'done'], ['2', 'server', undefined, 'done'], ['3 again', 'server', ['r1', 'r2'], 'done']), list(R)], { result: 'best effort' })
  return l.done()
}
export { LINKS, TO_SERVER }
