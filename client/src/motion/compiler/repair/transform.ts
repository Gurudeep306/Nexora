/*
  Chapter 3: what is done to a grammar before a parser can use it. Pure, no
  drawing: left recursion found and removed, left factoring, ε-rules and unit
  rules. A grammar here is a list of [variable, right sides].
*/
import { EPS, readGrammar, type Grammar } from '../grammar.ts'

export type Rules = [string, string[][]][]
export const rulesOf = (g: Grammar): Rules => g.vars.map((v) => [v, g.rules.filter((r) => r.lhs === v).map((r) => r.rhs)])
export const altText = (a: string[]) => a.join(' ') || EPS
export const lineOf = ([v, alts]: Rules[number]) => `${v} → ${alts.map(altText).join(' | ')}`
export const linesOf = (r: Rules) => r.map(lineOf)
export const toGrammar = (r: Rules) => readGrammar(linesOf(r))
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i])
const uniq = (alts: string[][]) => alts.filter((a, i) => alts.findIndex((b) => same(a, b)) === i)
export function fresh(v: string, used: string[]): string {
  let n = `${v}'`
  while (used.includes(n)) n += "'"
  return n
}

/* ------------------------------------------------------- left recursion */

export interface Edge {
  from: string
  to: string
  /** The rule that puts `to` first, and what must vanish before it. */
  rhs: string[]
  gone: string[]
}
/** Which variable can stand first in which; a variable that can vanish lets the next one stand first too. */
export function firstEdges(g: Grammar): Edge[] {
  const out: Edge[] = []
  for (const { lhs, rhs } of g.rules)
    for (let i = 0; i < rhs.length; i++) {
      if (!g.vars.includes(rhs[i])) break
      if (!out.some((e) => e.from === lhs && e.to === rhs[i])) out.push({ from: lhs, to: rhs[i], rhs, gone: rhs.slice(0, i) })
      if (!g.nullable.has(rhs[i])) break
    }
  return out
}
/** A shortest cycle, as its variables (the first is not repeated); null when the grammar is not left recursive. */
export function leftCycle(g: Grammar): string[] | null {
  const edges = firstEdges(g)
  let best: string[] | null = null
  for (const v of g.vars) {
    const todo = [[v]]
    const seen = new Set<string>()
    while (todo.length) {
      const path = todo.shift()!
      for (const e of edges.filter((x) => x.from === path[path.length - 1])) {
        if (e.to === v) {
          if (!best || path.length < best.length) best = path
          todo.length = 0
          break
        }
        if (!seen.has(e.to)) {
          seen.add(e.to)
          todo.push([...path, e.to])
        }
      }
    }
  }
  return best
}

export interface Change {
  title: string
  why: string
  rules: Rules
  /** Variables whose line is new or changed. */
  hot: string[]
}

/** A → Aα | β becomes A → βA', A' → αA' | ε. Null when A has no such rule. */
export function direct(rules: Rules, v: string): { rules: Rules; name: string; tails: string[][]; ends: string[][] } | null {
  const alts = rules.find(([x]) => x === v)![1]
  const tails = alts.filter((a) => a[0] === v && a.length > 1).map((a) => a.slice(1))
  const ends = alts.filter((a) => a[0] !== v)
  if (!tails.length) return null
  if (!ends.length) throw new Error(`Every rule of ${v} starts with ${v}, so ${v} makes no string at all.`)
  const name = fresh(v, rules.map(([x]) => x))
  const next = rules.flatMap(([x, a]): Rules => (x === v ? [[v, uniq(ends.map((b) => [...b, name]))], [name, [...uniq(tails.map((t) => [...t, name])), []]]] : [[x, a]]))
  return { rules: next, name, tails, ends }
}

/** The whole method, one change at a time: earlier variables are put in, then the direct case is solved. */
export function removeRecursion(g: Grammar): Change[] {
  const out: Change[] = []
  let rules = rulesOf(g)
  const solve = () => {
    const order = rules.map(([v]) => v)
    order.forEach((a, i) => {
      for (const b of order.slice(0, i)) {
        const alts = rules.find(([x]) => x === a)![1]
        if (!alts.some((r) => r[0] === b)) continue
        const put = rules.find(([x]) => x === b)![1]
        rules = rules.map(([x, r]) => (x === a ? [x, uniq(r.flatMap((s) => (s[0] === b ? put.map((p) => [...p, ...s.slice(1)]) : [s])))] : [x, r]))
        out.push({ title: `Put ${b} into ${a}`, why: `${b} comes before ${a} in our order, so no rule of ${a} may start with ${b}. Write each right side of ${b} in its place.`, rules, hot: [a] })
      }
      const bare = rules.find(([x]) => x === a)![1]
      if (bare.some((r) => r.length === 1 && r[0] === a)) rules = rules.map(([x, r]) => (x === a ? [x, r.filter((s) => !(s.length === 1 && s[0] === a))] : [x, r]))
      const d = direct(rules, a)
      if (!d) return
      rules = d.rules
      out.push({ title: `Remove the recursion in ${a}`, why: `${d.ends.length > 1 ? 'The ends' : 'The end'} ${d.ends.map(altText).join(', ')} now ${d.ends.length > 1 ? 'come' : 'comes'} first. ${d.tails.length > 1 ? `The tails ${d.tails.map(altText).join(', ')} follow` : `The tail ${altText(d.tails[0])} follows`} in ${d.name}, as often as needed.`, rules, hot: [a, d.name] })
    })
  }
  solve()
  if (leftCycle(toGrammar(rules))) {
    // An ε-rule can hide a variable that then stands first: take ε-rules away and start again.
    rules = noEps(g)
    out.length = 0
    out.push({ title: 'First remove the ε-rules', why: 'A variable that can vanish lets the one behind it stand first. Without ε-rules nothing can hide there.', rules, hot: rules.map(([v]) => v) })
    solve()
  }
  return out
}

