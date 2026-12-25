/* Ethernet and switches, chapter 6: who sees a frame. Domains, a table that learns, counting ports, routers, VLANs, from ../rules/ethernet.ts. */
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { net, type MapNode, type MapPacket, type MapPanel, type Panel, type TablePanel, type Tone } from '../picture.ts'
import { and, count, given } from '../access/say.ts'
import { ALL, crossing, domains, send, switchesNeeded, vlanSend, type Box, type Table, type Vlans, type VlanStep } from '../rules/ethernet.ts'
import { draw, ends, landing, problems as planProblems, type Plan } from './map.ts'

/* --------------------------------------------------------------- domains */

interface Domains {
  boxes: Record<string, { box: Box; at: [number, number] }>
  cables: [string, string][]
  /** The machine the reader swaps for another kind. */
  swap?: string
}
const PART: Record<Box, MapNode['part']> = { host: 'laptop', hub: 'hub', switch: 'switch', router: 'router' }
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const NAME: Record<Box, string> = { host: '', hub: 'Hub', switch: 'Switch', router: 'Router' }
function domainSteps(d: Domains, input: Input) {
  const boxes = Object.fromEntries(Object.entries(d.boxes).map(([id, x]) => [id, id === d.swap && input.box ? { ...x, box: input.box as Box } : x]))
  const r = domains(Object.fromEntries(Object.entries(boxes).map(([id, x]) => [id, x.box])), d.cables)
  const n = net('Who shares what?')
  const sizes = (of: number[]) => of.reduce<Record<number, number>>((a, k) => ({ ...a, [k]: (a[k] ?? 0) + 1 }), {})
  /** `done` domains have their number on each cable; `lit` ones are this step's. */
  const show = (of: number[], done: number[], lit: number[], label: (k: number) => string): Panel[] => [
    {
      id: 'map',
      kind: 'map',
      nodes: Object.entries(boxes).map(([id, x]) => ({ id, part: PART[x.box], name: x.box === 'host' ? id : NAME[x.box], at: x.at })),
      links: d.cables.map(([a, b], i) => ({ a, b, tone: lit.includes(of[i]) ? ('now' as const) : done.includes(of[i]) ? ('seen' as const) : undefined, label: lit.includes(of[i]) || done.includes(of[i]) ? label(of[i]) : undefined })),
    } satisfies MapPanel,
  ]
  const name = (k: number) => String(k + 1)
  const all = [...new Set(r.collision)]
  const size = sizes(r.collision)
  const wide = all.filter((k) => size[k] > 1)
  const single = all.filter((k) => size[k] === 1)
  n.step('Ask two questions', 'Whose signals can collide? And who hears a broadcast? Look at the cables, one after another.', show(r.collision, [], [], name))
  wide.forEach((k, i) => n.step('A hub joins its cables', 'It repeats every signal on all ports. So all its cables together are one collision domain.', show(r.collision, wide.slice(0, i), [k], name)))
  if (single.length) n.step(single.length > 1 ? 'Every other cable stands alone' : 'The other cable stands alone', 'A switch or a router receives the whole frame before it sends it on. So signals never pass through, and each port ends a collision domain.', show(r.collision, wide, single, name), { result: count(r.collisions, 'collision domain') })
  const wider = [...new Set(r.broadcast)]
  wider.forEach((k, i) => n.step(i ? 'Behind the router is the next one' : 'Now a broadcast', i ? 'It has its own broadcasts, which do not come out either.' : wider.length > 1 ? 'Hubs and switches send it to all ports. A router does not: here the broadcast domain ends.' : 'Hubs and switches send it to all ports, so it reaches every cable.', show(r.broadcast, wider.slice(0, i), [k], (x) => ROMAN[x])))
  n.step('Count both', 'A hub ends nothing, a switch ends collision domains, a router ends both.', show(r.broadcast, wider, [], (x) => ROMAN[x]), { result: `${count(r.collisions, 'collision domain')}, ${count(r.broadcasts, 'broadcast domain')}` })
  return n.done()
}

/* ------------------------------------------------------ a table that learns */

