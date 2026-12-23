/*
  The routing pictures. Each takes the data of a figure and what the reader set,
  and returns the steps, written with the recorder (../../record.ts); every
  number comes from engine.ts. They are Views of the compiler figures' shell
  (docs/ui/compiler-figures.md), so controls, player and phone layout come with it.
*/
import type { Lesson } from '../../model.ts'
import { motion, type GraphApi, type GridApi, type Motion } from '../../record.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import {
  dijkstra, distances, dvChange, dvRun, dvStart, flood, follow, INF, neighbours, nextHops, pathTo, readNet, show, unusedLinks, without,
  type Dv, type Horizon, type Net,
} from './engine.ts'

export interface NetData {
  /** Named networks: links as "A B 4", and where each router stands [column, row]. */
  nets: { name: string; lines: string[] }[]
  at?: Record<string, [number, number]>
  from?: string
  to?: string
}

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/** Two columns, as a phone needs: neighbours in name order go left, right, left, right. Given places win. */
function places(net: Net, at: NetData['at'] = {}): Record<string, [number, number]> {
  return Object.fromEntries(net.nodes.map((n, i) => [n, net.nodes.every((x) => at[x]) ? at[n] : [(i % 2) * 1.6 + (Math.floor(i / 2) % 2) * 0.4, Math.floor(i / 2)]]))
}
/** `plain` leaves the costs out, where they play no part. */
function draw(m: Motion, net: Net, at?: NetData['at'], plain = false): GraphApi {
  const unit = plain || net.links.every((l) => l[2] === 1)
  return m.graph('net', places(net, at), net.links.map(([a, b, c]) => (unit ? [a, b] : [a, b, c])), { title: 'Network' })
}
/** The answer stands out: these links strong, the others faint. ('done' is the library's faint "been there", never an answer.) */
function answer(g: GraphApi, net: Net, links: [string, string][]) {
  for (const [a, b] of net.links) g.markEdge(a, b, links.some((l) => l.includes(a) && l.includes(b)) ? 'focus' : 'muted')
}
/** Everything calm, finished colours too. */
function rest(m: Motion, g: GraphApi, net: Net) {
  m.calm(false)
  for (const [a, b] of net.links) g.markEdge(a, b, null)
}

const netControl = (d: NetData): Control => ({ kind: 'lines', key: 'net', label: 'Links, one per line: A B 4', tries: d.nets, max: 160 })
function netOf(text: string, most = 6): Net {
  const net = readNet(text.split('\n'))
  if (net.nodes.length > most) throw new Error(`Use at most ${most} routers.`)
  return net
}
const pickNode = (net: Net, want: string | undefined, or: string) => (want && net.nodes.includes(want) ? want : or)

/* ---------------------------------------------------------------- Dijkstra */

export function dijkstraSteps(net: Net, from: string, at?: NetData['at'], m = motion({ id: 'route-dijkstra', eyebrow: 'Shortest path', title: `Dijkstra from ${from}` })): Lesson {
  const g = draw(m, net, at)
  const t = m.table('plan', ['To', 'Cost', 'Via'], net.nodes.map((n) => [n, n === from ? 0 : '∞', '–']), { title: `What ${from} knows` })
  const row = Object.fromEntries(t.ids().map((id, i) => [net.nodes[i], id]))
  const tree: [string, string][] = []
  const done: string[] = []
  m.mark(from, 'focus')
  m.step('Before the first step', `${from} reaches itself at cost 0. Every other cost is ∞: no path is known yet.`)
  for (const p of dijkstra(net, from)) {
    rest(m, g, net)
    if (p.prev[p.node]) tree.push([p.prev[p.node]!, p.node])
    for (const n of done) m.mark(n, 'done')
    for (const [a, b] of tree) g.markEdge(a, b, 'focus')
    m.mark(p.node, 'active')
    t.mark(row[p.node], 'done')
    for (const n of done) t.mark(row[n], 'done')
    for (const x of p.tried) if (x.better) {
      g.markEdge(p.node, x.to, 'active')
      t.set(row[x.to], 'Cost', x.via).set(row[x.to], 'Via', p.node).mark(row[x.to], 'focus')
    }
    done.push(p.node)
    const said = p.tried.slice(0, 3).map((x) => `${x.to}: ${p.cost} + ${x.link} = ${x.via}, ${x.better ? `better than ${show(x.old)}` : `not better than ${show(x.old)}`}`)
    m.step(`${p.node} is final at ${p.cost}`, `${p.node === from ? 'Start here.' : 'No open router is cheaper.'} ${said.length ? `Try its links. ${said.join('. ')}.${p.tried.length > 3 ? ' The others go the same way.' : ''}` : 'It has no open neighbour.'}`)
  }
  rest(m, g, net)
  answer(g, net, tree)
  m.step('The shortest path tree', `The marked links are all that ${from} uses. Its forwarding table keeps only the first router of each path.`)
  return m.done()
}

