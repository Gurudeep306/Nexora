/*
  The addressing pictures: a 32-bit address with a movable mask edge, the line of addresses with its aligned blocks, and
  the ruler that cuts a datagram every 8 bytes. Every number comes from ../rules/ip.ts.
*/
import { net as run, type Bar, type BitsPanel, type Cell, type LinePanel, type NetLesson, type Panel, type TablePanel, type Tone } from '../picture.ts'
import {
  blockSize, broadcastOf, cover, fragment, holds, ipBits, lookUp, maskOf, networkOf, parseBlock, parseIp, pieceOffset, pieceTotal, reassembly, showBlock, showIp, usableHosts,
  type Block, type Piece, type Route,
} from '../rules/ip.ts'

interface Row {
  name: string
  bits: string
  dotted: string
  /** Bits this step is about, as [from, to). */
  lit?: [number, number]
}
interface Sheet { head: string[]; rows: { cells: string[]; now?: boolean }[] }
/** What a step shows, before it becomes panels. */
type Shown =
  | { kind: 'bits'; rows: Row[]; edge: number | null; /** The first bit in which two addresses differ. */ differ?: number }
  | { kind: 'bars'; max: number; ticks: { at: number; label: string }[]; rows: { name: string; bars: Bar[] }[]; pointer?: { at: number; label: string }; sheet?: Sheet }

function panels(p: Shown): Panel[] {
  if (p.kind === 'bars') {
    const line: LinePanel = { id: 'line', kind: 'line', max: p.max, ticks: p.ticks, rows: p.rows.map((r) => ({ id: r.name, ...r })), pointer: p.pointer }
    const table = (s: Sheet): TablePanel => ({ id: 'sheet', kind: 'table', cols: s.head, rows: s.rows.map((r, i) => ({ id: `${i}`, cells: r.cells, tone: r.now ? 'now' : undefined })) })
    return p.sheet ? [line, table(p.sheet)] : [line]
  }
  const cells = (r: Row): Cell[] => [...r.bits].map((v, i) => ({ v, tone: i === p.differ ? 'bad' : r.lit && i >= r.lit[0] && i < r.lit[1] ? 'now' : undefined }))
  const top = p.rows[0].name
  const bits: BitsPanel = {
    id: 'bits', kind: 'bits', group: 8, wrap: 16,
    rows: p.rows.map((r) => ({ id: r.name, name: r.dotted ? `${r.name}: ${r.dotted}` : r.name, cells: cells(r) })),
    ranges: p.edge === null ? [] : [{ id: 'net', row: top, from: 0, to: p.edge - 1, label: 'network' }, { id: 'host', row: top, from: p.edge, to: 31, label: 'host' }],
  }
  return [bits]
}

interface Step { title: string; text: string; result?: string; pic: Shown }
/** The build refuses a figure with more steps. */
export const MOST_STEPS = 14
function lesson(title: string, steps: Step[]): NetLesson {
  if (steps.length > MOST_STEPS) throw new Error('That takes too many steps to follow. Choose a smaller case.')
  const l = run(title)
  for (const s of steps) l.step(s.title, s.text, panels(s.pic), s.result ? { result: s.result } : {})
  return l.done()
}
const n = (x: number) => x.toLocaleString('en-US')
const count = (x: number, one: string) => `${n(x)} ${one}${x === 1 ? '' : 's'}`
const ORDINAL = ['first', 'second', 'third', 'fourth']
/** The octet in which a prefix of this length ends (0 to 3). */
const octetOf = (length: number) => Math.max(0, Math.ceil(length / 8) - 1)

/* ── The address and its mask ── */

