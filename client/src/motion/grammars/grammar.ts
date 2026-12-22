/*
  Nexora Motion, grammars: the rules, with no drawing. Read a grammar, list its
  short strings, find parse trees and derivations, simplify it, bring it to
  Chomsky normal form and fill a CYK table. Node uses it too (the notes build
  and the tests), so it stays free of React and of the DOM.
*/

export const EPS = 'ε'

export interface Rule {
  lhs: string
  /** Symbols, left to right; [] is ε. A symbol that starts with a capital letter is a variable. */
  rhs: string[]
}
export interface Grammar {
  start: string
  rules: Rule[]
}

export const isVar = (s: string) => /^[A-Z]/.test(s)
export const rhsText = (rhs: string[]) => rhs.join('') || EPS
export const ruleText = (r: Rule) => `${r.lhs} → ${rhsText(r.rhs)}`
export const variables = (g: Grammar) => [...new Set(g.rules.map((r) => r.lhs))]
export const terminals = (g: Grammar) => [...new Set(g.rules.flatMap((r) => r.rhs.filter((s) => !isVar(s))))].sort()
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i])

/** Cut a word into symbols; `tokens` are terminals longer than one letter ("id"). */
export function symbols(text: string, tokens: string[] = []): string[] {
  const out: string[] = []
  for (let s = text; s; ) {
    const t = tokens.find((x) => s.startsWith(x)) ?? /^[A-Z][₀-₉]*/.exec(s)?.[0] ?? s[0]
    out.push(t)
    s = s.slice(t.length)
  }
  return out
}

/** Read "S -> aSb | ε" lines (→, -> or = between the sides). Throws a plain sentence when it cannot. */
export function parseGrammar(lines: string[], tokens: string[] = []): Grammar {
  const rules: Rule[] = []
  for (const line of lines) {
    if (!line.trim()) continue
    const sides = line.split(/→|->|=/)
    if (sides.length !== 2) throw new Error(`Write each line as S -> aSb | ε. This one is different: ${line.trim()}`)
    const lhs = sides[0].trim()
    if (!/^[A-Z][₀-₉]*$/.test(lhs)) throw new Error(`The left side must be one capital letter, not “${lhs}”.`)
    for (const alt of sides[1].split('|')) {
      const body = alt.replace(/\s/g, '').replace(/ε|epsilon|eps/g, '')
      if (!body && !/ε|eps/.test(alt)) throw new Error(`One choice for ${lhs} is empty. Write ε if you mean the empty string.`)
      const rhs = symbols(body, tokens)
      if (!rules.some((r) => r.lhs === lhs && same(r.rhs, rhs))) rules.push({ lhs, rhs })
    }
  }
  if (!rules.length) throw new Error('Write at least one rule.')
  const known = new Set(rules.map((r) => r.lhs))
  for (const r of rules) for (const s of r.rhs) if (isVar(s) && !known.has(s)) throw new Error(`${s} is used but has no rule.`)
  return { start: rules[0].lhs, rules }
}

/** Length of the shortest string each variable can make (Infinity when none). */
export function shortest(g: Grammar): Record<string, number> {
  const m: Record<string, number> = Object.fromEntries(variables(g).map((v) => [v, Infinity]))
  for (let k = 0; k <= g.rules.length; k++) for (const r of g.rules) m[r.lhs] = Math.min(m[r.lhs], r.rhs.reduce((n, s) => n + (isVar(s) ? m[s] : 1), 0))
  return m
}

/** Every string of at most n symbols (single letters only), by a fixed point. */
export function language(g: Grammar, n: number): Set<string> {
  // Kept by length, so a part only meets strings that still fit after it.
  const lang: Record<string, Set<string>[]> = Object.fromEntries(variables(g).map((v) => [v, Array.from({ length: n + 1 }, () => new Set<string>())]))
  for (let grew = true; grew; ) {
    grew = false
    for (const r of g.rules) {
      let part = new Set([''])
      for (const s of r.rhs) {
        const next = new Set<string>()
        for (const x of part) {
          if (!isVar(s)) {
            if (x.length < n) next.add(x + s)
          } else for (let k = 0; k <= n - x.length; k++) for (const y of lang[s][k]) next.add(x + y)
        }
        part = next
        if (!part.size) break
      }
      for (const w of part) if (!lang[r.lhs][w.length].has(w)) {
        lang[r.lhs][w.length].add(w)
        grew = true
      }
    }
  }
  return new Set((lang[g.start] ?? []).flatMap((x) => [...x]))
}

