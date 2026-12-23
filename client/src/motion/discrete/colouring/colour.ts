/* Nexora Motion, discrete, chapter 14: the views that colour vertices. */
import { view, type Views } from '../../compiler/view.ts'
import { circle, columns, cube, neighbours, petersen, wheel, type Graph } from '../graph.ts'
import { netProblems } from '../net/layout.ts'
import type { Pair, Places } from '../net/net.ts'
import { tapped, type NetColour, type NetTap } from '../net/picture.ts'
import { chromatic, cliques, colourWith, count, forced, goodOrder, greedy, layers, maximalIndependent, most, simpleOrder, waysToColour, type Colours } from './algorithms.ts'
import { bare, centred, drawn, every, graphControl, letters, list, loop, many, paint, replace, rowsControl, start, type Drawn, type Rows } from './shared.ts'

/** The usual graphs, with their usual drawings. */
export function family(kind: string, n: number): { name: string; g: Graph; at: Places } {
  const v = letters(n)
  const make = (name: string, names: string[], edges: Pair[], at: Places) => ({ name, g: { names, edges }, at })
  if (kind === 'cycle') return make(`Cycle C${n}`, v, loop(v), circle(v))
  if (kind === 'wheel') return make(`Wheel with a rim of ${n}`, [...v, 'o'], [...loop(v), ...v.map((x): Pair => ['o', x])], wheel('o', v, Math.max(1, n / 5)))
  if (kind === 'complete') return make(`Complete graph K${n}`, v, every(v), circle(v))
  if (kind === 'bipartite') {
    const w = ['p', 'q', 'r']
    return make(`K${n},3`, [...v, ...w], v.flatMap((a) => w.map((b): Pair => [a, b])), centred(columns(v, w)))
  }
  const [p, q] = kind === 'cube' ? [letters(4), letters(4, 4)] : [letters(5), letters(5, 5)]
  if (kind === 'cube') return make('Cube Q3', [...p, ...q], [...loop(p), ...loop(q), ...p.map((a, i): Pair => [a, q[i]])], cube(p, q))
  return make('Petersen graph', [...p, ...q], [...loop(p), ...p.map((a, i): Pair => [a, q[i]]), ...q.map((a, i): Pair => [a, q[(i + 2) % 5]])], petersen(p, q))
}
const classes = (on: Colours) => Array.from({ length: count(on) }, (_, k) => [...on].filter(([, c]) => c === k + 1).map(([v]) => v).sort())
const best = (g: Graph) => {
  const first = cliques(g)[0]
  return greedy(g, goodOrder(g, first))
}

/** What GATE claims about k = χ, tested on one graph: the two numbers compared, and whether the claim holds. */
const CLAIMS: Record<string, { name: string; of: (g: Graph, k: number) => [number, number]; true: string; false: string }> = {
  clique: { name: 'has a K with k vertices', of: (g, k) => [k, cliques(g)[0].length], true: '', false: 'An odd cycle needs 3 colours and has no triangle. Colours can be forced by a long chain, without any clique.' },
  independent: { name: 'has n/k independent', of: (g, k) => [Math.ceil(g.names.length / k), maximalIndependent(g).at(-1)!.length], true: 'The k colours share n vertices, so some colour is on n/k or more of them. Vertices of one colour are never joined.', false: '' },
  edges: { name: 'has k(k − 1)/2 edges', of: (g, k) => [(k * (k - 1)) / 2, g.edges.length], true: 'Between any two colours there is an edge, or the two could be one colour. So every pair of colours has an edge of its own.', false: '' },
  degree: { name: 'has a degree of k', of: (g, k) => [k, most(g)], true: '', false: 'In a complete graph every vertex has degree k − 1. Only k − 1 is promised.' },
  low: { name: 'has a degree of k − 1', of: (g, k) => [k - 1, most(g)], true: 'If every degree were below k − 1, greedy colouring would need fewer than k colours.', false: '' },
}

