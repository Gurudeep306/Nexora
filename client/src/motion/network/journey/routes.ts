/*
  The finale, acts 12 to 16: tables by distance vector and by link state, the longest prefix, pieces, and errors that come back.
*/
import type { Lesson } from '../../model.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type Bar, type MapPacket, type Panel, type Tone } from '../picture.ts'
import { fragmentAlong, holds, lookUp, parseBlock, parseIp, pieceOffset, pieceTotal } from '../rules/ip.ts'
import { IP } from '../rules/journey.ts'
import { dijkstra, dvChange, dvRun, dvSend, dvStart, flood, nextHops, show as cost, without, type Dv, type Link, type Net } from '../rules/routing.ts'
import { ICMP, sendAlong, traceroute, type Hop, type IcmpMessage } from '../rules/support.ts'
import { world, type Name } from '../world.ts'
import { formula, table, travels, trip, TRIP } from './common.ts'

const CORE: Name[] = ['home', 'r1', 'r3', 'r2', 'server']
/** The routing rules know the machines by these names. */
const ON: Record<string, Name> = { Home: 'home', R1: 'r1', R2: 'r2', R3: 'r3', Web: 'server' }
const graph = (...links: Link[]): Net => ({ nodes: [...new Set(links.flatMap(([a, b]) => [a, b]))].sort(), links })
const priced = (n: Net, cut?: string) => Object.fromEntries([...n.links.map(([a, b, c]) => [`${ON[a]}>${ON[b]}`, { label: String(c) }]), ...(cut ? [[cut, { state: 'cut' as const, tone: 'bad' as const }]] : [])])

/* --------------------------------------------------- 12: distance vector */

function rumours(): Lesson {
  const n = net('Ask your neighbours')
  const whole = graph(['Home', 'R1', 1], ['R1', 'R2', 1], ['R1', 'R3', 1], ['R3', 'R2', 1], ['R2', 'Web', 1])
  const calm = dvRun(dvStart(whole, { limit: 16 }))
  const cutNet = without(whole, 'R1', 'R2')
  const cut = dvChange(calm.at(-1)!, cutNet)
  const healed = dvRun(cut).at(-1)!
  const dead = dvChange(healed, without(cutNet, 'R2', 'Web'))
  const show = (s: Dv, now: string[], tex: string, o: { packets?: MapPacket[]; cut?: string; bad?: boolean } = {}): Panel[] => [
    world({ only: CORE, links: { ...priced(s.net, o.cut) }, packets: o.packets, tones: now.length ? { [ON[now[0]]]: o.bad ? 'bad' : 'now' } : {} }),
    table('t', ['Router', 'To the server', 'Next'], ['Home', 'R1', 'R3', 'R2'].map((r) => ({ cells: [r, cost(s.table[r].Web.cost), s.table[r].Web.next ?? '–'], tone: now.includes(r) ? (o.bad ? ('bad' as Tone) : ('now' as const)) : undefined }))),
    formula(tex),
  ]
  const tell = (from: string, ...to: string[]): MapPacket[] => to.map((t) => ({ id: `${from}${t}`, at: ON[t], via: [ON[from]], name: 'vector', tone: 'now' }))
  const rule = String.raw`d(x) = \min_v \{\, c(x, v) + d(v) \,\}`
  n.step('Who tells R1 where the server is?', 'Each router knows only its own links. R2 has the server beside it. Every link counts 1 here, as in RIP.', show(calm[0], ['R2'], rule))
  n.step('Round 1', 'Every router sends its list to its neighbours. R1 and R3 hear from R2: the server is 1 away.', show(calm[1], ['R1', 'R3'], String.raw`d(R1) = \now{1} + \now{1} = 2`, { packets: tell('R2', 'R1', 'R3') }))
  n.step('Round 2', 'Now the home router hears it from R1. After this nothing changes any more.', show(calm[2], ['Home'], String.raw`d(\text{Home}) = \now{1} + \now{2} = 3`, { packets: tell('R1', 'Home') }))
  n.step('The rule', 'Take each neighbour: the cost to it, and what it says. The smallest sum wins. This is Bellman-Ford.', show(calm.at(-1)!, ['R1'], String.raw`d(R1) = \min(\now{1 + 1},\; 1 + 2,\; 1 + 3) = 2`))
  n.step('A link breaks', 'R1 sees it at once. R3 had said 2, so R1 goes round through R3.', show(cut, ['R1'], String.raw`d(R1) = 1 + \now{2} = 3`, { cut: 'r1>r2' }))
  n.step('The news travels', 'One round later the home router knows the longer way. The packets flow again, and no person did anything.', show(dvSend(cut), ['Home'], String.raw`d(\text{Home}) = 1 + \now{3} = 4`, { cut: 'r1>r2', packets: tell('R1', 'Home') }))
  n.step('But bad news is slow', 'Now the server’s own link breaks. R2 believes R3, whose way went through R2 itself. They count up in turn until 16, which means never. Poisoned reverse helps between two routers.', show(dead, ['R2'], String.raw`d(R2) = 1 + \now{2} = 3 \quad\text{false!}`, { cut: 'r2>server', bad: true }), { result: 'tell your neighbours all you know' })
  return n.done()
}

