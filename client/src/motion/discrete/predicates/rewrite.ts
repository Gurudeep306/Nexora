/*
  Nexora Motion, discrete, chapter 2: figures in which a formula is rewritten.
  Every sign is a block that keeps its place in the formula's life: the ¬ that
  walks inwards is one block that moves. `negate`: push a ¬ in. `past`: let a W
  without x out of a quantifier. `program`: a rule of a logic program as a
  sentence.
*/
import { view, type Views } from '../../compiler/view.ts'
import { layoutRun, measureFrames } from '../../layout.ts'
import { motion, type Motion } from '../../record.ts'
import type { Lesson, Tone } from '../../model.ts'
import { isQuant, needsBrackets, readFormula, termText, text, type Formula, type Quant, type Two } from './formula.ts'
import { list } from './worldviews.ts'

export type Sign = [id: string, text: string, tone?: Tone]
/** A formula as one line of blocks; setting it again moves the blocks that stay. */
export class Line {
  private m: Motion
  private a
  constructor(m: Motion, id: string, title?: string) {
    this.m = m
    this.a = m.array(id, [], { title })
    this.a.s.fitted = true
  }
  set(signs: Sign[]) {
    const s = this.a.s
    const keep = new Set(signs.map((x) => `${s.id}:${x[0]}`))
    for (const id of s.order!) if (id && !keep.has(id)) this.m.removeBlock(id)
    s.order = signs.map(([k, v, tone]) => {
      const id = `${s.id}:${k}`
      if (this.m.blocks[id]) this.m.block(id).fields[0].value = v
      else this.m.addBlock({ id, of: s.id, shape: 'cell', fields: [{ key: 'v', value: v }] })
      this.m.mark(id, tone ?? null)
      return id
    })
    return this
  }
}

const PHONE = 238
/** On a phone a long formula takes two rows. There only a sign that walks in the first row may move: the others,
    pushed along or into the other row, would run through their neighbours. They fade out and in again at their
    new place, as new blocks. */
function calmRows(l: Lesson): Lesson {
  const lays = layoutRun(l.frames, measureFrames(l.frames), PHONE, { foresight: true })
  const now: Record<string, string> = {}
  l.frames.forEach((f, i) => {
    const at = lays[i].blocks
    const old = i ? lays[i - 1].blocks : {}
    const kept = Object.keys(f.blocks).filter((id) => old[id] && at[id])
    const ys = Object.values(at).map((b) => b.y)
    const [top, rows] = [Math.min(...ys), new Set(ys).size]
    for (const id of kept) {
      const [dx, dy] = [Math.abs(old[id].x - at[id].x), Math.abs(old[id].y - at[id].y)]
      if (dy > 4 || (rows > 1 && dx > 1 && (f.blocks[id].tone !== 'active' || at[id].y > top))) now[id] = `${id}'${i}`
    }
    const name = (id: string) => now[id] ?? id
    f.blocks = Object.fromEntries(Object.entries(f.blocks).map(([id, b]) => [name(id), { ...b, id: name(id) }]))
    for (const s of f.structures) s.order = s.order?.map((id) => id && name(id))
  })
  return l
}

/* ------------------------------------------------------------------ negate */

type Node = { id: string } & (
  | { k: 'atom'; s: string }
  | { k: '¬'; a: Node }
  | { k: Two; a: Node; b: Node }
  | { k: Quant; v: string; a: Node }
)
const two = (n: Node): n is Extract<Node, { b: Node }> => 'b' in n
const quant = (n: Node): n is Extract<Node, { v: string }> => 'v' in n
/** What a predicate stands for: its negation is written into the relation sign when there is one. */
const TURN: Record<string, string> = { '=': '≠', '≠': '=', '<': '≥', '≥': '<', '>': '≤', '≤': '>' }