const byLength = (a: string, b: string) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0)

/** The shortest string (at most n symbols) that only one of the two grammars makes, or null. */
export function difference(a: Grammar, b: Grammar, n: number): { word: string; first: boolean } | null {
  const [x, y] = [language(a, n), language(b, n)]
  const word = [...[...x].filter((w) => !y.has(w)), ...[...y].filter((w) => !x.has(w))].sort(byLength)[0]
  return word === undefined ? null : { word, first: x.has(word) }
}

/* ── parse trees ─────────────────────────────────────────────────────── */

export interface Tree {
  /** Path from the root ("r", "r.0", "r.0.2"): the identity a node keeps while the tree grows. */
  id: string
  sym: string
  /** Children once the variable has been replaced; an ε leaf for an empty right side. */
  kids?: Tree[]
  rule?: Rule
}

type Bare = { rule: Rule; kids: (Bare | string)[] }

/**
 * Parse trees of a word, at most `limit`. A tree that uses a variable twice on the
 * same span is left out: such a grammar has a cycle and endless trees for one string.
 */
export function parses(g: Grammar, word: string[], limit = 100): Tree[] {
  const min = shortest(g)
  const memo = new Map<string, Bare[]>()
  const make = (v: string, i: number, j: number, open: string[]): Bare[] => {
    if (open.includes(v)) return []
    const key = `${v}|${i}|${j}|${open.join()}`
    const had = memo.get(key)
    if (had) return had
    const out: Bare[] = []
    const inside = [...open, v]
    for (const r of g.rules) {
      if (r.lhs !== v) continue
      const walk = (k: number, at: number, kids: (Bare | string)[]) => {
        if (out.length >= limit) return
        if (k === r.rhs.length) {
          if (at === j) out.push({ rule: r, kids })
          return
        }
        const s = r.rhs[k]
        if (!isVar(s)) {
          if (at < j && word[at] === s) walk(k + 1, at + 1, [...kids, s])
          return
        }
        const tail = r.rhs.slice(k + 1).reduce((n, x) => n + (isVar(x) ? min[x] : 1), 0)
        for (let end = k === r.rhs.length - 1 ? j : at + min[s]; end <= j - tail; end++) for (const t of make(s, at, end, at === i && end === j ? inside : [])) walk(k + 1, end, [...kids, t])
      }
      walk(0, i, [])
    }
    memo.set(key, out)
    return out
  }
  const dress = (b: Bare, id: string): Tree => ({ id, sym: b.rule.lhs, rule: b.rule, kids: b.kids.length ? b.kids.map((k, n) => (typeof k === 'string' ? { id: `${id}.${n}`, sym: k } : dress(k, `${id}.${n}`))) : [{ id: `${id}.0`, sym: EPS }] })
  return make(g.start, 0, word.length, []).map((b) => dress(b, 'r'))
}

export const leaves = (t: Tree): Tree[] => (t.kids ? t.kids.flatMap(leaves) : [t])
export const nodes = (t: Tree): Tree[] => [t, ...(t.kids ?? []).flatMap(nodes)]

/** The nodes of a tree in the order a leftmost (or rightmost) derivation replaces them. */
export function order(t: Tree, right = false): Tree[] {
  if (!t.kids) return []
  const kids = right ? [...t.kids].reverse() : t.kids
  return [t, ...kids.flatMap((k) => order(k, right))]
}

/** The first node (leftmost order) where two trees of one word use different rules or cut differently. */
export function parting(a: Tree, b: Tree): string | null {
  const width = (t: Tree) => leaves(t).filter((x) => x.sym !== EPS).length
  const go = (x: Tree, y: Tree): string | null => {
    if (!x.kids || !y.kids) return null
    if (x.kids.length !== y.kids.length || x.kids.some((k, i) => k.sym !== y.kids![i].sym || width(k) !== width(y.kids![i]))) return x.id
    for (let i = 0; i < x.kids.length; i++) {
      const at = go(x.kids[i], y.kids[i])
      if (at) return at
    }
    return null
  }
  return go(a, b)
}

