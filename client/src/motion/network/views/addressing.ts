/* The figures of chapter 6, IP addressing (docs/ui/network-figures.md). The pictures are made in ../ip/. */
import { view, type Task, type Views } from '../../compiler/view.ts'
import { alignLesson, joinLesson, maskLesson, rangeLesson, readNeeds, readRoutes, routeLesson, sameLesson, shareLesson } from '../ip/addressing.ts'
import { deviceLesson, handsLesson, hopsLesson, needLesson, patternsLesson, toBitsLesson, writeLesson, type Hand, type Setup } from '../ip/making.ts'
import { classLesson, drawingLesson, frontLesson, masksLesson, specialLesson, splitLesson, uniqueLesson, type Drawing } from '../ip/spaces.ts'
import { broadcastOf, lookUp, networkOf, parseIp, showIp, usableHosts } from '../rules/ip.ts'

const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean)
const tidy = (s: string | undefined) => (s ?? '').replace(/[\s,]/g, '')
/** The same address, however it is typed; anything else is just a wrong answer. */
const sameIp = (typed: string | undefined, right: number) => {
  try {
    return parseIp(tidy(typed)) === right
  } catch {
    return false
  }
}
const number = (key: string, label: string, min: number, max: number, value: number) => ({ kind: 'number' as const, key, label, min, max, value })

/** One address and its mask: the reader works out the block. */
function blockTask({ address, length }: { address: string; length: number }): Task {
  const a = parseIp(address)
  const [first, last, hosts] = [networkOf(a, length), broadcastOf(a, length), usableHosts(length)]
  return {
    ask: `A host has the address ${address}/${length}. Work out its network.`,
    clue: `The block has 2^${32 - length} addresses and starts at a multiple of that.`,
    gaps: [{ key: 'first', label: 'Network address', max: 15 }, { key: 'last', label: 'Broadcast address', max: 15 }, { key: 'hosts', label: 'Hosts', max: 12 }],
    answer: { first: showIp(first), last: showIp(last), hosts: String(hosts) },
    check: (given) => {
      const show = maskLesson(address, length)
      if (!sameIp(given.first, first)) return { ok: false, say: 'The network address is not right. Clear all host bits.', show }
      if (!sameIp(given.last, last)) return { ok: false, say: 'The network address is right, the broadcast address is not. Set all host bits.', show }
      if (tidy(given.hosts) !== String(hosts)) return { ok: false, say: tidy(given.hosts) === String(hosts + 2) ? 'Two of these addresses are not for hosts: the first and the last.' : `${32 - length} host bits. Count again.`, show }
      return { ok: true, say: `Right: ${showIp(first)} to ${showIp(last)}, ${hosts.toLocaleString('en-US')} hosts.` }
    },
  }
}

/** A table and some addresses: the reader forwards each one. */
function forwardTask({ table, addresses }: { table: string[]; addresses: string[] }): Task {
  const routes = readRoutes(table.join('\n'))
  const hops = [...new Set(routes.map((r) => r.hop)), 'dropped']
  const to = addresses.map((x) => routes[lookUp(routes, parseIp(x)).winner]?.hop ?? 'dropped')
  return {
    ask: 'Forward every packet.',
    lines: table,
    clue: 'Try the longest prefix first.',
    gaps: addresses.map((x, i) => ({ key: `a${i}`, label: x, options: hops })),
    answer: Object.fromEntries(to.map((h, i) => [`a${i}`, h])),
    check: (given) => {
      const wrong = to.findIndex((h, i) => given[`a${i}`] !== h)
      return wrong < 0 ? { ok: true, say: 'Every packet leaves the right way.' } : { ok: false, say: `Look again at ${addresses[wrong]}.`, show: routeLesson(routes, addresses[wrong]) }
    },
  }
}

const SETUPS: Record<Setup, string> = { dhcp: 'By DHCP', hand: 'By hand', mask: 'Wrong mask', gateway: 'Wrong gateway', twice: 'Address used twice' }

/** Dotted decimal by hand: a number from its bits and bits from a number. */
function octetTask({ bits, value }: { bits: string; value: number }): Task {
  const number = String(parseInt(bits, 2)), back = value.toString(2).padStart(8, '0')
  return {
    ask: 'Write one as a number and the other as 8 bits.',
    clue: 'The places are worth 128, 64, 32, 16, 8, 4, 2 and 1.',
    gaps: [{ key: 'number', label: bits, max: 3 }, { key: 'bits', label: String(value), max: 8 }],
    answer: { number, bits: back },
    check: (given) => {
      if (tidy(given.number) !== number) return { ok: false, say: `${bits} is another number. See which places make it.`, show: toBitsLesson(Number(number)) }
      if (tidy(given.bits).padStart(8, '0') !== back) return { ok: false, say: `${value} has other bits. Take the largest place that fits, again and again.`, show: toBitsLesson(value) }
      return { ok: true, say: `Right: ${bits} = ${number} and ${value} = ${back}.` }
    },
  }
}

