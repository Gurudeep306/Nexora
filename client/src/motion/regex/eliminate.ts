/*
  Nexora Motion, regular expressions: from a machine to an expression. Two
  ways that do the same work: remove the states one at a time, or solve one
  equation per state with Arden's rule.
*/
import { EPS, labelOf, targets, type Machine } from '../automata/machine.ts'
import { alt, cat, EPSILON, print, star, sym, type Re } from './regex.ts'

export type Arrows = Map<string, Re>
export const START = 'start'
export const END = 'end'
const key = (p: string, q: string) => `${p}>${q}`

export interface Path {
  from: string
  to: string
  into: Re
  loop: Re | null
  out: Re
  made: Re
}
export interface Removal {
  state: string
  paths: Path[]
  arrows: Arrows
}

/** Dead states can be left out: no path through them reaches the end. */
export const useful = (m: Machine): string[] => {
  const back = new Set(m.accept)
  for (let grew = true; grew; ) {
    grew = false
    for (const s of m.states) if (!back.has(s.id) && [...m.alphabet, EPS].some((c) => targets(m, s.id, c).some((t) => back.has(t)))) grew = !!back.add(s.id)
  }
  return m.states.map((s) => s.id).filter((id) => back.has(id))
}

export function arrowsOf(m: Machine): Arrows {
  const out: Arrows = new Map([[key(START, m.start), EPSILON]])
  const keep = new Set(useful(m))
  for (const s of m.states) for (const c of [...m.alphabet, EPS]) for (const t of targets(m, s.id, c)) if (keep.has(s.id) && keep.has(t)) out.set(key(s.id, t), alt(out.get(key(s.id, t)) ?? null, sym(c)))
  for (const a of m.accept) out.set(key(a, END), EPSILON)
  return out
}

export function eliminate(m: Machine, order: string[]): { first: Arrows; steps: Removal[]; result: Re } {
  const first = arrowsOf(m)
  let arrows = first
  const steps = order.map((state): Removal => {
    const loop = arrows.get(key(state, state)) ?? null
    const pairs = [...arrows].map(([k, re]) => ({ from: k.split('>')[0], to: k.split('>')[1], re }))
    const paths = pairs
      .filter((a) => a.to === state && a.from !== state)
      .flatMap((a) => pairs.filter((b) => b.from === state && b.to !== state).map((b): Path => ({ from: a.from, to: b.to, into: a.re, loop, out: b.re, made: cat(a.re, star(loop), b.re) })))
    const next: Arrows = new Map([...arrows].filter(([k]) => !k.split('>').includes(state)))
    for (const p of paths) next.set(key(p.from, p.to), alt(next.get(key(p.from, p.to)) ?? null, p.made))
    arrows = next
    return { state, paths, arrows }
  })
  return { first, steps, result: arrows.get(key(START, END)) ?? { k: 'empty' } }
}

/* ── Equations ─────────────────────────────────────────────────────────── */

/** X = terms[Y]·Y + … + rest. */
export interface Line {
  name: string
  terms: { of: string; re: Re }[]
  rest: Re | null
}
export interface Solving {
  title: string
  text: string
  lines: Line[]
  /** The lines that changed, and the variable that was replaced in them. */
  now?: string[]
  used?: string
}

const plus = (terms: Line['terms'], of: string, re: Re) => {
  const i = terms.findIndex((t) => t.of === of)
  return i < 0 ? [...terms, { of, re }] : terms.map((t, j) => (j === i ? { of, re: alt(t.re, re) } : t))
}

/** `order` lists every state but the start, in the order they are solved. */
export function solve(m: Machine, order: string[]): { steps: Solving[]; result: Re } {
  const keep = useful(m)
  const name = (id: string) => labelOf(m, id)
  let lines: Line[] = m.states
    .filter((s) => keep.includes(s.id))
    .map((s) => ({
      name: s.id,
      terms: m.alphabet.reduce<Line['terms']>((ts, c) => targets(m, s.id, c).filter((t) => keep.includes(t)).reduce((a, t) => plus(a, t, sym(c)), ts), []),
      rest: m.accept.includes(s.id) ? EPSILON : null,
    }))
  const steps: Solving[] = [{ title: 'One equation per state', text: 'Write one term for each arrow leaving the state: its symbol, then the state it reaches. An accepting state also gets ε, because it may stop.', lines }]
  const arden = (v: string) => {
    const line = lines.find((l) => l.name === v)!
    const own = line.terms.find((t) => t.of === v)
    if (!own) return
    const s = star(own.re)
    const next: Line = { name: v, terms: line.terms.filter((t) => t.of !== v).map((t) => ({ of: t.of, re: cat(s, t.re) })), rest: line.rest && cat(s, line.rest) }
    lines = lines.map((l) => (l.name === v ? next : l))
    steps.push({ title: `Arden’s rule on ${name(v)}`, text: `${name(v)} stands on both sides with ${print(own.re)} in front. So it goes, and ${print(s)} is put before every other term.`, lines, now: [v] })
  }
  for (const v of order.filter((o) => keep.includes(o))) {
    arden(v)
    const from = lines.find((l) => l.name === v)!
    const users = lines.filter((l) => l.name !== v && l.terms.some((t) => t.of === v)).map((l) => l.name)
    lines = lines
      .filter((l) => l.name !== v)
      .map((l) => {
        const t = l.terms.find((x) => x.of === v)
        if (!t) return l
        const terms = from.terms.reduce((a, x) => plus(a, x.of, cat(t.re, x.re)), l.terms.filter((x) => x.of !== v))
        return { name: l.name, terms, rest: from.rest ? alt(cat(t.re, from.rest), l.rest) : l.rest }
      })
    steps.push({ title: `Put ${name(v)} into ${users.map(name).join(' and ')}`, text: `${name(v)} is known in terms of the others, so it can be replaced wherever it is used. Its own line is finished.`, lines, now: users, used: v })
  }
  arden(m.start)
  return { steps, result: lines[0]?.rest ?? { k: 'empty' } }
}