interface Learn extends Plan {
  /** From and to; "*" is everybody. */
  frames: [string, string][]
  /** Frames the reader may add at the end. */
  more?: [string, string][]
}
function learn(d: Learn, input: Input) {
  const extra = d.more?.[Number(input.more ?? -1)]
  const frames = extra ? [...d.frames, extra] : d.frames
  const tables: Record<string, Table> = {}
  const many = Object.keys(d.net.bridges).length > 1
  const n = net('A switch learns')
  const rows = (lit?: string): TablePanel => ({
    id: 'table',
    kind: 'table',
    cols: [...(many ? ['Switch'] : []), 'Machine', 'Port'],
    rows: Object.entries(shown).flatMap(([b, t]) => Object.entries(t).map(([h, p]) => ({ id: `${b}${h}`, cells: [...(many ? [b] : []), h, String(p)], tone: lit === `${b}${h}` ? ('now' as const) : undefined }))),
  })
  /** The tables as they are on this step: `send` fills the real ones a frame ahead. */
  const shown: Record<string, Table> = {}
  n.step('The table is empty', 'A new switch knows nobody. It looks at every frame that comes in.', [draw(d), rows()])
  frames.forEach(([from, to], k) => {
    const { log } = send(d.net, tables, from, to)
    let air: MapPacket[] = []
    const label = `${from} to ${to === ALL ? 'all' : to}`
    const start = landing(d, d.net.hosts[from], from)!
    let carried: Record<string, MapPacket> = { [start]: { id: `${k}`, at: start, via: [from] } }
    for (const x of log) {
      ;(shown[x.bridge] ??= {})[from] = x.port
      const came = carried[d.at[d.net.bridges[x.bridge][x.port]] ? d.net.bridges[x.bridge][x.port] : x.bridge]
      const way = [...(came?.via ?? []), ...(came && came.at !== x.bridge ? [came.at as string] : []), x.bridge]
      const copies = x.out.flatMap((q, i): MapPacket[] => {
        const lan = d.net.bridges[x.bridge][q]
        const at = landing(d, lan, x.bridge)
        if (!at) return []
        const goal = to === ALL || at === to || ends(d, lan).some((e) => e.id === to)
        return [{ id: i || !came ? `${k}.${lan}` : came.id, from: i ? came?.id : undefined, at, via: way, name: `${from}→${to === ALL ? 'all' : to}`, tone: goal ? 'now' : 'seen' }]
      })
      air = [...air.filter((p) => p.id !== came?.id), ...copies]
      carried = { ...carried, ...Object.fromEntries(copies.map((c) => [c.at as string, { ...c, via: [] }])) }
      const news = x.learned ? `${from} came in through port ${x.port}: that goes into the table. ` : `${from} is known already. `
      const act = {
        flood: to === ALL ? 'A broadcast goes out through all other ports.' : `${to} is not in the table, so the frame goes out through all other ports.`,
        forward: `${to} is at port ${x.out[0]}, so only that port gets the frame.`,
        drop: `${to} is behind the same port ${x.port}, so it has the frame already. The switch drops it.`,
      }[x.act]
      const who = many ? x.bridge : 'The switch'
      n.step({ flood: `${label}: ${who} floods`, forward: `${label}: ${who} forwards`, drop: `${label}: ${who} drops it` }[x.act].replace(': The', ': the'), news + act, [draw(d, { nodes: { [x.bridge]: 'now' }, packets: air.length ? air : [{ id: `${k}`, at: x.bridge, name: `${from}→${to}`, tone: 'gone' }] }), rows(x.learned ? `${x.bridge}${from}` : undefined)])
    }
  })
  n.step('Learn from the source', 'Decide by the destination: known, unknown, or behind the same port.', [draw(d), rows()], { result: count(Object.values(shown).reduce((a, t) => a + Object.keys(t).length, 0), 'entry', 'entries') })
  return n.done()
}

/* ------------------------------------------------------- counting switches */