/* ------------------------------------------------------- left factoring */

export function removeCommonStarts(g: Grammar): Change[] {
  const out: Change[] = []
  let rules = rulesOf(g)
  for (let more = true; more && out.length < 12; ) {
    more = false
    for (const [v, alts] of rules) {
      const first = alts.map((a) => a[0]).find((s, i, all) => s !== undefined && all.indexOf(s) !== i)
      if (first === undefined) continue
      const group = alts.filter((a) => a[0] === first)
      let n = 1
      while (group.every((a) => a[n] !== undefined && a[n] === group[0][n])) n++
      const common = group[0].slice(0, n)
      const name = fresh(v, rules.map(([x]) => x))
      const at = alts.indexOf(group[0])
      const rest = alts.flatMap((a, i) => (i === at ? [[...common, name]] : group.includes(a) ? [] : [a]))
      rules = rules.flatMap(([x, a]): Rules => (x === v ? [[v, rest], [name, group.map((r) => r.slice(n))]] : [[x, a]]))
      out.push({ title: `Take ${altText(common)} out of ${v}`, why: `${group.length} rules of ${v} start with ${altText(common)}. Write it once, and let ${name} choose what follows${group.some((a) => a.length === n) ? '. One rule ends there, so it leaves ε' : ''}.`, rules, hot: [v, name] })
      more = true
      break
    }
  }
  return out
}

/* ------------------------------------------------- ε-rules and unit rules */

/** Without ε-rules; when ε is in the language a new start keeps it. */
export function noEps(g: Grammar): Rules {
  const rules = rulesOf(g).map(([v, alts]): Rules[number] => [
    v,
    uniq(
      alts.flatMap((a) => {
        let all: string[][] = [[]]
        for (const s of a) all = all.flatMap((x) => (g.nullable.has(s) ? [[...x, s], x] : [[...x, s]]))
        return all.filter((x) => x.length && !(x.length === 1 && x[0] === v))
      }),
    ),
  ])
  // A variable that made only ε has no rule left: every right side that needs it goes too.
  let live = rules
  for (;;) {
    const dead = live.filter(([, a]) => !a.length).map(([v]) => v)
    if (!dead.length) break
    live = live.filter(([v]) => !dead.includes(v)).map(([v, a]) => [v, a.filter((r) => !r.some((s) => dead.includes(s)))])
  }
  if (!g.nullable.has(g.start)) return live
  if (!live.some(([v]) => v === g.start)) return [[g.start, [[]]]]
  const s0 = fresh(g.start, g.vars)
  return [[s0, [[g.start], []]], ...live]
}
export function noUnits(g: Grammar): Rules {
  const rules = rulesOf(g)
  const isUnit = (a: string[]) => a.length === 1 && g.vars.includes(a[0])
  return rules.map(([v]) => {
    const seen = [v]
    for (let i = 0; i < seen.length; i++) for (const a of rules.find(([x]) => x === seen[i])![1]) if (isUnit(a) && !seen.includes(a[0])) seen.push(a[0])
    return [v, uniq(seen.flatMap((x) => rules.find(([y]) => y === x)![1].filter((a) => !isUnit(a))))]
  })
}

/* ------------------------------------------------------- signs of ambiguity */

export type Sign = 'both ends' | 'left and right' | 'turns into itself'
/** A sign on a variable, with the rules that show it, and whether the variable is useful (else the sign proves nothing). */
export function signs(g: Grammar): { v: string; sign: Sign; rules: number[]; useful: boolean }[] {
  const live = new Set<string>()
  for (let more = true; more; ) {
    more = false
    for (const r of g.rules) if (!live.has(r.lhs) && r.rhs.every((s) => live.has(s) || !g.vars.includes(s))) more = !!live.add(r.lhs)
  }
  const seen = [g.start]
  for (let i = 0; i < seen.length; i++) for (const r of g.rules) if (r.lhs === seen[i] && r.rhs.every((s) => live.has(s) || !g.vars.includes(s))) for (const s of r.rhs) if (g.vars.includes(s) && !seen.includes(s)) seen.push(s)
  const out: ReturnType<typeof signs> = []
  for (const v of g.vars) {
    const mine = g.rules.map((r, i) => ({ ...r, n: i + 1 })).filter((r) => r.lhs === v)
    const useful = live.has(v) && seen.includes(v)
    const both = mine.filter((r) => r.rhs.length > 1 && r.rhs[0] === v && r.rhs[r.rhs.length - 1] === v)
    const l = mine.filter((r) => r.rhs.length > 1 && r.rhs[0] === v && !both.includes(r))
    const r = mine.filter((x) => x.rhs.length > 1 && x.rhs[x.rhs.length - 1] === v && !both.includes(x))
    if (both.length) out.push({ v, sign: 'both ends', rules: both.map((x) => x.n), useful })
    else if (l.length && r.length) out.push({ v, sign: 'left and right', rules: [l[0].n, r[0].n], useful })
    const self = mine.filter((x) => x.rhs.length === 1 && x.rhs[0] === v)
    if (self.length) out.push({ v, sign: 'turns into itself', rules: [self[0].n], useful })
  }
  return out
}
