/* Routing figures on the whole map: forwarding, Dijkstra, idle links, flooding, link state, BGP paths. */
import type { NetLesson } from '../picture.ts'
import { dijkstra, distances, flood, INF, neighbours, nextHops, pathTo, pathVector, race, show, unusedLinks, without, type Net } from '../rules/routing.ts'
import { list, some, Stage, type NetData } from './stage.ts'

export function dijkstraSteps(net: Net, from: string, d: NetData): NetLesson {
  const s = new Stage(`Dijkstra from ${from}`, net, d.at)
  s.tabulate('plan', `What ${from} knows`, ['To', 'Cost', 'Via'], net.nodes.map((n) => [n, n, n === from ? '0' : '∞', '–']))
  const tree: [string, string][] = []
  const done: string[] = []
  s.node(from, 'now').step('Before the first step', `${from} reaches itself at cost 0. Every other cost is ∞: no path is known yet.`)
  for (const p of dijkstra(net, from)) {
    s.calm()
    if (p.prev[p.node]) tree.push([p.prev[p.node]!, p.node])
    for (const n of done) { s.node(n, 'done'); s.row(n).tone = 'done' }
    for (const [a, b] of tree) s.link(a, b, 'done')
    s.node(p.node, 'now').row(p.node).tone = 'done'
    for (const x of p.tried) {
      s.link(p.node, x.to, 'seen')
      if (x.better) { s.write(x.to, 1, String(x.via), 'now'); s.write(x.to, 2, p.node, 'now') }
    }
    done.push(p.node)
    const said = p.tried.slice(0, 3).map((x) => `${x.to}: ${p.cost} + ${x.link} = ${x.via}, ${x.better ? `better than ${show(x.old)}` : `not better than ${show(x.old)}`}`)
    s.step(`${p.node} is final at ${p.cost}`, `${p.node === from ? 'Start here.' : 'No open router is cheaper.'} ${said.length ? `Try its links. ${said.join('. ')}.${p.tried.length > 3 ? ' The others go the same way.' : ''}` : 'It has no open neighbour.'}`)
  }
  s.calm().only(tree).step('The shortest path tree', `The settled links are all that ${from} uses. Its forwarding table keeps only the first router of each path.`)
  return s.done(d)
}

export function forwardSteps(net: Net, from: string, to: string, d: NetData): NetLesson {
  if (distances(net, from)[to] === INF) throw new Error(`There is no way from ${from} to ${to}.`)
  const s = new Stage(`A packet from ${from} to ${to}`, net, d.at)
  const table = (r: string) => { const h = nextHops(net, r); return net.nodes.map((x) => (x === r ? 'here' : (h[x] ?? 'none'))) }
  const show = (r: string) => { s.table!.title = `Table of ${r}`; table(r).forEach((v, i) => (s.row(net.nodes[i]).cells[1] = v)) }
  s.tabulate('fwd', `Table of ${from}`, ['To', 'Next hop'], net.nodes.map((x, i) => [x, x, table(from)[i]]))
  s.packets = [{ id: 'p', at: from, name: `to ${to}`, tone: 'now' }]
  s.step('The tables are ready', `Routing has filled a table in each router. The packet carries one address: ${to}.`)
  const seen: [string, string][] = []
  for (let here = from; here !== to; ) {
    const next = nextHops(net, here)[to]!
    s.calm()
    show(here)
    for (const e of seen) s.link(...e, 'seen')
    s.node(here, 'now').tone(to, 1, 'now').packets = [{ id: 'p', at: here, name: `to ${to}` }]
    s.step(`${here} looks up ${to}`, `Its table says ${next}. ${here} does not plan the rest of the way${next === to ? ': the next stop is the destination.' : `: that is up to ${next}.`}`)
    seen.push([here, next])
    here = next
  }
  s.calm().only(seen).node(to, 'done').packets = [{ id: 'p', at: to, name: `to ${to}` }]
  show(to)
  s.step('Delivered', `${[from, ...seen.map((e) => e[1])].join(' → ')}, cost ${distances(net, from)[to]}. ${some(seen.length, 'lookup')}, one in each router on the way.`)
  return s.done(d)
}

