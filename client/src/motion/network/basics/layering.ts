/* Chapter 1, lessons 1 and 2: who does which job, and what is wrapped in what. */
import { view, type Views } from '../../compiler/view.ts'
import { net, type Layer, type MapPanel, type Seg, type TablePanel, type Tone, type UnitPanel } from '../picture.ts'
import { UNIT, visits, walk, type Layer as Name, type Machine } from '../rules/delay.ts'
import { TO_SERVER, world, type Name as Place } from '../world.ts'
import { choice, formula, many, num, number, row, whole, type Stop } from './shared.ts'

const T = String.raw

interface LayerFact {
  id: Layer
  name: string
  question: string
  between: string
}
/** Top to bottom. The question is what the layer answers. */
export const STACK: LayerFact[] = [
  { id: 'app', name: 'Application', question: 'What do the programs say?', between: 'program and program' },
  { id: 'transport', name: 'Transport', question: 'Which program gets it?', between: 'process and process' },
  { id: 'network', name: 'Network', question: 'Which way from here?', between: 'host and host' },
  { id: 'link', name: 'Data link', question: 'Safe over this one link?', between: 'neighbour and neighbour' },
  { id: 'physical', name: 'Physical', question: 'What does a 1 look like?', between: 'the two ends of a wire' },
]
const fact = (l: Layer) => STACK.find((x) => x.id === l)!

/** The five layers as a table; the layers in `lit` are settled and `now` is the one in question. */
const stack = (now?: Layer, lit: Layer[] = [], o: { beside?: boolean; third?: Partial<Record<Layer, string>>; head?: string } = {}): TablePanel => ({
  kind: 'table',
  id: 'stack',
  beside: o.beside,
  cols: ['Layer', o.head ?? 'Its question'],
  rows: STACK.map((l) => ({ id: l.id, cells: [l.name, o.third ? (o.third[l.id] ?? '') : l.question], tone: l.id === now ? 'now' : lit.includes(l.id) ? 'done' : undefined })),
})

/** Which machines a job is between, in the course's network. */
const WHO: Record<Layer, { lit: Place[]; link?: string }> = {
  app: { lit: ['laptop', 'server'] },
  transport: { lit: ['laptop', 'server'] },
  network: { lit: ['laptop', 'home', 'r1', 'r2', 'server'] },
  link: { lit: ['r1', 'r2'], link: 'r1>r2' },
  physical: { lit: [], link: 'r1>r2' },
}
const lit = (l?: Layer): MapPanel => world({ only: TO_SERVER, tones: l ? Object.fromEntries(WHO[l].lit.map((n) => [n, 'seen' as Tone])) : {}, links: l && WHO[l].link ? { [WHO[l].link!]: { tone: 'now' } } : {} })

interface Case {
  /** The words of a question. */
  job: string
  layer: Layer
  /** Why this layer and not its neighbour. */
  why: string
}

/** What a protocol rides in, outermost last, and the layer it is filed under. */
export const PROTOCOLS: Record<string, { layer: Layer; rides: string[]; why: string }> = {
  HTTP: { layer: 'app', rides: ['TCP', 'IP', 'Ethernet'], why: 'It is what a browser and a web server say to each other.' },
  SMTP: { layer: 'app', rides: ['TCP', 'IP', 'Ethernet'], why: 'It is what two mail programs say to each other.' },
  FTP: { layer: 'app', rides: ['TCP', 'IP', 'Ethernet'], why: 'It is what two file programs say to each other.' },
  DNS: { layer: 'app', rides: ['UDP', 'IP', 'Ethernet'], why: 'A program asks another program for an address. That it helps the network does not make it a network protocol.' },
  TCP: { layer: 'transport', rides: ['IP', 'Ethernet'], why: 'Its header holds ports, so it finds the process.' },
  UDP: { layer: 'transport', rides: ['IP', 'Ethernet'], why: 'Its header holds ports, so it finds the process.' },
  IP: { layer: 'network', rides: ['Ethernet'], why: 'Its header holds the addresses of the two hosts.' },
  ICMP: { layer: 'network', rides: ['IP', 'Ethernet'], why: 'It rides in IP and still belongs beside it: it reports on IP itself, and has no ports.' },
  OSPF: { layer: 'network', rides: ['IP', 'Ethernet'], why: 'It rides in IP, and its job is to find ways: routing.' },
  BGP: { layer: 'network', rides: ['TCP', 'IP', 'Ethernet'], why: 'It rides in TCP like a program, but its job is routing. Exam questions file it by its job.' },
  Ethernet: { layer: 'link', rides: [], why: 'Nothing wraps it: its frame goes on the wire. It carries data over one link.' },
  PPP: { layer: 'link', rides: [], why: 'Nothing wraps it: its frame goes on the wire between two neighbours.' },
}
const LAYER_OF: Record<string, Layer> = Object.fromEntries(Object.entries(PROTOCOLS).map(([k, v]) => [k, v.layer]))

