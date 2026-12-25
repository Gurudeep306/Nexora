/* The IPv6 pictures: a short address, the two headers, a tunnel, and one packet for many. Rules: ../rules/ipv6.ts. */
import { net, type BitsPanel, type MapPacket, type NetLesson, type Panel, type TablePanel, type Tone } from '../picture.ts'
import { copies, fullIp6, HEADER4, HEADER6, longestRun, multicastMac, parseIp6, shortIp6, tunnelMtu } from '../rules/ipv6.ts'
import { MACHINES, world, type Name } from '../world.ts'

const table = (id: string, cols: string[], rows: { cells: string[]; tone?: Tone }[]): TablePanel => ({ id, kind: 'table', cols, rows: rows.map((r, i) => ({ id: `${i}`, ...r })) })

export function shortLesson(text: string): NetLesson {
  const g = parseIp6(text), run = longestRun(g), full = fullIp6(g).split(':')
  const row = (cells: string[], tone: (i: number) => Tone | undefined = () => undefined, label?: string): BitsPanel => ({ id: 'groups', kind: 'bits', wrap: 4, rows: [{ id: 'g', cells: cells.map((v, i) => ({ v, tone: tone(i) })) }], ranges: label && run ? [{ id: 'run', row: 'g', from: run[0], to: run[1] - 1, label }] : [] })
  const say = (s: string): Panel => table('text', ['Written'], s.length < 25 ? [{ cells: [s] }] : [{ cells: [s.split(':').slice(0, 4).join(':') + ':'] }, { cells: [s.split(':').slice(4).join(':')] }])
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

/** What becomes of the fields of the IPv4 header: one row for each field, old on the left and new on the right. */
export function headersLesson(): NetLesson {
  const name4 = (id: string) => HEADER4.find((f) => f.id === id)!, name6 = (id: string) => HEADER6.find((f) => f.id === id)!
  const pairs: [old: string, fresh: string | null][] = [['version', 'version'], ['hlen', null], ['tos', 'class'], ['total', 'length'], ['id', null], ['flags', null], ['offset', null], ['ttl', 'hops'], ['protocol', 'next'], ['sum', null], ['source', 'source'], ['target', 'target']]
  const seen = new Set<string>()
  const sheet = (hot: string[]): TablePanel => {
    const rows = pairs.map(([a, b]) => {
      const known = seen.has(a), f = name4(a), g = b ? name6(b) : null
      return { cells: [`${f.name}, ${f.bits}`, known ? (g ? `${g.name}, ${g.bits}` : '(gone)') : ''], tone: hot.includes(a) ? 'now' as const : known && !g ? 'gone' as const : undefined }
    })
    const flow = name6('flow')
    return table('fields', ['IPv4, bits', 'IPv6, bits'], [...rows, { cells: [seen.has('flow') ? '(new)' : '', seen.has('flow') ? `${flow.name}, ${flow.bits}` : ''], tone: hot.includes('flow') ? 'now' : undefined }])
  }
  const l = net('What changed in the header?')
  const step = (title: string, why: string, ids: string[]) => {
    ids.forEach((k) => seen.add(k))
    l.step(title, why, [sheet(ids)])
  }
  l.step('Twelve fields, twenty bytes', 'Which of them does a router really need for every packet? IPv6 keeps those.', [sheet([])])
  step('The addresses grow', 'From 32 to 128 bits. This is the reason for IPv6: 2^32 addresses are not enough.', ['source', 'target'])
  step('HLEN goes', 'The header always has 40 bytes. Options stand behind it, in headers of their own.', ['hlen'])
  step('The three fragment fields go', 'Routers never cut an IPv6 packet. The sender finds the size that fits and cuts, if it must, with an extra header.', ['id', 'flags', 'offset'])
  step('The checksum goes', 'Links and TCP or UDP check already. And no router must mend it at every hop any more.', ['sum'])
  step('Three get a new name', 'TTL is the hop limit, protocol is the next header, and the length counts only what follows the 40 bytes.', ['ttl', 'protocol', 'total'])
  step('One is new', 'The flow label marks packets that belong together, so that a router can treat them alike. Service is now the traffic class, and version says 6.', ['flow', 'tos', 'version'])
  const bytes = (h: { bits: number }[]) => h.reduce((s, f) => s + f.bits, 0) / 8
  l.step(`${HEADER4.length} fields become ${HEADER6.length}`, `The header is twice as long, ${bytes(HEADER6)} bytes and not ${bytes(HEADER4)}. But a router has less to do.`, [sheet([])], { result: `${bytes(HEADER6)} bytes, always` })
  return l.done()
}

/** The same data behind both headers: what each one costs. */
export function overheadLesson(data: number): NetLesson {
  if (!Number.isInteger(data) || data < 1 || data > 1440) throw new Error('Choose 1 to 1,440 bytes of data.')
  const row = (v: 4 | 6, hot: boolean) => ({ id: `v${v}`, name: `IPv${v}`, segs: [{ id: `ip${v}`, layer: 'network' as const, name: 'IP', note: `${v === 4 ? 20 : 40} B`, size: v === 4 ? 20 : 40, tone: hot ? 'now' as const : undefined }, { id: `tcp${v}`, layer: 'transport' as const, name: 'TCP', note: '20 B', size: 20 }, { id: `data${v}`, layer: 'app' as const, name: 'Data', note: `${data} B`, size: data }] })
  const units = (upto: number, hot = 0): Panel => ({ id: 'units', kind: 'unit', rows: ([4, 6] as const).slice(0, upto).map((v, i) => row(v, hot === i + 1)) })
  const share = (v: 4 | 6) => ((100 * data) / (data + (v === 4 ? 40 : 60))).toFixed(1)
  const f = (lines: [string, string][]): Panel => ({ id: 'sum', kind: 'formula', lines: lines.map(([id, tex]) => ({ id, tex })) })
  const one: [string, string] = ['a', String.raw`\tfrac{${data}}{${data} + 40} = ${share(4)}\%`]
  const l = net('What does the longer header cost?')
  l.step(`${data} bytes behind IPv4`, 'The header of IPv4 has 20 bytes, that of TCP 20 more.', [units(1, 1), f([one])])
  l.step('The same data behind IPv6', 'Now the IP header has 40 bytes. Nothing else is different.', [units(2, 2), f([one, ['b', String.raw`\tfrac{${data}}{${data} + \now{60}} = ${share(6)}\%`]])], { result: `${share(4)} % and ${share(6)} % are data` })
  l.step('20 bytes more in every packet', data < 200 ? 'For short packets this counts. For a full packet of 1,500 bytes it is little more than 1 %.' : 'In a long packet this is hardly felt. That is one reason to send full packets.', [units(2), f([['d', String.raw`40 - 20 = 20\ \text{bytes}`]])])
  return l.done()
}

export function tunnelLesson(mtu: number): NetLesson {
  const only: Name[] = ['home', 'r1', 'r2', 'server']
  const wrap = [{ layer: 'link' as const, name: 'IPv4' }, { layer: 'network' as const, name: 'IPv6' }]
  const map = (p: MapPacket, tones: Partial<Record<Name, Tone>> = {}) => world({ only, packets: [p], tones, notes: { home: 'v4+v6', r1: 'v4', r2: 'v4+v6', server: 'v6' } })
  const [a, b] = [MACHINES.home.ports.wan.ip, MACHINES.r2.ports.r1.ip]
  const sheet = (inTunnel: boolean, hot = false) => table('outer', ['Header', 'From', 'To'], [{ cells: ['IPv4', inTunnel ? a : '', inTunnel ? b : ''], tone: hot ? 'now' : undefined }, { cells: ['IPv6', 'a home host', 'the web server'] }])
  const l = net('IPv6 across an IPv4 network')
  l.step('R1 speaks only IPv4', 'The home router and R2 know both versions. Between them lies a network that would throw an IPv6 packet away.', [map({ id: 'p', at: 'home', segs: wrap.slice(1), tone: 'now' }), sheet(false)])
  l.step('Put it into an IPv4 packet', `The home router writes an IPv4 header in front, from itself to R2, with protocol 41: inside is IPv6.`, [map({ id: 'p', at: 'home', segs: wrap, tone: 'now' }), sheet(true, true)])
  l.step('R1 sees an ordinary packet', 'It reads only the outer header. For it, the IPv6 packet is data.', [map({ id: 'p', at: 'r1', via: ['home'], segs: wrap, tone: 'now' }), sheet(true)])
  l.step('R2 unpacks it', 'The outer header was for R2, so it takes it off and finds protocol 41.', [map({ id: 'p', at: 'r2', via: ['r1'], segs: wrap, tone: 'now' }), sheet(true)])
  l.step('On as IPv6', 'For the IPv6 packet the whole tunnel was one hop: its hop limit fell by 1.', [map({ id: 'p', at: 'server', via: ['r2'], segs: wrap.slice(1), tone: 'done' }), sheet(false)])
  l.step('The price: 20 bytes', `Both headers must fit. With an MTU of ${mtu.toLocaleString('en-US')} the IPv6 packet may have ${tunnelMtu(mtu).toLocaleString('en-US')} bytes.`, [map({ id: 'p', at: 'server', segs: wrap.slice(1), tone: 'done' }), sheet(false)], { result: `${mtu.toLocaleString('en-US')} − 20 = ${tunnelMtu(mtu).toLocaleString('en-US')} bytes` })
  return l.done()
}

type Listener = 'laptop' | 'phone' | 'resolver'
export function groupLesson(group: string, listeners: Listener[] = ['laptop', 'phone', 'resolver']): NetLesson {
  const only: Name[] = ['server', 'r2', 'r1', 'home', 'switch', 'laptop', 'phone', 'printer', 'resolver']
  const home = listeners.filter((x) => x !== 'resolver'), dns = listeners.includes('resolver')
  if (home.length < 1) throw new Error('At least one listener in the home network.')
  const ways = listeners.map((x) => (x === 'resolver' ? ['server', 'r2', 'r1', 'resolver'] : ['server', 'r2', 'r1', 'home', 'switch', x]))
  const words = ['', 'One host wants', 'Two hosts want', 'Three hosts want'][listeners.length]
  const count = copies(ways)
  const tones = Object.fromEntries(listeners.map((x) => [x, 'seen' as const]))
  const map = (packets: MapPacket[], t: Partial<Record<Name, Tone>> = tones) => world({ only, packets, tones: t })
  const sheet = (a: string, b: string, hot = -1) => table('count', ['Frames on all links', ''], [{ cells: ['One packet for each', a], tone: hot === 0 ? 'now' : undefined }, { cells: ['One for the group', b], tone: hot === 1 ? 'now' : undefined }])
  const l = net('One packet for many')
  l.step(`${words} the same stream`, `The web server could send one packet for each. Then the same data crosses the link to R2 ${['', 'once', 'twice', 'three times'][listeners.length]}.`, [map(listeners.map((_, k) => ({ id: `u${k}`, at: (['r1', 'r2', 'server'] as const)[k], via: k === 0 ? ['server', 'r2'] : k === 1 ? ['server'] : undefined, name: `${k + 1}`, tone: 'seen' as const }))), sheet(`${count.unicast}`, '', 0)])
  l.step(`They join the group ${group}`, 'Each says so to its router with IGMP: a membership report. The sender need not know who listens.', [map([{ id: 'j1', at: 'home', via: [home[0], 'switch'], name: 'IGMP', tone: 'now' }, ...(dns ? [{ id: 'j2', at: 'r1', via: ['resolver'], name: 'IGMP', tone: 'seen' as const }] : [])]), sheet(`${count.unicast}`, '')])
  l.step('One packet leaves', `Its target is the group. No host has ${group} as its own address, so it can never be a source.`, [map([{ id: 'g', at: 'r1', via: ['server', 'r2'], name: 'G', tone: 'now' }]), sheet(`${count.unicast}`, '')])
  l.step(dns ? 'Copied where the ways part' : 'No copy at R1', dns ? 'R1 has listeners behind two links, so it makes two copies. No earlier, and nowhere else.' : 'All listeners are behind one link of R1. So one packet goes on, and the DNS server gets none.', [map([{ id: 'g1', at: 'home', via: ['r1'], from: 'g', name: 'G', tone: 'now' }, ...(dns ? [{ id: 'g2', at: 'resolver', via: ['r1'], from: 'g', name: 'G', tone: 'done' as const }] : [])]), sheet(`${count.unicast}`, '')])
  l.step('The switch copies for the last link', `On Ethernet the group has the address ${multicastMac(group)}. The printer did not join, so its card ignores the frame.`, [map(home.map((x) => ({ id: `h-${x}`, at: x, via: ['switch'], from: 'g1', name: 'G', tone: 'done' as const }))), sheet(`${count.unicast}`, `${count.multicast}`, 1)], { result: `${count.multicast} frames, not ${count.unicast}` })
  l.step('Still listening?', 'From time to time the router asks its link. When nobody answers, it stops the stream there. Silence is enough to leave.', [map(home.map((x) => ({ id: `q-${x}`, at: x, via: ['home', 'switch'], name: 'IGMP?', tone: 'seen' as const }))), sheet(`${count.unicast}`, `${count.multicast}`)])
  return l.done()
}
