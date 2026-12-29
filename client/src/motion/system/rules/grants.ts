/* Who holds and who waits: processes, kinds of resources, and four ways to answer a request. */
/** wait: whoever finds nothing free waits. claims: nothing is given that could close a circle later. The other two go by age; a smaller number is older. */
export type Rule = 'wait' | 'claims' | 'wait-die' | 'wound-wait'
export interface State {
  free: number[]
  /** hold[process][kind] */
  hold: number[][]
  /** One request at a time. */
  want: (number | null)[]
  /** Those who wait, the longest first. */
  line: number[]
}
export interface Told {
  who: number
  /** Left out: the process ends. */
  kind?: number
  what: 'gets' | 'waits' | 'held back' | 'dies' | 'wounds' | 'ends'
  /** Who had to give everything back for it, or because of it. */
  loser?: number
  /** Those who got what they waited for, in this order. */
  given: { who: number; kind: number }[]
}
export const start = (processes: number, kinds: number[]): State => ({ free: [...kinds], hold: Array.from({ length: processes }, () => kinds.map(() => 0)), want: Array.from({ length: processes }, () => null), line: [] })
const copy = (s: State): State => ({ free: [...s.free], hold: s.hold.map((h) => [...h]), want: [...s.want], line: [...s.line] })
export const holders = (s: State, kind: number) => s.hold.flatMap((h, p) => (h[kind] ? [p] : []))
/** claims[process]: the kinds it may ever ask for. */
type Claims = number[][]

/** Would every process still get all it may ask for, one after the other? One of each kind. */
export function safe(s: State, claims: Claims): boolean {
  const free = [...s.free]
  const left = new Set(s.hold.keys())
  for (;;) {
    const p = [...left].find((q) => claims[q].every((k) => s.hold[q][k] || free[k]))
    if (p === undefined) return !left.size
    s.hold[p].forEach((n, k) => { free[k] += n })
    left.delete(p)
  }
}
function give(s: State, p: number, k: number) {
  s.free[k] -= 1
  s.hold[p][k] += 1
  s.want[p] = null
  s.line = s.line.filter((q) => q !== p)
}
const may = (s: State, p: number, k: number, rule: Rule, claims: Claims) => {
  if (!s.free[k]) return false
  if (rule !== 'claims') return true
  const t = copy(s)
  give(t, p, k)
  return safe(t, claims)
}
/** After something came back: wait-die gives to the youngest that waits, wound-wait to the oldest, so that all arrows keep their direction. */
function settle(s: State, rule: Rule, claims: Claims): Told['given'] {
  const given: Told['given'] = []
  for (;;) {
    const can = s.line.filter((p) => may(s, p, s.want[p]!, rule, claims))
    if (!can.length) return given
    const who = rule === 'wait-die' ? Math.max(...can) : rule === 'wound-wait' ? Math.min(...can) : can[0]
    const kind = s.want[who]!
    give(s, who, kind)
    given.push({ who, kind })
  }
}
function drop(s: State, p: number) {
  s.hold[p].forEach((n, k) => { s.free[k] += n; s.hold[p][k] = 0 })
  s.want[p] = null
  s.line = s.line.filter((q) => q !== p)
}
export function ask(before: State, who: number, kind: number, rule: Rule, claims: Claims = []): { s: State; told: Told } {
  const s = copy(before)
  const wait = () => { s.want[who] = kind; s.line.push(who) }
  if (may(s, who, kind, rule, claims)) {
    give(s, who, kind)
    return { s, told: { who, kind, what: 'gets', given: [] } }
  }
  if (s.free[kind]) {
    wait()
    return { s, told: { who, kind, what: 'held back', given: [] } }
  }
  const has = holders(s, kind)[0]
  if (rule === 'wait-die' && who > has) {
    drop(s, who)
    return { s, told: { who, kind, what: 'dies', loser: who, given: settle(s, rule, claims) } }
  }
  if (rule === 'wound-wait' && who < has) {
    drop(s, has)
    give(s, who, kind)
    return { s, told: { who, kind, what: 'wounds', loser: has, given: settle(s, rule, claims) } }
  }
  wait()
  return { s, told: { who, kind, what: 'waits', given: [] } }
}
export function end(before: State, who: number, rule: Rule, claims: Claims = []): { s: State; told: Told } {
  const s = copy(before)
  drop(s, who)
  return { s, told: { who, what: 'ends', given: settle(s, rule, claims) } }
}
/** Whoever has all it asked for can end and give back. Those who are left wait for ever. */
export function reduce(s: State): { order: number[]; stuck: number[] } {
  const free = [...s.free]
  const order: number[] = []
  for (;;) {
    const p = s.want.findIndex((w, q) => !order.includes(q) && (w === null || free[w] > 0))
    if (p < 0) return { order, stuck: s.want.flatMap((_, q) => (order.includes(q) ? [] : [q])) }
    s.hold[p].forEach((n, k) => { free[k] += n })
    order.push(p)
  }
}
/** p waits for q: p wants a kind of which q holds one. */
export const waits = (s: State): [number, number][] => s.want.flatMap((w, p) => (w === null ? [] : holders(s, w).filter((q) => q !== p).map((q): [number, number] => [p, q])))
/** One circle of arrows from process to process, or none: the shortest there is. */
export function circle(arrows: [number, number][]): number[] | null {
  let best: number[] | null = null
  for (const from of new Set(arrows.map((a) => a[0]))) {
    let ways = [[from]]
    for (let k = 0; k < 8 && ways.length; k++) {
      const next = ways.flatMap((w) => arrows.filter((a) => a[0] === w.at(-1)).map((a) => [...w, a[1]]))
      const hit = next.find((w) => w.at(-1) === from)
      if (hit) { if (!best || hit.length - 1 < best.length) best = hit.slice(0, -1); break }
      ways = next.filter((w) => new Set(w).size === w.length)
    }
  }
  return best
}