const OSI: { id: string; osi: string; five: string; does: string; layer: Layer }[] = [
  { id: '7', osi: '7 Application', five: 'Application', does: 'what programs say', layer: 'app' },
  { id: '6', osi: '6 Presentation', five: 'Application', does: 'format, encryption', layer: 'app' },
  { id: '5', osi: '5 Session', five: 'Application', does: 'dialogue, checkpoints', layer: 'app' },
  { id: '4', osi: '4 Transport', five: 'Transport', does: 'process to process', layer: 'transport' },
  { id: '3', osi: '3 Network', five: 'Network', does: 'routing', layer: 'network' },
  { id: '2', osi: '2 Data link', five: 'Data link', does: 'framing, one link', layer: 'link' },
  { id: '1', osi: '1 Physical', five: 'Physical', does: 'bits as signals', layer: 'physical' },
]

/* ------------------------------------------------------------- lesson 2 */

const SHORT: Record<Name, Layer> = { application: 'app', transport: 'transport', network: 'network', 'data link': 'link', physical: 'physical' }
const HEADER: Record<'TCP' | 'UDP', { layer: Layer; name: string; bytes: number }[]> = {
  TCP: [{ layer: 'transport', name: 'TCP', bytes: 20 }, { layer: 'network', name: 'IP', bytes: 20 }, { layer: 'link', name: 'Eth', bytes: 14 }],
  UDP: [{ layer: 'transport', name: 'UDP', bytes: 8 }, { layer: 'network', name: 'IP', bytes: 20 }, { layer: 'link', name: 'Eth', bytes: 14 }],
}
const FCS = 4

/** The unit after the first `n` wrappings: the data, then the headers from the inside out. */
function wrapped(kind: 'TCP' | 'UDP', bytes: number, n: number, now = true): Seg[] {
  const on = HEADER[kind].slice(0, n)
  const tone = (i: number): Tone | undefined => (now && i === n - 1 ? 'now' : undefined)
  return [
    ...on.map((h, i): Seg => ({ id: h.name, layer: h.layer, name: h.name, note: `${h.bytes} B`, tone: tone(i) })).reverse(),
    { id: 'data', layer: 'app', name: 'Data', note: `${bytes} B`, size: 2, tone: now && n === 0 ? 'now' : undefined },
    ...(n === 3 ? [{ id: 'fcs', layer: 'link' as const, name: 'FCS', note: `${FCS} B` }] : []),
  ]
}
const unit = (kind: 'TCP' | 'UDP', bytes: number, n: number, now = true, name = 'On its way'): UnitPanel => ({ kind: 'unit', id: 'unit', rows: [{ id: 'u', name, segs: wrapped(kind, bytes, n, now) }] })
const sizeOf = (kind: 'TCP' | 'UDP', bytes: number, n: number) => bytes + HEADER[kind].slice(0, n).reduce((s, h) => s + h.bytes, 0) + (n === 3 ? FCS : 0)