export const colourViews: Views = {
  /** χ of the reader's graph: a clique from below, a clash when that is not enough, a colouring from above. */
  chromatic: view<{ tries: Drawn[]; most?: number }>({
    controls: (d) => [graphControl(d.tries)],
    make(d, { g: text }) {
      const { g, at } = drawn(d.tries, text, d.most)
      const { n } = start('chromatic', 'A clique from below, a colouring from above', at, g.edges)
      const k = chromatic(g)
      const chain = k > 2 ? forced(g, k - 1) : null
      const clique = chain && chain.first.length === k - 1 ? chain.first : cliques(g)[0]
      n.step(`${many(g.names.length, 'vertex', 'vertices')}, ${many(g.edges.length, 'edge')}`, 'Look first for the largest group in which everyone is joined to everyone. It needs a colour for each of its members.')
      const show = () => {
        n.mark(clique, 'on')
        clique.forEach((a, i) => clique.slice(i + 1).forEach((b) => n.markEdge(a, b, 'on')))
      }
      show()
      n.step(clique.length < 2 ? 'No edges: one colour is enough' : clique.length === 2 ? `${clique.join(' and ')} are joined: at least 2 colours` : `${list(clique)} are all joined: at least ${clique.length}`, clique.length < 2 ? 'Nothing stops two vertices from having the same colour.' : 'No two of them can share a colour. This is the lower bound.')
      const first: Colours = new Map(clique.map((v, i) => [v, i + 1]))
      if (k > clique.length && chain) {
        paint(n.calm(true), first)
        n.step(`Try with only ${k - 1} colours`, `Give ${list(clique)} the colours ${list(clique.map((_, i) => i + 1))}. Which of them gets which does not matter.`)
        for (const x of chain.moves) {
          n.calm(true).mark(x.v, 'now')
          x.from.forEach((w) => n.markEdge(x.v, w, 'now'))
          paint(n, new Map([[x.v, x.colour]]))
          n.step(`${x.v} must take colour ${x.colour}`, `${list(x.from)} ${x.from.length > 1 ? 'hold the other colours' : 'holds the other colour'}. There is no choice.`)
        }
        const { v, from } = chain.clash
        n.calm(true).mark(v, 'bad')
        from.forEach((w) => n.markEdge(v, w, 'bad'))
        n.step(`${v} has no colour left`, `Its neighbours ${list(from)} hold ${k === 3 ? 'both colours' : `all ${k - 1} colours`}. Every move was forced, so ${k - 1} colours are not enough.`)
        bare(n)
      } else if (k > clique.length) {
        n.calm(true)
        n.step(`${k - 1} colours are not enough`, `No single chain of forced colours shows it here. The figure tried every colouring with ${k - 1} colours, and each one has a clash.`)
      }
      n.calm(true)
      paint(n, first)
      n.step(clique.length < 2 ? 'Start anywhere' : 'Colour the clique first', `${clique.map((v, i) => `${v} takes ${i + 1}`).join(', ')}. Now give each other vertex the lowest colour that is free.`)
      const on = greedy(g, goodOrder(g, clique))
      for (const [v, c] of on) {
        if (first.has(v)) continue
        const seen = [...new Set(neighbours(g, v).flatMap((w) => (n.node(w).tag ? [Number(n.node(w).tag)] : [])))].sort()
        n.calm(true).mark(v, 'now')
        neighbours(g, v).forEach((w) => n.node(w).tag && n.markEdge(v, w, 'now'))
        paint(n, new Map([[v, c]]))
        n.step(`${v} takes colour ${c}`, seen.length ? `Its coloured neighbours have ${list(seen)}. The lowest colour that is free is ${c}.` : 'None of its neighbours has a colour yet, so 1 is free.')
      }
      n.calm(true)
      n.step(`The chromatic number is ${k}`, `${k} colours are enough: every edge joins two different ones. And fewer are not, so χ = ${k}.`)
      return n.done()
    },
  }),

  /** The usual graphs, one colour class after the other, with the numbers GATE compares. */
  family: view<{ kinds?: string[]; kind?: string; n?: number }>({
    controls: (d) => {
      const all: [string, string][] = [['cycle', 'Cycle'], ['wheel', 'Wheel'], ['complete', 'Complete'], ['bipartite', 'Kₙ,₃'], ['cube', 'Cube'], ['petersen', 'Petersen']]
      return [
        { kind: 'choice', key: 'k', label: 'Graph', options: d.kinds ? all.filter(([v]) => d.kinds!.includes(v)) : all, value: d.kind },
        { kind: 'number', key: 'n', label: 'n', min: 3, max: 6, value: d.n ?? 5 },
      ]
    },
    make(_, { k: kind, n: size }) {
      const f = family(kind, Number(size))
      const { m, n } = start('family', f.name, f.at, f.g.edges)
      const fixed = kind === 'cube' || kind === 'petersen'
      const t = m.table('facts', ['χ', 'clique', 'Δ'], [['?', cliques(f.g)[0].length, most(f.g)]])
      n.step(f.name, `${f.g.names.length} vertices and ${f.g.edges.length} edges${fixed ? '; this graph has one size only' : ''}. The table shows its largest clique and its largest degree.`)
      const cs = classes(best(f.g))
      cs.forEach((c, i) => {
        n.calm(true).mark(c, 'now')
        paint(n, new Map(c.map((v) => [v, i + 1])))
        n.step(`Colour ${i + 1}: ${c.join(', ')}`, c.length > 1 ? 'No two of these are joined, so one colour serves them all.' : i ? 'This vertex is joined to a vertex of every colour used so far, so it needs a new one.' : 'Start with any vertex. No other one can share its colour.')
      })
      n.calm(true)
      t.set(t.ids()[0], 0, cs.length)
      const odd = Number(size) % 2 === 1
      const why = {
        cycle: odd ? 'The two colours take turns, and round an odd cycle the last vertex meets the first. It needs a third colour.' : 'The two colours take turns and fit when the cycle closes, because its length is even.',
        wheel: `The hub is joined to the whole rim, so its colour is its own. The rim is a cycle of ${size} and needs ${odd ? 3 : 2}.`,
        complete: 'Every two vertices are joined, so no colour can be used twice.',
        bipartite: 'All edges run between the two sides: one colour for each side, whatever the degrees are.',
        cube: 'Each edge changes one bit, so it joins an even number of 1s to an odd number. Two colours, in every dimension.',
        petersen: 'The outer cycle has 5 vertices, so 2 colours fail. There is no triangle, and still 3 are needed.',
      }[kind]!
      n.step(`χ = ${cs.length}`, why)
      return n.done()
    },
  }),

  /** One claim about χ = k tested on four graphs. */
  claims: view<{ claims?: string[]; graphs?: [string, number][] }>({
    controls: (d) => [{ kind: 'choice', key: 'c', label: 'A graph with χ = k …', options: Object.entries(CLAIMS).filter(([v]) => !d.claims || d.claims.includes(v)).map(([v, c]) => [v, c.name]) }],
    make(d, { c }) {
      const claim = CLAIMS[c]
      const graphs = (d.graphs ?? [['bipartite', 3], ['complete', 4], ['cycle', 5], ['wheel', 5]] as [string, number][]).map(([k, n]) => family(k, n))
      const { m, n } = start('claims', `“${claim.name}”: is it always true?`, graphs[0].at, graphs[0].g.edges)
      const short = (x: string) => x.replace(/^.* (?=[CKQ]\d)/, '').replace(/^Wheel.*/, 'wheel')
      const t = m.table('t', ['on', 'asks', 'has'], [])
      let bad: { f: (typeof graphs)[number]; on: Colours; row: string } | null = null
      for (const f of graphs) {
        replace(n, f.at, f.g.edges)
        const on = best(f.g)
        paint(n, on)
        const [need, has] = claim.of(f.g, count(on))
        const ok = has >= need
        t.ids().forEach((r) => t.mark(r, null))
        const row = t.add([short(f.name), need, ok ? has : `${has}✗`])
        t.mark(row, ok ? 'active' : 'error')
        if (!ok) bad ??= { f, on, row }
        n.step(`${f.name}: ${ok ? 'the claim holds' : 'the claim fails'}`, `k = ${count(on)}. The claim asks for at least ${need}${c === 'independent' ? ` (${f.g.names.length} ÷ ${count(on)}, rounded up)` : ''}, and the graph has ${has}.`)
      }
      t.ids().forEach((r) => t.mark(r, null))
      if (bad) {
        paint(replace(n, bad.f.at, bad.f.g.edges), bad.on)
        t.mark(bad.row, 'error')
        n.step(`Not always true: ${short(bad.f.name)} breaks it`, `${claim.false} One graph is enough to reject an option.`)
      } else n.step('No graph here breaks it, and none can', `${claim.true}`)
      return n.done()
    },
  }),

  /** Greedy colouring of one graph in the order the reader gives. */
  greedy: view<Omit<Drawn, 'name'> & { orders: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'o', label: 'Your own order of the vertices', tries: d.orders, max: 30 }],
    make(d, { o }) {
      const { g, at } = drawn([d], d.graph)
      const order = o.trim().split(/[\s,]+/).filter(Boolean)
      const lost = g.names.filter((v) => !order.includes(v))
      if (order.length !== g.names.length || lost.length || order.some((v) => !g.names.includes(v))) throw new Error(`Write each of ${g.names.join(' ')} once, in any order.`)
      const { m, n } = start('greedy', 'Each vertex takes the lowest free colour', at, g.edges)
      n.step(`The order: ${order.join(' ')}`, 'One vertex after the other takes the lowest colour that none of its neighbours has. Nothing is ever changed again.')
      const on = greedy(g, order)
      const done = new Set<string>()
      for (const v of order) {
        const see = neighbours(g, v).filter((w) => done.has(w))
        const used = [...new Set(see.map((w) => on.get(w)!))].sort()
        n.calm(true).mark(v, 'now')
        see.forEach((w) => n.markEdge(v, w, 'now'))
        paint(n, new Map([[v, on.get(v)!]]))
        done.add(v)
        n.step(`${v} takes colour ${on.get(v)}`, used.length ? `It sees ${list(used)}, so the lowest free colour is ${on.get(v)}.` : 'It sees no colour yet.')
      }
      n.calm(true)
      const [k, x, D] = [count(on), chromatic(g), most(g)]
      m.table('t', ['used', 'χ', 'Δ + 1'], [[k, x, D + 1]])
      n.step(k === x ? `${k} colours: this order is a best one` : `${k} colours, and ${x} would do`, k === x ? `A best order always exists, but nobody tells you which. In every order greedy stays within Δ + 1 = ${D + 1}.` : `The order was bad. Greedy only promises Δ + 1 = ${D + 1}: a vertex has at most Δ neighbours, and they block at most Δ colours.`)
      return n.done()
    },
  }),

  /** A map of letters becomes a planar graph and gets at most four colours. */
  map: view<{ tries: Rows[] }>({
    controls: (d) => [rowsControl(d.tries, 'Your own map: one line for each row, one letter for each region')],
    make(_, { g: text }) {
      const rows = text.trim().toUpperCase().split(/\s+/)
      if (rows.length > 5 || rows.some((r) => r.length !== rows[0].length || !/^[A-Z]{2,6}$/.test(r))) throw new Error('Write 1 to 5 rows of 2 to 6 letters, all of the same length.')
      const land = [...new Set(rows.join(''))].sort()
      if (land.length > 8) throw new Error('Use at most 8 regions.')
      const cells = (v: string) => rows.flatMap((r, y) => [...r].flatMap((c, x): [number, number][] => (c === v ? [[x, y]] : [])))
      const touch = ([a, b]: [number, number], [c, d]: [number, number]) => Math.abs(a - c) + Math.abs(b - d) === 1
      for (const v of land) {
        const all = cells(v)
        const part = [all[0]]
        for (const c of part) for (const x of all) if (!part.includes(x) && touch(c, x)) part.push(x)
        if (part.length < all.length) throw new Error(`${v} is in two pieces. A region must hold together, or four colours need not be enough.`)
      }
      const edges = every(land).filter(([a, b]) => cells(a).some((c) => cells(b).some((x) => touch(c, x))))
      const mid = (v: string): [number, number] => {
        const all = cells(v)
        return [(all.reduce((s, c) => s + c[0], 0) / all.length) * 0.62, (all.reduce((s, c) => s + c[1], 0) / all.length) * 0.62]
      }
      let at: Places = Object.fromEntries(land.map((v) => [v, mid(v)]))
      const { n: test } = start('map', '', at, edges)
      if (netProblems([test.picture()]).length) at = circle(land)
      const { m, n } = start('map', 'From a map to a graph to four colours', at, [])
      const grid = m.grid('map', rows.map((r) => [...r]), { title: 'The map' })
      n.step(`${many(land.length, 'region')}: one vertex for each`, 'Regions that share a border must differ. Touching only at a corner does not count.')
      for (const [a, b] of edges) n.join(a, b)
      n.step(`${many(edges.length, 'border')}: one edge for each`, 'The graph of a map is planar. So a question about maps is a question about planar graphs.')
      const g = { names: land, edges }
      const cs = classes(best(g))
      cs.forEach((c, i) => {
        n.calm(true).mark(c, 'now')
        paint(n, new Map(c.map((v) => [v, i + 1])))
        for (const v of c) for (const [x, y] of cells(v)) grid.set(y, x, `${v}${i + 1}`)
        n.step(`Colour ${i + 1}: ${c.join(', ')}`, c.length > 1 ? 'These regions share no border.' : `${c[0]} borders a region of each colour used so far.`)
      })
      const big = [...cs].sort((a, b) => b.length - a.length)[0]
      n.calm(true).mark(big, 'on')
      n.step(`${many(cs.length, 'colour')}; the largest class has ${big.length}`, `Four colours are enough for every map. So one colour is on at least a quarter of the ${land.length} regions, and no two of those touch.`)
      return n.done()
    },
  }),

  /** Two colours by layers, or the odd cycle that forbids them. */
  layers: view<{ tries: Drawn[] }>({
    controls: (d) => [graphControl(d.tries)],
    make(d, { g: text }) {
      const { g, at } = drawn(d.tries, text)
      const { n } = start('layers', 'Two colours, or an odd cycle', centred(at), g.edges)
      n.step(`Can two colours do it?`, `${g.names.length} vertices, ${many(g.edges.length, 'edge')}. Start at ${g.names[0]} and give the colours layer by layer.`)
      const L = layers(g)
      // The layers stand under one another, one component beside the next.
      const to: Places = {}
      let x0 = 0
      for (const part of L.parts) {
        const w = Math.max(...part.map((r) => r.length))
        part.forEach((r, y) => r.forEach((v, i) => (to[v] = [x0 + (i + (w - r.length) / 2) * 0.72 + (y % 2) * 0.09, y * 0.8])))
        x0 += w * 0.72 + 0.15
      }
      n.move(centred(to))
      for (const [a, b] of g.edges) if (L.depth.get(a) === L.depth.get(b) && Math.abs(to[a][0] - to[b][0]) > 0.8) n.edge(a, b).bend = 0.3
      n.step('Sort the vertices into layers', 'Each layer holds the new neighbours of the layer before it. No edge can jump over a layer.')
      const deep = Math.max(...L.depth.values())
      for (let k = 0; k <= deep; k++) {
        const now = g.names.filter((v) => L.depth.get(v) === k)
        n.calm(true).mark(now, 'now')
        now.forEach((v) => n.colour(v, ((k % 2) + 1) as NetColour).label(v, `${v}${(k % 2) + 1}`))
        n.step(`Layer ${k}: ${now.join(', ')} ${now.length > 1 ? 'take' : 'takes'} colour ${(k % 2) + 1}`, k ? `Each has a neighbour of colour ${((k + 1) % 2) + 1} in the layer before, so the colour is forced.` : `The first vertex may take either colour.${L.parts.length > 1 ? ' Every separate piece starts again.' : ''}`)
      }
      n.calm(true)
      if (L.odd) {
        const c = L.odd
        const [a, b] = g.edges.find(([p, q]) => L.depth.get(p) === L.depth.get(q) && c.includes(p) && c.includes(q))!
        n.markEdge(a, b, 'bad').mark([a, b], 'bad')
        n.step(`The edge ${a}${b} stays inside a layer`, `${a} and ${b} are equally far from the start, so they were forced to the same colour.`)
        loop(c).forEach(([p, q]) => n.markEdge(p, q, 'bad'))
        n.mark(c, 'bad')
        n.step(`An odd cycle: ${[...c, c[0]].join(' ')}`, `Both ends lead back to one vertex by paths of equal length, and the edge adds 1: length ${c.length}. Not bipartite.`)
        return n.done()
      }
      const [p, q] = [0, 1].map((r) => g.names.filter((v) => L.depth.get(v)! % 2 === r))
      for (const [a, b] of g.edges) n.edge(a, b).bend = undefined
      if (p.length && q.length && Math.max(p.length, q.length) < 7) n.move(centred(columns(p, q)))
      n.step('No edge inside a layer: bipartite', `Even layers on one side, odd layers on the other: ${list(p)}${q.length ? ` against ${list(q)}` : ''}. Every edge crosses, so two colours are enough.`)
      return n.done()
    },
  }),

  /** The number of colourings: choices multiplied, or one edge taken away and its two ends made one. */
  ways: view<{ tries: Drawn[]; k: number }>({
    controls: (d) => [graphControl(d.tries), { kind: 'number', key: 'k', label: 'Colours', min: 2, max: 5, value: d.k }],
    make(d, { g: text, k: size }) {
      const { g, at } = drawn(d.tries, text, 7)
      const k = Number(size)
      const { n } = start('ways', 'In how many ways?', at, g.edges)
      n.step(`${many(k, 'colour')}, ${many(g.names.length, 'vertex', 'vertices')}`, 'Count every colouring in which no edge joins two equal colours. Not all colours need to be used.')
      const order = simpleOrder(g)
      if (order) {
        const by: number[] = []
        const done: string[] = []
        for (const v of order) {
          const see = neighbours(g, v).filter((w) => done.includes(w))
          by.push(Math.max(0, k - see.length))
          n.calm(true).mark(v, 'now').tag(v, by[by.length - 1])
          see.forEach((w) => n.markEdge(v, w, 'now'))
          done.push(v)
          n.step(`${v}: ${many(by[by.length - 1], 'choice')}`, see.length > 1 ? `${list(see)} are joined to one another, so they hold ${see.length} different colours: ${k} − ${see.length}.` : see.length ? `Any colour except the one of ${see[0]}: ${k} − 1.` : `No neighbour has a colour yet, so all ${k} are open.`)
        }
        n.calm(true)
        n.step(`${by.join(' × ')} = ${by.reduce((a, b) => a * b, 1)}`, 'The number of choices at each vertex does not depend on the choices before. So multiply.')
        return n.done()
      }
      const total = waysToColour(g, k)
      const [a, b] = g.edges[g.edges.length - 1]
      const open = waysToColour({ names: g.names, edges: g.edges.slice(0, -1) }, k)
      n.markEdge(a, b, 'gone').mark([a, b], 'now')
      n.step(`Forget the edge ${a}${b}: ${open} ways`, `Without it the graph is simpler to count. But now ${a} and ${b} may have the same colour.`)
      n.mark([a, b], 'bad')
      n.step(`${a} and ${b} equal: ${open - total} of them`, `Then ${a} and ${b} act as one vertex. Count that smaller graph.`)
      n.calm(true)
      n.step(`${open} − ${open - total} = ${total}`, `Take away the ways in which ${a} and ${b} are equal. This works for any edge of any graph.`)
      return n.done()
    },
  }),

  /** p vertices against n − p: how many edges can run across. */
  sides: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Vertices', min: 3, max: 9, value: d.n }],
    make(_, { n: size }) {
      const v = letters(Number(size))
      const { m, n } = start('sides', 'The most edges with two sides', columns(v.slice(0, 1), v.slice(1)), [])
      const t = m.table('t', ['sides', 'edges'], [])
      for (let p = 1; 2 * p <= v.length; p++) {
        const [l, r] = [v.slice(0, p), v.slice(p)]
        replace(n, columns(l, r), l.flatMap((a) => r.map((b): Pair => [a, b])))
        t.ids().forEach((x) => t.mark(x, null))
        t.mark(t.add([`${p} + ${v.length - p}`, p * (v.length - p)]), 'active')
        n.step(`${p} against ${v.length - p}: ${p * (v.length - p)} edges`, p === 1 ? 'Every vertex on one side is joined to every vertex on the other. More edges are not possible with these sides.' : `Moving ${v[p - 1]} across changes the product: ${p} × ${v.length - p}.`)
      }
      const top = Math.floor(v.length ** 2 / 4)
      n.step(`The most is ${top}`, `Equal sides, or as equal as possible, give the most: ${v.length}² ÷ 4${v.length % 2 ? ', rounded down' : ''}. A graph with ${v.length} vertices and more edges must have an odd cycle.`)
      return n.done()
    },
  }),

  /** The reader taps the edges of an odd cycle. */
  odd: view<Omit<Drawn, 'name'> & { answer: string; clue?: string }>({
    task(d) {
      const { g, at } = drawn([d], d.graph)
      const board = () => start('odd', 'Your edges', at, g.edges).n
      return {
        ask: 'This graph is not bipartite. Prove it: tap the edges of a cycle of odd length.',
        clue: d.clue,
        tap: { key: 'c', picture: board().picture(), pick: 'edges' } as NetTap,
        gaps: [],
        answer: { c: d.answer },
        check({ c }) {
          const es = [...tapped(c).keys()].map((e) => e.split('>') as Pair)
          if (es.length < 3) return { ok: false, say: 'A cycle has at least three edges.' }
          const sub = { names: [...new Set(es.flat() as string[])].sort(), edges: es }
          const wrong = sub.names.find((v) => neighbours(sub, v).length !== 2)
          if (wrong) return { ok: false, say: `At ${wrong} ${many(neighbours(sub, wrong).length, 'chosen edge meets', 'chosen edges meet')}. On a cycle exactly two meet at every vertex.` }
          if (layers(sub).parts.length > 1) return { ok: false, say: 'These are two separate cycles. Choose one.' }
          if (es.length % 2) return { ok: true, say: `Right: a cycle of length ${es.length}. Two colours cannot take turns around it.` }
          const L = layers(sub)
          const n = board()
          paint(n, new Map(sub.names.map((v) => [v, (L.depth.get(v)! % 2) + 1])))
          es.forEach(([a, b]) => n.markEdge(a, b, 'on'))
          n.step(`Length ${es.length} is even`, 'Two colours can take turns around this cycle, so it proves nothing.')
          return { ok: false, say: `That cycle has length ${es.length}, and an even cycle can be coloured.`, show: n.done() }
        },
      }
    },
  }),

  /** The reader colours a graph; a wrong colouring is answered with the edge that breaks it. */
  paint: view<Omit<Drawn, 'name'> & { colours: 2 | 3 | 4 | 5 | 6; answer: string; clue?: string }>({
    problems: (d) => (colourWith(drawn([d], d.graph).g, d.colours) ? [] : [`${d.colours} colours are not enough`]),
    task(d) {
      const { g, at } = drawn([d], d.graph)
      const board = () => start('paint', 'One edge breaks it', at, g.edges).n
      return {
        ask: `Colour every vertex so that no edge joins two of the same colour. You have ${d.colours} colours; tap a vertex to change its colour.`,
        clue: d.clue,
        tap: { key: 'c', picture: board().picture(), pick: 'nodes', colours: d.colours } as NetTap,
        gaps: [],
        answer: { c: d.answer },
        check({ c }) {
          const on = tapped(c)
          const left = g.names.filter((v) => !on.has(v))
          if (left.length) return { ok: false, say: `${left.join(', ')} ${left.length === 1 ? 'has' : 'have'} no colour yet.` }
          const bad = g.edges.find(([a, b]) => on.get(a) === on.get(b))
          if (!bad) return { ok: true, say: `Right: ${count(on)} colours, and the two ends of every edge differ.` }
          const n = paint(board(), on)
          n.calm(true).markEdge(bad[0], bad[1], 'bad').mark([bad[0], bad[1]], 'bad')
          n.step(`${bad[0]} and ${bad[1]} are joined and both have colour ${on.get(bad[0])}`, 'Change one of the two, then look at the neighbours of the one you changed.')
          return { ok: false, say: `Not yet: look at the edge ${bad[0]}${bad[1]}.`, show: n.done() }
        },
      }
    },
  }),
}
