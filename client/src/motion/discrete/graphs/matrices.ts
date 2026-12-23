/* Nexora Motion, discrete: the figures of lesson 11.3, graphs as matrices. */
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import { adjacency, cycles, list, neighbours, readGraph, some, times, walks, type Graph } from './facts.ts'

const eyebrow = 'Graphs as matrices'
const two = (g: Graph, text: string): [string, string] => {
  const p = text.split(/[\s,→-]+/).filter(Boolean)
  if (p.length !== 2 || p.some((v) => !g.names.includes(v))) throw new Error(`Write two vertices of the graph, such as ${g.names[0]} ${g.names[g.names.length - 1]}.`)
  return [p[0], p[1]]
}
const power = (g: Graph, k: number) => {
  const a = adjacency(g)
  let p = a
  for (let i = 1; i < k; i++) p = times(p, a)
  return p
}
/** One entry of A² worked out: every vertex is tried as the stopover. */
function square(g: Graph, p: string, q: string) {
  const a = adjacency(g)
  const [i, j] = [p, q].map((v) => g.names.indexOf(v))
  const m = motion({ id: 'graphs-square', eyebrow, title: 'One entry of A²' })
  const n = new Net(m, circle(g.names), g.edges)
  const t = m.grid('A', a, { title: 'A', rowHeads: g.names, colHeads: g.names })
  t.s.dense = true
  n.mark([p, q], 'now')
  n.step(p === q ? `Entry ${p}${p} of A²` : `Entry ${p}${q} of A²`, p === q ? `Multiply row ${p} by column ${p}. It counts walks from ${p} to a neighbour and back.` : `Multiply row ${p} by column ${q}. Each vertex is tried as a stopover between ${p} and ${q}.`)
  let sum = 0
  g.names.forEach((v, k) => {
    n.calm(true).mark([p, q], 'now')
    m.calm(false)
    t.mark(i, k, 'focus')
    if (i !== k || k !== j) t.mark(k, j, 'focus')
    const hit = a[i][k] * a[k][j]
    if (hit) {
      sum++
      n.mark(v, 'on').markEdge(p, v, 'on').markEdge(v, q, 'on')
    } else if (v !== p && v !== q) n.mark(v, 'bad')
    n.step(`Through ${v}: ${a[i][k]} × ${a[k][j]} = ${hit}`, hit ? `${p} and ${v} are joined, and ${v} and ${q} are joined. The walk ${p} ${v} ${q} counts: ${sum} so far.` : `There is no edge ${[!a[i][k] && `${p}${v}`, !a[k][j] && `${v}${q}`].filter((x, z, all) => x && all.indexOf(x) === z).join(' and no edge ')}, so no walk stops at ${v}.`)
  })
  const via = neighbours(g, p).filter((v) => neighbours(g, q).includes(v)).sort()
  n.calm(true).mark([p, q], 'now')
  m.calm(false)
  via.forEach((v) => n.mark(v, 'on'))
  n.step(`The entry is ${sum}`, p === q ? `One walk for every neighbour of ${p}. So the diagonal of A² holds the degrees.` : sum ? `The common neighbours of ${p} and ${q}: ${list(via)}. For two different vertices A² counts exactly these.` : `${p} and ${q} have no common neighbour.`)
  return n.done()
}