/** A packet follows tables that are given, right or wrong: router → next hop for this destination. */
export function traceSteps(net: Net, next: Record<string, string>, from: string, to: string, ttl: number, d: NetData): NetLesson {
  const s = new Stage(`From ${from} to ${to}, as the tables say`, net, d.at)
  const rows = Object.keys(next)
  s.tabulate('fwd', `Entry for ${to} in each table`, ['Router', 'Next hop'], rows.map((r) => [r, r, next[r]]))
  s.node(from, 'now').packets = [{ id: 'p', at: from, name: `TTL ${ttl}` }]
  s.step('Read one line of each table', `Only the entry for ${to} matters. The packet starts at ${from} and may cross ${some(ttl, 'link')}.`)
  const path = [from]
  let left = ttl
  while (path.at(-1) !== to && left > 0) {
    const here = path.at(-1)!
    const n = next[here]
    left--
    s.calm().link(here, n, 'seen').node(n, 'now').tone(here, 1, 'now')
    const back = path.includes(n)
    path.push(n)
    s.packets = [{ id: 'p', at: n, via: [here], name: `TTL ${left}`, tone: back ? 'bad' : undefined }]
    s.step(`${here} sends it to ${n}`, n === to ? `The packet has arrived: ${path.join(' → ')}.` : back ? `The packet has been at ${n} before. The table is the same, so the same thing happens again: a loop.` : `The entry of ${here} names ${n}. Whether ${n} knows a good way is not ${here}'s business.`)
  }
  if (path.at(-1) !== to) s.calm().step('The hop count is used up', `After ${some(ttl, 'link')} the packet is thrown away. Without a limit it would circle for ever.`, 'dropped')
  return s.done(d)
}

export function idleSteps(net: Net, d: NetData): NetLesson {
  const s = new Stage('Which links carry nothing?', net, d.at, { close: true })
  const idle = unusedLinks(net)
  s.step('Ask one link at a time', 'A link is useless when its own two ends have a cheaper way around it.')
  for (const l of net.links) {
    const [a, b, c] = l
    s.calm()
    for (const [x, y] of net.links.slice(0, net.links.indexOf(l)).filter((x) => idle.includes(x))) s.link(x, y, 'gone')
    const around = dijkstra(without(net, a, b), a).at(-1)!
    const cost = around.dist[b]
    if (cost < INF) pathTo(around.prev, b).forEach((x, i, p) => i && s.link(p[i - 1], x, 'seen'))
    s.link(a, b, 'now')
    s.step(`${a}–${b}: ${idle.includes(l) ? 'never used' : 'used'}`, cost === INF ? `There is no other way from ${a} to ${b}.` : `The best way around is ${pathTo(around.prev, b).join(' → ')}, cost ${cost}. The link costs ${c}${cost < c ? ', so nobody takes it' : cost === c ? ', the same, so it can be used' : ', which is cheaper'}.`)
  }
  s.calm().only(net.links.filter((l) => !idle.includes(l)).map(([a, b]) => [a, b]))
  s.step(idle.length ? `${idle.length} of ${net.links.length} links ${idle.length === 1 ? 'is' : 'are'} never used` : 'Every link can be used', !idle.length ? 'No link costs more than the way around it, so its own two ends can always use it.' : 'A longer path could swap such a link for the cheaper way around it, so no pair of routers needs it.', String(idle.length))
  return s.done(d)
}

