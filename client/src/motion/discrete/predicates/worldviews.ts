/*
  Nexora Motion, discrete, chapter 2: figures about the elements of one world
  and their properties. `walk`: a quantifier goes from element to element.
  `flip`: a world grows and sentences change their value. `numbers`: a claim
  about 1, 2, 3, … is proved or broken. `says`: which numbers have a property.
*/
import { view, type Views } from '../../compiler/view.ts'
import { motion, type Motion } from '../../record.ts'
import { free, holds, isQuant, predicates, quantifiers, readFormula, text, why, type Formula, type World } from './formula.ts'
import { readKinds } from './worlds.ts'

export const TF = (v: boolean) => (v ? 'T' : 'F')
export const list = (xs: (string | number)[]) => (xs.length < 2 ? `${xs[0] ?? 'none'}` : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

interface Kinds {
  /** What each letter means: { S: "student" }. */
  letters: Record<string, string>
  names?: string[]
  worlds: string[]
}
export const legend = (l: Record<string, string>) => Object.entries(l).map(([k, v]) => `${k}: ${v}`).join(', ')
const worldControl = (d: Kinds) => ({ kind: 'text' as const, key: 'w', label: `Your own world, such as ${d.worlds[0]}`, tries: d.worlds, max: 24 })

/** A world of 1 to 6 elements as a table: a row for each, a column for each property, and one for the body of a formula. */
function worldTable(m: Motion, w: World, letters: string[], extra: string[] = []) {
  const T = m.table('w', ['', ...letters, ...extra], w.dom.map((d) => [d, ...letters.map((l) => TF(w.is[l].has(String(d)))), ...extra.map(() => '')]))
  T.s.tight = true
  return T
}

/** The body without its variable: P(x) → Q(x) is written P → Q over a column. */
const short = (f: Formula, v: string) => text(f).replaceAll(`(${v})`, '')

const walk = view<Kinds & { tries: string[] }>({
  controls: (d) => [
    { kind: 'text', key: 'f', label: 'Your own, such as ∀x (P(x) → Q(x))'.replace('P(', `${Object.keys(d.letters)[0]}(`).replace('Q(', `${Object.keys(d.letters)[1] ?? Object.keys(d.letters)[0]}(`), tries: d.tries, max: 48 },
    worldControl(d),
  ],
  make(d, { f: source, w: world }) {
    const letters = Object.keys(d.letters)
    const w = readKinds(world, letters, d.names)
    const f = readFormula(source)
    const neg = f.k === '¬'
    const q = neg ? f.a : f
    if (!isQuant(q) || quantifiers(q.a)) throw new Error('Write one quantifier in front of a bracket, such as ∀x (…) or ¬∃x (…).')
    const known = predicates(q)
    for (const p of Object.keys(known)) if (!letters.includes(p) || known[p] !== 1) throw new Error(`Use only ${list(letters.map((l) => `${l}(${q.v})`))} here.`)
    if (free(q).length) throw new Error(`${list(free(q))} has no quantifier.`)
    const all = q.k === '∀'
    const m = motion({ id: 'predicates-walk', eyebrow: 'Quantifiers', title: text(f) })
    const head = short(q.a, q.v)
    const T = worldTable(m, w, letters, [head.length > 9 ? 'inside' : head])
    const rows = T.ids()
    const col = letters.length + 1
    m.step(text(f), `${legend(d.letters)}. ${all ? '∀ is a long AND: it wants T in every row, and one F ends it.' : q.k === '∃' ? '∃ is a long OR: it wants one T, and the first T ends it.' : '∃! wants exactly one T, so two are too many.'}`)
    let good = 0
    let stop = -1
    for (const [i, el] of w.dom.entries()) {
      m.calm()
      const e = { [q.v]: el }
      const ok = holds(q.a, w, e)
      good += ok ? 1 : 0
      T.set(rows[i], col, TF(ok))
      T.mark(rows[i], 'focus', 0)
      T.mark(rows[i], 'active', col)
      const end = all ? !ok : q.k === '∃' ? ok : good > 1
      m.step(head.length > 24 ? `${el} gives ${TF(ok)}` : `${el}: ${head} is ${TF(ok)}`, `${why(q.a, w, e)}${end ? (all ? ' One F is enough to end ∀.' : q.k === '∃' ? ' One T is enough for ∃.' : ' That is the second T: too many.') : ''}`)
      if (end) {
        stop = i
        break
      }
    }
    m.calm()
    const v = q.k === '∃!' ? good === 1 : all ? stop < 0 : stop >= 0
    if (stop >= 0) for (const r of rows.slice(stop + 1)) T.mark(r, 'muted')
    if (stop >= 0) T.mark(rows[stop], 'named', col)
    const rest = stop >= 0 && stop < rows.length - 1 ? ' The other rows were not needed.' : ''
    const inner = `${text(q)} is ${TF(v)}`
    const reason = all ? (v ? 'Every row gave T.' : `${w.dom[stop]} breaks it.`) : q.k === '∃' ? (v ? `${w.dom[stop]} is the witness.` : 'No row gave T.') : `${good} ${good === 1 ? 'row' : 'rows'} gave T.`
    m.step(`${text(f)}: ${TF(neg ? !v : v)}`, `${reason}${rest}${neg ? ` So ${inner}, and the ¬ in front turns the value round.` : ''}`)
    return m.done()
  },
})

const flip = view<Kinds & { sentences: { say: string; f: string }[] }>({
  controls: (d) => [worldControl(d)],
  make(d, { w: world }) {
    const letters = Object.keys(d.letters)
    const w = readKinds(world, letters, d.names)
    const fs = d.sentences.map((s) => readFormula(s.f))
    const m = motion({ id: 'predicates-flip', eyebrow: 'Quantifiers', title: 'One world, several sentences' })
    const A = m.array('e', [], { title: legend(d.letters) })
    A.s.fitted = true
    const S = m.table('s', ['Sentence', 'now'], d.sentences.map((s) => [s.say, '']))
    S.s.textMode = 'wrap'
    S.s.wrapMax = 150
    S.s.tight = true
    const ids = S.ids()
    let was: boolean[] = []
    w.dom.forEach((el, i) => {
      m.calm(false)
      const has = letters.filter((l) => w.is[l].has(String(el)))
      const b = A.make(`${el}: ${has.join(' ') || 'none'}`)
      A.s.order!.push(b)
      m.mark(b, 'active')
      const now = fs.map((f) => holds(f, { ...w, dom: w.dom.slice(0, i + 1) }))
      const moved = now.map((v, k) => (was.length && v !== was[k] ? k : -1)).filter((k) => k >= 0)
      now.forEach((v, k) => S.set(ids[k], 1, TF(v)))
      moved.slice(0, 2).forEach((k) => S.mark(ids[k], 'focus', 1))
      const what = has.length ? `is ${list(has.map((l) => d.letters[l]))}` : `is neither ${letters.map((l) => d.letters[l]).join(' nor ')}`
      const quoted = moved.map((k) => `“${d.sentences[k].say}” becomes ${TF(now[k])}`)
      m.step(i ? (moved.length ? `${el} joins: ${moved.length} ${moved.length === 1 ? 'value changes' : 'values change'}` : `${el} joins: nothing changes`) : `${el} is alone in the world`, `${el} ${what}. ${i ? (moved.length ? `${list(quoted)}.` : 'Every sentence keeps its value.') : 'Read each sentence for this one element.'}`)
      was = now
    })
    return m.done()
  },
})

const numbers = view<{ tries: string[]; upTo?: number }>({
  controls: (d) => [{ kind: 'text', key: 'f', label: 'Your own, such as ∀x (x|6 → x ≤ 6)', tries: d.tries, max: 60 }],
  make(d, { f: source }) {
    const n = d.upTo ?? 6
    const f = readFormula(source)
    if (!isQuant(f)) throw new Error('Start with ∀x or ∃x, and put the rest in brackets.')
    if (free(f).length) throw new Error(`${list(free(f))} has no quantifier.`)
    if (Object.keys(predicates(f)).length) throw new Error('Here the elements are numbers: use = ≠ < > ≤ ≥, + and ·, and x|y for “x divides y”.')
    if (quantifiers(f) > 4) throw new Error('Use at most four quantifiers.')
    const w: World = { dom: Array.from({ length: n }, (_, i) => i + 1), is: {} }
    const all = f.k === '∀'
    const m = motion({ id: 'predicates-numbers', eyebrow: 'Quantifiers', title: text(f) })
    const A = m.array('d', w.dom, { title: `The domain: 1 to ${n}`, index: w.dom.map(() => '') })
    m.step(text(f).length <= 60 ? text(f) : 'One claim about every number', all ? 'To prove a ∀, every element must pass. To break it, one element is enough.' : f.k === '∃' ? 'To prove an ∃, one element is enough. To break it, every element must fail.' : 'Exactly one element must pass.')
    let good = 0
    let stop: number | undefined
    for (const [i, x] of (w.dom as number[]).entries()) {
      for (let j = 0; j < i; j++) A.mark(j, 'done')
      A.mark(i, 'active')
      const ok = holds(f.a, w, { [f.v]: x })
      good += ok ? 1 : 0
      m.block(A.at(i)).under = TF(ok)
      const end = all ? !ok : f.k === '∃' ? ok : good > 1
      m.step(`${f.v} = ${x} ${ok ? 'passes' : 'fails'}`, `${why(f.a, w, { [f.v]: x })}`)
      if (end) {
        stop = x
        break
      }
    }
    m.calm()
    const v = holds(f, w)
    if (stop !== undefined) {
      for (let j = stop; j < n; j++) A.mark(j, 'muted')
      A.mark(stop - 1, 'named')
    }
    const reason = all ? (v ? `All ${n} numbers passed, so the claim is proved for this domain.` : `${f.v} = ${stop} is a counterexample. The search stops: nothing after it can repair a ∀.`) : f.k === '∃' ? (v ? `${f.v} = ${stop} is a witness. The search stops: nothing after it can spoil an ∃.` : `All ${n} numbers failed, and only that breaks an ∃.`) : `${good} passed; exactly one is needed.`
    m.step(v ? 'The claim is true here' : 'The claim is false here', reason)
    return m.done()
  },
})

const says = view<{ tries: { f: string; name: string }[]; upTo?: number }>({
  controls: (d) => [{ kind: 'text', key: 'f', label: 'Your own about x, such as ∃y (x = y · y)', tries: d.tries.map((t) => t.f), max: 60 }],
  make(d, { f: source }) {
    const n = d.upTo ?? 12
    const f = readFormula(source)
    if (free(f).join() !== 'x') throw new Error('Leave exactly x free: every other variable needs a quantifier, and x must not have one.')
    if (Object.keys(predicates(f)).length) throw new Error('Here the elements are numbers: use = ≠ < > ≤ ≥, + and ·, and y|x for “y divides x”.')
    if (quantifiers(f) > 3) throw new Error('Use at most three quantifiers.')
    // The other variables run far enough for every product and divisor of a number up to n.
    const w: World = { dom: Array.from({ length: 2 * n }, (_, i) => i + 1), is: {} }
    const name = d.tries.find((t) => t.f === source)?.name
    const m = motion({ id: 'predicates-says', eyebrow: 'Reading formulas', title: text(f) })
    const G = m.grid('n', Array.from({ length: n / 4 }, (_, r) => [1, 2, 3, 4].map((c) => 4 * r + c)))
    const at = (x: number) => [Math.floor((x - 1) / 4), (x - 1) % 4] as const
    m.step('x is free: the formula is a test for x', 'Every other variable has a quantifier. So the formula is not true or false by itself: it picks numbers x.')
    const good: number[] = []
    const first = 6
    for (let x = 1; x <= first; x++) {
      m.calm()
      for (let y = 1; y < x; y++) G.mark(...at(y), good.includes(y) ? 'cat2' : 'muted')
      G.mark(...at(x), 'active')
      const ok = holds(f, w, { x })
      if (ok) good.push(x)
      m.step(`x = ${x} ${ok ? 'passes' : 'fails'}`, why(f, w, { x }))
    }
    m.calm()
    for (let x = first + 1; x <= n; x++) if (holds(f, w, { x })) good.push(x)
    for (let x = 1; x <= n; x++) G.mark(...at(x), good.includes(x) ? 'cat2' : 'muted')
    m.step(good.length ? `Up to ${n}: ${good.join(', ')}` : `No number up to ${n} passes`, name ? `The formula says: x is ${name}.` : 'Give the property a name, then test the name on one number that passes and one that fails.')
    return m.done()
  },
})

export const worldViews: Views = { walk, flip, numbers, says }
