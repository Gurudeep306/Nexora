/*
  The end-to-end journey as real bytes: a laptop joins a network and opens
  http://www.example.com/. Every frame is built bit for bit and handed from
  machine to machine; no header value in a figure is typed. Pure rules, no
  drawing. tests/network-journey.test.js compares every byte with the second
  implementation, content/gate-notes/_checks/cn/_libjourney.py.
  Exports: journey, changed, openFrame, openPacket, natOut, natIn, routed, checksum, crc32, and the machines (IP, TO_SERVER, TO_RESOLVER).
*/
export type Bytes = number[]

const u8 = (n: number): Bytes => [n & 255]
const u16 = (n: number): Bytes => [(n >>> 8) & 255, n & 255]
const u32 = (n: number): Bytes => [...u16(n >>> 16), ...u16(n & 0xffff)]
const zeros = (n: number): Bytes => Array<number>(n).fill(0)
export const ascii = (s: string): Bytes => Array.from(s, (c) => c.charCodeAt(0))
export const ip4 = (s: string): Bytes => s.split('.').map(Number)
export const macBytes = (s: string): Bytes => s.split(':').map((x) => parseInt(x, 16))
export const hex = (b: Bytes) => b.map((x) => x.toString(16).padStart(2, '0')).join('')
const read16 = (b: Bytes, at: number) => b[at] * 256 + b[at + 1]
const read32 = (b: Bytes, at: number) => read16(b, at) * 65536 + read16(b, at + 2)
const readIp = (b: Bytes, at: number) => b.slice(at, at + 4).join('.')
const readMac = (b: Bytes, at: number) => b.slice(at, at + 6).map((x) => x.toString(16).padStart(2, '0')).join(':')

export const BROADCAST = 'ff:ff:ff:ff:ff:ff'
export const MSS = 1460
export const HOST = 'www.example.com'
export const IP = { laptop: '192.168.1.10', home: '192.168.1.1', public: '203.0.113.5', r1: '203.0.113.1', resolver: '203.0.113.153', server: '198.51.100.80' }
export type Machine = 'laptop' | 'home' | 'R1' | 'R2' | 'resolver' | 'server'
/** A link of the way: who, who, and the MAC address each has on this link. */
type Hop = [a: Machine, b: Machine, macA: string, macB: string]
export const TO_SERVER: Hop[] = [
  ['laptop', 'home', '02:00:00:00:00:0a', '02:00:00:00:01:01'],
  ['home', 'R1', '02:00:00:00:01:02', '02:00:00:00:02:01'],
  ['R1', 'R2', '02:00:00:00:02:03', '02:00:00:00:03:01'],
  ['R2', 'server', '02:00:00:00:03:02', '02:00:00:00:00:80'],
]
export const TO_RESOLVER: Hop[] = [TO_SERVER[0], TO_SERVER[1], ['R1', 'resolver', '02:00:00:00:02:02', '02:00:00:00:00:53']]
const LAPTOP = TO_SERVER[0][2]
const HOME = TO_SERVER[0][3]

/* ------------------------------------------------------------- checksums */

/** The Internet checksum: 16-bit words added with the carry brought round, then every bit turned over. */
export function checksum(b: Bytes): number {
  let s = 0
  for (let i = 0; i < b.length; i += 2) {
    s += b[i] * 256 + (b[i + 1] ?? 0)
    s = (s & 0xffff) + (s >>> 16)
  }
  return ~s & 0xffff
}

/** The CRC-32 at the end of an Ethernet frame. */
export function crc32(b: Bytes): number {
  let c = 0xffffffff
  for (const x of b) {
    c ^= x
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1
  }
  return ~c >>> 0
}
const tail = (body: Bytes): Bytes => u32(crc32(body)).reverse()

/* --------------------------------------------------------------- headers */

export type Proto = 'TCP' | 'UDP'
const NUMBER: Record<Proto, number> = { TCP: 6, UDP: 17 }
const SUM_AT: Record<Proto, number> = { TCP: 16, UDP: 6 }

function frame(dst: string, src: string, type: number, payload: Bytes): Bytes {
  const body = [...macBytes(dst), ...macBytes(src), ...u16(type), ...payload, ...zeros(Math.max(0, 46 - payload.length))]
  return [...body, ...tail(body)]
}