/* --------------------------------------------------------- one DV update */

export interface UpdateData {
  router: string
  /** Neighbour → cost of the link to it. */
  links: Record<string, number>
  /** Neighbour → destination → the distance it reports. */
  said: Record<string, Record<string, number>>
}
export function updateSteps(d: UpdateData): Lesson {
  const m = motion({ id: 'route-update', eyebrow: 'Distance vector', title: `One update at ${d.router}` })
  const via = Object.keys(d.links)
  const dests = Object.keys(d.said[via[0]])
  const t = m.grid('g', dests.map((x) => [...via.map((v) => d.said[v][x]), null]), { title: 'Reported distances', rowHeads: dests, colHeads: [...via, 'best'] })
  m.step('The vectors arrive', `Each column is what one neighbour says about its own distances. ${d.router} has measured ${list(via.map((v) => `${v}: ${d.links[v]}`))}.`)
  via.forEach((v, c) => {
    m.calm(false)
    dests.forEach((x, r) => t.set(r, c, d.said[v][x] + d.links[v]).mark(r, c, 'active'))
    m.step(`Add ${d.links[v]} to column ${v}`, `To use ${v}, a packet must first reach it. That costs ${d.links[v]} for every destination.`)
  })
  dests.forEach((x, r) => {
    m.calm()
    const all = via.map((v) => d.said[v][x] + d.links[v])
    const best = Math.min(...all)
    const c = all.indexOf(best)
    t.mark(r, c, 'focus').set(r, via.length, best).mark(r, via.length, 'active')
    m.step(`${x}: ${best} through ${via[c]}`, `The smallest of ${list(all.map(String))} is ${best}, so the next hop is ${via[c]}.`)
  })
  m.calm(false)
  dests.forEach((_, r) => t.mark(r, via.length, 'focus'))
  m.step('The new table', `${dests.map((x, r) => `${x}: ${t.get(r, via.length)}`).join(', ')}. The old table plays no part: only the links and the vectors count.`)
  return m.done()
}

/* --------------------------------------------------------- distance vector */

/** One row per router, one column per destination. */
function matrix(m: Motion, s: Dv): GridApi {
  const n = s.net.nodes
  const g = m.grid('dv', n.map((r) => n.map((d) => show(s.table[r][d].cost))), { title: 'Cost from row to column', rowHeads: n, colHeads: n })
  // Five columns fit a phone only with the small cells.
  g.s.dense = n.length > 4
  return g
}
/** Writes a state into the matrix, lights what changed, and returns the cells that did. */
function write(g: GridApi, old: Dv, now: Dv): [router: string, dest: string][] {
  const n = now.net.nodes
  const changed: [string, string][] = []
  n.forEach((r, i) => n.forEach((d, j) => {
    const a = now.table[r][d]
    if (a.cost === old.table[r][d].cost) return
    g.set(i, j, show(a.cost)).mark(i, j, 'active')
    changed.push([r, d])
  }))
  return changed
}

