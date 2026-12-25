/*
  The pictures of the support protocols: ARP, the addresses at each hop, DHCP, ICMP and NAT, in the network of the course.
  What the protocols do comes from ../rules/support.ts and ../rules/ip.ts, machines and addresses from ../world.ts.
*/
import { net, type LinePanel, type MapPacket, type NetLesson, type TablePanel, type Tone } from '../picture.ts'
import { natIn, natOut, type NatRow } from '../rules/ip.ts'
import { arpReply, arpRequest, dhcpExchange, ICMP, leaseState, nextHop, pathMtu, sendAlong, traceroute, type DhcpServer, type Hop, type Station, type Trouble } from '../rules/support.ts'
import { MACHINES, world, type Name, type Port } from '../world.ts'

const n = (x: number) => x.toLocaleString('en-US')
const port = (m: Name, p: string) => (MACHINES[m].ports as Record<string, Port>)[p]
const station = (m: Name, p = 'lan'): Station => ({ name: MACHINES[m].name, ip: port(m, p).ip, mac: port(m, p).mac })
const table = (id: string, cols: string[], rows: { cells: string[]; tone?: Tone; tones?: (Tone | undefined)[] }[]): TablePanel => ({ id, kind: 'table', cols, rows: rows.map((r, i) => ({ id: `${i}`, ...r })) })
const HOME: Name[] = ['laptop', 'phone', 'printer', 'switch', 'home']
const everyone = (from: string, name: string, but: Name): MapPacket[] => (['laptop', 'phone', 'printer', 'home'] as const).filter((m) => m !== but).map((m) => ({ id: `${name}-${m}`, at: m, via: ['switch'], from, name, tone: 'seen' as const }))

/* ── ARP ── */

export function arpLesson(target: 'printer' | 'server', known: boolean): NetLesson {
  const me = { ...station('laptop'), length: port('laptop', 'lan').bits, gateway: port('home', 'lan').ip }
  const goal = port(target, 'lan').ip
  const hop = nextHop(me, goal)
  const owner = station(hop.near ? 'printer' : 'home'), at: Name = hop.near ? 'printer' : 'home'
  const ask = arpRequest(me, hop.ask), reply = arpReply(owner, ask.arp)
  const cache = (full: boolean, tone?: Tone) => table('cache', ['ARP table: IP', 'MAC'], full ? [{ cells: [owner.ip, owner.mac], tone }] : [{ cells: ['', ''] }])
  const frame = (to?: string, from?: string, what?: string, tone?: Tone) => table('frame', ['Frame', ''], [{ cells: ['To MAC', to ?? ''], tone }, { cells: ['From MAC', from ?? ''] }, { cells: ['Inside', what ?? ''] }])
  const map = (packets: MapPacket[], tones: Partial<Record<Name, Tone>> = {}) => world({ only: HOME, packets, tones })
  const wait: MapPacket = { id: 'ip', at: 'laptop', name: 'IP', tone: 'seen' }
  const l = net('Who has this address?')
  l.step(`A packet for ${goal}`, hop.near ? 'With the mask both addresses give the same network. The printer is near, so its own MAC address is needed.' : `With the mask they give two networks. The target is far, so the frame goes to the gateway, ${hop.ask}.`, [map([wait], { laptop: 'now' }), cache(known), frame()])
  if (known) {
    l.step('Look into the ARP table first', 'The pair is there from an earlier packet. Nothing must be asked.', [map([wait], { laptop: 'now' }), cache(true, 'now'), frame()])
  } else {
    l.step('No entry in the table', 'The Ethernet card needs a MAC address, and an IP address does not contain it. So the packet waits.', [map([wait], { laptop: 'now' }), cache(false), frame()])
    l.step(`Request: who has ${hop.ask}?`, 'The laptop does not know where to send the question. So it goes to all: the broadcast address, twelve hexadecimal f.', [map([wait, ...everyone('laptop', 'ARP?', 'laptop')]), cache(false), frame(ask.to, ask.from, 'ARP request', 'now')])
    l.step('All read it, one answers', `Everybody on this link compares ${hop.ask} with its own address. ${owner.name === 'Printer' ? 'The printer' : 'The home router'} also writes down the laptop’s pair, because it will need it.`, [map([wait], { [at]: 'now' }), cache(false), frame(ask.to, ask.from, 'ARP request')])
    l.step('The reply goes to one', 'The request had the laptop’s MAC address in it. So the reply needs no broadcast.', [map([wait, { id: 'r', at: 'laptop', via: [at, 'switch'], name: 'ARP!', tone: 'now' }]), cache(false), frame(reply.to, reply.from, 'ARP reply', 'now')])
    l.step('The table keeps the pair', 'For some minutes no further question is needed. Then the entry is deleted, because a card may be changed.', [map([wait], { laptop: 'now' }), cache(true, 'now'), frame()])
  }
  l.step('Now the packet can go', hop.near ? 'The frame goes straight to the printer. The router has no part in it.' : `The MAC address is the router’s, the IP address inside is still ${goal}. These two are different on purpose.`, [map([{ id: 'ip', at, via: ['switch'], name: 'IP', tone: 'now' }]), cache(true), frame(owner.mac, me.mac, `IP for ${goal}`, 'now')], { result: `frame for ${owner.mac}` })
  return l.done()
}

