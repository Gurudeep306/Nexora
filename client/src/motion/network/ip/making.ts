/*
  How an address is made and how it is given out: 32 bits as four numbers, why h bits count 2^h − 2 hosts, the block that
  fits a need, the hands that fix the bits from the front to the back, and the settings of one device. Blocks and
  addresses come from ../rules/ip.ts, the DHCP messages from ../rules/support.ts, the machines from ../world.ts.
*/
import { net, type BitsPanel, type Cell, type NetLesson, type Panel, type TablePanel, type Tone } from '../picture.ts'
import { blockSize, holds, ipBits, maskOf, networkOf, parseBlock, parseIp, showIp } from '../rules/ip.ts'
import { dhcpExchange } from '../rules/support.ts'
import { MACHINES, world, type Name } from '../world.ts'

const n = (x: number) => x.toLocaleString('en-US')
const PLACES = [128, 64, 32, 16, 8, 4, 2, 1]
const ORDINAL = ['first', 'second', 'third', 'fourth']
const formula = (...lines: string[]): Panel => ({ id: 'sum', kind: 'formula', lines: lines.map((tex, i) => ({ id: `l${i}`, tex })) })
const table = (id: string, cols: string[], rows: { cells: string[]; tone?: Tone }[]): TablePanel => ({ id, kind: 'table', cols, rows: rows.map((r, i) => ({ id: `${i}`, ...r })) })
const octetBits = (x: number) => x.toString(2).padStart(8, '0')

/* ── Bits to numbers ── */

/** 32 bits become four numbers; the octet the reader picks is added up place by place. */
export function writeLesson(text: string, which: number): NetLesson {
  const a = parseIp(text), bits = ipBits(a), octets = text.trim().split('.').map(Number)
  const x = octets[which], mine = octetBits(x)
  const whole = (cut: boolean, tone?: Tone): BitsPanel => ({
    id: 'all', kind: 'bits', wrap: 16, group: 8, rows: [{ id: 'a', name: '32 bits', cells: [...bits].map((v, i): Cell => ({ v, tone: tone && i >> 3 === which ? tone : undefined })) }],
    ranges: cut ? octets.map((_, i) => ({ id: `o${i}`, row: 'a', from: 8 * i, to: 8 * i + 7, label: `octet ${i + 1}` })) : [],
  })
  const places = (upto: number, tone: Tone = 'now'): BitsPanel => ({ id: 'one', kind: 'bits', heads: PLACES.map(String), rows: [{ id: 'o', name: `The ${ORDINAL[which]} octet`, cells: [...mine].map((v, i) => ({ v: upto < 0 ? '·' : v, tone: v === '1' && i < upto ? tone : undefined })) }] })
  const parts = PLACES.filter((_, i) => mine[i] === '1')
  const result = (upto: number) => table('dots', ['Octet', 'Bits', 'Number'], octets.map((o, i) => ({ cells: [`${i + 1}`, octetBits(o), upto === 4 || (upto === 1 && i === which) ? String(o) : ''], tone: upto === 1 && i === which ? 'now' : undefined })))
  const l = net('From 32 bits to four numbers')
  l.step('This is an address', 'One number of 32 bits. It stands like this in every packet. Nobody can remember it.', [whole(false), places(-1), result(0)])
  l.step('Cut it into four octets', 'Each octet has 8 bits. The cuts are only for reading: a router never sees a dot.', [whole(true), places(-1), result(0)])
  l.step(`Each place has a value`, `Take the ${ORDINAL[which]} octet. From the end the places are worth 1, 2, 4, 8 and so on. Each is twice the one after it.`, [whole(true, 'now'), places(0), result(0)])
  l.step('Add where a 1 stands', parts.length ? `${parts.join(' + ')} = ${x}.` : 'No 1 at all: the number is 0.', [whole(true, 'now'), places(8), result(1)], { result: `${mine} = ${x}` })
  l.step('Do it four times and put dots between', 'Eight ones are 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. So no part of an address can be larger.', [whole(true), places(8, 'done'), result(4)], { result: showIp(a) })
  return l.done()
}