function counting(d: { machines: number; ports: number; fixed?: boolean }, input: Input) {
  const [machines, ports] = [given(input, 'machines', d.machines), given(input, 'ports', d.ports)]
  const need = switchesNeeded(machines, ports)
  const free = (k: number) => k * ports - 2 * (k - 1)
  const n = net('How many switches?')
  const show = (k: number): Panel[] => [
    {
      id: 'map',
      kind: 'map',
      nodes: Array.from({ length: need }, (_, i): MapNode => ({ id: `s${i}`, part: 'switch', name: `Switch ${i + 1}`, at: [i % 2, Math.floor(i / 2)], tone: i === k - 1 ? 'now' : i < k ? undefined : 'gone', note: i < k ? `${ports - (k > 1 ? (i === 0 || i === k - 1 ? 1 : 2) : 0)} free` : 'not yet' })),
      links: Array.from({ length: k - 1 }, (_, i) => ({ a: `s${i}`, b: `s${i + 1}`, tone: i === k - 2 ? ('now' as const) : undefined })),
    },
    { id: 'table', kind: 'table', cols: ['Switches', 'Ports', 'In cables', 'Free'], rows: Array.from({ length: k }, (_, i) => ({ id: `r${i}`, cells: [i + 1, (i + 1) * ports, 2 * i, free(i + 1)].map(String), tone: i === k - 1 ? ('now' as const) : undefined })) },
  ]
  for (let k = 1; k <= need; k++) n.step(k === 1 ? 'One switch' : `Add switch ${k}`, k === 1 ? `${ports} ports, and nothing to join yet.` : `It brings ${ports} ports. But the cable to it takes one port at each end, so ${ports - 2} are won.`, show(k), { result: `${free(k)} free, ${machines} needed` })
  n.step(`${need} ${need === 1 ? 'is' : 'are'} enough`, need === 1 ? 'All machines fit on one switch.' : `${need - 1} would have only ${free(need - 1)} free ports.`, show(need), { result: `${need} · ${ports} − 2 · ${need - 1} = ${free(need)} ≥ ${machines}` })
  return n.done()
}

/* ------------------------------------------------------ bridge or router? */

interface Cross {
  path: { id: string; box: Box; mac: string; out?: string }[]
  ip: { from: string; to: string }
}
function cross(d: Cross) {
  const hops = crossing(d.path, d.ip)
  const n = net('What does each box change?')
  const ids = d.path.map((p) => p.id)
  const show = (k: number): Panel[] => {
    const h = hops[k]
    const old = hops[k - 1]
    const cell = (a: string | number, b?: string | number): Tone | undefined => (b !== undefined && a !== b ? 'now' : undefined)
    const row = (id: string, a: string | number, b?: string | number) => ({ id, cells: [id, String(a)], tones: [undefined, cell(a, b)] })
    return [
      { id: 'map', kind: 'map', nodes: d.path.map((p, i) => ({ id: p.id, part: p.box === 'host' ? ('laptop' as const) : PART[p.box], name: p.id, at: [i, 0] as [number, number], tone: i === k && k > 0 ? ('now' as const) : undefined })), links: ids.slice(1).map((b, i) => ({ a: ids[i], b })), packets: [{ id: 'f', at: [ids[k], ids[k + 1], 0.5], via: k ? [ids[k]] : undefined, name: 'frame', tone: 'seen' }] },
      { id: 'table', kind: 'table', cols: ['In the frame', 'Value'], rows: [row('MAC from', h.from, old?.from), row('MAC to', h.to, old?.to), row('IP from', h.ipFrom, old?.ipFrom), row('IP to', h.ipTo, old?.ipTo), row('TTL', h.ttl, old?.ttl)] },
    ]
  }
  hops.forEach((h, k) => {
    const p = d.path[k]
    if (k === 0) n.step(`${p.id} sends`, 'The IP addresses name the two ends of the whole way. The MAC addresses name the two ends of this hop only: the next one is the router.', show(k))
    else if (p.box === 'router') n.step(`${p.id} takes the frame apart`, 'It reads the IP address and looks into its routes. Then it lowers the TTL and writes a new frame for the next hop, with new MAC addresses.', show(k), { result: 'both MAC addresses are new' })
    else n.step(`${p.id} passes it on`, `It reads the MAC address ${h.to}, finds the port, and changes nothing. No machine can tell that it is there.`, show(k), { result: 'nothing has changed' })
  })
  return n.done()
}

/* ----------------------------------------------------------------- VLANs */

