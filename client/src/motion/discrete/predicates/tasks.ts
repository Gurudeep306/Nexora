/*
  Nexora Motion, discrete, chapter 2: things the reader makes. `write`: choose
  the signs of a formula; a wrong one is answered with a world where it and
  the sentence differ. `break`: fill a small world so that a law fails.
  `draw`: tap arrows until a sentence is true.
*/
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle } from '../graph.ts'
import { Net, type Pair } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { holds, isQuant, isTwo, predicates, readFormula, text, why, type World } from './formula.ts'
import { drawWorld } from './law.ts'
import { decide } from './worlds.ts'
import { TF } from './worldviews.ts'

interface Write {
  ask: string
  /** The formula with a letter in braces for each gap: "{1}x (S(x) {2} K(x))". */
  form: string
  gaps: { label: string; options: string[] }[]
  answer: string[]
  clue?: string
  right?: string
}
const write = view<Write>({
  task(d) {
    const fill = (v: string[]) => d.form.replace(/\{(\d)\}/g, (_, i) => v[Number(i) - 1])
    const want = readFormula(fill(d.answer))
    return {
      ask: d.ask,
      lines: [d.form.replace(/\{(\d)\}/g, (_, i) => `[${i}]`)],
      clue: d.clue,
      gaps: d.gaps.map((g, i) => ({ key: `g${i}`, label: `${i + 1}. ${g.label}`, options: g.options })),
      answer: Object.fromEntries(d.answer.map((a, i) => [`g${i}`, a])),
      check(given) {
        const mine = readFormula(fill(d.gaps.map((_, i) => given[`g${i}`])))
        const { breaks } = decide({ k: '↔', a: want, b: mine })
        if (!breaks) return { ok: true, say: `Right: ${text(mine)}. ${d.right ?? ''}`.trim() }
        const preds = predicates({ k: '∧', a: want, b: mine })
        const m = motion({ id: 'predicates-write', eyebrow: 'Your formula', title: 'A world where the two differ' })
        drawWorld(m, breaks, preds)
        const [a, b] = [holds(want, breaks), holds(mine, breaks)]
        m.step('One small world', 'Test the sentence and your formula on it.')
        m.step(`The sentence is ${a ? 'true' : 'false'} here`, why(want, breaks))
        m.step(`Your formula is ${b ? 'true' : 'false'} here`, `${why(mine, breaks)} The two differ, so they do not say the same.`)
        return { ok: false, say: `Not yet. Here is a world where your formula and the sentence differ.`, show: m.done() }
      },
    }
  },
})

const NAME = ['a', 'b', 'c']
const breaks = view<{ f: string; letters: string[]; size: number; answer: string[]; clue?: string }>({
  task(d) {
    const f = readFormula(d.f)
    const kinds = ['none', ...d.letters, d.letters.join(' and ')]
    const dom = NAME.slice(0, d.size)
    return {
      ask: `Choose the properties of ${dom.length === 2 ? 'a and b' : 'a, b and c'} so that this formula is false:`,
      lines: [text(f)],
      clue: d.clue,
      gaps: dom.map((x) => ({ key: x, label: x, options: kinds })),
      answer: Object.fromEntries(dom.map((x, i) => [x, d.answer[i]])),
      check(given) {
        const w: World = { dom, is: Object.fromEntries(d.letters.map((l) => [l, new Set(dom.filter((x) => given[x].split(' and ').includes(l)))])) }
        if (!holds(f, w)) return { ok: true, say: `Right. ${isTwo(f) ? `${text(f.a)} is true and ${text(f.b)} is false.` : ''} One world is enough: the formula is not valid.` }
        const m = motion({ id: 'predicates-break', eyebrow: 'Your world', title: 'The formula survives' })
        drawWorld(m, w, predicates(f))
        const p = isTwo(f) ? f : null
        m.step('Your world', 'An implication is false in one case only: the left side true and the right side false.')
        if (p) {
          m.step(`Left side: ${TF(holds(p.a, w))}`, `${text(p.a)}: ${why(p.a, w)}`)
          m.step(`Right side: ${TF(holds(p.b, w))}`, `${text(p.b)}: ${why(p.b, w)}`)
        }
        return { ok: false, say: p && !holds(p.a, w) ? 'Not yet: the left side is false, so the formula is true.' : 'Not yet: the right side is true, so the formula is true.', show: m.done() }
      },
    }
  },
})

const drawIt = view<{ sentences: string[]; names: string[]; answer: string; clue?: string; ask?: string }>({
  task(d) {
    const fs = d.sentences.map(readFormula)
    // Every arrow the reader may want: both ways between any two, and a loop at each.
    const pairs = d.names.flatMap((a) => d.names.map((b): Pair => [a, b]))
    const net = () => new Net(motion({ id: 'predicates-draw', eyebrow: 'Your world', title: 'Your arrows' }), circle(d.names), pairs, { directed: true })
    const tap: NetTap = { key: 'r', picture: net().picture(), pick: 'edges' }
    return {
      ask: d.ask ?? 'Tap arrows so that every sentence is true. An arrow from x to y means R(x,y).',
      lines: fs.map(text),
      clue: d.clue,
      tap,
      gaps: [],
      answer: { r: d.answer },
      check({ r }) {
        const on = new Set([...tapped(r).keys()].map((k) => k.replace('>', ',')))
        const w: World = { dom: d.names, is: { R: on } }
        const bad = fs.find((f) => !holds(f, w))
        if (!on.size) return { ok: false, say: 'No arrow is chosen yet.' }
        if (!bad) return { ok: true, say: `Right: your world with ${on.size} ${on.size === 1 ? 'arrow' : 'arrows'} is a model.` }
        const m = motion({ id: 'predicates-draw', eyebrow: 'Your world', title: 'One sentence fails' })
        const n = new Net(m, circle(d.names), [...on].map((p) => p.split(',') as Pair), { directed: true })
        const x = isQuant(bad) && bad.k === '∀' ? d.names.find((v) => !holds(bad.a, w, { [bad.v]: v })) : undefined
        n.step(`${text(bad)}`.slice(0, 60), 'This is the sentence to look at.')
        if (x) n.mark(x, 'bad')
        n.step('False with your arrows', why(bad, w))
        return { ok: false, say: `Not yet: ${text(bad)} is false.`, show: n.done() }
      },
    }
  },
})
export const taskViews: Views = { write, break: breaks, draw: drawIt }