/** Network, broadcast and hosts of one address. */
export function maskLesson(text: string, length: number): NetLesson {
  const a = parseIp(text)
  if (length < 1 || length > 30) throw new Error('Choose a prefix length from 1 to 30.')
  const [net, cast, host] = [networkOf(a, length), broadcastOf(a, length), 32 - length]
  const row = (name: string, x: number, lit?: [number, number]): Row => ({ name, bits: ipBits(x), dotted: showIp(x), lit })
  const later = (name: string): Row => ({ name, bits: '', dotted: '' })
  const names = ['Address', 'Mask', 'Network', 'Broadcast']
  const pic = (rows: Row[], edge: number | null): Shown => ({ kind: 'bits', rows: names.map((x, i) => rows[i] ?? later(x)), edge })
  const A = row('Address', a), M = row('Mask', maskOf(length)), N = row('Network', net)
  const k = octetOf(length), size = 2 ** (8 * (k + 1) - length)
  const octet = (a >>> (8 * (3 - k))) & 255
  return lesson('Network, broadcast and hosts', [
    { title: 'Write the address in bits', text: 'Each of the four numbers is 8 bits, so an address has 32.', pic: pic([A], null) },
    { title: `/${length} puts the edge after bit ${length}`, text: `${count(length, 'bit')} for the network, ${count(host, 'bit')} for the host. The mask has a 1 for every network bit.`, pic: pic([A, { ...M, lit: [0, length] }], length) },
    { title: 'Clear the host bits', text: `AND keeps a bit where the mask is 1 and clears it where the mask is 0. By hand: in the ${ORDINAL[k]} octet, the multiple of ${size} at or below ${octet} is ${octet - (octet % size)}.`, pic: pic([A, M, { ...N, lit: [length, 32] }], length) },
    { title: 'Fill the host bits', text: 'All host bits 1 is the last address of the block. It means everybody in this network.', pic: pic([A, M, N, row('Broadcast', cast, [length, 32])], length) },
    { title: 'Count the hosts', text: `${host} host bits make 2^${host} = ${n(2 ** host)} addresses. The first names the network and the last is the broadcast, so 2 are not for hosts.`, result: `${showIp(net)}/${length} · ${count(usableHosts(length), 'host')}`, pic: pic([A, M, N, row('Broadcast', cast)], length) },
  ])
}

/** Do two addresses share a network? */
export function sameLesson(first: string, second: string, length: number): NetLesson {
  const [a, b] = [parseIp(first), parseIp(second)]
  if (a === b) throw new Error('Give two different addresses.')
  const [x, y] = [ipBits(a), ipBits(b)]
  const differ = [...x].findIndex((c, i) => c !== y[i])
  const same = differ >= length
  const rows = (lit?: [number, number]): Row[] => [{ name: 'One', bits: x, dotted: showIp(a), lit }, { name: 'Other', bits: y, dotted: showIp(b), lit }]
  const pic = (edge: number | null, d?: number, lit?: [number, number]): Shown => ({ kind: 'bits', rows: rows(lit), edge, differ: d })
  return lesson('Same network or not', [
    { title: 'Write one under the other', text: 'Read from the front. Where do they stop being the same?', pic: pic(null) },
    { title: `They first differ in bit ${differ + 1}`, text: `The first ${count(differ, 'bit')} agree. So every mask up to /${differ} puts them in one network, and no longer one does.`, pic: pic(null, differ) },
    { title: `Now the edge of /${length}`, text: same ? `The edge comes before the first difference. Only host bits differ.` : `The edge comes after the first difference. A network bit differs.`, result: same ? `the same network, ${showIp(networkOf(a, length))}/${length}` : `two networks, ${showIp(networkOf(a, length))} and ${showIp(networkOf(b, length))}`, pic: pic(length, differ, [0, length]) },
  ])
}

/* ── The line of addresses ── */

const at = (b: Block) => ({ from: b.first, to: b.first + blockSize(b) })
/** The smallest aligned block that holds all of these. */
function around(blocks: Block[]): Block {
  const first = Math.min(...blocks.map((b) => b.first)), last = Math.max(...blocks.map((b) => at(b).to - 1))
  let length = 32
  while (length > 0 && networkOf(first, length) !== networkOf(last, length)) length--
  return { first: networkOf(first, length), length }
}
/** Ticks on a stretch of the line, named by the octet that counts there. */
function ticksOf(from: number, size: number, step: number, length: number) {
  const k = octetOf(length)
  return Array.from({ length: Math.floor(size / step) }, (_, i) => ({ at: i * step, label: String(((from + i * step) >>> (8 * (3 - k))) & 255) }))
}

