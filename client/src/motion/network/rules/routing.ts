/*
  Routing, worked out: plain rules on a small network, no drawing.

    readNet, neighbours, without, withCost     a network, and the same one after a change
    dijkstra, distances, pathTo, nextHops      link state: shortest paths, then the forwarding table
    unusedLinks                                links that no shortest path needs
    dvStart, dvSend, dvChange, dvRun, follow   distance vector: tables, rounds, a break, a packet's way
    flood                                      copies of one packet, hop by hop
    race                                       both methods after the same change
    pathVector                                 BGP's way: lists of networks in place of costs

  tests/network-routing.test.js compares them with _checks/cn/_lib_routing.py.
*/
export type Link = [a: string, b: string, cost: number]
export interface Net {
  nodes: string[]
  links: Link[]
}
export const INF = Infinity
export const show = (n: number) => (n === INF ? '∞' : String(n))

/** One link a line: "A B 4". A line with one name adds a router without links. */
export function readNet(lines: string[]): Net {
  const nodes: string[] = []
  const links: Link[] = []
  const meet = (n: string) => {
    if (!/^[A-Za-z][A-Za-z0-9]?$/.test(n)) throw new Error(`“${n}” is not a router name. Use one letter, or a letter and a digit.`)
    if (!nodes.includes(n)) nodes.push(n)
  }
  for (const line of lines.map((l) => l.trim()).filter(Boolean)) {
    const [a, b, w = '1', more] = line.split(/[\s,]+/)
    meet(a)
    if (b === undefined) continue
    meet(b)
    const cost = Number(w)
    if (more !== undefined || !Number.isInteger(cost) || cost < 1 || cost > 99) throw new Error(`“${line}”: write a link as “A B 4”, with a cost from 1 to 99.`)
    if (a === b) throw new Error(`${a} cannot have a link to itself.`)
    if (links.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) throw new Error(`The link ${a} ${b} is there twice.`)
    links.push([a, b, cost])
  }
  if (nodes.length < 2) throw new Error('Write at least one link.')
  return { nodes: nodes.sort(), links }
}

export const neighbours = (net: Net, r: string): [name: string, cost: number][] =>
  net.links.flatMap(([a, b, c]): [string, number][] => (a === r ? [[b, c]] : b === r ? [[a, c]] : [])).sort((x, y) => (x[0] < y[0] ? -1 : 1))
const same = ([a, b]: Link, x: string, y: string) => (a === x && b === y) || (a === y && b === x)
export const without = (net: Net, a: string, b: string): Net => ({ ...net, links: net.links.filter((l) => !same(l, a, b)) })
export const withCost = (net: Net, a: string, b: string, cost: number): Net => ({ ...net, links: net.links.map((l) => (same(l, a, b) ? [l[0], l[1], cost] : l)) })

/* ---------------------------------------------------------- shortest paths */

export interface Pick {
  /** The router made final in this step, and its cost. */
  node: string
  cost: number
  /** Neighbours not final yet: what the path through `node` costs, and whether it is better. */
  tried: { to: string; link: number; old: number; via: number; better: boolean }[]
  /** Costs and previous routers after the step. */
  dist: Record<string, number>
  prev: Record<string, string | null>
}

/** Dijkstra from one router. Ties go to the name that comes first. */
export function dijkstra(net: Net, from: string): Pick[] {
  const dist: Record<string, number> = Object.fromEntries(net.nodes.map((n) => [n, n === from ? 0 : INF]))
  const prev: Record<string, string | null> = Object.fromEntries(net.nodes.map((n) => [n, null]))
  const open = new Set(net.nodes)
  const out: Pick[] = []
  while (open.size) {
    const node = [...open].reduce((a, b) => (dist[b] < dist[a] ? b : a))
    if (dist[node] === INF) break
    open.delete(node)
    const tried = neighbours(net, node)
      .filter(([to]) => open.has(to))
      .map(([to, link]) => ({ to, link, old: dist[to], via: dist[node] + link, better: dist[node] + link < dist[to] }))
    for (const t of tried) if (t.better) [dist[t.to], prev[t.to]] = [t.via, node]
    out.push({ node, cost: dist[node], tried, dist: { ...dist }, prev: { ...prev } })
  }
  return out
}

export const distances = (net: Net, from: string) => dijkstra(net, from).at(-1)!.dist

export function pathTo(prev: Record<string, string | null>, to: string): string[] {
  const out = [to]
  for (let n = prev[to]; n; n = prev[n]) out.unshift(n)
  return out
}

