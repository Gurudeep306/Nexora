/*
  ARP, DHCP and ICMP as plain functions: who sends what to whom, and why. No drawing and no React, so the lessons,
  the end-to-end journey and the tests run the same code. Facts: RFC 826 (ARP), 2131 (DHCP), 792 and 1122 (ICMP).

  nextHop                                               near or far: whose MAC address is needed
  arpRequest arpReply arpReceive arpBytes               ARP
  dhcpExchange leaseState                               DHCP
  ICMP icmpSilence sendAlong traceroute pathMtu         ICMP, ping, traceroute
*/
import { networkOf, parseIp } from './ip.ts'

export const BROADCAST_MAC = 'ff:ff:ff:ff:ff:ff'
export const NO_MAC = '00:00:00:00:00:00'
export const NO_IP = '0.0.0.0'
export const BROADCAST_IP = '255.255.255.255'

export interface Station { name: string; ip: string; mac: string }

// Near or far: whose MAC address does a host need?

export interface Interface extends Station { length: number; gateway?: string }

/** The host's own mask on both addresses. Near: ask for the target itself. Far: ask for the gateway. */
export function nextHop(host: Interface, target: string): { near: boolean; ownNetwork: number; targetNetwork: number; ask: string } {
  const ownNetwork = networkOf(parseIp(host.ip), host.length)
  const targetNetwork = networkOf(parseIp(target), host.length)
  const near = ownNetwork === targetNetwork
  if (!near && !host.gateway) throw new Error(`${host.name} has no gateway, so it cannot reach ${target}.`)
  return { near, ownNetwork, targetNetwork, ask: near ? target : host.gateway! }
}

// ARP.

export interface ArpPacket { op: 'request' | 'reply'; senderMac: string; senderIp: string; targetMac: string; targetIp: string }
export interface ArpFrame { to: string; from: string; arp: ArpPacket }
export type ArpCache = Record<string, string>

export const arpRequest = (asker: Station, wanted: string): ArpFrame =>
  ({ to: BROADCAST_MAC, from: asker.mac, arp: { op: 'request', senderMac: asker.mac, senderIp: asker.ip, targetMac: NO_MAC, targetIp: wanted } })

export const arpReply = (owner: Station, request: ArpPacket): ArpFrame =>
  ({ to: request.senderMac, from: owner.mac, arp: { op: 'reply', senderMac: owner.mac, senderIp: owner.ip, targetMac: request.senderMac, targetIp: request.senderIp } })

/** What a station does with an ARP packet (RFC 826): it corrects a pair it already has, the station that is meant also adds a new one, and answers a request. */
export function arpReceive(me: Station, cache: ArpCache, p: ArpPacket): { cache: ArpCache; answer: ArpFrame | null } {
  const meant = p.targetIp === me.ip
  const learns = meant || Object.hasOwn(cache, p.senderIp)
  return { cache: learns ? { ...cache, [p.senderIp]: p.senderMac } : cache, answer: meant && p.op === 'request' ? arpReply(me, p) : null }
}

/** The 28 bytes of an ARP packet for Ethernet and IPv4. */
export function arpBytes(p: ArpPacket): number[] {
  const mac = (m: string) => m.split(':').map((x) => parseInt(x, 16))
  const ip = (a: string) => a.split('.').map(Number)
  return [0, 1, 8, 0, 6, 4, 0, p.op === 'request' ? 1 : 2, ...mac(p.senderMac), ...ip(p.senderIp), ...mac(p.targetMac), ...ip(p.targetIp)]
}

// DHCP.

export interface DhcpServer extends Station { offers: string }
export interface DhcpMessage {
  type: 'Discover' | 'Offer' | 'Request' | 'Ack'
  from: string
  to: string
  source: string
  sourcePort: 67 | 68
  target: string
  targetPort: 67 | 68
  targetMac: string
  /** The address that is offered, asked for or given. */
  address?: string
  /** The server that is meant: it lets the others take their offers back. */
  server?: string
}

/**
 * A client gets an address; it takes the offer of the first server. The client broadcasts because it has no address.
 * Servers answer the client alone, unless its broadcast flag says that it cannot receive that yet.
 */
export function dhcpExchange(client: Omit<Station, 'ip'>, servers: DhcpServer[], broadcastFlag = false): DhcpMessage[] {
  if (!servers.length) throw new Error('Without a DHCP server nobody answers.')
  const up = (type: 'Discover' | 'Request') => ({ type, from: client.name, to: 'everyone', source: NO_IP, sourcePort: 68, target: BROADCAST_IP, targetPort: 67, targetMac: BROADCAST_MAC }) as const
  const down = (type: 'Offer' | 'Ack', s: DhcpServer) =>
    ({ type, from: s.name, to: client.name, source: s.ip, sourcePort: 67, target: broadcastFlag ? BROADCAST_IP : s.offers, targetPort: 68, targetMac: broadcastFlag ? BROADCAST_MAC : client.mac, address: s.offers, server: s.ip }) as const
  const taken = servers[0]
  return [up('Discover'), ...servers.map((s) => down('Offer', s)), { ...up('Request'), address: taken.offers, server: taken.ip }, down('Ack', taken)]
}

