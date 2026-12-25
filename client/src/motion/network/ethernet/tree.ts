/* Ethernet and switches, chapter 6: loops and the spanning tree, from ../rules/ethernet.ts. */
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { net, type MapPacket, type Panel, type TablePanel, type Tone } from '../picture.ts'
import { and, count } from '../access/say.ts'
import { ALL, send, tree, type Bridges, type Tie, type Tree } from '../rules/ethernet.ts'
import { draw, ends, landing, place, problems as planProblems, type Paint, type Plan } from './map.ts'

const one = (d: Plan) => (d.box === 'bridge' ? 'bridge' : 'switch')
const all = (net: Bridges) => Object.entries(net.bridges).flatMap(([b, ports]) => Object.entries(ports).map(([q, lan]) => ({ b, q: Number(q), lan, id: `${b}/${q}` })))
/** Closed ports as dashed cables. */
const shut = (t: Tree): NonNullable<Paint['links']> =>
  Object.fromEntries(t.blocked.map((x) => [`${x.bridge}/${x.port}`, { state: 'blocked' as const }]))

/* ------------------------------------------------------------- the loop */

interface Loop extends Plan {
  from: string
  rounds: number
}
function loop(d: Loop) {
  const { log } = send(d.net, {}, d.from, ALL, null, d.rounds)
  const n = net('A frame that never dies')
  const box = one(d)
  const table: { id: string; cells: string[] }[] = []
  const show = (packets: MapPacket[], lit?: string): Panel[] => [draw(d, { packets }), { id: 'table', kind: 'table', cols: ['Round', `Copies at ${box}es`.replace('bridgees', 'bridges')], rows: table.map((r) => ({ ...r, tone: r.id === lit ? ('now' as const) : undefined })) }]
  const first = landing(d, d.net.hosts[d.from], d.from)!
  n.step(`${d.from} sends one broadcast`, `“To all” means: every ${box} sends it out through all its other ports.`, show([{ id: 'x0', at: first, via: d.at[d.from] ? [d.from] : undefined, name: 'all', tone: 'seen' }]))
  let last: string[] = []
  for (let r = 1; r <= d.rounds; r++) {
    const copies = log.filter((x) => x.round === r).flatMap((x) => x.out.flatMap((q) => {
      const lan = d.net.bridges[x.bridge][q]
      const at = landing(d, lan, x.bridge)
      return at && (place(d, lan) || d.net.bridges[at]) ? [{ at, by: x.bridge }] : []
    }))
    table.push({ id: `r${r}`, cells: [String(r), String(copies.length)] })
    const packets = copies.map((c, i): MapPacket => ({ id: `x${i}`, from: i >= Math.max(1, last.length) ? 'x0' : undefined, at: c.at, via: [c.by], name: 'all', tone: r > 1 ? 'bad' : 'seen' }))
    const grew = r > 1 && copies.length > last.length
    n.step(r === 1 ? 'It goes out through every port' : grew ? 'The copies make copies' : `Round ${r}: still there`, r === 1 ? 'Each neighbour gets a copy.' : grew ? 'Each one is flooded again through all the other ports. Nothing in the frame counts the hops.' : 'Each copy is flooded again. A frame has no hop count, so nobody ever throws it away.', show(packets, `r${r}`))
    last = copies.map((c) => c.at)
  }
  // Behind how many different ports has each switch seen the sender?
  const seen: Record<string, Set<number>> = {}
  for (const x of log) (seen[x.bridge] ??= new Set()).add(x.port)
  const lost = Object.entries(seen).filter(([, p]) => p.size > 1)
  n.step('And the tables go wrong', `${lost.length ? `${lost[0][0]} has now seen ${d.from} come in through ports ${and([...lost[0][1]].sort().map(String))}. It believes the last one, so frames for ${d.from} go round as well.` : 'Every copy teaches the tables something else.'}`, show([], undefined), { result: 'the network is busy with one frame' })
  return n.done()
}

/* ------------------------------------------------------ build the tree */