/* -------------------------------------------------------- 13: link state */

function map(): Lesson {
  const n = net('Draw the whole map')
  const whole = graph(['Home', 'R1', 1], ['R1', 'R2', 5], ['R1', 'R3', 4], ['R3', 'R2', 4], ['R2', 'Web', 1])
  const picks = dijkstra(whole, 'Home')
  const hops = flood(whole, 'R2', { once: true })
  const names = ['Home', 'R1', 'R3', 'R2', 'Web']
  const show = (k: number, tex: string, packets: MapPacket[] = []): Panel[] => {
    const s = k >= 0 ? picks[Math.min(k, picks.length - 1)] : null
    const final = picks.slice(0, k + 1).map((p) => p.node)
    return [
      world({ only: CORE, links: priced(whole), packets, tones: { ...Object.fromEntries(final.map((x) => [ON[x], 'done' as const])), ...(s && k < picks.length ? { [ON[s.node]]: 'now' as const } : {}) } }),
      table('t', ['To', 'Cost', 'From'], names.map((x) => ({ cells: [x, s ? cost(s.dist[x]) : '–', s?.prev[x] ?? '–'], tone: s && k < picks.length && s.node === x ? ('now' as const) : final.includes(x) ? ('done' as const) : undefined }))),
      formula(tex),
    ]
  }
  const copies = (k: number): MapPacket[] => hops[k].sent.filter((c) => c.fresh).map((c) => ({ id: `${c.from}${c.to}`, at: ON[c.to], via: [ON[c.from]], name: 'R2’s links', tone: 'now' }))
  n.step('Another idea', 'Do not send what you believe. Send only what you see: your own links and their costs. R2 begins. (A cost is chosen by the owner, often from the speed.)', show(-1, String.raw`R2: \; R1\,5,\; R3\,4,\; \text{Web}\,1`))
  n.step('Flooding', 'Each router passes the note on to all others, but only the first copy. A sequence number tells old from new.', show(-1, String.raw`\text{send on all links but the one it came by}`, copies(0)))
  n.step('Now all have the same map', 'So everyone can work out the best ways alone. The home router begins with itself, at cost 0.', show(0, String.raw`d(\text{Home}) = 0`, copies(1)))
  const say: Record<string, string> = { R1: 'The nearest one is final: no detour can be cheaper. Then try its links.', R3: 'R3 costs 5, R2 costs 6. So R3 is next. Through R3 the way to R2 would cost 9, which is worse.', R2: 'R2 is final at 6, on the direct link.', Web: 'All are final. This is the algorithm of Dijkstra.' }
  picks.slice(1).forEach((p, i) => {
    const t = p.tried.at(-1)
    n.step(`${p.node === 'Web' ? 'The server' : p.node} is final`, say[p.node], show(i + 1, t ? String.raw`d(\text{${t.to}}) = \min(${t.old === Infinity ? String.raw`\infty` : t.old},\; ${p.cost} + ${t.link}) = \now{${Math.min(t.old, t.via)}}` : String.raw`d(\text{Web}) = \now{${p.cost}}`))
  })
  n.step('Which of the two?', `The home router now sends all of it to ${nextHops(whole, 'Home').Web}. OSPF works like this: more memory and work, but a break is known everywhere at once.`, show(picks.length, String.raw`1 + 5 + 1 = \now{7}`), { result: 'tell everybody what you see' })
  return n.done()
}

/* ---------------------------------------------------- 14: longest prefix */