export const views: Views = {
  /** The matrix is filled while the edges are drawn. */
  matrix: view<{ tries: string[]; directed?: boolean }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: d.directed ? 'Your own arrows, such as ab bc' : 'Your own edges, such as ab bc', tries: d.tries, max: 28 }],
    make(d, { g: text }) {
      const g = readGraph(text, { most: 5, directed: d.directed })
      const k = g.names.length
      const m = motion({ id: 'graphs-matrix', eyebrow, title: 'The adjacency matrix' })
      const n = new Net(m, circle(g.names), [], { directed: d.directed })
      const t = m.grid('A', g.names.map(() => g.names.map(() => 0)), { title: 'A', rowHeads: g.names, colHeads: g.names })
      t.s.dense = true
      n.step(`A ${k} × ${k} table of zeros`, d.directed ? 'Row a, column b says whether there is an arrow from a to b.' : 'One row and one column for each vertex. Row a, column b says whether a and b are joined.')
      for (const [a, b] of g.edges) {
        const [i, j] = [g.names.indexOf(a), g.names.indexOf(b)]
        n.calm(true).join(a, b, { tone: 'now' }).mark([a, b], 'now')
        m.calm(false)
        t.set(i, j, 1).mark(i, j, 'active')
        if (!d.directed) t.set(j, i, 1).mark(j, i, 'active')
        n.step(`${d.directed ? `Arrow ${a} → ${b}: one 1` : `Edge ${a}${b}: two 1s`}`, d.directed ? `Only row ${a}, column ${b}. The entry in row ${b}, column ${a} stays as it is.` : `Row ${a}, column ${b} and row ${b}, column ${a}. So the matrix is its own mirror image.`)
      }
      n.calm(true)
      m.calm(false)
      const row = adjacency(g, d.directed).map((r) => r.reduce((a, b) => a + b, 0))
      const best = row.indexOf(Math.max(...row))
      g.names.forEach((_, j) => t.mark(best, j, 'focus'))
      n.mark(g.names[best], 'on')
      n.step(`Row ${g.names[best]} adds up to ${row[best]}`, d.directed ? `A row counts the arrows that leave, a column those that enter. All 1s together: ${g.edges.length}, the number of arrows.` : `A row adds up to the degree of its vertex. All 1s together: ${2 * g.edges.length} = 2 × ${g.edges.length} edges. The diagonal is 0: no loops.`)
      return n.done()
    },
  }),

  /** Vertices against edges. */
  incidence: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Your own edges, such as ab bc', tries: d.tries, max: 20 }],
    make(_, { g: text }) {
      const g = readGraph(text, { most: 5 })
      if (g.edges.length > 5) throw new Error('Use at most 5 edges here.')
      const m = motion({ id: 'graphs-incidence', eyebrow, title: 'The incidence matrix' })
      const n = new Net(m, circle(g.names), g.edges)
      const t = m.grid('B', g.names.map(() => g.edges.map(() => 0)), { title: 'Vertices against edges', rowHeads: g.names, colHeads: g.edges.map((e) => e.join('')) })
      t.s.dense = true
      n.step(`${g.names.length} rows, ${g.edges.length} columns`, 'A row for each vertex, a column for each edge. A 1 says: this vertex is an end of this edge.')
      g.edges.forEach(([a, b], j) => {
        n.calm(true).markEdge(a, b, 'now').mark([a, b], 'now')
        m.calm(false)
        for (const v of [a, b]) t.set(g.names.indexOf(v), j, 1).mark(g.names.indexOf(v), j, 'active')
        n.step(`Column ${a}${b}: two 1s`, `An edge has two ends, ${a} and ${b}. So every column adds up to 2.`)
      })
      n.calm(true)
      m.calm(false)
      n.step(`${2 * g.edges.length} ones in all`, 'Added by columns: 2 for each edge. Added by rows: the degrees. That is the handshake lemma.')
      return n.done()
    },
  }),

  square: view<{ tries: string[]; ends: string[] }>({
    controls: (d) => [
      { kind: 'text', key: 'g', label: 'Your own edges, such as ab bc', tries: d.tries, max: 28 },
      { kind: 'text', key: 'p', label: 'From and to, such as a c', tries: d.ends, max: 5 },
    ],
    make(_, { g: text, p }) {
      const g = readGraph(text, { most: 5 })
      return square(g, ...two(g, p))
    },
  }),

  /** Walks of length k between two vertices, listed one at a time beside the power of A. */
  walks: view<{ tries: string[]; ends: string[]; k: number; at?: Places }>({
    controls: (d) => [
      { kind: 'text', key: 'g', label: 'Your own edges, such as ab bc', tries: d.tries, max: 28 },
      { kind: 'text', key: 'p', label: 'From and to, such as a c', tries: d.ends, max: 5 },
      { kind: 'number', key: 'k', label: 'Edges in the walk', min: 1, max: 4, value: d.k },
    ],
    make(d, { g: text, p: ends, k: K }) {
      const g = readGraph(text, { most: 5 })
      const [p, q] = two(g, ends)
      const k = Number(K)
      const all = walks(g, k, p, q)
      const m = motion({ id: 'graphs-walks', eyebrow, title: `Walks with ${some(k, 'edge')}` })
      const n = new Net(m, d.at && g.names.every((v) => d.at![v]) ? Object.fromEntries(g.names.map((v) => [v, d.at![v]])) : circle(g.names), g.edges)
      const t = m.grid('A', power(g, k), { title: k === 1 ? 'A' : `A${'⁰¹²³⁴'[k]}`, rowHeads: g.names, colHeads: g.names })
      t.s.dense = true
      const [i, j] = [p, q].map((v) => g.names.indexOf(v))
      t.mark(i, j, 'active')
      n.mark([p, q], 'now')
      n.step(`Row ${p}, column ${q}: ${all.length}`, `So there should be ${all.length || 'no'} ${all.length === 1 ? 'walk' : 'walks'} from ${p} to ${q} with exactly ${some(k, 'edge')}. The numbers beside the vertices give the order.`)
      for (const [z, w] of all.slice(0, 8).entries()) {
        n.calm(true)
        g.names.forEach((v) => n.tag(v, w.flatMap((x, s) => (x === v ? [s + 1] : [])).join(',') || null))
        w.slice(1).forEach((v, s) => n.markEdge(w[s], v, 'on'))
        n.mark([...new Set(w)], 'on')
        const twice = new Set(w).size < w.length - (p === q ? 1 : 0)
        n.step(`Walk ${z + 1}: ${w.join(' ')}`, twice ? 'It comes back to a vertex, or uses an edge again. A walk may do that; a path may not.' : p === q ? 'It closes without meeting another vertex twice.' : 'No vertex comes twice: this walk is also a path.')
      }
      n.calm(true)
      g.names.forEach((v) => n.tag(v, null))
      n.mark([p, q], 'now')
      const paths = all.filter((w) => new Set(w).size === w.length).length
      n.step(`${some(all.length, 'walk')}, ${some(p === q ? 0 : paths, 'path')}`, `${all.length > 8 ? `The first 8 were shown. ` : ''}The power of A counts walks of exactly this length. A shorter connection does not show up in it.`)
      return n.done()
    },
  }),

  /** The trace of A³: every triangle is walked six times. */
  closed: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Your own edges, such as ab bc ca', tries: d.tries, max: 28 }],
    make(_, { g: text }) {
      const g = readGraph(text, { most: 5 })
      const all = cycles(g, 3)
      const cube = power(g, 3)
      const m = motion({ id: 'graphs-closed', eyebrow, title: 'The trace of A³' })
      const n = new Net(m, circle(g.names), g.edges)
      const t = m.grid('A', cube, { title: 'A³', rowHeads: g.names, colHeads: g.names })
      t.s.dense = true
      g.names.forEach((_, i) => t.mark(i, i, 'active'))
      const trace = cube.reduce((s, r, i) => s + r[i], 0)
      n.step(`The diagonal adds up to ${trace}`, 'Entry aa counts walks with 3 edges from a back to a. Such a walk goes round a triangle.')
      const T = all[0]
      if (T) {
        const [x, y, z] = T
        ;[[x, y, z], [x, z, y], [y, z, x], [y, x, z], [z, x, y], [z, y, x]].forEach((w, i) => {
          n.calm(true)
          w.forEach((v, s) => n.tag(v, s + 1).mark(v, s ? 'on' : 'now').markEdge(v, w[(s + 1) % 3], 'on'))
          n.step(`Walk ${i + 1}: ${w.join(' ')} ${w[0]}`, i % 2 ? `The same start, the other way round.` : `Start at ${w[0]} and go round.`)
        })
        n.calm(true)
        T.forEach((v) => n.tag(v, null))
        n.step('One triangle, six walks', '3 places to start and 2 directions. All six are on the diagonal, two for each corner.')
      }
      n.calm(true)
      all.forEach((c) => c.forEach((v, s) => n.markEdge(v, c[(s + 1) % 3], 'on')))
      n.step(`${trace} ÷ 6 = ${some(all.length, 'triangle')}`, all.length ? `${list(all.map((c) => c.join('')))}. Divide the trace of A³ by 6 to count each triangle once.` : 'There is no triangle in this graph, so no walk with 3 edges comes back to its start.')
      return n.done()
    },
  }),

  /** The reader works out entries of A². */
  entries: view<{ graph: string; ask: string[]; clue?: string }>({
    task(d) {
      const g = readGraph(d.graph, { most: 5 })
      const a2 = power(g, 2)
      const of = (e: string) => a2[g.names.indexOf(e[0])][g.names.indexOf(e[1])]
      return {
        ask: 'Work out these entries of A² from the edges alone, without multiplying matrices.',
        lines: [`Edges: ${g.edges.map((e) => e.join('')).join(', ')}`],
        clue: d.clue,
        gaps: d.ask.map((e) => ({ key: e, label: `Row ${e[0]}, column ${e[1]}`, max: 2 })),
        answer: Object.fromEntries(d.ask.map((e) => [e, `${of(e)}`])),
        check(given) {
          const off = d.ask.find((e) => (given[e] ?? '').trim() !== `${of(e)}`)
          if (!off) return { ok: true, say: 'Right: common neighbours off the diagonal, degrees on it.' }
          return { ok: false, say: `Not yet: look at row ${off[0]}, column ${off[1]}.`, show: square(g, off[0], off[1]) }
        },
      }
    },
  }),
}
