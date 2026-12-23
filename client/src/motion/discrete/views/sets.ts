/* Nexora Motion, discrete: the views of chapter 3. How to write one: docs/ui/discrete-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { inside, parts, readSets, setText, type SetExpr } from '../setexpr.ts'
import { regions, Venn } from '../venn/venn.ts'

const WHY: Record<Exclude<SetExpr['op'], 'set'>, string> = {
  not: 'A complement keeps every region that was outside, and drops every region that was inside.',
  '∪': 'A union keeps a region that is in either side.',
  '∩': 'An intersection keeps a region only when both sides have it.',
  '−': 'A difference keeps what the first side has and the second has not.',
  '⊕': 'A symmetric difference keeps a region that exactly one side has.',
}

export const views: Views = {
  /** An expression shaded from the inside out; the reader types any other. */
  shade: view<{ names?: Record<string, string>; tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'e', label: "Your own, such as (A ∪ B) − C'", tries: d.tries, max: 40 }],
    make(d, { e }) {
      const names = d.names ?? { A: 'A', B: 'B', C: 'C' }
      const ids = Object.keys(names)
      const x = readSets(e, ids.join(''))
      const m = motion({ id: 'sets-shade', eyebrow: 'Sets', title: setText(x) })
      const v = new Venn(m, names)
      const all = regions(ids)
      v.step(setText(x), `${all.length} regions: one for each way to be in or out of ${ids.length} sets. We ask which of them the expression keeps.`)
      const todo = parts(x)
      if (!todo.length) todo.push(x)
      todo.forEach((p, i) => {
        const keep = all.filter((r) => inside(p, r))
        const end = i === todo.length - 1
        v.clear().shade(keep, end ? 'on' : 'now')
        const n = keep.length === all.length ? 'All regions are kept.' : keep.length === 0 ? 'No region is left: this is the empty set.' : `${keep.length} of ${all.length} regions ${keep.length === 1 ? 'is' : 'are'} kept.`
        v.step(end ? `The answer: ${setText(p)}` : `First ${setText(p)}`, `${p.op === 'set' ? 'The whole circle, with everything it shares.' : WHY[p.op]} ${n}`)
      })
      return v.done()
    },
  }),
}