/** Field widths that questions ask for, and the machine that reads each. */
export const FIELDS: Record<string, { name: string; bits: number; layer: Layer; reader: string; at: Place; why: string }> = {
  mac: { name: 'MAC address', bits: 48, layer: 'link', reader: 'Switch', at: 'switch', why: 'Six bytes. The switch reads it to choose the port.' },
  type: { name: 'EtherType', bits: 16, layer: 'link', reader: 'Router', at: 'home', why: 'Two bytes say what the frame carries, so the receiver knows who opens it next.' },
  ipv4: { name: 'IPv4 address', bits: 32, layer: 'network', reader: 'Router', at: 'r1', why: 'Four bytes. Every router reads the destination to choose the next link.' },
  ipv6: { name: 'IPv6 address', bits: 128, layer: 'network', reader: 'Router', at: 'r1', why: 'Sixteen bytes: four times as long as IPv4, not twice.' },
  ttl: { name: 'TTL', bits: 8, layer: 'network', reader: 'Router', at: 'r2', why: 'One byte, so at most 255. Every router takes one off.' },
  proto: { name: 'IPv4 Protocol', bits: 8, layer: 'network', reader: 'Server', at: 'server', why: 'One byte. The host reads it to choose TCP, UDP or ICMP.' },
  next: { name: 'IPv6 Next Header', bits: 8, layer: 'network', reader: 'Server', at: 'server', why: 'It does the job of the Protocol field of IPv4, and is as long: one byte.' },
  port: { name: 'Port number', bits: 16, layer: 'transport', reader: 'Server', at: 'server', why: 'Two bytes, in TCP and in UDP alike: 65,536 ports.' },
  seq: { name: 'TCP sequence number', bits: 32, layer: 'transport', reader: 'Server', at: 'server', why: 'Four bytes: it counts bytes, and there are many.' },
}

const SIDE: Record<Machine, Stop['part']> = { host: 'host', switch: 'switch', router: 'router' }

