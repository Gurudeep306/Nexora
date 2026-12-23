/* Nexora Motion, discrete: the figures of lesson 11.2, families of graphs and how many there are. */
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle, columns, cube, wheel } from '../graph.ts'
import { Net, type Pair, type Places } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { choose, common, cycles, everyGraph, LETTERS, linked, list, pairsOf, ruleText, shapes, some, subsets, type Graph, type Rule } from './facts.ts'

const eyebrow = 'Families of graphs'
const around = (v: string[]) => v.map((a, i): Pair => [a, v[(i + 1) % v.length]])
const spread = (g: Graph, k: number, at: Places, [x, y]: [number, number], s: number): Places => Object.fromEntries(g.names.map((v) => [`${k}${v}`, [x + at[v][0] * s, y + at[v][1] * s]]))
/** Three letters need a wider circle than two, so each row has its own step. */
const rowsBySize = (names: string[], step: [number, number]): Places => {
  const all = subsets(names)
  return Object.fromEntries(names.concat('').flatMap((_, k) => {
    const r = all.filter((s) => s.length === k)
    return r.map((s, i): [string, [number, number]] => [s || '∅', [(i - (r.length - 1) / 2) * step[0] * (k > 2 ? 1.3 : 1), k * step[1]]])
  }))
}
const show = (s: string) => s || '∅'

