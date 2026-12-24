import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { adjacency } from '../graph-basics/kit'
import { ROAD_HINT, randomBridgy, readRoads } from './kit'

/* Advanced graphs — part 4: the plain test for bridges, before low-links. */

export const agCloseEach: Algorithm = {
  id: 'ag-close-each',
  story: true,
  title: 'Close each road and look',
  blurb: 'Close one road, search from one end, and see whether the other end is still reached. One whole search per road.',
  legend: { active: 'town the search starts from', removed: 'closed road', found: 'still reached', dim: 'cut off', done: 'safe road', best: 'bridge' },
  inputs: [{ name: 'edges', label: 'Roads', type: 'string', default: 'A-B B-C C-A C-D D-E E-F F-D', hint: ROAD_HINT }],
  random: () => ({ edges: randomBridgy() }),
  code: {
    pseudo: `
for each road (u, v)                         // @init
  close it                                   // @close
  search from u
  if v is still reached: the road is safe    // @safe
  else: the road is a bridge                 // @bridge
  open it again
one search per road was needed               // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = readRoads(edges)
    return trace((t) => {
      const G = t.graph('g', nodes, E, { label: 'road map' })
      const verdict = new Map<number, 'done' | 'best'>()
      let looks = 0
      const paint = () => {
        G.clear()
        verdict.forEach((r, i) => G.edgeRole(E[i].from, E[i].to, r))
      }
      t.step('init', `${E.length} roads to test. For each one we ask: without it, is there another way round?`, { searches: 0, 'towns visited': 0 })
      E.forEach((e, i) => {
        paint()
        G.edgeRole(e.from, e.to, 'removed').role(e.from, 'active')
        t.step('close', `Close ${e.from}–${e.to} and search from ${e.from}.`, { searches: i + 1, 'towns visited': looks })
        const adj = adjacency(nodes, E.filter((x) => x !== e), false)
        const seen = new Set([e.from])
        const st = [e.from]
        while (st.length) for (const v of adj.get(st.pop()!)!) if (!seen.has(v)) {
          seen.add(v)
          st.push(v)
        }
        looks += seen.size
        const ok = seen.has(e.to)
        paint()
        for (const n of nodes) G.role(n, seen.has(n) ? 'found' : 'dim')
        G.edgeRole(e.from, e.to, 'removed')
        t.step(ok ? 'safe' : 'bridge', ok ? `${e.to} is still reached by another way, so ${e.from}–${e.to} lies on a loop. It is safe to lose.` : `${e.to} can no longer be reached. ${e.from}–${e.to} was the only link: it is a bridge.`, { searches: i + 1, 'towns visited': looks })
        verdict.set(i, ok ? 'done' : 'best')
      })
      paint()
      const b = E.filter((_, i) => verdict.get(i) === 'best').map((e) => `${e.from}–${e.to}`)
      t.step('done', `${b.length ? `Bridges: ${b.join(', ')}.` : 'No bridges: every road has a detour.'} It took ${E.length} searches and ${looks} town visits. One DFS can do it with ${nodes.length} visits.`, { searches: E.length, 'towns visited': looks })
    })
  },
}

export const algorithms4: Algorithm[] = [agCloseEach]
