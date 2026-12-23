/* Nexora Motion, discrete: the properties of a relation, one witness at a time (chapter 4, lesson 1). */
import { view, type Input } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle } from '../graph.ts'
import { Net } from '../net/net.ts'
import { Both } from './board.ts'
import { broken, has, holds, pairsOf, PROPS, readRel, write, make, type P2, type Prop, type Rel, type Witness } from './rel.ts'
import { readSet, ruleOn, tidy, type Domain } from './rule.ts'

const up = (s: string) => s[0].toUpperCase() + s.slice(1)
const SIX: Prop[] = PROPS.slice(0, 6)

/** One sentence: why it holds, or the pair that breaks it. */
export function reason(r: Rel, p: Prop, w: Witness | null = broken(r, p)): string {
  const [h1, h2] = w?.have ?? []
  const plain = pairsOf(r).some(([a, b]) => a !== b)
  switch (p) {
    case 'reflexive':
      return w ? `${write(w.missing!)} is missing. One 0 on the diagonal is enough to lose it.` : 'Every diagonal cell holds a 1: each element is related to itself.'
    case 'irreflexive':
      return w ? `${write(h1)} is there. One 1 on the diagonal is enough to lose it.` : 'The whole diagonal is 0: no element is related to itself.'
    case 'symmetric':
      return w ? `${write(h1)} is there, and its way back ${write(w.missing!)} is missing.` : plain ? 'Every arrow has its way back, so the matrix equals its own mirror image.' : 'No arrow joins two different elements, so no way back can be missing.'
    case 'antisymmetric':
      return w ? `${write(h1)} and ${write(h2)} are both there, and ${h1[0]} ≠ ${h1[1]}. Loops would not matter.` : 'No two different elements are related both ways. Loops do not matter here.'
    case 'asymmetric':
      return w ? (h2 ? `${write(h1)} and ${write(h2)} are both there.` : `${write(h1)} is its own way back, so a loop already breaks it.`) : 'No arrow has a way back, and there is no loop.'
    case 'transitive':
      return w ? `${write(h1)} and ${write(h2)} follow each other, and the shortcut ${write(w.missing!)} is missing.` : 'Wherever two arrows follow each other, the shortcut is there.'
    case 'euclidean':
      return w ? `From ${h1[0]} arrows lead to ${w.missing![0]} and to ${w.missing![1]}, and ${write(w.missing!)} is missing.` : 'Whenever two arrows leave one element, their ends are related, in both directions.'
    default:
      return w ? `${write(h1)} and ${write(h2)} follow each other, and the arrow that closes the circle, ${write(w.missing!)}, is missing.` : 'Wherever two arrows follow each other, an arrow closes the circle.'
  }
}
export const verdict = (r: Rel, p: Prop) => `${holds(r, p) ? up(p) : `Not ${p}`}`