/** May this block be given out? Valid only on a multiple of its size, and inside the provider's block. */
export function alignLesson(provider: string, asked: string): NetLesson {
  const P = parseBlock(provider)
  const [address, len] = asked.split('/')
  const length = Number(len)
  if (!/^\d{1,2}$/.test(len ?? '') || length < P.length || length > 30) throw new Error(`Write a block such as ${showIp(P.first)}/${P.length + 3}, no larger than the provider's.`)
  const a = parseIp(address), size = 2 ** (32 - length), start = networkOf(a, length)
  const valid = a === start, inside = holds(P, a) && a + size <= P.first + blockSize(P)
  const SLOTS = 16
  const whole = inside && blockSize(P) / size <= SLOTS
  const from = whole ? P.first : Math.max(0, start - (start % (size * SLOTS)))
  const max = whole ? blockSize(P) : size * SLOTS
  const slots = max / size
  const k = octetOf(length), unit = 2 ** (8 * (3 - k)), step = size / unit
  const value = (a >>> (8 * (3 - k))) & 255
  const cut = (x: number) => Math.min(max, Math.max(0, x - from))
  const theirs = { from: cut(P.first), to: cut(P.first + blockSize(P)) }
  const home: Bar[] = theirs.to > theirs.from ? [{ id: 'provider', ...theirs, label: provider, tag: 'yours', tone: 'seen' }] : []
  const slot = (hot: boolean): Bar[] => Array.from({ length: slots }, (_, i) => ({ id: `slot${i}`, from: i * size, to: (i + 1) * size, label: '', tone: hot && from + i * size < a + size && a < from + (i + 1) * size ? 'now' : undefined }))
  const ask = (tone: Tone | undefined): Bar[] => [{ id: 'asked', from: a - from, to: Math.min(max, a - from + size), label: `/${length}`, tone }]
  const pic = (s: Bar[], q: Bar[]): Shown => ({ kind: 'bars', max, ticks: ticksOf(from, max, size * Math.max(1, slots / 8), length), rows: [{ name: 'Provider', bars: home }, { name: 'Places', bars: s }, { name: 'Asked for', bars: q }] })
  const ok = valid && inside
  return lesson('Where a block may start', [
    { title: `How big is a /${length}?`, text: `${count(32 - length, 'host bit')}: 2^${32 - length} = ${n(size)} addresses. In the ${ORDINAL[k]} octet that is ${count(step, 'step')}.`, pic: pic([], []) },
    { title: `It may start at multiples of ${step}`, text: `The host bits of the first address are all 0. So in the ${ORDINAL[k]} octet only multiples of ${step} are possible. These are the places.`, pic: pic(slot(false), []) },
    { title: valid ? `${value} is a multiple of ${step}` : `${value} is not a multiple of ${step}`, text: valid ? 'The block fills exactly one place.' : `The block lies across two places, so ${asked} has host bits set. The place that holds this address starts at ${showIp(start)}.`, pic: pic(slot(true), ask(valid ? 'now' : 'bad')) },
    { title: ok ? 'It can be given out' : valid ? 'It is not the provider’s to give' : 'This block does not exist', text: ok ? `A real block, and it lies inside ${provider}.` : valid ? `The block is real, but it lies outside ${provider}.` : 'Check this before anything else: most wrong options fall here.', result: ok ? 'valid' : 'not possible', pic: pic(slot(false), ask(ok ? 'done' : 'bad')) },
  ])
}

export interface Need { name: string; hosts: number }
/** "Labs 100" per line. */
export function readNeeds(lines: string): Need[] {
  const needs = lines.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^(\S.{0,11}?)\s+(\d{1,7})$/)
    if (!m || Number(m[2]) < 1) throw new Error('Write one subnet on each line: a name of at most 12 letters, then the number of hosts.')
    return { name: m[1], hosts: Number(m[2]) }
  })
  if (needs.length < 2 || needs.length > 6) throw new Error('Give 2 to 6 subnets.')
  return needs
}

