/* Nexora Motion, discrete: lesson 5.2. Two functions in a row, images and preimages. */
import { view } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { columns } from '../graph.ts'
import { Net, type Pair, type Places } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { after, hits, isFunction, oneOne, onto, outs, readArrows, type Arrows } from './arrows.ts'
import { twoColumns } from './single.ts'

/** `a1 b2 | 1x 2x 3y | x y`: first f from A to B, then g from B to C, then the targets in C. */
export function readTwo(text: string): [Arrows, Arrows] {
  const [l, mid, r] = text.split('|')
  if (!mid) throw new Error('Write the first function, a bar, then the second: a1 b2 | 1x 2x.')
  const g = readArrows(`${mid}|${r ?? ''}`, { most: 5 })
  const f = readArrows(`${l}|${g.from.join(' ')}`, { most: 5 })
  const lost = f.to.find((y) => !g.from.includes(y))
  if (lost) throw new Error(`The second function needs an arrow for ${lost}.`)
  if (!isFunction(f) || !isFunction(g)) throw new Error('Give every element exactly one arrow.')
  return [f, g]
}
function three(m: ReturnType<typeof motion>, f: Arrows, g: Arrows, gap = 0.95) {
  const tall = Math.max(f.from.length, g.from.length, g.to.length)
  const col = (names: string[], k: string, x: number) => names.map((v, i) => [`${k}.${v}`, [x, i * 0.55 + ((tall - names.length) * 0.55) / 2]] as const)
  const n = new Net(m, Object.fromEntries([...col(f.from, 'a', 0), ...col(g.from, 'b', gap), ...col(g.to, 'c', 2 * gap)]) as Places, [], { directed: true })
  for (const [k, names] of [['a', f.from], ['b', g.from], ['c', g.to]] as const) names.forEach((v) => n.label(`${k}.${v}`, v))
  return n
}
const kind = (f: Arrows) => `${oneOne(f) ? 'one-one' : 'not one-one'}, ${onto(f) ? 'onto' : 'not onto'}`

function twoLesson(f: Arrows, g: Arrows) {
  const m = motion({ id: 'functions-two', eyebrow: 'Functions', title: 'First f, then g' })
  const n = three(m, f, g)
  const t = m.table('t', ['', 'One-one', 'Onto'], [])
  t.s.tight = true
  const rows = ['f', 'g', 'g ∘ f'].map((x) => t.add([x, '', '']))
  const say = (i: number, h: Arrows) => {
    m.calm()
    t.set(rows[i], 1, oneOne(h) ? 'yes' : 'no').set(rows[i], 2, onto(h) ? 'yes' : 'no').mark(rows[i], 'active')
  }
  f.arrows.forEach(([x, y]) => n.join(`a.${x}`, `b.${y}`, { tone: 'now' }))
  say(0, f)
  const idle = f.to.filter((y) => !hits(f, y).length)
  n.mark(idle.map((y) => `b.${y}`), 'gone')
  n.step(`f, the first function: ${kind(f)}`, idle.length ? `${idle.join(', ')} in the middle ${idle.length === 1 ? 'is' : 'are'} never reached by f. Nobody will ask g about ${idle.length === 1 ? 'it' : 'them'}.` : 'Everything in the middle is reached.')
  n.calm(true)
  g.arrows.forEach(([x, y]) => n.join(`b.${x}`, `c.${y}`, { tone: 'now' }))
  say(1, g)
  n.step(`g, the second function: ${kind(g)}`, 'g is judged on the whole middle column, also on elements that f never reaches.')
  const h = after(f, g)
  const used = new Set(f.arrows.map((a) => a[1]))
  n.calm(true)
  f.arrows.forEach(([x, y]) => n.markEdge(`a.${x}`, `b.${y}`, 'on'))
  g.arrows.forEach(([x, y]) => n.markEdge(`b.${x}`, `c.${y}`, used.has(x) ? 'on' : 'gone'))
  say(2, h)
  n.step(`g ∘ f: ${kind(h)}`, `Follow two arrows in a row: ${h.arrows.map(([x, z]) => `${x} → ${z}`).join(', ')}.`)
  m.calm()
  const [o, i] = [onto(h), oneOne(h)]
  const laws = [o ? 'Every target of g ∘ f is reached through g, so g is onto.' : '', i ? 'If f sent two inputs together, g could not part them again. So f is one-one.' : ''].filter(Boolean).join(' ')
  const free = [o && !onto(f) ? 'f is not onto' : '', i && !oneOne(g) ? 'g is not one-one' : ''].filter(Boolean)
  n.step(o || i ? `${[o ? 'Onto: g must be' : '', i ? 'one-one: f must be' : ''].filter(Boolean).join('; ').replace(/^o/, 'O')}` : 'Neither: nothing is forced', laws ? `${laws}${free.length ? ` Nothing more is forced: here ${free.join(' and ')}.` : ''}` : 'Two inputs meet and a target stays empty. That can come from f, from g or from both.')
  return n.done()
}
export const two = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own, such as a1 b2 | 1x 2y 3y', tries: d.tries, max: 40 }],
  make: (_, { w }) => twoLesson(...readTwo(w)),
})