/** The shortest word (at most n symbols) with two parse trees, or null. */
export function ambiguous(g: Grammar, n: number): string[] | null {
  // Words are rebuilt symbol by symbol, so tokens longer than a letter are not supported here.
  for (const w of [...language(g, n)].sort(byLength)) if (parses(g, [...w], 2).length > 1) return [...w]
  return null
}

/* ── searching for a derivation ──────────────────────────────────────── */

/** Why a sentential form can never become the word, or null while it still can. */
export function deadEnd(form: string[], word: string[], min: Record<string, number>): string | null {
  const k = form.findIndex(isVar)
  const head = k < 0 ? form : form.slice(0, k)
  if (head.some((s, i) => s !== word[i])) return head.length > word.length ? 'too long' : 'wrong symbol'
  if (form.reduce((n, s) => n + (isVar(s) ? min[s] : 1), 0) > word.length) return 'too long'
  if (k < 0 && head.length < word.length) return 'too short'
  return null
}

/** How far leftmost derivations get towards a word: the nodes to replace, in order, and what is still unread. */
export function furthest(g: Grammar, word: string[]): { tree: Tree; read: number; form: string[] } {
  const min = shortest(g)
  interface At {
    form: string[]
    path: Rule[]
  }
  const seen = new Set([g.start])
  let layer: At[] = [{ form: [g.start], path: [] }]
  let best = layer[0]
  let read = 0
  for (let n = 0; layer.length && n < 24; n++) {
    const next: At[] = []
    for (const at of layer) {
      const i = at.form.findIndex(isVar)
      if (i < 0) continue
      for (const r of g.rules) {
        if (r.lhs !== at.form[i]) continue
        const form = [...at.form.slice(0, i), ...r.rhs, ...at.form.slice(i + 1)]
        const key = form.join(' ')
        if (seen.has(key) || deadEnd(form, word, min)) continue
        seen.add(key)
        const x = { form, path: [...at.path, r] }
        next.push(x)
        const k = form.findIndex(isVar)
        const got = k < 0 ? form.length : k
        if (got > read) [best, read] = [x, got]
      }
    }
    layer = next
  }
  // Replay the choices as a tree with variables still open.
  const tree: Tree = { id: 'r', sym: g.start }
  for (const r of best.path) {
    const at = leaves(tree).find((t) => isVar(t.sym))!
    at.rule = r
    at.kids = r.rhs.length ? r.rhs.map((s, i) => ({ id: `${at.id}.${i}`, sym: s })) : [{ id: `${at.id}.0`, sym: EPS }]
  }
  return { tree, read, form: best.form }
}

export interface SearchRow {
  form: string[]
  depth: number
  parent: number
  rule?: Rule
  /** Why this branch stops, or null while it is alive. */
  dead: string | null
  done: boolean
}

/** Top-down search for a leftmost derivation: rows in the order they are met, first success ends it. */
export function search(g: Grammar, word: string[], cap = 60): { rows: SearchRow[]; opened: number[]; found: boolean; cut: boolean } {
  const min = shortest(g)
  const rows: SearchRow[] = [{ form: [g.start], depth: 0, parent: -1, dead: deadEnd([g.start], word, min), done: false }]
  const opened: number[] = []
  let cut = false
  const seen = new Set<string>()
  const go = (at: number): boolean => {
    const { form, depth } = rows[at]
    if (rows[at].dead) return false
    const key = form.join(' ')
    if (seen.has(key)) return false
    seen.add(key)
    const i = form.findIndex(isVar)
    opened.push(at)
    const kids: number[] = []
    for (const r of g.rules) {
      if (r.lhs !== form[i]) continue
      if (rows.length >= cap) {
        cut = true
        return false
      }
      const next = [...form.slice(0, i), ...r.rhs, ...form.slice(i + 1)]
      kids.push(rows.length)
      const dead = deadEnd(next, word, min)
      rows.push({ form: next, depth: depth + 1, parent: at, rule: r, dead, done: !dead && !next.some(isVar) })
    }
    if (kids.some((k) => rows[k].done)) return true
    return kids.some(go)
  }
  const found = go(0)
  return { rows, opened, found, cut }
}