/** What each property looks at, one look per step: the pairs there, and the pair they ask for. */
function looks(r: Rel, p: Prop): { have: P2[]; ask?: P2; title: string; text: string; ok: boolean }[] {
  const all = pairsOf(r)
  if (p === 'reflexive' || p === 'irreflexive')
    return r.names.map((x) => {
      const on = has(r, x, x)
      return { have: on ? [[x, x]] : [], ask: [x, x], ok: on === (p === 'reflexive'), title: `The cell (${x}, ${x}) is ${on ? 1 : 0}`, text: p === 'reflexive' ? (on ? `${x} is related to itself, as it must be.` : `${x} is not related to itself. That settles it.`) : on ? `${x} is related to itself. That settles it.` : `${x} is not related to itself, as it must be.` }
    })
  if (p === 'transitive' || p === 'circular')
    return all.flatMap(([a, b]) =>
      all
        .filter(([c, d]) => c === b && (p === 'circular' || (a !== b && c !== d)))
        .map(([, d]) => {
          const ask: P2 = p === 'transitive' ? [a, d] : [d, a]
          const ok = has(r, ...ask)
          return { have: a === b && b === d ? [[a, b] as P2] : [[a, b] as P2, [b, d] as P2], ask, ok, title: `${a} to ${b}, then ${b} to ${d}`, text: `${p === 'transitive' ? 'The shortcut' : 'The arrow that closes the circle'} ${write(ask)} ${ok ? 'is there.' : 'is missing. That settles it.'}` }
        }),
    )
  if (p === 'euclidean')
    return all.flatMap(([a, b]) =>
      all
        .filter(([c]) => c === a)
        .map(([, d]) => {
          const ok = has(r, b, d)
          return { have: b === d ? [[a, b] as P2] : [[a, b] as P2, [a, d] as P2], ask: [b, d] as P2, ok, title: `From ${a} to ${b}, and from ${a} to ${d}`, text: `${write([b, d])} ${ok ? 'is there.' : 'is missing. That settles it.'}` }
        }),
    )
  return all
    .filter(([a, b]) => (a === b ? p === 'asymmetric' : a < b || !has(r, b, a)))
    .map(([a, b]) => {
      const back = has(r, b, a)
      const ok = back === (p === 'symmetric')
      return { have: [[a, b] as P2], ask: [b, a] as P2, ok, title: `Is there a way back from ${b} to ${a}?`, text: a === b ? `A loop is its own way back. That settles it.` : back ? `Yes, ${write([b, a])} is there${ok ? ', as it must be.' : '. That settles it.'}` : `No, ${write([b, a])} is not there${ok ? ', as it must be.' : '. That settles it.'}` }
    })
}
const ASK: Record<Prop, string> = {
  reflexive: 'Look only at the diagonal: every cell on it must hold a 1.',
  irreflexive: 'Look only at the diagonal: every cell on it must be 0.',
  symmetric: 'Take each arrow between two elements and look for its way back.',
  antisymmetric: 'Take each arrow between two different elements. It must have no way back.',
  asymmetric: 'Take each arrow, loops too. It must have no way back.',
  transitive: 'Take two arrows that follow each other and look for the shortcut. Chains that use a loop ask for nothing new.',
  euclidean: 'Take two arrows that leave the same element. Their ends must be related, in both directions.',
  circular: 'Take two arrows that follow each other, x to y to z, and look for the arrow from z back to x.',
}

interface Shown { tries: string[]; props?: Prop[]; only?: Prop }
export const props = view<Shown>({
  controls: (d) => [
    { kind: 'text', key: 'r', label: 'Your own pairs, such as ab bc cc', tries: d.tries, max: 40 },
    ...(d.only ? [] : [{ kind: 'choice' as const, key: 'p', label: 'Which property', options: [['all', 'All'], ...(d.props ?? SIX).map((p): [string, string] => [p, up(p)])] as [string, string][] }]),
  ],
  make(d, { r: text, p = d.only ?? 'all' }) {
    const r = readRel(text)
    const list = d.props ?? SIX
    const m = motion({ id: 'relations-props', eyebrow: 'Relations', title: 'Arrows and matrix together' })
    const b = new Both(m, r.names).show(r)
    const n = pairsOf(r).length
    if (p === 'all') {
      b.net.step(`${n} ${n === 1 ? 'pair' : 'pairs'} on ${r.names.length} elements`, 'An arrow from row to column for every pair, and a 1 in the matrix. The rows are where an arrow starts.')
      for (const q of list) {
        const w = broken(r, q)
        if (w) b.witness(w)
        else {
          b.calm()
          if (q === 'reflexive') b.mark(pairsOf(r).filter(([x, y]) => x === y), 'ok')
        }
        b.net.step(verdict(r, q), reason(r, q, w))
      }
      const good = list.filter((q) => holds(r, q))
      b.calm().net.step(good.length ? `It is ${good.join(', ')}`.slice(0, 60) : 'None of them holds', `${good.length} of ${list.length} hold. Each “no” came with the pair that breaks it.`)
      return b.net.done()
    }
    const q = p as Prop
    b.net.step(`Is it ${q}?`, ASK[q])
    const todo = looks(r, q)
    const bad = todo.findIndex((x) => !x.ok)
    const until = bad < 0 ? todo.length : bad + 1
    const show = todo.slice(0, until).filter((_, i) => i < 6 || i === until - 1)
    for (const x of show) {
      b.calm()
      if (x.have.length) b.mark(x.have, x.ok || x.ask ? 'now' : 'bad')
      if (x.ask && !x.ok) {
        if (has(r, ...x.ask)) b.mark([x.ask], 'bad')
        else b.miss(x.ask)
      } else if (x.ask && has(r, ...x.ask) && !x.have.some((h) => h.join() === x.ask!.join())) b.mark([x.ask], 'ok')
      b.net.step(x.title, x.text)
    }
    b.calm()
    const w = broken(r, q)
    if (w) b.witness(w)
    b.net.step(verdict(r, q), w || todo.length ? reason(r, q, w) : `Nothing here could break it: ${q === 'transitive' ? 'no two arrows follow each other' : 'there is no arrow to look at'}. So it holds.`)
    return b.net.done()
  },
})

