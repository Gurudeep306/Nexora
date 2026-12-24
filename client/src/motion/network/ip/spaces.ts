/*
  More addressing pictures: classes and special addresses, unique numbers, equal subnets, the masks behind a broadcast
  address, the common front of a range, and the subnets of a drawn network. Numbers come from ../rules/ip.ts.
*/
import { net, type BitsPanel, type Cell, type LinePanel, type MapPanel, type NetLesson, type Panel, type TablePanel, type Tone } from '../picture.ts'
import { blockSize, broadcastOf, holds, ipBits, maskOf, networkOf, parseBlock, parseIp, showIp, usableHosts, type Block } from '../rules/ip.ts'

const n = (x: number) => x.toLocaleString('en-US')
const table = (id: string, cols: string[], rows: { cells: string[]; tone?: Tone }[]): TablePanel => ({ id, kind: 'table', cols, rows: rows.map((r, i) => ({ id: `${i}`, ...r })) })
const bitRow = (id: string, name: string, bits: string, tone: (i: number) => Tone | undefined = () => undefined) => ({ id, name, cells: [...bits].map((v, i): Cell => ({ v, tone: tone(i) })) })

/* ── Classes ── */

/** class, its leading bits, the bits of its network part. */
export const CLASSES = [
  { name: 'A', lead: '0', net: 8 },
  { name: 'B', lead: '10', net: 16 },
  { name: 'C', lead: '110', net: 24 },
  { name: 'D', lead: '1110', net: 0 },
  { name: 'E', lead: '1111', net: 0 },
] as const
export const classOf = (address: number) => CLASSES.find((c) => ipBits(address).startsWith(c.lead))!

export function classLesson(text: string): NetLesson {
  const a = parseIp(text), bits = ipBits(a), mine = classOf(a)
  const start = (c: (typeof CLASSES)[number]) => parseInt(c.lead.padEnd(32, '0'), 2)
  const size = (c: (typeof CLASSES)[number]) => 2 ** (32 - c.lead.length)
  const line = (hot?: string): LinePanel => ({
    id: 'line', kind: 'line', title: 'All 2^32 addresses', max: 2 ** 32, ticks: [0, 128, 192, 224].map((x) => ({ at: x * 2 ** 24, label: `${x}` })),
    rows: [{ id: 'classes', name: 'Classes', bars: CLASSES.map((c) => ({ id: c.name, from: start(c), to: start(c) + size(c), label: c.name, tone: c.name === hot ? 'now' as const : undefined })) }],
    pointer: { at: a, label: text },
  })
  const row = (upto: number, tone: Tone): BitsPanel => ({
    id: 'bits', kind: 'bits', group: 8, wrap: 16, rows: [bitRow('a', showIp(a), bits, (i) => (i < upto ? tone : undefined))],
    ranges: tone === 'done' && mine.net ? [{ id: 'net', row: 'a', from: mine.lead.length, to: mine.net - 1, label: `${mine.net - mine.lead.length} free bits` }] : [],
  })
  const l = net('Which class is it?')
  l.step('The first bits decide', 'Class A takes the half that starts with 0. B takes half of the rest, C half of what is left then.', [line(), row(0, 'now')])
  for (const c of CLASSES.slice(0, CLASSES.indexOf(mine) + 1)) {
    if (c.name === 'E') break
    const yes = c === mine
    l.step(`Does it start with ${c.lead}?`, yes ? `Yes: class ${c.name}, first octet ${start(c) / 2 ** 24} to ${(start(c) + size(c)) / 2 ** 24 - 1}.` : `No, it starts with ${bits.slice(0, c.lead.length)}. So it is not class ${c.name}.`, [line(c.name), row(c.lead.length, 'now')])
  }
  if (mine.net) {
    const free = mine.net - mine.lead.length
    l.step('Count the networks', `Class ${mine.name} has ${mine.net} network bits. ${mine.lead.length === 1 ? 'One is' : `${mine.lead.length} are`} fixed, so ${free} are free: 2^${free} = ${n(2 ** free)}. ${mine.name === 'A' ? 'Networks 0 and 127 are kept back, so 126 are for use.' : `Each has 2^${32 - mine.net} − 2 = ${n(usableHosts(mine.net))} hosts.`}`, [line(mine.name), row(mine.lead.length, 'done')], { result: `class ${mine.name}, 2^${free} networks` })
  } else l.step('No hosts here', mine.name === 'D' ? 'Class D is for multicast: one address stands for a group of hosts.' : 'It starts with 1111. Class E is kept back and is not given to hosts.', [line(mine.name), row(4, 'done')], { result: `class ${mine.name}` })
  return l.done()
}

/* ── Special addresses ── */