function packet(src: string, dst: string, proto: Proto, payload: Bytes, ttl = 64): Bytes {
  const head = [0x45, 0, ...u16(20 + payload.length), 0, 0, 0x40, 0, ttl, NUMBER[proto], 0, 0, ...ip4(src), ...ip4(dst)]
  head.splice(10, 2, ...u16(checksum(head)))
  return [...head, ...payload]
}

/** A segment with its checksum, which also covers the two IP addresses. */
function summed(src: string, dst: string, proto: Proto, segment: Bytes): Bytes {
  const at = SUM_AT[proto]
  const seg = [...segment.slice(0, at), 0, 0, ...segment.slice(at + 2)]
  const c = checksum([...ip4(src), ...ip4(dst), 0, NUMBER[proto], ...u16(seg.length), ...seg])
  seg.splice(at, 2, ...u16(c || (proto === 'UDP' ? 0xffff : 0)))
  return seg
}

const udp = (src: string, dst: string, sp: number, dp: number, data: Bytes) => summed(src, dst, 'UDP', [...u16(sp), ...u16(dp), ...u16(8 + data.length), 0, 0, ...data])

export type Flag = 'SYN' | 'FIN' | 'PSH' | 'ACK'
const BIT: Record<Flag, number> = { FIN: 1, SYN: 2, PSH: 8, ACK: 16 }

function tcp(src: string, dst: string, sp: number, dp: number, seq: number, ack: number, flags: Flag[], data: Bytes): Bytes {
  const options = flags.includes('SYN') ? [2, 4, ...u16(MSS)] : []
  const bits = flags.reduce((s, f) => s + BIT[f], 0)
  return summed(src, dst, 'TCP', [...u16(sp), ...u16(dp), ...u32(seq), ...u32(ack), ...u8(((20 + options.length) / 4) << 4), bits, ...u16(65535), 0, 0, 0, 0, ...options, ...data])
}

const arp = (op: 1 | 2, smac: string, sip: string, tmac: string, tip: string): Bytes => [0, 1, 8, 0, 6, 4, 0, op, ...macBytes(smac), ...ip4(sip), ...macBytes(tmac), ...ip4(tip)]

function dhcp(kind: 1 | 2 | 3 | 5, yours: string, options: [code: number, value: Bytes][]): Bytes {
  const head = [kind === 1 || kind === 3 ? 1 : 2, 1, 6, 0, 0x39, 0x03, 0xf3, 0x26, 0, 0, 0x80, 0, 0, 0, 0, 0, ...ip4(yours), ...zeros(8), ...macBytes(LAPTOP), ...zeros(10), ...zeros(192)]
  return [...head, 0x63, 0x82, 0x53, 0x63, 53, 1, kind, ...options.flatMap(([c, v]) => [c, v.length, ...v]), 255]
}

function dns(name: string, answer?: string): Bytes {
  const question = [...name.split('.').flatMap((x) => [x.length, ...ascii(x)]), 0, 0, 1, 0, 1]
  if (!answer) return [0x1a, 0x2b, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, ...question]
  return [0x1a, 0x2b, 0x81, 0x80, 0, 1, 0, 1, 0, 0, 0, 0, ...question, 0xc0, 0x0c, 0, 1, 0, 1, ...u32(3600), 0, 4, ...ip4(answer)]
}

/* --------------------------------------------------------------- reading */

export interface Ipv4 {
  src: string
  dst: string
  ttl: number
  proto: Proto
  length: number
  /** The IP header checksum. */
  sum: number
  sport: number
  dport: number
  /** The TCP or UDP checksum. */
  check: number
  seq?: number
  ack?: number
  flags?: Flag[]
  /** Bytes of the application's own data. */
  data: number
}

/** What a machine finds in a packet. Throws when a checksum does not fit, as a real one drops it. */
export function openPacket(b: Bytes): Ipv4 {
  if (checksum(b.slice(0, 20)) !== 0) throw new Error('The IP header checksum does not fit.')
  const [src, dst, proto] = [readIp(b, 12), readIp(b, 16), (b[9] === 6 ? 'TCP' : 'UDP') as Proto]
  const length = read16(b, 2)
  const seg = b.slice(20, length)
  if (checksum([...ip4(src), ...ip4(dst), 0, b[9], ...u16(seg.length), ...seg]) !== 0) throw new Error(`The ${proto} checksum does not fit.`)
  const out: Ipv4 = { src, dst, ttl: b[8], proto, length, sum: read16(b, 10), sport: read16(seg, 0), dport: read16(seg, 2), check: read16(seg, SUM_AT[proto]), data: seg.length - 8 }
  if (proto === 'UDP') return out
  const flags = (['SYN', 'FIN', 'PSH', 'ACK'] as Flag[]).filter((f) => seg[13] & BIT[f])
  return { ...out, seq: read32(seg, 4), ack: read32(seg, 8), flags, data: seg.length - (seg[12] >> 4) * 4 }
}

