/* Nexora Motion, discrete: what the figures of chapter 6 share: an order as a net, and the reader's controls for it. */
import type { Control, Input } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { levels } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import { covers, read, type Kind, type Order } from './order.ts'

/** An order the reader may change. `at` places the dots of a printed drawing. */
export interface Source {
  kind?: Kind
  tries: string[]
  at?: Places
}
const ASK: Record<Kind, string> = {
  divides: 'Your own numbers, such as 1 2 3 6',
  subset: 'Your own sets: ab is {a, b}, ∅ is empty',
  refine: 'Your own partitions, such as a|b|c ab|c abc',
  pairs: 'Your own order: a<b, or ab, puts a below b',
}
export const orderControl = (d: Source): Control => ({ kind: 'text', key: 'o', label: ASK[d.kind ?? 'pairs'], tries: d.tries, max: 60 })
export const orderOf = (d: Source, i: Input, most?: number) => read(d.kind ?? 'pairs', i.o, most)

export const start = (id: string, eyebrow: string, title: string) => motion({ id: `posets-${id}`, eyebrow, title })
export function drawn(m: ReturnType<typeof motion>, o: Order, at?: Places) {
  const c = covers(o)
  return new Net(m, at && o.names.every((n) => at[n]) ? Object.fromEntries(o.names.map((n) => [n, at[n]])) : levels(o.names, c), c)
}
/** The words for one kind of order: “a divides b”. */
export const SAY: Record<Kind, (a: string, b: string) => string> = {
  divides: (a, b) => `${a} divides ${b}`,
  subset: (a, b) => `${a} is inside ${b}`,
  refine: (a, b) => `${a} refines ${b}`,
  pairs: (a, b) => `${a} is below ${b}`,
}
export const few = (x: string[], n = 6) => (x.length > n ? `${x.slice(0, n).join(', ')}, …` : x.join(', '))

/** All pairs of an order: the edges of the diagram straight, each shortcut bent just enough to stay clear of the dots. */
export function shortcut(at: Places, from: string, to: string): number {
  const [a, b] = from <= to ? [from, to] : [to, from]
  const [p, q] = [at[a], at[b]]
  const n = [-(q[1] - p[1]), q[0] - p[0]]
  const room = (bend: number) => {
    let least = Infinity
    for (let t = 0.08; t < 0.93; t += 0.04) {
      const k = 4 * t * (1 - t) * bend
      const c = [p[0] + (q[0] - p[0]) * t + n[0] * k, p[1] + (q[1] - p[1]) * t + n[1] * k]
      for (const [v, o] of Object.entries(at)) if (v !== a && v !== b) least = Math.min(least, Math.hypot(o[0] - c[0], o[1] - c[1]))
    }
    return least
  }
  const tries = [0.06, 0.1, 0.14, 0.18, 0.22, 0.27, 0.32, 0.38].flatMap((x) => [x, -x])
  return tries.find((x) => room(x) >= 0.34) ?? tries.reduce((x, y) => (room(y) > room(x) + 0.01 ? y : x))
}