export function floodSteps(net: Net, from: string, once: boolean, ttl: number, d: NetData): NetLesson {
  const s = new Stage(`${from} floods one packet`, net, d.at, { plain: true })
  const run = flood(net, from, { once, ttl: once ? undefined : ttl })
  s.tabulate('count', 'Copies sent', ['Hop', 'Copies', 'In all'], [])
  s.packets = [{ id: 'p', at: from }]
  s.node(from, 'now').step('One packet', `${from} sends a copy on every link. ${once ? 'The packet carries its source and a sequence number.' : `Each copy may cross ${some(ttl, 'link')}.`}`)
  /** The packet each sender copies, by "router|the link it came on". */
  let held: Record<string, string> = { [`${from}|`]: 'p' }
  const have = new Set([from])
  run.forEach((h, k) => {
    s.calm()
    for (const n of have) s.node(n, 'done')
    const next: typeof held = {}
    const fresh = [...new Set(h.sent.filter((c) => c.fresh).map((c) => c.to))]
    // Copies rest on their link, just before the router: that shows where each came from. Several on one link are one picture.
    const onLink = new Map<string, typeof h.sent>()
    for (const c of h.sent) onLink.set(`${c.from}|${c.to}`, [...(onLink.get(`${c.from}|${c.to}`) ?? []), c])
    s.packets = [...onLink.values()].map((cs, i) => {
      const [c] = cs
      const id = `h${k + 1}-${i}`
      const good = cs.some((x) => x.fresh)
      if (good || !once) next[`${c.to}|${c.from}`] = id
      s.link(c.from, c.to, 'seen')
      return { id, at: [c.from, c.to, 0.75] as [string, string, number], via: [c.from], from: held[`${c.from}|${c.came ?? ''}`], name: cs.length > 1 ? `${cs.length}×` : undefined, tone: good ? undefined : ('bad' as const) }
    })
    held = next
    fresh.forEach((n) => have.add(n))
    s.table!.rows.push({ id: `h${k + 1}`, cells: [String(k + 1), String(h.sent.length), String(h.total)], tone: 'now' })
    const again = h.sent.length - fresh.length
    s.step(`Hop ${k + 1}: ${some(h.sent.length, 'copy', 'copies')}`, `${fresh.length ? `New: ${list(fresh)}.` : 'Nobody new.'} ${again ? `${some(again, 'copy reaches', 'copies reach')} a router that has the packet${once ? (again === 1 ? ' and stops there' : ' and stop there') : ', and it is sent on again'}.` : 'No copy is wasted.'}`)
  })
  s.calm()
  for (const n of have) s.node(n, 'done')
  s.step(`${run.at(-1)!.total} copies in all`, once ? 'Every router sent the packet on once, on all links but the one it came by.' : 'Nobody remembers old packets, so the copies stop only when their hop count runs out.', String(run.at(-1)!.total))
  return s.done(d)
}

/** Where 2E − N + 1 comes from. */
export function copiesSteps(net: Net, from: string, d: NetData): NetLesson {
  const s = new Stage('Count the copies of one flood', net, d.at, { plain: true })
  const degree = (n: string) => neighbours(net, n).length
  const [E, N] = [net.links.length, net.nodes.length]
  const total = flood(net, from, { once: true }).at(-1)!.total
  s.step('Who sends how often?', `Every router forwards the packet once. Count the copies where they leave.`)
  for (const n of net.nodes) s.notes[n] = String(degree(n))
  s.tex(String.raw`\text{copies} = \now{2E}`).outOf(`n.${from}.note`).step('One copy on every link end', `Suppose each router sends on all its links. A link has two ends, so it is counted twice: ${net.nodes.map(degree).join(' + ')} = 2 · ${E}.`)
  for (const n of net.nodes) if (n !== from) s.notes[n] = String(degree(n) - 1)
  s.node(from, 'now').tex(String.raw`\text{copies} = 2E - \now{(N - 1)}`).step('But not back where it came from', `All routers except ${from} spare one link: the one the packet came by. That is one copy less for each of the ${N - 1} others.`)
  s.calm().tex(String.raw`\text{copies} = 2E - N + 1`, String.raw`= 2 \cdot ${E} - ${N} + 1 = \now{${total}}`).step('Put in the numbers', `The routers now send ${net.nodes.map((n) => s.notes[n]).join(' + ')} = ${total}. The shape of the network plays no part, only E and N.`, String(total))
  const twice = net.links.length - (N - 1)
  s.tex(String.raw`2E - N + 1 = ${total}`, String.raw`\text{not } \now{E = ${E}}`).step('Why not one copy per link?', twice ? `${some(twice, 'link carries', 'links carry')} two copies: both ends had the packet from elsewhere and sent it to each other.` : 'Here it is: without a second way, both agree. Add a link and E is too small.')
  return s.done(d)
}

