/* Nexora Motion, discrete: lesson 2 of chapter 6: extremes, chains and total orders. */
import { view, type Views } from '../../compiler/view.ts'
import { levels } from '../graph.ts'
import { Net, type Pair, type Places } from '../net/net.ts'
import type { NetColour } from '../net/picture.ts'
import { drawn, few, orderControl, orderOf, start, type Source } from './draw.ts'
import { above, beginnings, below, chains, countOrders, covers, list, longest, lt, maximal, minimal, slices, widest } from './order.ts'

export const ends: Views = {
  /** Nothing below, nothing above; then: is it alone? */
  ends: view<Source>({
    controls: (d) => [orderControl(d)],
    make(d, i) {
      const o = orderOf(d, i, 10)
      const n = drawn(start('ends', 'Extremes', 'Minimal, maximal, least, greatest'), o, d.at)
      const [low, high] = [minimal(o), maximal(o)]
      n.step('The order', 'Two questions for every element: does an edge lead down from it, and does an edge lead up from it?')
      n.mark(low, 'now')
      n.step(`Minimal: ${list(low)}`, `No edge leads down from ${low.length === 1 ? 'it' : 'them'}. Nothing is below.`)
      n.calm(true).mark(low, low.length === 1 ? 'ok' : 'bad')
      n.step(low.length === 1 ? `${low[0]} is the least element` : 'No least element', low.length === 1 ? 'It is the only minimal element of a finite order, so everything else is above it.' : `A least element would be below all others. ${low[0]} is not below ${low[1]}, and ${low[1]} is not below ${low[0]}.`)
      n.calm(true).mark(high, 'now')
      n.step(`Maximal: ${list(high)}`, `No edge leads up from ${high.length === 1 ? 'it' : 'them'}. Nothing is above.`)
      n.calm(true).mark(high, high.length === 1 ? 'ok' : 'bad')
      n.step(high.length === 1 ? `${high[0]} is the greatest element` : 'No greatest element', high.length === 1 ? 'It is the only maximal element of a finite order, so everything else is below it.' : `${high[0]} and ${high[1]} cannot be compared, so neither is above all others.`)
      return n.done()
    },
  }),

  /** P(x) → P(y) when x ≤ y: true flows up, false flows down. */
  flow: view<{ order: string; at?: Places; tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 't', label: 'Known values, such as a=T b=F', tries: d.tries, max: 24 }],
    make(d, { t }) {
      const o = orderOf({ tries: [] }, { o: d.order })
      const n = drawn(start('flow', 'Extremes', 'True flows up, false flows down'), o, d.at)
      n.step('If P is true at x, it is true above x', 'That is what P(x) → P(y) for x ≤ y says. Turned round: if P is false at y, it is false below y.')
      const val: Record<string, string> = {}
      for (const w of t.trim().split(/[\s,]+/)) {
        const [x, v] = w.split('=')
        if (!o.names.includes(x) || !/^[TFtf]$/.test(v ?? '')) throw new Error(`“${w}” is not clear. Write a=T or b=F, with an element of the drawing.`)
        const yes = v.toUpperCase() === 'T'
        const reach = yes ? above(o, [x]) : below(o, [x])
        const clash = reach.find((y) => val[y] && val[y] !== v.toUpperCase())
        n.calm()
        if (clash) {
          n.mark(clash, 'bad')
          n.step(`${x} cannot be ${yes ? 'true' : 'false'}`, `${clash} would have to be ${yes ? 'true' : 'false'} too, but it already has the other value.`)
          return n.done()
        }
        for (const y of reach) val[y] = v.toUpperCase()
        n.mark(reach, 'now')
        for (const y of reach) n.tag(y, val[y])
        n.step(`${x} is ${yes ? 'true' : 'false'}, so ${reach.length > 1 ? `${reach.length - 1} more ${reach.length > 2 ? 'are' : 'is'}` : 'nothing else is fixed'}`, reach.length > 1 ? `${list(reach.filter((y) => y !== x))} ${reach.length > 2 ? 'stand' : 'stands'} ${yes ? 'above' : 'below'} ${x}, so ${reach.length > 2 ? 'they take' : 'it takes'} the same value.` : `Nothing stands ${yes ? 'above' : 'below'} ${x}.`)
      }
      const open = o.names.filter((x) => !val[x])
      n.calm(true).mark(open, 'seen')
      for (const x of open) n.tag(x, '?')
      n.step(open.length ? `Still open: ${list(open)}` : 'Every value is fixed', open.length ? 'Nothing forces these. A statement that needs a certain value here can be true and can be false.' : 'The given values and the rule leave no choice.')
      return n.done()
    },
  }),

  /** Slices of elements that cannot be compared, or chains that share out the elements. */
  cut: view<Source & { by?: 'slices' | 'chains' }>({
    controls: (d) => [orderControl(d), { kind: 'choice', key: 'by', label: 'Cut into', options: [['slices', 'Antichains'], ['chains', 'Chains']], value: d.by ?? 'slices' }],
    make(d, i) {
      const o = orderOf(d, i, 10)
      const n = drawn(start('cut', 'Chains', i.by === 'chains' ? 'The fewest chains' : 'One antichain for each level'), o, d.at)
      if (i.by === 'chains') {
        const [cs, wide] = [chains(o), widest(o)]
        n.step('Share the elements out among chains', 'In a chain any two elements can be compared. Each element goes into exactly one chain, and we want as few chains as we can.')
        cs.forEach((c, k) => {
          c.forEach((x) => n.colour(x, ((k % 6) + 1) as NetColour).tag(x, k + 1))
          n.calm(true)
          c.slice(1).forEach((x, j) => n.has(c[j], x) && n.markEdge(c[j], x, 'on'))
          n.step(`Chain ${k + 1}: ${c.join(' < ')}`, c.length === 1 ? 'One element alone is a chain too.' : 'Each one stands above the one before it. A chain may jump over an element.')
        })
        n.calm(true)
        for (const x of o.names) n.colour(x, null)
        n.mark(wide, 'on')
        n.step(`${cs.length} chains, and ${wide.length} elements that never compare`, `Two of ${few(wide)} can never share a chain, so fewer than ${wide.length} chains are impossible. Fewest chains = largest antichain.`)
        return n.done()
      }
      const [ls, line] = [slices(o), longest(o)]
      n.step('Give every element a level', 'Level 1 has nothing below it. Every other element stands one level over the highest one below it.')
      ls.forEach((l, k) => {
        n.groups = [...n.groups, { id: `${k}`, nodes: l }]
        n.step(`Level ${k + 1}: ${few(l)}`, l.length > 1 ? 'No two of them can be compared: the upper one would stand on a higher level. So a level is an antichain.' : 'A single element is an antichain too.')
      })
      n.mark(line, 'on')
      n.step(`Longest chain ${line.length}, and ${ls.length} antichains`, `${line.join(' < ')} takes one element from every level. Two elements of a chain never share an antichain, so fewer than ${line.length} are impossible.`)
      return n.done()
    },
  }),

  /** Every total order that keeps the partial one: take off an element with nothing below it, and branch. */
  orders: view<Source>({
    controls: (d) => [orderControl(d)],
    make(d, i) {
      const o = orderOf(d, i, 5)
      const total = countOrders(o)
      if (total > 6) throw new Error(`There are ${total} total orders, too many for this tree. Add a pair, or use fewer elements.`)
      const all: string[][] = []
      const walk = (s: string[]) => {
        const free = minimal(o, o.names.filter((x) => !s.includes(x)))
        if (!free.length) all.push(s)
        for (const x of free) walk([...s, x])
      }
      walk([])
      // The tree hangs under the order; a branch stands over the middle of its leaves.
      const xs: Record<string, number[]> = {}
      all.forEach((s, k) => s.forEach((_, j) => (xs[s.slice(0, j + 1).join('.')] ??= []).push(k)))
      const mid = (v: number[]) => (v[0] + v[v.length - 1]) / 2
      const c = covers(o)
      const top = levels(o.names, c, [0.8, 0.62])
      const shift = ((all.length - 1) * 0.5) / 2
      const n = new Net(start('orders', 'Total orders', 'Take off what has nothing below it'), Object.fromEntries(Object.entries(top).map(([x, [a, b]]) => [x, [a + shift, b]])), c)
      n.add('*', [shift, 0.7], { label: '' })
      n.step('Write the elements in a row, smallest first', 'The first one must have nothing below it. Take it off, and ask the same question again. Where two are free, the tree branches.')
      all.forEach((s, k) => {
        n.calm(true).mark(o.names, 'gone')
        s.forEach((x, j) => {
          const id = `*${s.slice(0, j + 1).join('.')}`
          const from = j ? `*${s.slice(0, j).join('.')}` : '*'
          if (!n.nodes.has(id)) n.add(id, [mid(xs[s.slice(0, j + 1).join('.')]) * 0.5, 0.7 + (j + 1) * 0.56], { label: x }).join(from, id)
          n.mark(id, 'now').markEdge(from, id, 'now')
        })
        const at = s.findIndex((_, j) => minimal(o, o.names.filter((x) => !s.slice(0, j).includes(x))).length > 1)
        const free = at < 0 ? [] : minimal(o, o.names.filter((x) => !s.slice(0, at).includes(x)))
        n.step(`${k + 1}: ${s.join(' < ')}`, at < 0 ? 'There was never a choice.' : `${at ? `After ${s.slice(0, at).join(', ')} there` : 'At the start there'} was a choice: ${list(free)} had nothing below ${free.length > 2 ? 'them' : 'either of them'}. Here ${s[at]} went first.`)
      })
      n.calm(true)
      n.step(`${total} total ${total === 1 ? 'order' : 'orders'}`, 'One for each path from the top of the tree to its end. Each keeps every pair of the partial order.')
      return n.done()
    },
  }),

  /** The same count without listing: how many ways lead to each beginning. */
  ways: view<Source>({
    controls: (d) => [orderControl(d)],
    make(d, i) {
      const o = orderOf(d, i, 7)
      const rows = beginnings(o)
      if (Math.max(...rows.map((r) => r.length)) > 5) throw new Error('This order leaves too many choices for the drawing. Add a pair, or use fewer elements.')
      const id = (s: string[]) => s.join('') || '∅'
      const states = rows.flat()
      const edges = states.flatMap((s) => maximal(o, s).map((x): Pair => [id(s.filter((y) => y !== x)), id(s), x]))
      const at = levels(states.map(id), edges, [1.05, 0.72])
      const n = new Net(start('ways', 'Total orders', 'Count the ways, level by level'), at, edges)
      const ways: Record<string, number> = { '∅': 1 }
      // Names near the lower end: edges that cross do so in the middle.
      for (const e of n.edges.values()) e.labelAt = at[e.a][1] > at[e.b][1] ? 0.3 : 0.7
      for (const s of states) n.label(id(s), s.length ? '·' : '1')
      n.step('Start with nothing taken: 1 way', `Each step up takes one element; its name is on the edge. ${few(covers(o).map(([a, b]) => `${a} before ${b}`), 5)}.`)
      rows.slice(1).forEach((r, k) => {
        n.calm(true)
        const sums = r.map((s) => {
          const from = maximal(o, s).map((x) => ways[id(s.filter((y) => y !== x))])
          ways[id(s)] = from.reduce((p, q) => p + q, 0)
          n.label(id(s), `${ways[id(s)]}`).mark(id(s), 'now')
          return from.length > 1 ? `${from.join(' + ')} = ${ways[id(s)]}` : `${ways[id(s)]}`
        })
        n.step(`After ${k + 1} ${k ? 'elements' : 'element'}: ${sums.length > 4 ? `${sums.length} beginnings` : sums.join(', ')}`, 'Add the numbers of all points one step below: each is another way to arrive here.')
      })
      const total = ways[id(rows[rows.length - 1][0])]
      n.step(`${total} total ${total === 1 ? 'order' : 'orders'}`, 'The number at the top counts all rising paths, and each path is one total order.')
      return n.done()
    },
  }),

  /** For a forest: n! divided by the size of the tree over each element. */
  sizes: view<Source>({
    controls: (d) => [orderControl(d)],
    make(d, i) {
      const o = orderOf(d, i, 9)
      const up = o.names.map((x) => above(o, [x]).length)
      const roots = o.names.some((x) => covers(o).filter(([, b]) => b === x).length > 1)
      if (roots) throw new Error('Here an element may have at most one element right below it. For other orders count the ways level by level.')
      const n = drawn(start('sizes', 'Total orders', 'Divide by the size of each tree'), o, d.at)
      n.step('Nothing has two elements right below it', 'So the order is a tree, or several. Each element must come before everything that grows out of it.')
      o.names.forEach((x, k) => n.tag(x, up[k]))
      n.step('Count what grows out of each element', 'The number counts the element itself and everything above it.')
      const big = o.names[up.indexOf(Math.max(...up))]
      n.mark(big, 'on').mark(o.names.filter((y) => lt(o, big, y)), 'seen')
      n.step(`${big} must be first among ${Math.max(...up)}`, `In a random row of all elements each of these ${Math.max(...up)} is equally likely to come first, so the chance is 1/${Math.max(...up)}. The same holds at every element.`)
      n.calm(true)
      const f = up.reduce((p, _, k) => p * (k + 1), 1)
      n.step(`${f} ÷ (${up.filter((u) => u > 1).join(' × ') || 1}) = ${countOrders(o)}`, `${o.names.length}! = ${f} rows in all, divided by the number at every element.`)
      return n.done()
    },
  }),
}