/** A sum broken after four terms, so that it fits on a phone. */
const inLines = (terms: string[], front: string) => (terms.length <= 4 ? [front + (terms.join(' + ') || '0')] : [front + terms.slice(0, 4).join(' + '), String.raw`\quad + ` + terms.slice(4).join(' + ')])

/** A number from 0 to 255 becomes 8 bits: take the largest place that still fits. */
export function toBitsLesson(x: number): NetLesson {
  if (!Number.isInteger(x) || x < 0 || x > 255) throw new Error('Choose a number from 0 to 255.')
  const l = net('From a number to its bits')
  const bits = octetBits(x)
  const row = (upto: number, hot: number): BitsPanel => ({ id: 'one', kind: 'bits', heads: PLACES.map(String), rows: [{ id: 'o', name: 'Bits', cells: [...bits].map((v, i) => ({ v: i < upto ? v : '·', tone: i === hot ? 'now' : undefined })) }] })
  l.step(`Which places make ${x}?`, 'Go through the places from the largest. Take it when it fits into what is left.', [row(0, -1), formula(String.raw`\text{left} = ${x}`)])
  let left = x
  PLACES.forEach((p, i) => {
    const fits = left >= p, before = left
    if (fits) left -= p
    l.step(fits ? `${p} fits: write 1` : `${p} is too large: write 0`, fits ? `${before} − ${p} = ${left} is left.` : `Only ${before} is left.`, [row(i + 1, i), formula(fits ? String.raw`\text{left} = ${before} - \now{${p}} = ${left}` : String.raw`\text{left} = ${before} < \now{${p}}`)])
  })
  l.step('Nothing is left', 'So the places with a 1 make exactly the number.', [row(8, -1), formula(...inLines(PLACES.filter((_, i) => bits[i] === '1').map(String), `${x} = `))], { result: `${x} = ${bits}` })
  return l.done()
}

/* ── Why 2^h − 2 ── */

/** All patterns of h host bits, made by doubling; then the two that no host may have. */
export function patternsLesson(h: number): NetLesson {
  if (h < 2 || h > 4) throw new Error('Choose 2 to 4 host bits, so that every pattern can be written down.')
  const all = (k: number) => Array.from({ length: 2 ** k }, (_, i) => i.toString(2).padStart(k, '0'))
  const block = (k: number, tone: (p: string) => Tone | undefined = () => undefined): BitsPanel => ({ id: 'patterns', kind: 'bits', rows: all(k).map((p, i) => ({ id: `${i}`, name: String(i), cells: [...p].map((v) => ({ v, tone: tone(p) })) })) })
  const l = net('Why 2ʰ − 2?')
  l.step('One host bit', 'It is 0 or 1. So it can name two addresses.', [block(1), formula(String.raw`\text{addresses} = \now{2}`)])
  for (let k = 2; k <= h; k++)
    l.step(`Bit ${k} doubles the list`, `Write every pattern twice, once with 0 in front and once with 1. ${2 ** (k - 1)} patterns become ${2 ** k}.`, [block(k, (p) => (p[0] === '1' ? 'now' : undefined)), formula(String.raw`\text{addresses} = ${Array(k - 1).fill('2').join(String.raw` \times `)} \times \now{2} = 2^{${k}} = ${2 ** k}`)])
  const zero = '0'.repeat(h), one = '1'.repeat(h), count = String.raw`\text{addresses} = 2^{h} = 2^{${h}} = ${2 ** h}`
  l.step('All 0 names the network', 'The address with host bits 0 stands for the whole network in every routing table. A host with it could not be told from its network.', [block(h, (p) => (p === zero ? 'now' : undefined)), formula(count, String.raw`\text{hosts} = 2^{h} - \now{1}`)])
  l.step('All 1 is everybody', 'A packet for this address goes to every host here. So it cannot belong to one of them.', [block(h, (p) => (p === one ? 'now' : p === zero ? 'gone' : undefined)), formula(count, String.raw`\text{hosts} = 2^{h} - \now{2}`)])
  l.step('What is left is for hosts', `${2 ** h} − 2 = ${2 ** h - 2}. This holds for every h from 2 on.`, [block(h, (p) => (p === one || p === zero ? 'gone' : 'done')), formula(count, String.raw`\text{hosts} = 2^{h} - 2 = ${2 ** h - 2}`)], { result: `${2 ** h - 2} hosts` })
  return l.done()
}