/** Tests in the order they are made; the last column says what happens to a packet sent there. */
export const SPECIAL = [
  { block: '0.0.0.0/32', name: 'No address yet', what: 'only as a source, by a host that asks for one' },
  { block: '255.255.255.255/32', name: 'Limited broadcast', what: 'everybody on this link; no router passes it on' },
  { block: '127.0.0.0/8', name: 'Loopback', what: 'comes back inside the same machine' },
  { block: '169.254.0.0/16', name: 'Link-local', what: 'this link only: no DHCP server answered' },
  { block: '10.0.0.0/8', name: 'Private', what: 'free to use inside; needs NAT to go out' },
  { block: '172.16.0.0/12', name: 'Private', what: 'free to use inside; needs NAT to go out' },
  { block: '192.168.0.0/16', name: 'Private', what: 'free to use inside; needs NAT to go out' },
  { block: '224.0.0.0/4', name: 'Multicast', what: 'every host that joined the group' },
  { block: '240.0.0.0/4', name: 'Kept back', what: 'given to nobody' },
] as const

export function specialLesson(text: string): NetLesson {
  const a = parseIp(text)
  const hit = SPECIAL.findIndex((s) => holds(parseBlock(s.block), a))
  const show = (at: number): Panel[] => [table('tests', ['Block', 'Name'], SPECIAL.map((s, i) => ({ cells: [s.block, s.name], tone: i === hit && at >= hit ? 'now' : i < at || (i === at && i !== hit) ? 'gone' : undefined })))]
  const l = net('Is this address special?')
  l.step(`Where does ${showIp(a)} go?`, 'Hold it against the special blocks, one group after the other.', show(-1))
  const groups: [number, string, string][] = [[2, 'One single address?', 'These two are not blocks but exact values.'], [4, 'Only here?', 'Loopback never leaves the machine, link-local never leaves the link.'], [7, 'Private?', 'Three blocks that every home and company may use again.'], [9, 'Above 223?', 'From 224 on nothing belongs to a single host.']]
  for (const [end, q, why] of groups) {
    if (hit >= 0 && hit < end) {
      l.step(`${q} Yes`, `${showIp(a)} lies in ${SPECIAL[hit].block}. ${why}`, show(hit), { result: `${SPECIAL[hit].name}: ${SPECIAL[hit].what}` })
      return l.done()
    }
    l.step(`${q} No`, why, show(end - 1))
  }
  return l.step('An ordinary public address', 'No test holds. Routers in the whole Internet know a way to it.', show(8), { result: 'public' }).done()
}

/* ── Unique numbers ── */

export function uniqueLesson(total: number, perSecond: number): NetLesson {
  const count = Math.ceil(Math.log2(perSecond)), clock = total - 32 - count
  if (clock < 1) throw new Error(`An address takes 32 bits and ${n(perSecond)} numbers a second take ${count}. Choose at least ${33 + count} bits.`)
  const row = (upto: number): BitsPanel => ({
    id: 'id', kind: 'bits', wrap: 16, rows: [{ id: 'id', name: `${total} bits`, cells: Array.from({ length: total }, (_, i) => ({ v: upto === 0 ? '·' : i < 32 ? 'a' : i < 32 + clock ? (upto > 2 ? 's' : '·') : upto > 1 ? 'c' : '·', tone: (upto === 1 && i < 32) || (upto === 2 && i >= 32 + clock) || (upto === 3 && i >= 32 && i < 32 + clock) ? 'now' as const : undefined })) }],
  })
  const f = (lines: [string, string][]): Panel => ({ id: 'sum', kind: 'formula', lines: lines.map(([id, tex]) => ({ id, tex })) })
  const l = net('A number nobody else makes')
  l.step(`${total} empty bits`, 'Two hosts must never make the same number, and one host not twice.', [row(0), f([['bits', String.raw`\text{bits} = ${total}`]])])
  l.step('32 bits: who?', 'No two hosts have the same address. So the address keeps the hosts apart.', [row(1), f([['bits', String.raw`${total} - \now{32} = ${total - 32}`]])])
  l.step(`${count} bits: which one in this second?`, `${n(perSecond)} numbers a second need a counter of ${count} bits, because 2^${count} = ${n(2 ** count)} is the first power of two that is enough.`, [row(2), f([['bits', String.raw`${total} - 32 - \now{${count}} = ${clock}`]])])
  l.step(`${clock} bits: which second?`, `What is left counts seconds. After 2^${clock} seconds it starts again at 0, and the same numbers come back.`, [row(3), f([['bits', String.raw`${total} - 32 - ${count} = ${clock}`], ['t', String.raw`T = \now{2^{${clock}}} = ${2 ** clock}\ \text{s}`]])], { result: `the numbers repeat after ${n(2 ** clock)} s` })
  return l.done()
}