export interface Opened {
  dmac: string
  smac: string
  type: 'IPv4' | 'ARP'
  ip?: Ipv4
}
export function openFrame(raw: Bytes): Opened {
  if (hex(tail(raw.slice(0, -4))) !== hex(raw.slice(-4))) throw new Error('The frame check does not fit.')
  const out: Opened = { dmac: readMac(raw, 0), smac: readMac(raw, 6), type: read16(raw, 12) === 0x0806 ? 'ARP' : 'IPv4' }
  return out.type === 'ARP' ? out : { ...out, ip: openPacket(raw.slice(14, -4)) }
}

/* -------------------------------------------------- what routers do to it */

export interface NatRow {
  proto: Proto
  inside: string
  insidePort: number
  publicPort: number
}

/** Rewrites one end of a packet; both checksums follow. */
function rewrite(b: Bytes, end: 'src' | 'dst', address: string, port: number): Bytes {
  const p = openPacket(b)
  const [src, dst] = end === 'src' ? [address, p.dst] : [p.src, address]
  const seg = b.slice(20, p.length)
  seg.splice(end === 'src' ? 0 : 2, 2, ...u16(port))
  return packet(src, dst, p.proto, summed(src, dst, p.proto, seg), p.ttl)
}

export function natOut(b: Bytes, table: NatRow[]): Bytes {
  const p = openPacket(b)
  let row = table.find((r) => r.proto === p.proto && r.inside === p.src && r.insidePort === p.sport)
  if (!row) table.push((row = { proto: p.proto, inside: p.src, insidePort: p.sport, publicPort: 40001 + table.length }))
  return rewrite(b, 'src', IP.public, row.publicPort)
}

export function natIn(b: Bytes, table: NatRow[]): Bytes {
  const p = openPacket(b)
  const row = table.find((r) => r.proto === p.proto && r.publicPort === p.dport)
  if (!row) throw new Error('No line in the NAT table: the packet is dropped.')
  return rewrite(b, 'dst', row.inside, row.insidePort)
}

/** What every router does: take one from the TTL and compute the header checksum again. */
export function routed(b: Bytes): Bytes {
  const p = openPacket(b)
  if (p.ttl <= 1) throw new Error('The TTL has run out: the packet is dropped and an ICMP message goes back.')
  return packet(p.src, p.dst, p.proto, b.slice(20, p.length), p.ttl - 1)
}

/* ----------------------------------------------------------- the journey */

export type Stage = 'dhcp' | 'arp' | 'dns' | 'connect' | 'ask' | 'answer' | 'close'
export interface Sent {
  stage: Stage
  from: Machine
  to: Machine | 'everyone'
  /** What it says, in a few words. */
  says: string
  /** Frames that carry the same packet over the next links share a number. */
  trip: number
  raw: Bytes
  open: Opened
  /** The NAT table after this frame. */
  nat: NatRow[]
}

