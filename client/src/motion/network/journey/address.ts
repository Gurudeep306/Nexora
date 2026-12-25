/*
  The finale, acts 8 to 11: an address by DHCP, near or far with ARP and the switch, a name by DNS, NAT at the home router.
*/
import type { Lesson } from '../../model.ts'
import { view, type Views } from '../../compiler/view.ts'
import { exchange } from '../app/exchange.ts'
import { net, type MapPacket, type Panel, type Tone } from '../picture.ts'
import { networkOf, parseIp, showIp } from '../rules/ip.ts'
import { BROADCAST, HOST, IP } from '../rules/journey.ts'
import { world, type Name } from '../world.ts'
import { route, table, travels, trip, TRIP, upTo } from './common.ts'

const HOME: Name[] = ['laptop', 'phone', 'switch', 'home']
const tail = (mac: string) => (mac === BROADCAST ? 'everybody' : `…${mac.slice(-5)}`)
/** A frame for everybody: the switch copies it to its other ports. */
const toAll = (n: number, name: string): MapPacket[] => {
  const way = route(n)
  const other: Name = 'phone'
  return [travels('p', way, name), { id: 'copy', from: 'p', at: other, via: ['switch'], name, tone: 'seen' }]
}

/* --------------------------------------------------------------- 8: DHCP */

function dhcp(): Lesson {
  const n = net('An address of its own')
  const four = [TRIP.discover, TRIP.offer, TRIP.request, TRIP.ack].map((t) => trip(t)[0])
  const ROWS = four.map((s) => [s.says.replace('DHCP ', ''), s.open.ip!.src, String(s.open.ip!.sport)])
  const show = (k: number, mine: string, packets: MapPacket[], at: Name): Panel[] => [
    world({ only: HOME, packets, notes: { laptop: mine, home: IP.home }, tones: { [at]: 'now' } }),
    table('t', ['Message', 'From', 'From port'], upTo(ROWS, k)),
  ]
  n.step('The laptop is switched on', 'It knows only the number of its own card. Without an IP address nobody can answer it. Which one may it take?', show(-1, 'no address', [], 'laptop'))
  n.step('Discover', 'It calls to everybody: who can give me an address? It has none, so it writes 0.0.0.0 as the sender.', show(0, 'no address', toAll(TRIP.discover, 'Discover'), 'home'))
  n.step('Offer', `A DHCP server lives in the home router. It offers ${IP.laptop} for one day, with the mask, the gateway and the DNS server.`, show(1, 'no address', toAll(TRIP.offer, 'Offer'), 'laptop'))
  n.step('Request', 'Again to everybody: “I take the offer of this server.” Any other server that offered one hears it and takes its own back.', show(2, 'no address', toAll(TRIP.request, 'Request'), 'home'))
  n.step('Ack', 'Only now is the address its own, until the lease ends. At half of the time it asks for more.', show(3, IP.laptop, toAll(TRIP.ack, 'Ack'), 'laptop'), { result: 'one address, a mask, a gateway, a DNS server' })
  return n.done()
}

/* -------------------------------------------------------- 9: near or far */

function near(): Lesson {
  const n = net('Near or far?')
  const [ask, say] = [trip(TRIP.arpAsk)[0], trip(TRIP.arpSay)[0]]
  const net24 = (a: string) => showIp(networkOf(parseIp(a), 24))
  const NETS = [['Address', IP.laptop, IP.resolver], ['Mask', '255.255.255.0', '255.255.255.0'], ['AND', net24(IP.laptop), net24(IP.resolver)]]
  const KNOWN = [['Switch', tail(ask.open.smac), 'port 1'], ['Switch', tail(say.open.smac), 'port 3'], ['Laptop', IP.home, tail(say.open.smac)]]
  const show = (k: number, known: number, packets: MapPacket[], at: Name): Panel[] => [
    world({ only: HOME, packets, notes: { laptop: '.10', phone: '.11', home: '.1' }, tones: { [at]: 'now' } }),
    table('t', ['', 'Laptop', 'DNS server'], k < NETS.length ? upTo(NETS, k) : NETS.map((cells) => ({ cells }))),
    table('k', ['Who', 'Knows', 'Is at'], known === KNOWN.length ? KNOWN.map((cells) => ({ cells })) : upTo(KNOWN, known)),
  ]
  n.step('A first packet', `The laptop wants to ask the DNS server ${IP.resolver}. Is that machine on the same cable, or far away?`, show(0, -1, [], 'laptop'))
  n.step('The mask decides', `Cut both addresses with the mask. ${net24(IP.laptop)} is not ${net24(IP.resolver)}, so the server is far. The packet must go to the gateway.`, show(2, -1, [], 'laptop'))
  n.step('ARP asks', `The card needs the MAC address of ${IP.home}. So the laptop asks everybody: who has it? The switch passes the question to all ports and notes where the laptop is.`, show(3, 0, toAll(TRIP.arpAsk, 'who?'), 'home'))
  n.step('One answers', 'Only the home router replies, and to the laptop alone. The switch already knows its port, so the phone hears nothing.', show(3, 1, [travels('p', route(TRIP.arpSay), 'me')], 'laptop'))
  n.step('The packet may leave', 'The laptop keeps the pair for some minutes. On the frame stands the router next door, in the packet the far server.', show(3, 2, [travels('p', ['laptop', 'switch', 'home'], 'packet')], 'home'))
  n.step('What if switches form a ring?', 'Then a call to everybody would run round for ever. So the switches first agree on a tree and close the links that are left over. Bridges and switches do this without help.', show(3, 3, [], 'switch'), { result: 'IP: the far end. MAC: the next machine.' })
  return n.done()
}