interface Ruled { tries: string[]; set: string; sets?: string[]; domain?: Domain; props?: Prop[]; say?: string }
/** Ordered pairs are written as two digits. */
const NOTE: Record<Domain, string> = { numbers: '', pairs: ' Two digits stand for a pair: 32 is (3, 2), and the rule compares (a, b) with (c, d).', words: ' A name such as ab stands for the set {a, b}, and ∅ is empty.' }
export const rule = view<Ruled>({
  controls: (d) => [
    { kind: 'text', key: 'rule', label: d.domain === 'pairs' ? 'Your own, such as a <= c and b <= d' : d.domain === 'words' ? 'Your own, such as len(x) = len(y)' : 'Your own, such as x + y is even', tries: d.tries, max: 48 },
    { kind: 'text', key: 'set', label: 'Your own elements', tries: d.sets ?? [d.set], max: 24 },
  ],
  make(d, { rule: text, set }: Input) {
    const names = readSet(set)
    const domain = d.domain ?? 'numbers'
    const r = make(names, ruleOn(text, names, domain))
    const m = motion({ id: 'relations-rule', eyebrow: 'Relations', title: 'A rule fills the matrix' })
    const b = new Both(m, names, { blank: true })
    const diag = names.map((x): P2 => [x, x])
    b.net.step('Ask the rule about every pair', `x R y when: ${tidy(text)}.${NOTE[domain]}`)
    const loops = diag.filter((p) => has(r, ...p))
    b.show(make(names, (x, y) => x === y && has(r, x, y)))
    b.look(diag, 'focus')
    b.net.step('First the diagonal: put x for y', loops.length === names.length ? 'The rule holds for every x with itself: reflexive on this set.' : loops.length ? `It holds for ${loops.map((p) => p[0]).join(', ')} only. So not reflexive, and not irreflexive.` : 'It never holds for x with itself: irreflexive, and not reflexive.')
    b.calm().show(r).calm()
    const n = pairsOf(r).length
    b.net.step(`All ${names.length * names.length} cells: ${n} ${n === 1 ? 'pair' : 'pairs'}`, 'Rows are x, columns are y.')
    for (const p of d.props ?? (['symmetric', 'antisymmetric', 'transitive'] as Prop[])) {
      const w = broken(r, p)
      b.calm()
      if (w) b.witness(w)
      b.net.step(verdict(r, p), reason(r, p, w))
    }
    b.calm()
    b.net.step('What a small set can prove', d.say ?? 'A pair that breaks a property settles it for every larger set too. A property that holds here still needs a reason for all elements.')
    return b.net.done()
  },
})

export const lonely = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'r', label: 'Your own symmetric, transitive pairs', tries: d.tries, max: 40 }],
  make(_, { r: text }) {
    const r = readRel(text)
    for (const p of ['symmetric', 'transitive'] as Prop[]) if (!holds(r, p)) throw new Error(`This one is not ${p}: ${reason(r, p)}`)
    const m = motion({ id: 'relations-lonely', eyebrow: 'Relations', title: 'Where the proof has no first step' })
    const b = new Both(m, r.names).show(r)
    b.net.step('Symmetric and transitive', 'The claim: then every element is related to itself. Let us run the proof for each element.')
    for (const x of r.names) {
      const y = r.names.find((v) => v !== x && has(r, x, v))
      b.calm()
      if (y) {
        b.mark([[x, y]], 'now').net.mark(x, 'now').step(`${x}: start with ${write([x, y])}`, `${x} is related to ${y}. Symmetry gives ${write([y, x])}, and going there and back gives ${write([x, x])}.`)
        b.calm().mark([[x, x]], 'ok').net.mark(x, 'ok').step(`${x} is related to itself`, `Transitivity joined ${write([x, y])} and ${write([y, x])}. For ${x} the proof works.`)
      } else if (has(r, x, x)) b.mark([[x, x]], 'ok').net.mark(x, 'ok').step(`${x} is related to itself`, 'Its loop is a pair of its own. Nothing had to be proved.')
      else {
        b.look([[x, x]], 'error').net.mark(x, 'bad')
        b.net.step(`${x}: there is no first pair`, `No arrow starts at ${x}, so “from ${x} R y” never happens. Nothing forces ${write([x, x])}.`)
      }
    }
    const alone = r.names.filter((x) => !has(r, x, x))
    b.calm().net.mark(alone, 'bad').step(alone.length ? 'Not reflexive' : 'Reflexive this time', alone.length ? `${alone.join(', ')} ${alone.length === 1 ? 'is' : 'are'} in no pair at all. Every element that is in some pair does get its loop.` : 'Every element is in some pair, so each one gets its loop. This is an equivalence relation.')
    return b.net.done()
  },
})

