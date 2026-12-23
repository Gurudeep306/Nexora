/* Nexora Motion, discrete, chapter 14: the views of covers and independent sets. */
import { view, type Views } from '../../compiler/view.ts'
import { columns, neighbours, type Graph } from '../graph.ts'
import type { Pair } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { covers, largestMatching, maximalIndependent, most, smallestCovers } from './algorithms.ts'
import { drawn, graphControl, list, many, names, rowsControl, start, type Drawn, type Rows } from './shared.ts'

const rest = (g: Graph, s: string[]) => g.names.filter((v) => !s.includes(v))
/** Among equally small sets, the one whose members come next to each other last: 'b d' before 'a b'. */
const nicest = (g: Graph, all: string[][]) => [...all].sort((a, b) => g.edges.filter((e) => a.includes(e[0]) && a.includes(e[1])).length - g.edges.filter((e) => b.includes(e[0]) && b.includes(e[1])).length)[0]

export const coverViews: Views = {
  /** A smallest cover, and the independent set that is left. */
  cover: view<{ tries: Drawn[] }>({
    controls: (d) => [graphControl(d.tries)],
    make(d, { g: text }) {
      const { g, at } = drawn(d.tries, text)
      const { m, n } = start('cover', 'Cover and independent set', at, g.edges)
      const M = largestMatching(g)
      const S = nicest(g, smallestCovers(g))
      n.step('Choose vertices that touch every edge', 'That is a vertex cover. How few are enough?')
      M.forEach(([a, b]) => n.markEdge(a, b, 'now'))
      n.step(`${many(M.length, 'edge')} that never meet: at least ${M.length}`, `${names(M)} have no common end, so each needs a cover vertex of its own.`)
      n.calm(true)
      S.forEach((v) => {
        n.calm().mark(v, 'on')
        neighbours(g, v).forEach((w) => n.markEdge(v, w, 'on'))
        const open = g.edges.filter((e) => n.edge(e[0], e[1]).tone !== 'on').length
        n.step(`${v} into the cover`, `It touches ${many(neighbours(g, v).length, 'edge')}. ${open ? `${many(open, 'edge is', 'edges are')} left.` : 'No edge is left.'}`)
      })
      n.calm()
      n.step(`The smallest cover has ${S.length}`, S.length === M.length ? `It is as small as the matching allows, so it is a smallest one.` : `Every set of ${S.length - 1} misses some edge. The matching only promised ${M.length}. In a graph with an odd cycle the two numbers can differ.`)
      const I = rest(g, S)
      n.calm(true).mark(I, 'on').mark(S, 'gone')
      for (const e of n.edges.values()) e.tone = 'seen'
      m.table('t', ['cover', 'rest', 'n'], [[S.length, I.length, g.names.length]])
      n.step(`Turn it round: ${I.length ? I.join(', ') : 'nobody'}`, `An edge between two of these would have no end in the cover. So they are independent, and the largest such set: ${S.length} + ${I.length} = ${g.names.length}.`)
      return n.done()
    },
  }),

  /** Every smallest cover, and how often each vertex is in one. */
  covers: view<{ tries: Drawn[] }>({
    controls: (d) => [graphControl(d.tries)],
    make(d, { g: text }) {
      const { g, at } = drawn(d.tries, text)
      const all = smallestCovers(g)
      if (all.length > 16) throw new Error(`This graph has ${all.length} smallest covers. Use one with at most 16.`)
      const k = all[0].length
      const { n } = start('covers', 'Who is in every smallest cover?', at, g.edges)
      const seen = Object.fromEntries(g.names.map((v) => [v, 0]))
      n.step(`The smallest cover has k = ${k}`, `There ${all.length > 1 ? `are ${all.length} covers` : 'is one cover'} of that size. The number beside a vertex counts how many of them it is in.`)
      all.forEach((S, i) => {
        S.forEach((v) => seen[v]++)
        n.calm(true).mark(S, 'on')
        g.names.forEach((v) => n.tag(v, seen[v]))
        n.step(`Cover ${i + 1}: ${S.join(', ')}`, 'Every edge has an end in it.')
      })
      const sure = g.names.filter((v) => seen[v] === all.length)
      const big = g.names.filter((v) => neighbours(g, v).length > k)
      n.calm(true).mark(sure, 'on')
      n.step(sure.length ? `In every one: ${list(sure)}` : 'No vertex is in every one', big.length ? `${list(big)} ${big.length > 1 ? 'have' : 'has'} a degree above k = ${k}. Leave such a vertex out, and all its neighbours must go in: too many. So it is always there.` : `No vertex has more than ${k} neighbours, so nothing forces one in by degree alone.`)
      return n.done()
    },
  }),

  /** The reader taps a smallest cover. */
  touch: view<Omit<Drawn, 'name'> & { answer: string; clue?: string }>({
    task(d) {
      const { g, at } = drawn([d], d.graph)
      const board = () => start('touch', 'Your cover', at, g.edges).n
      const k = smallestCovers(g)[0].length
      return {
        ask: 'Tap a smallest vertex cover: every edge needs at least one chosen end.',
        clue: d.clue,
        tap: { key: 'c', picture: board().picture(), pick: 'nodes' } as NetTap,
        gaps: [],
        answer: { c: d.answer },
        check({ c }) {
          const S = [...tapped(c).keys()]
          if (!S.length) return { ok: false, say: 'Choose at least one vertex.' }
          const n = board().mark(S, 'on')
          if (!covers(g, S)) {
            const open = g.edges.filter(([a, b]) => !S.includes(a) && !S.includes(b))
            open.forEach(([a, b]) => n.markEdge(a, b, 'bad'))
            n.step(`${many(open.length, 'edge has', 'edges have')} no chosen end`, `Look at ${names(open.slice(0, 3))}: one of the two ends must go in.`)
            return { ok: false, say: `Not a cover yet: ${names([open[0]])} is not touched.`, show: n.done() }
          }
          if (S.length === k) return { ok: true, say: `Right: ${k} vertices touch every edge. The other ${g.names.length - k} are an independent set.` }
          const M = largestMatching(g)
          M.forEach(([a, b]) => n.markEdge(a, b, 'now'))
          n.step(`These edges never meet: ${names(M)}`, `They need at least ${M.length} vertices. You used ${S.length}, and a smaller cover exists.`)
          return { ok: false, say: `A cover, but ${S.length} is not the fewest.`, show: n.done() }
        },
      }
    },
  }),

  /** A maximal independent set, with few or with many vertices. */
  block: view<{ tries: Drawn[]; how?: 'few' | 'many' }>({
    controls: (d) => [graphControl(d.tries), { kind: 'choice', key: 'h', label: 'Choose', options: [['few', 'As few as possible'], ['many', 'As many as possible']], value: d.how }],
    make(d, { g: text, h }) {
      const { g, at } = drawn(d.tries, text, 9)
      const { n } = start('block', 'Choose until nobody is left', at, g.edges)
      const all = maximalIndependent(g)
      const size = h === 'few' ? all[0].length : all[all.length - 1].length
      // Few: those that share no blocked neighbour come first.
      const same = all.filter((s) => s.length === size)
      const S = same[0]
      n.step('Chosen vertices may not be joined', 'Each choice blocks its neighbours. Stop when every vertex is chosen or blocked: the set is then maximal.')
      const done = new Set<string>()
      for (const v of S) {
        const fresh = neighbours(g, v).filter((w) => !done.has(w))
        n.calm()
        n.mark(v, 'on')
        done.add(v)
        neighbours(g, v).forEach((w) => {
          done.add(w)
          n.mark(w, 'gone').markEdge(v, w, 'on')
        })
        ;[...done].filter((w) => !S.includes(w)).forEach((w) => n.mark(w, 'gone'))
        n.step(`Choose ${v}`, fresh.length ? `It settles ${many(fresh.length + 1, 'vertex', 'vertices')}: ${list(['itself', ...fresh.sort()])}.` : 'It settles only itself; its neighbours were blocked before.')
      }
      const D = most(g)
      const least = Math.ceil(g.names.length / (D + 1))
      n.step(`Maximal with ${many(S.length, 'vertex', 'vertices')}: ${S.join(', ')}`, h === 'few' ? `One choice settles at most Δ + 1 = ${D + 1} vertices, so at least ${g.names.length} ÷ ${D + 1}, rounded up, are needed: ${least}.${least === S.length ? '' : ` This graph needs ${S.length}.`}` : `No independent set is larger. The smallest maximal one has ${all[0].length}.`)
      return n.done()
    },
  }),

  /** Non-zero cells as edges between rows and columns: chosen cells against covering lines. */
  cells: view<{ tries: Rows[] }>({
    controls: (d) => [rowsControl(d.tries, 'Your own table: one line of 0 and 1 for each row')],
    make(_, { g: text }) {
      const rows = text.trim().split(/[\s,;]+/)
      if (rows.length > 4 || rows.some((r) => !/^[01]{1,4}$/.test(r) || r.length !== rows[0].length) || !text.includes('1')) throw new Error('Write 1 to 4 rows of up to 4 digits, 0 or 1, all of the same length, with at least one 1.')
      const R = rows.map((_, i) => `r${i + 1}`)
      const C = [...rows[0]].map((_, i) => `c${i + 1}`)
      const g: Graph = { names: [...R, ...C], edges: rows.flatMap((r, i) => [...r].flatMap((x, j): Pair[] => (x === '1' ? [[R[i], C[j]]] : []))) }
      const { m, n } = start('cells', 'Cells against lines', columns(R, C), g.edges)
      const t = m.grid('t', rows.map((r) => [...r]), { rowHeads: R, colHeads: C })
      const cell = (e: Pair): [number, number] => (e[0][0] === 'r' ? [R.indexOf(e[0]), C.indexOf(e[1])] : [R.indexOf(e[1]), C.indexOf(e[0])])
      n.step(`${many(g.edges.length, 'non-zero cell')}, so ${many(g.edges.length, 'edge')}`, 'A cell joins its row to its column. Two cells share a line exactly when the two edges meet.')
      const M = largestMatching(g).sort((a, b) => cell(a)[0] - cell(b)[0])
      M.forEach((e, i) => {
        n.calm().mark([e[0], e[1]], 'on').markEdge(e[0], e[1], 'on')
        t.mark(...cell(e), 'active')
        n.step(`Choose the cell in ${list(e.slice(0, 2).map(String).sort().reverse())}`, i ? 'It shares no row and no column with the cells before.' : 'Its row and its column are now used up.')
      })
      const uneven = (x: string[]) => Math.abs(2 * x.filter((v) => v[0] === 'r').length - x.length)
      const S = smallestCovers(g).sort((a, b) => uneven(a) - uneven(b))[0]
      n.calm()
      n.mark([...R, ...C], null).mark(S, 'now')
      S.forEach((v, i) => (v[0] === 'r' ? t.region(`l${i}`, R.indexOf(v), 0, R.indexOf(v), C.length - 1, 'visited') : t.region(`l${i}`, 0, C.indexOf(v), R.length - 1, C.indexOf(v), 'visited')))
      n.step(`${many(S.length, 'line covers', 'lines cover')} every 1: ${S.join(', ')}`, 'Lines that hit every non-zero cell are vertices that touch every edge: a vertex cover.')
      n.step(`${M.length} cells and ${S.length} lines: equal`, 'Two chosen cells never share a line, so cells ≤ lines for every cover. Rows and columns are two sides, so the largest and the smallest number meet.')
      return n.done()
    },
  }),
}