/* --------------------------------------------------------------- 10: DNS */

function names(): Lesson {
  const q = trip(TRIP.query)[0].open.ip!
  return exchange({
    title: 'From name to address',
    nodes: [
      { id: 'l', part: 'laptop', name: 'Laptop', at: [0, 1] },
      { id: 'r', part: 'dns', name: 'Resolver', at: [1, 1] },
      { id: 'root', part: 'dns', name: 'Root', at: [2, 0] },
      { id: 'com', part: 'dns', name: 'com', at: [2, 1] },
      { id: 'ex', part: 'dns', name: 'example.com', at: [2, 2] },
    ],
    links: ['l', 'root', 'com', 'ex'].map((a) => ({ a, b: 'r' })),
    cols: ['Asked', 'Says'],
    begin: ['People write names', `Routers know only numbers. What is the address of ${HOST}? The program asks through a UDP socket: port ${q.sport} to port ${q.dport}, one packet, no connection.`],
    messages: [
      { from: 'l', to: 'r', text: 'name?', title: 'Ask the resolver', why: 'The laptop asks one server and wants the full answer: a recursive question.' },
      { from: 'r', to: 'r', via: ['root'], text: 'com', row: ['root', 'ask com'], title: 'The root', why: 'The resolver begins at the top. The root does not know the name, but it knows who serves com.' },
      { from: 'r', to: 'r', via: ['com'], text: 'example', row: ['com', 'ask example.com'], title: 'The next level', why: 'The servers of com know who serves example.com. This way of asking step by step is called iterative.' },
      { from: 'r', to: 'r', via: ['ex'], text: IP.server, row: ['example.com', IP.server], title: 'The one who knows', why: 'Here the name is really written down, in an A record with a time to live.' },
      { from: 'r', to: 'l', text: 'answer', title: 'Back to the laptop', why: `${IP.server}. Resolver and laptop keep it until its time runs out.` },
    ],
    end: ['And the next time?', 'Within that time the cache answers, and nobody else is asked. If a UDP packet is lost, the program simply asks again.', 'two packets instead of a connection'],
  })
}

/* --------------------------------------------------------------- 11: NAT */

function nat(): Lesson {
  const n = net('Through the home router')
  const only: Name[] = ['laptop', 'phone', 'switch', 'home', 'r1']
  const out = trip(TRIP.syn)
  const back = trip(TRIP.synAck)
  const [before, after] = [out[0].open.ip!, out[1].open.ip!]
  const [came, went] = [back.at(-2)!.open.ip!, back.at(-1)!.open.ip!]
  const row = out[1].nat.find((r) => r.proto === 'TCP')!
  const NAT = [[`${row.inside} : ${row.insidePort}`, String(row.publicPort)], [`192.168.1.11 : ${row.insidePort}`, String(row.publicPort + 1)]]
  const hex4 = (v: number) => v.toString(16).padStart(4, '0')
  const FIELDS = (a: typeof before, b: typeof after, k: number): { cells: string[]; tones: (Tone | undefined)[] }[] =>
    [['Source', a.src, b.src], ['Its port', a.sport, b.sport], ['Target', a.dst, b.dst], ['Its port', a.dport, b.dport], ['TTL', a.ttl, b.ttl], ['IP check', hex4(a.sum), hex4(b.sum)], ['TCP check', hex4(a.check), hex4(b.check)]]
      .map(([name, x, y], i) => ({ cells: [String(name), String(x), i < k ? String(y) : ''], tones: [undefined, undefined, i < k && x !== y ? 'now' : undefined] }))
  const show = (fields: ReturnType<typeof FIELDS>, rows: number, packets: MapPacket[], at: Name): Panel[] => [
    world({ only, packets, notes: { laptop: '.10', phone: '.11', home: IP.public }, tones: { [at]: 'now' } }),
    table('t', ['Field', 'Arrives', 'Leaves'], fields),
    table('n', ['Inside', 'Public port'], rows < 2 ? upTo(NAT, rows) : NAT.map((cells) => ({ cells }))),
  ]
  n.step('A private address', `${IP.laptop} is used in millions of homes. If the packet left like this, no answer would find its way back.`, show(FIELDS(before, after, 0), -1, [travels('p', ['laptop', 'switch', 'home'], 'SYN')], 'home'))
  n.step('A new sender', `The router writes its own public address and a port of its own, and keeps a row to remember it.`, show(FIELDS(before, after, 4), 0, [travels('p', ['home'], 'SYN')], 'home'))
  n.step('Repair the checks', 'The TTL falls by one, as at every router. Both checksums cover the changed fields, so both are new.', show(FIELDS(before, after, 7), 0, [travels('p', ['home', 'r1'], 'SYN')], 'r1'))
  n.step('The answer comes', `The server answers to ${IP.public}, port ${came.dport}. It has never heard of the laptop.`, show(FIELDS(came, went, 0), 0, [travels('q', ['r1', 'home'], 'SYN+ACK')], 'home'))
  n.step('The row leads home', `Port ${came.dport} belongs to the laptop. Now the target is changed back.`, show(FIELDS(came, went, 7), 0, [travels('q', ['home', 'switch', 'laptop'], 'SYN+ACK')], 'laptop'))
  n.step('The phone too', 'It may use the same port as the laptop. It gets another public port, and the two never mix.', show(FIELDS(came, went, 7), 1, [travels('r', ['phone', 'switch', 'home'], 'SYN')], 'home'), { result: 'one public address for a whole home' })
  return n.done()
}

export const views: Views = { dhcp: view({ make: dhcp }), near: view({ make: near }), names: view({ make: names }), nat: view({ make: nat }) }
