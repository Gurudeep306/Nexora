/*
  IPv4 as plain functions: addresses, blocks, forwarding, fragments, the header checksum and NAT. No drawing and no
  React, so the lessons, the end-to-end journey and the tests run the same code. Bad input throws an Error with a
  plain sentence the reader sees. tests/network-ip.test.js compares this file with _checks/cn/_lib_ip.py.

  parseIp showIp ipBits maskOf maskLength networkOf broadcastOf usableHosts   one address
  parseBlock showBlock blockSize holds cover aggregate planSubnets            blocks
  lookUp                                                                      longest prefix match
  fragment fragmentAlong reassembly pieceTotal pieceOffset                    fragments
  onesSum headerWords checksumAfter                                           the header
  natOut natIn                                                                NAT with ports
*/

// Addresses and blocks. An address is a number from 0 to 2^32 - 1; >>> 0 keeps it from turning negative.

export function parseIp(text: string): number {
  const parts = text.trim().split('.')
  if (parts.length !== 4 || !parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) <= 255))
    throw new Error('Write an address as four numbers from 0 to 255, such as 192.168.1.10.')
  return parts.reduce((n, p) => n * 256 + Number(p), 0)
}

export const showIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.')
export const ipBits = (n: number) => n.toString(2).padStart(32, '0')
export const maskOf = (length: number) => (length === 0 ? 0 : (0xffffffff << (32 - length)) >>> 0)
export const networkOf = (address: number, length: number) => (address & maskOf(length)) >>> 0
export const broadcastOf = (address: number, length: number) => networkOf(address, length) + 2 ** (32 - length) - 1

/** Hosts in a subnet: every address but the first and the last. */
export const usableHosts = (length: number) => Math.max(0, 2 ** (32 - length) - 2)

/** The prefix length of a mask; the ones must all stand in front. */
export function maskLength(mask: number): number {
  const bits = ipBits(mask)
  if (bits.includes('01')) throw new Error('In a mask all ones stand before all zeros.')
  return bits.indexOf('0') < 0 ? 32 : bits.indexOf('0')
}

export interface Block { first: number; length: number }
export const blockSize = (b: Block) => 2 ** (32 - b.length)
export const showBlock = (b: Block) => `${showIp(b.first)}/${b.length}`

export function parseBlock(text: string): Block {
  const [address, length, ...rest] = text.trim().split('/')
  if (rest.length || !/^\d{1,2}$/.test(length ?? '') || Number(length) > 32) throw new Error('Write a block as address/length, such as 192.168.1.0/24.')
  const b = { first: parseIp(address), length: Number(length) }
  const start = networkOf(b.first, b.length)
  if (start !== b.first) throw new Error(`${text.trim()} has host bits set. The block that holds this address starts at ${showIp(start)}.`)
  return b
}

export const holds = (b: Block, address: number) => networkOf(address, b.length) === b.first

/** The fewest blocks that hold exactly first..last: each time the largest aligned block that still fits. */
export function cover(first: number, last: number): Block[] {
  const out: Block[] = []
  for (let at = first; at <= last;) {
    let size = 1
    while (at % (size * 2) === 0 && at + size * 2 - 1 <= last) size *= 2
    out.push({ first: at, length: 32 - Math.log2(size) })
    at += size
  }
  return out
}

/** The fewest blocks for the union of these. */
export function aggregate(blocks: Block[]): Block[] {
  const spans: [number, number][] = []
  for (const b of [...blocks].sort((x, y) => x.first - y.first)) {
    const last = b.first + blockSize(b) - 1
    const before = spans.at(-1)
    if (before && b.first <= before[1] + 1) before[1] = Math.max(before[1], last)
    else spans.push([b.first, last])
  }
  return spans.flatMap(([a, z]) => cover(a, z))
}

/** Subnets of different sizes, the largest need first. */
export function planSubnets(whole: Block, needs: { name: string; hosts: number }[]): { name: string; hosts: number; block: Block }[] {
  let at = whole.first
  return [...needs].sort((a, b) => b.hosts - a.hosts).map(({ name, hosts }) => {
    const block = { first: at, length: 32 - Math.ceil(Math.log2(hosts + 2)) }
    at += blockSize(block)
    if (at > whole.first + blockSize(whole)) throw new Error(`${showBlock(whole)} is too small for these subnets.`)
    return { name, hosts, block }
  })
}

// Forwarding.

export interface Route { block: Block; hop: string }