/** The reader chooses the first function; the second is given. */
const WANT: Record<string, { ask: string; no: (f: Arrows, h: Arrows) => string }> = {
  onto: { ask: 'g ∘ f is onto and f is not', no: (f, h) => (!onto(h) ? `g ∘ f misses ${h.to.filter((z) => !hits(h, z).length).join(', ')}.` : onto(f) ? 'f is onto here. Leave something in the middle unused.' : '') },
}
export const buildTwo = view<{ from: string[]; g: string; goal: string; answer: string; clue?: string }>({
  task(d) {
    const g = readArrows(d.g, { most: 5 })
    const want = WANT[d.goal]
    const m = motion({ id: 'functions-build-two', eyebrow: 'Functions', title: 'f' })
    const n = new Net(m, columns(d.from, g.from), d.from.flatMap((a) => g.from.map((b): Pair => [a, b])), { directed: true })
    const tap: NetTap = { key: 'e', picture: n.picture(), pick: 'edges' }
    return {
      ask: `g is given: ${g.arrows.map(([x, y]) => `g(${x}) = ${y}`).join(', ')}. Tap one arrow for each of ${d.from.join(', ')} so that ${want.ask}.`,
      clue: d.clue,
      tap,
      gaps: [],
      answer: { e: d.answer },
      check({ e }) {
        const f: Arrows = { from: d.from, to: g.from, arrows: [...tapped(e ?? '').keys()].map((k) => k.split('>') as [string, string]) }
        const x = d.from.find((v) => outs(f, v).length !== 1)
        if (x) return { ok: false, say: `${x} has ${outs(f, x).length || 'no'} arrows. It needs exactly one.` }
        const no = want.no(f, after(f, g))
        return no ? { ok: false, say: no, show: twoLesson(f, g) } : { ok: true, say: `Right: ${want.ask}. The unused element in the middle does no harm.` }
      },
    }
  },
})

/* ── Images and preimages ────────────────────────────────────────────────── */

const setOf = (xs: string[]) => (xs.length ? `{${xs.join(', ')}}` : '∅')
const inter = (p: string[], q: string[]) => p.filter((x) => q.includes(x))
function readPair(text: string, all: string[], what: string): [string[], string[]] {
  const p = text.split('|').map((t) => t.trim().split(/[\s,]+/).filter(Boolean))
  if (p.length !== 2) throw new Error(`Write two sets of ${what} with a bar between them, such as ${all.slice(0, 2).join(' ')} | ${all[1] ?? all[0]}.`)
  const bad = p.flat().find((x) => !all.includes(x))
  if (bad) throw new Error(`${bad} is not one of ${all.join(', ')}.`)
  return [all.filter((x) => p[0].includes(x)), all.filter((x) => p[1].includes(x))]
}
/** Do f and ∩ (or ∪) change places? Forward for images, backward for preimages. */
export const images = view<{ f: string; sets: string[]; way: 'image' | 'preimage' }>({
  controls: (d) => [{ kind: 'text', key: 's', label: d.way === 'image' ? 'Your own two sets of inputs, such as a | b c' : 'Your own two sets of targets, such as 1 | 1 2', tries: d.sets, max: 22 }],
  make(d, { s }) {
    const f = readArrows(d.f)
    const fwd = d.way === 'image'
    const [src, dst] = fwd ? [f.from, f.to] : [f.to, f.from]
    const [E, F] = readPair(s, src, fwd ? 'inputs' : 'targets')
    const go = (S: string[]) => (fwd ? dst.filter((y) => S.some((x) => outs(f, x).includes(y))) : dst.filter((x) => outs(f, x).some((y) => S.includes(y))))
    const [side, other] = fwd ? ['l.', 'r.'] : ['r.', 'l.']
    const op = fwd ? 'f' : 'f⁻¹'
    const m = motion({ id: 'functions-images', eyebrow: 'Functions', title: fwd ? 'Images' : 'Preimages' })
    const n = twoColumns(m, f)
    f.arrows.forEach(([x, y]) => n.join(`l.${x}`, `r.${y}`))
    const t = m.table('t', ['Set', 'Members'], [])
    t.s.tight = true
    const names = ['E', 'F', `${op}(E ∩ F)`, `${op}(E) ∩ ${op}(F)`]
    const rows = names.map((x) => t.add([x, '']))
    t.set(rows[0], 1, setOf(E)).set(rows[1], 1, setOf(F))
    n.step(`E = ${setOf(E)}, F = ${setOf(F)}`, fwd ? 'The image f(E) holds every target that some member of E hits.' : 'The preimage f⁻¹(E) holds every input whose arrow ends in E. It exists for every function, also without an inverse.')
    const lit = (S: string[]) => {
      n.calm(true)
      const T = go(S)
      n.mark(S.map((x) => side + x), 'now').mark(T.map((x) => other + x), 'on')
      f.arrows.forEach(([x, y]) => (fwd ? S.includes(x) : S.includes(y)) && n.markEdge(`l.${x}`, `r.${y}`, 'now'))
      return T
    }
    const both = inter(E, F)
    const [a, b] = [lit(E), go(F)]
    n.step(`${op}(E) = ${setOf(a)}`, fwd ? 'Follow the arrows that start in E.' : 'Follow the arrows that end in E backwards.')
    lit(F)
    n.step(`${op}(F) = ${setOf(b)}`, 'The same for F.')
    const c = lit(both)
    m.calm()
    t.set(rows[2], 1, setOf(c)).mark(rows[2], 'active')
    n.step(`${op}(E ∩ F) = ${setOf(c)}`, both.length ? `E and F share ${both.join(', ')}. ${op === 'f' ? `Only ${both.length === 1 ? 'it is' : 'they are'} sent.` : 'Go back only from there.'}` : `E and F share nothing, so the result is empty.`)
    const e = inter(a, b)
    const more = e.filter((x) => !c.includes(x))
    n.calm(true).mark(c.map((x) => other + x), 'ok').mark(more.map((x) => other + x), 'bad')
    m.calm()
    t.set(rows[3], 1, setOf(e)).mark(rows[3], 'active')
    if (more.length) n.step(`${op}(E) ∩ ${op}(F) = ${setOf(e)}: larger`, `${more[0]} is hit from E by ${inter(hits(f, more[0]), E)[0]} and from F by ${inter(hits(f, more[0]), F)[0]}: two different inputs. So f(E ∩ F) ⊆ f(E) ∩ f(F), and equality needs one-one.`)
    else n.step(`${op}(E) ∩ ${op}(F) = ${setOf(e)}: the same`, fwd ? 'Equal in this case. It can fail only when a target is hit from E and from F by different inputs.' : 'Always equal: each input has one arrow, and it ends in both sets or it does not. Preimages keep ∩, ∪ and complements.')
    return n.done()
  },
})