/* ── The block that fits a need ── */

export const hostBitsFor = (hosts: number) => Math.ceil(Math.log2(hosts + 2))

export function needLesson(hosts: number): NetLesson {
  if (!Number.isInteger(hosts) || hosts < 2 || hosts > 60000) throw new Error('Choose 2 to 60,000 hosts.')
  const h = hostBitsFor(hosts), length = 32 - h, need = hosts + 2
  const share = (size: number) => { const p = (100 * hosts) / size; return p >= 99.95 ? '99.9 %' : p >= 10 ? `${p.toFixed(0)} %` : `${p.toFixed(1)} %` }
  const rows = [
    { cells: ['Class C', n(256), hosts <= 254 ? share(256) : 'too small'] },
    { cells: ['Class B', n(65536), share(65536)] },
    { cells: [`/${length}`, n(2 ** h), share(2 ** h)] },
  ]
  const list = (upto: number) => table('list', ['Block', 'Addresses', 'In use'], rows.map((r, i) => ({ cells: i < upto ? r.cells : [i === 2 ? '?' : r.cells[0], '', ''], tone: i === upto - 1 ? 'now' : undefined })))
  const l = net('A block that fits')
  l.step(`${n(hosts)} hosts need addresses`, 'Add 2: the network address and the broadcast address come on top.', [formula(String.raw`${hosts} + \now{2} = ${need}`), list(0)])
  l.step('Class C?', hosts <= 254 ? `A class C network has 256 addresses. It is enough, but look how much is in use.` : 'A class C network has 256 addresses. That is not enough.', [formula(String.raw`${need} ${need <= 256 ? String.raw`\le` : '>'} \now{256}`), list(1)])
  l.step('Class B?', `It has 65,536 addresses. Enough, but ${n(65536 - need)} of them nobody could use. So class B networks were running out in the early 1990s.`, [formula(String.raw`${need} \le \now{65536}`), list(2)])
  l.step(`Let the need set the border`, `${h} host bits are the fewest that are enough: 2^${h - 1} = ${n(2 ** (h - 1))} is less than ${n(need)}, and 2^${h} = ${n(2 ** h)} is not.`, [formula(String.raw`2^{${h - 1}} < ${need} \le 2^{\now{${h}}}`), list(3)])
  l.step('The rest is the prefix', `32 − ${h} = ${length}. This is CIDR: the border stands where the need puts it, and the number after the slash says where.`, [formula(String.raw`32 - \now{${h}} = ${length}`), list(3)], { result: `/${length}, mask ${showIp(maskOf(length))}` })
  return l.done()
}

/* ── From the registry to the host ── */

export interface Hand {
  /** Who gives. */
  by: string
  /** Who gets. */
  to: string
  /** The block; the last hand gives a single address, /32. */
  block: string
  why: string
}