/* ── The addresses at each hop ── */

/** ask: web server to DNS server. back: the answer. near: laptop to printer, with only a switch between them. */
export type Trip = 'ask' | 'back' | 'near'
export function hopAddressLesson(trip: Trip = 'ask'): NetLesson {
  const near = trip === 'near'
  const only: Name[] = near ? ['laptop', 'switch', 'printer', 'home'] : ['server', 'r2', 'r1', 'resolver']
  const way: [Name, Name, string, string][] = near ? [['laptop', 'printer', port('laptop', 'lan').mac, port('printer', 'lan').mac]] : [['server', 'r2', port('server', 'lan').mac, port('r2', 'lan').mac], ['r2', 'r1', port('r2', 'r1').mac, port('r1', 'r2').mac], ['r1', 'resolver', port('r1', 'resolver').mac, port('resolver', 'lan').mac]]
  const hops = trip === 'back' ? way.map(([a, b, x, y]): [Name, Name, string, string] => [b, a, y, x]).reverse() : way
  const [first, last] = [hops[0][0], hops.at(-1)![1]]
  const [from, to] = [station(first), station(last)]
  const the = (m: Name) => (m === 'r1' || m === 'r2' ? MACHINES[m].name : `the ${MACHINES[m].name.replace('Web', 'web').replace(/^(Laptop|Printer)$/, (s) => s.toLowerCase())}`)
  const sheet = (macFrom: string, macTo: string, hot: boolean) => table('addresses', ['Address', 'On this link'], [{ cells: ['IP, source', from.ip] }, { cells: ['IP, target', to.ip] }, { cells: ['MAC, source', macFrom], tones: hot ? [undefined, 'now'] : undefined }, { cells: ['MAC, target', macTo], tones: hot ? [undefined, 'now'] : undefined }])
  const l = net('Two pairs of addresses')
  l.step(`From ${the(first)} to ${the(last)}`, 'IP addresses say where the packet comes from and where it ends. MAC addresses say who gives this frame to whom.', [world({ only, packets: [{ id: 'p', at: first, name: 'IP', tone: 'now' }] }), sheet('', '', false)])
  hops.forEach(([a, b, x, y], i) => {
    l.step(near ? 'One link, one frame' : `Link ${i + 1}: ${MACHINES[a].name} to ${MACHINES[b].name}`, near ? 'The printer is near, so the frame is for the printer itself. The switch passes it on and changes nothing.' : i === 0 ? `The target is far, so the frame is for the gateway ${MACHINES[b].name}. Only the MAC address of ${MACHINES[b].name} is on it.` : `${MACHINES[a].name} takes the frame off, looks up the next hop and builds a new frame. Both MAC addresses are new, both IP addresses are as before.`, [world({ only, packets: [{ id: 'p', at: b, via: near ? [a, 'switch'] : [a], name: 'IP', tone: 'now' }] }), sheet(x, y, true)])
  })
  if (near) return l.done()
  l.step('What stayed, what changed', 'Three links, three pairs of MAC addresses, one pair of IP addresses. A switch on the way would change neither.', [world({ only, packets: [{ id: 'p', at: last, name: 'IP', tone: 'done' }] }), sheet(hops.at(-1)![2], hops.at(-1)![3], false)], { result: 'IP: end to end · MAC: link by link' })
  return l.done()
}

/* ── DHCP ── */

