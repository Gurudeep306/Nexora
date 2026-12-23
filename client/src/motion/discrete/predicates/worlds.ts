/*
  Nexora Motion, discrete, chapter 2: small worlds. Every world of a size, the
  first one that breaks a formula, and the exact answer for formulas about
  properties only (P(x), Q(x), W): there the number of elements of one kind
  does not matter, so trying every mix of kinds is a proof.
*/
import { free, holds, predicates, usesRelations, type El, type Formula, type World } from './formula.ts'

export const NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g']
const tuples = (dom: El[], n: number): string[] => (n === 0 ? [''] : n === 1 ? dom.map(String) : dom.flatMap((d) => tuples(dom, n - 1).map((t) => `${d},${t}`)))
export const size = (w: World) => Object.values(w.is).reduce((n, s) => n + s.size, 0)

/** Every world with these elements, for the predicates of a formula. */
export function* worlds(preds: Record<string, number>, dom: El[]): Generator<World> {
  const slots = Object.keys(preds).flatMap((p) => tuples(dom, preds[p]).map((t) => [p, t] as const))
  for (let mask = 0; mask < 2 ** slots.length; mask++) {
    const is: World['is'] = Object.fromEntries(Object.keys(preds).map((p) => [p, new Set<string>()]))
    slots.forEach(([p, t], i) => mask & (1 << i) && is[p].add(t))
    yield { dom, is }
  }
}
export const howMany = (preds: Record<string, number>, n: number) => 2 ** Object.values(preds).reduce((s, a) => s + n ** a, 0)

/** Every mix of kinds of element, smallest first: enough to decide a formula about properties only. */
export function mixes(preds: Record<string, number>): World[] {
  const one = Object.keys(preds).filter((p) => preds[p] === 1)
  const none = Object.keys(preds).filter((p) => preds[p] === 0)
  const kinds = 2 ** one.length
  const out: World[] = []
  for (let mix = 1; mix < 2 ** kinds; mix++) {
    const here = Array.from({ length: kinds }, (_, k) => k).filter((k) => mix & (1 << k))
    for (let v = 0; v < 2 ** none.length; v++)
      out.push({
        dom: here.map((_, i) => NAMES[i] ?? `e${i}`),
        is: Object.fromEntries([...one.map((p, j) => [p, new Set(here.flatMap((k, i) => (k & (1 << j) ? [NAMES[i] ?? `e${i}`] : [])))] as const), ...none.map((p, j) => [p, new Set(v & (1 << j) ? [''] : [])] as const)]),
      })
  }
  return out.sort((a, b) => a.dom.length - b.dom.length || size(a) - size(b))
}

export interface Decided {
  /** A smallest world in which the formula is false; undefined when none was found. */
  breaks?: World
  /** True when "none found" is a proof. */
  sure: boolean
  /** The largest world tried, and how many were tried in all. */
  upTo: number
  tried: number
}
const LIMIT = 5000
export function decide(f: Formula): Decided {
  const loose = free(f)
  if (loose.length) throw new Error(`${loose.join(', ')} has no quantifier. Write a sentence, with ∀ or ∃ for every variable.`)
  const preds = predicates(f)
  if (Object.values(preds).some((n) => n > 2)) throw new Error('Use predicates with at most two arguments.')
  const unary = Object.values(preds).filter((n) => n === 1).length
  if (!usesRelations(f) && !Object.values(preds).includes(2) && unary <= 3) {
    const all = mixes(preds)
    return { breaks: all.find((w) => !holds(f, w)), sure: true, upTo: 2 ** unary, tried: all.length }
  }
  let tried = 0
  for (let n = 1; ; n++) {
    if (n > 1 && (n > 4 || howMany(preds, n) > LIMIT)) return { sure: false, upTo: n - 1, tried }
    let best: World | undefined
    for (const w of worlds(preds, NAMES.slice(0, n))) if (!holds(f, w) && (!best || size(w) < size(best))) best = w
    tried += howMany(preds, n)
    if (best) return { breaks: best, sure: true, upTo: n, tried }
  }
}

/** Arrows as text: "ab bc aa" is R(a,b), R(b,c), R(a,a). */
export function readPairs(text: string, rows: string[], cols: string[] = rows): Set<string> {
  const out = new Set<string>()
  for (const p of text.split(/[\s,]+/).filter((x) => x && x !== '-')) {
    const r = rows.find((n) => p.toLowerCase().startsWith(n.toLowerCase()) && cols.some((c) => c.toLowerCase() === p.slice(n.length).toLowerCase()))
    if (!r) throw new Error(`“${p}” is not a pair. Write one of ${rows.join(', ')} and then one of ${cols.join(', ')}, such as ${rows[0]}${cols[0]}.`)
    out.add(`${r},${cols.find((c) => c.toLowerCase() === p.slice(r.length).toLowerCase())}`)
  }
  return out
}
/** Elements as text: "PQ Q -" is three elements with their properties. */
export function readKinds(text: string, letters: string[], names = NAMES, most = 6): World {
  const parts = text.trim().split(/[\s,]+/).filter(Boolean)
  if (!parts.length) throw new Error('A world has at least one element.')
  if (parts.length > most) throw new Error(`Use at most ${most} elements.`)
  const is: World['is'] = Object.fromEntries(letters.map((l) => [l, new Set<string>()]))
  parts.forEach((p, i) => {
    if (p === '-') return
    for (const l of p.toUpperCase()) {
      if (!is[l]) throw new Error(`“${l}” is not one of ${letters.join(', ')}. Write - for an element with none of them.`)
      is[l].add(names[i])
    }
  })
  return { dom: names.slice(0, parts.length), is }
}