interface VlanData extends Vlans {
  at: Record<string, [number, number]>
  /** The frame, or the senders the reader may choose for a broadcast. */
  from: string
  to?: string
  senders?: string[]
}
function vlans(d: VlanData, input: Input) {
  const from = input.from ?? d.from
  const to = d.to ?? ALL
  const v = d.hosts[from].vlan
  const log = vlanSend(d, {}, from, to)
  const n = net('One switch, several networks')
  const hosts = Object.keys(d.hosts)
  const heard = new Set<string>()
  const show = (at: VlanStep | null, packets: MapPacket[]): Panel[] => [
    {
      id: 'map',
      kind: 'map',
      nodes: [...d.switches.map((s): MapNode => ({ id: s, part: 'switch', name: s, at: d.at[s], tone: at?.at === s ? 'now' : undefined })), ...hosts.map((h): MapNode => ({ id: h, part: 'laptop', name: h, at: d.at[h], note: `VLAN ${d.hosts[h].vlan}`, tone: h !== from && !heard.has(h) && at === null && heard.size ? 'gone' : undefined }))],
      links: [...hosts.map((h) => ({ a: h, b: d.hosts[h].on, tone: at && d.hosts[h].vlan !== v ? ('gone' as const) : undefined })), ...d.switches.slice(1).map((s, i) => ({ a: d.switches[i], b: s, label: 'trunk' }))],
      packets,
    },
  ]
  n.step('Every port has a VLAN', `The switch keeps a list: which port belongs to which VLAN. The hosts know nothing about it. The trunk carries all VLANs.`, show(null, []))
  let air: MapPacket[] = []
  log.forEach((x) => {
    const came = x.tagged ? air.find((p) => p.at === x.at) : undefined
    const name = to === ALL ? 'all' : to
    const copies = [...x.hosts.map((h): MapPacket => ({ id: h, from: came?.id, at: h, via: x.tagged ? [x.at] : [from, x.at], name, tone: 'seen' })), ...x.trunks.map((s): MapPacket => ({ id: `t${s}`, at: s, via: x.tagged ? [x.at] : [from, x.at], name: `${v} | ${name}`, tone: 'now' }))]
    x.hosts.forEach((h) => heard.add(h))
    air = [...air.filter((p) => p !== came), ...copies]
    const others = hosts.filter((h) => d.hosts[h].on === x.at && d.hosts[h].vlan !== v)
    const where = [...(x.hosts.length ? [`to ${and(x.hosts)}`] : []), ...(x.trunks.length ? [`over the trunk, with the tag ${v}`] : [])]
    n.step(x.tagged ? `${x.at} reads the tag` : `${x.at} knows the port of ${from}`, `${x.tagged ? `The tag says VLAN ${v}. ${x.at} takes it off again before a host gets the frame.` : `Port of ${from}: VLAN ${v}.`} The frame goes ${where.length ? and(where) : 'nowhere'}.${others.length ? ` ${and(others)} ${others.length > 1 ? 'get' : 'gets'} nothing.` : ''}`, show(x, air))
  })
  const deaf = hosts.filter((h) => h !== from && !heard.has(h))
  n.step('Two networks on the same boxes', `${and([...heard]) || 'Nobody'} ${heard.size > 1 ? 'have' : 'has'} heard ${from}. ${deaf.length ? `${and(deaf)} ${deaf.length > 1 ? 'are' : 'is'} in another broadcast domain. The only way there is through a router.` : ''}`, show(null, air), { result: count(new Set(hosts.map((h) => d.hosts[h].vlan)).size, 'broadcast domain') })
  return n.done()
}

export const switchViews: Views = {
  domains: view<Domains>({
    controls: (d) => (d.swap ? [{ kind: 'choice', key: 'box', label: 'In the middle', options: [['hub', 'Hub'], ['switch', 'Switch'], ['router', 'Router']], value: d.boxes[d.swap].box }] : []),
    make: domainSteps,
  }),
  learn: view<Learn>({
    controls: (d) => (d.more ? [{ kind: 'choice', key: 'more', label: 'One more frame', options: [['-1', 'none'], ...d.more.map(([a, b], i) => [String(i), `${a} to ${b === ALL ? 'all' : b}`] as [string, string])], value: '-1' } as Control] : []),
    problems: planProblems,
    make: learn,
  }),
  counting: view<{ machines: number; ports: number; fixed?: boolean }>({ controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'machines', label: 'Machines', min: 2, max: 40, value: d.machines }, { kind: 'choice', key: 'ports', label: 'Ports', options: ['8', '16', '24'].map((x) => [x, x] as [string, string]), value: String(d.ports) }]), make: counting }),
  crossing: view<Cross>({ make: cross }),
  vlans: view<VlanData>({ controls: (d) => (d.senders ? [{ kind: 'choice', key: 'from', label: 'Who sends a broadcast?', options: d.senders.map((h) => [h, h]), value: d.from }] : []), make: vlans }),
}
