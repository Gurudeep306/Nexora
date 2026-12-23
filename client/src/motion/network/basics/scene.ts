/*
  The big scene of this part: one page of three packets crosses two routers, told
  in six acts (docs/gate/cn/parts/layers-switching.md). This file is the story as
  data: the moment, what to look at, a title and the reason. Every number in a
  sentence is worked out by engine.ts, so the words cannot drift from the picture.
*/
import { arrivals, bitsOnWire, circuit, parts, run, visits, waiting, walk, type Link, type Machine, type Packet } from '../rules/delay.ts'

export const PATH: { name: string; kind: Machine }[] = [
  { name: 'Laptop', kind: 'host' },
  { name: 'R1', kind: 'router' },
  { name: 'R2', kind: 'router' },
  { name: 'Server', kind: 'host' },
]
export const LINKS: Link[] = [
  { rate: 10_000, prop: 1 },
  { rate: 2_000, prop: 10 },
  { rate: 10_000, prop: 2 },
]
export const PACKETS: Packet[] = [1, 2, 3].map((i) => ({ name: `P${i}`, bits: 10_000 }))
/** Two packets of other people that reach R1 just before ours and use only the slow link. */
export const STRANGERS: Packet[] = ['X1', 'X2'].map((name) => ({ name, bits: 10_000, at: 2, from: 1, to: 1, stranger: true }))

export type Act = 'jobs' | 'wrap' | 'one' | 'three' | 'ways' | 'shared'
export const ACTS: { id: Act; lesson: string; title: string }[] = [
  { id: 'jobs', lesson: 'layer-jobs', title: 'The jobs' },
  { id: 'wrap', lesson: 'encapsulation', title: 'Wrapping' },
  { id: 'one', lesson: 'delay', title: 'One packet' },
  { id: 'three', lesson: 'store-and-forward', title: 'All three' },
  { id: 'ways', lesson: 'switching', title: 'Three ways' },
  { id: 'shared', lesson: 'sharing-a-link', title: 'Not alone' },
]

export interface Beat {
  act: Act
  title: string
  why: string
  /** The moment on the network's clock (ms); left out while the clock stands still. */
  t?: number
  /** What the picture shows: a node of PATH, a link of LINKS, or a layer. */
  look: { node?: number; link?: number; layer?: string }
}

const at = (n: number) => `${+n.toFixed(2)} ms`
const and = (xs: (string | number)[]) => `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`