/** Subnets of different sizes on one line, in the order the reader chose. */
export function shareLesson(whole: string, needs: Need[], order: 'largest' | 'smallest'): NetLesson {
  const W = parseBlock(whole), max = blockSize(W)
  const sorted = [...needs].sort((a, b) => (order === 'largest' ? b.hosts - a.hosts : a.hosts - b.hosts))
  const ends = Math.max(...needs.map((x) => 32 - Math.ceil(Math.log2(x.hosts + 2))))
  const eighth = Math.max(1, max / 8)
  const ticks = ticksOf(W.first, max, eighth, 32 - Math.log2(eighth))
  const bars: Bar[] = []
  const rows: { cells: string[]; now?: boolean }[] = []
  const pic = (): Shown => ({
    kind: 'bars', max, ticks, rows: [{ name: 'Whole', bars: [{ id: 'whole', from: 0, to: max, label: whole, tone: 'seen' }] }, { name: 'Given out', bars: bars.map((b) => ({ ...b })) }],
    sheet: { head: ['Subnet', 'Hosts', 'Block'], rows: rows.map((r) => ({ ...r })) },
  })
  const steps: Step[] = [{ title: `${n(max)} addresses to share`, text: `${order === 'largest' ? 'Place the largest need first.' : 'Now try the smallest need first and watch what it leaves.'} Each need is rounded up to a power of two.`, pic: pic() }]
  let free = 0, fits = true
  for (const x of sorted) {
    const size = 2 ** Math.ceil(Math.log2(x.hosts + 2))
    const start = Math.ceil(free / size) * size
    bars.forEach((b) => (b.tone = b.tone === 'gone' ? 'gone' : undefined))
    rows.forEach((r) => (r.now = false))
    if (start + size > max) {
      fits = false
      steps.push({ title: `${x.name} finds no room`, text: `It needs ${n(size)} addresses from a multiple of ${n(size)}. The next one is ${n(start)}, and the line ends at ${n(max)}.`, result: 'the plan fails', pic: pic() })
      break
    }
    if (start > free) bars.push({ id: `gap${free}`, from: free, to: start, label: 'unused', tag: '·', tone: 'gone' })
    bars.push({ id: x.name, from: start, to: start + size, label: x.name, tag: x.name[0], tone: 'now' })
    const block = { first: W.first + start, length: 32 - Math.log2(size) }
    rows.push({ cells: [x.name, n(x.hosts), showBlock(block)], now: true })
    steps.push({ title: `${x.name}: ${n(x.hosts)} hosts`, text: `${n(x.hosts)} + 2 = ${n(x.hosts + 2)}, so a block of ${n(size)}. ${start > free ? `It may only start at a multiple of ${n(size)}, so ${n(start - free)} addresses before it stay unused.` : `The next free address is ${n(start)}, a multiple of ${n(size)}: it fits at once.`}`, pic: pic() })
    free = start + size
  }
  if (fits) {
    bars.forEach((b) => (b.tone = b.tone === 'gone' ? 'gone' : 'done'))
    rows.forEach((r) => (r.now = false))
    const lost = bars.filter((b) => b.tone === 'gone').reduce((s, b) => s + b.to - b.from, 0)
    steps.push({ title: lost ? 'It fits, with holes' : 'No hole anywhere', text: lost ? `${n(lost)} addresses lie between the blocks. With the largest first there would be none.` : 'Each block already placed is a multiple of every later size. So the next free address is always a good start.', result: `${n(max - free)} addresses left at the end, longest prefix /${ends}`, pic: pic() })
  }
  return lesson('Subnets of different sizes', steps)
}

/** Joins blocks two by two until no pair is left. */
export function joinLesson(texts: string[]): NetLesson {
  if (texts.length < 2 || texts.length > 8) throw new Error('Give 2 to 8 blocks, one on each line.')
  const given = texts.map(parseBlock).sort((a, b) => a.first - b.first || a.length - b.length)
  const W = around(given), max = blockSize(W)
  const small = Math.max(...given.map((b) => b.length))
  if (small - W.length > 6) throw new Error('These blocks lie too far apart to draw on one line.')
  const eighth = Math.max(blockSize({ first: 0, length: small }), max / 8)
  const name = (b: Block) => showBlock(b)
  const label = (b: Block) => `${(b.first >>> (8 * (3 - octetOf(small)))) & 255}/${b.length}`
  const bar = (b: Block, tone: Tone | undefined): Bar => ({ id: name(b), from: b.first - W.first, to: at(b).to - W.first, label: label(b), tag: '', tone })
  let now = given
  // A block that lies in another one is drawn a row lower, under the block that holds it.
  const inside = (b: Block, among: Block[]) => among.filter((c) => c !== b && c.length < b.length && holds(c, b.first)).length
  const deep = Math.max(...given.map((b) => inside(b, given)))
  const dropped = new Set<string>()
  const givenRows = () => Array.from({ length: deep + 1 }, (_, d) => ({ name: d ? `Inside${d > 1 ? ` (${d})` : ''}` : 'Given', bars: given.filter((b) => inside(b, given) === d).map((b) => bar(b, dropped.has(name(b)) ? 'gone' : undefined)) }))
  const pic = (hot: string[] = [], tone: Tone = 'now'): Shown => ({
    kind: 'bars', max, ticks: ticksOf(W.first, max, eighth, small),
    rows: [...givenRows(), { name: 'Now', bars: now.filter((b) => !inside(b, now)).map((b) => bar(b, hot.includes(name(b)) ? tone : undefined)) }],
    sheet: { head: ['Routes in the table now'], rows: given.map((_, i) => ({ cells: [now[i] ? name(now[i]) : ''], now: !!now[i] && hot.includes(name(now[i])) })) },
  })
  const steps: Step[] = [{ title: `${given.length} routes`, text: 'Two neighbours of one size can become one route. But the joined block must be a real block too.', pic: pic() }]
  const refused = new Set<string>()
  for (;;) {
    const inner = now.findIndex((b, i) => now.some((c, j) => i !== j && c.length <= b.length && holds(c, b.first) && (c.length < b.length || j < i)))
    if (inner >= 0) {
      const b = now[inner]
      now = now.filter((_, i) => i !== inner)
      dropped.add(name(b))
      steps.push({ title: `${label(b)} is not needed`, text: `${name(b)} lies inside a larger block that is already here.`, pic: pic() })
      continue
    }
    const pairs = now.slice(1).map((b, i) => [now[i], b] as const).filter(([a, b]) => a.length === b.length && at(a).to === b.first).sort((p, q) => q[0].length - p[0].length)
    const good = pairs.find(([a]) => a.first % (2 * blockSize(a)) === 0)
    const bad = pairs.find(([a]) => a.first % (2 * blockSize(a)) !== 0 && !refused.has(name(a)))
    if (good) {
      const [a, b] = good
      const both = { first: a.first, length: a.length - 1 }
      now = now.flatMap((x) => (x === a ? [both] : x === b ? [] : [x]))
      steps.push({ title: `${label(a)} and ${label(b)} join`, text: `${name(a)} is a multiple of the double size, ${n(2 * blockSize(a))}. The two differ only in bit ${a.length}, so ${name(both)} holds exactly both.`, pic: pic([name(both)], 'now') })
    } else if (bad) {
      refused.add(name(bad[0]))
      steps.push({ title: `${label(bad[0])} and ${label(bad[1])} do not join`, text: `They are neighbours of one size. But a block of ${n(2 * blockSize(bad[0]))} cannot start at ${showIp(bad[0].first)}: this is no multiple of ${n(2 * blockSize(bad[0]))}.`, pic: pic(bad.map(name), 'bad') })
    } else break
  }
  steps.push({ title: now.length === 1 ? 'One route is left' : `${now.length} routes are left`, text: 'No pair is left that makes a real block. Fewer routes cannot hold exactly these addresses.', result: now.map(name).join(', '), pic: pic(now.map(name), 'done') })
  return lesson('Joining routes', steps)
}