/** Everyone who hands a block on fixes more bits, from the front to the back. */
export function handsLesson(hands: Hand[]): NetLesson {
  const blocks = hands.map((h) => parseBlock(h.block))
  blocks.forEach((b, i) => {
    if (i && (b.length <= blocks[i - 1].length || !holds(blocks[i - 1], b.first))) throw new Error(`${hands[i].block} does not lie inside ${hands[i - 1].block}.`)
  })
  const end = blocks.at(-1)!.first, bits = ipBits(end)
  const fixed = (upto: number, result = false): BitsPanel => ({
    id: 'bits', kind: 'bits', group: 8, wrap: 16,
    rows: [{ id: 'a', name: upto ? showIp(blocks[upto - 1].first) : 'An address', cells: [...bits].map((v, i): Cell => ({ v: upto && i < blocks[upto - 1].length ? v : '·', tone: !result && upto && i >= (blocks[upto - 2]?.length ?? 0) && i < blocks[upto - 1].length ? 'now' : undefined })) }],
    ranges: hands.slice(0, upto).map((h, i) => ({ id: `h${i}`, row: 'a', from: blocks[i - 1]?.length ?? 0, to: blocks[i].length - 1, label: h.by })),
  })
  const list = (upto: number): Panel => table('hands', ['Who gets it', 'Block'], hands.slice(0, upto).map((h, i) => ({ cells: [h.to, blocks[i].length === 32 ? showIp(blocks[i].first) : h.block], tone: i === upto - 1 ? 'now' : undefined })))
  const l = net('Who fixes which bits?')
  l.step('32 open bits', 'No two hosts on the Internet may have the same address. So one hand gives them out, from the front to the back.', [fixed(0), list(0)])
  hands.forEach((h, i) => {
    const more = blocks[i].length - (blocks[i - 1]?.length ?? 0)
    l.step(`${h.by} gives ${blocks[i].length === 32 ? 'one address' : `a /${blocks[i].length}`}`, `${h.why} ${more}${i ? ' more' : ''} ${more === 1 ? 'bit is' : 'bits are'} fixed${blocks[i].length === 32 ? '' : `, ${n(blockSize(blocks[i]))} addresses are inside`}.`, [fixed(i + 1), list(i + 1)])
  })
  l.step('Read it from the front', 'Each hand only changed bits behind its border. So nobody can give out an address of somebody else, and far routers need only the short front.', [fixed(hands.length, true), list(hands.length)], { result: showIp(end) })
  return l.done()
}

/* ── The settings of one device ── */

export type Setup = 'dhcp' | 'hand' | 'mask' | 'gateway' | 'twice'
/** The last octet, where the network is the same for all. */
const tail = (a: string) => a.slice(a.lastIndexOf('.'))
const HOME: Name[] = ['laptop', 'phone', 'printer', 'switch', 'home']

