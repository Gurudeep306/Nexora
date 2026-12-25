/* The figures of chapter 8, Inside an IP packet (docs/ui/network-figures.md). The pictures are made in ../ip/. */
import { view, type Control, type Task, type Views } from '../../compiler/view.ts'
import { cutLesson, joinPiecesLesson } from '../ip/addressing.ts'
import { changeLesson, checksumLesson, fieldsLesson, loopLesson, optionsLesson, promiseLesson, type Box } from '../ip/header.ts'
import { costLesson, countLesson, readLesson } from '../ip/pieces.ts'
import { groupLesson, headersLesson, overheadLesson, shortLesson, tunnelLesson } from '../ip/six.ts'
import { arpLesson, dhcpLesson, hopAddressLesson, leaseLesson, natLesson, pathMtuLesson, tracerouteLesson, troubleLesson, type Trip } from '../ip/support.ts'
import { fragment, pieceOffset, pieceTotal } from '../rules/ip.ts'
import type { Trouble } from '../rules/support.ts'
import type { Name } from '../world.ts'

const number = (key: string, label: string, min: number, max: number, value: number): Control => ({ kind: 'number', key, label, min, max, value })
const text = (key: string, label: string, tries: string[], max: number): Control => ({ kind: 'text', key, label, tries, max })
const choice = (key: string, label: string, options: [string, string][]): Control => ({ kind: 'choice', key, label, options })
const tidy = (s: string | undefined) => (s ?? '').replace(/[\s,]/g, '')
const numbers = (line: string) => line.trim().split(/[^\d]+/).filter(Boolean).map(Number)

const BOXES: Record<Box, string> = { router: 'a router', nat: 'a router with NAT', narrow: 'a router before a narrow link', switch: 'a switch' }
const TROUBLES: Record<Trouble | 'tcp', string> = { 'port closed': 'UDP port closed', tcp: 'TCP port closed', ttl: 'TTL at 0', 'no route': 'no route', 'host silent': 'host is off', 'too big': 'too long, DF set', 'piece missing': 'a piece is missing' }

/** The reader fills in the fields of one piece. */
function pieceTask({ total, mtu, piece }: { total: number; mtu: number; piece: number }): Task {
  const p = fragment({ start: 0, data: total - 20, more: false, header: 20 }, mtu)[piece - 1]
  const answer = { total: String(pieceTotal(p)), more: p.more ? '1' : '0', offset: String(pieceOffset(p)) }
  return {
    ask: `A packet of ${total.toLocaleString('en-US')} bytes (header 20) meets an MTU of ${mtu.toLocaleString('en-US')}. Fill in the header of piece ${piece}.`,
    clue: 'How much data fits in a piece, as a multiple of 8?',
    gaps: [{ key: 'total', label: 'Total length', max: 5 }, { key: 'more', label: 'MF', options: ['0', '1'] }, { key: 'offset', label: 'Offset', max: 5 }],
    answer,
    check: (given) => {
      const wrong = (Object.keys(answer) as (keyof typeof answer)[]).find((k) => tidy(given[k]) !== answer[k])
      if (!wrong) return { ok: true, say: `Right: ${answer.total} bytes, MF ${answer.more}, offset ${answer.offset}.` }
      const say = wrong === 'offset' && tidy(given.offset) === String(p.start) ? 'That is the first byte. The field holds it divided by 8.' : wrong === 'total' && tidy(given.total) === String(p.data) ? 'That is the data alone. Total length counts the header too.' : { total: 'The total length is not right.', more: 'Do more pieces follow this one?', offset: 'The offset is not right: count the data before this piece.' }[wrong]
      return { ok: false, say, show: cutLesson(total, [mtu]) }
    },
  }
}