export function roundSteps(net: Net, at?: NetData['at']): Lesson {
  const m = motion({ id: 'route-rounds', eyebrow: 'Distance vector', title: 'Tables fill round by round' })
  const pic = draw(m, net, at)
  const run = dvRun(dvStart(net))
  const g = matrix(m, run[0])
  m.step('Round 0: only your own links', 'Every router writes 0 for itself and the link cost for each neighbour. Everything else is ∞.')
  run.slice(1).forEach((s, k) => {
    m.calm(false)
    for (const [a, b] of net.links) pic.markEdge(a, b, 'focus')
    m.step(`Round ${k + 1}: send`, 'Every router sends its row to its direct neighbours, and to nobody else.')
    rest(m, pic, net)
    const changed = write(g, run[k], s)
    const [r, d] = changed[0]
    const { cost, next } = s.table[r][d]
    m.step(`Round ${k + 1}: ${changed.length} ${changed.length === 1 ? 'entry changes' : 'entries change'}`, `For example ${r} to ${d}: the link to ${next} plus what ${next} said, ${neighbours(net, r).find((x) => x[0] === next)![1]} + ${show(run[k].table[next!][d].cost)} = ${cost}.`)
  })
  rest(m, pic, net)
  m.step('One more round changes nothing', `The tables are stable after ${run.length - 1} ${run.length === 2 ? 'round' : 'rounds'}. No router ever saw the whole map.`)
  return m.done()
}

/* -------------------------------------------------------- a link is lost */

/** Costs and next hops towards one destination while the news of a lost link spreads. */
export function lossSteps(net: Net, lost: [string, string], to: string, horizon: Horizon, limit: number, at?: NetData['at']): Lesson {
  const m = motion({ id: 'route-loss', eyebrow: 'Distance vector', title: `The way to ${to} is cut` })
  const pic = draw(m, net, at)
  const rows = net.nodes.filter((n) => n !== to)
  const calm = dvRun(dvStart(net, { horizon, limit })).at(-1)!
  const t = m.table('way', ['Router', 'Cost', 'Next'], rows.map((r) => [r, show(calm.table[r][to].cost), calm.table[r][to].next ?? '–']), { title: `Way to ${to}` })
  const ids = t.ids()
  const put = (old: Dv, now: Dv) =>
    rows.forEach((r, i) => {
      const a = now.table[r][to]
      t.set(ids[i], 'Cost', show(a.cost)).set(ids[i], 'Next', a.next ?? '–')
      if (a.cost !== old.table[r][to].cost) t.mark(ids[i], a.cost === INF ? 'error' : 'active')
    })
  m.step('Everything works', `Every router knows a cost and a next hop to ${to}.`)
  const run = dvRun(dvChange(calm, without(net, ...lost)), 24)
  m.unlink(pic.edgeId(...lost))
  put(calm, run[0])
  const near = lost.filter((x) => x !== to)
  const own = run[0].table[near[0]][to]
  m.step(`${lost[0]}–${lost[1]} breaks`, own.cost < INF ? `${near[0]} notices at once. It still remembers a vector from ${own.next}, so it writes ${own.cost} through ${own.next}. ${own.next} never said that its way led through ${near[0]}.` : `${near[0]} notices at once and writes ∞. The others have not heard yet.`)
  // Long counts: the first rounds one by one, then the end.
  const shown = run.length > 8 ? [1, 2, 3, run.length - 2, run.length - 1] : run.slice(1).map((_, i) => i + 1)
  let told = false
  for (const [i, k] of shown.entries()) {
    m.calm(false)
    put(run[k - 1], run[k])
    const now = run[k].table
    const skipped = i > 0 && k > shown[i - 1] + 1 ? `Rounds ${shown[i - 1] + 1} to ${k - 1} go on in the same way. ` : ''
    if (rows.every((r) => now[r][to].cost === INF)) {
      m.step(`Round ${k}: everyone has ∞`, `${skipped}${run.length > 8 ? `The count stops only because ${limit} means infinite.` : 'The bad news has reached everybody.'}`)
      continue
    }
    const looping = rows.map((r) => follow(now, r, to)).find((f) => f.loop)
    const moved = rows.find((r) => now[r][to].cost !== run[k - 1].table[r][to].cost && now[r][to].cost < INF)
    const sum = moved && now[moved][to].next && `${moved} hears ${show(run[k - 1].table[now[moved][to].next!][to].cost)} from ${now[moved][to].next} and writes ${now[moved][to].cost}. `
    const why = looping && !told ? `A packet would now go ${looping.path.join(' → ')}: a loop.` : looping ? 'The loop is still there, and the cost climbs.' : 'No loop, but not everyone has heard yet.'
    if (looping) told = true
    m.step(`Round ${k}`, `${skipped}${sum || ''}${why}`)
  }
  return m.done()
}

