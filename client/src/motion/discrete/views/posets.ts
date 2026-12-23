/* Nexora Motion, discrete: the views of chapter 6. How to write one: docs/ui/discrete-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { levels } from '../graph.ts'
import { Net, type Pair } from '../net/net.ts'

export const views: Views = {
  /** Divisibility on a set of numbers: every pair first, then the edges a path already tells are taken away. */
  hasse: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own numbers, such as 1 2 3 6', tries: d.tries, max: 24 }],
    make(_, { s }) {
      const nums = [...new Set(s.split(/[\s,]+/).filter(Boolean).map(Number))].sort((a, b) => a - b)
      if (nums.some((n) => !Number.isInteger(n) || n < 1 || n > 99)) throw new Error('Write whole numbers from 1 to 99.')
      if (nums.length < 2 || nums.length > 8) throw new Error('Write 2 to 8 different numbers.')
      const pairs = nums.flatMap((a) => nums.filter((b) => a < b && b % a === 0).map((b): Pair => [`${a}`, `${b}`]))
      const via = ([a, b]: Pair) => nums.find((c) => c > +a && c < +b && c % +a === 0 && +b % c === 0)
      const covers = pairs.filter((p) => via(p) === undefined)
      const m = motion({ id: 'posets-hasse', eyebrow: 'Partial orders', title: 'From every pair to the Hasse diagram' })
      const n = new Net(m, levels(nums.map(String), covers))
      n.step('A smaller number stands below', 'a stands below b when a divides b. Every number divides itself; that is always so, and is not drawn.')
      for (const p of pairs) n.join(p[0], p[1], via(p) === undefined ? {} : { bend: 0.16 })
      n.step(`${pairs.length} pairs where one divides the other`, 'All of them are drawn. Many say something that a path of shorter edges already says.')
      for (const p of pairs) {
        const c = via(p)
        if (c === undefined) continue
        n.calm(true).markEdge(p[0], p[1], 'gone')
        if (n.has(p[0], `${c}`)) n.markEdge(p[0], `${c}`, 'now')
        if (n.has(`${c}`, p[1])) n.markEdge(`${c}`, p[1], 'now')
        n.step(`${p[0]} to ${p[1]} is not needed`, `${p[0]} divides ${c} and ${c} divides ${p[1]}, so ${p[0]} divides ${p[1]} by transitivity.`)
        n.cut(p[0], p[1])
      }
      n.calm(true)
      n.step(`The Hasse diagram: ${covers.length} edges`, 'Read upwards: a divides b exactly when a rising path leads from a to b.')
      return n.done()
    },
  }),
}