const short = (ip: string) => (ip === '255.255.255.255' ? 'everybody' : ip)
export function dhcpLesson(two: boolean, flag: boolean): NetLesson {
  const me = { name: 'Laptop', mac: port('laptop', 'lan').mac }
  const servers: DhcpServer[] = [{ ...station('home'), offers: port('laptop', 'lan').ip }, ...(two ? [{ ...station('phone'), offers: '192.168.1.50' }] : [])]
  const talk = dhcpExchange(me, servers, flag)
  const where = (name: string): Name => (name === 'Phone' ? 'phone' : name === 'Laptop' ? 'laptop' : 'home')
  const why = (i: number): [string, string] => {
    const m = talk[i]
    if (m.type === 'Discover') return ['Discover: who can give me an address?', `Source ${m.source}, because it has none. Target ${m.target}, because it knows no server. Port 68 asks, port 67 answers.`]
    if (m.type === 'Offer') return [`Offer: ${m.address}`, i > 1 ? 'The phone runs a DHCP server too, by mistake. Now there are two offers.' : 'The server picks a free address and holds it back for a moment. It sends the mask, the gateway and the DNS server with it.']
    if (m.type === 'Request') return [`Request: I take ${m.address}`, two ? `Again to everybody, with the name of the server that is meant: ${m.server}. So the phone hears that its offer was not taken.` : 'Again to everybody, though the server is known now: another server that made an offer must hear the decision.']
    return ['Ack: it is yours', 'Only this message gives the address. From now on the laptop may use it, for the time of the lease.']
  }
  const list = (upto: number) => table('talk', ['Message', 'From', 'To'], talk.slice(0, upto).map((m, i) => ({ cells: [m.type, m.source, short(m.target)], tone: i === upto - 1 ? 'now' : undefined })))
  const l = net('Four messages for an address')
  l.step('A laptop without an address', 'It has its MAC address and nothing else. Every packet needs a source and a target. What can it write there?', [world({ only: HOME, tones: { laptop: 'now' } }), list(0)])
  talk.forEach((m, i) => {
    const all = m.targetMac === 'ff:ff:ff:ff:ff:ff', from = where(m.from)
    const packets = all ? everyone(MACHINES[from].id, m.type, from) : [{ id: `${i}`, at: 'laptop', via: [from, 'switch'], name: m.type, tone: 'now' as const }]
    l.step(...why(i), [world({ only: HOME, packets }), list(i + 1)])
  })
  l.step('Discover, Offer, Request, Ack', `${flag ? 'With the broadcast flag set, the servers answer to everybody too: this laptop cannot take a packet for an address it does not have yet.' : 'The two messages of the client are broadcasts. The answers can go to the laptop alone, by its MAC address.'}`, [world({ only: HOME, notes: { laptop: servers[0].offers.slice(servers[0].offers.lastIndexOf('.')) }, tones: { laptop: 'done' } }), list(talk.length)], { result: `${servers[0].offers} for the laptop` })
  return l.done()
}

export function leaseLesson(hours: number, when: 'half' | 'late' | 'never'): NetLesson {
  const [half, late] = [hours * 0.5, hours * 0.875], t = (x: number) => `${Number.isInteger(x) ? x : x.toFixed(1)} h`
  const line = (at: number): LinePanel => ({
    id: 'lease', kind: 'line', max: hours, ticks: [0, half, late].map((x) => ({ at: x, label: t(x) })),
    rows: [{ id: 'phase', name: 'The lease', bars: [{ id: 'bound', from: 0, to: half, label: 'just use it', tone: leaseState(at, hours) === 'bound' ? 'now' : 'seen' }, { id: 'renew', from: half, to: late, label: 'ask my server', tag: 'renew', tone: leaseState(at, hours) === 'renewing' ? 'now' : 'seen' }, { id: 'rebind', from: late, to: hours, label: 'ask all', tag: 'all', tone: leaseState(at, hours) === 'rebinding' ? 'now' : 'seen' }] }],
    pointer: { at: Math.min(at, hours * 0.995), label: t(at) },
  })
  const l = net('An address is only lent')
  l.step(`Lent for ${t(hours)}`, 'A laptop may leave without saying goodbye. So the address comes back by itself when nobody renews it.', [line(0)])
  l.step(`At one half, ${t(half)}`, 'The laptop asks its own server for more time. It knows the server now, so this goes to it alone: Request, then Ack.', [line(half)], when === 'half' ? { result: `a new lease of ${t(hours)} begins` } : {})
  if (when === 'half') return l.step('The clock starts again', 'So a computer that stays keeps its address for ever, though each lease is short.', [line(0)], { result: 'the same address' }).done()
  l.step(`No answer until ${t(late)}`, 'At 7/8 of the time the laptop gives up its own server. It asks everybody, by broadcast: any server may answer.', [line(late)], when === 'late' ? { result: 'another server renews it' } : {})
  if (when === 'late') return l.step('The clock starts again', 'The other server knew the address and gave more time.', [line(0)], { result: 'the same address' }).done()
  return l.step('The lease ends', 'The laptop must stop using the address at once: somebody else may get it. It begins again with Discover.', [line(hours)], { result: 'no address' }).done()
}

