/*
  IPv6 addresses, tunnels and multicast as plain functions: no drawing, no React. Facts: RFC 4291 and 5952 (addresses),
  8200 (header), 4213 (tunnels), 1112 (multicast on Ethernet). tests/network-ip6.test.js checks them.

  parseIp6 fullIp6 shortIp6 longestRun         one address
  HEADER4 HEADER6                              the two headers, fields with their bits
  tunnelMtu multicastMac copies                tunnels, group addresses on Ethernet, one copy for each link
*/
import { parseIp } from './ip.ts'

/** The eight groups of 16 bits. */
export function parseIp6(text: string): number[] {
  const halves = text.trim().toLowerCase().split('::')
  const bad = new Error('Write eight groups of up to four hexadecimal digits, with :: at most once, such as 2001:db8::1.')
  if (halves.length > 2) throw bad
  const [a, b] = halves.map((h) => (h ? h.split(':') : []))
  if (![...a, ...(b ?? [])].every((g) => /^[0-9a-f]{1,4}$/.test(g))) throw bad
  const n = a.length + (b?.length ?? 0)
  if (b ? n > 7 : n !== 8) throw bad
  return [...a, ...Array(b ? 8 - n : 0).fill('0'), ...(b ?? [])].map((g) => parseInt(g, 16))
}
export const fullIp6 = (g: number[]) => g.map((x) => x.toString(16).padStart(4, '0')).join(':')

/** The longest run of zero groups, the first one when two are equal; null when no run has two groups. */
export function longestRun(g: number[]): [from: number, to: number] | null {
  let best: [number, number] | null = null
  for (let i = 0; i < 8; i++) {
    let j = i
    while (j < 8 && g[j] === 0) j++
    if (j - i >= 2 && (!best || j - i > best[1] - best[0])) best = [i, j]
    if (j > i) i = j
  }
  return best
}
export function shortIp6(g: number[]): string {
  const run = longestRun(g), hex = g.map((x) => x.toString(16))
  return run ? `${hex.slice(0, run[0]).join(':')}::${hex.slice(run[1]).join(':')}` : hex.join(':')
}

export interface Field { id: string; name: string; short?: string; bits: number }
export const HEADER4: Field[] = [
  { id: 'version', name: 'Version', short: 'Ver', bits: 4 }, { id: 'hlen', name: 'HLEN', bits: 4 }, { id: 'tos', name: 'Service', bits: 8 }, { id: 'total', name: 'Total length', bits: 16 },
  { id: 'id', name: 'Identification', bits: 16 }, { id: 'flags', name: 'Flags', short: 'F', bits: 3 }, { id: 'offset', name: 'Fragment offset', short: 'Offset', bits: 13 },
  { id: 'ttl', name: 'TTL', bits: 8 }, { id: 'protocol', name: 'Protocol', bits: 8 }, { id: 'sum', name: 'Header checksum', short: 'Checksum', bits: 16 },
  { id: 'source', name: 'Source address', bits: 32 }, { id: 'target', name: 'Destination address', bits: 32 },
]
export const HEADER6: Field[] = [
  { id: 'version', name: 'Version', short: 'Ver', bits: 4 }, { id: 'class', name: 'Traffic class', short: 'Class', bits: 8 }, { id: 'flow', name: 'Flow label', bits: 20 },
  { id: 'length', name: 'Payload length', bits: 16 }, { id: 'next', name: 'Next header', short: 'Next', bits: 8 }, { id: 'hops', name: 'Hop limit', short: 'Hops', bits: 8 },
  { id: 'source', name: 'Source address', bits: 128 }, { id: 'target', name: 'Destination address', bits: 128 },
]

/** What is left for an IPv6 packet when it rides in IPv4. */
export const tunnelMtu = (mtu: number, outer = 20) => mtu - outer

/** The group address on Ethernet: 01:00:5e, a 0 bit, and the last 23 bits of the IPv4 group. */
export function multicastMac(group: string): string {
  const a = parseIp(group)
  if (a >>> 28 !== 14) throw new Error('A group address lies in 224.0.0.0/4.')
  const low = a & 0x7fffff
  return ['01', '00', '5e', ...[16, 8, 0].map((s) => ((low >>> s) & 255).toString(16).padStart(2, '0'))].join(':')
}

/** Frames on all links of a tree: one for each listener's whole way, or one on each link that leads to a listener. */
export function copies(ways: string[][]): { unicast: number; multicast: number } {
  const links = ways.flatMap((w) => w.slice(1).map((x, i) => `${w[i]}>${x}`))
  return { unicast: links.length, multicast: new Set(links).size }
}