interface Build extends Plan {
  tie?: Tie
}
function build(d: Build) {
  const t = tree(d.net, d.tie)
  const box = one(d)
  const names = Object.keys(d.net.bridges).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const ports = all(d.net)
  const n = net('Build the tree')
  const rows = (upto: number, lit?: string, closed = false): TablePanel => ({
    id: 'table',
    kind: 'table',
    cols: [box === 'bridge' ? 'Bridge' : 'Switch', 'To root', 'Root port', 'Closed'],
    rows: names.map((b) => ({ id: b, cells: [b, t.cost[b] <= upto ? String(t.cost[b]) : '', t.cost[b] <= upto ? (t.rootPort[b] ? String(t.rootPort[b]) : 'none') : '', closed ? t.blocked.filter((x) => x.bridge === b).map((x) => x.port).join(', ') || 'none' : ''], tone: b === lit ? ('now' as const) : undefined })),
  })
  /** The cable or the port's own line, by its colour. */
  const line = (x: { b: string; q: number }) => `${x.b}/${x.q}`
  const painted: NonNullable<Paint['links']> = {}
  n.step('Too many ways', `Between some places there is more than one way. We keep all the cables, and close a few ports.`, [draw(d), rows(-1)])
  n.step(`The root: ${t.root}`, `The ${box} with the smallest number. All agree on it, because they tell each other the smallest number they know.`, [draw(d, { nodes: { [t.root]: 'now' } }), rows(0, t.root)])
  const far = Math.max(...Object.values(t.cost))
  for (let c = 1; c <= far; c++) {
    const here = names.filter((b) => t.cost[b] === c)
    for (const l of Object.values(painted)) if (l) l.tone = 'seen'
    for (const b of here) painted[line({ b, q: t.rootPort[b] })] = { tone: 'now' }
    n.step(`Root ports, ${count(c, 'step')} away`, `${here.map((b) => `${b} reaches the root through port ${t.rootPort[b]}`).join('. ')}.${c === 1 ? ` This port stays open. If two are equally near, ${d.tie === 'standard' ? 'the neighbour with the smaller number wins' : 'the port with the smaller number wins'}.` : ''}`, [draw(d, { links: { ...painted }, nodes: { [t.root]: 'seen' } }), rows(c)])
  }
  for (const l of Object.values(painted)) if (l) l.tone = 'seen'
  const serving = ports.filter((x) => t.serves[x.lan].bridge === x.b && t.serves[x.lan].port === x.q)
  const contest = [...new Set(ports.filter((x) => ports.some((y) => y.lan === x.lan && y.b !== x.b && x.b !== t.root && y.b !== t.root && t.rootPort[x.b] !== x.q && t.rootPort[y.b] !== y.q)).map((x) => x.lan))]
  for (const x of serving) if (place(d, x.lan) || contest.includes(x.lan)) painted[x.id] = { tone: 'now' }
  const example = contest[0] ? ` Between ${and(ends(d, contest[0]).filter((e) => e.port && t.rootPort[e.id] !== e.port).map((e) => e.id))} it is ${t.serves[contest[0]].bridge}.` : ''
  n.step('One server for each cable', `On every cable, the ${box} nearest to the root serves it. If two are equally near, the smaller number wins.${example}`, [draw(d, { links: { ...painted } }), rows(far)])
  for (const l of Object.values(painted)) if (l) l.tone = 'seen'
  n.step('Close the rest', t.blocked.length ? `${and(t.blocked.map((x) => `port ${x.port} of ${x.bridge}`))} ${t.blocked.length > 1 ? 'are neither root ports nor serving, so they are' : 'is neither a root port nor serving, so it is'} closed.`.replace(/^p/, 'P') : 'There was no loop, so nothing has to be closed.', [draw(d, { links: { ...painted, ...shut(t) } }), rows(far, undefined, true)], { result: `${count(t.blocked.length, 'closed port')}, one way between any two` })
  return n.done()
}

/* ------------------------------------------------- tables after the tree */

interface Behind extends Plan {
  tie?: Tie
  look: string
  choose?: boolean
}
/** The LANs and hosts reached from one port through open ports only. */
function beyond(d: Plan, open: Set<string>, b: string, q: number) {
  const lans = [d.net.bridges[b][q]]
  const crossed = [b]
  for (const lan of lans)
    for (const x of all(d.net)) {
      if (x.lan !== lan || !open.has(x.id) || crossed.includes(x.b)) continue
      crossed.push(x.b)
      for (const y of all(d.net)) if (y.b === x.b && open.has(y.id) && !lans.includes(y.lan)) lans.push(y.lan)
    }
  return { lans, bridges: crossed.slice(1), hosts: Object.keys(d.net.hosts).filter((h) => lans.includes(d.net.hosts[h])) }
}
function behind(d: Behind, input: Input) {
  const b = input.look ?? d.look
  const t = tree(d.net, d.tie)
  const n = net(`The table of ${b}`)
  const open = Object.keys(d.net.bridges[b]).map(Number).filter((q) => t.open.has(`${b}/${q}`))
  const rows: { id: string; cells: string[] }[] = []
  const show = (lit: number | null): Panel[] => {
    const far = lit === null ? null : beyond(d, t.open, b, lit)
    const links = Object.fromEntries(all(d.net).filter((x) => t.open.has(x.id)).map((x) => [x.id, { tone: far && (far.bridges.includes(x.b) ? far.lans.includes(x.lan) : x.b === b && x.q === lit) ? ('now' as const) : undefined }]))
    const nodes: Record<string, Tone | undefined> = { [b]: 'now', ...(far ? Object.fromEntries([...far.lans, ...far.hosts, ...far.bridges.filter((x) => Object.values(d.net.bridges[x]).some((l) => !place(d, l) && far.hosts.some((h) => !d.at[h] && d.net.hosts[h] === l)))].filter((x) => d.at[x]).map((x) => [x, 'done' as const])) : {}) }
    return [draw(d, { nodes, links: { ...links, ...shut(t) } }), { id: 'table', kind: 'table', cols: ['Machines', 'Port'], rows: rows.map((r) => ({ ...r, tone: r.id === `p${lit}` ? ('now' as const) : undefined })) }]
  }
  n.step('Forget the closed ports', `Only open ports carry frames. Now stand at ${b} and look out through each one.`, show(null))
  for (const q of open) {
    const x = beyond(d, t.open, b, q)
    rows.push({ id: `p${q}`, cells: [x.hosts.join(', ') || 'none', String(q)] })
    n.step(`Through port ${q}`, `${x.bridges.length ? `Follow the tree outwards, on through ${and(x.bridges)}. ` : ''}${x.hosts.length ? `Everybody there is behind port ${q}.` : 'The port at the other end is closed, so nobody is behind this one.'}`, show(q))
  }
  n.step('Every machine once', 'There is only one way to each, so each stands behind exactly one port.', show(null), { result: count(Object.keys(d.net.hosts).length, 'machine') })
  return n.done()
}