export const layering: Views = {
  /** Act 1 of the big scene: five problems, five layers. */
  jobs: view({
    make: () => {
      const n = net('Who solves it?')
      n.step('A request wants to cross', 'The laptop asks the web server for a page. Between them lie five links and four machines, and much can go wrong. Who takes care of what?', [world({ only: TO_SERVER, packets: [{ id: 'p', at: 'laptop', name: 'page?', tone: 'now' }] }), stack()])
      const scene: [Layer, string, string, Place | [Place, Place, number], Tone][] = [
        ['physical', 'A wire knows no numbers', 'It carries voltage, light or radio. The physical layer agrees what a 1 looks like and how long it lasts.', ['laptop', 'switch', 0.5], 'now'],
        ['link', 'A bit flips on the way', 'The data link layer puts bits into a frame with a check, so the next machine sees the damage and drops it. Its care ends where the link ends.', ['home', 'r1', 0.6], 'bad'],
        ['network', 'R1 has more than one way out', 'The network layer reads the address of the far host and picks the next link. Every router does this again.', 'r1', 'now'],
        ['transport', 'The server runs many programs', 'Transport reads a port number to find the right process. TCP also asks again for bytes that never came.', 'server', 'now'],
        ['app', 'The program reads the words', 'Now both programs must speak one language. That is the application layer: here HTTP asks for a page.', 'server', 'now'],
      ]
      const seen: Layer[] = []
      for (const [l, title, why, at, tone] of scene) {
        n.step(title, why, [world({ only: TO_SERVER, packets: [{ id: 'p', at, name: 'page?', tone }] }), stack(l, seen)], l === 'app' ? { result: 'five questions, five layers' } : {})
        seen.push(l)
      }
      return n.done()
    },
  }),
  /** Any job from a question: between whom is it done? */
  job: view<{ cases: Case[] }>({
    problems: (d) => d.cases.filter((c) => !STACK.some((l) => l.id === c.layer) || !c.job || !c.why).map((c) => `the case “${c.job}” needs a job, a layer and a why`),
    controls: (d) => (d.cases.length > 1 ? [choice('case', 'The job', d.cases.map((c, i) => [String(i), c.job]))] : []),
    make: (d, input) => {
      const c = d.cases[Number(input.case ?? 0)]
      const l = fact(c.layer)
      const n = net('Which layer?')
      n.step('Read the job', `“${c.job}”. Do not think of a layer yet. Ask first: between whom is this done?`, [lit(), stack()])
      n.step(`Between ${l.between}`.replace('the two', 'two'), 'Those are the places lit on the map. How far a job reaches gives the layer away.', [lit(c.layer), stack()])
      n.step(`${l.name} layer`, c.why, [lit(c.layer), stack(c.layer)], { result: l.name })
      return n.done()
    },
  }),
  /** A protocol and what it rides in. */
  rack: view<{ protocols: string[] }>({
    problems: (d) => d.protocols.filter((p) => !Object.hasOwn(PROTOCOLS, p)).map((p) => `${p} is not in PROTOCOLS`),
    controls: (d) => [choice('protocol', 'Protocol', d.protocols.map((p) => [p, p]))],
    make: (d, input) => {
      const name = input.protocol ?? d.protocols[0]
      const p = PROTOCOLS[name]
      const n = net('Put it in its layer')
      const segs = (k: number): Seg[] => [...p.rides.slice(0, k).map((r, i): Seg => ({ id: r, layer: LAYER_OF[r], name: r, tone: i === k - 1 ? 'now' : undefined })).reverse(), { id: name, layer: p.layer, name, tone: k === 0 ? 'now' : undefined }]
      const show = (k: number) => ({ kind: 'unit' as const, id: 'unit', rows: [{ id: 'u', name: 'What rides in what', segs: segs(k) }] })
      const settled = (upTo: Layer[]) => stack(undefined, upTo, { third: Object.fromEntries(upTo.map((l) => [l, [name, ...p.rides].filter((x) => LAYER_OF[x] === l).join(', ')])), head: 'Protocols here' })
      n.step(`Where does ${name} live?`, 'Look at what carries it. A protocol is wrapped by the layers under it.', [show(0), settled([])])
      p.rides.forEach((r, i) => n.step(`${[name, ...p.rides][i]} rides in ${r}`, `${r} is a ${fact(LAYER_OF[r]).name.toLowerCase()} layer protocol: between ${fact(LAYER_OF[r]).between}.`, [show(i + 1), settled([...new Set(p.rides.slice(0, i + 1).map((x) => LAYER_OF[x]))])]))
      n.step(`${name}: ${fact(p.layer).name.toLowerCase()} layer`, p.why, [show(p.rides.length), { ...settled([...new Set([name, ...p.rides].map((x) => LAYER_OF[x]))]), rows: settled([...new Set([name, ...p.rides].map((x) => LAYER_OF[x]))]).rows.map((x) => (x.id === p.layer ? { ...x, tone: 'now' as const } : x)) }], { result: fact(p.layer).name })
      return n.done()
    },
  }),
  /** The reader files protocols. */
  place: view<{ protocols: string[] }>({
    task: (d) => {
      const names = STACK.map((l) => l.name)
      const answer = Object.fromEntries(d.protocols.map((p) => [p, fact(PROTOCOLS[p].layer).name]))
      return {
        ask: 'Put each protocol in its layer.',
        clue: 'Ask between whom it works. File a routing protocol by its job.',
        gaps: d.protocols.map((p) => ({ key: p, label: p, options: names })),
        answer,
        check: (g) => {
          const bad = d.protocols.find((p) => g[p] !== answer[p])
          return bad ? { ok: false, say: `${bad}: ${PROTOCOLS[bad].why}` } : { ok: true, say: 'All in their places.' }
        },
      }
    },
  }),
  /** Seven layers become five. */
  osi: view<{ look?: string }>({
    make: (d) => {
      const n = net('Seven layers and five')
      const t = (upTo: number, now: string[]): TablePanel => ({ kind: 'table', id: 'osi', cols: d.look ? ['OSI', 'Internet'] : ['OSI', 'Its job', 'Internet'], rows: OSI.map((r, i) => ({ id: r.id, cells: [r.osi, ...(d.look ? [] : [r.does]), i >= upTo ? r.five : ''], tone: now.includes(r.id) ? 'now' : i >= upTo ? 'done' : undefined })) })
      n.step('OSI has seven', 'A model on paper that gives every job its own layer. Numbers are counted from the wire: layer 2 is data link, layer 3 is network.', [t(7, [])])
      n.step('Four pairs are the same', 'Transport, network, data link and physical do the same work in both. A “layer 4 firewall” therefore looks as far as ports.', [t(3, [])])
      n.step('Three become one', 'The Internet has no layers for session and presentation. A program that needs checkpoints or encryption brings them itself, or uses a library such as TLS.', [t(0, [])], { result: 'seven become five' })
      const r = OSI.find((x) => x.id === d.look)
      if (r) n.step(`${r.osi.slice(2)} is layer ${r.id}`, `Its job: ${r.does}. In the Internet's stack this is work of the ${r.five.toLowerCase()} layer.`, [t(0, [r.id])], { result: r.five })
      return n.done()
    },
  }),
  /** One message, down on one side and up on the other. */
  sink: view<{ bytes: number; transport?: 'TCP' | 'UDP'; only?: 'down' }>({
    controls: (d) => (d.only ? [] : [choice('kind', 'Transport', [['TCP', 'TCP'], ['UDP', 'UDP']], d.transport ?? 'TCP'), number('bytes', 'Data, bytes', 1, 1400, d.bytes)]),
    make: (d, input) => {
      const kind = (input.kind ?? d.transport ?? 'TCP') as 'TCP' | 'UDP'
      const bytes = input.bytes === undefined ? d.bytes : whole(input, 'bytes', 1, 1400)
      const n = net('A message is wrapped')
      const order: Name[] = ['application', 'transport', 'network', 'data link']
      const names: Record<Name, string> = { ...UNIT, transport: kind === 'UDP' ? 'datagram' : 'segment' }
      const known = (k: number) => Object.fromEntries(order.slice(0, k + 1).map((l) => [SHORT[l], `${names[l]}, ${sizeOf(kind, bytes, order.indexOf(l))} B`]))
      const table = (now: Layer | undefined, third: Partial<Record<Layer, string>>) => stack(now, [], { third, head: 'Its unit' })
      const say = [
        `The program hands over ${bytes} bytes. Up here the unit is called a message.`,
        `${kind} puts ${HEADER[kind][0].bytes} bytes in front, with the port numbers. The unit is now a ${names.transport}.`,
        `IP puts 20 bytes in front, with the addresses of the two hosts. It does not look inside. The unit is now a packet.`,
        `Ethernet puts 14 bytes in front and a check of 4 bytes behind. The unit is now a frame.`,
      ]
      order.forEach((l, i) => n.step(`${l[0].toUpperCase()}${l.slice(1)}: a ${names[l]}`, say[i], [unit(kind, bytes, i), table(SHORT[l], known(i))]))
      n.step('Physical: bits', `${sizeOf(kind, bytes, 3)} bytes go on the wire as ${8 * sizeOf(kind, bytes, 3)} bits. This layer adds no header.`, [unit(kind, bytes, 3, false), table('physical', { ...known(3), physical: 'bits' })])
      if (!d.only)
        for (let i = 2; i >= 0; i--) n.step(`${['Transport', 'Network', 'Data link'][i]} header comes off`, ['The port has shown which process waits. The message is exactly what was sent.', 'The packet has reached the host it was meant for. What is inside goes to transport.', 'The check is right, so the frame has done its work on this link. What is inside goes to IP.'][i], [unit(kind, bytes, i, false, 'At the server'), table(SHORT[order[i]], known(i))], i === 0 ? { result: 'last on, first off' } : {})
      return n.done()
    },
  }),
  /** Act 2 of the big scene: the same frame through every machine on the way. */
  wrap: view({
    make: () => {
      const n = net('Opened and closed again')
      const show = (at: Place, segs: { layer: Layer; name: string }[]) => world({ only: TO_SERVER, packets: [{ id: 'p', at, segs, tone: 'now' }] })
      const eth = (from: string, to: string): TablePanel => ({ kind: 'table', id: 'addr', cols: ['Address', 'From', 'To'], rows: [{ id: 'mac', cells: ['MAC', from, to] }, { id: 'ip', cells: ['IP', 'home', 'server'] }] })
      const all: { layer: Layer; name: string }[] = [{ layer: 'link', name: 'Eth' }, { layer: 'network', name: 'IP' }, { layer: 'transport', name: 'TCP' }, { layer: 'app', name: 'Data' }]
      const lan: TablePanel = { ...eth('laptop', 'home'), rows: [{ id: 'mac', cells: ['MAC', 'laptop', 'home'], tone: 'now' }, { id: 'ip', cells: ['IP', 'laptop', 'server'] }] }
      n.step('The laptop wraps it', 'Three headers go on. The IP address names the far server. The MAC address names only the next router, because a frame lives on one link.', [show('laptop', all), lan])
      n.step('The switch looks, and passes on', 'It reads the MAC address to choose a port. The frame leaves exactly as it came.', [show('switch', all), lan])
      n.step('The home router opens the frame', 'The Ethernet header was for this link only, so it comes off. The router reads the IP address. (It also puts its own address in the place of the laptop’s: NAT, in chapter 7.)', [show('home', all.slice(1)), { ...eth('–', '–'), rows: [{ id: 'mac', cells: ['MAC', '–', '–'] }, { id: 'ip', cells: ['IP', 'home', 'server'], tone: 'now' }] }])
      const next: [Place, string, string][] = [['r1', 'home', 'R1'], ['r2', 'R1', 'R2'], ['server', 'R2', 'server']]
      next.forEach(([at, from, to], i) => n.step(i < 2 ? `A new frame reaches ${to}` : 'The last frame reaches the server', i === 0 ? 'The home router wrote a frame from itself to R1. The IP addresses inside stay as they are.' : i === 1 ? 'R1 opened its frame, read the IP address and wrote the next one. Every router does the same.' : 'Now all headers come off, the outermost first. What is left is the request.', [show(at, all), { ...eth(from, to), rows: [{ id: 'mac', cells: ['MAC', from, to], tone: 'now' }, { id: 'ip', cells: ['IP', 'home', 'server'] }] }]))
      const v = walk(TO_SERVER.map((id) => ({ name: id, kind: id === 'laptop' || id === 'server' ? 'host' : id === 'switch' ? 'switch' : 'router' })))
      n.step('Count the openings', `Network layer: ${visits(v, 'network')} times, once in each host and router. Data link layer: ${visits(v, 'data link')} times, once at each end of the ${TO_SERVER.length - 1} links.`, [show('server', all.slice(3)), eth('–', '–')], { result: 'new MAC on each routed link, one IP to the end' })
      return n.done()
    },
  }),
  /** How often each layer works, for any path. */
  visits: view<{ routers: number; before?: number; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [number('routers', 'Routers', 0, 4, d.routers), number('switches', 'Switches before them', 0, 1, d.before ?? 0)]),
    make: (d, input) => {
      const r = input.routers === undefined ? d.routers : whole(input, 'routers', 0, 4)
      const s = input.switches === undefined ? (d.before ?? 0) : whole(input, 'switches', 0, 1)
      const path: { name: string; kind: Machine }[] = [{ name: 'S', kind: 'host' }, ...Array.from({ length: s }, () => ({ name: 'Sw', kind: 'switch' as const })), ...Array.from({ length: r }, (_, i) => ({ name: `R${i + 1}`, kind: 'router' as const })), { name: 'D', kind: 'host' }]
      const stops = path.map((p): Stop => ({ id: p.name.toLowerCase(), name: p.name, part: SIDE[p.kind] }))
      const v = walk(path)
      const n = net('Count the visits')
      path.forEach((p, i) => {
        const soFar = v.filter((x) => x.node <= i)
        const own = v.filter((x) => x.node === i)
        const [net3, link2] = [visits(own, 'network'), visits(own, 'data link')]
        const why = p.kind === 'host' ? (i === 0 ? 'The sender hands the packet down once: one visit to each layer.' : 'The receiver takes it up once: one visit to each layer.') : p.kind === 'router' ? 'In through one link, out through another: data link twice. In between, one look at the IP address: network once.' : 'Data link in and data link out. A switch has no network layer for this packet.'
        n.step(`${p.name}: network ${net3}, data link ${link2}`, why, [row(stops, { packets: [{ id: 'p', at: stops[i].id, name: 'P', tone: 'now' }], tones: Object.fromEntries(stops.slice(0, i).map((x) => [x.id, 'seen'])) }), { kind: 'table', id: 'count', cols: ['Layer', 'Here', 'So far'], rows: [{ id: 'n', cells: ['Network', String(net3), String(visits(soFar, 'network'))] }, { id: 'l', cells: ['Data link', String(link2), String(visits(soFar, 'data link'))] }] }])
      })
      const total: [number, number] = [visits(v, 'network'), visits(v, 'data link')]
      n.step('Two ways to count', `Network: machines that have one, ${r} routers and 2 hosts. Data link: link ends, ${path.length === 2 ? 'the two ends of the only link' : `two for each of the ${path.length - 1} links`}.`, [row(stops, { tones: Object.fromEntries(stops.map((x) => [x.id, 'seen'])) }), { kind: 'table', id: 'count', cols: ['Layer', 'Counted', 'Total'], rows: [{ id: 'n', cells: ['Network', `${r} + 2`, String(total[0])], tone: 'done' }, { id: 'l', cells: ['Data link', `2 × ${path.length - 1}`, String(total[1])], tone: 'done' }] }, formula(s ? [['l', T`\text{data link} = 2 \times \text{links}`]] : [['n', T`\text{network} = r + 2`], ['l', T`\text{data link} = 2\,(r + 1)`]])], { result: `network ${total[0]}, data link ${total[1]}` })
      return n.done()
    },
  }),
  /** A field, the machine that reads it, and its length. */
  fields: view<{ show: string[] }>({
    problems: (d) => d.show.filter((f) => !Object.hasOwn(FIELDS, f)).map((f) => `${f} is not in FIELDS`),
    make: (d) => {
      const n = net('Who reads it, and how long is it?')
      d.show.forEach((key, i) => {
        const f = FIELDS[key]
        n.step(`${f.name}: ${f.bits} bits`, f.why, [
          world({ only: TO_SERVER, tones: { [f.at]: 'now' } }),
          { kind: 'table', id: 'fields', cols: ['Field', 'Bits', 'Read by'], rows: d.show.slice(0, i + 1).map((k) => ({ id: k, cells: [FIELDS[k].name, String(FIELDS[k].bits), FIELDS[k].reader], tone: k === key ? 'now' : undefined })) },
        ])
      })
      return n.done()
    },
  }),
  /** The useful share of the wire. */
  share: view<{ data: number; headers: { name: string; bytes: number; layer: Layer }[]; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [number('data', 'Data, bytes', 1, 1460, d.data)]),
    make: (d, input) => {
      const data = input.data === undefined ? d.data : whole(input, 'data', 1, 1460)
      const over = d.headers.reduce((s, h) => s + h.bytes, 0)
      const bar = (k: number): UnitPanel => ({ kind: 'unit', id: 'unit', rows: [{ id: 'u', name: 'On the wire', segs: [...d.headers.slice(0, k).map((h, i): Seg => ({ id: h.name, layer: h.layer, name: h.name, note: `${h.bytes} B`, size: Number(Math.max(0.12, h.bytes / (data + over)).toFixed(3)), tone: i === k - 1 ? 'now' : undefined })).reverse(), { id: 'data', layer: 'app', name: 'Data', note: `${data} B`, size: Number((data / (data + over)).toFixed(3)) }] }] })
      const eta = data / (data + over)
      const n = net('How much is data?')
      n.step('What you want to send', `${many(data, 'byte')} of data. This part of the wire is useful.`, [bar(0), formula([['e', String.raw`\text{share} = \frac{\now{D}}{\,?\,}`]])])
      d.headers.forEach((h, i) => n.step(`${h.name} adds ${h.bytes} bytes`, 'The wire carries them too, and they are not what you wanted to send.', [bar(i + 1), formula([['e', String.raw`\text{share} = \frac{D}{D + \now{O}}`], ['o', `O = ${d.headers.slice(0, i + 1).map((x) => x.bytes).join(' + ')}`]])]))
      n.step('Useful part over all', `${data} of ${data + over} bytes are data. The headers are the same for a small packet, so small packets waste more.`, [bar(d.headers.length), formula([['e', String.raw`\text{share} = \frac{D}{D + O}`], ['o', String.raw`= \frac{${data}}{${data} + ${over}} = \now{${num(100 * eta, 1)}\%}`]])], { result: `${num(100 * eta, 1)}%` })
      return n.done()
    },
  }),
}