/* ── Equal subnets ── */

export function splitLesson(whole: string, most: number): (borrow: number) => NetLesson {
  const W = parseBlock(whole)
  return (borrow) => {
    if (W.length + borrow > 30 || borrow > most) throw new Error('No host bits would be left.')
    const l = net('Borrowing host bits')
    const host = 32 - W.length
    const bits = (s: number): BitsPanel => ({
      id: 'bits', kind: 'bits', group: 8, wrap: 16, rows: [bitRow('a', whole, ipBits(W.first), (i) => (i >= W.length && i < W.length + s ? 'now' : undefined))],
      ranges: [{ id: 'net', row: 'a', from: 0, to: W.length - 1, label: 'network' }, ...(s ? [{ id: 'sub', row: 'a', from: W.length, to: W.length + s - 1, label: 'subnet', tone: 'now' as const }] : []), { id: 'host', row: 'a', from: W.length + s, to: 31, label: 'host' }],
    })
    const line = (s: number, tone?: Tone): LinePanel => ({
      id: 'line', kind: 'line', max: blockSize(W), rows: [{ id: 'whole', name: 'Whole', bars: [{ id: 'w', from: 0, to: blockSize(W), label: whole, tone: 'seen' }] }, { id: 'parts', name: 'Subnets', bars: Array.from({ length: 2 ** s }, (_, i) => ({ id: `s${i * 2 ** (most - s)}`, from: (i * blockSize(W)) / 2 ** s, to: ((i + 1) * blockSize(W)) / 2 ** s, label: s < 4 ? i.toString(2).padStart(s, '0') : '', tone })) }],
    })
    const count = (s: number): Panel => ({ id: 'sum', kind: 'formula', lines: [{ id: 'nets', tex: String.raw`\text{subnets} = 2^{\now{${s}}} = ${2 ** s}` }, { id: 'hosts', tex: String.raw`\text{hosts} = 2^{${host} - \now{${s}}} - 2 = ${2 ** (host - s) - 2}` }] })
    l.step('One network', `${host} host bits, so 2^${host} − 2 = ${n(usableHosts(W.length))} hosts, all on one link.`, [bits(0), line(0), count(0)])
    for (let s = 1; s <= borrow; s++) l.step(`Borrow bit ${s}`, `One more bit names the subnet. It is 0 or 1, so every part splits in two: ${2 ** s} subnets. Each lost one host bit.`, [bits(s), line(s), count(s)], s === borrow ? { result: `mask ${showIp(maskOf(W.length + s))}, or /${W.length + s}` } : {})
    l.step('Why minus 2, and only once', 'In every subnet the first address names it and the last one is its broadcast. More subnets, more addresses lost.', [bits(borrow), line(borrow, 'done'), count(borrow)], { result: `${2 ** borrow} × ${n(usableHosts(W.length + borrow))} hosts` })
    return l.done()
  }
}

/* ── Which masks fit a broadcast address? ── */

/** The prefix lengths for which this is a broadcast address, shortest first. */
export function masksFor(broadcast: number): number[] {
  const ones = ipBits(broadcast).match(/1*$/)![0].length
  return Array.from({ length: 33 }, (_, i) => i).filter((x) => x >= 32 - ones && x <= 30)
}

export function masksLesson(text: string): NetLesson {
  const b = parseIp(text), all = masksFor(b), ones = 32 - (all[0] ?? 32)
  if (!all.length) throw new Error('A broadcast address ends with at least two 1 bits.')
  const row = (from: number, edge?: number): BitsPanel => ({ id: 'bits', kind: 'bits', group: 8, wrap: 16, rows: [bitRow('b', showIp(b), ipBits(b), (i) => (i >= from ? 'now' : undefined))], ranges: edge === undefined ? [] : [{ id: 'net', row: 'b', from: 0, to: edge - 1, label: 'network' }, { id: 'host', row: 'b', from: edge, to: 31, label: 'host' }] })
  const shown = all.slice(0, 4)
  const rows = (upto: number) => table('masks', ['Prefix', 'Mask', 'Network'], shown.slice(0, upto).map((x, i) => ({ cells: [`/${x}`, showIp(maskOf(x)), showIp(networkOf(b, x))], tone: i === upto - 1 ? 'now' : undefined })))
  const l = net('Which masks are possible?')
  l.step('A broadcast address has host bits 1', 'All of them. So the host part must lie inside the ones at the end.', [row(32), rows(0)])
  l.step(`${ones} ones at the end`, `So the host part has at most ${ones} bits, and the prefix is /${all[0]} or longer.`, [row(32 - ones), rows(0)])
  shown.forEach((x, i) => l.step(`/${x} is possible`, `Behind the edge there are only ones: ${showIp(b)} is the last address of ${showIp(networkOf(b, x))}/${x}.`, [row(x, x), rows(i + 1)]))
  l.step(all.length === 1 ? 'Only one' : `${all.length} masks are possible`, all[0] > 1 ? `/${all[0] - 1} is not: its host part would begin with a 0.` : 'Every prefix length fits.', [row(32 - ones), rows(shown.length)], { result: all.length === 1 ? `/${all[0]}` : `/${all[0]} to /${all.at(-1)}` })
  return l.done()
}

