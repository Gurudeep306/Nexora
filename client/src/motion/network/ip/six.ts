/* The IPv6 pictures: a short address, the two headers, a tunnel, and one packet for many. Rules: ../rules/ipv6.ts. */
import { net, type BitsPanel, type HeaderPanel, type MapPacket, type NetLesson, type Panel, type TablePanel, type Tone } from '../picture.ts'
import { copies, fullIp6, HEADER4, HEADER6, longestRun, multicastMac, parseIp6, shortIp6, tunnelMtu } from '../rules/ipv6.ts'
import { MACHINES, world, type Name } from '../world.ts'

const table = (id: string, cols: string[], rows: { cells: string[]; tone?: Tone }[]): TablePanel => ({ id, kind: 'table', cols, rows: rows.map((r, i) => ({ id: `${i}`, ...r })) })

export function shortLesson(text: string): NetLesson {
  const g = parseIp6(text), run = longestRun(g), full = fullIp6(g).split(':')
  const row = (cells: string[], tone: (i: number) => Tone | undefined = () => undefined, label?: string): BitsPanel => ({ id: 'groups', kind: 'bits', group: 4, rows: [{ id: 'g', cells: cells.map((v, i) => ({ v, tone: tone(i) })) }], ranges: label && run ? [{ id: 'run', row: 'g', from: run[0], to: run[1] - 1, label }] : [] })
  const say = (s: string): Panel => table('text', ['Written'], [{ cells: [s] }])
  const lean = g.map((x) => x.toString(16)), lost = full.join('').length - lean.join('').length
  const l = net('An IPv6 address made short')
  l.step('128 bits in eight groups', 'Each group has 16 bits, so four hexadecimal digits. That is 39 characters with the colons.', [row(full), say(fullIp6(g))])
  l.step('Drop the zeros in front of a group', `${lost} digits go. A group that is all 0 keeps one. Zeros behind another digit must stay.`, [row(lean, (i) => (lean[i].length < 4 ? 'now' : undefined)), say(lean.join(':'))])
  if (!run) return l.step('No run of zero groups', 'A double colon stands for two or more groups of 0 in a row. Here there is no such run.', [row(lean), say(lean.join(':'))], { result: shortIp6(g) }).done()
  l.step('Find the longest run of zero groups', `${run[1] - run[0]} groups in a row are 0.`, [row(lean, (i) => (i >= run[0] && i < run[1] ? 'now' : undefined), `${run[1] - run[0]} groups`), say(lean.join(':'))])
  l.step('Write :: for them, once', 'Two double colons would leave open how many groups each one stands for.', [row(lean, (i) => (i >= run[0] && i < run[1] ? 'gone' : undefined), '::'), say(shortIp6(g))], { result: shortIp6(g) })
  l.step('And back again', `${8 - (run[1] - run[0])} groups are written, so :: stands for 8 − ${8 - (run[1] - run[0])} = ${run[1] - run[0]}. Fill each group up to four digits.`, [row(full, (i) => (i >= run[0] && i < run[1] ? 'now' : undefined), 'from ::'), say(fullIp6(g))], { result: 'nothing was lost' })
  return l.done()
}