/* ── simplifying ─────────────────────────────────────────────────────── */

const uniq = (rules: Rule[]) => rules.filter((r, i) => rules.findIndex((x) => x.lhs === r.lhs && same(x.rhs, r.rhs)) === i)
const rounds = (step: (cur: Set<string>) => string[]): Set<string>[] => {
  const out: Set<string>[] = []
  let cur = new Set<string>()
  for (;;) {
    const next = new Set([...cur, ...step(cur)])
    if (next.size === cur.size) return out
    out.push((cur = next))
  }
}
const last = (r: Set<string>[]) => r[r.length - 1] ?? new Set<string>()

/** Variables that can vanish, round by round. */
export const nullable = (g: Grammar) => rounds((cur) => g.rules.filter((r) => r.rhs.every((s) => cur.has(s))).map((r) => r.lhs))
/** Variables that can make a string of terminals, round by round. */
export const generating = (g: Grammar) => rounds((cur) => g.rules.filter((r) => r.rhs.every((s) => !isVar(s) || cur.has(s))).map((r) => r.lhs))
/** Variables a derivation from the start can meet, round by round. */
export const reachable = (g: Grammar) => rounds((cur) => [g.start, ...g.rules.filter((r) => cur.has(r.lhs)).flatMap((r) => r.rhs.filter(isVar))])

/** One right side with any set of its vanishing symbols left out (itself first; never ε, never A → A). */
export function versions(r: Rule, gone: Set<string>): string[][] {
  let out: string[][] = [[]]
  for (const s of r.rhs) out = out.flatMap((x) => (gone.has(s) ? [[...x, s], x] : [[...x, s]]))
  return out.filter((x, i) => x.length && !(x.length === 1 && x[0] === r.lhs) && out.findIndex((y) => same(x, y)) === i)
}
/** A variable left without rules makes nothing, so the right sides that mention it go too. */
function settled(g: Grammar): Grammar {
  const have = new Set(variables(g))
  const rules = g.rules.filter((r) => r.rhs.every((s) => !isVar(s) || have.has(s)))
  return rules.length === g.rules.length ? g : settled({ start: g.start, rules })
}
export function dropEpsilon(g: Grammar): Grammar {
  const gone = last(nullable(g))
  return settled({ start: g.start, rules: uniq(g.rules.flatMap((r) => versions(r, gone).map((rhs) => ({ lhs: r.lhs, rhs })))) })
}
export const isUnit = (r: Rule) => r.rhs.length === 1 && isVar(r.rhs[0])
/** Variables reached from v by unit rules alone, v first. */
export function unitReach(g: Grammar, v: string): string[] {
  const out = [v]
  for (const x of out) for (const r of g.rules) if (r.lhs === x && isUnit(r) && !out.includes(r.rhs[0])) out.push(r.rhs[0])
  return out
}
export function dropUnits(g: Grammar): Grammar {
  return settled({ start: g.start, rules: uniq(variables(g).flatMap((v) => unitReach(g, v).flatMap((w) => g.rules.filter((r) => r.lhs === w && !isUnit(r)).map((r) => ({ lhs: v, rhs: r.rhs }))))) })
}
export const keepOnly = (g: Grammar, vs: Set<string>): Grammar => ({ start: g.start, rules: g.rules.filter((r) => vs.has(r.lhs) && r.rhs.every((s) => !isVar(s) || vs.has(s))) })
export function dropUseless(g: Grammar): Grammar {
  const a = keepOnly(g, last(generating(g)))
  return keepOnly(a, last(reachable(a)))
}

/** A variable that can turn into itself and nothing more: then some string has endless trees. */
export function cycle(g: Grammar): string | null {
  const gone = last(nullable(g))
  const useful = new Set(variables(dropUseless(g)))
  const next = (v: string) => g.rules.filter((r) => r.lhs === v).flatMap((r) => r.rhs.filter((s, i) => useful.has(s) && r.rhs.every((x, j) => j === i || gone.has(x))))
  for (const v of useful) {
    const met: string[] = [...next(v)]
    for (const x of met) for (const y of next(x)) if (!met.includes(y)) met.push(y)
    if (met.includes(v)) return v
  }
  return null
}