/** "10.1.1.0/24 R1" per line; "default R3" is 0.0.0.0/0. */
export function readRoutes(lines: string): Route[] {
  const routes = lines.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [to, hop, ...rest] = l.split(/\s+/)
    if (!hop || rest.length || hop.length > 6) throw new Error('Write one route on each line: a block and a next hop, such as 10.1.1.0/24 R1.')
    return { block: to.toLowerCase() === 'default' ? { first: 0, length: 0 } : parseBlock(to), hop }
  })
  if (routes.length < 2 || routes.length > 7) throw new Error('Give 2 to 7 routes.')
  if (new Set(routes.map((r) => showBlock(r.block))).size < routes.length) throw new Error('Two routes have the same block.')
  return routes
}

/** Longest prefix match, seen as bars over the line of addresses; then what each route really owns. */
export function routeLesson(routes: Route[], address: string): NetLesson {
  const a = parseIp(address)
  const long = [...routes].sort((x, y) => y.block.length - x.block.length)
  const { winner } = lookUp(long, a)
  const real = long.filter((r) => r.block.length > 0)
  const W = around(real.map((r) => r.block))
  // Every stretch between two borders gets the same width, or a /27 inside a /16 could not be seen.
  const top = 2 ** 32
  const borders = [...new Set([...(long.length > real.length ? [Math.max(0, W.first - 1), Math.min(top, W.first + blockSize(W) + 1)] : []), ...real.flatMap((r) => [r.block.first, at(r.block).to])])].sort((x, y) => x - y)
  const spot = (x: number) => borders.indexOf(x)
  const max = borders.length - 1
  const inside = borders.slice(1).findIndex((b, i) => a >= borders[i] && a < b)
  const pointer = { at: inside >= 0 ? inside + 0.14 : a < borders[0] ? 0.25 : max - 0.25, label: address }
  const name = (r: Route) => (r.block.length ? showBlock(r.block) : 'default')
  const bar = (r: Route, i: number, tone: Tone | undefined): { name: string; bars: Bar[] } => ({ name: `${r.hop} /${r.block.length}`, bars: [{ id: `r${i}`, from: r.block.length ? spot(r.block.first) : 0, to: r.block.length ? spot(at(r.block).to) : max, label: '', tag: '', tone }] })
  const owner = borders.slice(1).map((_, i) => lookUp(long, borders[i]).winner)
  const own = long.map((r, i) => (r.block.length ? borders.slice(1).reduce((s, b, j) => s + (owner[j] === i ? b - borders[j] : 0), 0) : null))
  const seen: Bar[] = []
  owner.forEach((o, i) => {
    const last = seen.at(-1)
    if (o < 0) return
    if (last && last.label === long[o].hop && last.to === i) last.to = i + 1
    else seen.push({ id: `o${i}`, from: i, to: i + 1, label: long[o].hop, tag: '', tone: undefined })
  })
  const pic = (upto: number, end = false): Shown => ({
    kind: 'bars', max, ticks: [],
    rows: [...long.map((r, i) => bar(r, i, i > upto ? undefined : i === winner ? 'done' : i === upto ? 'now' : 'seen')), { name: 'Goes to', bars: end ? seen : [] }],
    pointer: upto >= 0 ? pointer : undefined,
    sheet: { head: ['Route', 'To', 'Holds it?', 'Owns'], rows: long.map((r, i) => ({ cells: [name(r), r.hop, i > upto ? '' : holds(r.block, a) ? 'yes' : 'no', end ? (own[i] === null ? 'the rest' : n(own[i]!)) : ''], now: i === upto && !end })) },
  })
  const steps: Step[] = [{ title: 'Sort by length, longest on top', text: 'Each route is a bar over the addresses it holds. The widths are not to scale. Two bars are nested or apart, never half over each other.', pic: pic(-1) }]
  for (let i = 0; i <= (winner < 0 ? long.length - 1 : winner); i++) {
    const r = long[i], yes = holds(r.block, a)
    const range = r.block.length ? `${showIp(r.block.first)} to ${showIp(at(r.block).to - 1)}` : 'every address'
    steps.push({ title: `/${r.block.length}: ${yes ? 'yes' : 'no'}`, text: yes ? `${name(r)} holds ${range}. This is the longest route that matches, so stop here.` : `${name(r)} holds ${range}. ${address} is not among them.`, result: yes ? `forward to ${r.hop}` : undefined, pic: pic(i) })
  }
  if (winner < 0) steps.push({ title: 'No route matches', text: 'There is no default route, so the router drops the packet and sends ICMP type 3, network unreachable.', result: 'dropped', pic: pic(long.length - 1) })
  steps.push({ title: 'Look from above', text: 'At each place only the topmost bar counts. So a route owns its block without the longer blocks inside it.', result: winner < 0 ? undefined : `${address} goes to ${long[winner].hop}`, pic: pic(winner < 0 ? long.length - 1 : winner, true) })
  return lesson('Longest prefix match', steps)
}

