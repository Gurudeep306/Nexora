/* Nexora Motion, discrete: what the reader makes in chapter 4. Every right answer is accepted, and a wrong one is shown the pair that breaks it. */
import { view, type Input } from '../../compiler/view.ts'
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { circle } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import { tapped, type NetColour, type NetTap } from '../net/picture.ts'
import { Both } from './board.ts'
import { broken, classes, countOf, fromPairs, has, holds, list, make, pairsOf, readRel, write, type Kind, type P2, type Prop, type Rel } from './rel.ts'
import { closeWith } from './ops.ts'
import { reason } from './props.ts'
import { ruleOn } from './rule.ts'

const U = 0.52
/** Every possible pair as a dot to tap, laid out as the matrix. */
function pairBoard(names: string[], given: P2[] = []) {
  const at: Places = Object.fromEntries(names.flatMap((a, i) => names.map((b, j) => [a + b, [j * U, i * U]] as const))) as Places
  const n = new Net(motion({ id: 'relations-board', eyebrow: 'Relations', title: 'Choose the pairs' }), at)
  for (const [a, b] of given) n.mark(a + b, 'seen').tag(a + b, '1')
  return n.picture()
}
const chosen = (v: string): P2[] => [...tapped(v).keys()].map((k): P2 => [k[0], k[1]])
const drawn = (r: Rel, w: { have: P2[]; missing?: P2 }, title: string, text: string): Lesson => {
  const b = new Both(motion({ id: 'relations-wrong', eyebrow: 'Relations', title }), r.names).show(r)
  b.net.step('Your relation', `${pairsOf(r).length} pairs: ${list(pairsOf(r), 5)}.`)
  b.witness(w).net.step(title, text)
  return b.net.done()
}

interface Make { set: string; holds: Prop[]; fails: Prop[]; most?: number; answer: string; clue?: string }
/** Make a relation that has some properties and lacks others. */
export const tapPairs = view<Make>({
  task(d) {
    const names = [...d.set]
    return {
      ask: `Tap pairs to make a relation on {${names.join(', ')}} that is ${d.holds.join(' and ')}, but not ${d.fails.join(' and not ')}${d.most ? `, with at most ${d.most} pairs` : ''}. Rows are where an arrow starts.`,
      clue: d.clue,
      tap: { key: 'c', picture: pairBoard(names), pick: 'nodes' } as NetTap,
      gaps: [],
      answer: { c: d.answer },
      check({ c }) {
        const ps = chosen(c)
        const r = fromPairs(names, ps)
        if (!ps.length) return { ok: false, say: 'Tap at least one pair.' }
        const lost = d.holds.find((p) => !holds(r, p))
        if (lost) return { ok: false, say: `Not ${lost} yet.`, show: drawn(r, broken(r, lost)!, `Not ${lost}`, reason(r, lost)) }
        const still = d.fails.find((p) => holds(r, p))
        if (still) return { ok: false, say: `It is ${still}, and it should not be. ${reason(r, still)}` }
        if (d.most && ps.length > d.most) return { ok: false, say: `It works, but ${ps.length} pairs are more than needed. ${d.most} are enough.` }
        return { ok: true, say: `Right: ${list(ps)}. ${d.fails.map((p) => reason(r, p)).join(' ')}` }
      },
    }
  },
})

interface Close { r: string; kind: 't' | 's' | 'r' | 'rst'; answer: string; clue?: string }
const NAME = { t: 'transitive', s: 'symmetric', r: 'reflexive', rst: 'an equivalence relation' } as const
/** Add the pairs a closure needs, and no others. */
export const tapClosure = view<Close>({
  task(d) {
    const r = readRel(d.r)
    const full = closeWith(r, d.kind)
    const need = pairsOf(full).filter((p) => !has(r, ...p))
    return {
      ask: `R = {${pairsOf(r).map(write).join(', ')}}. Its pairs carry a small 1. Tap the pairs you must add to make it ${NAME[d.kind]}, and no others.`,
      clue: d.clue,
      tap: { key: 'c', picture: pairBoard(r.names, pairsOf(r)), pick: 'nodes' } as NetTap,
      gaps: [],
      answer: { c: d.answer },
      check({ c }) {
        const add = chosen(c)
        const extra = add.find((p) => !has(full, ...p))
        if (extra) return { ok: false, say: `${write(extra)} is not forced. A closure adds only what must be there.` }
        const now = make(r.names, (a, b) => has(r, a, b) || add.some(([x, y]) => x === a && y === b))
        const p = (d.kind === 'rst' ? ['reflexive', 'symmetric', 'transitive'] : [NAME[d.kind]]).find((q) => !holds(now, q as Prop)) as Prop | undefined
        if (p) return { ok: false, say: `Not ${p} yet.`, show: drawn(now, broken(now, p)!, `Still not ${p}`, reason(now, p)) }
        return { ok: true, say: `Right: ${need.length} new ${need.length === 1 ? 'pair' : 'pairs'}, ${list(need)}.` }
      },
    }
  },
})