/** There and back: f⁻¹(f(E)) against E, or f(f⁻¹(D)) against D. */
export const back = view<{ f: string; sets: string[]; way: 'image' | 'preimage' }>({
  controls: (d) => [{ kind: 'text', key: 's', label: d.way === 'image' ? 'Your own set of inputs, such as a b' : 'Your own set of targets, such as 1 3', tries: d.sets, max: 14 }],
  make(d, { s }) {
    const f = readArrows(d.f)
    const fwd = d.way === 'image'
    const [src, dst] = fwd ? [f.from, f.to] : [f.to, f.from]
    const S = src.filter((x) => s.split(/[\s,]+/).includes(x))
    if (!S.length) throw new Error(`Choose from ${src.join(', ')}.`)
    const T = dst.filter((y) => f.arrows.some(([p, q]) => (fwd ? q === y && S.includes(p) : p === y && S.includes(q))))
    const U = src.filter((x) => f.arrows.some(([p, q]) => (fwd ? p === x && T.includes(q) : q === x && T.includes(p))))
    const [side, other] = fwd ? ['l.', 'r.'] : ['r.', 'l.']
    const [one, two] = fwd ? ['f(E)', 'f⁻¹(f(E))'] : ['f⁻¹(D)', 'f(f⁻¹(D))']
    const m = motion({ id: 'functions-back', eyebrow: 'Functions', title: two })
    const n = twoColumns(m, f)
    f.arrows.forEach(([x, y]) => n.join(`l.${x}`, `r.${y}`))
    n.mark(S.map((x) => side + x), 'now')
    n.step(`Start with ${fwd ? 'E' : 'D'} = ${setOf(S)}`, `We go ${fwd ? 'along the arrows, then back' : 'back along the arrows, then forward again'}, and compare with the start.`)
    n.calm(true).mark(T.map((x) => other + x), 'on')
    f.arrows.forEach(([x, y]) => (fwd ? S.includes(x) : S.includes(y)) && n.markEdge(`l.${x}`, `r.${y}`, 'now'))
    n.step(`${one} = ${setOf(T)}`, fwd ? 'Every target hit from E.' : T.length ? 'Every input whose arrow ends in D.' : 'No arrow ends in D.')
    n.calm(true)
    const extra = U.filter((x) => !S.includes(x))
    const lost = S.filter((x) => !U.includes(x))
    f.arrows.forEach(([x, y]) => (fwd ? T.includes(y) : T.includes(x)) && n.markEdge(`l.${x}`, `r.${y}`, 'now'))
    n.mark(U.map((x) => side + x), 'ok').mark([...extra, ...lost].map((x) => side + x), 'bad')
    n.step(`${two} = ${setOf(U)}`, fwd ? (extra.length ? `${extra.join(', ')} came along: the same target as a member of E. So E ⊆ f⁻¹(f(E)), and equality for every E needs one-one.` : 'Back to E: nobody outside E shares a target with it. In general it can only grow.') : lost.length ? `${lost.join(', ')} got lost: nothing hits ${lost.length === 1 ? 'it' : 'them'}. So f(f⁻¹(D)) ⊆ D, and equality for every D needs onto.` : 'Back to D: every member of D is hit. In general it can only shrink.')
    return n.done()
  },
})