/** What becomes of the fields of the IPv4 header. */
export function headersLesson(): NetLesson {
  const four = (tones: Record<string, Tone>): HeaderPanel => ({ id: 'v4', kind: 'header', title: 'IPv4', layer: 'network', fields: HEADER4.map((f) => ({ ...f, tone: tones[f.id] })) })
  const six = (shown: string[], hot: string[] = []): HeaderPanel => ({ id: 'v6', kind: 'header', title: 'IPv6', layer: 'network', beside: true, fields: HEADER6.map((f) => ({ ...f, value: shown.includes(f.id) ? { version: '6', class: '', flow: '', length: 'bytes', next: '6 = TCP', hops: '64' }[f.id] : undefined, tone: hot.includes(f.id) ? 'now' : shown.includes(f.id) ? undefined : 'gone' })) })
  const gone: Record<string, Tone> = {}
  const l = net('What changed in the header?')
  const shown: string[] = []
  const step = (title: string, why: string, old: string[], out: string[], fresh: string[]) => {
    const tones = { ...gone, ...Object.fromEntries(old.map((k) => [k, 'now' as const])) }
    shown.push(...fresh)
    l.step(title, why, [four(tones), six([...shown], fresh)])
    out.forEach((k) => (gone[k] = 'gone'))
    old.filter((k) => !out.includes(k)).forEach((k) => (gone[k] = 'done'))
  }
  l.step('Twelve fields, twenty bytes', 'Which of them does a router really need for every packet? IPv6 keeps those.', [four({}), six([])])
  step('The addresses grow', 'From 32 to 128 bits. This is the reason for IPv6: 2^32 addresses are not enough.', ['source', 'target'], [], ['source', 'target'])
  step('HLEN goes', 'The header always has 40 bytes. Options stand behind it, in headers of their own.', ['hlen'], ['hlen'], ['version'])
  step('The three fragment fields go', 'Routers never cut an IPv6 packet. The sender finds the size that fits and cuts, if it must, with an extra header.', ['id', 'flags', 'offset'], ['id', 'flags', 'offset'], [])
  step('The checksum goes', 'Links and TCP or UDP check already. And no router must mend it at every hop any more.', ['sum'], ['sum'], [])
  step('Three get a new name', 'TTL is the hop limit, protocol is the next header, and the length counts only what follows the 40 bytes.', ['ttl', 'protocol', 'total'], [], ['hops', 'next', 'length'])
  step('One is new', 'The flow label marks packets that belong together, so that a router can treat them alike. Service is the traffic class.', ['tos'], [], ['flow', 'class'])
  const bits = (h: { bits: number }[]) => h.reduce((s, f) => s + f.bits, 0) / 8
  l.step(`${HEADER4.length} fields become ${HEADER6.length}`, `The header is twice as long, ${bits(HEADER6)} bytes and not ${bits(HEADER4)}. But a router has less to do.`, [four(gone), six([...shown])], { result: `${bits(HEADER6)} bytes, always` })
  return l.done()
}

export function tunnelLesson(mtu: number): NetLesson {
  const only: Name[] = ['home', 'r1', 'r2', 'server']
  const wrap = [{ layer: 'network' as const, name: 'IPv4' }, { layer: 'network' as const, name: 'IPv6' }]
  const map = (p: MapPacket, tones: Partial<Record<Name, Tone>> = {}) => world({ only, packets: [p], tones, notes: { home: 'v4+v6', r1: 'v4', r2: 'v4+v6', server: 'v6' } })
  const [a, b] = [MACHINES.home.ports.wan.ip, MACHINES.r2.ports.r1.ip]
  const sheet = (inTunnel: boolean, hot = false) => table('outer', ['Header', 'Source to target'], [{ cells: ['IPv4', inTunnel ? `${a} to ${b}` : ''], tone: hot ? 'now' : undefined }, { cells: ['IPv6', '2001:db8:1::10 to 2001:db8:2::80'.replace(' to ', ' → ').replace('2001:db8:1::10', '…1::10').replace('2001:db8:2::80', '…2::80')] }])
  const l = net('IPv6 across an IPv4 network')
  l.step('R1 speaks only IPv4', 'The home router and R2 know both versions. Between them lies a network that would throw an IPv6 packet away.', [map({ id: 'p', at: 'home', segs: wrap.slice(1), tone: 'now' }), sheet(false)])
  l.step('Put it into an IPv4 packet', `The home router writes an IPv4 header in front, from itself to R2, with protocol 41: inside is IPv6.`, [map({ id: 'p', at: 'home', segs: wrap, tone: 'now' }), sheet(true, true)])
  l.step('R1 sees an ordinary packet', 'It reads only the outer header. For it, the IPv6 packet is data.', [map({ id: 'p', at: 'r1', via: ['home'], segs: wrap, tone: 'now' }), sheet(true)])
  l.step('R2 unpacks it', 'The outer header was for R2, so it takes it off and finds protocol 41.', [map({ id: 'p', at: 'r2', via: ['r1'], segs: wrap, tone: 'now' }), sheet(true)])
  l.step('On as IPv6', 'For the IPv6 packet the whole tunnel was one hop: its hop limit fell by 1.', [map({ id: 'p', at: 'server', via: ['r2'], segs: wrap.slice(1), tone: 'done' }), sheet(false)])
  l.step('The price: 20 bytes', `Both headers must fit. With an MTU of ${mtu.toLocaleString('en-US')} the IPv6 packet may have ${tunnelMtu(mtu).toLocaleString('en-US')} bytes.`, [map({ id: 'p', at: 'server', segs: wrap.slice(1), tone: 'done' }), sheet(false)], { result: `${mtu.toLocaleString('en-US')} − 20 = ${tunnelMtu(mtu).toLocaleString('en-US')} bytes` })
  return l.done()
}

