/* Nexora Motion, discrete: the figures of lesson 11.4, isomorphism, complements and line graphs. */
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle, wheel } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import { choose, complement, cycles, degree, difference, joined, lineGraph, list, pairsOf, readGraph, sameShape, some, type Graph } from './facts.ts'

const eyebrow = 'Isomorphism and complements'
type At = Places | undefined
const placed = (g: Graph, at?: At): Places => (at && g.names.every((v) => at[v]) ? Object.fromEntries(g.names.map((v) => [v, at[v]])) : circle(g.names))
/** Two graphs in one picture: the second stands clear of the first, one under the other, so that both keep their size on a phone. */
function beside(g: Graph, h: Graph, a?: At, b?: At): [Places, Places] {
  const [p, q] = [placed(g, a), placed(h, b)]
  const ys = (o: Places) => Object.values(o).map((v) => v[1])
  const gap = Math.max(...ys(p)) - Math.min(...ys(q)) + 1.2
  return [p, Object.fromEntries(Object.entries(q).map(([v, [x, y]]) => [v, [x, y + gap]]))]
}
interface Two {
  g: string[]
  h: string[]
  at?: Places
}
const readTwo = (a: string, b: string): [Graph, Graph] => {
  const [g, h] = [readGraph(a, { most: 6 }), readGraph(b, { most: 6 })]
  if (g.names.some((v) => h.names.includes(v))) throw new Error('Give the two graphs different names, such as letters and digits.')
  return [g, h]
}

