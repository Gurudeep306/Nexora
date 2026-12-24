/*
  Computer Networks, rules of digests, signatures, firewalls and locked packets. No drawing here. Compared with an
  independent way of working by tests/network-security.test.js. The digest is a toy: it is easy to check, and easy to break.
*/
import { power } from './keys.ts'

export const total = (text: string) => [...text].reduce((s, c) => s + c.charCodeAt(0), 0)
/** Toy hash: the sum of the character codes, modulo the number of values. */
export const digest = (text: string, values: number) => total(text) % values

/** The chance that at least two of k messages have the same digest, out of N equally likely ones. */
export function clash(k: number, N: number) {
  let none = 1
  for (let i = 1; i < k; i++) none *= Math.max(0, 1 - i / N)
  return 1 - none
}
export const nearly = (k: number, N: number) => 1 - Math.exp((-k * k) / (2 * N))
/** The first k for which a clash is more likely than not. */
export function half(N: number) {
  let none = 1
  let k = 1
  while (none > 0.5) none *= 1 - k++ / N
  return k
}

/* ----------------------------------------------------------- signatures */

export interface Signer { n: number; e: number; d: number }
export const ASHA: Signer = { n: 33, e: 3, d: 7 }
export const EVE: Signer = { n: 85, e: 3, d: 43 }
export const DIGESTS = 32
export const sign = (text: string, who: Signer) => power(digest(text, DIGESTS), who.d, who.n).value
/** What the public key makes of a signature, and whether it fits the message. */
export function check(text: string, signature: number, who: Signer) {
  const opened = power(signature, who.e, who.n).value
  return { opened, mine: digest(text, DIGESTS), good: opened === digest(text, DIGESTS) }
}

/* ------------------------------------------------------------ firewalls */

export type Flag = 'SYN' | 'SYN, ACK' | 'ACK'
export interface Segment { from: 'in' | 'out'; peer: string; flag: Flag }
/** A firewall that remembers the connections opened from inside, or one that only looks at the ACK bit of each packet. */
export function guard(segments: Segment[], remembers: boolean) {
  const open = new Set<string>()
  return segments.map((s) => {
    let pass = true
    if (s.from === 'in') {
      if (s.flag === 'SYN') open.add(s.peer)
    } else pass = remembers ? open.has(s.peer) && s.flag !== 'SYN' : s.flag !== 'SYN'
    return { ...s, pass, open: [...open] }
  })
}

export interface Packet { name: string; way: 'in' | 'out'; proto: 'TCP' | 'UDP' | 'ICMP'; src: string; port?: number }
export interface Rule { act: 'allow' | 'deny'; way?: 'in' | 'out'; proto?: string; src?: string; port?: number }
export const fits = (r: Rule, p: Packet) => (!r.way || r.way === p.way) && (!r.proto || r.proto === p.proto) && (!r.src || r.src === p.src) && (!r.port || r.port === p.port)
/** The first rule that fits decides. */
export const first = (rules: Rule[], p: Packet) => rules.findIndex((r) => fits(r, p))

/* --------------------------------------------------------- locked packets */

export type Lock = 'none' | 'tls' | 'transport' | 'tunnel'
export interface Head { name: string; layer: 'app' | 'transport' | 'network'; locked: boolean }
/** The packet on the wire, the outermost header first. */
export function onWire(lock: Lock): Head[] {
  const h = (name: string, layer: Head['layer'], locked = false): Head => ({ name, layer, locked })
  if (lock === 'none') return [h('IP', 'network'), h('TCP', 'transport'), h('HTTP', 'app')]
  if (lock === 'tls') return [h('IP', 'network'), h('TCP', 'transport'), h('TLS', 'app'), h('HTTP', 'app', true)]
  if (lock === 'transport') return [h('IP', 'network'), h('ESP', 'network'), h('TCP', 'transport', true), h('HTTP', 'app', true)]
  return [h('new IP', 'network'), h('ESP', 'network'), h('IP', 'network', true), h('TCP', 'transport', true), h('HTTP', 'app', true)]
}

/** Round trips from the first SYN to the first byte of the page. */
export const httpsTrips = (version: '1.2' | '1.3') => 1 + (version === '1.3' ? 1 : 2) + 1
/** The largest packet that still fits when a tunnel wraps it. */
export const inner = (mtu: number, esp: number) => mtu - 20 - esp
