/* Nexora Motion, discrete: the views of chapter 14. How to write one: docs/ui/discrete-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle, readGraph } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import { tapped, type NetColour, type NetTap } from '../net/picture.ts'

interface Paint {
  graph: string
  at?: Places
  colours: 2 | 3 | 4 | 5 | 6
  answer: string
  clue?: string
}
export const views: Views = {
  /** The reader colours a graph; a wrong colouring is answered with the edge that breaks it. */
  paint: view<Paint>({
    task(d) {
      const g = readGraph(d.graph)
      const m = motion({ id: 'colouring-paint', eyebrow: 'Colouring', title: 'One edge breaks it' })
      const n = new Net(m, d.at ?? circle(g.names), g.edges)
      const tap: NetTap = { key: 'c', picture: n.picture(), pick: 'nodes', colours: d.colours }
      return {
        ask: `Colour every vertex so that no edge joins two of the same colour. You have ${d.colours} colours; tap a vertex to change its colour.`,
        clue: d.clue,
        tap,
        gaps: [],
        answer: { c: d.answer },
        check({ c }) {
          const on = tapped(c)
          const left = g.names.filter((v) => !on.has(v))
          if (left.length) return { ok: false, say: `${left.join(', ')} ${left.length === 1 ? 'has' : 'have'} no colour yet.` }
          const bad = g.edges.find(([a, b]) => on.get(a) === on.get(b))
          if (!bad) return { ok: true, say: `Right: ${new Set(on.values()).size} colours, and the two ends of every edge differ.` }
          for (const [v, k] of on) n.colour(v, k as NetColour).tag(v, k)
          n.calm(true).markEdge(bad[0], bad[1], 'bad').mark([bad[0], bad[1]], 'bad')
          n.step(`${bad[0]} and ${bad[1]} are joined and both have colour ${on.get(bad[0])}`, 'Change one of the two, then look at the neighbours of the one you changed.')
          return { ok: false, say: `Not yet: look at the edge ${bad[0]}${bad[1]}.`, show: n.done() }
        },
      }
    },
  }),
}