/** Forwarding table of one router: destination → next hop. */
export function nextHops(net: Net, from: string): Record<string, string | null> {
  const { prev, dist } = dijkstra(net, from).at(-1)!
  return Object.fromEntries(net.nodes.map((d) => [d, d === from || dist[d] === INF ? null : pathTo(prev, d)[1]]))
}

/** Links that no shortest path between any two routers needs: a strictly cheaper way joins their own two ends. */
export const unusedLinks = (net: Net): Link[] => net.links.filter(([a, b, c]) => distances(net, a)[b] < c)

/* --------------------------------------------------------- distance vector */

/** What a router tells the neighbour its route goes through: everything, nothing, or "infinite". */
export type Horizon = 'none' | 'split' | 'poison'
export interface Route {
  cost: number
  next: string | null
}
/** table[router][destination]. */
export type Tables = Record<string, Record<string, Route>>
export interface Dv {
  net: Net
  table: Tables
  /** heard[router][neighbour][destination]: the last vector that arrived. */
  heard: Record<string, Record<string, Record<string, number>>>
  horizon: Horizon
  /** Costs from here on count as infinite (16 in RIP). */
  limit: number
}

const add = (a: number, b: number, limit: number) => (a + b >= limit ? INF : a + b)

/** Bellman-Ford at one router: the cheapest neighbour for every destination. The next hop in use wins a tie, then the first name. */
function choose(s: Dv, r: string) {
  for (const d of s.net.nodes) {
    if (d === r) continue
    const old = s.table[r][d]
    let best: Route = { cost: INF, next: null }
    for (const [v, c] of neighbours(s.net, r)) {
      const cost = add(c, v === d ? 0 : (s.heard[r][v]?.[d] ?? INF), s.limit)
      if (cost < best.cost || (cost === best.cost && cost < INF && v === old.next)) best = { cost, next: v }
    }
    s.table[r][d] = best
  }
}

/** Every router knows its own links only. */
export function dvStart(net: Net, o: { horizon?: Horizon; limit?: number } = {}): Dv {
  const s: Dv = { net, table: {}, heard: {}, horizon: o.horizon ?? 'none', limit: o.limit ?? INF }
  for (const r of net.nodes) {
    s.heard[r] = {}
    s.table[r] = Object.fromEntries(net.nodes.map((d) => [d, { cost: d === r ? 0 : INF, next: null }]))
    choose(s, r)
  }
  return s
}

const copy = (s: Dv): Dv => ({ ...s, table: structuredClone(s.table), heard: structuredClone(s.heard) })

/** The vector r sends to its neighbour `to`. */
export function vector(s: Dv, r: string, to: string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const d of s.net.nodes) {
    const { cost, next } = s.table[r][d]
    const back = s.horizon !== 'none' && next === to && d !== to
    if (back && s.horizon === 'split') continue
    out[d] = back ? INF : cost
  }
  return out
}

/** The routers in `who` send at the same moment; everyone who hears something works its table out again. */
export function dvSend(old: Dv, who: string[] = old.net.nodes): Dv {
  const s = copy(old)
  const heard = new Set<string>()
  for (const r of who)
    for (const [to] of neighbours(old.net, r)) {
      s.heard[to][r] = vector(old, r, to)
      heard.add(to)
    }
  for (const r of heard) choose(s, r)
  return s
}

/** A link changed. Its two ends notice at once and correct their tables; nobody else knows yet. */
export function dvChange(old: Dv, net: Net): Dv {
  const s = { ...copy(old), net }
  for (const r of net.nodes) {
    const now = JSON.stringify(neighbours(net, r))
    if (now === JSON.stringify(neighbours(old.net, r))) continue
    for (const v of Object.keys(s.heard[r])) if (!neighbours(net, r).some(([n]) => n === v)) delete s.heard[r][v]
    choose(s, r)
  }
  return s
}

const costs = (s: Dv) => JSON.stringify(s.table)
/** Rounds until nothing changes, at most `max`; the first entry is the state given. */
export function dvRun(s: Dv, max = 40): Dv[] {
  const out = [s]
  while (out.length <= max) {
    const next = dvSend(out.at(-1)!)
    if (costs(next) === costs(out.at(-1)!)) {
      // Same tables, but by now everybody has also heard the last vectors: that is what a router remembers when a link breaks.
      out[out.length - 1] = next
      break
    }
    out.push(next)
  }
  return out
}

