/* Nexora Motion, discrete, chapter 14: the views that colour edges, and those of matchings. */
import { view, type Views } from '../../compiler/view.ts'
import { circle, columns, neighbours } from '../graph.ts'
import type { Pair, Places } from '../net/net.ts'
import { tapped, type NetColour, type NetTap } from '../net/picture.ts'
import { augmenting, edgeColours, fitting, flip, largestMatching, matchings, most, partner, pieces, serve, smallestCovers, tooManyPieces } from './algorithms.ts'
import { drawn, every, graphControl, letters, list, many, names, rowsControl, start, zigzag, type Drawn, type Rows } from './shared.ts'

const pairs = (path: string[]) => path.slice(1).map((v, i): Pair => [path[i], v])
const edgesOf = (text: string) => [...tapped(text)].map(([e, c]) => ({ e: e.split('>') as Pair, c }))
/** A vertex where two of the edges meet, and those two. */
const meet = (es: Pair[]) => {
  for (const [i, a] of es.entries()) for (const b of es.slice(i + 1)) for (const v of a) if (b.includes(v)) return { v: v!, a, b }
  return null
}

export const matchViews: Views = {
  /** χ′ of the reader's graph: one matching for each colour, taken off in turn. */
  edges: view<{ tries: Drawn[]; most?: number }>({
    controls: (d) => [graphControl(d.tries)],
    make(d, { g: text }) {
      const { g, at } = drawn(d.tries, text, d.most)
      if (!g.edges.length) throw new Error('Write at least one edge, such as ab.')
      if (g.edges.length > 20) throw new Error('Use at most 20 edges.')
      const { n } = start('edges', 'Each colour is one matching', at, g.edges)
      const D = most(g)
      const top = g.names.find((v) => neighbours(g, v).length === D)!
      n.mark(top, 'now')
      neighbours(g, top).forEach((w) => n.markEdge(top, w, 'now'))
      n.step(`${top} has degree ${D}: at least ${many(D, 'colour')}`, 'Edges that meet must have different colours, and all of these meet in one vertex.')
      const cs = edgeColours(g)
      const half = Math.floor(g.names.length / 2)
      if (cs.length > D) {
        n.calm(true)
        n.step(`${D} colours are not enough`, D * half < g.edges.length ? `One colour covers at most ${half} edges, as each edge uses up two of the ${g.names.length} vertices. ${D} × ${half} = ${D * half}, and there are ${g.edges.length} edges.` : `Every way to give ${D} colours has been tried, and each one has a clash.`)
      }
      cs.forEach((c, i) => {
        n.calm(true)
        cs.slice(0, i).flat().forEach(([a, b]) => n.markEdge(a, b, 'gone'))
        for (const [a, b] of c) {
          n.markEdge(a, b, 'on').mark([a, b], 'on')
          if (cs.length <= 6) n.edge(a, b).colour = (i + 1) as NetColour
        }
        const left = g.names.filter((v) => !c.flat().includes(v))
        n.step(`Colour ${i + 1}: ${names(c)}`.slice(0, 60), left.length ? `No two of these edges meet. ${list(left)} ${left.length > 1 ? 'have' : 'has'} no edge of this colour.` : 'No two of these edges meet, and every vertex has one: a perfect matching.')
      })
      n.calm(true)
      n.step(`${many(cs.length, 'colour')} for ${many(g.edges.length, 'edge')}`, `The largest degree is ${D}, so χ′ is ${D} or ${D + 1}. Here it is ${cs.length}.`)
      return n.done()
    },
  }),

  /** Everybody plays everybody: the circle method. */
  rounds: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Players', min: 3, max: 8, value: d.n }],
    make(_, { n: size }) {
      const k = Number(size)
      const v = letters(k)
      const odd = k % 2 === 1
      const hub = odd ? null : v[k - 1]
      const rim = odd ? v : v.slice(0, -1)
      const at: Places = { ...circle(rim, Math.max(1, rim.length / 5)), ...(hub ? { [hub]: [0, 0] as [number, number] } : {}) }
      const { m, n } = start('rounds', 'One round is one colour', at, [])
      const t = m.table('t', ['#', 'games'], [])
      n.step(`${k} players, ${(k * (k - 1)) / 2} games`, `Everybody plays everybody once, and nobody plays twice in a round. ${odd ? 'The players stand on a circle.' : `All but ${hub} stand on a circle.`}`)
      const r = rim.length
      for (let i = 0; i < r; i++) {
        const games: Pair[] = Array.from({ length: (r - 1) / 2 }, (_, j) => [rim[(i + j + 1) % r], rim[(i - j - 1 + r) % r]])
        if (hub) games.push([rim[i], hub])
        for (const e of [...n.edges.keys()]) n.cut(...(e.split('>') as [string, string]))
        n.calm(true)
        for (const [a, b] of games) n.join(a, b, { tone: 'on' }).mark([a, b], 'on')
        if (odd) n.mark(rim[i], 'now')
        if (t.ids().length > 2) t.remove(t.ids()[0])
        t.add([i + 1, names(games).replaceAll(',', '')])
        n.step(`Round ${i + 1}${odd ? `: ${rim[i]} rests` : ''}`, i ? 'The same pattern, turned by one place. Turning gives new pairs each time.' : odd ? 'Pair the others straight across. With an odd number somebody is always left over.' : `${rim[i]} plays the one in the middle; pair the others straight across.`)
      }
      n.step(`${r} rounds`, odd ? `${many((r - 1) / 2, 'game')} a round: ${(k * (k - 1)) / 2} ÷ ${(r - 1) / 2} = ${r}. So for odd n, χ′ of the complete graph is n.` : `${k / 2} games a round: ${(k * (k - 1)) / 2} ÷ ${k / 2} = ${r}. So for even n, χ′ of the complete graph is n − 1.`)
      return n.done()
    },
  }),

  /** The reader colours the edges. */
  paintedges: view<Omit<Drawn, 'name'> & { colours: 2 | 3 | 4 | 5 | 6; answer: string; clue?: string }>({
    task(d) {
      const { g, at } = drawn([d], d.graph)
      const board = () => start('paintedges', 'Two edges of one colour meet', at, g.edges).n
      return {
        ask: `Colour every edge so that edges of one colour never meet. You have ${d.colours} colours; tap an edge to change its colour.`,
        clue: d.clue,
        tap: { key: 'c', picture: board().picture(), pick: 'edges', colours: d.colours } as NetTap,
        gaps: [],
        answer: { c: d.answer },
        check({ c }) {
          const on = edgesOf(c)
          const left = g.edges.length - on.length
          if (left) return { ok: false, say: `${many(left, 'edge has', 'edges have')} no colour yet.` }
          for (let k = 1; k <= d.colours; k++) {
            const bad = meet(on.filter((x) => x.c === k).map((x) => x.e))
            if (!bad) continue
            const n = board()
            on.forEach((x) => (n.edge(x.e[0], x.e[1]).colour = x.c as NetColour))
            for (const [a, b] of [bad.a, bad.b]) n.markEdge(a, b, 'bad')
            n.mark(bad.v, 'bad')
            n.step(`Two edges of colour ${k} meet at ${bad.v}`, `At ${bad.v} every edge needs a colour of its own. Change ${names([bad.a])} or ${names([bad.b])}.`)
            return { ok: false, say: `Not yet: look at ${bad.v}.`, show: n.done() }
          }
          return { ok: true, say: `Right: ${new Set(on.map((x) => x.c)).size} colours, and each colour is a matching.` }
        },
      }
    },
  }),

  /** M(n) = M(n − 1) + M(n − 2), as the path grows. */
  path: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Vertices on the path', min: 2, max: 9, value: d.n }],
    make(_, { n: size }) {
      const v = letters(Number(size))
      const { m, n } = start('path', 'The last vertex decides', zigzag(v), pairs(v))
      const M = [1, 1]
      const t = m.table('t', ['vertices', 'matchings'], [['0', '1'], ['1', '1']])
      n.step(`A path of ${v.length} vertices`, 'Count the sets of edges in which no two meet. The empty set counts: with 0 or 1 vertex it is the only one.')
      for (let k = 2; k <= v.length; k++) {
        M[k] = M[k - 1] + M[k - 2]
        const [x, y] = [v[k - 1], v[k - 2]]
        n.calm(true).mark(v.slice(k), 'gone').mark(x, 'now').markEdge(y, x, 'now')
        pairs(v.slice(k - 1)).forEach(([a, b]) => n.markEdge(a, b, 'gone'))
        t.ids().forEach((r) => t.mark(r, null))
        if (t.ids().length > 2) t.remove(t.ids()[0])
        t.ids().forEach((r) => t.mark(r, 'visited'))
        t.mark(t.add([k, M[k]]), 'active')
        n.step(`${k} vertices: ${M[k - 1]} + ${M[k - 2]} = ${M[k]}`, `Leave ${x} free: the count for ${k - 1}, which is ${M[k - 1]}. Or take the edge ${y}${x}: then ${y} is used up too, and the count for ${k - 2} is ${M[k - 2]}.`)
      }
      n.calm(true)
      const by = Array.from({ length: Math.floor(v.length / 2) + 1 }, (_, k) => matchings({ names: v, edges: pairs(v) }).filter((x) => x.length === k).length)
      n.step(`${M[v.length]} matchings`, `Counted by size, with 0, 1, 2, … edges: ${by.join(' + ')} = ${M[v.length]}. Both ways agree.`)
      return n.done()
    },
  }),

  /** Perfect matchings of Kₙ and Kₖ,ₖ: the first free vertex picks its partner. */
  partners: view<{ kind: 'complete' | 'bipartite'; n: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'k', label: 'Graph', options: [['complete', 'Complete'], ['bipartite', 'Two sides']], value: d.kind },
      { kind: 'number', key: 'n', label: 'Pairs', min: 2, max: 4, value: d.n },
    ],
    make(_, { k: kind, n: size }) {
      const p = Number(size)
      const two = kind === 'bipartite'
      const v = letters(2 * p)
      const [l, r] = [v.slice(0, p), v.slice(p)]
      const { n } = start('partners', 'The first free vertex picks', two ? columns(l, r) : circle(v), two ? l.flatMap((a) => r.map((b): Pair => [a, b])) : every(v))
      const what = two ? `Every one of ${list(l)} is joined to every one of ${list(r)}.` : `All ${2 * p} vertices are joined to one another.`
      n.step(`${p} pairs from ${2 * p} vertices`, `${what} In a perfect matching everybody has exactly one partner.`)
      const free = [...v]
      const got: Pair[] = []
      const ways: number[] = []
      while (free.length) {
        const a = free.shift()!
        const can = two ? free.filter((x) => r.includes(x)) : free
        const b = can[Math.floor(can.length / 2)]
        n.calm(true)
        for (const e of n.edges.values()) e.tone = 'gone'
        got.forEach(([x, y]) => n.markEdge(x, y, 'on').mark([x, y], 'on'))
        can.forEach((x) => n.markEdge(a, x, 'now'))
        n.mark(a, 'now')
        ways.push(can.length)
        n.step(`${a} has ${many(can.length, 'choice')}`, `${a} is the first one without a partner. It can take ${list(can)}; here it takes ${b}.`)
        got.push([a, b])
        free.splice(free.indexOf(b), 1)
      }
      for (const k of [...n.edges.keys()]) if (!got.some(([x, y]) => n.edgeId(x, y) === k)) n.edges.delete(k)
      got.forEach(([x, y]) => n.markEdge(x, y, 'on').mark([x, y], 'on'))
      n.step(`${ways.join(' × ')} = ${ways.reduce((a, b) => a * b, 1)} perfect matchings`, 'The number of choices is the same whatever was picked before, so multiply. The first free vertex is fixed, so nothing is counted twice.')
      return n.done()
    },
  }),

  /** Every matching of a small graph, one after the other. */
  every: view<{ tries: Drawn[]; perfect?: boolean }>({
    controls: (d) => [graphControl(d.tries)],
    make(d, { g: text }) {
      const { g, at } = drawn(d.tries, text)
      const all = matchings(g).filter((x) => !d.perfect || 2 * x.length === g.names.length)
      if (all.length > 30) throw new Error(`This graph has ${all.length} matchings. Use one with at most 30, or count with a rule.`)
      const { m, n } = start('every', d.perfect ? 'Every perfect matching' : 'Every matching, by size', at, g.edges)
      const sizes = [...new Set(all.map((x) => x.length))]
      const t = m.table('t', ['edges', 'matchings'], sizes.map((s) => [s, 0]))
      n.step(d.perfect ? 'Every vertex must get a partner' : 'Which sets of edges never meet?', d.perfect ? 'Start with the vertex that has the fewest choices.' : 'The empty set is one of them. Then come the single edges, then the pairs that do not meet, and so on.')
      const seen: Record<number, number> = {}
      for (const x of all) {
        n.calm(true)
        x.forEach(([a, b]) => n.markEdge(a, b, 'on').mark([a, b], 'on'))
        seen[x.length] = (seen[x.length] ?? 0) + 1
        const row = t.ids()[sizes.indexOf(x.length)]
        t.ids().forEach((r) => t.mark(r, r === row ? 'active' : null))
        t.set(row, 1, seen[x.length])
        n.step(x.length ? names(x) : 'No edge at all', x.length ? `${many(x.length, 'edge')}, no two with a common end.` : 'The empty matching. Forget it and the count is one short.')
      }
      n.calm(true)
      t.ids().forEach((r) => t.mark(r, null))
      n.step(`${all.length} in all`, sizes.length > 1 ? `By size: ${sizes.map((s) => seen[s]).join(' + ')} = ${all.length}.` : all.length ? 'Each of them uses every vertex once.' : 'There is no way to serve every vertex.')
      return n.done()
    },
  }),

  /** A matching grows along paths that start and end free, until something proves it largest. */
  augment: view<{ tries: (Drawn & { from?: string })[] }>({
    controls: (d) => [graphControl(d.tries)],
    make(d, { g: text }) {
      const { g, at } = drawn(d.tries, text)
      const from = d.tries.find((t) => t.graph === text)?.from
      let M: Pair[] = from === undefined ? fitting(g) : from.split(' ').filter(Boolean).map((e) => [e[0], e[1]])
      const { n } = start('augment', 'Flip a path from free to free', at, g.edges)
      const show = () => {
        n.calm(true)
        M.forEach(([a, b]) => n.markEdge(a, b, 'on').mark([a, b], 'on'))
      }
      show()
      const free = () => g.names.filter((v) => !partner(M, v))
      n.step(`A matching with ${many(M.length, 'edge')}: ${names(M)}`, `${free().length ? `${list(free())} ${free().length > 1 ? 'are' : 'is'} free.` : 'Nobody is free.'} ${augmenting(g, M) && !g.edges.some(([a, b]) => free().includes(a) && free().includes(b)) ? 'No edge can be added, so it is maximal. Is it also largest?' : 'Can it grow?'}`)
      for (let p = augmenting(g, M); p; p = augmenting(g, M)) {
        const path = p
        pairs(path).forEach(([a, b], i) => i % 2 || n.markEdge(a, b, 'now'))
        n.mark([path[0], path[path.length - 1]], 'now')
        n.step(`A path from free to free: ${path.join(' ')}`, path.length === 2 ? 'Both ends are free, so the edge can simply be added.' : `Its edges are out, in, out, … of the matching. It has ${path.length / 2} outside and ${path.length / 2 - 1} inside: one more outside.`)
        M = flip(M, path)
        show()
        n.step(`${path.length === 2 ? 'Add it' : 'Swap them'}: ${many(M.length, 'edge')}`, `Now ${names(M)}. Everybody on the path has a partner, and nobody else was touched.`)
      }
      const f = free()
      const bi = smallestCovers(g)[0]
      if (f.length < 2) n.step(`${many(M.length, 'edge')} is the largest`, f.length ? `Only ${f[0]} is free, and an edge needs two ends.` : 'Every vertex has a partner: the matching is perfect.')
      else if (bi.length === M.length) {
        n.calm(true)
        M.forEach(([a, b]) => n.markEdge(a, b, 'on'))
        n.mark(bi, 'now')
        n.step(`Largest: ${list(bi)} ${bi.length > 1 ? 'touch' : 'touches'} every edge`, `Each matching edge uses up one of these ${bi.length} vertices, so no matching has more than ${bi.length} edges.`)
      } else {
        const { out, odd } = tooManyPieces(g)
        n.mark(out, 'now')
        n.step(`Largest: ${f.length} must stay free`, out.length ? `Take away ${list(out)}: ${odd.length} odd pieces are left. Each needs a partner from ${list(out)}, so ${odd.length - out.length} of them go without.` : `${odd.length} separate pieces have an odd number of vertices, and each leaves one over.`)
      }
      return n.done()
    },
  }),

  /** The reader taps a largest matching. */
  match: view<Omit<Drawn, 'name'> & { answer: string; clue?: string }>({
    task(d) {
      const { g, at } = drawn([d], d.graph)
      const board = () => start('match', 'Your matching', at, g.edges).n
      const best = largestMatching(g).length
      return {
        ask: 'Tap edges to make a largest matching: no two chosen edges may meet.',
        clue: d.clue,
        tap: { key: 'c', picture: board().picture(), pick: 'edges' } as NetTap,
        gaps: [],
        answer: { c: d.answer },
        check({ c }) {
          const M = edgesOf(c).map((x) => x.e)
          if (!M.length) return { ok: false, say: 'Choose at least one edge.' }
          const n = board()
          const bad = meet(M)
          M.forEach(([a, b]) => n.markEdge(a, b, 'on').mark([a, b], 'on'))
          if (bad) {
            for (const [a, b] of [bad.a, bad.b]) n.markEdge(a, b, 'bad')
            n.mark(bad.v, 'bad')
            n.step(`Two chosen edges meet at ${bad.v}`, `${bad.v} would have two partners. Drop one of the two edges.`)
            return { ok: false, say: `Not a matching: look at ${bad.v}.`, show: n.done() }
          }
          if (M.length === best) return { ok: true, say: `Right: ${many(best, 'edge')}, and no matching of this graph has more.` }
          const path = augmenting(g, M)!
          pairs(path).forEach(([a, b], i) => i % 2 || n.markEdge(a, b, 'now'))
          n.mark([path[0], path[path.length - 1]], 'now')
          n.step(`${path.join(' ')} starts and ends free`, 'Take the edges on this path that you did not choose, and drop the ones that you did. That is one edge more.')
          return { ok: false, say: `A matching, but ${many(M.length, 'edge is', 'edges are')} not the most.`, show: n.done() }
        },
      }
    },
  }),

  /** Two sides: serve everybody on the left, or find the group with too few neighbours. */
  serve: view<{ tries: Rows[] }>({
    controls: (d) => [rowsControl(d.tries, 'Your own edges: a letter and a number for each, such as a1 a2 b1')],
    make(_, { g: text }) {
      const { g } = drawn([], text, 10)
      const l = g.names.filter((v) => /^[a-z]/i.test(v))
      const r = g.names.filter((v) => !l.includes(v))
      if (!l.length || !r.length || l.length > 5 || r.length > 5) throw new Error('Use 1 to 5 letters and 1 to 5 numbers.')
      if (g.edges.some(([a, b]) => l.includes(a) === l.includes(b))) throw new Error('Every edge joins a letter to a number, such as a1.')
      const { n } = start('serve', 'Can every letter get a number of its own?', columns(l, r), g.edges)
      n.step(`${many(l.length, 'letter')}, ${many(r.length, 'number')}`, 'Each letter may take one number it is joined to, and no number twice.')
      const { rounds, stuck } = serve(g, l)
      let M: Pair[] = []
      const show = () => {
        n.calm(true)
        M.forEach(([a, b]) => n.markEdge(a, b, 'on').mark([a, b], 'on'))
      }
      for (const { v, path, m } of rounds) {
        const old = M
        M = m
        show()
        n.mark(v, 'now')
        const now = partner(M, v)
        n.markEdge(v, now, 'now')
        n.step(`${v} takes ${now}`, path.length === 2 ? `${now} is free.` : `${now} belonged to ${partner(old, now)}, who moves on to ${partner(M, partner(old, now))}${path.length > 4 ? ', and so on along the path' : ''}. Everybody before keeps a number.`)
      }
      if (stuck) {
        const { group, near } = stuck
        n.calm(true).mark(group, 'bad').mark(near, 'on')
        g.edges.forEach(([a, b]) => group.includes(a) || group.includes(b) ? n.markEdge(a, b, 'bad') : n.markEdge(a, b, 'gone'))
        n.step(`${list(group)}: ${many(group.length, 'letter')}, ${near.length ? many(near.length, 'number') : 'no number'}`, near.length ? `Together they know only ${list(near)}. ${group.length} letters cannot share ${many(near.length, 'number')}, so not everybody can be served.` : `${group[0]} is joined to nobody.`)
      } else {
        show()
        n.step('Every letter is served', l.length === r.length ? 'Both sides have the same size, so this is a perfect matching. Then no group of letters has too few numbers.' : `${many(r.length - l.length, 'number stays', 'numbers stay')} free. A perfect matching would need two sides of the same size.`)
      }
      return n.done()
    },
  }),

  /** Take a few vertices out and count the odd pieces. */
  pieces: view<{ tries: Drawn[]; most?: number }>({
    controls: (d) => [graphControl(d.tries)],
    make(d, { g: text }) {
      const { g, at } = drawn(d.tries, text, d.most)
      const { n } = start('pieces', 'Odd pieces need help from outside', at, g.edges)
      const all = g.names.length
      n.step(`${all} vertices: ${all % 2 ? 'an odd number' : 'an even number'}`, all % 2 ? 'Partners come in twos, so somebody is always left over. No perfect matching.' : 'The number is right. That is needed, and it is not enough.')
      const { out, odd, short } = tooManyPieces(g)
      if (all % 2 === 0 && short > 0) {
        n.mark(out, 'now')
        n.step(out.length ? `Take out ${list(out)}` : 'Look at the separate pieces', out.length ? 'Look at what is left without them.' : 'No edge leads from one piece to another.')
        for (const e of n.edges.values()) if (out.includes(e.a) || out.includes(e.b)) e.tone = 'gone'
        const ps = pieces(g, out)
        n.calm(true).mark(out, 'gone')
        for (const e of n.edges.values()) if (out.includes(e.a) || out.includes(e.b)) e.tone = 'gone'
        odd.forEach((p, i) => p.forEach((v) => n.mark(v, 'bad').tag(v, i + 1)))
        n.step(`${many(odd.length, 'odd piece')}`, `The pieces are ${ps.map((p) => p.join('')).join(', ')}. ${out.length ? `Inside an odd piece one vertex is left over, and it can only be served by ${list(out)}.` : 'Inside an odd piece one vertex is left over.'}`)
        n.step(`${odd.length} pieces ask, ${out.length} can answer`, `So at least ${short} vertices stay without a partner: there is no perfect matching.`)
      } else {
        const M = largestMatching(g)
        M.forEach(([a, b]) => n.markEdge(a, b, 'on').mark([a, b], 'on'))
        n.step(all % 2 ? `The best leaves ${all - 2 * M.length} over` : 'A perfect matching', all % 2 ? `${names(M)} is a largest matching.` : `${names(M)}: everybody has a partner. One example is the whole proof.`)
      }
      return n.done()
    },
  }),
}
