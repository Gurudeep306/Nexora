import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { needNode, parseEdges, randomEdges, wadjacency } from '../graph-basics/kit'
import { wOf } from './kit'

/*
 * Shortest paths — part 4: the pictures that come before the algorithms.
 * Fewest roads against the smallest total, and water running along the roads.
 */

const HINT = 'Roads with lengths, like A-B:4'

export const spFewestVsCheapest: Algorithm = {
  id: 'sp-fewest-vs-cheapest',
  story: true,
  title: 'Fewest roads or fewest kilometres?',
  blurb: 'Write down every route between two towns with its number of roads and its total length. The two winners need not be the same.',
  legend: { active: 'route being measured', best: 'smallest total', found: 'fewest roads' },
  inputs: [
    { name: 'edges', label: 'Roads', type: 'string', default: 'A-D:100 A-B:10 B-C:10 C-D:10 A-C:35', hint: HINT },
    { name: 'from', label: 'From', type: 'string', default: 'A' },
    { name: 'to', label: 'To', type: 'string', default: 'D' },
  ],
  code: {
    pseudo: `
look at the map                                   // @init
for each route from the start to the target
  write its number of roads and its total         // @route
the fewest roads: what BFS finds                  // @roads
the smallest total: what this chapter finds       // @total`,
  },
  run: ({ edges, from, to }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 5, maxEdges: 7 })
    const s = needNode(nodes, from, 'From')
    const g = needNode(nodes, to, 'To')
    if (s === g) throw new Error('Choose two different towns.')
    const adj = wadjacency(nodes, E, false)
    const routes: { p: string[]; len: number }[] = []
    const walk = (p: string[], len: number) => {
      const u = p[p.length - 1]
      if (u === g) {
        routes.push({ p, len })
        return
      }
      for (const { to: v, w } of adj.get(u)!) if (!p.includes(v)) walk([...p, v], len + w)
    }
    walk([s], 0)
    if (!routes.length) throw new Error(`There is no route from ${s} to ${g}.`)
    if (routes.length > 8) throw new Error('Too many routes to show. Remove a road or two.')
    routes.sort((a, b) => a.p.length - b.p.length || a.len - b.len)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'road map (km)' })
      const T = t.grid('routes', routes.map(() => ['', '', '']), { label: `every route from ${s} to ${g}`, colLabels: ['route', 'roads', 'km'] })
      const light = (i: number) => {
        G.clear()
        const { p } = routes[i]
        for (let k = 1; k < p.length; k++) G.edgeRole(p[k - 1], p[k], 'active')
      }
      t.step('init', `How do we go from ${s} to ${g}? Let us write down every route.`, { routes: routes.length })
      routes.forEach(({ p, len }, i) => {
        light(i)
        T.clear()
        T.set(i, 0, p.join(' '))
        T.set(i, 1, p.length - 1)
        T.set(i, 2, len)
        T.role(i, 0, 'active')
        t.step('route', `${p.join(' → ')}: ${p.length - 1} road${p.length > 2 ? 's' : ''}, ${len} km in all.`, { routes: routes.length })
      })
      light(0)
      T.clear()
      T.role(0, 1, 'found')
      t.step('roads', `Fewest roads: ${routes[0].p.join(' → ')}, ${routes[0].p.length - 1}. This is what BFS would answer. It is ${routes[0].len} km long.`, { km: routes[0].len })
      const b = routes.reduce((m, r, i) => (r.len < routes[m].len ? i : m), 0)
      light(b)
      T.clear()
      T.role(b, 2, 'best')
      t.step('total', `Smallest total: ${routes[b].p.join(' → ')}, ${routes[b].len} km.${b ? ' More roads, but shorter.' : ' Here both questions have the same answer.'} Listing every route works only on tiny maps, so we need a better way.`, { km: routes[b].len })
    })
  },
}

export const spWater: Algorithm = {
  id: 'sp-water',
  story: true,
  title: 'Water running along the roads',
  blurb: 'Water leaves the start at minute 0 and runs 1 km per minute along every road. The minute a town first gets wet is its shortest distance.',
  legend: { active: 'water arrives now', done: 'wet', compare: 'late water, no effect' },
  inputs: [
    { name: 'edges', label: 'Roads', type: 'string', default: 'A-B:4 A-C:1 C-B:2 B-D:5 C-D:8 D-E:3 C-E:10', hint: HINT },
    { name: 'start', label: 'Start', type: 'string', default: 'A' },
  ],
  random: () => ({ edges: randomEdges(5, 2, { weights: [1, 9] }), start: 'A' }),
  code: {
    pseudo: `
open the tap at the start, minute 0              // @tap
move the clock to the next arrival
  a dry town gets wet: note the minute, and
  water sets off along its other roads           // @wet
  a wet town: this water came too late           // @late
no water is moving any more                      // @done`,
  },
  run: ({ edges, start }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { weighted: true, maxNodes: 8, maxEdges: 14 })
    if (E.some((e) => wOf(e) <= 0)) throw new Error('Every road needs a length above 0: water cannot arrive before it leaves.')
    const s = needNode(nodes, start)
    const adj = wadjacency(nodes, E, false)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'roads (km)' })
      const wet: Record<string, number> = { [s]: 0 }
      let coming: { at: number; from: string; to: string }[] = []
      const send = (u: string) => {
        for (const { to, w } of adj.get(u)!) if (wet[to] === undefined) coming.push({ at: wet[u] + w, from: u, to })
        coming.sort((a, b) => a.at - b.at || (a.to < b.to ? -1 : 1))
      }
      const next = () => (coming.length ? `${coming[0].to} at ${coming[0].at}` : 'none')
      const paint = () => {
        G.clear()
        for (const x of nodes) if (wet[x] !== undefined) G.role(x, 'done')
      }
      send(s)
      paint()
      G.role(s, 'active').note(s, 'min 0')
      t.step('tap', `Open the tap at ${s}. Water sets off along ${coming.length} road${coming.length === 1 ? '' : 's'} at once.`, { minute: 0, 'next arrival': next() })
      let minute = 0
      while (coming.length) {
        const { at, from, to } = coming.shift()!
        minute = at
        if (wet[to] !== undefined) {
          paint()
          G.role(to, 'compare').edgeRole(from, to, 'compare')
          t.step('late', `Minute ${at}: water from ${from} reaches ${to}, which has been wet since minute ${wet[to]}. Too late to matter.`, { minute, 'next arrival': next() })
          continue
        }
        wet[to] = at
        send(to)
        paint()
        G.role(to, 'active').note(to, `min ${at}`).edgeRole(from, to, 'active')
        t.step('wet', `Minute ${at}: water from ${from} reaches ${to} for the first time (${wet[from]} + ${at - wet[from]}). So the shortest distance to ${to} is ${at}.`, { minute, 'next arrival': next() })
      }
      paint()
      const dry = nodes.filter((x) => wet[x] === undefined)
      t.step('done', `Every badge is a shortest distance from ${s}, found in order from nearest to farthest.${dry.length ? ` No road leads to ${dry.join(', ')}: distance ∞.` : ''}`, { minute, 'next arrival': 'none' })
    })
  },
}

export const algorithms4: Algorithm[] = [spFewestVsCheapest, spWater]