interface Case { name: string; start: string; rules: Prop[]; goal: string; say?: string }
/** What each rule adds, and from what. */
function derive(start: P2[], names: string[], rules: Prop[], goal: P2) {
  const key = (p: P2) => p.join('>')
  const from = new Map<string, { p: P2; by?: Prop; of: P2[] }>(start.map((p) => [key(p), { p, of: [] }]))
  for (let grew = true; grew && !from.has(key(goal)); ) {
    grew = false
    const have = [...from.values()].map((x) => x.p)
    const add = (p: P2, by: Prop, of: P2[]) => {
      if (from.has(key(p))) return
      from.set(key(p), { p, by, of })
      grew = true
    }
    if (rules.includes('reflexive')) for (const x of names) add([x, x], 'reflexive', [])
    if (rules.includes('symmetric')) for (const [a, b] of have) add([b, a], 'symmetric', [[a, b]])
    for (const rule of ['circular', 'transitive'] as const) if (rules.includes(rule)) for (const [a, b] of have) for (const [c, d] of have) if (b === c) add(rule === 'transitive' ? [a, d] : [d, a], rule, [[a, b], [c, d]])
    if (rules.includes('euclidean')) for (const [a, b] of have) for (const [c, d] of have) if (a === c) add([b, d], 'euclidean', [[a, b], [c, d]])
  }
  const need: { p: P2; by?: Prop; of: P2[] }[] = []
  const back = (p: P2) => {
    const x = from.get(key(p))!
    if (need.includes(x)) return
    x.of.forEach(back)
    need.push(x)
  }
  const reached = from.has(key(goal))
  if (reached) back(goal)
  else need.push(...from.values())
  return { reached, steps: need.filter((x) => x.by) }
}
const pairs = (t: string) => t.split(' ').filter(Boolean).map((w): P2 => [w[0], w[1]])
const BY: Partial<Record<Prop, string>> = { reflexive: 'Reflexive gives every loop for free.', symmetric: 'Symmetric turns an arrow round.', transitive: 'Transitive gives the shortcut.', circular: 'Circular gives the arrow from the end back to the start.', euclidean: 'Two arrows leave one element, so their ends are related.' }
export const derived = view<{ cases: Case[] }>({
  controls: (d) => [{ kind: 'choice', key: 'c', label: 'What to prove', options: d.cases.map((c, i) => [String(i), c.name]) }],
  make(d, { c }) {
    const k = d.cases[Number(c)]
    const start = pairs(k.start)
    const [goal] = pairs(k.goal)
    const names = [...new Set(`${k.start}${k.goal}`.replace(/ /g, ''))].sort()
    const m = motion({ id: 'relations-derive', eyebrow: 'Relations', title: k.name })
    const n = new Net(m, circle(names, 0.75), [], { directed: true })
    const join = (p: P2, tone: 'now' | 'on') => n.has(...p) || n.join(p[0], p[1], { tone, bend: p[0] === p[1] ? undefined : 0.13 })
    start.forEach((p) => join(p, 'on'))
    n.step(`Given: ${start.map(write).join(' and ')}`, `We may use: ${k.rules.join(' and ')}. We want ${write(goal)}.`)
    const { reached, steps } = derive(start, names, k.rules, goal)
    for (const x of steps) {
      n.calm(true)
      join(x.p, 'now')
      x.of.forEach((p) => n.markEdge(...p, 'on'))
      if (x.of.some((p) => p.join() === x.p.join())) n.markEdge(...x.p, 'now')
      n.step(`${up(x.by!)} gives ${write(x.p)}`, `${BY[x.by!]}${x.of.length ? ` It used ${[...new Set(x.of.map(write))].join(' and ')}.` : ''}`)
    }
    n.calm(true)
    if (reached) n.markEdge(...goal, 'ok').step(`${write(goal)} is there`, k.say ?? 'The elements were any elements, so this always works: the property is proved.')
    else {
      n.join(goal[0], goal[1], { tone: 'bad', dash: true, bend: goal[0] === goal[1] ? undefined : 0.13 })
      n.step(`${write(goal)} never comes`, 'The rules add nothing more. So this very drawing is a counterexample: it has the given properties and lacks the one we wanted.')
    }
    return n.done()
  },
})