export const views: Views = {
  write: view<{ tries: string[]; octet: number }>({
    controls: (d) => [{ kind: 'text', key: 'address', label: 'Address', tries: d.tries, max: 15 }, number('octet', 'Octet to add up', 1, 4, d.octet)],
    make: (_, i) => writeLesson(i.address, Number(i.octet) - 1),
  }),
  bits: view<{ value: number }>({
    controls: (d) => [number('value', 'Number', 0, 255, d.value)],
    make: (_, i) => toBitsLesson(Number(i.value)),
  }),
  octet: view<{ bits: string; value: number }>({ task: octetTask }),
  patterns: view<{ bits: number }>({
    controls: (d) => [number('bits', 'Host bits', 2, 4, d.bits)],
    make: (_, i) => patternsLesson(Number(i.bits)),
  }),
  need: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'hosts', label: 'Hosts', tries: d.tries, max: 6 }],
    make: (_, i) => needLesson(Number(tidy(i.hosts))),
  }),
  hands: view<{ ways: { name: string; hands: Hand[] }[] }>({
    controls: (d) => (d.ways.length > 1 ? [{ kind: 'choice', key: 'way', label: 'For', options: d.ways.map((w, i) => [String(i), w.name]) }] : []),
    make: (d, i) => handsLesson(d.ways[Number(i.way ?? 0)].hands),
  }),
  device: view<{ setups: Setup[] }>({
    controls: (d) => (d.setups.length > 1 ? [{ kind: 'choice', key: 'setup', label: 'Case', options: d.setups.map((s) => [s, SETUPS[s]]) }] : []),
    make: (d, i) => deviceLesson((i.setup as Setup) ?? d.setups[0]),
  }),
  class: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'address', label: 'Address', tries: d.tries, max: 15 }],
    make: (_, i) => classLesson(i.address),
  }),
  special: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'address', label: 'Address', tries: d.tries, max: 15 }],
    make: (_, i) => specialLesson(i.address),
  }),
  unique: view<{ bits: number; rates: number[] }>({
    controls: (d) => [number('bits', 'Bits in the number', 44, 64, d.bits), { kind: 'choice', key: 'rate', label: 'Numbers a second', options: d.rates.map((r) => [String(r), r.toLocaleString('en-US')]) }],
    make: (_, i) => uniqueLesson(Number(i.bits), Number(i.rate)),
  }),
  mask: view<{ tries: string[]; length: number }>({
    controls: (d) => [{ kind: 'text', key: 'address', label: 'Address', tries: d.tries, max: 15 }, number('length', 'Mask edge after bit', 1, 30, d.length)],
    make: (_, i) => maskLesson(i.address, Number(i.length)),
  }),
  block: view<{ address: string; length: number }>({ task: blockTask }),
  split: view<{ whole: string; most: number; borrow: number }>({
    controls: (d) => [number('borrow', 'Bits borrowed', 1, d.most, d.borrow)],
    make: (d, i) => splitLesson(d.whole, d.most)(Number(i.borrow)),
  }),
  same: view<{ pairs: string[]; length: number }>({
    controls: (d) => [{ kind: 'text', key: 'pair', label: 'Two addresses', tries: d.pairs, max: 33 }, number('length', 'Mask edge after bit', 1, 30, d.length)],
    make: (_, i) => {
      const two = i.pair.split(/[\s,]+/).filter(Boolean)
      if (two.length !== 2) throw new Error('Write two addresses with a space between them.')
      return sameLesson(two[0], two[1], Number(i.length))
    },
  }),
  masks: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'address', label: 'Broadcast address', tries: d.tries, max: 15 }],
    make: (_, i) => masksLesson(i.address),
  }),
  drawing: view<Drawing>({ make: (d) => drawingLesson(d) }),
  share: view<{ whole: string; needs: string[] }>({
    controls: (d) => [
      { kind: 'choice', key: 'order', label: 'Place first', options: [['largest', 'the largest'], ['smallest', 'the smallest']] },
      { kind: 'lines', key: 'needs', label: 'Subnets and hosts', tries: [{ name: 'Our plan', lines: d.needs }], max: 120 },
    ],
    make: (d, i) => shareLesson(d.whole, readNeeds(i.needs), i.order === 'smallest' ? 'smallest' : 'largest'),
  }),
  front: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'ends', label: 'First and last address', tries: d.tries, max: 33 }],
    make: (_, i) => {
      const two = i.ends.split(/[\s,]+/).filter(Boolean)
      if (two.length !== 2) throw new Error('Write the first and the last address with a space between them.')
      return frontLesson(two[0], two[1])
    },
  }),
  range: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'ends', label: 'First and last address', tries: d.tries, max: 33 }],
    make: (_, i) => {
      const two = i.ends.split(/[\s,]+/).filter(Boolean)
      if (two.length !== 2) throw new Error('Write the first and the last address with a space between them.')
      return rangeLesson(two[0], two[1])
    },
  }),
  align: view<{ provider: string; tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'block', label: 'Block asked for', tries: d.tries, max: 18 }],
    make: (d, i) => alignLesson(d.provider, i.block),
  }),
  join: view<{ tries: { name: string; lines: string[] }[] }>({
    controls: (d) => [{ kind: 'lines', key: 'blocks', label: 'Blocks, one on each line', tries: d.tries, max: 170 }],
    make: (_, i) => joinLesson(lines(i.blocks)),
  }),
  hops: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'to', label: 'Packet for', options: [['server', 'the web server'], ['resolver', 'the DNS server']] }],
    make: (_, i) => hopsLesson(i.to === 'resolver' ? 'resolver' : 'server'),
  }),
  route: view<{ addresses: string[]; table: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'address', label: 'Packet for', tries: d.addresses, max: 15 }, { kind: 'lines', key: 'table', label: 'Forwarding table', tries: [{ name: 'Our table', lines: d.table }], max: 220 }],
    make: (_, i) => routeLesson(readRoutes(i.table), i.address),
  }),
  forward: view<{ table: string[]; addresses: string[] }>({ task: forwardTask }),
}