export const views: Views = {
  /** Two drawings: a feature that differs, or a matching that makes one glide into the other. */
  match: view<Two>({
    controls: (d) => [
      { kind: 'text', key: 'g', label: 'First graph, such as ab bc ca', tries: d.g, max: 34 },
      { kind: 'text', key: 'h', label: 'Second graph, such as 12 23 31', tries: d.h, max: 34 },
    ],
    make(d, { g: a, h: b }) {
      const [g, h] = readTwo(a, b)
      const [p, q] = beside(g, h, d.at, d.at)
      const m = motion({ id: 'graphs-match', eyebrow, title: 'The same graph in two drawings?' })
      const n = new Net(m, { ...p, ...q }, [...g.edges, ...h.edges])
      n.step('Two drawings', 'Compare what a drawing cannot change: first the numbers of vertices and edges.')
      const no = difference(g, h)
      const stop = (title: string, why: string, bad: string[] = []) => {
        n.mark(bad, 'bad')
        n.step(title, why)
        return n.done()
      }
      if (no?.what === 'vertices' || no?.what === 'edges') return stop(`${no.of[0]} and ${no.of[1]} ${no.what}: different`, 'Equal graphs have equally many of both. One number is enough to say no.')
      n.step(`Both: ${some(g.names.length, 'vertex', 'vertices')}, ${some(g.edges.length, 'edge')}`, 'These agree, so look closer: the degrees.')
      for (const x of [g, h]) x.names.forEach((v) => n.tag(v, degree(x, v)))
      if (no?.what === 'degrees') return stop('The degrees differ', `${no.of[0]} against ${no.of[1]}. A vertex keeps its degree in every drawing, so these are two graphs.`)
      n.step('The degrees agree', `${g.names.map((v) => degree(g, v)).sort((x, y) => y - x).join(' ')} in both. That does not prove anything yet.`)
      if (no) {
        const c = [cycles(g, no.k!)[0], cycles(h, no.k!)[0]]
        for (const w of c) w?.forEach((v, i) => n.markEdge(v, w[(i + 1) % w.length], 'on').mark(v, 'on'))
        return stop(`${no.k === 3 ? 'Triangles' : `Cycles with ${no.k} vertices`}: ${no.of[0]} and ${no.of[1]}`, 'The numbers of short cycles differ, so no renaming can make the two equal. They are not isomorphic.')
      }
      const map = sameShape(g, h)
      if (!map) return stop('No matching fits', 'All these numbers agree, yet every way of pairing the vertices breaks an edge. All were tried.')
      n.calm(true)
      const order = Object.entries(map)
      order.forEach(([v, w]) => n.tag(v, w).tag(w, v))
      n.step('Pair the vertices', `${order.map(([v, w]) => `${v}–${w}`).join(', ')}. Partners have equal degrees, and neighbours go to neighbours.`)
      const shift = Math.min(...Object.values(q).map((v) => v[1])) - Math.min(...Object.values(p).map((v) => v[1]))
      n.move(Object.fromEntries(order.map(([v, w]) => [w, [p[v][0], p[v][1] + shift]])))
      n.step('Now the drawings are the same', `Each digit moved to the place of its partner, and all ${g.edges.length} edges landed on edges. The graphs are isomorphic.`)
      return n.done()
    },
  }),

  /** Missing edges come, present ones go; then the complement tries to take the old shape. */
  complement: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Your own edges; a name alone is a vertex', tries: d.tries, max: 40 }],
    make(_, { g: text }) {
      const g = readGraph(text, { most: 7 })
      const c = complement(g)
      const k = g.names.length
      const all = choose(k, 2)
      const at = circle(g.names)
      const m = motion({ id: 'graphs-complement', eyebrow, title: 'What is missing becomes the graph' })
      const n = new Net(m, at, g.edges)
      g.names.forEach((v) => n.tag(v, degree(g, v)))
      n.step(`The graph: ${some(g.edges.length, 'edge')}`, `${k} vertices have ${all} pairs. ${g.edges.length} of them are joined.`)
      c.edges.forEach(([a, b]) => n.join(a, b, { tone: 'now', dash: true }))
      n.step(`${all} − ${g.edges.length} = ${c.edges.length} missing`, 'The dashed pairs are not joined yet. Together with the edges they make the complete graph.')
      g.edges.forEach(([a, b]) => n.cut(a, b))
      c.edges.forEach(([a, b]) => (n.edge(a, b).dash = undefined))
      n.calm(true)
      g.names.forEach((v) => n.tag(v, degree(c, v)))
      n.step('The complement', `Joined and not joined have changed places. Every degree d has become ${k - 1} − d.`)
      const map = c.edges.length === g.edges.length ? sameShape(g, c) : null
      if (map) {
        n.move(Object.fromEntries(Object.entries(map).map(([v, w]) => [w, at[v]])))
        n.step('Move the vertices: the old shape again', `The graph is isomorphic to its complement. It is self-complementary, with exactly half of the ${all} pairs.`)
      } else n.step('Not the same shape', c.edges.length === g.edges.length ? 'Both have half of the pairs, yet the shapes differ. Half of the pairs is needed but not enough.' : `${g.edges.length} edges against ${c.edges.length}. A graph can only equal its complement when each has half of the ${all} pairs.`)
      return n.done()
    },
  }),

  /** Every edge grows a vertex in its middle; edges that meet are joined. */
  line: view<{ tries: string[]; at?: Places }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Your own edges, such as ab bc', tries: d.tries, max: 20 }],
    make(d, { g: text }) {
      const g = readGraph(text, { most: 6 })
      if (g.edges.length > 6) throw new Error('Use at most 6 edges here.')
      const l = lineGraph(g)
      // K4 is drawn with one vertex inside the other three, so that no two edges cross.
      const p = g.names.length === 4 && g.edges.length === 6 ? wheel(g.names[3], g.names.slice(0, 3), 1.3) : placed(g, d.at)
      const m = motion({ id: 'graphs-line', eyebrow, title: 'Edges become vertices' })
      const n = new Net(m, p, g.edges)
      n.step(`A graph with ${some(g.edges.length, 'edge')}`, 'Its line graph will have one vertex for each of these edges.')
      const mid: Places = {}
      g.edges.forEach(([a, b], i) => {
        // Two edges that cross in the middle get their vertices at different places.
        for (const t of [0.5, 0.34, 0.66]) {
          const xy: [number, number] = [p[a][0] + (p[b][0] - p[a][0]) * t, p[a][1] + (p[b][1] - p[a][1]) * t]
          mid[l.names[i]] = xy
          if (![...Object.entries(mid).filter(([v]) => v !== l.names[i]).map((x) => x[1]), ...g.names.map((v) => p[v])].some((q) => Math.hypot(q[0] - xy[0], q[1] - xy[1]) < 0.3)) break
        }
      })
      g.edges.forEach(([a, b], i) => {
        n.cut(a, b).add(l.names[i], mid[l.names[i]], { tone: 'on' })
        n.join(a, l.names[i], { tone: 'gone' }).join(l.names[i], b, { tone: 'gone' })
      })
      g.names.forEach((v) => n.mark(v, 'gone'))
      n.step(`${l.names.length} new vertices`, 'Each edge grows a vertex in its middle, named by the two ends of the edge.')
      g.names.forEach((v) => n.remove(v))
      n.calm(true).move(circle(l.names))
      const deg = (v: string) => g.edges.filter((e) => e.includes(v)).length
      n.step('Put them on a circle', 'Two of them will be joined when their edges had an end in common.')
      for (const v of g.names) {
        if (deg(v) < 2) continue
        n.calm(true)
        const mine = l.names.filter((x) => x.includes(v))
        for (const [x, y] of pairsOf(mine)) if (!n.has(x, y)) n.join(x, y, { tone: 'now' })
        n.mark(mine, 'now')
        const c = choose(mine.length, 2)
        n.step(`Edges that met at ${v}: ${some(c, 'new edge')}`, `${mine.length} edges ended at ${v}, and each two of them are joined now: C(${mine.length}, 2) = ${c}.`)
      }
      n.calm(true)
      const complete = l.edges.length === choose(l.names.length, 2) && l.names.length > 2
      const ring = l.names.length > 2 && l.edges.length === l.names.length && l.names.every((v) => degree(l, v) === 2)
      n.step(`The line graph: ${some(l.names.length, 'vertex', 'vertices')}, ${some(l.edges.length, 'edge')}`, ring && l.names.length === 3 ? 'Three edges, each two of them met: a triangle, even when the graph we began with had none.' : ring ? 'Every edge met exactly two others, so the line graph of a cycle is a cycle again.' : complete ? `All edges met in one vertex, so each two are joined: a complete graph K${l.names.length}.` : `Add C(d, 2) for every vertex of the first graph, d being its degree: ${g.names.filter((v) => deg(v) > 1).map((v) => choose(deg(v), 2)).join(' + ') || 0} = ${l.edges.length}.`)
      return n.done()
    },
  }),

  /** The reader pairs the vertices of two drawings. */
  partners: view<{ g: string; h: string; at?: Places; clue?: string }>({
    task(d) {
      const [g, h] = readTwo(d.g, d.h)
      const map = sameShape(g, h)
      if (!map) throw new Error('The two graphs are not isomorphic.')
      const draw = () => {
        const [p, q] = beside(g, h, d.at, d.at)
        return new Net(motion({ id: 'graphs-partners', eyebrow, title: 'One edge breaks it' }), { ...p, ...q }, [...g.edges, ...h.edges])
      }
      return {
        ask: 'The two graphs are the same. Give each letter a digit so that neighbours go to neighbours.',
        lines: [`Letters: ${g.edges.map((e) => e.join('')).join(', ')}`, `Digits: ${h.edges.map((e) => e.join('')).join(', ')}`],
        clue: d.clue,
        gaps: g.names.map((v) => ({ key: v, label: v, options: h.names })),
        answer: map,
        check(given) {
          const n = draw()
          const say = (bad: string, title: string, why: string) => {
            n.step(title, why)
            return { ok: false, say: bad, show: n.done() }
          }
          const free = g.names.filter((v) => !given[v])
          if (free.length) return { ok: false, say: `${list(free)} ${free.length === 1 ? 'has' : 'have'} no partner yet.` }
          const twice = h.names.find((w) => g.names.filter((v) => given[v] === w).length > 1)
          if (twice) {
            const both = g.names.filter((v) => given[v] === twice)
            n.mark([...both, twice], 'bad')
            return say(`${list(both)} have the same partner.`, `${list(both)} both go to ${twice}`, 'Every digit is used once, so that nobody is left over.')
          }
          const [on, hit] = [joined(g), joined(h)]
          const off = pairsOf(g.names).find(([a, b]) => on(a, b) !== hit(given[a], given[b]))
          if (!off) return { ok: true, say: `Right: all ${g.edges.length} edges land on edges.` }
          const [a, b] = off
          const [x, y] = [given[a], given[b]]
          n.mark([a, b, x, y], 'bad')
          if (on(a, b)) n.markEdge(a, b, 'bad')
          else n.markEdge(x, y, 'bad')
          return say(`Not yet: look at ${a} and ${b}.`, on(a, b) ? `${a}${b} is an edge, ${x}${y} is not` : `${x}${y} is an edge, ${a}${b} is not`, 'Partners must agree on this: joined stays joined, and not joined stays not joined.')
        },
      }
    },
  }),
}