function prefix(): Lesson {
  const n = net('Which way?')
  const only: Name[] = ['home', 'r1', 'resolver', 'r3', 'r2', 'server']
  const LIST: [string, string][] = [['203.0.113.0/25', 'Home'], ['203.0.113.128/25', 'Resolver'], ['198.51.0.0/16', 'R3'], ['198.51.100.0/24', 'R2'], ['0.0.0.0/0', 'R3']]
  const at = parseIp(IP.server)
  const routes = LIST.map(([b, hop]) => ({ block: parseBlock(b), hop }))
  const { matches, winner } = lookUp(routes, at)
  const get = trip(TRIP.get)
  const show = (k: number, way: Name[], tex: string, o: { won?: boolean; cut?: boolean } = {}): Panel[] => [
    world({ only, packets: [travels('p', way, 'GET')], tones: { [way.at(-1)!]: 'now' }, links: o.cut ? { 'r1>r2': { state: 'cut', tone: 'bad' } } : undefined }),
    table('t', ['Network', 'Next', 'Fits?'], LIST.map(([b, hop], i) => ({
      cells: [b, o.cut && i === winner ? 'R3' : hop, k > i ? (matches[i] ? `yes, ${routes[i].block.length} bits` : 'no') : ''],
      tone: o.won && i === winner ? ('now' as const) : k > i && !matches[i] ? ('gone' as const) : undefined,
    }))),
    formula(tex),
  ]
  n.step('A packet at R1', `It is for ${IP.server}. The table is ready, made by the talk of the routers. It does not list machines, only whole networks.`, show(0, ['home', 'r1'], String.raw`\text{target } ${IP.server}`))
  n.step('Compare the first bits', `Take as many bits of the target as the number after the slash says. ${matches.filter(Boolean).length} rows fit. The last one fits everything: it is the default way.`, show(5, ['r1'], String.raw`${IP.server} \in ${LIST[winner][0]}`))
  if (!holds(routes[winner].block, at)) throw new Error('the row that wins must hold the server')
  n.step('The longest wins', 'The /24 says the most about this target. So a small network can have a way of its own inside a big one.', show(5, ['r1'], String.raw`24 > 16 > 0 \;\Rightarrow\; \now{R2}`, { won: true }))
  n.step('On to R2', `The TTL falls from ${get[1].open.ip!.ttl} to ${get[2].open.ip!.ttl}, the check is new, and so is the frame. Then R1 forgets the packet.`, show(5, ['r1', 'r2', 'server'], String.raw`TTL: ${get[1].open.ip!.ttl} \to \now{${get[2].open.ip!.ttl}}`, { won: true }))
  n.step('After a break', 'The routing protocol writes R3 into the row. The next packet goes round, and may even overtake an older one. IP promises nothing: not the order, not the arrival.', show(5, ['r1', 'r3', 'r2', 'server'], String.raw`198.51.100.0/24 \to \now{R3}`, { won: true, cut: true }))
  n.step('Between companies', 'Inside one network the cheapest way counts. Between networks BGP tells whole paths, and each owner chooses by contract. A path with one’s own name in it is a loop and is refused.', show(5, ['r1', 'r3', 'r2', 'server'], String.raw`\text{path: } A,\, B,\, C`, { won: true, cut: true }), { result: 'routing fills the table, forwarding reads it' })
  return n.done()
}

/* ---------------------------------------------------- 15: a narrow link */