export function deviceLesson(setup: Setup): NetLesson {
  const { ip, bits, mac } = MACHINES.laptop.ports.lan, router = MACHINES.home.ports.lan.ip, dns = MACHINES.resolver.ports.lan.ip
  const right = [ip, showIp(maskOf(bits)), router, dns]
  const NAMES = ['Address', 'Mask', 'Gateway', 'DNS server']
  const settings = (values: (string | undefined)[], hot = -1, tone: Tone = 'now') => table('set', ['Setting', 'Value'], NAMES.map((x, i) => ({ cells: [x, values[i] ?? ''], tone: i === hot ? tone : undefined })))
  const map = (o: Parameters<typeof world>[0] = {}) => world({ only: HOME, ...o })
  if (setup === 'dhcp') {
    const [discover, offer, request, ack] = dhcpExchange({ name: 'Laptop', mac }, [{ name: 'Home router', ip: router, mac: MACHINES.home.ports.lan.mac, offers: ip }])
    const l = net('An address by DHCP')
    l.step('A new laptop knows only its MAC address', 'It was built in. It says nothing about the network the laptop is in now.', [map({ tones: { laptop: 'now' } }), settings([])])
    l.step(`${discover.type}: is there a server?`, `The laptop has no address, so it writes ${discover.source} as source. It knows no server, so it asks everybody: ${discover.target}.`, [map({ packets: (['phone', 'printer', 'home'] as const).map((at) => ({ id: `d-${at}`, at, via: ['switch'], from: 'd', name: 'Discover', tone: at === 'home' ? 'now' as const : 'seen' as const })) }), settings([])])
    l.step(`${offer.type}: take ${offer.address}`, 'The home router keeps a list of free addresses. It offers one and says who it is.', [map({ packets: [{ id: 'o', at: 'laptop', via: ['switch'], name: 'Offer', tone: 'now' }] }), settings([])])
    l.step(`${request.type}: I take it`, 'This goes to everybody again. So another server that made an offer learns that its address is free.', [map({ packets: (['phone', 'printer', 'home'] as const).map((at) => ({ id: `r-${at}`, at, via: ['switch'], from: 'o', name: 'Request', tone: at === 'home' ? 'now' as const : 'seen' as const })) }), settings([])])
    l.step(`${ack.type}: it is yours, for a time`, 'Only now may the laptop use the address. Mask, gateway and DNS server come in the same message.', [map({ packets: [{ id: 'a', at: 'laptop', via: ['switch'], name: 'Ack', tone: 'now' }], notes: { laptop: ip, home: router } }), settings(right, 0)], { result: `${ip} for the laptop` })
    return l.done()
  }
  const l = net('An address by hand')
  if (setup === 'hand') {
    l.step('Four values are needed', 'A server or a printer should keep one address, so somebody types it in.', [map({ tones: { laptop: 'now' } }), settings([])])
    l.step('The address', `It must lie in this network, 192.168.1.0/${bits}, and nobody else may have it. The first and the last one are not allowed.`, [map({ notes: { laptop: tail(ip), phone: tail(MACHINES.phone.ports.lan.ip), printer: tail(MACHINES.printer.ports.lan.ip) } }), settings(right.slice(0, 1), 0)])
    l.step('The mask', 'With it the laptop finds out who is near. It must be the same for all on this link.', [map({ tones: { laptop: 'now', phone: 'seen', printer: 'seen' } }), settings(right.slice(0, 2), 1)])
    l.step('The gateway', 'The router port on this link. Everything that is not near goes there.', [map({ tones: { home: 'now' }, notes: { home: router } }), settings(right.slice(0, 3), 2)])
    l.step('The DNS server', 'Names must become addresses. This server may be far away: the gateway leads to it.', [map(), settings(right, 3)], { result: 'ready to send' })
    return l.done()
  }
  const wrong = setup === 'mask' ? [ip, showIp(maskOf(16)), router, dns] : setup === 'gateway' ? [ip, right[1], '192.168.2.1', dns] : [MACHINES.phone.ports.lan.ip, ...right.slice(1)]
  const at = setup === 'mask' ? 1 : setup === 'gateway' ? 2 : 0
  l.step('One value is wrong', `${NAMES[at]}: ${wrong[at]}. ${setup === 'twice' ? 'The phone has this address already.' : `It should be ${right[at]}.`}`, [map({ tones: { laptop: 'now' }, notes: { laptop: wrong[0], phone: MACHINES.phone.ports.lan.ip } }), settings(wrong, at, 'bad')])
  if (setup === 'mask') {
    const far = '192.168.7.20'
    l.step(`A packet for ${far}`, `The laptop compares with its own mask. Both addresses give ${showIp(networkOf(parseIp(far), 16))}, so it thinks the host is near.`, [map({ tones: { laptop: 'now' } }), settings(wrong, 1, 'bad')])
    l.step('It asks on its own link', 'Nobody here has the address, so nobody answers. The gateway is not asked, though it could help.', [map({ packets: [{ id: 'q', at: 'switch', name: '?', tone: 'bad' }] }), settings(wrong, 1, 'bad')], { result: 'near hosts work, some far ones do not' })
  } else if (setup === 'gateway') {
    l.step('Near hosts still work', 'For the printer no gateway is needed.', [map({ packets: [{ id: 'p', at: 'printer', via: ['switch'], name: 'IP', tone: 'done' }] }), settings(wrong, 2, 'bad')])
    l.step('Far hosts do not', `${wrong[2]} is not on this link: with the mask it gives ${showIp(networkOf(parseIp(wrong[2]), bits))}. A gateway must itself be near.`, [map({ packets: [{ id: 'q', at: 'switch', name: '?', tone: 'bad' }] }), settings(wrong, 2, 'bad')], { result: 'no way out of the home network' })
  } else {
    l.step('Who gets the answer?', `The router asks who has ${wrong[0]}. Two hosts answer with two MAC addresses.`, [map({ tones: { home: 'now', laptop: 'seen', phone: 'seen' }, notes: { laptop: wrong[0], phone: wrong[0] } }), settings(wrong, 0, 'bad')])
    l.step('The last answer wins', 'The router keeps one of them. Packets of the other host go to the wrong machine. A DHCP server avoids this: it writes down what it has given out.', [map({ notes: { laptop: wrong[0], phone: wrong[0] }, packets: [{ id: 'x', at: 'phone', via: ['switch'], name: 'IP', tone: 'bad' }] }), settings(wrong, 0, 'bad')], { result: 'both hosts lose packets' })
  }
  return l.done()
}