export type LeaseState = 'bound' | 'renewing' | 'rebinding' | 'expired'
/** From half of the lease the client asks its own server, from 7/8 any server, and at the end it must stop using the address. */
export const leaseState = (elapsed: number, lease: number): LeaseState =>
  elapsed >= lease ? 'expired' : elapsed >= lease * 0.875 ? 'rebinding' : elapsed >= lease * 0.5 ? 'renewing' : 'bound'

// ICMP.

export interface IcmpMessage { type: number; code: number; name: string }
export type Trouble = 'no route' | 'host silent' | 'port closed' | 'too big' | 'ttl' | 'piece missing'
export const ICMP: Record<Trouble | 'ping' | 'pong', IcmpMessage> = {
  'no route': { type: 3, code: 0, name: 'Network unreachable' },
  'host silent': { type: 3, code: 1, name: 'Host unreachable' },
  'port closed': { type: 3, code: 3, name: 'Port unreachable' },
  'too big': { type: 3, code: 4, name: 'Fragmentation needed' },
  ttl: { type: 11, code: 0, name: 'Time exceeded in transit' },
  'piece missing': { type: 11, code: 1, name: 'Reassembly time exceeded' },
  ping: { type: 8, code: 0, name: 'Echo request' },
  pong: { type: 0, code: 0, name: 'Echo reply' },
}

/** Why no ICMP error may be sent about this packet, or null when one may (RFC 1122). */
export function icmpSilence(about: { icmpError?: boolean; broadcast?: boolean; offset?: number }): string | null {
  if (about.icmpError) return 'An error message about an error message could go on for ever.'
  if (about.broadcast) return 'One broadcast could bring an answer from every host at once.'
  if (about.offset) return 'Only the first fragment is reported, or each piece would bring its own message.'
  return null
}

/** One router or the target host at the end; `mtu` is the MTU of the link that leads to it. */
export interface Hop { name: string; ip: string; mtu?: number }
export interface Probe { ttl: number; size: number; dontFragment: boolean; carries: 'ping' | 'udp' | 'tcp'; portOpen?: boolean }
/** `sent` is the ICMP message; `by` is the box where the journey ends; null means the packet did its job without ICMP. */
export interface Outcome { at: number; by: Hop | null; sent: IcmpMessage | null; tcpReset?: boolean; mtu?: number }

/** Follows one packet along a path. The last hop is the target; `at` counts the hops that were reached. */
export function sendAlong(path: Hop[], p: Probe): Outcome {
  let ttl = p.ttl
  for (let i = 0; i < path.length; i++) {
    const mtu = path[i].mtu ?? 1500
    // The box in front of this link cannot put the packet on it.
    if (p.size > mtu && p.dontFragment) return { at: i, by: i ? path[i - 1] : null, sent: i ? ICMP['too big'] : null, mtu }
    if (i === path.length - 1) break
    ttl -= 1
    if (ttl <= 0) return { at: i + 1, by: path[i], sent: ICMP.ttl }
  }
  const target = path[path.length - 1]
  if (p.carries === 'ping') return { at: path.length, by: target, sent: ICMP.pong }
  if (p.portOpen) return { at: path.length, by: target, sent: null }
  return p.carries === 'udp' ? { at: path.length, by: target, sent: ICMP['port closed'] } : { at: path.length, by: target, sent: null, tcpReset: true }
}

/** Traceroute: TTL 1, 2, 3, … until the target itself answers. */
export function traceroute(path: Hop[], carries: 'ping' | 'udp' = 'udp'): { ttl: number; by: Hop; sent: IcmpMessage }[] {
  return path.map((_, i) => {
    const o = sendAlong(path, { ttl: i + 1, size: 60, dontFragment: false, carries })
    return { ttl: i + 1, by: o.by!, sent: o.sent! }
  })
}

/** Finds the smallest MTU of a path: each refusal names the MTU to try next. */
export function pathMtu(path: Hop[], start = path[0].mtu ?? 1500): { size: number; refusedBy: Hop | null }[] {
  const out: { size: number; refusedBy: Hop | null }[] = []
  for (let size = start; ;) {
    const o = sendAlong(path, { ttl: 64, size, dontFragment: true, carries: 'ping' })
    if (o.mtu === undefined) return [...out, { size, refusedBy: null }]
    out.push({ size, refusedBy: o.by })
    size = o.mtu
  }
}