export function mapSteps(net: Net, d: NetData): NetLesson {
  const s = new Stage('Everyone draws the same map', net, d.at)
  // Only routers write link state packets; the server's network stands in the packet of R2.
  const n = net.nodes.filter((x) => x !== 'Web')
  const routers: Net = { nodes: n, links: net.links.filter(([a, b]) => n.includes(a) && n.includes(b)) }
  const floods = Object.fromEntries(n.map((r) => [r, flood(routers, r, { once: true })]))
  const knows = (r: string, of: string, k: number) => r === of || (k > 0 && floods[of][Math.min(k, floods[of].length) - 1].have.includes(r))
  s.tabulate('lsp', 'Whose links each router knows', ['', ...n], n.map((r) => [r, r, ...n.map((of) => (r === of ? '✓' : ''))]))
  const first = n[0]
  s.node(first, 'now').step('Write down your own links', `${first} writes: ${neighbours(net, first).map(([x, c]) => `${x} ${c}`).join(', ')}. Every router writes such a packet about its own links only.`)
  const last = Math.max(...n.map((r) => floods[r].findIndex((h) => h.have.length === n.length) + 1))
  for (let k = 1; k <= last; k++) {
    s.calm()
    let count = 0
    for (const r of n) n.forEach((of, j) => { if (knows(r, of, k) && s.write(r, j + 1, '✓')) count++ })
    s.node(first, 'now').packets = floods[first][k - 1]?.sent.map((c, i) => ({ id: `f${k}-${i}`, at: [c.from, c.to, 0.75] as [string, string, number], via: [c.from], name: first, tone: c.fresh ? undefined : ('bad' as const) })) ?? []
    s.step(`Flood, hop ${k}`, `${some(count, 'packet reaches', 'packets reach')} a router that did not have ${count === 1 ? 'it' : 'them'}. The map shows the packet of ${first}. Nobody adds or guesses anything on the way.`)
  }
  s.calm().step('The same map everywhere', 'All rows are full. Now each router runs Dijkstra on this map, with itself as the start.')
  if (!d.world) {
    const [E, N] = [net.links.length, n.length]
    for (const x of n) s.notes[x] = String(neighbours(net, x).length)
    s.tex(String.raw`\text{entries} = \now{2E} = ${2 * E}`).outOf(`n.${first}.note`).step('How large is this database?', `One packet from each router, with one entry for each of its links: ${n.map((x) => s.notes[x]).join(' + ')}. Both ends of a link name it.`)
    s.tex(String.raw`\text{one flood} = ${2 * E - N + 1}`, String.raw`\text{all} = \now{N}(2E - N + 1)`, String.raw`= ${N} \cdot ${2 * E - N + 1} = ${N * (2 * E - N + 1)}`).step('What did the floods cost?', `Each of the ${N} routers floods one packet, and one flood costs 2E − N + 1 copies. Counting a single flood forgets the other ${N - 1}.`, String(N * (2 * E - N + 1)))
  }
  return s.done(d)
}

