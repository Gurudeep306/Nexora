/* Nexora Motion, discrete: the figures of lesson 11.1, degrees. */
import { view, type Views } from '../../compiler/view.ts'
import { motion, type Motion } from '../../record.ts'
import { circle, columns, lattice } from '../graph.ts'
import { Net, type Pair, type Places } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { degree, layOff, LETTERS, list, pairsOf, readGraph, some, type Graph } from './facts.ts'

const eyebrow = 'Graphs and degrees'
const placed = (g: Graph, at?: Places): Places => (at && g.names.every((v) => at[v]) ? Object.fromEntries(g.names.map((v) => [v, at[v]])) : circle(g.names))
const net = (m: Motion, g: Graph, at?: Places, edges: Pair[] = []) => new Net(m, placed(g, at), edges)
const numbers = (text: string) => {
  const v = text.split(/[\s,]+/).filter(Boolean).map(Number)
  if (v.some((x) => !Number.isInteger(x) || x < 0 || x > 20)) throw new Error('Write whole numbers, such as 3 2 2 1.')
  if (v.length < 2 || v.length > 8) throw new Error('Write 2 to 8 degrees.')
  return v.sort((a, b) => b - a)
}

export const views: Views = {
  /** The degrees of a graph grow as its edges are drawn: every edge adds two. */
  degrees: view<{ tries: string[]; at?: Places; loops?: boolean }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: d.loops ? 'Your own edges; aa is a loop, ab ab two edges' : 'Your own edges, such as ab bc ca', tries: d.tries, max: 44 }],
    make(d, { g: text }) {
      const g = readGraph(text, { loops: d.loops, multi: d.loops })
      const m = motion({ id: 'graphs-degrees', eyebrow, title: 'Every edge adds two to the sum of degrees' })
      const n = net(m, g, d.at)
      const deg = Object.fromEntries(g.names.map((v) => [v, 0]))
      g.names.forEach((v) => n.tag(v, 0))
      n.step('No edges yet', `${some(g.names.length, 'vertex', 'vertices')}, each of degree 0. The number beside a vertex counts the edge ends at it.`)
      g.edges.forEach(([a, b], i) => {
        const k = g.edges.slice(0, i).filter(([x, y]) => [x, y].sort().join() === [a, b].sort().join()).length
        n.calm(true).join(a, b).markEdge(a, b, 'now', k).mark([a, b], 'now')
        deg[a]++
        deg[b]++
        n.tag(a, deg[a]).tag(b, deg[b])
        n.step(`${a === b ? 'Loop' : 'Edge'} ${a}${b}: the sum is ${2 * i + 2}`, a === b ? `Both ends of a loop are at ${a}, so ${a} alone gains 2. The sum still grows by 2.` : `One edge has two ends, so ${a} and ${b} gain one each and the sum of degrees grows by 2.`)
      })
      const odd = g.names.filter((v) => degree(g, v) % 2)
      n.calm(true).mark(odd, 'on')
      n.step(`Sum of degrees ${2 * g.edges.length} = 2 × ${some(g.edges.length, 'edge')}`, odd.length ? `The filled vertices have odd degree. There are ${odd.length} of them: always an even number, or the sum would be odd.` : 'No vertex has odd degree here. The number of odd vertices is always even, and 0 is even.')
      return n.done()
    },
  }),

  /** Arrows: every one leaves one vertex and enters one. */
  inout: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Your own arrows, such as ab bc ca', tries: d.tries, max: 32 }],
    make(_, { g: text }) {
      const g = readGraph(text, { directed: true, most: 7 })
      const m = motion({ id: 'graphs-inout', eyebrow, title: 'Every arrow leaves once and enters once' })
      const n = new Net(m, circle(g.names), [], { directed: true })
      const into = Object.fromEntries(g.names.map((v) => [v, 0]))
      const out = { ...into }
      const tags = () => g.names.forEach((v) => n.tag(v, `${into[v]}|${out[v]}`))
      tags()
      n.step('In-degree | out-degree', 'The first number counts arrows that enter the vertex, the second counts arrows that leave it.')
      g.edges.forEach(([a, b], i) => {
        n.calm(true).join(a, b, { tone: 'now' }).mark([a, b], 'now')
        out[a]++
        into[b]++
        tags()
        n.step(`${a} → ${b}: both sums are ${i + 1}`, `The arrow leaves ${a} and enters ${b}. Each of the two sums grows by 1.`)
      })
      n.calm(true)
      n.step(`${g.edges.length} = ${g.edges.length} = number of arrows`, 'The in-degrees add up to the number of arrows, and so do the out-degrees. No factor 2 here.')
      return n.done()
    },
  }),

  /** 2m edge ends are handed out, d to each vertex: how many vertices can there be? */
  share: view<{ m: number; d: number }>({
    controls: ({ m, d }) => [
      { kind: 'number', key: 'm', label: 'Edges', min: 6, max: 27, value: m },
      { kind: 'number', key: 'd', label: 'Least degree', min: 3, max: 5, value: d },
    ],
    make(_, input) {
      const [e, d] = [Number(input.m), Number(input.d)]
      const most = Math.floor((2 * e) / d)
      const m = motion({ id: 'graphs-share', eyebrow, title: 'Hand out the edge ends' })
      if (2 * e > most * (most - 1)) throw new Error(`With ${e} edges and every degree at least ${d} there would be at most ${most} vertices, and they have room for only ${(most * (most - 1)) / 2} edges. No simple graph fits.`)
      const ids = Array.from({ length: most + 1 }, (_, i) => `v${i + 1}`)
      const across = most + 1 > 12 ? 6 : 4
      const n = new Net(m, lattice(Array.from({ length: Math.ceil(ids.length / across) }, (_, r) => ids.slice(r * across, (r + 1) * across))))
      ids.forEach((v) => n.label(v, '0'))
      n.step(`${e} edges have ${2 * e} ends`, `Each circle is a vertex and holds its number of edge ends. Try ${most + 1} vertices first.`)
      const over = 2 * e - most * d
      ids.slice(0, most).forEach((v) => n.label(v, `${d}`).mark(v, 'seen'))
      n.label(ids[most], `${over}`).mark(ids[most], 'bad')
      n.step(`${most + 1} vertices do not work`, `${most + 1} × ${d} = ${(most + 1) * d}, but there are only ${2 * e} ends. The last vertex gets ${over}, less than ${d}.`)
      n.remove(ids[most]).calm(true)
      ids.slice(0, over).forEach((v) => n.label(v, `${d + 1}`).mark(v, 'on'))
      n.step(`${most} vertices work`, `${most} × ${d} = ${most * d}. ${over ? `The ${some(over, 'spare end')} ${over === 1 ? 'goes' : 'go'} to the filled ${over === 1 ? 'vertex' : 'vertices'}, one each` : 'Nothing is left over'}. So n is at most 2 × ${e} ÷ ${d}, rounded down.`)
      return n.done()
    },
  }),

  /** Some degrees are known: subtract their ends and divide what is left. */
  ledger: view<{ m: number; known: [count: number, degree: number][]; rest: number }>({
    make({ m: e, known, rest }) {
      const m = motion({ id: 'graphs-ledger', eyebrow, title: 'Take the known ends away' })
      const t = m.grid('t', [...known.map(([c, d]) => [c, d, null as string | number | null]), [null, rest, null]], { colHeads: ['vertices', 'degree', 'ends'], rowHeads: [...known.map((_, i) => `${i + 1}`), '?'] })
      let left = 2 * e
      m.step(`${e} edges make ${left} ends`, 'Every row is one group of vertices. Its ends are the number of vertices times their degree.')
      known.forEach(([c, d], i) => {
        m.calm()
        t.set(i, 2, c * d).mark(i, 2, 'active')
        left -= c * d
        m.step(`${c} × ${d} = ${c * d} ends, ${left} left`, `These ${c} vertices use ${c * d} of the ${2 * e} ends.`)
      })
      m.calm()
      t.set(known.length, 2, left).mark(known.length, 2, 'active')
      m.step(`The rest has ${left} ends`, `All other vertices together must use exactly what is left.`)
      if (left % rest) throw new Error(`${left} is not a multiple of ${rest}: no such graph.`)
      m.calm()
      t.set(known.length, 0, left / rest).mark(known.length, 0, 'active')
      const all = known.reduce((s, [c]) => s + c, 0) + left / rest
      m.step(`${left} ÷ ${rest} = ${left / rest}, so ${all} in all`, `The question asks for all vertices: ${[...known.map(([c]) => c), left / rest].join(' + ')} = ${all}.`)
      return m.done()
    },
  }),

  /** A king's or a rook's step on a board: count by directions, check by degrees. */
  board: view<{ rows: number; cols: number }>({
    controls: ({ rows, cols }) => [
      { kind: 'number', key: 'r', label: 'Rows', min: 2, max: 5, value: rows },
      { kind: 'number', key: 'c', label: 'Columns', min: 2, max: 5, value: cols },
    ],
    make(_, input) {
      const [r, c] = [Number(input.r), Number(input.c)]
      const id = (i: number, j: number) => `${i}${j}`
      const cells = Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => id(i, j)))
      const m = motion({ id: 'graphs-board', eyebrow, title: 'Neighbours on a board' })
      const n = new Net(m, lattice(cells))
      cells.flat().forEach((v) => n.label(v, '0'))
      const show = () => cells.flat().forEach((v) => n.label(v, `${n.neighbours(v).length}`))
      n.step(`${r} rows, ${c} columns`, 'Two cells are joined when they touch, also at a corner. The number in a cell is its degree so far.')
      let sum = 0
      const lay = (title: (k: number) => string, why: string, steps: [number, number][]) => {
        n.calm(true)
        let k = 0
        for (let i = 0; i < r; i++)
          for (let j = 0; j < c; j++)
            for (const [di, dj] of steps)
              if (cells[i + di]?.[j + dj]) {
                n.join(id(i, j), id(i + di, j + dj), { tone: 'on' })
                k++
              }
        sum += k
        show()
        n.step(title(k), why)
      }
      lay((k) => `Inside the rows: ${r} × ${c - 1} = ${k}`, `Each of the ${r} rows has ${c} cells and ${some(c - 1, 'gap')} between them.`, [[0, 1]])
      lay((k) => `Inside the columns: ${c} × ${r - 1} = ${k}`, `Each of the ${c} columns has ${some(r - 1, 'gap')}.`, [[1, 0]])
      lay((k) => `Diagonals: 2 × ${r - 1} × ${c - 1} = ${k}`, `Every block of 2 × 2 cells has two diagonals, and there are ${r - 1} × ${c - 1} blocks.`, [[1, 1], [1, -1]])
      n.calm(true)
      const deg = cells.flat().map((v) => n.neighbours(v).length)
      n.step(`${sum} edges; the degrees add up to ${2 * sum}`, `Check: the numbers in the cells add up to ${deg.reduce((a, b) => a + b, 0)}, twice ${sum}.`)
      return n.done()
    },
  }),

  /** Two sides, every edge between them: each side alone counts the edges. */
  sides: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Letters on one side, digits on the other: a1 a2 b1', tries: d.tries, max: 40 }],
    make(_, { g: text }) {
      const g = readGraph(text, { most: 10 })
      const [l, r] = [g.names.filter((v) => /[a-z]/i.test(v)), g.names.filter((v) => /\d/.test(v))]
      if (g.edges.some(([a, b]) => l.includes(a) === l.includes(b))) throw new Error('Every edge must join a letter to a digit, such as a1.')
      if (l.length > 5 || r.length > 5) throw new Error('Use at most 5 vertices on a side.')
      const m = motion({ id: 'graphs-sides', eyebrow, title: 'Each side counts every edge once' })
      const n = new Net(m, columns(l, r, 1.7))
      const deg = Object.fromEntries(g.names.map((v) => [v, 0]))
      g.names.forEach((v) => n.tag(v, 0))
      n.step('Edges only cross from side to side', 'No edge stays inside a side. The number beside a vertex is its degree.')
      for (const v of l) {
        const mine = g.edges.filter((e) => e.includes(v))
        n.calm(true).mark(v, 'now')
        for (const [a, b] of mine) {
          n.join(a, b, { tone: 'now' })
          n.tag(a, ++deg[a]).tag(b, ++deg[b])
        }
        const sum = l.reduce((s, x) => s + deg[x], 0)
        n.step(`${v} brings ${some(mine.length, 'edge')}: ${sum} on each side`, `Every edge has one end on the side of the letters and one on the side of the digits, so both sums grow by ${mine.length}.`)
      }
      n.calm(true)
      const e = g.edges.length
      const same = new Set([...g.names].map((v) => deg[v])).size === 1
      n.step(`Letters ${e}, digits ${e}, edges ${e}`, same ? `All degrees are ${deg[l[0]]}, so ${deg[l[0]]} × ${l.length} = ${deg[l[0]]} × ${r.length}: a regular graph with edges only across has equal sides.` : 'Each side on its own adds up to the number of edges.')
      return n.done()
    },
  }),

  /** One edge at a time; the odd vertices are counted again after each. */
  parity: view<{ tries: string[]; at?: Places }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Your own edges, such as ab bc ca', tries: d.tries, max: 44 }],
    make(d, { g: text }) {
      const g = readGraph(text)
      const m = motion({ id: 'graphs-parity', eyebrow, title: 'Odd vertices come and go in pairs' })
      const n = net(m, g, d.at)
      const deg = Object.fromEntries(g.names.map((v) => [v, 0]))
      const odd = () => g.names.filter((v) => deg[v] % 2)
      g.names.forEach((v) => n.tag(v, 0))
      n.step('0 odd vertices', 'Without edges every degree is 0, and 0 is even. A filled vertex will be one with odd degree.')
      for (const [a, b] of g.edges) {
        const was = [deg[a] % 2, deg[b] % 2]
        n.calm(true).join(a, b, { tone: 'now' })
        n.tag(a, ++deg[a]).tag(b, ++deg[b])
        n.mark(odd(), 'on')
        const why = was[0] !== was[1] ? `${was[0] ? a : b} was odd and becomes even, ${was[0] ? b : a} the other way round. The number stays the same.` : was[0] ? `${a} and ${b} were both odd. Now both are even: two fewer.` : `${a} and ${b} were both even. Now both are odd: two more.`
        n.step(`Edge ${a}${b}: ${odd().length} odd`, why)
      }
      n.calm(true).mark(odd(), 'on')
      n.step(`At the end ${odd().length} odd ${odd().length === 1 ? 'vertex' : 'vertices'}`, 'It starts at 0 and changes by 2 or not at all. So the number of odd vertices is even in every graph.')
      return n.done()
    },
  }),

  /** The degrees of one part of the vertices: edges inside count twice, edges that leave count once. */
  part: view<{ tries: string[]; s: string[] }>({
    controls: (d) => [
      { kind: 'text', key: 'g', label: 'Your own edges, such as ab bc ca', tries: d.tries, max: 44 },
      { kind: 'text', key: 's', label: 'The part S, such as abc', tries: d.s, max: 8 },
    ],
    make(_, { g: text, s }) {
      const g = readGraph(text)
      const S = g.names.filter((v) => s.includes(v))
      if (!S.length || S.length === g.names.length) throw new Error('S needs at least one vertex, and one must stay outside.')
      const names = [...S, ...g.names.filter((v) => !S.includes(v))]
      const m = motion({ id: 'graphs-part', eyebrow, title: 'The degrees of a part' })
      const n = new Net(m, circle(names), g.edges)
      n.groups = [{ id: 'S', nodes: S }]
      const deg = Object.fromEntries(S.map((v) => [v, 0]))
      S.forEach((v) => n.tag(v, 0))
      n.step(`S = {${S.join(', ')}}`, 'Only the degrees of the vertices in S are added up here.')
      const inside = g.edges.filter(([a, b]) => S.includes(a) && S.includes(b))
      const across = g.edges.filter(([a, b]) => S.includes(a) !== S.includes(b))
      for (const [a, b] of inside) {
        n.markEdge(a, b, 'on')
        n.tag(a, ++deg[a]).tag(b, ++deg[b])
      }
      n.step(`Inside S: 2 × ${inside.length} = ${2 * inside.length}`, `${some(inside.length, 'edge')} with both ends in S. Each counts twice, so this part of the sum is even.`)
      n.calm(true)
      for (const [a, b] of across) {
        const v = S.includes(a) ? a : b
        n.markEdge(a, b, 'now').tag(v, ++deg[v])
      }
      n.step(`Leaving S: 1 × ${across.length} = ${across.length}`, `${some(across.length, 'edge')} with one end in S. Each counts once, so only these decide between odd and even.`)
      n.calm(true)
      const sum = 2 * inside.length + across.length
      n.step(`The degrees in S add up to ${sum}`, sum % 2 ? 'The sum is odd, so an odd number of edges leaves S. The vertices outside must have an odd sum too.' : 'The sum is even, so an even number of edges leaves S. It can be 0.')
      return n.done()
    },
  }),

  /** n vertices look for n different degrees. */
  distinct: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Vertices', min: 3, max: 7, value: d.n }],
    make(_, input) {
      const k = Number(input.n)
      const names = LETTERS.slice(0, k)
      const m = motion({ id: 'graphs-distinct', eyebrow, title: 'Can all degrees be different?' })
      const n = new Net(m, circle(names))
      const wish = m.array('w', Array.from({ length: k }, (_, i) => i), { title: 'Degrees to give out', index: false })
      names.forEach((v) => n.tag(v, '?'))
      n.step(`${k} vertices, ${k} possible degrees`, `In a simple graph a degree is a number from 0 to ${k - 1}. To be all different, every one of them must be used.`)
      const rest = names.slice(0, -1)
      const top = names[k - 1]
      n.mark(top, 'now').tag(top, k - 1)
      wish.mark(k - 1, 'done')
      rest.forEach((v) => n.join(v, top, { tone: 'now' }))
      n.step(`${top} takes degree ${k - 1}`, `So ${top} is joined to every other vertex.`)
      n.calm(true)
      wish.mark(0, 'error')
      n.step('Now nobody can have degree 0', `Everybody has at least the edge to ${top}. ${k - 1} degrees are left for ${k} vertices, so two vertices must share one.`)
      // The best try: i and j are joined when i + j is large. Only two degrees agree.
      pairsOf(names).forEach(([a, b]) => {
        if (b !== top && names.indexOf(a) + names.indexOf(b) + 2 > k) n.join(a, b, { tone: 'on' })
      })
      const deg = Object.fromEntries(names.map((v) => [v, n.neighbours(v).length]))
      names.forEach((v) => n.tag(v, deg[v]))
      const twins = names.filter((v) => names.some((w) => w !== v && deg[w] === deg[v]))
      n.mark(twins, 'on')
      wish.mark(Array.from({ length: k - 1 }, (_, i) => i + 1), 'done')
      n.step(`The best try: ${twins.join(' and ')} both have ${deg[twins[0]]}`, 'All other degrees are different. One equal pair cannot be avoided.')
      return n.done()
    },
  }),

  /** Couples at a party: everybody the host asks gives a different number. */
  party: view<{ couples: number }>({
    controls: (d) => [{ kind: 'number', key: 'c', label: 'Couples', min: 2, max: 4, value: d.couples }],
    make(_, input) {
      const c = Number(input.c)
      const all = 2 * c - 2
      // p0 … p(all) gave the answers 0 … all; H asked.
      const ids = Array.from({ length: all + 1 }, (_, i) => `${i}`)
      const ring = ['H', ...ids.flatMap((_, i) => (i <= all / 2 ? [`${i}`, ...(i < all - i ? [`${all - i}`] : [])] : []))]
      const m = motion({ id: 'graphs-party', eyebrow, title: 'Who came with whom?' })
      const n = new Net(m, circle(ring))
      const near = (a: number, b: number) => a + b > all
      n.step(`The answers are 0, 1, …, ${all}`, `${c} couples shake hands, nobody with their own partner. H asks the other ${all + 1}: all answers differ. A circle shows the answer.`)
      for (let k = 0; k < all / 2; k++) {
        const [hi, lo] = [`${all - k}`, `${k}`]
        n.calm(true).mark(hi, 'now').mark(lo, 'on')
        for (const v of ids) if (v !== hi && near(+hi, +v) && !n.has(hi, v)) n.join(hi, v, { tone: 'now' })
        n.join(hi, 'H', { tone: 'now' })
        n.groups = [...n.groups, { id: lo, nodes: [lo, hi] }]
        n.step(`${hi} and ${lo} are a couple`, k ? `Leave the couples found so far out. Then ${hi} has shaken the hand of everybody still there but one, and ${lo} shook none of these. So ${lo} is the partner.` : `${hi} shook hands with everybody except one person, their own partner. Only ${lo} shook no hand, so ${lo} is the partner.`)
      }
      n.calm(true).mark([`${all / 2}`, 'H'], 'on')
      n.groups = [...n.groups, { id: 'h', nodes: ['H', `${all / 2}`] }]
      n.step(`H came with ${all / 2}`, `Only ${all / 2} is left, so that is the partner of H. H shook ${all / 2} hands too: the only two equal degrees belong to partners.`)
      return n.done()
    },
  }),

  /** The largest degree is served by the next ones, again and again. */
  laid: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own degrees, such as 3 2 2 1', tries: d.tries, max: 24 }],
    make(_, { s }) {
      const seq = numbers(s)
      const k = seq.length
      const names = LETTERS.slice(0, k)
      const m = motion({ id: 'graphs-laid', eyebrow, title: 'Serve the largest degree first' })
      const n = new Net(m, circle(names))
      names.forEach((v, i) => n.tag(v, seq[i]))
      const sum = seq.reduce((a, b) => a + b, 0)
      n.step(`${seq.join(' ')}: the sum is ${sum}`, 'The number beside a vertex says how many edges it still needs.')
      const no = (who: string[], title: string, why: string) => {
        n.mark(who, 'bad')
        n.step(title, why)
        return n.done()
      }
      if (sum % 2) return no(names.filter((_, i) => seq[i] % 2), 'No graph: the sum is odd', `Every edge adds two to the sum, so ${sum} is impossible. ${list(names.filter((_, i) => seq[i] % 2))} would be an odd number of odd vertices.`)
      if (seq[0] > k - 1) return no([names[0]], `No graph: ${seq[0]} is too large`, `${names[0]} has only ${k - 1} other vertices to be joined to.`)
      const { graphic, rounds } = layOff(seq)
      for (const { who, to, left, stuck } of rounds) {
        const v = names[who]
        const needs = Number(n.node(v).tag)
        n.calm(true)
        names.forEach((x) => n.node(x).tag === '✓' && n.mark(x, 'gone'))
        if (stuck) return no([v], `No graph: ${v} needs ${needs}, only ${to.length} can`, `${to.length ? `Only ${list(to.map((i) => names[i]))} still ${to.length === 1 ? 'needs' : 'need'} an edge` : 'Nobody else needs an edge any more'}. Serving the largest first never spoils a chance, so no other way works either.`)
        n.mark(v, 'now')
        for (const i of to) n.join(v, names[i], { tone: 'now' }).tag(names[i], left[i] || '✓')
        n.tag(v, '✓')
        const rest = left.filter((_, i) => n.node(names[i]).tag !== '✓' && i !== who).sort((a, b) => b - a)
        n.step(`${v} takes ${list(to.map((i) => names[i]))}`, `${v} needs ${needs}, so it is joined to the ${needs === 1 ? 'one' : needs} with the largest needs. ${rest.length ? `Still needed: ${rest.join(' ')}.` : 'Nothing is needed any more.'}`)
      }
      n.calm(true)
      if (graphic) names.forEach((v, i) => n.tag(v, seq[i]))
      n.step('Such a graph exists', 'Everybody has what was asked for, and the drawing is one such graph. There may be others.')
      return n.done()
    },
  }),

  /** The reader draws a graph with the degrees that are written beside its vertices. */
  draw: view<{ degrees: number[]; answer: string; clue?: string }>({
    task(d) {
      const names = LETTERS.slice(0, d.degrees.length)
      const m = motion({ id: 'graphs-draw', eyebrow, title: 'Your graph' })
      const n = new Net(m, circle(names), pairsOf(names))
      names.forEach((v, i) => n.tag(v, d.degrees[i]))
      pairsOf(names).forEach(([a, b]) => n.markEdge(a, b, 'gone'))
      const tap: NetTap = { key: 'e', picture: n.picture(), pick: 'edges' }
      return {
        ask: `Tap edges until every vertex has the degree written beside it: ${d.degrees.join(', ')}.`,
        clue: d.clue,
        tap,
        gaps: [],
        answer: { e: d.answer },
        check({ e }) {
          const on = tapped(e)
          const w = new Net(motion({ id: 'graphs-draw', eyebrow, title: 'Your graph' }), circle(names), pairsOf(names).filter(([a, b]) => on.has(n.edgeId(a, b))))
          const has = names.map((v) => w.neighbours(v).length)
          const off = names.findIndex((_, i) => has[i] !== d.degrees[i])
          if (off < 0) return { ok: true, say: `Right: ${on.size} edges, and ${d.degrees.join(' + ')} = ${2 * on.size}.` }
          const v = names[off]
          names.forEach((x, i) => w.tag(x, has[i]))
          w.mark(v, 'bad')
          w.neighbours(v).forEach((x) => w.markEdge(v, x, 'now'))
          w.step(`${v} has degree ${has[off]}, not ${d.degrees[off]}`, 'The numbers here are the degrees of your graph. Change an edge between two vertices that both miss their number.')
          return { ok: false, say: `Not yet: ${v} has ${some(has[off], 'edge')} and needs ${d.degrees[off]}.`, show: w.done() }
        },
      }
    },
  }),

  /** Everybody is joined to the nearest ones on a circle: a regular graph, or the reason why there is none. */
  regular: view<{ n: number; d: number }>({
    controls: (x) => [
      { kind: 'number', key: 'n', label: 'Vertices', min: 5, max: 8, value: x.n },
      { kind: 'number', key: 'd', label: 'Degree', min: 1, max: 4, value: x.d },
    ],
    make(_, input) {
      const [k, d] = [Number(input.n), Number(input.d)]
      const names = LETTERS.slice(0, k)
      const m = motion({ id: 'graphs-regular', eyebrow, title: 'The same degree for everybody' })
      const n = new Net(m, circle(names))
      names.forEach((v) => n.tag(v, 0))
      n.step(`${k} vertices of degree ${d}`, `The ends would add up to ${k} × ${d} = ${k * d}, which means ${k * d} ÷ 2 edges.`)
      if ((k * d) % 2) {
        n.mark(names, 'bad')
        n.step(`${k * d} is odd: impossible`, `${k} vertices of odd degree are an odd number of odd vertices. One of the two numbers must be even.`)
        return n.done()
      }
      for (let far = 1; far <= Math.floor(d / 2); far++) {
        n.calm(true)
        names.forEach((v, i) => n.join(v, names[(i + far) % k], { tone: 'now' }))
        names.forEach((v) => n.tag(v, 2 * far))
        n.step(far === 1 ? 'Join everybody to the next one' : `Join everybody to the one ${far} places on`, `Each vertex gains two edges, one to each side of the circle: degree ${2 * far}.`)
      }
      if (d % 2) {
        n.calm(true)
        names.slice(0, k / 2).forEach((v, i) => n.join(v, names[i + k / 2], { tone: 'now' }))
        names.forEach((v) => n.tag(v, d))
        n.step('Join everybody to the opposite one', `${k} is even, so everybody has an opposite partner. That adds one edge to each: degree ${d}.`)
      }
      n.calm(true)
      n.step(`${(k * d) / 2} edges = ${k} × ${d} ÷ 2`, 'So a regular graph exists when the degree is below n and n × d is even.')
      return n.done()
    },
  }),
}