export function groupLesson(group: string): NetLesson {
  const only: Name[] = ['server', 'r2', 'r1', 'home', 'switch', 'laptop', 'phone', 'printer', 'resolver']
  const listeners: Name[] = ['laptop', 'phone', 'resolver']
  const ways = [['server', 'r2', 'r1', 'home', 'switch', 'laptop'], ['server', 'r2', 'r1', 'home', 'switch', 'phone'], ['server', 'r2', 'r1', 'resolver']]
  const count = copies(ways)
  const tones = Object.fromEntries(listeners.map((x) => [x, 'seen' as const]))
  const map = (packets: MapPacket[], t: Partial<Record<Name, Tone>> = tones) => world({ only, packets, tones: t })
  const sheet = (a: string, b: string, hot = -1) => table('count', ['Frames on all links', ''], [{ cells: ['One packet for each', a], tone: hot === 0 ? 'now' : undefined }, { cells: ['One for the group', b], tone: hot === 1 ? 'now' : undefined }])
  const l = net('One packet for many')
  l.step('Three hosts want the same stream', 'The web server could send three packets. Then the same data crosses the link to R2 three times.', [map([1, 2, 3].map((i) => ({ id: `u${i}`, at: 'r2', via: ['server'], name: `${i}`, tone: 'seen' as const }))), sheet(`${count.unicast}`, '', 0)])
  l.step(`They join the group ${group}`, 'Each says so to its router with IGMP: a membership report. The sender need not know who listens.', [map([{ id: 'j1', at: 'home', via: ['laptop', 'switch'], name: 'IGMP', tone: 'now' }, { id: 'j2', at: 'r1', via: ['resolver'], name: 'IGMP', tone: 'seen' }]), sheet(`${count.unicast}`, '')])
  l.step('One packet leaves', `Its target is the group. No host has ${group} as its own address, so it can never be a source.`, [map([{ id: 'g', at: 'r1', via: ['server', 'r2'], name: 'G', tone: 'now' }]), sheet(`${count.unicast}`, '')])
  l.step('Copied where the ways part', 'R1 has listeners behind two links, so it makes two copies. No earlier, and nowhere else.', [map([{ id: 'g1', at: 'home', via: ['r1'], from: 'g', name: 'G', tone: 'now' }, { id: 'g2', at: 'resolver', via: ['r1'], from: 'g', name: 'G', tone: 'done' }]), sheet(`${count.unicast}`, '')])
  l.step('The switch copies for the last link', `On Ethernet the group has the address ${multicastMac(group)}. The printer did not join, so its card ignores the frame.`, [map([{ id: 'h1', at: 'laptop', via: ['switch'], from: 'g1', name: 'G', tone: 'done' }, { id: 'h2', at: 'phone', via: ['switch'], from: 'g1', name: 'G', tone: 'done' }]), sheet(`${count.unicast}`, `${count.multicast}`, 1)], { result: `${count.multicast} frames, not ${count.unicast}` })
  l.step('Still listening?', 'From time to time the router asks its link. When nobody answers, it stops the stream there. Silence is enough to leave.', [map([{ id: 'q1', at: 'laptop', via: ['home', 'switch'], name: 'IGMP?', tone: 'seen' }, { id: 'q2', at: 'phone', via: ['home', 'switch'], name: 'IGMP?', tone: 'seen' }]), sheet(`${count.unicast}`, `${count.multicast}`)])
  return l.done()
}