/* ---------------------------------------------------------------- flooding */

export function floodSteps(net: Net, from: string, once: boolean, ttl: number, at?: NetData['at']): Lesson {
  const m = motion({ id: 'route-flood', eyebrow: 'Flooding', title: `${from} floods one packet` })
  const pic = draw(m, net, at, true)
  const run = flood(net, from, { once, ttl: once ? undefined : ttl })
  m.mark(from, 'done')
  m.set({ copies: 0 })
  m.step('One packet', `${from} sends a copy on every link. ${once ? 'The packet carries its source and a sequence number.' : `Each copy may cross ${ttl} links.`}`)
  const have = new Set([from])
  run.forEach((h, k) => {
    rest(m, pic, net)
    for (const n of have) m.mark(n, 'done')
    for (const c of h.sent) pic.markEdge(c.from, c.to, c.fresh ? 'active' : 'warn')
    for (const n of h.have) if (!have.has(n)) m.mark(n, 'active')
    const fresh = h.have.filter((n) => !have.has(n))
    h.have.forEach((n) => have.add(n))
    const again = h.sent.length - fresh.length
    m.set({ copies: h.total })
    m.step(`Hop ${k + 1}: ${h.sent.length} ${h.sent.length === 1 ? 'copy' : 'copies'}`, `${fresh.length ? `New: ${list(fresh)}.` : 'Nobody new.'} ${again ? `${again} ${again === 1 ? 'copy reaches' : 'copies reach'} a router that has the packet${once ? ' and stops there' : ', and it is sent on again'}.` : 'No copy is wasted.'}`)
  })
  rest(m, pic, net)
  const [E, N] = [net.links.length, net.nodes.length]
  m.step(`${run.at(-1)!.total} copies in all`, once ? `The formula says 2E − N + 1 = 2·${E} − ${N} + 1 = ${2 * E - N + 1}. Each router but ${from} spares one link: the one the packet came on.` : `Without a memory of old packets the copies stop only when their hop count runs out.`)
  return m.done()
}

/* -------------------------------------------------------------- link state */

/** Who knows whose link-state packet, hop by hop, and then the map everyone has. */
export function mapSteps(net: Net, at?: NetData['at']): Lesson {
  const m = motion({ id: 'route-map', eyebrow: 'Link state', title: 'Everyone draws the same map' })
  const pic = draw(m, net, at)
  const n = net.nodes
  const floods = Object.fromEntries(n.map((r) => [r, flood(net, r, { once: true })]))
  const knows = (r: string, of: string, k: number) => r === of || (k > 0 && floods[of][Math.min(k, floods[of].length) - 1].have.includes(r))
  const g = m.grid('lsp', n.map((r) => n.map((of) => (r === of ? '✓' : ''))), { title: 'Row knows links of column', rowHeads: n, colHeads: n })
  g.s.dense = n.length > 4
  const first = n[0]
  m.mark(first, 'focus')
  m.step('Write down your own links', `${first} writes: ${neighbours(net, first).map(([x, c]) => `${x} ${c}`).join(', ')}. Every router writes such a packet about its own links only.`)
  const last = Math.max(...n.map((r) => floods[r].findIndex((h) => h.have.length === n.length) + 1))
  for (let k = 1; k <= last; k++) {
    rest(m, pic, net)
    let count = 0
    n.forEach((r, i) => n.forEach((of, j) => {
      if (!knows(r, of, k) || knows(r, of, k - 1)) return
      g.set(i, j, '✓').mark(i, j, 'active')
      count++
    }))
    m.step(`Flood, hop ${k}`, `${count} packets reach a router that did not have them. They are passed on unchanged: nobody adds or guesses anything.`)
  }
  rest(m, pic, net)
  m.step('The same map everywhere', `All rows are full. Now each router runs Dijkstra on this map, with itself as the start.`)
  return m.done()
}