interface Paint { rule: string; say: string; set: string; colours: 2 | 3 | 4 | 5 | 6; answer: string; clue?: string }
/** Give every element the number of its class. */
export const paintClasses = view<Paint>({
  task(d) {
    const names = d.set.split(' ')
    const r = make(names, ruleOn(d.rule, names))
    const n = new Net(motion({ id: 'relations-paint', eyebrow: 'Relations', title: 'Classes' }), circle(names))
    const full = classes(r)
    return {
      ask: `${d.say} Tap the elements until each class has a number of its own.`,
      clue: d.clue,
      tap: { key: 'c', picture: n.picture(), pick: 'nodes', colours: d.colours } as NetTap,
      gaps: [],
      answer: { c: d.answer },
      check({ c }: Input) {
        const on = tapped(c)
        const left = names.filter((v) => !on.has(v))
        if (left.length) return { ok: false, say: `${left.join(', ')} ${left.length === 1 ? 'has' : 'have'} no class yet.` }
        for (const a of names)
          for (const b of names) {
            if (a === b || has(r, a, b) === (on.get(a) === on.get(b))) continue
            const w = new Net(motion({ id: 'relations-wrong', eyebrow: 'Relations', title: 'Look at these two' }), circle(names))
            for (const [v, k] of on) w.colour(v, k as NetColour).tag(v, k)
            w.mark([a, b], 'bad').join(a, b, { tone: 'bad', dash: !has(r, a, b) || undefined })
            w.step(`${a} and ${b} are ${has(r, a, b) ? 'related' : 'not related'}`, has(r, a, b) ? 'So they must have the same number. Test the rule on this pair.' : 'So they must have different numbers. Test the rule on this pair.')
            return { ok: false, say: `Not yet: compare ${a} and ${b}.`, show: w.done() }
          }
        return { ok: true, say: `Right: ${full.length} classes, ${full.map((q) => `{${q.join(', ')}}`).join(' ')}.` }
      },
    }
  },
})

/** Fill in how many choices each part of the matrix has. */
export const fillChoices = view<{ kind: Kind; n: number; ask: string; answer: Input; clue?: string }>({
  problems: (d) => (Number(d.answer.d) ** d.n * Number(d.answer.p) ** ((d.n * (d.n - 1)) / 2) === countOf(d.kind, d.n) && Number(d.answer.t) === countOf(d.kind, d.n) ? [] : ['the answer is not the number of these relations']),
  task(d) {
    return {
      ask: d.ask,
      clue: d.clue,
      gaps: [
        { key: 'd', label: 'One diagonal cell', options: ['1', '2'] },
        { key: 'p', label: 'One mirrored pair', options: ['1', '2', '3', '4'] },
        { key: 't', label: 'All together', max: 7 },
      ],
      answer: d.answer,
      check(x) {
        if (x.d !== d.answer.d) return { ok: false, say: x.d === '1' ? 'May a loop be there? May it be missing? If both are allowed, that is a choice.' : 'Does the property leave a loop open? Look at one diagonal cell alone.' }
        if (x.p !== d.answer.p) return { ok: false, say: 'Write down 00, 01, 10 and 11 for the two mirrored cells, and strike out what the property forbids.' }
        const t = x.t.replace(/[\s,]/g, '')
        if (t !== d.answer.t) return { ok: false, say: `The choices are right. Now multiply: ${d.n} diagonal cells, ${(d.n * (d.n - 1)) / 2} mirrored pairs.` }
        return { ok: true, say: `Right: ${d.answer.d}^${d.n} · ${d.answer.p}^${(d.n * (d.n - 1)) / 2} = ${d.answer.t}.` }
      },
    }
  },
})