export const views: Views = {
  fields: view<{ total: number }>({
    controls: (d) => [text('total', 'Packet, bytes', [String(d.total), '140', '46'], 5), choice('protocol', 'It carries', [['6', 'TCP'], ['17', 'UDP'], ['1', 'ICMP'], ['89', 'OSPF']])],
    make: (_, i) => {
      const total = Number(tidy(i.total))
      if (!Number.isInteger(total) || total < 21 || total > 65535) throw new Error('Choose 21 to 65,535 bytes.')
      return fieldsLesson(total, Number(i.protocol))
    },
  }),
  options: view<{ routers: number }>({ controls: (d) => [number('routers', 'Routers on the way', 1, 14, d.routers)], make: (_, i) => optionsLesson(Number(i.routers)) }),
  checksum: view<{ ttl: number; total: number }>({ controls: (d) => [number('ttl', 'TTL', 2, 255, d.ttl)], make: (d, i) => checksumLesson(Number(i.ttl), d.total) }),
  loop: view<{ ttl: number }>({ controls: (d) => [choice('counts', 'Header', [['yes', 'with TTL'], ['no', 'without TTL']]), number('ttl', 'TTL at the start', 1, 10, d.ttl)], make: (_, i) => loopLesson(Number(i.ttl), i.counts === 'yes') }),
  change: view<{ boxes: Box[] }>({ controls: (d) => (d.boxes.length > 1 ? [choice('box', 'It meets', d.boxes.map((b) => [b, BOXES[b]]))] : []), make: (d, i) => changeLesson((i.box as Box) ?? d.boxes[0]) }),
  promise: view({ make: () => promiseLesson() }),
  count: view<{ total: string[]; mtu: number[] }>({
    controls: (d) => [text('total', 'Packet, bytes', d.total, 5), text('mtu', 'MTU', d.mtu.map(String), 5)],
    make: (_, i) => countLesson(Number(tidy(i.total)), Number(tidy(i.mtu))),
  }),
  cut: view<{ sizes: string[] }>({
    controls: (d) => [text('sizes', 'Packet, then the MTU of each link', d.sizes, 24)],
    make: (_, i) => {
      const [total, ...mtus] = numbers(i.sizes)
      if (!mtus.length || mtus.length > 3) throw new Error('Write the size of the packet and then one to three MTUs.')
      return cutLesson(total, mtus)
    },
  }),
  piece: view<{ total: number; mtu: number; piece: number }>({ task: pieceTask }),
  read: view<{ hlen: number; total: number; offset: number; more: boolean }>({
    controls: (d) => [text('fields', 'HLEN, total length, MF, offset', [`${d.hlen} ${d.total} ${d.more ? 1 : 0} ${d.offset}`, '5 1500 1 185', '5 1500 1 0'], 22)],
    make: (_, i) => {
      const [hlen, total, more, offset, ...rest] = numbers(i.fields)
      if (offset === undefined || rest.length || more > 1) throw new Error('Write four numbers: HLEN, total length, MF (0 or 1) and offset.')
      return readLesson(hlen, total, offset, more === 1)
    },
  }),
  gather: view<{ total: number; mtu: number }>({ controls: () => [choice('lost', 'On the way', [['no', 'all arrive'], ['yes', 'one is lost']])], make: (d, i) => joinPiecesLesson(d.total, d.mtu, i.lost === 'yes') }),
  cost: view<{ app: number; mtu: number; kbps: number }>({ controls: (d) => [text('app', 'Data in a message, bytes', [String(d.app), '40', '300'], 4)], make: (d, i) => costLesson(Number(tidy(i.app)), d.mtu, d.kbps) }),
  arp: view<{ known?: boolean }>({
    controls: () => [choice('target', 'Packet for', [['server', 'the web server'], ['printer', 'the printer']]), choice('known', 'ARP table', [['no', 'empty'], ['yes', 'has the pair']])],
    make: (_, i) => arpLesson(i.target === 'printer' ? 'printer' : 'server', i.known === 'yes'),
  }),
  near: view({ make: () => arpLesson('printer', false) }),
  known: view({ make: () => arpLesson('server', true) }),
  hops: view<{ trips?: Trip[] }>({ controls: (d) => ((d.trips?.length ?? 0) > 1 ? [choice('trip', 'The way', d.trips!.map((t) => [t, { ask: 'web server to DNS', back: 'and back', near: 'laptop to printer' }[t]]))] : []), make: (d, i) => hopAddressLesson((i.trip as Trip) ?? d.trips?.[0]) }),
  dhcp: view<{ two?: boolean; flag?: boolean }>({
    controls: (d) => (d.two || d.flag ? [] : [choice('servers', 'On this link', [['one', 'one DHCP server'], ['two', 'two DHCP servers']])]),
    make: (d, i) => dhcpLesson(!!d.two || i.servers === 'two', !!d.flag),
  }),
  lease: view<{ hours: number }>({ controls: (d) => [choice('when', 'The answer comes', [['half', 'at once'], ['late', 'only from another server'], ['never', 'never']]), number('hours', 'Lease, hours', 1, 72, d.hours)], make: (_, i) => leaseLesson(Number(i.hours), i.when as 'half' | 'late' | 'never') }),
  trace: view<{ silent?: Name; target?: 'server' | 'resolver' }>({ controls: (d) => d.silent || d.target ? [] : [choice('carries', 'It sends', [['udp', 'UDP to a closed port'], ['ping', 'ICMP echo']])], make: (d, i) => tracerouteLesson(i.carries === 'ping' ? 'ping' : 'udp', d.silent, d.target) }),
  trouble: view<{ cases: (Trouble | 'tcp')[] }>({ controls: (d) => (d.cases.length > 1 ? [choice('what', 'What goes wrong', d.cases.map((c) => [c, TROUBLES[c]]))] : []), make: (d, i) => troubleLesson((i.what as Trouble | 'tcp') ?? d.cases[0]) }),
  pathmtu: view<{ mtus: string[] }>({
    controls: (d) => [text('mtus', 'MTU of the last two links', d.mtus, 12)],
    make: (_, i) => {
      const m = numbers(i.mtus)
      if (m.length !== 2 || m.some((x) => x < 576 || x > 1500)) throw new Error('Write two sizes from 576 to 1500.')
      return pathMtuLesson(m[0], m[1])
    },
  }),
  nat: view<{ stranger?: boolean; phonePort?: number }>({ make: (d) => natLesson(!!d.stranger, d.phonePort) }),
  six: view<{ tries: string[] }>({ controls: (d) => [text('address', 'IPv6 address', d.tries, 39)], make: (_, i) => shortLesson(i.address) }),
  headers: view({ make: () => headersLesson() }),
  tunnel: view<{ mtu: number }>({ make: (d) => tunnelLesson(d.mtu) }),
  overhead: view<{ data: number }>({ make: (d) => overheadLesson(d.data) }),
  group: view<{ groups: string[]; listeners?: ('laptop' | 'phone' | 'resolver')[] }>({ controls: (d) => [text('group', 'Group', d.groups, 15)], make: (d, i) => groupLesson(i.group, d.listeners) }),
}