/** Follow the next hops from one router: the routers met, and whether the packet comes back to one of them. */
export function follow(t: Tables, from: string, to: string): { path: string[]; loop: boolean } {
  const path = [from]
  while (path.at(-1) !== to) {
    const next = t[path.at(-1)!][to].next
    if (!next) return { path, loop: false }
    if (path.includes(next)) return { path: [...path, next], loop: true }
    path.push(next)
  }
  return { path, loop: false }
}

/* ---------------------------------------------------------------- flooding */

export interface Hop {
  /** Copies sent in this hop. */
  sent: { from: string; to: string; /** The link the sender's own copy came on. */ came: string | null; fresh: boolean }[]
  /** Routers that have the packet after it, in the order they got it. */
  have: string[]
  /** Copies sent so far. */
  total: number
}

/**
 * Flood from one router: every copy goes out on all links but the one it came
 * in on. `once`: a router forwards a packet the first time only (sequence
 * numbers). `ttl`: copies live this many hops. A router that gets two copies
 * in the same hop forwards the one from the first name.
 */
export function flood(net: Net, from: string, o: { once: boolean; ttl?: number }): Hop[] {
  if (!o.once && !o.ttl) throw new Error('Without sequence numbers the copies need a hop limit.')
  let at: { node: string; came: string | null }[] = [{ node: from, came: null }]
  const have = [from]
  const out: Hop[] = []
  let total = 0
  while (at.length && out.length < (o.ttl ?? INF)) {
    const sent = at.flatMap(({ node, came }) => neighbours(net, node).filter(([to]) => to !== came).map(([to]) => ({ from: node, to, came, fresh: false })))
    if (!sent.length) break
    at = []
    for (const c of sent) {
      c.fresh = !have.includes(c.to)
      if (c.fresh) have.push(c.to)
      if (c.fresh || !o.once) at.push({ node: c.to, came: c.from })
    }
    total += sent.length
    out.push({ sent, have: [...have], total })
  }
  return out
}

/* ------------------------------------------------- distance vector against link state */

/**
 * After a change, how many routers forward as they will in the end, hop by hop:
 * distance vector (rounds of vectors) beside link state (both ends flood their
 * new packet; a link counts only while both ends name it, so one of the two is
 * enough for a router to be right).
 */
export function race(net: Net, now: Net, limit = 16): { dv: string[]; ls: string[] }[] {
  const run = dvRun(dvChange(dvRun(dvStart(net, { limit })).at(-1)!, now), 60)
  const goal = JSON.stringify
  const last = run.at(-1)!
  const ends = net.nodes.filter((r) => goal(neighbours(net, r)) !== goal(neighbours(now, r)))
  const floods = ends.map((r) => flood(now, r, { once: true }))
  const has = (f: Hop[], r: string, from: string, k: number) => r === from || (k > 0 && !!f.length && f[Math.min(k, f.length) - 1].have.includes(r))
  return run.map((s, k) => ({
    dv: net.nodes.filter((r) => goal(s.table[r]) === goal(last.table[r])),
    ls: net.nodes.filter((r) => ends.some((e, i) => has(floods[i], r, e, k))),
  }))
}

/* ------------------------------------------------------------- path vector */

export interface Told {
  /** The path each network uses to the origin, itself first; null when it has none. */
  paths: Record<string, string[] | null>
  /** Paths sent back to a network that is already on them: refused. */
  refused: { from: string; to: string; path: string[] }[]
}
/** Path vector as in BGP without private policies: fewest networks win, then the first name. */
export function pathVector(net: Net, origin: string): Told[] {
  let paths: Told['paths'] = Object.fromEntries(net.nodes.map((n) => [n, n === origin ? [n] : null]))
  const out: Told[] = [{ paths, refused: [] }]
  for (;;) {
    const refused: Told['refused'] = []
    const next = { ...paths }
    for (const n of net.nodes) {
      if (n === origin) {
        for (const [v] of neighbours(net, n)) if (paths[v]) refused.push({ from: v, to: n, path: paths[v]! })
        continue
      }
      let best: string[] | null = null
      for (const [v] of neighbours(net, n)) {
        const p = paths[v]
        if (!p) continue
        if (p.includes(n)) refused.push({ from: v, to: n, path: p })
        else if (!best || p.length + 1 < best.length) best = [n, ...p]
      }
      next[n] = best
    }
    const same = JSON.stringify(next) === JSON.stringify(paths)
    paths = next
    if (same) {
      out.push({ paths, refused })
      return out
    }
    out.push({ paths, refused })
  }
}