const NARROW = 620
function pieces(): Lesson {
  const n = net('A link too narrow')
  const total = 1500
  const cut = fragmentAlong(total, [1500, NARROW])
  const NAMES = ['A', 'B', 'C']
  const show = (k: number, now: number, way: Name[], o: { lost?: number } = {}): Panel[] => [
    world({ only: ['home', 'r1', 'r2', 'server'], links: { 'r1>r2': { label: `MTU ${NARROW}` } }, tones: { [way.at(-1)!]: 'now' }, packets: k ? cut.map((_, i) => ({ id: NAMES[i], from: 'p', at: o.lost === i ? 'r2' : way.at(-1)!, via: way.slice(0, -1), name: NAMES[i], tone: o.lost === i ? ('bad' as const) : ('now' as const) })) : [travels('p', way, 'P')] }),
    { id: 'l', kind: 'line', max: total - 20, ticks: [0, ...cut.map((p) => p.start + p.data)].map((v) => ({ at: v, label: String(v) })), rows: [
      { id: 'w', name: 'Data', bars: [{ id: 'w', from: 0, to: total - 20, label: `${total - 20} bytes`, tone: k ? 'seen' : 'now' }] },
      { id: 'p', name: 'Pieces', bars: k ? cut.map((p, i): Bar => ({ id: NAMES[i], from: p.start, to: p.start + p.data, label: `${NAMES[i]}: ${p.data}`, tone: o.lost === i ? 'bad' : i === now ? 'now' : 'done' })) : [] },
    ] },
    table('t', ['Piece', 'Offset', 'More?', 'Bytes'], k ? cut.map((p, i) => ({ cells: [NAMES[i], String(pieceOffset(p)), p.more ? '1' : '0', String(pieceTotal(p))], tone: o.lost === i ? ('bad' as const) : i === now ? ('now' as const) : undefined })) : []),
  ]
  n.step('Too big for the next link', `A UDP packet of ${total} bytes reaches R1. The next link takes at most ${NARROW} bytes. What now?`, show(0, 0, ['home', 'r1']))
  n.step('How much fits?', `Each piece needs its own header of 20 bytes. The offset counts in steps of 8, so the data must be a multiple of 8: ${NARROW} − 20 = ${NARROW - 20}, and that is 8 × ${(NARROW - 20) / 8}.`, show(1, 0, ['r1']))
  n.step('The offset', `It says where the piece belongs: ${cut[1].start} / 8 = ${pieceOffset(cut[1])}. All pieces keep the same identification.`, show(1, 1, ['r1', 'r2']))
  n.step('The last piece', `Its bit “more” is 0. From it the server learns how long the whole is: ${pieceOffset(cut[2])} × 8 + ${cut[2].data} = ${total - 20}.`, show(1, 2, ['r2', 'server']))
  n.step('Only the server joins them', 'Routers on the way pass the pieces on. If one is lost, all is lost: UDP does not send again, and IP does not either.', show(1, 3, ['r2', 'server'], { lost: 1 }), { result: 'cut on the way, joined only at the end' })
  return n.done()
}

/* --------------------------------------------------------------- 16: ICMP */

function errors(): Lesson {
  const n = net('Errors come back')
  const only: Name[] = ['laptop', 'switch', 'home', 'r1', 'r2', 'server']
  const hops: Hop[] = [{ name: 'Home', ip: IP.home }, { name: 'R1', ip: IP.r1 }, { name: 'R2', ip: '192.0.2.2', mtu: NARROW }, { name: 'Server', ip: IP.server }]
  const big = sendAlong(hops, { ttl: 64, size: 1500, dontFragment: true, carries: 'udp' })
  const trace = traceroute(hops)
  const row = (cause: string, by: string, m: IcmpMessage) => [cause, by, `${m.type}, ${m.code}`]
  const ROWS = [row('too big', big.by!.name, big.sent!), ...trace.map((t) => row(`TTL ${t.ttl}`, t.by.name, t.sent)), row('ping', 'Server', ICMP.pong)]
  const WAY: Name[] = ['laptop', 'switch', 'home', 'r1', 'r2', 'server']
  const PLACE: Record<string, Name> = { Home: 'home', R1: 'r1', R2: 'r2', Server: 'server' }
  const show = (k: number): Panel[] => {
    const by = ROWS[k][1]
    const way = WAY.slice(0, WAY.indexOf(PLACE[by]) + 1)
    return [
      world({ only, tones: { [PLACE[by]]: k > 0 && k < 4 ? 'bad' : 'now' }, packets: [{ id: `i${k}`, at: 'laptop', via: [...way, ...way.slice(1, -1).reverse()], name: 'ICMP', tone: 'now' }] }),
      table('t', ['Sent', 'Answers', 'Type, code'], ROWS.slice(0, k + 1).map((cells, i) => ({ cells, tone: i === k ? 'now' : undefined }))),
    ]
  }
  n.step('“Do not cut”', `IP keeps silent about what it throws away. ICMP speaks. If the sender forbids cutting, R1 drops the packet and reports: at most ${big.mtu} bytes. So the sender finds the size that fits.`, show(0))
  n.step('Time is up', 'Each router takes 1 from the TTL. A packet with TTL 1 dies at the first router, and that router says so. Without the TTL a packet in a loop would never end.', show(1))
  n.step('One step further', 'With TTL 2 the second router answers. This is how traceroute draws the way.', show(2))
  n.step('And further', 'Each answer carries the address of the router that sent it.', show(3))
  n.step('The end of the way', 'The server is reached, but no program waits at this UDP port. It says: port unreachable. Then traceroute stops.', show(4))
  n.step('Are you there?', 'Ping asks for an echo, type 8, and gets type 0 back. It is ICMP too, with no port at all.', show(5), { result: 'ICMP reports, it does not repair' })
  return n.done()
}

export const views: Views = { rumours: view({ make: rumours }), map: view({ make: map }), prefix: view({ make: prefix }), pieces: view({ make: pieces }), reports: view({ make: errors }) }
