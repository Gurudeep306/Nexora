/*
  Nexora Motion, discrete, chapter 2: figures about models. `arrows`: a
  sentence about R is run in a world of dots and arrows. `small`: the
  witnesses of the leading ∃s are a model by themselves. `chain`: a sentence
  whose models never end. `induct`: a start and a step light the numbers they
  reach.
*/
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle } from '../graph.ts'
import { Net, type Pair } from '../net/net.ts'
import { free, holds, isQuant, predicates, readFormula, text, why, type El, type Env, type Formula, type World } from './formula.ts'
import { NAMES, readPairs } from './worlds.ts'
import { list, TF } from './worldviews.ts'

/** Arrows as text, with the elements that have none: "ab bc d". */
export function readArrows(source: string, most = 5): { names: string[]; on: Set<string>; pairs: Pair[] } {
  const parts = source.toLowerCase().split(/[\s,]+/).filter(Boolean)
  const names = [...new Set(parts.join(''))].sort()
  if (!names.length) throw new Error('Write at least one arrow, such as ab, or one element, such as a.')
  const odd = names.find((n) => !NAMES.includes(n))
  if (odd) throw new Error(`Use the letters ${NAMES[0]} to ${NAMES[NAMES.length - 1]} for the elements; “${odd}” is not one.`)
  if (parts.some((p) => p.length > 2)) throw new Error('Write an arrow with two letters: ab goes from a to b, and aa is a loop.')
  if (names.length > most) throw new Error(`Use at most ${most} elements.`)
  const on = readPairs(parts.filter((p) => p.length === 2).join(' '), names)
  return { names, on, pairs: [...on].map((p) => p.split(',') as Pair) }
}
const onlyR = (f: Formula, others: string[] = []) => {
  const preds = predicates(f)
  if (Object.keys(preds).some((p) => p !== 'R' && !others.includes(p)) || (preds.R ?? 2) !== 2) throw new Error('Use R(x,y) here, and = between variables.')
  if (free(f).length) throw new Error(`${list(free(f))} has no quantifier.`)
}

/** The values that decide an inner part: the arrows it looked at. */
function lookedAt(f: Formula, w: World, e: Env): string[] {
  const ok = holds(f, w, e)
  if (isQuant(f)) {
    const d = f.k === '∀' ? w.dom.find((x) => !holds(f.a, w, { ...e, [f.v]: x })) : w.dom.find((x) => holds(f.a, w, { ...e, [f.v]: x }))
    return d === undefined ? [] : lookedAt(f.a, w, { ...e, [f.v]: d })
  }
  if (f.k === 'pred') return f.args.length === 2 ? [f.args.map((t) => (t.t === 'name' ? (e[t.v] ?? t.v) : '')).join(',')] : []
  if (f.k === 'rel') return []
  if ('b' in f) {
    if (f.k === '→' && !holds(f.a, w, e)) return []
    if (f.k === '∨' && ok) return lookedAt(holds(f.a, w, e) ? f.a : f.b, w, e)
    if (f.k === '∧' && !ok) return lookedAt(holds(f.a, w, e) ? f.b : f.a, w, e)
    return [...lookedAt(f.a, w, e), ...lookedAt(f.b, w, e)]
  }
  return lookedAt(f.a, w, e)
}