/* ── Hop by hop: every router looks up again ── */

interface Way { to: string; next: string; machine: Name }
const lan = (m: Name, port: string) => { const p = (MACHINES[m].ports as Record<string, { ip: string; bits: number }>)[port]; return `${showIp(networkOf(parseIp(p.ip), p.bits))}/${p.bits}` }
const TABLES: [Name, Way[]][] = [
  ['home', [{ to: lan('home', 'lan'), next: 'direct', machine: 'switch' }, { to: 'default', next: MACHINES.r1.ports.home.ip, machine: 'r1' }]],
  ['r1', [{ to: lan('r1', 'home'), next: 'direct', machine: 'home' }, { to: lan('r1', 'resolver'), next: 'direct', machine: 'resolver' }, { to: lan('r2', 'lan'), next: MACHINES.r2.ports.r1.ip, machine: 'r2' }]],
  ['r2', [{ to: lan('r2', 'lan'), next: 'direct', machine: 'server' }, { to: 'default', next: MACHINES.r1.ports.r2.ip, machine: 'r1' }]],
]

export function hopsLesson(target: 'server' | 'resolver'): NetLesson {
  const goal = MACHINES[target].ports.lan.ip, only: Name[] = ['laptop', 'switch', 'home', 'r1', 'resolver', 'r2', 'server']
  const rows = Math.max(...TABLES.map(([, t]) => t.length))
  const show = (at: Name, via: Name[] | undefined, t: Way[], hot = -1, tone: Tone = 'now'): Panel[] => [
    world({ only, packets: [{ id: 'p', at, via, name: 'IP', tone }] }),
    table('table', ['Network', 'Next hop'], Array.from({ length: rows }, (_, i) => ({ cells: t[i] ? [t[i].to, t[i].next] : ['', ''], tone: i === hot ? 'now' : undefined }))),
  ]
  const l = net('Hop by hop')
  l.step('The laptop knows one way out', `${goal} is not near, so the packet goes to the gateway. The laptop knows nothing about the way behind it.`, show('home', ['switch'], []))
  for (const [m, t] of TABLES) {
    const a = parseIp(goal)
    const hit = t.findIndex((w) => w.to !== 'default' && holds(parseBlock(w.to), a))
    const i = hit >= 0 ? hit : t.findIndex((w) => w.to === 'default')
    const w = t[i], name = MACHINES[m].name
    l.step(`${name}: ${w.to === 'default' ? 'by default' : w.to}`, w.next === 'direct' ? `The target is on a network of ${name} itself. So it delivers the packet to the host.` : hit >= 0 ? `This row holds ${goal}. The next hop is ${w.next}, a router on a link of ${name}.` : `No network row holds ${goal}. The next hop is ${w.next}.`, show(m, undefined, t, i))
    if (w.next === 'direct') break
  }
  l.step('It has arrived', 'Every router made one small decision with its own table. The answer may even take another way back.', show(target, undefined, []), { result: `${goal} reached` })
  return l.done()
}