export function beats(): Beat[] {
  const out: Beat[] = []
  const beat = (act: Act) => (title: string, why: string, look: Beat['look'], t?: number) => out.push({ act, title, why, look, ...(t === undefined ? {} : { t }) })

  const jobs = beat('jobs')
  jobs('A page wants to leave', 'The laptop holds a page for the server. Between them: three wires, two routers and many ways to fail. Watch what goes wrong, and who is called.', { node: 0 })
  jobs('A 1 must look like something', 'A wire carries voltage or light, not numbers. The physical layer decides what a 1 looks like and how long it lasts.', { link: 0, layer: 'physical' })
  jobs('A bit flips on the wire', 'The data link layer groups bits into a frame and adds a check, so the next machine notices the damage. Its care ends where the wire ends.', { link: 0, layer: 'data link' })
  jobs('Which way from here?', 'R1 has several wires. The network layer reads the address of the far host and picks the next step.', { node: 1, layer: 'network' })
  jobs('Which program gets it?', 'The server runs many programs. The transport layer uses a port number to find the right one, and TCP asks again for bytes that are missing.', { node: 3, layer: 'transport' })
  jobs('What do the bytes mean?', 'Now both programs must speak one language. That is the application layer: HTTP for a page, SMTP for mail.', { node: 3, layer: 'application' })

  const wrap = beat('wrap')
  const v = walk(PATH)
  wrap('Cut and wrapped', 'The page is cut in three. Transport adds ports, network adds IP addresses, data link adds MAC addresses. Each layer treats what it was given as closed.', { node: 0 })
  wrap('A router opens the frame', 'R1 takes the frame header off, because it was only for this wire. It reads the IP address and leaves the IP header in place.', { node: 1, layer: 'network' })
  wrap('A new frame for the next wire', 'R1 wraps the packet again, now from R1 to R2. The MAC addresses are new, the IP addresses are the same.', { node: 1, layer: 'data link' })
  wrap('Unwrapped in the opposite order', 'At the server each layer takes off the header its twin put on. What is left is the page, exactly as it was.', { node: 3 })
  wrap('Count the visits', `Network layer: ${visits(v, 'network')}, one for each machine. Data link layer: ${visits(v, 'data link')}, one for each end of the ${LINKS.length} wires.`, { layer: 'data link' })

  const one = beat('one')
  const alone = run(PACKETS.slice(0, 1), LINKS)
  const p = parts(alone, 0, LINKS)
  one('The first bit leaves', 'Only packet 1 today. The clock starts when its first bit enters the wire.', { node: 0, link: 0 }, 0)
  one('The last bit leaves', `${PACKETS[0].bits} bits at 10 Mbps take ${at(alone[0].sent)}: the transmission delay, L / R. The first bit has only just reached R1.`, { link: 0 }, alone[0].sent)
  one('R1 has all of it', `The last bit needed ${at(LINKS[0].prop)} more to cross the wire: the propagation delay, d / v. Only now may R1 send the packet on.`, { node: 1 }, alone[0].landed)
  one('A slow link, a long wire', `At 2 Mbps the same packet takes ${at(alone[1].sent - alone[1].start)} to push out. Its first bit is already ${at(alone[1].sent - alone[1].start)} down a wire of ${at(LINKS[1].prop)}.`, { link: 1 }, alone[1].sent)
  one('The packet lies on the wire', `All ${bitsOnWire(alone, 1, LINKS, 9)} bits are between R1 and R2, and nobody holds them. This wire has room for ${LINKS[1].rate * LINKS[1].prop} bits: rate × propagation delay.`, { link: 1 }, 9)
  one('Landed', `${at(alone[2].landed)} in all: ${at(p.transmission)} of transmission and ${at(p.propagation)} of propagation. A faster link shortens only the first part.`, { node: 3 }, alone[2].landed)

  const three = beat('three')
  const all = run(PACKETS, LINKS)
  const reach = all.filter((h) => h.link === 0).map((h) => h.landed)
  const mid = all.filter((h) => h.link === 1)
  const done = arrivals(PACKETS, all)
  three('Three packets, one behind another', `They reach R1 at ${and(reach)} ms. While one travels, the next is already being sent.`, { node: 1 }, reach[2])
  three('A queue grows at R1', `The next link needs ${at(mid[0].sent - mid[0].start)} for each packet, but they come every ${at(reach[1] - reach[0])}. At this moment ${waiting(all, 1, reach[2]).length} of them wait.`, { node: 1 }, reach[2])
  three('Each waits for those before it', `The waits are ${and(mid.map((h) => h.start - h.ready))} ms. Nothing is broken: this is queuing delay.`, { node: 1 }, mid[2].start)
  three('Evenly spaced from here on', `Behind the slow link the packets are ${at(mid[1].sent - mid[0].sent)} apart. The fast link after it cannot close the gaps.`, { link: 2 }, all.filter((h) => h.link === 2)[1].start)
  three('Read the formula off the picture', `They land at ${and(done)} ms. The first pays every link: ${at(done[0])}. Each later one adds one slowest transmission: ${at(done[1] - done[0])}.`, { node: 3 }, done[2])

  const ways = beat('ways')
  const c = circuit(30_000, 2_000, LINKS.map((l) => l.prop))
  ways('Way 1: reserve a circuit', `A request goes to the server and an answer comes back before any data moves: ${at(c.setup)}. Each link now keeps 2 Mbps for us alone.`, { node: 0 }, c.setup)
  ways('One long bar', `Nothing is stored on the way, so the 30000 bits are transmitted once: ${at(c.sent - c.setup)}, and ${at(c.landed - c.sent)} of wire. They land at ${at(c.landed)}. Between pages the reserved links stay empty.`, { node: 3 }, c.landed)
  ways('Way 2: datagrams', `No set-up. Every packet carries the full address and each router decides anew, so packets may take different ways and change places. Here they land at ${at(done[2])}.`, { node: 1 }, done[2])
  ways('Way 3: a virtual circuit', 'A set-up packet writes one row into every router. After it, packets carry a short number, follow one path and stay in order. Links are still shared.', { node: 1 })
  ways('The number changes at every router', 'A number has a meaning only on its own link. The router looks it up, writes the next one and sends the packet on.', { node: 2 })

  const shared = beat('shared')
  const mix = [...PACKETS, ...STRANGERS]
  // The strangers are in front of ours at R1.
  const busy = run([...STRANGERS, ...PACKETS], LINKS)
  const late = arrivals([...STRANGERS, ...PACKETS], busy).slice(2)
  shared('Two strangers arrive first', `${mix.length - PACKETS.length} packets of other people reach R1 just before ours, for the same slow link.`, { node: 1 }, 2)
  shared('The queue is longer', `At ${at(4)} there are ${waiting(busy, 1, 4).length} packets waiting. A link serves whoever is in front, not whoever is ours.`, { node: 1 }, 4)
  shared('Later, on the same wires', `Ours land at ${and(late)} ms, ${at(late[0] - done[0])} later than before. No wire changed. Only queuing delay depends on what other people do.`, { node: 3 }, late[2])
  return out
}