export function journey(page = 3000): Sent[] {
  if (!Number.isInteger(page) || page < 1 || page > 20000) throw new Error('Choose a page of 1 to 20000 bytes.')
  const out: Sent[] = []
  const table: NatRow[] = []
  let trip = 0
  const put = (stage: Stage, from: Machine, to: Sent['to'], says: string, raw: Bytes) => out.push({ stage, from, to, says, trip, raw, open: openFrame(raw), nat: table.map((r) => ({ ...r })) })

  const travel = (stage: Stage, way: Hop[], says: string, b: Bytes, outward: boolean): Ipv4 => {
    trip++
    const hops = outward ? way : way.map(([a, z, ma, mz]): Hop => [z, a, mz, ma]).reverse()
    hops.forEach(([a, z, ma, mz], i) => {
      if (i) b = routed(b)
      if (i && a === 'home') b = outward ? natOut(b, table) : natIn(b, table)
      put(stage, a, z, says, frame(mz, ma, 0x0800, b))
    })
    return openPacket(b)
  }

  const lease: [number, Bytes][] = [[1, ip4('255.255.255.0')], [3, ip4(IP.home)], [6, ip4(IP.resolver)], [51, u32(86400)], [54, ip4(IP.home)]]
  const wants: [number, Bytes][] = [[50, ip4(IP.laptop)], [54, ip4(IP.home)]]
  for (const [kind, name] of [[1, 'Discover'], [2, 'Offer'], [3, 'Request'], [5, 'Ack']] as const) {
    const asks = kind === 1 || kind === 3
    const src = asks ? '0.0.0.0' : IP.home
    const body = dhcp(kind, asks ? '0.0.0.0' : IP.laptop, kind === 1 ? [] : kind === 3 ? wants : lease)
    trip++
    put('dhcp', asks ? 'laptop' : 'home', 'everyone', `DHCP ${name}`, frame(BROADCAST, asks ? LAPTOP : HOME, 0x0800, packet(src, '255.255.255.255', 'UDP', udp(src, '255.255.255.255', asks ? 68 : 67, asks ? 67 : 68, body))))
  }

  trip++
  put('arp', 'laptop', 'everyone', `Who has ${IP.home}?`, frame(BROADCAST, LAPTOP, 0x0806, arp(1, LAPTOP, IP.laptop, '00:00:00:00:00:00', IP.home)))
  trip++
  put('arp', 'home', 'laptop', `${IP.home} is at ${HOME}`, frame(LAPTOP, HOME, 0x0806, arp(2, HOME, IP.home, LAPTOP, IP.laptop)))

  const q = travel('dns', TO_RESOLVER, `A record of ${HOST}?`, packet(IP.laptop, IP.resolver, 'UDP', udp(IP.laptop, IP.resolver, 51000, 53, dns(HOST))), true)
  travel('dns', TO_RESOLVER, IP.server, packet(IP.resolver, q.src, 'UDP', udp(IP.resolver, q.src, 53, q.sport, dns(HOST, IP.server))), false)

  const [x, y] = [1000, 5000]
  let peer: Ipv4 | undefined
  const up = (stage: Stage, says: string, seq: number, ack: number, flags: Flag[], data: Bytes = []) => (peer = travel(stage, TO_SERVER, says, packet(IP.laptop, IP.server, 'TCP', tcp(IP.laptop, IP.server, 52000, 80, seq, ack, flags, data)), true))
  const down = (stage: Stage, says: string, seq: number, ack: number, flags: Flag[], data: Bytes = []) => travel(stage, TO_SERVER, says, packet(IP.server, peer!.src, 'TCP', tcp(IP.server, peer!.src, 80, peer!.sport, seq, ack, flags, data)), false)

  const get = ascii(`GET / HTTP/1.1\r\nHost: ${HOST}\r\nConnection: close\r\n\r\n`)
  const reply = [...ascii(`HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nContent-Length: ${page}\r\nConnection: close\r\n\r\n`), ...Array<number>(page).fill(120)]
  up('connect', 'SYN', x, 0, ['SYN'])
  down('connect', 'SYN+ACK', y, x + 1, ['SYN', 'ACK'])
  up('connect', 'ACK', x + 1, y + 1, ['ACK'])
  up('ask', 'GET /', x + 1, y + 1, ['PSH', 'ACK'], get)
  const a = x + 1 + get.length
  let sent = 0
  while (sent < reply.length) {
    const part = reply.slice(sent, sent + MSS)
    down('answer', sent ? 'the page goes on' : '200 OK and the page', y + 1 + sent, a, sent + part.length === reply.length ? ['PSH', 'ACK'] : ['ACK'], part)
    sent += part.length
  }
  const end = y + 1 + sent
  up('answer', 'ACK: everything has arrived', a, end, ['ACK'])
  down('close', 'FIN: no more data', end, a, ['FIN', 'ACK'])
  up('close', 'FIN from this side too', a, end + 1, ['FIN', 'ACK'])
  down('close', 'ACK', end + 1, a + 1, ['ACK'])
  return out
}

export type Field = 'dmac' | 'smac' | 'src' | 'dst' | 'ttl' | 'sum' | 'sport' | 'dport' | 'check'
/** The header fields that are new since the frame before, when both carry the same packet. */
export function changed(before: Sent | undefined, now: Sent): Field[] {
  if (!before || before.trip !== now.trip) return []
  const flat = (s: Sent): Record<string, unknown> => ({ ...s.open, ...s.open.ip })
  const [a, b] = [flat(before), flat(now)]
  return (['dmac', 'smac', 'src', 'dst', 'ttl', 'sum', 'sport', 'dport', 'check'] as Field[]).filter((k) => a[k] !== b[k])
}