/* ── ICMP ── */

const PATH: Name[] = ['home', 'r1', 'r2', 'server']
const hopsOf = (mtus: Partial<Record<Name, number>> = {}): Hop[] => [
  { name: 'Home router', ip: port('home', 'lan').ip }, { name: 'R1', ip: port('r1', 'home').ip }, { name: 'R2', ip: port('r2', 'r1').ip, mtu: mtus.r2 }, { name: 'Web server', ip: port('server', 'lan').ip, mtu: mtus.server },
]
const FAR: Name[] = ['laptop', 'switch', ...PATH]

/** silent: a router that sends no ICMP messages; the tool prints a star for it. */
export function tracerouteLesson(carries: 'udp' | 'ping', silent?: Name, target: 'server' | 'resolver' = 'server'): NetLesson {
  const PATH: Name[] = target === 'server' ? ['home', 'r1', 'r2', 'server'] : ['home', 'r1', 'resolver']
  const FAR: Name[] = ['laptop', 'switch', ...PATH]
  const run = traceroute(target === 'server' ? hopsOf() : [...hopsOf().slice(0, 2), { name: 'DNS resolver', ip: port('resolver', 'lan').ip }], carries)
  const quiet = (i: number) => PATH[i] === silent
  const list = (upto: number) => table('answers', ['TTL', 'Answer from', 'Type'], run.slice(0, upto).map((r, i) => ({ cells: quiet(i) ? [`${r.ttl}`, '*', ''] : [`${r.ttl}`, r.by.ip, `${r.sent.type}`], tone: i === upto - 1 ? 'now' : undefined })))
  const l = net('Traceroute makes packets die')
  l.step('Which routers are on the way?', 'No router keeps a list, and the packet has none. But a router that throws a packet away says so, and signs with its address.', [world({ only: FAR, tones: { laptop: 'now' } }), list(0)])
  run.forEach((r, i) => {
    const end = i === run.length - 1
    l.step(`TTL ${r.ttl}: as far as ${r.by.name === 'R1' || r.by.name === 'R2' ? r.by.name : `the ${r.by.name.toLowerCase()}`}`, end ? (carries === 'udp' ? 'It arrives. The port is one that no program uses, so the target itself answers: port unreachable, type 3.' : 'It arrives. The target answers the ping: echo reply, type 0.') : quiet(i) ? `${r.by.name} drops the packet but is told to send no ICMP. The laptop waits a few seconds, prints a star and goes on.` : `${r.by.name} counts from 1 to 0, drops the packet and sends ICMP type 11, time exceeded, back to the laptop.`, [world({ only: FAR, packets: [{ id: `p${i}`, at: PATH[i], via: ['laptop', 'switch', ...PATH.slice(0, i)], name: `TTL ${r.ttl}`, tone: end ? 'done' : 'bad' }] }), list(i + 1)])
  })
  l.step('Another answer says: stop', `Type 11 came from routers. ${carries === 'udp' ? 'Type 3' : 'Type 0'} comes from the target, so the list is complete. The next packets might take another way: it is one possible route.`, [world({ only: FAR, tones: Object.fromEntries(PATH.map((x) => [x, 'done'])) }), list(run.length)], { result: `${run.length} hops` })
  return l.done()
}