/* -------------------------------------------------------------- forwarding */

export function forwardSteps(net: Net, from: string, to: string, at?: NetData['at']): Lesson {
  if (distances(net, from)[to] === INF) throw new Error(`There is no way from ${from} to ${to}.`)
  const m = motion({ id: 'route-forward', eyebrow: 'Forwarding', title: `A packet from ${from} to ${to}` })
  const pic = draw(m, net, at)
  const others = net.nodes.filter((d) => d !== to)
  // One table on the stage: the one the packet is at.
  const rows = net.nodes
  const table = (r: string) => { const h = nextHops(net, r); return rows.map((d) => (d === r ? 'here' : h[d]!)) }
  const t = m.table('fwd', ['To', 'Next hop'], rows.map((d, i) => [d, table(from)[i]]), { title: 'Table where the packet is' })
  const ids = t.ids()
  const look = ids[rows.indexOf(to)]
  m.point('packet', from, 'active')
  m.step('The tables are ready', `Routing has filled a table in each router, ${others.length + 1} in all. The packet carries one address: ${to}.`)
  let here = from
  const seen: [string, string][] = []
  while (here !== to) {
    rest(m, pic, net)
    for (const e of seen) pic.markEdge(...e, 'focus')
    const next = nextHops(net, here)[to]!
    table(here).forEach((v, i) => t.set(ids[i], 'Next hop', v))
    t.mark(look, 'active')
    pic.markEdge(here, next, 'active')
    m.step(`${here} looks up ${to}`, `Its table says ${next}. ${here} does not plan the rest of the way: that is up to ${next}${next === to ? ', the destination' : ''}.`)
    seen.push([here, next])
    here = next
    m.point('packet', here, 'active')
  }
  rest(m, pic, net)
  answer(pic, net, seen)
  table(to).forEach((v, i) => t.set(ids[i], 'Next hop', v))
  m.step('Delivered', `${[from, ...seen.map((e) => e[1])].join(' → ')}, cost ${distances(net, from)[to]}. ${seen.length} ${seen.length === 1 ? 'lookup' : 'lookups'}, one in each router on the way.`)
  return m.done()
}

/* ------------------------------------------------------------ unused links */

export function idleSteps(net: Net, at?: NetData['at']): Lesson {
  const m = motion({ id: 'route-idle', eyebrow: 'Shortest path', title: 'Which links carry nothing?' })
  const pic = draw(m, net, at)
  const idle = unusedLinks(net)
  m.step('Ask one link at a time', 'A link is useless when its own two ends have a cheaper way around it.')
  for (const l of net.links) {
    const [a, b, c] = l
    rest(m, pic, net)
    for (const [x, y] of net.links.slice(0, net.links.indexOf(l)).filter((x) => idle.includes(x))) pic.markEdge(x, y, 'muted')
    const around = dijkstra(without(net, a, b), a).at(-1)!
    const cost = around.dist[b]
    if (cost < INF) pathTo(around.prev, b).forEach((x, i, p) => i && pic.markEdge(p[i - 1], x, 'focus'))
    pic.markEdge(a, b, idle.includes(l) ? 'error' : 'active')
    m.step(`${a}–${b}: ${idle.includes(l) ? 'never used' : 'used'}`, cost === INF ? `There is no other way from ${a} to ${b}.` : `The best way around is ${pathTo(around.prev, b).join(' → ')}, cost ${cost}. The link costs ${c}${cost < c ? ', so nobody takes it' : cost === c ? ', the same, so it can be used' : ', which is cheaper'}.`)
  }
  rest(m, pic, net)
  for (const [a, b] of idle) pic.markEdge(a, b, 'error')
  m.step(`${idle.length} of ${net.links.length} links are never used`, 'Any longer path could swap such a link for the cheaper way around, so no pair of routers needs it.')
  return m.done()
}