const arrows = view<{ tries: string[]; worlds: string[]; names?: Record<string, string> }>({
  controls: (d) => [
    { kind: 'text', key: 'f', label: 'Your own sentence, such as ∀x ∃y R(x,y)', tries: d.tries, max: 64 },
    { kind: 'text', key: 'w', label: 'Your own arrows, such as ab bc cc', tries: d.worlds, max: 50 },
  ],
  make(d, { f: source, w: world }) {
    const f = readFormula(source)
    onlyR(f)
    if (!isQuant(f)) throw new Error('Start with a quantifier, and put the rest in brackets.')
    const { names, on, pairs } = readArrows(world)
    const w: World = { dom: names, is: { R: on } }
    const m = motion({ id: 'predicates-arrows', eyebrow: 'True in this world?', title: text(f) })
    const n = new Net(m, names.length === 1 ? { [names[0]]: [0, 0] } : circle(names), pairs, { directed: true })
    const label = d.names?.[source]
    n.step(text(f).length <= 60 ? text(f) : 'One sentence, one world', `An arrow from x to y means R(x,y). ${label ? `The sentence says: ${label}. ` : ''}Take ${f.v} = ${names[0]} first and settle the inner part, then the next one.`)
    let stop: El | undefined
    let good = 0
    for (const x of names) {
      n.calm(true)
      n.ring = x
      const e = { [f.v]: x }
      const ok = holds(f.a, w, e)
      good += ok ? 1 : 0
      for (const p of lookedAt(f.a, w, e)) {
        const [a, b] = p.split(',')
        if (n.has(a, b)) n.markEdge(a, b, 'now')
        for (const v of [a, b]) if (v !== x) n.mark(v, 'seen')
      }
      n.tag(x, TF(ok))
      n.step(`${f.v} = ${x}: ${TF(ok)}`, why(f.a, w, e))
      if (f.k === '∀' ? !ok : f.k === '∃' ? ok : good > 1) {
        stop = x
        break
      }
    }
    n.calm(true)
    n.ring = undefined
    const v = holds(f, w)
    if (stop) n.mark(String(stop), v ? 'ok' : 'bad')
    n.step(`${TF(v)} in this world`, `${f.k === '∀' ? (v ? `Every ${f.v} gave T.` : `${f.v} = ${stop} is enough to refuse it.`) : v ? `${f.v} = ${stop ?? names.find((x) => holds(f.a, w, { [f.v]: x }))} is a witness.` : `No choice of ${f.v} worked.`} In another world the answer may differ.`)
    return n.done()
  },
})

const small = view<{ f: string; worlds: string[]; say?: string }>({
  controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own arrows, such as ab bc cc', tries: d.worlds, max: 60 }],
  make(d, { w: world }) {
    const f = readFormula(d.f)
    onlyR(f)
    const { names, on, pairs } = readArrows(world, 7)
    const w: World = { dom: names, is: { R: on } }
    if (!holds(f, w)) throw new Error('The sentence is false in this world, so it is not a model. Change an arrow.')
    // The leading ∃s, and a witness for each.
    const vars: string[] = []
    let body = f
    while (isQuant(body) && body.k === '∃') {
      vars.push(body.v)
      body = body.a
    }
    const pick = (i: number, e: Env): Env | null => {
      if (i === vars.length) return holds(body, w, e) ? e : null
      for (const x of names) {
        const r = pick(i + 1, { ...e, [vars[i]]: x })
        if (r) return r
      }
      return null
    }
    const found = pick(0, {})!
    const kept = [...new Set(vars.map((v) => String(found[v])))]
    const m = motion({ id: 'predicates-small', eyebrow: 'Small models', title: text(f) })
    const n = new Net(m, circle(names), pairs, { directed: true })
    n.step(`A model with ${names.length} ${names.length === 1 ? 'element' : 'elements'}`, `${d.say ?? text(f)} It is true here. How many of the elements does it really need?`)
    n.mark(kept, 'on')
    for (const x of kept) n.tag(x, vars.filter((v) => found[v] === x).join())
    n.step(`Keep the witnesses: ${vars.map((v) => `${v} = ${found[v]}`).join(', ')}`, 'Each leading ∃ needs one element. Everything after them is ∀.')
    const gone = names.filter((x) => !kept.includes(x))
    if (gone.length) {
      n.mark(gone, 'gone')
      n.step(`${list(gone)} ${gone.length === 1 ? 'is' : 'are'} not a witness`, 'The ∀ part was checked for these too. Without them there are only fewer cases to check.')
      gone.forEach((x) => n.remove(x))
    }
    const still = holds(f, { dom: kept, is: { R: new Set([...on].filter((p) => p.split(',').every((x) => kept.includes(x)))) } })
    n.step(`Still a model, with ${kept.length} ${kept.length === 1 ? 'element' : 'elements'}`, still ? `${kept.length < names.length ? `A ∀ that held for ${names.length} elements holds for fewer.` : 'Nothing had to go.'} So ${vars.length} leading ∃s give a model with at most ${vars.length} elements.` : 'The part after the ∃s is not all ∀, so it may need an element that is gone.')
    return n.done()
  },
})