/* ── The common front of two ends ── */

export function frontLesson(first: string, last: string): NetLesson {
  const [a, z] = [parseIp(first), parseIp(last)]
  if (a >= z) throw new Error('Write the first address, then a later one.')
  const [x, y] = [ipBits(a), ipBits(z)]
  const same = [...x].findIndex((c, i) => c !== y[i])
  const row = (upto: number, tone: Tone): BitsPanel => ({ id: 'bits', kind: 'bits', group: 8, wrap: 16, rows: [bitRow('a', `First: ${first}`, x, (i) => (i < upto ? tone : undefined)), bitRow('z', `Last: ${last}`, y, (i) => (i < upto ? tone : undefined))], ranges: upto ? [{ id: 'front', row: 'a', from: 0, to: same - 1, label: `${same} bits agree` }] : [] })
  const exact = networkOf(a, same) === a && broadcastOf(z, same) === z
  const l = net('One prefix for a range')
  l.step('Write both ends in bits', 'A block holds all addresses with one front. So look for the front that both ends share.', [row(0, 'now')])
  l.step(`They agree in ${same} bits`, `No longer prefix can hold both ends. The smallest block around them is ${showIp(networkOf(a, same))}/${same}.`, [row(same, 'now')])
  l.step('Is it the whole block?', exact ? 'After the front the first end has only zeros and the last end only ones. Nothing else is in the block.' : `The block goes from ${showIp(networkOf(a, same))} to ${showIp(broadcastOf(a, same))}. That is more than the range, so one prefix is not exact.`, [row(same, exact ? 'done' : 'seen')], { result: exact ? `exactly ${first}/${same}` : 'no single prefix' })
  return l.done()
}

/* ── The subnets of a drawing ── */

export interface Drawing {
  heading: string
  nodes: { id: string; part: MapPanel['nodes'][number]['part']; name: string; at: [number, number]; note?: string }[]
  /** Cables; the subnet each one belongs to. A switch joins its cables into one subnet. */
  links: { a: string; b: string; subnet: string }[]
  /** Left out of the count, with the reason. */
  outside?: { subnet: string; why: string }
  names?: Record<string, string>
}

export function drawingLesson(d: Drawing): NetLesson {
  const subnets = [...new Set(d.links.map((l) => l.subnet))]
  const inside = subnets.filter((s) => s !== d.outside?.subnet)
  const map = (hot: string | null, done: string[]): MapPanel => ({ id: 'map', kind: 'map', nodes: d.nodes.map((x) => ({ ...x })), links: d.links.map(({ a, b, subnet }) => ({ a, b, tone: subnet === hot ? 'now' as const : done.includes(subnet) ? 'done' as const : undefined })) })
  const list = (upto: number): Panel => table('list', ['', 'Subnet'], inside.map((s, i) => ({ cells: i < upto ? [`${i + 1}`, d.names?.[s] ?? s] : ['', ''], tone: i === upto - 1 ? 'now' : undefined })))
  const l = net(d.heading)
  l.step('Where does a broadcast stop?', 'Shout into one cable. Switches pass the shout on, routers do not. Everything that hears it is one subnet.', [map(null, []), list(0)])
  inside.forEach((s, i) => {
    const cables = d.links.filter((x) => x.subnet === s)
    const via = d.nodes.find((x) => x.part === 'switch' && cables.some((c) => c.a === x.id || c.b === x.id))
    const kind = (id: string) => d.nodes.find((x) => x.id === id)!
    const [a, b] = [kind(cables[0].a), kind(cables[0].b)]
    l.step(d.names?.[s] ?? s, via ? 'The switch carries the shout to every cable it has. The routers around it keep it in.' : a.part === 'router' && b.part === 'router' ? `Only ${a.name} and ${b.name} hear it. Two ends are enough for a subnet.` : `Between ${a.name} and ${b.name} there is no switch and no other host, but it is a subnet all the same.`, [map(s, inside.slice(0, i)), list(i + 1)])
  })
  l.step(`${inside.length} subnets`, d.outside ? `${d.outside.why} So it is not counted.` : 'Every cable belongs to one of them.', [map(null, inside), list(inside.length)], { result: `${inside.length} subnets` })
  return l.done()
}
export type { Block }