/* ------------------------------------------------------- the main animation */

/**
 * The whole topic as one run on one network: the tables fill, a packet uses
 * them, a link breaks and the routers mislead each other, then they draw a map
 * and plan on it. The scenes are the figures above, played one after another;
 * the network stays where it is.
 */
export function journeySteps(net: Net, from: string, to: string, lost: [string, string], at?: NetData['at']): Lesson {
  const scenes: [string, Lesson][] = [
    ['Learn', roundSteps(net, at)],
    ['Deliver', forwardSteps(net, from, to, at)],
    ['Break', lossSteps(net, lost, to, 'none', 16, at)],
    ['Draw a map', mapSteps(net, at)],
    ['Plan', dijkstraSteps(net, from, at)],
  ]
  const frames = scenes.flatMap(([name, l], i) => l.frames.map((f) => ({ ...f, note: { ...f.note, title: `${i + 1} ${name} · ${f.note.title}` } })))
  return { ...scenes[0][1], id: 'route-journey', eyebrow: 'Routing', title: 'How a network finds its ways', frames }
}

const first = (d: NetData, text: string) => { const net = netOf(text); return { net, from: pickNode(net, d.from, net.nodes[0]), to: pickNode(net, d.to, net.nodes.at(-1)!) } }

export const views: Views = {
  dijkstra: view<NetData>({ controls: (d) => [netControl(d)], make: (d, i) => { const { net, from } = first(d, i.net); return dijkstraSteps(net, from, d.at) } }),
  update: view<UpdateData>({ make: (d) => updateSteps(d) }),
  rounds: view<NetData>({ controls: (d) => [netControl(d)], make: (d, i) => roundSteps(netOf(i.net, 5), d.at) }),
  journey: view<NetData & { lost: [string, string] }>({
    controls: (d) => (d.nets.length > 1 ? [{ kind: 'choice', key: 'net', label: 'Network', options: d.nets.map((n) => [n.lines.join('\n'), n.name]) }] : []),
    make: (d, i) => {
      const { net, from, to } = first(d, i.net ?? d.nets[0].lines.join('\n'))
      return journeySteps(net, from, to, d.lost, d.at)
    },
  }),
  loss: view<NetData & { lost: [string, string] }>({
    controls: (d) => [netControl(d), { kind: 'choice', key: 'rule', label: 'What a router tells its next hop', options: [['none', 'Everything'], ['split', 'Split horizon'], ['poison', 'Poison reverse']] }],
    make: (d, i) => {
      const { net, to } = first(d, i.net)
      const lost = net.links.some((l) => d.lost.every((x) => l.includes(x))) ? d.lost : (net.links.find((l) => l.includes(to))!.slice(0, 2) as [string, string])
      return lossSteps(net, lost, to, i.rule as Horizon, 16, d.at)
    },
  }),
  flood: view<NetData>({
    controls: (d) => [netControl(d), { kind: 'choice', key: 'memory', label: 'Old packets', options: [['once', 'Remembered'], ['ttl', 'Hop limit only']] }],
    make: (d, i) => { const { net, from } = first(d, i.net); return floodSteps(net, from, i.memory === 'once', 3, d.at) },
  }),
  map: view<NetData>({ controls: (d) => [netControl(d)], make: (d, i) => mapSteps(netOf(i.net, 5), d.at) }),
  forward: view<NetData>({ controls: (d) => [netControl(d)], make: (d, i) => { const { net, from, to } = first(d, i.net); return forwardSteps(net, from, to, d.at) } }),
  idle: view<NetData>({ controls: (d) => [netControl(d)], make: (d, i) => idleSteps(netOf(i.net), d.at) }),
}