const TROUBLES: Record<Trouble | 'tcp', { at: Name; title: string; why: string }> = {
  'no route': { at: 'r1', title: 'R1 has no route', why: 'No row of its table holds the target, and it has no default route.' },
  'host silent': { at: 'r2', title: 'The host does not answer ARP', why: 'R2 is on the right network and asks for the MAC address. Nobody answers.' },
  'port closed': { at: 'server', title: 'No program at this UDP port', why: 'The packet arrived. UDP has no way of its own to say no, so ICMP says it.' },
  'too big': { at: 'r1', title: 'Too long, and DF is set', why: 'The next link takes less, and the sender has forbidden cutting. The message names the size that fits.' },
  ttl: { at: 'r1', title: 'TTL reaches 0', why: 'The packet has crossed too many routers, perhaps in a circle.' },
  'piece missing': { at: 'server', title: 'A fragment never came', why: 'The timer of the target ran out before all pieces were there.' },
  tcp: { at: 'server', title: 'No program at this TCP port', why: 'TCP can say no itself: it sends a segment with RST. No ICMP message is needed.' },
}
export function troubleLesson(what: Trouble | 'tcp'): NetLesson {
  const t = TROUBLES[what], message = what === 'tcp' ? null : ICMP[what], i = PATH.indexOf(t.at)
  if (what === 'tcp' && !sendAlong(hopsOf(), { ttl: 64, size: 60, dontFragment: false, carries: 'tcp' }).tcpReset) throw new Error('TCP answers with RST.')
  const back = ['switch', ...PATH.slice(0, i)].reverse()
  const sheet = (full: boolean) => table('icmp', ['', 'What comes back'], [{ cells: ['From', full ? MACHINES[t.at].name : ''] }, { cells: ['Message', full ? (message?.name ?? 'TCP RST, no ICMP') : ''], tone: full ? 'now' : undefined }, { cells: ['Type, code', full ? (message ? `${message.type}, ${message.code}` : 'none') : ''] }])
  const l = net('Who reports what?')
  l.step('The packet leaves', 'IP itself never tells the sender what went wrong. ICMP does, and it travels in IP packets too.', [world({ only: FAR, packets: [{ id: 'p', at: 'home', via: ['laptop', 'switch'], name: 'IP', tone: 'now' }] }), sheet(false)])
  l.step(t.title, t.why, [world({ only: FAR, packets: [{ id: 'p', at: t.at, via: PATH.slice(0, i), name: 'IP', tone: 'bad' }] }), sheet(false)])
  l.step(message ? `${message.name}` : 'RST comes back', message ? 'The message carries the header of the lost packet and its first 8 bytes. There are the ports, so the sender finds the program.' : 'The program that wanted to connect gets “connection refused” at once.', [world({ only: FAR, packets: [{ id: 'm', at: 'laptop', via: [t.at, ...back], name: message ? 'ICMP' : 'RST', tone: 'now' }] }), sheet(true)], { result: message ? `type ${message.type}, code ${message.code}, from ${t.at === 'server' ? 'the web server' : MACHINES[t.at].name}` : 'a TCP segment with RST' })
  return l.done()
}

export function pathMtuLesson(r2: number, server: number): NetLesson {
  const path = hopsOf({ r2, server }), tries = pathMtu(path)
  const links = { 'r1>r2': { label: `${n(r2)}` }, 'r2>server': { label: `${n(server)}` } }
  const list = (upto: number) => table('tries', ['Size', 'Refused by'], tries.slice(0, upto).map((x, i) => ({ cells: [n(x.size), x.refusedBy?.name ?? 'nobody'], tone: i === upto - 1 ? 'now' : undefined })))
  const l = net('The largest packet that fits')
  l.step('Better not cut at all', 'One lost fragment costs the whole packet. So the sender looks for the smallest MTU of the way and sets DF on every packet.', [world({ only: FAR, links }), list(0)])
  tries.forEach((x, i) => {
    const at: Name = x.refusedBy ? PATH[path.indexOf(x.refusedBy)] : 'server'
    l.step(x.refusedBy ? `${n(x.size)} bytes: refused` : `${n(x.size)} bytes: it arrives`, x.refusedBy ? `The next link of ${x.refusedBy.name} takes less. It drops the packet and answers: fragmentation needed, next MTU ${n(tries[i + 1].size)}.` : 'No router had to cut. The sender keeps this size and tries a larger one from time to time.', [world({ only: FAR, links, packets: [{ id: `p${i}`, at, via: ['laptop', 'switch', ...PATH.slice(0, PATH.indexOf(at))], name: n(x.size), tone: x.refusedBy ? 'bad' : 'done' }] }), list(i + 1)], x.refusedBy ? {} : { result: `${n(x.size)} bytes` })
  })
  return l.done()
}

/* ── NAT ── */