export function raceSteps(net: Net, lost: [string, string], d: NetData): NetLesson {
  const run = race(net, without(net, ...lost))
  const n = net.nodes.length
  const s = new Stage(`${lost.join('–')} breaks: who knows?`, net, d.at)
  s.tabulate('race', 'Routers with the final table', ['After', 'Distance vector', 'Link state'], [])
  s.step('The same break, two methods', 'Distance vector: neighbours exchange vectors. Link state: both ends of the broken link flood a new packet. One of these packets is enough to know that the link is gone. Count the routers that are already right.')
  s.break(...lost)
  const shown = run.length > 7 ? [0, 1, 2, 3, run.length - 1] : run.map((_, i) => i)
  const finished = run.findIndex((x) => x.ls.length === n)
  shown.forEach((k, i) => {
    const { dv, ls } = run[k]
    s.calm()
    for (const r of ls) s.node(r, 'done')
    s.table!.rows.push({ id: `h${k}`, cells: [k ? some(k, 'hop') : 'the break', `${dv.length} of ${n}`, `${ls.length} of ${n}`], tone: 'now' })
    const skip = i > 0 && k > shown[i - 1] + 1 ? 'Meanwhile distance vector went on counting. ' : ''
    const state = ls.length < n ? `Link state: ${list(ls)} ${ls.length === 1 ? 'knows' : 'know'} about the break.` : k === finished ? 'Link state is finished: everyone knows and runs Dijkstra once.' : 'Link state finished long ago.'
    s.step(k ? `After ${some(k, 'hop')}` : 'At the break', `${skip}${state} Distance vector: ${dv.length === n ? 'everyone is right now.' : `${n - dv.length} still wrong.`}`)
  })
  return s.done(d)
}

export function pathSteps(net: Net, origin: string, d: NetData): NetLesson {
  const s = new Stage(`${origin} announces its addresses`, net, d.at, { plain: true, part: 'cloud' })
  const run = pathVector(net, origin)
  s.tabulate('paths', `Paths to ${origin}`, ['Network', 'Path it uses'], net.nodes.map((n) => [n, n, n === origin ? 'own' : '–']))
  s.node(origin, 'now').step('One network owns the addresses', `Each cloud is a whole network, an autonomous system (AS). ${origin} tells its neighbours: “these addresses are mine”.`)
  run.slice(1).forEach((r, k) => {
    s.calm()
    const fresh = net.nodes.filter((n) => JSON.stringify(r.paths[n]) !== JSON.stringify(run[k].paths[n]))
    for (const n of fresh) {
      const path = r.paths[n]!
      s.write(n, 1, path.slice(1).join(' '))
      s.link(n, path[1], 'seen').packets.push({ id: `a-${n}`, at: n, via: [path[1]], name: path.slice(1).join(' ') })
    }
    const no = r.refused.find((x) => x.to !== origin) ?? r.refused[0]
    if (!fresh.length && no) s.node(no.to, 'now').packets = [{ id: 'no', at: no.to, via: [no.from], name: no.path.join(' '), tone: 'bad' }]
    if (fresh.length) s.step(`The path grows, step ${k + 1}`, `${fresh[0]} hears “${r.paths[fresh[0]]!.slice(1).join(' ')}”${fresh.length > 1 ? `, and ${list(fresh.slice(1))} ${fresh.length === 2 ? 'learns its' : 'learn their'} path too` : ''}. A network puts its own name in front before it passes a path on.`)
    else if (no) s.step('A loop is refused', `${no.from} offers ${no.to} the path “${no.path.join(' ')}”. ${no.to} finds its own name in it and does not use it. That is the whole loop check.`)
  })
  const last = run.at(-1)!.paths
  s.calm().only(net.nodes.filter((n) => last[n] && n !== origin).map((n) => [n, last[n]![1]]))
  s.step('Paths, not costs', 'A cost cannot show a loop; a list of names can. And a network may prefer a longer path for its own reasons, such as money.')
  return s.done(d)
}