/** A range of addresses as the fewest blocks. */
export function rangeLesson(first: string, last: string): NetLesson {
  const [a, z] = [parseIp(first), parseIp(last)]
  if (z < a) throw new Error('The last address must not come before the first.')
  const blocks = cover(a, z)
  const W = around(blocks), max = blockSize(W)
  if (max > 4096 * 256 || blocks.length > 9) throw new Error('Choose a shorter range, or one that starts at a rounder address.')
  const eighth = Math.max(1, max / 8)
  const pic = (upto: number, end = false): Shown => ({
    kind: 'bars', max, ticks: ticksOf(W.first, max, eighth, 32 - Math.log2(eighth)),
    rows: [{ name: 'Range', bars: [{ id: 'range', from: a - W.first, to: z + 1 - W.first, label: count(z - a + 1, 'address').replace('addresss', 'addresses'), tag: '', tone: 'seen' }] }, { name: 'Blocks', bars: blocks.slice(0, upto).map((b, i) => ({ id: showBlock(b), from: b.first - W.first, to: at(b).to - W.first, label: `/${b.length}`, tag: '', tone: end ? 'done' : i === upto - 1 ? 'now' : undefined })) }],
    sheet: { head: ['Block', 'Addresses'], rows: blocks.slice(0, upto).map((b, i) => ({ cells: [showBlock(b), n(blockSize(b))], now: !end && i === upto - 1 })) },
  })
  return lesson('A range as blocks', [
    { title: 'Start at the first address', text: 'Take the largest block that may start here and does not go past the end. Then do the same again behind it.', pic: pic(0) },
    ...blocks.map((b, i): Step => {
      const wall = b.length > 0 && b.first % (2 * blockSize(b)) !== 0
      return { title: `Take ${showBlock(b)}`, text: wall ? `A block of ${n(2 * blockSize(b))} may not start here: ${showIp(b.first)} is no multiple of it.` : `A block of ${n(2 * blockSize(b))} could start here, but it would go past ${showIp(z)}.`, pic: pic(i + 1) }
    }),
    { title: blocks.length === 1 ? 'One block is enough' : `${blocks.length} blocks`, text: blocks.length === 1 ? 'The number of addresses is a power of two and the range starts at a multiple of it.' : 'A range is a single block only when its size is a power of two and it starts at a multiple of that size.', result: count(blocks.length, 'prefix').replace('prefixs', 'prefixes'), pic: pic(blocks.length, true) },
  ])
}