const chain = view<Record<string, never>>({
  controls: () => [{ kind: 'number', key: 'n', label: 'Elements so far', min: 2, max: 6, value: 4 }],
  make(_, { n: count }) {
    const k = Number(count)
    const names = NAMES.slice(0, k + 1)
    // A wave: the chain never crosses itself, and the arrow that closes it has room under it.
    const at = (i: number): [number, number] => [(i % 3) * 1.1, Math.floor(i / 3) * 1.1 + (i % 3 === 1 ? 0.35 : 0)]
    const m = motion({ id: 'predicates-chain', eyebrow: 'Only infinite models', title: 'Every element needs a next one' })
    const n = new Net(m, { [names[0]]: at(0) }, [], { directed: true })
    n.mark('a', 'now')
    n.step('a needs an arrow to somewhere', 'Every x has an arrow out; two arrows in a row give a direct one; and nothing has an arrow to itself.')
    for (let i = 1; i < k; i++) {
      n.calm(true).add(names[i], at(i), { tone: 'now' }).join(names[i - 1], names[i], { tone: 'now' })
      n.step(`${names[i - 1]} → ${names[i]}, and now ${names[i]} needs one`, i === 1 ? 'An arrow from a to a is forbidden, so a new element is needed.' : `All earlier elements lead to ${names[i]} through the chain.`)
    }
    const last = names[k - 1]
    n.calm(true).join(last, 'a', { tone: 'bad', dash: true, bend: k === 2 ? 0.35 : 0.3 })
    n.step(`Can ${last} lead back to a?`, `Then a leads to ${last} and ${last} leads to a. Two arrows in a row give a → a, which is forbidden. The same holds for every earlier element.`)
    n.cut(last, 'a').calm(true).add(names[k], at(k), { tone: 'now' }).join(last, names[k], { tone: 'now' })
    n.step(`So a new element again: ${k + 1}, and no end`, 'No finite world can work. The natural numbers with x < y do: every number has a larger one.')
    return n.done()
  },
})

type Step = '+1' | '-1' | '+2'
/** The numbers of 0, 1, 2, … that a start and a step force to be true, up to `n`. */
export function reached(start: number, step: number, n: number): number[] {
  const out: number[] = []
  for (let x = start; x >= 0 && x <= n; x += step) out.push(x)
  return out
}
const induct = view<{ start: number; step?: Step; fixed?: boolean }>({
  controls: (d) =>
    d.fixed
      ? []
      : [
          { kind: 'number', key: 's', label: 'Start: P(s) is true, s', min: 0, max: 5, value: d.start },
          { kind: 'choice', key: 'k', label: 'The step', options: [['+1', 'P(x) → P(x+1)'], ['-1', 'P(x) → P(x−1)'], ['+2', 'P(x) → P(x+2)']], value: d.step ?? '+1' },
        ],
  make(d, { s = `${d.start}`, k = d.step ?? '+1' }) {
    const [start, step] = [Number(s), Number(k)]
    const n = 7
    const m = motion({ id: 'predicates-induct', eyebrow: 'Induction', title: 'What do a start and a step reach?' })
    const A = m.array('n', Array.from({ length: n + 1 }, (_, i) => i), { title: '0, 1, 2, … and so on', index: Array(n + 1).fill('') })
    const on = (x: number) => (m.block(A.at(x)).under = 'T')
    A.mark(start, 'active')
    on(start)
    m.step(`The start: P(${start}) is true`, 'Nothing is known about any other number yet.')
    const hit = reached(start, step, n)
    hit.slice(1).forEach((x, i) => {
      m.calm(false)
      hit.slice(0, i + 1).forEach((y) => A.mark(y, 'cat2'))
      A.mark(x, 'active')
      on(x)
      m.step(`P(${x - step}) gives P(${x})`, `The step with x = ${x - step}.`)
    })
    m.calm(false)
    hit.forEach((y) => A.mark(y, 'cat2'))
    const missed = Array.from({ length: n + 1 }, (_, i) => i).filter((x) => !hit.includes(x))
    missed.forEach((x) => A.mark(x, 'muted'))
    const all = start === 0 && step === 1
    m.step(all ? 'Every number is reached' : `Not reached: ${step < 0 ? `everything after ${start}` : list(missed)}`, all ? 'The start is the first number and the step misses none, so P(x) holds for every x. This is induction.' : step < 0 ? 'The step walks towards 0 and stops there. P may be false for every larger number, so ∀x P(x) does not follow.' : 'P may be false for these numbers and the start and the step still hold. So ∀x P(x) does not follow.')
    return m.done()
  },
})

export const modelViews: Views = { arrows, small, chain, induct }
