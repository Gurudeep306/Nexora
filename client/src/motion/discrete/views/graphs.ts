/* Nexora Motion, discrete: the views of chapter 11. How to write one: docs/ui/discrete-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle, degree, readGraph } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'

export const views: Views = {
  /** The degrees of a graph grow as its edges are drawn: every edge adds two. */
  degrees: view<{ tries: string[]; at?: Places }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Your own edges, such as ab bc ca', tries: d.tries, max: 44 }],
    make(d, { g: text }) {
      const g = readGraph(text)
      const m = motion({ id: 'graphs-degrees', eyebrow: 'Graphs', title: 'Every edge adds two to the sum of degrees' })
      const n = new Net(m, d.at && g.names.every((v) => d.at![v]) ? Object.fromEntries(g.names.map((v) => [v, d.at![v]])) : circle(g.names))
      const deg = Object.fromEntries(g.names.map((v) => [v, 0]))
      g.names.forEach((v) => n.tag(v, 0))
      n.step('No edges yet', `${g.names.length} vertices, each of degree 0. The number beside a vertex counts the edge ends at it.`)
      g.edges.forEach(([a, b], i) => {
        n.calm(true).join(a, b, { tone: 'now' }).mark([a, b], 'now')
        n.tag(a, ++deg[a]).tag(b, ++deg[b])
        n.step(`Edge ${a}${b}: the sum is ${2 * i + 2}`, `One edge has two ends, so ${a} and ${b} gain one each and the sum of degrees grows by 2.`)
      })
      const odd = g.names.filter((v) => degree(g, v) % 2)
      n.calm(true).mark(odd, 'on')
      n.step(`Sum of degrees ${2 * g.edges.length} = 2 × ${g.edges.length} edges`, odd.length ? `The filled vertices have odd degree. There are ${odd.length} of them: always an even number, or the sum would be odd.` : 'No vertex has odd degree here. The number of odd vertices is always even, and 0 is even.')
      return n.done()
    },
  }),
}