/* ── The ruler: cutting and joining a datagram ── */

/** At most this many pieces can be read off a phone. */
export const PIECES = 12
const LETTERS = 'ABCDEFGHIJKL'

function pieceBars(ps: Piece[], tone: (i: number) => Tone | undefined): Bar[] {
  return ps.map((p, i) => ({ id: `p${p.start}`, from: p.start, to: p.start + p.data, label: n(p.data), tag: LETTERS[i], tone: tone(i) }))
}
/** The first byte of the pieces, of every second or third one when they are many. */
const startTicks = (ps: Piece[]) => ps.filter((_, i) => i % Math.ceil(ps.length / 4) === 0).map((p) => ({ at: p.start, label: n(p.start) }))
const sheetOf = (ps: Piece[], from: number): Sheet => ({
  head: ['Piece', 'Total length', 'MF', 'Offset'],
  rows: ps.map((p, i) => ({ cells: [LETTERS[i], n(pieceTotal(p)), p.more ? '1' : '0', n(pieceOffset(p))], now: i >= from })),
})

/** Cuts a datagram for each link of a path. */
export function cutLesson(total: number, mtus: number[], header = 20): NetLesson {
  if (!Number.isInteger(total) || total <= header || total > 65535) throw new Error(`Choose a datagram of ${header + 1} to 65,535 bytes.`)
  const data = total - header
  const whole: Piece = { start: 0, data, more: false, header }
  const names = ['Datagram', ...mtus.map((m, i) => `${mtus.length > 1 ? `Link ${i + 1}, ` : ''}MTU ${n(m)}`)]
  const done: Piece[][] = [[whole]]
  const ticks = startTicks(fragment(whole, mtus[0]))
  const pic = (sheetFrom: number, now: Piece[] = [], from = 0): Shown => {
    const rows = [...done, ...(now.length ? [now] : [])]
    return { kind: 'bars', max: data, ticks, rows: names.map((name, r) => ({ name, bars: rows[r] ? pieceBars(rows[r], (i) => (r === 0 ? 'seen' : r === rows.length - 1 && now.length && i >= from ? 'now' : undefined)) : [] })), sheet: rows.length > 1 ? sheetOf(rows.at(-1)!, sheetFrom) : { head: sheetOf([], 0).head, rows: [] } }
  }
  const steps: Step[] = [{ title: `${n(total)} bytes: ${header} of header, ${n(data)} of data`, text: 'Only the data is cut. Each piece gets a header of its own.', pic: pic(0) }]
  mtus.forEach((mtu, l) => {
    const before = done.at(-1)!
    const room = mtu - header, step = Math.floor(room / 8) * 8
    const after = before.map((p) => fragment(p, mtu))
    if (after.flat().length > PIECES) throw new Error(`That makes ${after.flat().length} pieces; choose numbers that make at most ${PIECES}.`)
    const cuts = after.some((x) => x.length > 1)
    steps.push({ title: cuts ? `Room for ${n(step)} bytes in each piece` : 'Everything fits', text: cuts ? `${n(mtu)} − ${header} = ${n(room)}. ${room % 8 ? `The offset counts in steps of 8 bytes, so go down to a multiple of 8: ${n(step)}.` : 'This is a multiple of 8 already.'}${l ? ' Each piece that arrives is cut alone.' : ''}` : `No piece is longer than ${n(mtu)} bytes, so this router cuts nothing.`, pic: pic(99) })
    const now: Piece[] = []
    if (l === 0 && cuts) {
      const ps = after[0]
      // The first two and the last piece one by one, equal ones between them together.
      const stops = ps.length <= 5 ? ps.map((_, i) => i + 1) : [1, 2, ps.length - 1, ps.length]
      for (const stop of stops) {
        const from = now.length, p = ps[stop - 1], last = stop === ps.length
        now.push(...ps.slice(from, stop))
        steps.push({
          title: last ? `Last piece: ${n(p.data)} bytes` : stop - from > 1 ? `Pieces ${from + 1} to ${stop}: the same again` : `Piece ${stop}: ${n(p.data)} bytes`,
          text: last ? `What is left. It starts at byte ${n(p.start)}: ${n(p.start)} / 8 = ${n(pieceOffset(p))}. Nothing follows, so MF is 0.` : `It starts at byte ${n(p.start)}: ${n(p.start)} / 8 = ${n(pieceOffset(p))}. More pieces follow, so MF is 1.`,
          pic: pic(from, [...now], from),
        })
      }
    } else if (cuts) {
      before.forEach((p, i) => {
        const from = now.length, mine = after[i]
        now.push(...mine)
        const end = mine.at(-1)!
        steps.push({ title: `${n(p.data)} bytes become ${mine.length === 1 ? 'one piece' : `${mine.length} pieces`}`, text: mine.length === 1 ? 'It fits, so it goes on as it is.' : `The offsets still count from the first datagram. ${end.more ? 'The last cut here keeps MF = 1, because the piece it came from was not the last.' : 'This was the last piece, so only its last cut has MF = 0.'}`, pic: pic(from, [...now], from) })
      })
    }
    done.push(after.flat())
  })
  const end = done.at(-1)!, extra = (end.length - 1) * header
  const last = end.at(-1)!
  steps.push({ title: 'Check the sum', text: end.length > 1 ? `Last offset × 8 + its data: ${n(last.start)} + ${n(last.data)} = ${n(data)}. The extra headers cost ${n(extra)} bytes.` : 'One datagram, as it was sent.', result: count(end.length, 'fragment'), pic: pic(99) })
  return lesson('Cutting a datagram', steps)
}