function build(f: Formula, next: () => string): Node {
  const id = next()
  if (f.k === 'pred' || f.k === 'rel') return { id, k: 'atom', s: text(f) }
  if (f.k === '¬') return { id, k: '¬', a: build(f.a, next) }
  if (isQuant(f)) return { id, k: f.k, v: f.v, a: build(f.a, next) }
  return { id, k: f.k, a: build(f.a, next), b: build(f.b, next) }
}
function signs(n: Node, hot: string): Sign[] {
  const tone = (id: string): Tone | undefined => (id === hot ? 'active' : undefined)
  const inner = (x: Node, brackets: boolean): Sign[] => (brackets ? [[`${x.id}(`, '('], ...signs(x, hot), [`${x.id})`, ')']] : signs(x, hot))
  if (n.k === 'atom') return [[n.id, n.s, tone(n.id)]]
  if (n.k === '¬') return [[n.id, '¬', tone(n.id)], ...inner(n.a, two(n.a))]
  if (quant(n)) return [[n.id, `${n.k}${n.v}`, tone(n.id)], ...inner(n.a, two(n.a))]
  const wrap = (x: Node, left: boolean) => two(x) && needsBrackets({ k: n.k } as Formula, { k: x.k, b: 1 } as unknown as Formula, left)
  return [...inner(n.a, wrap(n.a, true)), [n.id, n.k, tone(n.id)], ...inner(n.b, wrap(n.b, false))]
}

interface Move {
  title: string
  say: string
}
/** One move of the outermost ¬ that still stands in front of something it can enter. */
function push(n: Node, next: () => string): { n: Node; hot: string; did: Move } | null {
  if (n.k === '¬') {
    const x = n.a
    const no = (a: Node, id = n.id): Node => ({ id, k: '¬', a })
    if (x.k === '¬') return { n: x.a, hot: x.a.id, did: { title: '¬¬ goes away', say: 'Not not A is A, so both signs disappear.' } }
    if (x.k === '∀' || x.k === '∃') {
      const flip = x.k === '∀' ? '∃' : '∀'
      return { n: { ...x, k: flip, a: no(x.a) }, hot: n.id, did: { title: `¬ passes ${x.k}${x.v}, which becomes ${flip}${x.v}`, say: x.k === '∀' ? `“Not every ${x.v}” means “some ${x.v} does not”.` : `“There is no ${x.v}” means “every ${x.v} does not”.` } }
    }
    if (x.k === '→') return { n: { ...x, k: '∧', b: no(x.b) }, hot: n.id, did: { title: '¬(A → B) is A ∧ ¬B', say: 'An implication fails in one way only: the left side true and the right side false. So the left side stays as it is.' } }
    if (x.k === '∧' || x.k === '∨') return { n: { ...x, k: x.k === '∧' ? '∨' : '∧', a: no(x.a), b: no(x.b, next()) }, hot: n.id, did: { title: x.k === '∧' ? '¬(A ∧ B) is ¬A ∨ ¬B' : '¬(A ∨ B) is ¬A ∧ ¬B', say: x.k === '∧' ? 'A “both” fails as soon as one of them fails.' : 'An “either” fails only when both fail.' } }
    if (x.k === '↔') return { n: { ...x, b: no(x.b) }, hot: n.id, did: { title: '¬(A ↔ B) is A ↔ ¬B', say: 'The two sides differ exactly when one equals the opposite of the other.' } }
    if (x.k === 'atom') {
      const m = / (=|≠|<|≥|>|≤) /.exec(x.s)
      if (m) return { n: { ...x, s: x.s.replace(m[0], ` ${TURN[m[1]]} `) }, hot: x.id, did: { title: `¬(${x.s}) is written ${x.s.replace(m[0], ` ${TURN[m[1]]} `)}`, say: 'The ¬ goes into the sign.' } }
    }
    return null
  }
  if (n.k === 'atom') return null
  const a = push(n.a, next)
  if (a) return { ...a, n: { ...n, a: a.n } as Node }
  if (!two(n)) return null
  const b = push(n.b, next)
  return b && { ...b, n: { ...n, b: b.n } }
}
/** The steps of pushing every ¬ in, as texts: the first is the formula itself. For the tests. */
export function pushed(source: string): string[] {
  let k = 0
  const next = () => `n${k++}`
  let n = build(readFormula(source), next)
  const line = (x: Node) => signs(x, '').map((s) => s[1]).join(' ')
  const out = [line(n)]
  for (let r = push(n, next); r; r = push(n, next)) out.push(line((n = r.n)))
  return out
}

