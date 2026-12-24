import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { minus, plane, pointsOf, randomPoints, sq, type Pt } from './plane'

/*
 * Geometry, part 4: the picture that comes before the closest pair
 * algorithm. Every pair is measured, and the measuring is counted.
 */

export const geoAllPairs: Algorithm = {
  id: 'geo-all-pairs',
  story: true,
  title: 'Closest pair, the obvious way',
  blurb: 'Stand at each point in turn and measure the distance to every later one. The counter shows what that costs.',
  legend: { active: 'the point we measure from', best: 'the closest pair so far' },
  inputs: [{ name: 'pts', label: 'Points ("x y", comma separated)', type: 'string', default: '0 2, 1 7, 2 4, 3 0, 4 5, 5 3, 6 7, 7 1' }],
  random: () => ({ pts: randomPoints(rint(6, 8), 0, 7) }),
  code: {
    pseudo: `
measured ← 0                                       // @init
for each point p
  measure from p to every later point              // @from
the smallest is the answer: n(n − 1)/2 measured    // @done`,
  },
  run: ({ pts }) => {
    const P = pointsOf(pts, 'Points', { min: 3, max: 9, lo: 0, hi: 9 })
    return trace((t) => {
      const G = plane(t, 'P', P, 'planes seen from above')
      let measured = 0
      let best: { a: Pt; b: Pt; d: number } | null = null
      t.step('init', `${P.length} planes. Which two are closest? Nobody can say without measuring, so measure every pair.`, { measured })
      P.slice(0, -1).forEach((p, i) => {
        const rest = P.slice(i + 1)
        let better = false
        for (const q of rest) {
          measured++
          const d = sq(p, q)
          if (!best || d < best.d) {
            best = { a: p, b: q, d }
            better = true
          }
        }
        G.edges = []
        G.clear()
        for (const q of rest) {
          G.addEdge(p.name, q.name)
          G.edgeRole(p.name, q.name, 'active')
        }
        if (best) {
          const { a, b } = best as { a: Pt; b: Pt; d: number }
          if (a !== p) G.addEdge(a.name, b.name)
          G.edgeRole(a.name, b.name, 'best')
        }
        G.role(p.name, 'active')
        const { a, b, d } = best! as { a: Pt; b: Pt; d: number }
        t.step(
          'from',
          `From ${p.name}: ${rest.length} distance${rest.length > 1 ? 's' : ''}, ${measured} in all. ${better ? `New closest pair: ${a.name} and ${b.name}, distance² ${minus(d)}.` : `Still the closest: ${a.name} and ${b.name}, distance² ${minus(d)}.`}`,
          { measured, 'best²': d },
        )
      })
      const { a, b, d } = best! as { a: Pt; b: Pt; d: number }
      G.edges = []
      G.clear()
      G.addEdge(a.name, b.name)
      G.edgeRole(a.name, b.name, 'best')
      t.step('done', `${a.name} and ${b.name} are closest. ${P.length} planes needed ${measured} distances. Twice as many planes need about four times as many, so 100,000 planes need about 5 billion.`, { measured, 'best²': d })
    })
  },
}

export const algorithms4: Algorithm[] = [geoAllPairs]