/** Pieces reach the target out of order; one may be missing. */
export function joinPiecesLesson(total: number, mtu: number, lost: boolean, header = 20): NetLesson {
  const data = total - header
  const ps = fragment({ start: 0, data, more: false, header }, mtu)
  if (ps.length < 3 || ps.length > 8) throw new Error('Choose numbers that make 3 to 8 pieces.')
  // The last comes first, then the even places, then the odd ones: early pieces overtake each other.
  const rest = ps.slice(0, -1)
  const order = [ps.at(-1)!, ...rest.filter((_, i) => i % 2 === 1), ...rest.filter((_, i) => i % 2 === 0)]
  const come = lost ? order.filter((p) => p !== ps[1]) : order
  const ticks = startTicks(ps)
  const pic = (here: Piece[], tone: (p: Piece) => Tone | undefined, gone = false): Shown => ({
    kind: 'bars', max: data, ticks,
    rows: [{ name: 'Sent', bars: pieceBars(ps, () => 'seen') }, { name: 'At the target', bars: [
      ...reassembly(here).holes.filter(() => !gone).map(([from, to]) => ({ id: `hole${from}`, from, to, label: 'hole', tag: '', tone: 'gone' as const })),
      ...(gone ? [] : here.map((p) => ({ id: `p${p.start}`, from: p.start, to: p.start + p.data, label: n(p.data), tag: LETTERS[ps.indexOf(p)], tone: tone(p) }))),
    ] }],
    sheet: { head: ['Arrived', 'MF', 'Offset', 'Bytes'], rows: here.map((p) => ({ cells: [LETTERS[ps.indexOf(p)], p.more ? '1' : '0', n(pieceOffset(p)), `${n(p.start)} to ${n(p.start + p.data - 1)}`], now: tone(p) === 'now' })) },
  })
  const steps: Step[] = [{ title: 'The pieces take different roads', text: 'No router waits for the others, so they may arrive in any order. The target puts together what has the same source, target, protocol and identification.', pic: pic([], () => undefined) }]
  come.forEach((p, i) => {
    const here = come.slice(0, i + 1), { holes, complete } = reassembly(here)
    const place = `Offset ${n(pieceOffset(p))} × 8 = ${n(p.start)}: that is its place.`
    steps.push({ title: `${LETTERS[ps.indexOf(p)]} arrives`, text: `${place} ${p.more ? '' : `MF is 0, so the data ends here: ${n(p.start)} + ${n(p.data)} = ${n(data)} bytes in all. `}${complete ? 'No hole is left.' : `${count(holes.length, 'hole')} left.`}`, pic: pic(here, (x) => (x === p ? 'now' : undefined)) })
  })
  if (lost) steps.push({ title: 'The timer runs out', text: `${LETTERS[1]} was lost. The target cannot ask for it, so it throws the others away and sends ICMP type 11, code 1. Only TCP, at the source, sends the data again: all of it.`, result: 'the whole datagram is lost', pic: pic(come, () => 'bad', false) })
  else steps.push({ title: 'The datagram is whole', text: 'Only the target did this. The routers on the way passed each piece on and kept nothing.', result: `${n(data)} bytes go up to TCP or UDP`, pic: pic(come, () => 'done') })
  return lesson('Putting the pieces together', steps)
}