export function natLesson(stranger: boolean, phonePort = 50000): NetLesson {
  const outside = port('home', 'wan').ip, server = port('server', 'lan').ip
  const only: Name[] = ['laptop', 'phone', 'switch', 'home', 'r1', 'r2', 'server']
  const flow = (m: Name) => ({ source: port(m, 'lan').ip, sourcePort: 50000, target: server, targetPort: 80 })
  let rows: NatRow[] = []
  const list = (hot = -1) => table('nat', ['Inside', 'Outside port'], [0, 1].map((i) => ({ cells: rows[i] ? [`${rows[i].inside}:${rows[i].insidePort}`, `${rows[i].outsidePort}`] : ['', ''], tone: i === hot ? 'now' as const : undefined })))
  const packet = (f: { source: string; sourcePort: number; target: string; targetPort: number }, hot?: 'source' | 'target') => table('packet', ['Packet', ''], [{ cells: ['From', `${f.source}:${f.sourcePort}`], tone: hot === 'source' ? 'now' : undefined }, { cells: ['To', `${f.target}:${f.targetPort}`], tone: hot === 'target' ? 'now' : undefined }])
  const map = (id: string, at: Name, via: Name[], tone: Tone = 'now') => world({ only, packets: [{ id, at, via, name: id, tone }] })
  const a = flow('laptop'), b = { ...flow('phone'), sourcePort: phonePort }
  const l = net('One address for the whole home')
  if (stranger) {
    rows = natOut([], a, outside, 40001).rows
    const f = { source: port('resolver', 'lan').ip, sourcePort: 53, target: outside, targetPort: 40077 }
    l.step('A packet that nobody asked for', 'It comes from outside to the public address, at port 40077.', [map('A', 'r1', ['r2']), packet(f), list()])
    l.step('Look for the port in the table', 'No row has 40077. The router cannot know which of the machines inside is meant.', [map('A', 'home', ['r1']), packet(f, 'target'), list()])
    if (natIn(rows, f)) throw new Error('This port is in the table.')
    return l.step('It is dropped', 'So nobody outside can start a connection to a machine behind NAT, unless a row was written by hand (port forwarding).', [map('A', 'home', [], 'bad'), packet(f), list()], { result: 'dropped' }).done()
  }
  l.step('The laptop sends', `${a.source} is private: the same address is used in millions of homes. No answer could find its way to it.`, [map('A', 'home', ['laptop', 'switch']), packet(a), list()])
  const x = natOut(rows, a, outside, 40001)
  rows = x.rows
  l.step('A new source, and a row in the table', `The router writes its own address ${outside} and a free port in front. The row remembers for whom.`, [map('A', 'home', []), packet(x.flow, 'source'), list(0)])
  l.step(phonePort === a.sourcePort ? 'The phone sends too, from the same port' : `The phone sends too, from port ${phonePort}`, phonePort === a.sourcePort ? 'Same server, same source port 50000. Only the inside address is different.' : 'Same server, another source port. These two could be told apart already.', [map('B', 'home', ['phone', 'switch']), packet(b), list()])
  const y = natOut(rows, b, outside, 40001)
  rows = y.rows
  l.step(phonePort === a.sourcePort ? 'Another port keeps them apart' : 'It gets a new port anyway', phonePort === a.sourcePort ? 'Outside, both come from one address. Without a new port the two could not be told apart.' : 'The router takes a free port for each row all the same: the next machine might choose 50000 too.', [map('B', 'home', []), packet(y.flow, 'source'), list(1)])
  const answer = { source: server, sourcePort: 80, target: y.flow.source, targetPort: y.flow.sourcePort }
  l.step('An answer comes back', `The server answers what it saw: ${answer.target}, port ${answer.targetPort}. It knows nothing of the phone.`, [map('B', 'home', ['server', 'r2', 'r1']), packet(answer), list()])
  const back = natIn(rows, answer)!
  l.step('The table leads it home', `Port ${answer.targetPort} is in row ${back.row + 1}. Now the target is replaced, by ${back.flow.target} and port ${back.flow.targetPort}.`, [map('B', 'phone', ['home', 'switch']), packet(back.flow, 'target'), list(back.row)])
  l.step('What had to be repaired', 'New address: the IP header checksum. New address and port: the TCP or UDP checksum too, because it covers both.', [map('B', 'phone', [], 'done'), packet(back.flow), list()], { result: `${rows.length} machines behind ${outside}` })
  return l.done()
}