const negate = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'f', label: 'Your own, such as ¬∀x ∃y R(x,y)', tries: d.tries, max: 64 }],
  make(_, { f: source }) {
    let k = 0
    const next = () => `n${k++}`
    let n = build(readFormula(source), next)
    const m = motion({ id: 'predicates-negate', eyebrow: 'Negation', title: 'The ¬ walks inwards' })
    const L = new Line(m, 'f')
    L.set(signs(n, n.k === '¬' ? n.id : ''))
    let r = push(n, next)
    if (!r) throw new Error('Here no ¬ stands in front of a quantifier or a bracket. Put one in front, such as ¬∀x P(x).')
    m.step('Start with the outermost ¬', 'It enters one sign at a time. The order of the quantifiers never changes, only their kind.')
    let moves = 0
    for (; r; r = push(n, next)) {
      if (++moves > 24) throw new Error('That formula takes too many moves. Try a shorter one.')
      n = r.n
      L.set(signs(n, r.hot))
      m.step(r.did.title, r.did.say)
    }
    L.set(signs(n, ''))
    m.step('Finished', 'No ¬ stands in front of a quantifier or a bracket any more. Compare this line with the options, sign by sign.')
    return calmRows(m.done())
  },
})

/* -------------------------------------------------------------------- past */

type Case = '∨ W' | '∧ W' | '→ W' | 'W →'
interface Stage {
  signs: Sign[]
  title: string
  say: string
}
/** The rewriting of Qx (P(x) op W) over the elements a and b. */
export function pastStages(q: '∀' | '∃', c: Case): Stage[] {
  const [big, other] = q === '∀' ? ['∧', '∨'] : ['∨', '∧']
  const flip = q === '∀' ? '∃' : '∀'
  const W = (id: string, tone: Tone | undefined = 'cat2'): Sign => [id, 'W', tone]
  const start = (body: Sign[]): Sign[] => [['q', `${q}x`], ['(', '('], ...body, [')', ')']]
  const pair = (x: (el: 'a' | 'b') => Sign[]): Sign[] => [['(', '('], ...x('a'), [')', ')'], ['big', big, 'active'], ['(2', '('], ...x('b'), [')2', ')']]
  const P = (el: 'a' | 'b'): Sign => [`P${el}`, `P(${el})`]
  const no = (el: 'a' | 'b'): Sign => [`¬${el}`, '¬']
  const wide = `Over the elements a and b, ${q}x is a big ${big}. The same W stands in both parts.`
  if (c === '∨ W' || c === '∧ W') {
    const op = c[0]
    const end: Sign[] = [['q', `${q}x`, 'active'], ['Pa', 'P(x)'], ['opa', op], W('Wa')]
    return [
      { signs: start([['Pa', 'P(x)'], ['opa', op], W('Wa')]), title: `${q}x (P(x) ${op} W)`, say: 'W has no x in it. For every x it has the same value, like a constant.' },
      { signs: pair((el) => [P(el), [`op${el}`, op], W(`W${el}`)]), title: `Write ${q} out: a big ${big}`, say: wide },
      { signs: [['(', '('], P('a'), ['big', big], P('b'), [')', ')'], ['opa', op, 'active'], W('Wa')], title: 'Take the common W out', say: op === big ? `Everything is joined by ${big}, so the W may stand anywhere, and one copy is enough.` : `This is the distributive law, read backwards: ${op} W is common to both parts.` },
      { signs: end, title: `Fold back: ${q}x P(x) ${op} W`, say: `P(a) ${big} P(b) is ${q}x P(x). The quantifier kept its kind.` },
    ]
  }
  if (c === 'W →')
    return [
      { signs: start([W('Wa'), ['opa', '→'], ['Pa', 'P(x)']]), title: `${q}x (W → P(x))`, say: 'W is on the left of the arrow, and it has no x in it.' },
      { signs: pair((el) => [W(`W${el}`), [`op${el}`, '→'], P(el)]), title: `Write ${q} out: a big ${big}`, say: wide },
      { signs: pair((el) => [no(el), W(`W${el}`), [`op${el}`, '∨', 'focus'], P(el)]), title: 'W → P(x) is ¬W ∨ P(x)', say: 'The ¬ falls on W, not on P(x).' },
      { signs: [['¬a', '¬'], W('Wa'), ['opa', '∨', 'active'], ['(', '('], P('a'), ['big', big], P('b'), [')', ')']], title: 'Take the common ¬W out', say: 'The big sign now joins only the P parts, and it has not changed.' },
      { signs: [W('Wa'), ['opa', '→', 'active'], ['q', `${q}x`], ['Pa', 'P(x)']], title: `Fold back: W → ${q}x P(x)`, say: 'Past a W on the left of the arrow, the quantifier keeps its kind.' },
    ]
  return [
    { signs: start([['Pa', 'P(x)'], ['opa', '→'], W('Wa')]), title: `${q}x (P(x) → W)`, say: 'Now P(x) is on the left of the arrow. Watch the sign in front of it.' },
    { signs: pair((el) => [P(el), [`op${el}`, '→'], W(`W${el}`)]), title: `Write ${q} out: a big ${big}`, say: wide },
    { signs: pair((el) => [no(el), P(el), [`op${el}`, '∨', 'focus'], W(`W${el}`)]), title: 'P(x) → W is ¬P(x) ∨ W', say: 'This time the ¬ falls on the P parts.' },
    { signs: [['(', '('], no('a'), P('a'), ['big', big], no('b'), P('b'), [')', ')'], ['opa', '∨', 'active'], W('Wa')], title: 'Take the common W out', say: `The P parts are still joined by the big ${big}.` },
    { signs: [['¬a', '¬'], ['(', '('], P('a'), ['big', other, 'active'], P('b'), [')', ')'], ['opa', '∨'], W('Wa')], title: `De Morgan turns ${big} into ${other}`, say: 'One ¬ in front of the bracket replaces two inside it, and the big sign flips.' },
    { signs: [['q', `${flip}x`, 'active'], ['Pa', 'P(x)'], ['opa', '→'], W('Wa')], title: `Fold back: ${flip}x P(x) → W`, say: `A big ${other} is ${flip}. On the left of → the quantifier changes its kind.` },
  ]
}
const past = view<{ quant?: '∀' | '∃'; cases?: Case[] }>({
  controls: (d) => {
    const cases = d.cases ?? ['∨ W', '∧ W', '→ W', 'W →']
    return [
      { kind: 'choice', key: 'q', label: 'Quantifier', options: [['∀', '∀x'], ['∃', '∃x']], value: d.quant ?? '∀' },
      ...(cases.length > 1 ? [{ kind: 'choice' as const, key: 'c', label: 'Where W stands', options: cases.map((c): [string, string] => [c, c === 'W →' ? 'W → P(x)' : `P(x) ${c}`]) }] : []),
    ]
  },
  make(d, { q, c = d.cases?.[0] ?? '∨ W' }) {
    const m = motion({ id: 'predicates-past', eyebrow: 'A formula without x', title: 'W is let out of the quantifier' })
    const L = new Line(m, 'f')
    for (const s of pastStages(q as '∀' | '∃', c as Case)) {
      L.set(s.signs)
      m.step(s.title, s.say)
    }
    return calmRows(m.done())
  },
})