/* ------------------------------------------------------ a cable breaks */

interface Breaks extends Plan {
  tie?: Tie
  /** The cable that is cut. */
  cut: string
  /** Others the reader may cut. */
  cuts?: string[]
}
function breaks(d: Breaks, input: Input) {
  const cut = input.cut ?? d.cut
  const box = one(d)
  const old = tree(d.net, d.tie)
  const left: Bridges = { ...d.net, bridges: Object.fromEntries(Object.entries(d.net.bridges).map(([b, p]) => [b, Object.fromEntries(Object.entries(p).filter(([, lan]) => lan !== cut))])) }
  const now = tree(left, d.tie)
  const opened = old.blocked.filter((x) => now.open.has(`${x.bridge}/${x.port}`) && d.net.bridges[x.bridge][x.port] !== cut)
  const on = ends(d, cut).map((e) => e.id)
  const n = net('A cable breaks')
  const names = Object.keys(d.net.bridges)
  const rows = (t: Tree, was?: Tree): TablePanel => ({ id: 'table', kind: 'table', cols: [box === 'bridge' ? 'Bridge' : 'Switch', 'To root', 'Root port'], rows: names.map((b) => ({ id: b, cells: [b, String(t.cost[b]), t.rootPort[b] ? String(t.rootPort[b]) : 'none'], tone: was && (was.cost[b] !== t.cost[b] || was.rootPort[b] !== t.rootPort[b]) ? ('now' as const) : undefined })) })
  const X = { [cut]: { state: 'cut' as const } }
  const idle = old.blocked.some((x) => d.net.bridges[x.bridge][x.port] === cut)
  n.step('The tree at work', `${old.root} is the root. Closed ports carry no frames, but they still listen: every 2 seconds the message of the root must pass.`, [draw(d, { links: shut(old), nodes: { [old.root]: 'seen' } }), rows(old)])
  if (idle) {
    n.step('A closed cable breaks', 'It carried no frames. Nobody notices.', [draw(d, { links: { ...shut(old), ...X } }), rows(old)], { result: 'nothing changes' })
    return n.done()
  }
  n.step(`The cable between ${and(on)} breaks`, 'All frames that had to pass here are lost now. A part of the network is cut off, although a spare cable is there.', [draw(d, { links: { ...shut(old), ...X } }), rows(old)])
  n.step('Silence', `The message of the root does not come any more. After about 20 seconds without it, a ${box} works out its way again, with the same four questions.`, [draw(d, { links: { ...shut(old), ...X }, nodes: { [names.find((b) => old.cost[b] !== now.cost[b] || old.rootPort[b] !== now.rootPort[b]) ?? old.root]: 'now' } }), rows(old)])
  n.step('A closed port opens', opened.length ? `${and(opened.map((x) => `Port ${x.port} of ${x.bridge}`))} ${opened.length > 1 ? 'are' : 'is'} needed now. The spare cable has done its work.` : 'There is no spare way here.', [draw(d, { links: { ...shut(now), ...X, ...Object.fromEntries(opened.map((x) => [`${x.bridge}/${x.port}`, { tone: 'now' as const }])) } }), rows(now, old)], { result: 'one way between any two again' })
  return n.done()
}

const parallel = (d: Plan) => {
  const pairs = [...new Set(all(d.net).map((x) => x.lan))].filter((l) => !place(d, l)).map((l) => ends(d, l).map((e) => e.id).sort().join(' '))
  return new Set(pairs).size < pairs.length ? ['two cables join the same two machines: give each a place, or they are drawn on top of each other'] : []
}
const problems = (d: Plan) => [...planProblems(d), ...parallel(d)]
export const treeViews: Views = {
  loop: view<Loop>({ problems, make: loop }),
  build: view<Build>({ problems, make: build }),
  behind: view<Behind>({ problems, controls: (d) => (d.choose ? [{ kind: 'choice', key: 'look', label: 'Look from', options: Object.keys(d.net.bridges).map((b) => [b, b]), value: d.look }] : []), make: behind }),
  breaks: view<Breaks>({ problems, controls: (d) => (d.cuts ? [{ kind: 'choice', key: 'cut', label: 'Cut the cable', options: d.cuts.map((c) => [c, and(ends(d, c).map((e) => e.id))]), value: d.cut } as Control] : []), make: breaks }),
}
