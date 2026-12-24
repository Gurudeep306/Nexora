/*
  The finale, acts 22 and 23: the whole run once more, every packet, with the headers it has when it lands and what each protocol gave.
*/
import type { Lesson } from '../../model.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type Panel, type Seg } from '../picture.ts'
import { HOST, IP } from '../rules/journey.ts'
import { world, type Name } from '../world.ts'
import { route, RUN, table, travels, trip, TRIP, upTo } from './common.ts'

const ONLY: Name[] = ['laptop', 'phone', 'switch', 'home', 'r1', 'resolver', 'r3', 'r2', 'server']
/** Frames before this trip lands, so that the numbers run through both acts. */
const framesUpTo = (n: number) => RUN.filter((s) => s.trip <= n).length

function headers(n: number): Seg[] {
  const { open } = trip(n).at(-1)!
  const eth: Seg = { id: 'eth', layer: 'link', name: 'Ethernet', note: `to …${open.dmac.slice(-5)}`, size: 3 }
  const ip = open.ip
  if (!ip) return [eth, { id: 'app', layer: 'network', name: 'ARP', note: n === TRIP.arpAsk ? 'who has .1?' : '.1 is here', size: 6 }]
  return [eth, { id: 'ip', layer: 'network', name: 'IP', note: `TTL ${ip.ttl}`, size: 3 }, { id: 'tcp', layer: 'transport', name: ip.proto, note: `to ${ip.dport}`, size: 3 }, { id: 'app', layer: 'app', name: ip.data ? 'Data' : 'empty', note: `${ip.data} B`, size: 3 }]
}
const show = (n: number, name: string, rows: string[][], k: number): Panel[] => [
  world({ only: ONLY, packets: [travels(`p${n}`, route(n), name)], tones: { [route(n).at(-1)!]: 'now' } }),
  { id: 'u', kind: 'unit', rows: [{ id: 'u', name: '', segs: headers(n) }] },
  table('t', ['Protocol', 'It had', 'It gave'], k < rows.length ? upTo(rows, k) : rows.map((cells) => ({ cells }))),
]
type Story = [n: number, name: string, k: number, title: string, why: string]
const tell = (n: ReturnType<typeof net>, rows: string[][], story: Story[], result: string) =>
  story.forEach(([t, name, k, title, why], i) => n.step(title, `${why} (Frame ${framesUpTo(t)} of ${RUN.length}.)`, show(t, name, rows, k), i === story.length - 1 ? { result } : {}))

function first(): Lesson {
  const n = net('Everything at once: 1')
  const ROWS = [['DHCP', 'only a MAC address', 'IP, mask, gateway, DNS'], ['ARP', 'a neighbour’s IP', 'its MAC address'], ['Switch', 'a MAC address', 'the right port'], ['UDP', 'two ports', 'one message, no promise'], ['NAT', 'a private address', 'a public one and a port'], ['DNS', 'a name', 'an IP address']]
  tell(n, ROWS, [
    [TRIP.discover, 'Discover', 0, 'Who gives me an address?', 'A call to everybody on this cable, and no further: routers do not pass it on.'],
    [TRIP.offer, 'Offer', 0, 'Take this one', `${IP.laptop}, with mask, gateway and DNS server.`],
    [TRIP.request, 'Request', 0, 'I take it', 'Said aloud, so that other servers hear it.'],
    [TRIP.ack, 'Ack', 0, 'It is yours', 'The laptop is on the network.'],
    [TRIP.arpAsk, 'who?', 1, 'Who has the gateway’s address?', 'The mask said: the DNS server is far. So the laptop needs the MAC address of the router.'],
    [TRIP.arpSay, 'me', 2, 'I have', 'To the laptop alone. The switch has learned the port in the meantime.'],
    [TRIP.query, 'name?', 4, `Where is ${HOST}?`, 'DNS in UDP in IP in Ethernet. The home router puts its own address in front, R1 looks up the way.'],
    [TRIP.answer, 'answer', 5, 'There', `${IP.server}. The row in the NAT table leads the answer home.`],
  ], 'now the laptop knows whom to ask')
  return n.done()
}

function second(): Lesson {
  const n = net('Everything at once: 2')
  const ROWS = [['Routing', 'neighbours and costs', 'the tables'], ['IP', 'a target address', 'the next hop, each time'], ['Ethernet', 'the next MAC address', 'one cable crossed'], ['TCP', 'ports and numbers', 'all bytes, in order'], ['HTTP', 'a connection', 'the page'], ['TCP windows', 'ACKs and losses', 'a speed all can bear']]
  tell(n, ROWS, [
    [TRIP.syn, 'SYN', 1, 'The first knock', 'Six machines, five cables. At each router: open the frame, look up the way, TTL minus 1, a new frame.'],
    [TRIP.synAck, 'SYN+ACK', 2, 'The server answers', 'It answers to the home router’s address. The way back is looked up afresh at each router.'],
    [TRIP.open, 'ACK', 3, 'Connected', 'Three segments, and both sides know both numbers.'],
    [TRIP.get, 'GET /', 3, 'The question', 'The only thing the user really wanted to send.'],
    [TRIP.page, '200 OK', 4, 'The page begins', 'A full segment: 1460 bytes of text and 58 bytes of headers and check.'],
    [TRIP.page + 1, 'page', 4, 'It goes on', 'The server does not wait for an ACK: its window allows more.'],
    [TRIP.page + 2, 'page', 4, 'The last piece', 'Each piece could take another way. The sequence numbers put them in order.'],
    [TRIP.done, 'ACK', 5, 'All is here', 'One number confirms three segments. Had one been lost, it would be sent again now.'],
    [TRIP.fin, 'FIN', 6, 'Nothing more to say', 'The server closes its direction.'],
    [TRIP.finToo, 'FIN', 6, 'Nor here', 'The laptop closes the other one.'],
    [TRIP.last, 'ACK', 6, 'The end', 'The page is on the screen. No machine on the way knew the whole story. Each one did a small job and trusted the others to do theirs.'],
  ], 'that is a network')
  return n.done()
}

export const views: Views = { first: view({ make: first }), second: view({ make: second }) }