export const views: Views = {
  /** One set of vertices, wired in six ways. */
  rewire: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Vertices', min: 4, max: 7, value: d.n }],
    make(_, input) {
      const k = Number(input.n)
      const v = LETTERS.slice(0, k)
      const m = motion({ id: 'graphs-rewire', eyebrow, title: 'The same vertices, other edges' })
      const n = new Net(m, circle(v))
      const wire = (edges: Pair[]) => {
        n.edges.clear()
        edges.forEach(([a, b]) => n.join(a, b))
        v.forEach((x) => n.label(x, `${n.neighbours(x).length}`))
      }
      wire(around(v).slice(0, -1))
      n.step(`Path P${k}: ${k - 1} edges`, 'A line of vertices. One edge fewer than vertices; the two ends have degree 1, all others 2.')
      wire(around(v))
      n.markEdge(v[k - 1], v[0], 'now')
      n.step(`Cycle C${k}: ${k} edges`, 'One more edge closes the line. As many edges as vertices, and every degree is 2.')
      n.move(wheel(v[k - 1], v.slice(0, -1), k / 5))
      wire([...around(v.slice(0, -1)), ...v.slice(0, -1).map((x): Pair => [v[k - 1], x])])
      v.slice(0, -1).forEach((x) => n.markEdge(v[k - 1], x, 'now'))
      n.step(`Wheel on ${k} vertices: ${2 * (k - 1)} edges`, `One vertex moves into the middle and is joined to the other ${k - 1}. ${k - 1} edges round the rim and ${k - 1} spokes. Books call it W${k} or W${k - 1}.`)
      n.move(circle(v))
      wire(pairsOf(v))
      n.step(`Complete graph K${k}: ${choose(k, 2)} edges`, `Every pair is joined: ${k} × ${k - 1} ÷ 2 = ${choose(k, 2)}. Every degree is ${k - 1}.`)
      const a = Math.floor(k / 2)
      n.move(Object.fromEntries(Object.entries(columns(v.slice(0, a), v.slice(a), 1.8)).map(([x, [p, q]]) => [x, [p - 0.9, q - 0.275 * (k - a - 1)]])))
      wire(v.slice(0, a).flatMap((x) => v.slice(a).map((y): Pair => [x, y])))
      n.step(`Complete bipartite K${a},${k - a}: ${a * (k - a)} edges`, `Two sides, and every vertex is joined to all of the other side: ${a} × ${k - a}. No edge inside a side.`)
      return n.done()
    },
  }),

  /** K_n grows by one vertex at a time. */
  complete: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Vertices', min: 3, max: 7, value: d.n }],
    make(_, input) {
      const k = Number(input.n)
      const v = LETTERS.slice(0, k)
      const at = circle(v)
      const m = motion({ id: 'graphs-complete', eyebrow, title: 'Every newcomer greets all who are there' })
      const n = new Net(m, at)
      v.slice(1).forEach((x) => n.mark(x, 'gone'))
      n.step('One vertex, no edge', 'The vertices come one after the other. Each one is joined to all who are already there.')
      let sum = 0
      v.slice(1).forEach((x, i) => {
        n.calm(true)
        v.slice(i + 2).forEach((y) => n.mark(y, 'gone'))
        n.mark(x, 'now')
        v.slice(0, i + 1).forEach((y) => n.join(x, y, { tone: 'now' }))
        sum += i + 1
        n.step(`${x} adds ${i + 1}: ${sum} in all`, `${x} is joined to the ${i ? `${i + 1} vertices` : 'one vertex'} before it.`)
      })
      n.calm(true)
      n.step(`${v.slice(1).map((_, i) => i + 1).join(' + ')} = ${sum}`, `The same as ${k} × ${k - 1} ÷ 2: each of the ${k} vertices has degree ${k - 1}, and each edge was counted at both ends.`)
      return n.done()
    },
  }),

  /** The cube of dimension d: two copies of the one before, and an edge between every vertex and its copy. */
  cubes: view<Record<string, never>>({
    make() {
      const m = motion({ id: 'graphs-cubes', eyebrow, title: 'A cube is two copies of the one before' })
      const at = cube(['000', '010', '110', '100'], ['001', '011', '111', '101'])
      const n = new Net(m, Object.fromEntries(['000', '010'].map((v) => [v, at[v]])), [['000', '010']])
      const name = (bits: (v: string) => string) => n.nodes.forEach((v) => (v.label = bits(v.id)))
      name((v) => v[1])
      n.step('Q1: 2 vertices, 1 edge', 'The vertices are bit strings. Two are joined when they differ in exactly one bit.')
      n.add('100', at['100']).add('110', at['110']).join('100', '110', { tone: 'on' })
      n.join('000', '100', { tone: 'now' }).join('010', '110', { tone: 'now' })
      name((v) => v.slice(0, 2))
      n.step('Q2: 4 vertices, 4 edges', 'A copy, and a new first bit: 0 in the old part, 1 in the copy. The 1 edge twice, and 2 edges between twins: 2 × 1 + 2 = 4.')
      n.calm(true)
      for (const v of ['001', '011', '111', '101']) n.add(v, at[v])
      for (const [a, b] of [['001', '011'], ['011', '111'], ['111', '101'], ['101', '001']]) n.join(a, b, { tone: 'on' })
      for (const v of ['00', '01', '11', '10']) n.join(`${v}0`, `${v}1`, { tone: 'now' })
      name((v) => v)
      n.step('Q3: 8 vertices, 12 edges', 'Again a copy, now with a new last bit. The 4 edges twice, and 4 between twins: 2 × 4 + 4 = 12.')
      n.calm(true)
      n.step('In general: n × 2ⁿ ÷ 2 edges', 'Qₙ has 2ⁿ vertices, and each has n bits to flip: degree n. The handshake lemma gives n · 2ⁿ⁻¹ edges. For n = 3: 3 × 4 = 12.')
      return n.done()
    },
  }),

  /** All vertices on two sides: where should the split be? */
  split: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Vertices', min: 4, max: 12, value: d.n }],
    make(_, input) {
      const k = Number(input.n)
      const v = Array.from({ length: k }, (_, i) => `${i + 1}`)
      const m = motion({ id: 'graphs-split', eyebrow, title: 'The best split is in the middle' })
      const n = new Net(m, columns(v.slice(0, 1), v.slice(1), 2))
      const wire = (a: number) => {
        n.edges.clear()
        v.slice(0, a).forEach((x) => v.slice(a).forEach((y) => n.join(x, y)))
      }
      wire(1)
      n.step(`1 × ${k - 1} = ${k - 1} edges`, 'One vertex alone on its side: a star. Every edge has to cross to the other side.')
      for (let a = 2; a <= Math.floor(k / 2); a++) {
        n.calm(true).move(columns(v.slice(0, a), v.slice(a), 2))
        wire(a)
        n.mark(`${a}`, 'now')
        n.step(`${a} × ${k - a} = ${a * (k - a)} edges`, `Vertex ${a} changes sides. It loses ${some(a - 1, 'edge')} and gains ${k - a}, so the total grows by ${k - 2 * a + 1}.`)
      }
      n.calm(true)
      const a = Math.floor(k / 2)
      n.step(`${a * (k - a)} is the most`, k % 2 ? `${k} is odd, so the sides differ by one: ${a} and ${k - a}. One more change would only swap the sides.` : `With equal sides one more change would lose ${a} edges and gain ${a - 1}. The most is (${k} ÷ 2)² = ${a * a}.`)
      return n.done()
    },
  }),

  /** All graphs on three vertices with names: each pair is a switch. */
  gallery: view<{ least?: number; exactly?: number; cycle?: boolean }>({
    make({ least, exactly, cycle }) {
      const names = ['a', 'b', 'c']
      const all = everyGraph(names)
      const at: Places = { a: [0, -0.5], b: [0.5, 0.4], c: [-0.5, 0.4] }
      const spot = (i: number): [number, number] => [(i % 4) * 1.55, Math.floor(i / 4) * 1.55]
      const m = motion({ id: 'graphs-gallery', eyebrow, title: 'Every pair is a switch' })
      const n = new Net(m, spread(all[0], 0, at, [0, 0], 1))
      const label = () => n.nodes.forEach((v) => (v.label = ''))
      label()
      n.step('Three vertices, all switches off', 'There are 3 pairs: ab, ac and bc. Every pair is a switch: joined or not.')
      const [ab, ac, bc] = pairsOf(names).map((p) => p.join(''))
      ;[ab, ac, bc].forEach((p, i) => {
        n.calm(true)
        for (let k = 2 ** i; k < 2 ** (i + 1); k++) {
          for (const [v, xy] of Object.entries(spread(all[k], k, at, spot(k), 1))) n.add(v, xy)
          all[k].edges.forEach(([a, b]) => n.join(`${k}${a}`, `${k}${b}`, { tone: `${a}${b}` === p ? 'now' : undefined }))
        }
        label()
        n.step(`Switch ${p}: ${2 ** (i + 1)} graphs`, `Every graph so far is there twice now: once without ${p} and once with it. Each switch doubles the number.`)
      })
      n.calm(true)
      const keep = all.map((g) => (least !== undefined ? g.edges.length >= least : exactly !== undefined ? g.edges.length === exactly : cycle ? g.edges.length === 3 : false))
      const light = (k: number) => {
        names.forEach((v) => n.mark(`${k}${v}`, 'on'))
        all[k].edges.forEach(([a, b]) => n.markEdge(`${k}${a}`, `${k}${b}`, 'on'))
      }
      const count = keep.filter(Boolean).length
      if (!count) n.step('2 × 2 × 2 = 8 graphs', 'In general there are n(n − 1)/2 switches, so 2 to that power graphs on n vertices with names.')
      else {
        keep.forEach((x, k) => x && light(k))
        if (least !== undefined) n.step(`At least ${some(least, 'edge')}: ${count}`, `So at most ${some(3 - least, 'edge')} of the 3 ${3 - least === 1 ? 'is' : 'are'} missing. Choose the missing ones: ${Array.from({ length: 4 - least }, (_, i) => choose(3, i)).join(' + ')} = ${count}.`)
        else if (cycle) n.step('1 of the 8 is a triangle', 'All 3 switches must be on. When every switch is on with probability 1/2, that happens with probability 1/8.')
        else n.step(`Exactly ${some(exactly!, 'edge')}: ${count}`, `Choose which ${exactly} of the 3 switches ${exactly === 1 ? 'is' : 'are'} on: C(3, ${exactly}) = ${count}.`)
      }
      return n.done()
    },
  }),

  /** Labelled graphs fall into columns by their shape. */
  piles: view<Record<string, never>>({
    make() {
      const names = ['a', 'b', 'c']
      const all = everyGraph(names)
      const at: Places = { a: [0, -0.5], b: [0.5, 0.4], c: [-0.5, 0.4] }
      const m = motion({ id: 'graphs-piles', eyebrow, title: 'From 8 drawings to 4 shapes' })
      const n = new Net(m, Object.assign({}, ...all.map((g, k) => spread(g, k, at, [(k % 4) * 1.55, Math.floor(k / 4) * 1.55], 1))))
      n.nodes.forEach((v) => (v.label = ''))
      all.forEach((g, k) => g.edges.forEach(([a, b]) => n.join(`${k}${a}`, `${k}${b}`)))
      n.step('With names: 8 graphs', 'Each of the 3 pairs is joined or not. As long as the vertices have names, all 8 are different.')
      const col = [0, 0, 0, 0]
      all.forEach((g, k) => n.move(spread(g, k, at, [g.edges.length * 1.55, col[g.edges.length]++ * 1.55], 1)))
      n.step('Sort them by shape', 'Take the names away. Two drawings go into one column when one can be turned into the other.')
      const seen = new Set<number>()
      all.forEach((g, k) => {
        const first = !seen.has(g.edges.length)
        seen.add(g.edges.length)
        names.forEach((v) => n.mark(`${k}${v}`, first ? 'on' : 'gone'))
        g.edges.forEach(([a, b]) => n.markEdge(`${k}${a}`, `${k}${b}`, first ? 'on' : 'gone'))
      })
      n.step('Without names: 4 graphs', 'One from each column. The columns hold 1, 3, 3 and 1 drawings, together 8.')
      return n.done()
    },
  }),

  /** The shapes on n vertices, each with the number of ways to name it. */
  shapes: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Vertices', min: 2, max: 4, value: d.n }],
    make(_, input) {
      const k = Number(input.n)
      const names = LETTERS.slice(0, k)
      const all = shapes(names)
      const at = k === 4 ? { a: [-0.42, -0.42], b: [0.42, -0.42], c: [0.42, 0.42], d: [-0.42, 0.42] } as Places : circle(names, 0.5)
      const across = 4
      const m = motion({ id: 'graphs-shapes', eyebrow, title: 'Every shape once' })
      const n = new Net(m, Object.assign({}, ...all.map(({ graph }, i) => spread(graph, i, at, [(i % across) * 1.6, Math.floor(i / across) * 1.75], 1))))
      n.nodes.forEach((v) => (v.label = ''))
      const most = choose(k, 2)
      n.step(`${k} vertices: 0 to ${some(most, 'edge')}`, 'Go through the numbers of edges one by one. For each, draw every shape that is really different.')
      for (let e = 0; e <= most; e++) {
        n.calm(true)
        const mine = all.map((s, i) => ({ ...s, i })).filter((s) => s.graph.edges.length === e)
        for (const { graph, i } of mine) {
          names.forEach((v) => n.mark(`${i}${v}`, 'on'))
          graph.edges.forEach(([a, b]) => n.join(`${i}${a}`, `${i}${b}`, { tone: 'on' }))
        }
        const ways = mine.map((s) => s.times)
        n.step(`${some(e, 'edge')}: ${some(mine.length, 'shape')}`, `Naming the vertices gives ${ways.length > 1 ? `${ways.join(' + ')} = ` : ''}${choose(most, e)} ${choose(most, e) === 1 ? 'graph' : 'graphs'}, all ways to choose ${e} of the ${most} pairs.`.replace('of the 1 pairs', 'of the 1 pair'))
      }
      n.calm(true)
      n.step(`${all.length} shapes, ${2 ** most} graphs with names`, 'The numbers with e edges and with e edges missing are equal: exchange joined and not joined.')
      return n.done()
    },
  }),

  /** All cycles of one length in a complete graph, one at a time. */
  rounds: view<{ first: string }>({
    controls: (d) => [{ kind: 'choice', key: 'w', label: 'Cycles', value: d.first, options: [['4 3', 'triangles in K4'], ['4 4', '4-cycles in K4'], ['5 3', 'triangles in K5'], ['5 4', '4-cycles in K5'], ['5 5', '5-cycles in K5']] }],
    make(_, { w }) {
      const [k, len] = w.split(' ').map(Number)
      const v = LETTERS.slice(0, k)
      const m = motion({ id: 'graphs-rounds', eyebrow, title: `Every cycle of length ${len} once` })
      const n = new Net(m, circle(v), pairsOf(v))
      const all = cycles({ names: v, edges: pairsOf(v) }, len)
      const orders = all.length / choose(k, len)
      n.step(`K${k}: every pair is joined`, `So any ${len} vertices can form a cycle, in any order round it.`)
      all.forEach((c, i) => {
        n.calm(true)
        v.forEach((x) => n.mark(x, c.includes(x) ? 'now' : 'gone'))
        pairsOf(v).forEach(([a, b]) => n.markEdge(a, b, 'gone'))
        around(c).forEach(([a, b]) => n.markEdge(a, b, 'now'))
        n.step(`${i + 1}: ${[...c, c[0]].join(' ')}`, orders > 1 && i % orders ? `The same ${len} vertices in another order round the cycle.` : `Choose the vertices ${list([...c].sort())}.`)
      })
      n.calm(true)
      n.step(`${choose(k, len)} × ${orders} = ${all.length}`, `C(${k}, ${len}) = ${some(choose(k, len), 'way')} to choose the vertices. ${len} vertices stand round a cycle in (${len} − 1)! ÷ 2 = ${orders} ${orders === 1 ? 'way' : 'ways'}: the start and the direction do not matter.`)
      return n.done()
    },
  }),

  /** Subsets as vertices; the neighbours of one of them are counted. */
  subsets: view<{ n: number; tries: string[]; rules: { name: string; rule: Rule }[] }>({
    controls: (d) => [
      { kind: 'text', key: 's', label: 'Your own subset', tries: d.tries, max: 4, empty: 'the empty set' },
      ...(d.rules.length > 1 ? [{ kind: 'choice' as const, key: 'r', label: 'Joined when they', options: d.rules.map((r, i): [string, string] => [`${i}`, r.name]) }] : []),
    ],
    make(d, { s, r = '0' }) {
      const names = LETTERS.slice(0, d.n)
      const me = names.filter((v) => s.includes(v)).join('')
      if ([...s.replace(/[\s∅,]/g, '')].some((v) => !names.includes(v))) throw new Error(`Use only the letters ${list(names)}.`)
      const { rule } = d.rules[+r]
      const m = motion({ id: 'graphs-subsets', eyebrow, title: 'Subsets as vertices' })
      const n = new Net(m, rowsBySize(names, d.n > 3 ? [0.52, 0.55] : [0.7, 0.6]))
      const all = subsets(names)
      n.mark(show(me), 'now')
      n.step(`All 2^${d.n} = ${2 ** d.n} subsets of {${names.join(', ')}}`, `Each subset is one vertex. Who is joined to ${show(me)}? The rule: ${ruleText(rule)}.`)
      const key = (y: string) => (rule.share !== undefined ? common(me, y) : `${common(me, y).length}`)
      const mine = all.filter((y) => linked(rule, me, y))
      const parts = [...new Set(mine.map(key))]
      for (const p of parts) {
        const now = mine.filter((y) => key(y) === p)
        n.calm()
        n.mark(show(me), 'now')
        now.forEach((y) => n.mark(show(y), 'on'))
        if (rule.share) n.step(`Share {${[...p].join(', ')}}: ${some(now.length, 'neighbour')}`, `The elements outside ${show(me)} are free: 2^${d.n - me.length} = ${2 ** (d.n - me.length)} ways${now.length < 2 ** (d.n - me.length) ? `. One of them is ${show(me)} itself, which does not count` : ''}.`)
        else if (rule.share === 0) n.step(`Nothing in common: ${some(now.length, 'neighbour')}`, `Only elements outside ${show(me)} may be used, and each is in or out: 2^${d.n - me.length}${now.length < 2 ** (d.n - me.length) ? ' − 1, as a vertex is not joined to itself' : ''}.`)
        else {
          const out = me.length - Number(p)
          const into = rule.differ! - out
          n.step(`Take ${out} out, put ${into} in: ${now.length}`, `C(${me.length}, ${out}) × C(${d.n - me.length}, ${into}) = ${now.length}. Together ${some(rule.differ!, 'element')} changed.`)
        }
      }
      n.mark(show(me), 'now')
      const free = 2 ** (d.n - me.length)
      const total = rule.share !== undefined ? `C(${me.length}, ${rule.share}) × ${free}${mine.length < choose(me.length, rule.share) * free ? ' − 1' : ''}` : `C(${d.n}, ${rule.differ})`
      n.step(`Degree of ${show(me)}: ${total} = ${mine.length}`, mine.length ? (rule.share !== undefined ? `Choose what is shared, then every element outside ${show(me)} is free. The degree depends only on the size of the set.` : 'Choose which elements change. The size of the set does not matter, so every vertex has the same degree.') : `${show(me)} is too small to share that many elements. It is a vertex without edges.`)
      return n.done()
    },
  }),

  /** The degree for every size of the subset, and the largest. */
  sizes: view<{ n: number; share: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Elements in the whole set', min: 5, max: 8, value: d.n }],
    make({ share }, input) {
      const k = Number(input.n)
      const m = motion({ id: 'graphs-sizes', eyebrow, title: 'Which size has the most neighbours?' })
      const sizes = Array.from({ length: k - share + 1 }, (_, i) => i + share)
      const t = m.grid('t', sizes.map(() => [null, null, null] as (string | number | null)[]), { colHeads: ['shared', 'free', 'degree'], rowHeads: sizes.map((s) => `${s}`) })
      m.step(`Sets of size ${share} to ${k}`, `Joined when they share exactly ${share} elements. Smaller sets have degree 0. A row stands for one size.`)
      const deg = sizes.map((s) => choose(s, share) * 2 ** (k - s) - (s === share ? 1 : 0))
      sizes.forEach((s, i) => {
        m.calm()
        t.set(i, 0, choose(s, share)).set(i, 1, 2 ** (k - s)).set(i, 2, deg[i])
        t.mark(i, 2, 'active')
        m.step(`Size ${s}: ${choose(s, share)} × ${2 ** (k - s)}${s === share ? ' − 1' : ''} = ${deg[i]}`, s === share ? `C(${s}, ${share}) ways to choose what is shared, 2^${k - s} for the ${k - s} elements outside. The set itself is one of these, so take 1 away.` : `C(${s}, ${share}) = ${choose(s, share)} ways to choose what is shared, and 2^${k - s} for the ${some(k - s, 'element')} outside.`)
      })
      m.calm()
      const best = Math.max(...deg)
      sizes.forEach((_, i) => deg[i] === best && t.mark(i, 2, 'active'))
      m.step(`The largest degree is ${best}`, `Sizes ${list(sizes.filter((_, i) => deg[i] === best))} reach it. Every further element halves the free choices, so from there on the degree falls.`)
      return m.done()
    },
  }),

  /** The reader finds all neighbours of a subset. */
  friends: view<{ n: number; of: string; rule: Rule; clue?: string }>({
    task(d) {
      const names = LETTERS.slice(0, d.n)
      const m = motion({ id: 'graphs-friends', eyebrow, title: 'Look at one set again' })
      const n = new Net(m, rowsBySize(names, [0.7, 0.6]))
      n.mark(show(d.of), 'seen')
      const want = subsets(names).filter((y) => linked(d.rule, d.of, y))
      const tap: NetTap = { key: 'v', picture: n.picture(), pick: 'nodes' }
      return {
        ask: `Two subsets of {${names.join(', ')}} are joined when ${ruleText(d.rule)}. Tap all neighbours of ${show(d.of)}.`,
        clue: d.clue,
        tap,
        gaps: [],
        answer: { v: want.map(show).sort().join(',') },
        check({ v }) {
          const on = tapped(v)
          const wrong = [...on.keys()].find((y) => !want.map(show).includes(y))
          const miss = want.find((y) => !on.has(show(y)))
          const y = wrong ?? (miss === undefined ? undefined : show(miss))
          if (y === undefined) return { ok: true, say: `Right: ${want.length} neighbours, so ${show(d.of)} has degree ${want.length}.` }
          const set = y === '∅' ? '' : y
          const c = common(d.of, set)
          const w = new Net(motion({ id: 'graphs-friends', eyebrow, title: 'Look at one set again' }), rowsBySize(names, [0.7, 0.6]))
          w.mark(show(d.of), 'now').mark(y, wrong ? 'bad' : 'on')
          const why = y === show(d.of) ? 'A vertex is not joined to itself.' : d.rule.share !== undefined ? `They have ${c ? `{${[...c].join(', ')}}` : 'nothing'} in common: ${some(c.length, 'element')}.` : `They differ in ${some(d.of.length + set.length - 2 * c.length, 'element')}.`
          w.step(wrong ? `${y} is not a neighbour of ${show(d.of)}` : `${y} is missing`, why)
          return { ok: false, say: wrong ? `Not yet: ${y} does not fit the rule.` : 'What you chose is right, but one is missing.', show: w.done() }
        },
      }
    },
  }),

  /** A wheel is a rim and its spokes. */
  wheels: view<{ rim: number }>({
    controls: (d) => [{ kind: 'number', key: 'r', label: 'Vertices on the rim', min: 3, max: 8, value: d.rim }],
    make(_, input) {
      const r = Number(input.r)
      const rim = LETTERS.slice(0, r)
      const m = motion({ id: 'graphs-wheels', eyebrow, title: 'Count a wheel by its two parts' })
      const n = new Net(m, wheel('o', rim))
      const tags = () => [...rim, 'o'].forEach((v) => n.tag(v, n.neighbours(v).length))
      around(rim).forEach(([a, b]) => n.join(a, b, { tone: 'now' }))
      rim.forEach((v) => n.tag(v, 2))
      n.step(`The rim: ${r} edges`, `A cycle through ${r} vertices.`)
      n.calm(true)
      rim.forEach((v) => n.join('o', v, { tone: 'now' }))
      rim.forEach((v) => n.tag(v, 3))
      n.step(`The spokes: ${r} more`, 'The hub o is joined to everybody on the rim, so every rim vertex goes from degree 2 to 3.')
      n.calm(true)
      if (r < 6) tags()
      n.step(`${r + 1} vertices, ${2 * r} edges`, `Degrees: the hub has ${r}, the rim 3 each. ${r} + 3 × ${r} = ${4 * r}, twice ${2 * r}.`)
      return n.done()
    },
  }),
}