/** Longest prefix match: which rows match, and the one that wins (-1 when none does). A default route is 0.0.0.0/0. */
export function lookUp(routes: Route[], address: number): { matches: boolean[]; winner: number } {
  const matches = routes.map((r) => holds(r.block, address))
  const winner = matches.reduce((best, yes, i) => (yes && (best < 0 || routes[i].block.length > routes[best].block.length) ? i : best), -1)
  return { matches, winner }
}

// Fragments.

export interface Piece {
  /** Place of its first data byte in the data of the first datagram. */
  start: number
  data: number
  more: boolean
  header: number
}
export const pieceTotal = (p: Piece) => p.header + p.data
export const pieceOffset = (p: Piece) => p.start / 8

/** What a router sends on a link: the piece itself when it fits, else its cuts. */
export function fragment(piece: Piece, mtu: number): Piece[] {
  const room = mtu - piece.header
  if (piece.data <= room) return [piece]
  const step = Math.floor(room / 8) * 8
  if (step <= 0) throw new Error(`An MTU of ${mtu} has no room for the header and 8 bytes of data.`)
  const out: Piece[] = []
  let done = 0
  for (; piece.data - done > room; done += step) out.push({ ...piece, start: piece.start + done, data: step, more: true })
  return [...out, { ...piece, start: piece.start + done, data: piece.data - done }]
}

/** The pieces after a path of links; each router cuts what reaches it. */
export const fragmentAlong = (total: number, mtus: number[], header = 20) =>
  mtus.reduce((pieces, mtu) => pieces.flatMap((p) => fragment(p, mtu)), [{ start: 0, data: total - header, more: false, header } as Piece])

/** What the target knows: the size once the last piece is here, and the holes that are left as [from, to). */
export function reassembly(pieces: Piece[]): { size: number | null; holes: [number, number][]; complete: boolean } {
  const last = pieces.find((p) => !p.more)
  const size = last ? last.start + last.data : null
  const holes: [number, number][] = []
  let at = 0
  for (const p of [...pieces].sort((a, b) => a.start - b.start)) {
    if (p.start > at) holes.push([at, p.start])
    at = Math.max(at, p.start + p.data)
  }
  return { size, holes, complete: size !== null && holes.length === 0 }
}

// The header.

export interface Ipv4Header {
  total: number
  id: number
  dontFragment?: boolean
  moreFragments?: boolean
  /** In units of 8 bytes. */
  offset?: number
  ttl: number
  protocol: number
  source: number
  target: number
}

/** One's complement sum of 16-bit words: a carry out of the top is added at the bottom. */
export function onesSum(words: number[]): number {
  let sum = words.reduce((a, b) => a + b, 0)
  while (sum > 0xffff) sum = (sum % 0x10000) + Math.floor(sum / 0x10000)
  return sum
}

/** The ten 16-bit words of a header without options, the checksum (word 5) filled in. */
export function headerWords(h: Ipv4Header): number[] {
  const flags = (h.dontFragment ? 0x4000 : 0) + (h.moreFragments ? 0x2000 : 0) + (h.offset ?? 0)
  const w = [0x4500, h.total, h.id, flags, h.ttl * 256 + h.protocol, 0, h.source >>> 16, h.source & 0xffff, h.target >>> 16, h.target & 0xffff]
  w[5] = 0xffff - onesSum(w)
  return w
}

/** RFC 1624: the checksum after one word changed, without adding all of them again. */
export const checksumAfter = (checksum: number, before: number, after: number) =>
  0xffff - onesSum([0xffff - checksum, 0xffff - before, after])

// NAT with ports.

export interface NatRow { inside: string; insidePort: number; outsidePort: number }
export interface Flow { source: string; sourcePort: number; target: string; targetPort: number }

/** A packet going out: the rewritten packet and the table after it. The same inside pair keeps its row. */
export function natOut(rows: NatRow[], flow: Flow, publicIp: string, firstPort: number): { flow: Flow; rows: NatRow[]; row: number } {
  let row = rows.findIndex((r) => r.inside === flow.source && r.insidePort === flow.sourcePort)
  let next = rows
  if (row < 0) {
    row = rows.length
    next = [...rows, { inside: flow.source, insidePort: flow.sourcePort, outsidePort: Math.max(firstPort - 1, ...rows.map((r) => r.outsidePort)) + 1 }]
  }
  return { flow: { ...flow, source: publicIp, sourcePort: next[row].outsidePort }, rows: next, row }
}

/** A packet coming in: rewritten when a row has its port, else null and it is dropped. */
export function natIn(rows: NatRow[], flow: Flow): { flow: Flow; row: number } | null {
  const row = rows.findIndex((r) => r.outsidePort === flow.targetPort)
  return row < 0 ? null : { flow: { ...flow, target: rows[row].inside, targetPort: rows[row].insidePort }, row }
}