const SUB = '₀₁₂₃₄₅₆₇₈₉'
export const subscript = (n: number) => [...String(n)].map((d) => SUB[+d]).join('')

/** A capital letter for a terminal ("a" → "A" when it is free, else T₁, T₂ …). */
function nameTerminals(g: Grammar): Map<string, string> {
  const taken = new Set(variables(g))
  const out = new Map<string, string>()
  let n = 0
  for (const t of terminals(g)) {
    // A rule that already gives exactly this terminal can be used again.
    const ready = variables(g).find((v) => v !== g.start && g.rules.filter((r) => r.lhs === v).length === 1 && g.rules.some((r) => r.lhs === v && same(r.rhs, [t])))
    const cap = t.toUpperCase()
    const name = ready ?? (/^[A-Z]$/.test(cap) && !taken.has(cap) ? cap : `T${subscript(++n)}`)
    taken.add(name)
    out.set(t, name)
  }
  return out
}
/** Step 1 of CNF: in right sides of two or more symbols, a variable stands for each terminal. */
export function liftTerminals(g: Grammar): Grammar {
  const name = nameTerminals(g)
  const used = new Set<string>()
  const rules = g.rules.map((r) => (r.rhs.length < 2 ? r : { lhs: r.lhs, rhs: r.rhs.map((s) => (isVar(s) ? s : (used.add(s), name.get(s)!))) }))
  return { start: g.start, rules: uniq([...rules, ...[...used].map((t) => ({ lhs: name.get(t)!, rhs: [t] }))]) }
}
/** Step 2 of CNF: a long right side is cut into pairs; equal tails share one new variable. */
export function cutLong(g: Grammar): Grammar {
  const tail = new Map<string, string>()
  const extra: Rule[] = []
  const name = (rest: string[]): string => {
    const key = rest.join(' ')
    const had = tail.get(key)
    if (had) return had
    const v = `X${subscript(tail.size + 1)}`
    tail.set(key, v)
    const rule: Rule = { lhs: v, rhs: rest }
    extra.push(rule)
    if (rest.length > 2) rule.rhs = [rest[0], name(rest.slice(1))]
    return v
  }
  const rules = g.rules.map((r) => (r.rhs.length > 2 ? { lhs: r.lhs, rhs: [r.rhs[0], name(r.rhs.slice(1))] } : r))
  return { start: g.start, rules: uniq([...rules, ...extra]) }
}
export const toCnf = (g: Grammar) => cutLong(liftTerminals(dropUseless(dropUnits(dropEpsilon(g)))))
export const cnfProblem = (g: Grammar): Rule | null => g.rules.find((r) => !((r.rhs.length === 2 && r.rhs.every(isVar)) || (r.rhs.length === 1 && !isVar(r.rhs[0])))) ?? null

/* ── CYK ─────────────────────────────────────────────────────────────── */

export interface Join {
  /** The first part ends at this place. */
  split: number
  left: string
  right: string
  head: string
}
export interface CykCell {
  i: number
  j: number
  vars: string[]
  joins: Join[]
}
/** Cells in filling order: length 1, then 2, … Each covers word[i..j]. The grammar must be in CNF. */
export function cyk(g: Grammar, word: string[]): CykCell[] {
  const cells: CykCell[] = []
  const at = (i: number, j: number) => cells.find((c) => c.i === i && c.j === j)!
  const names = variables(g)
  for (let len = 1; len <= word.length; len++)
    for (let i = 0; i + len <= word.length; i++) {
      const j = i + len - 1
      const joins: Join[] = []
      const heads = new Set<string>()
      for (const r of g.rules) if (len === 1 && r.rhs.length === 1 && r.rhs[0] === word[i]) heads.add(r.lhs)
      for (let k = i; k < j; k++) for (const r of g.rules) if (r.rhs.length === 2 && at(i, k).vars.includes(r.rhs[0]) && at(k + 1, j).vars.includes(r.rhs[1])) {
        joins.push({ split: k, left: r.rhs[0], right: r.rhs[1], head: r.lhs })
        heads.add(r.lhs)
      }
      cells.push({ i, j, vars: names.filter((v) => heads.has(v)), joins })
    }
  return cells
}