/* ----------------------------------------------------------------- program */

/** A(x) ← B(x, y), C(y) : head (or nothing), and the atoms of the body. */
export function readRule(source: string): { head: Formula | null; body: Formula[] } {
  const parts = source.split(/←|<-|:-/)
  if (parts.length > 2) throw new Error('A rule has one arrow, such as A(x) ← B(x,y), C(y).')
  const atom = (t: string) => {
    const f = readFormula(t)
    if (f.k !== 'pred') throw new Error(`“${t.trim()}” is not one predicate such as B(x,y).`)
    return f
  }
  const body: Formula[] = []
  let cut = ''
  // A comma between two atoms stands outside every bracket.
  let deep = 0
  for (const ch of `${parts[1] ?? ''},`) {
    deep += ch === '(' ? 1 : ch === ')' ? -1 : 0
    if (ch === ',' && deep === 0) {
      if (cut.trim()) body.push(atom(cut))
      cut = ''
    } else cut += ch
  }
  const head = parts[0].trim() ? atom(parts[0]) : null
  if (!head && !body.length) throw new Error('Write a rule, such as A(x) ← B(x,y), C(y).')
  if (body.length > 3) throw new Error('Use at most three atoms on the right.')
  return { head, body }
}
const varsOf = (f: Formula | null) => (f?.k === 'pred' ? [...new Set(f.args.map(termText).filter((v) => /^[u-z]/.test(v)))] : [])
/** The sentence a rule stands for, with the variables of the body alone under ∃ on the left. */
export function ruleSentence(source: string): { all: string[]; some: string[]; sentence: string } {
  const { head, body } = readRule(source)
  const all = varsOf(head)
  const some = [...new Set(body.flatMap(varsOf))].filter((v) => !all.includes(v))
  const b = body.map(text).join(' ∧ ')
  const close = (qs: string, inner: string, brackets: boolean) => (qs ? `${qs} ${brackets ? `(${inner})` : inner}` : inner)
  const left = close(some.map((v) => `∃${v}`).join(' '), b, body.length > 1)
  const core = !body.length ? text(head!) : head ? `${some.length || body.length < 2 ? left : `(${left})`} → ${text(head)}` : some.length ? `¬${left}` : `¬(${left})`
  return { all, some, sentence: head ? close(all.map((v) => `∀${v}`).join(' '), core, body.length > 0) : core }
}
const program = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'r', label: 'Your own rule, such as A(x) ← B(x,y)', tries: d.tries, max: 40 }],
  make(_, { r }) {
    const { head, body } = readRule(r)
    const { all, some } = ruleSentence(r)
    const m = motion({ id: 'predicates-program', eyebrow: 'Logic programs', title: 'A rule as a sentence' })
    const L = new Line(m, 'f')
    const B = (tone?: Tone): Sign[] => body.flatMap((f, i): Sign[] => [...(i ? [[`and${i}`, '∧'] as Sign] : []), [`b${i}`, text(f), tone && varsOf(f).some((v) => some.includes(v)) ? tone : undefined]])
    const H: Sign[] = head ? [['h', text(head)]] : []
    L.set([...H, ['to', '←', 'active'], ...body.flatMap((f, i): Sign[] => [...(i ? [[`and${i}`, ','] as Sign] : []), [`b${i}`, text(f)]])])
    m.step('A rule is read from the arrow', `${head ? 'The head is in front of the arrow, the body behind it.' : 'There is no head: the rule says that its body never happens.'} A comma is “and”.`)
    if (body.length) {
      const group = body.length > 1
      const br = (x: Sign[]): Sign[] => (group ? [['(', '('], ...x, [')', ')']] : x)
      L.set([...br(B()), ['to', '→', 'active'], ...(head ? H : [['h', 'F'] as Sign])])
      m.step(head ? 'Body → head' : 'Body → F', head ? 'If every part of the body holds, the head holds.' : 'An implication with F on the right says that the left side is false.')
      const vars = [...all, ...some]
      if (vars.length) {
        L.set([...vars.map((v): Sign => [`q${v}`, `∀${v}`, 'focus']), ['((', '('], ...br(B()), ['to', '→'], ...(head ? H : [['h', 'F'] as Sign]), ['))', ')']])
        m.step(`${vars.map((v) => `∀${v}`).join(' ')} in front`, 'A rule holds for every value of its variables, so each of them gets a ∀ in front of the whole rule.')
      }
      const inner: Sign[] = [...some.map((v): Sign => [`q${v}`, `∃${v}`, 'active']), ...br(B())]
      if (head && some.length) {
        L.set([...all.map((v): Sign => [`q${v}`, `∀${v}`]), ['((', '('], ...inner, ['to', '→'], ...H, ['))', ')']])
        m.step(`${list(some)} ${some.length > 1 ? 'stand' : 'stands'} only in the body: ∃`, `The head has no ${some.join(' or ')}. A ∀ that moves to the left of → becomes ∃: some ${some[0]} is enough to fire the rule.`)
      } else if (!head) {
        L.set([['no', '¬'], ...(some.length ? inner : br(B()))])
        m.step(some.length ? 'No such values exist' : 'The body is false', `∀ with “→ F” is ¬∃: ${some.length ? `there ${some.length > 1 ? 'are' : 'is'} no ${list(some)} that ${some.length > 1 ? 'make' : 'makes'} the body true.` : 'the body never holds.'}`)
      }
    } else {
      L.set([...all.map((v): Sign => [`q${v}`, `∀${v}`, 'focus']), ...H])
      m.step(all.length ? 'A fact for every value' : 'A fact', 'Without a body there is nothing to check first.')
    }
    return calmRows(m.done())
  },
})

export const rewriteViews: Views = { negate, past, program }
