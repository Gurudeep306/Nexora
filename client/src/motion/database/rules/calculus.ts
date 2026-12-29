/*
  Relational calculus, worked out: a query is read, its variables are bound to rows (tuple calculus) or to values (domain calculus), and
  every row for which the formula is true is an answer. The figures of chapter 5 ask here, so no result is typed by hand. The same text is
  read by the Python side, content/gate-notes/_checks/dbms/_lib_rc.py, which simply tries every value; tests/database-queries.test.js
  compares the two.

    { s.name | s ∈ student ∧ ∃e ∈ enrolled (e.roll = s.roll ∧ e.marks > 90) }          tuple calculus
    { t | t ∈ r ∧ ¬(t ∈ s) }     { e.name | employee(e) ∧ ∀x (¬employee(x) ∨ x.boss ≠ e.name) }     { t | ∃u ∈ r (t.A = u.A) }
    { ⟨n⟩ | ∃r, m (⟨r, n⟩ ∈ student ∧ ⟨r, 107, m⟩ ∈ took ∧ m > 90) }                    domain calculus

  Words do as well as signs: exists, forall, in, and, or, not, implies. A query is not tied to the values that stand in the tables:
  `world` adds values from outside, and an answer that uses one of them shows that the query is not safe.
*/
import type { Database, Value } from './algebra.ts'

export type Term = { col: string } | { value: Value }
export type Compare = '=' | '≠' | '<' | '≤' | '>' | '≥'
export type Formula =
  | { op: '∧' | '∨' | '⇒'; a: Formula; b: Formula }
  | { op: '¬'; a: Formula }
  /** `over`: ∃e ∈ enrolled. Every variable has its own name in the whole query. */
  | { op: '∃' | '∀'; v: string; over?: string; a: Formula }
  /** Tuple calculus: a variable is a row of a table. */
  | { op: '∈'; v: string; rel: string }
  /** Domain calculus: these values are a row of a table. */
  | { op: '⟨⟩'; args: Term[]; rel: string }
  | { op: Compare; x: Term; y: Term }
export interface Query {
  lang: 'tuple' | 'domain'
  /** "s.name", "t" (a whole row) or a domain variable. */
  head: string[]
  f: Formula
}

/* ------------------------------------------------------------- the text */

const WORDS: Record<string, string> = { exists: '∃', forall: '∀', in: '∈', notin: '∉', and: '∧', or: '∨', not: '¬', implies: '⇒' }
const SAME: Record<string, string> = { '<>': '≠', '!=': '≠', '<=': '≤', '>=': '≥', '=>': '⇒', '→': '⇒', ':': '|' }
const SIGN = /\s*(?:('[^']*')|(\d+(?:\.\d+)?)|([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)|(<>|!=|<=|>=|=>|[{}|:⟨⟩∈∉∃∀∧∨¬⇒→()[\],=≠<≤>≥]))/y
const COMPARE = ['=', '≠', '<', '≤', '>', '≥']

/** Reads a query; an Error says in a plain sentence what is wrong. */
export function parse(text: string): Query {
  const ts: { t: 'text' | 'number' | 'name' | 'sign'; v: string }[] = []
  SIGN.lastIndex = 0
  while (text.slice(SIGN.lastIndex).trim()) {
    const at = SIGN.lastIndex
    const m = SIGN.exec(text)
    if (!m) throw new Error(`I cannot read “${text.slice(at, at + 12).trim()}”.`)
    if (m[1] !== undefined) ts.push({ t: 'text', v: m[1].slice(1, -1) })
    else if (m[2] !== undefined) ts.push({ t: 'number', v: m[2] })
    else if (m[3] !== undefined) ts.push(Object.hasOwn(WORDS, m[3].toLowerCase()) ? { t: 'sign', v: WORDS[m[3].toLowerCase()] } : { t: 'name', v: m[3] })
    else ts.push({ t: 'sign', v: SAME[m[4]] ?? m[4] })
  }
  if (!ts.length) throw new Error('Write a query, for example { s.name | s ∈ student }.')
  let i = 0
  const is = (v: string) => ts[i]?.t === 'sign' && ts[i].v === v
  const take = (v: string) => (is(v) ? (i++, true) : false)
  const before = () => (ts[i] ? ` before “${ts[i].v}”` : ' at the end')
  const need = (v: string) => { if (!take(v)) throw new Error(`A “${v}” is missing${before()}.`) }
  const name = (what: string) => {
    if (ts[i]?.t !== 'name') throw new Error(`${what} is missing${before()}.`)
    return ts[i++].v
  }
  const plain = (what: string) => {
    const n = name(what)
    if (n.includes('.')) throw new Error(`${what} has no dot: ${n}.`)
    return n
  }
  // Two variables of one name are kept apart: the inner one gets a prime.
  const used = new Set<string>()
  const scope: [string, string][] = []
  const known = (n: string) => scope.findLast(([x]) => x === n)?.[1] ?? n
  const ref = (n: string) => { const [v, c] = n.split('.'); return c ? `${known(v)}.${c}` : known(v) }
  const term = (): Term => {
    const t = ts[i]
    if (t?.t === 'text') { i++; return { value: t.v } }
    if (t?.t === 'number') { i++; return { value: Number(t.v) } }
    const n = name('A variable or a value')
    if (take('[')) {
      const c = plain('A column')
      need(']')
      return { col: ref(`${n}.${c}`) }
    }
    return { col: ref(n) }
  }
  const terms = (close: string) => {
    const out = [term()]
    while (take(',')) out.push(term())
    need(close)
    return out
  }
  const formula = (): Formula => {
    const a = either()
    return take('⇒') ? { op: '⇒', a, b: formula() } : a
  }
  const either = (): Formula => {
    let a = both()
    while (take('∨')) a = { op: '∨', a, b: both() }
    return a
  }
  const both = (): Formula => {
    let a = one()
    while (take('∧')) a = { op: '∧', a, b: one() }
    return a
  }
  const one = (): Formula => {
    if (take('¬')) return { op: '¬', a: one() }
    if (is('∃') || is('∀')) {
      const op = ts[i++].v as '∃' | '∀'
      const vs: { v: string; over?: string; out?: string }[] = []
      const start = scope.length
      do {
        const n = plain('A variable')
        let v = n
        while (used.has(v)) v += '′'
        used.add(v)
        const x: (typeof vs)[number] = { v }
        if (take('∈')) x.over = plain('A table')
        else if (take('∉')) x.out = plain('A table')
        scope.push([n, v])
        vs.push(x)
      } while (take(','))
      const a = is('(') || is('[') || is('∃') || is('∀') || is('¬') ? one() : both()
      scope.length = start
      return vs.reduceRight<Formula>((f, x) => ({
        op, v: x.v, over: x.over,
        a: x.out ? { op: op === '∃' ? '∧' : '⇒', a: { op: '¬', a: { op: '∈', v: x.v, rel: x.out } }, b: f } : f,
      }), a)
    }
    if (take('(') || take('[')) {
      const close = ts[i - 1].v === '(' ? ')' : ']'
      const f = formula()
      need(close)
      return f
    }
    if (take('⟨')) {
      const args = terms('⟩')
      const no = take('∉')
      if (!no) need('∈')
      const f: Formula = { op: '⟨⟩', args, rel: plain('A table') }
      return no ? { op: '¬', a: f } : f
    }
    if (ts[i]?.t === 'name' && ts[i + 1]?.t === 'sign' && ts[i + 1].v === '(') {
      const rel = plain('A table')
      i++
      const args = terms(')')
      const [x] = args
      return args.length === 1 && 'col' in x && lang !== 'domain' ? { op: '∈', v: x.col, rel } : { op: '⟨⟩', args, rel }
    }
    const x = term()
    if (is('∈') || is('∉')) {
      if (!('col' in x) || x.col.includes('.')) throw new Error('Only a variable or ⟨…⟩ can be in a table.')
      const no = ts[i++].v === '∉'
      const f: Formula = lang === 'domain' ? { op: '⟨⟩', args: [x], rel: plain('A table') } : { op: '∈', v: x.col, rel: plain('A table') }
      return no ? { op: '¬', a: f } : f
    }
    if (!COMPARE.includes(ts[i]?.v)) throw new Error(`A comparison is missing${before()}.`)
    return { op: ts[i++].v as Compare, x, y: term() }
  }
  need('{')
  const pointed = take('⟨')
  const lang = pointed || !text.includes('.') && !/\[/.test(text) && /⟨|,/.test(text) ? 'domain' : 'tuple'
  const head = [name('What to show')]
  if (take('[')) { head[0] += `.${plain('A column')}`; need(']') }
  while (take(',')) head.push(name('What to show'))
  if (pointed) need('⟩')
  head.forEach((h) => used.add(h.split('.')[0]))
  need('|')
  const f = formula()
  need('}')
  if (ts[i]) throw new Error(`“${ts[i].v}” stands behind the end of the query.`)
  return { lang, head, f }
}

/* ------------------------------------------------------- back to signs */

const text = (v: Value) => (typeof v === 'string' ? `'${v}'` : String(v))
export const termText = (t: Term) => ('col' in t ? t.col : text(t.value))
/** A formula in signs. `inner`: with brackets around ∧, ∨ and ⇒. */
export function show(f: Formula, inner = false): string {
  switch (f.op) {
    case '∧': case '∨': case '⇒': {
      const side = (g: Formula) => show(g, g.op !== f.op || f.op === '⇒')
      const s = `${side(f.a)} ${f.op} ${side(f.b)}`
      return inner ? `(${s})` : s
    }
    case '¬': return f.a.op === '∈' ? `${f.a.v} ∉ ${f.a.rel}` : `¬${f.a.op === '⟨⟩' ? show(f.a) : `(${show(f.a)})`}`
    case '∃': case '∀': return `${f.op}${f.v}${f.over ? ` ∈ ${f.over}` : ''} (${show(f.a)})`
    case '∈': return `${f.v} ∈ ${f.rel}`
    case '⟨⟩': return `⟨${f.args.map(termText).join(', ')}⟩ ∈ ${f.rel}`
    default: return `${termText(f.x)} ${f.op} ${termText(f.y)}`
  }
}
export const showQuery = (q: Query) => `{ ${q.lang === 'domain' ? `⟨${q.head.join(', ')}⟩` : q.head.join(', ')} | ${show(q.f)} }`

/* ----------------------------------------------------------- evaluation */

/** The value of each "s.name" (tuple calculus) and of each domain variable. */
export type Env = ReadonlyMap<string, Value>
const NOT: Record<Compare, Compare> = { '=': '≠', '≠': '=', '<': '≥', '≥': '<', '>': '≤', '≤': '>' }
/** The opposite of a formula, with ¬ only in front of tables. */
export function opposite(f: Formula): Formula {
  switch (f.op) {
    case '∧': return { op: '∨', a: opposite(f.a), b: opposite(f.b) }
    case '∨': return { op: '∧', a: opposite(f.a), b: opposite(f.b) }
    case '⇒': return { op: '∧', a: f.a, b: opposite(f.b) }
    case '¬': return f.a
    case '∃': case '∀': return { ...f, op: f.op === '∃' ? '∀' : '∃', a: opposite(f.a) }
    case '∈': case '⟨⟩': return { op: '¬', a: f }
    default: return { ...f, op: NOT[f.op] }
  }
}
export function compare(op: Compare, x: Value, y: Value): boolean {
  if (x === null || y === null) return false
  if (op === '=' || op === '≠') return (x === y) === (op === '=')
  // Numbers stand before texts, so that ¬(x < y) is x ≥ y for any two values.
  if (typeof x !== typeof y) return (typeof x === 'number') === (op === '<' || op === '≤')
  return op === '<' ? x < y : op === '≤' ? x <= y : op === '>' ? x > y : x >= y
}

/** A database, and the values that a variable may have when nothing ties it to a table. */
export interface World { db: Database; values: Value[]; outside: Value[] }
const constants = (f: Formula): Value[] => {
  if (f.op === '∧' || f.op === '∨' || f.op === '⇒') return [...constants(f.a), ...constants(f.b)]
  if (f.op === '¬' || f.op === '∃' || f.op === '∀') return constants(f.a)
  if (f.op === '∈') return []
  return (f.op === '⟨⟩' ? f.args : 'x' in f ? [f.x, f.y] : []).flatMap((t) => ('value' in t ? [t.value] : []))
}
/** The values of the tables and of the query, and some that stand in neither. */
export function world(db: Database, q: Query, outside: Value[] = []): World {
  const own = [...Object.values(db).flatMap((t) => t.rows.flatMap((r) => r.cells)), ...constants(q.f)].filter((v): v is string | number => v !== null)
  return { db, values: [...new Set<Value>([...own, ...outside])], outside: outside.filter((v) => v !== null && !own.includes(v)) }
}
const table = (db: Database, name: string) => {
  if (!Object.hasOwn(db, name)) throw new Error(`There is no table ${name}. The tables are ${Object.keys(db).join(', ')}.`)
  return db[name]
}

/** The values that a formula reads from outside itself. */
function reads(f: Formula, db: Database): string[] {
  switch (f.op) {
    case '∧': case '∨': case '⇒': return [...reads(f.a, db), ...reads(f.b, db)]
    case '¬': return reads(f.a, db)
    case '∃': case '∀': return reads(f.a, db).filter((k) => k !== f.v && !k.startsWith(`${f.v}.`))
    case '∈': return table(db, f.rel).cols.map((c) => `${f.v}.${c.name}`)
    case '⟨⟩': return f.args.flatMap((t) => ('col' in t ? [t.col] : []))
    default: return [f.x, f.y].flatMap((t) => ('col' in t ? [t.col] : []))
  }
}
/** The values under which a table has this row, when they agree with those that are known already. NULL agrees with NULL only for a `whole` row. */
function* rows(terms: Term[], rel: string, env: Env, w: World, whole = false): Generator<Env> {
  const t = table(w.db, rel)
  if (terms.length !== t.cols.length) throw new Error(`${rel} has ${t.cols.length} columns, and ⟨…⟩ has ${terms.length}.`)
  for (const r of t.rows) {
    const next = new Map(env)
    if (terms.every((x, i) => {
      if ('value' in x) return x.value === r.cells[i]
      if (next.has(x.col)) return next.get(x.col) === r.cells[i] && (whole || r.cells[i] !== null)
      next.set(x.col, r.cells[i])
      return true
    })) yield next
  }
}
const rowTerms = (v: string, rel: string, db: Database): Term[] => table(db, rel).cols.map((c) => ({ col: `${v}.${c.name}` }))
const inside = (f: Extract<Formula, { op: '∃' | '∀' }>): Formula => (f.over ? { op: f.op === '∃' ? '∧' : '⇒', a: { op: '∈', v: f.v, rel: f.over }, b: f.a } : f.a)

/** Every way to give the values that are still open so that all these formulas are true. */
function* solve(all: Formula[], env: Env, w: World): Generator<Env> {
  const flat = (f: Formula): Formula[] => (f.op === '∧' ? [...flat(f.a), ...flat(f.b)] : f.op === '¬' && f.a.op !== '∈' && f.a.op !== '⟨⟩' ? flat(opposite(f.a)) : [f])
  const fs = all.flatMap(flat)
  if (!fs.length) { yield env; return }
  const rest = (i: number) => fs.filter((_, k) => k !== i)
  const open = fs.map((f) => reads(f, w.db).filter((k) => !env.has(k)))
  const ready = open.findIndex((o) => !o.length)
  if (ready >= 0) {
    if (test(fs[ready], env, w)) yield* solve(rest(ready), env, w)
    return
  }
  const from = fs.findIndex((f) => f.op === '∈' || f.op === '⟨⟩')
  if (from >= 0) {
    const f = fs[from] as Extract<Formula, { op: '∈' | '⟨⟩' }>
    for (const next of rows(f.op === '∈' ? rowTerms(f.v, f.rel, w.db) : f.args, f.rel, env, w, f.op === '∈')) yield* solve(rest(from), next, w)
    return
  }
  const known = (t: Term) => 'value' in t || env.has(t.col)
  const val = (t: Term) => ('value' in t ? t.value : env.get(t.col)!)
  const tie = fs.findIndex((f) => f.op === '=' && (known(f.x) || known(f.y)))
  if (tie >= 0) {
    const f = fs[tie] as { x: Term; y: Term }
    const [a, b] = known(f.x) ? [f.x, f.y] : [f.y, f.x]
    if (val(a) !== null) yield* solve(rest(tie), new Map(env).set((b as { col: string }).col, val(a)), w)
    return
  }
  const some = fs.findIndex((f) => f.op === '∃')
  if (some >= 0) {
    yield* solve([inside(fs[some] as Extract<Formula, { op: '∃' }>), ...rest(some)], env, w)
    return
  }
  const fork = fs.findIndex((f) => f.op === '∨' || f.op === '⇒')
  if (fork >= 0) {
    const f = fs[fork] as { op: string; a: Formula; b: Formula }
    for (const side of [f.op === '⇒' ? opposite(f.a) : f.a, f.b]) yield* solve([side, ...rest(fork)], env, w)
    return
  }
  // Nothing ties this value to a table: it may be anything.
  const key = open.flat()[0]
  for (const v of w.values) yield* solve(fs, new Map(env).set(key, v), w)
}
const any = (g: Generator<Env>) => !g.next().done

/** Is the formula true for these values? All that it reads must be known. */
export function test(f: Formula, env: Env, w: World): boolean {
  switch (f.op) {
    case '∧': return test(f.a, env, w) && test(f.b, env, w)
    case '∨': return test(f.a, env, w) || test(f.b, env, w)
    case '⇒': return test(opposite(f.a), env, w) || test(f.b, env, w)
    case '¬': return f.a.op === '∈' || f.a.op === '⟨⟩' ? !test(f.a, env, w) : test(opposite(f.a), env, w)
    case '∃': return any(solve([inside(f)], env, w))
    case '∀': return !any(solve([opposite(inside(f))], env, w))
    case '∈': return any(rows(rowTerms(f.v, f.rel, w.db), f.rel, env, w, true))
    case '⟨⟩': return any(rows(f.args, f.rel, env, w))
    default: {
      const val = (t: Term) => ('value' in t ? t.value : env.get(t.col)!)
      return compare(f.op, val(f.x), val(f.y))
    }
  }
}

/** The tables that a tuple variable is said to be in, and the columns that are read of it. */
function about(f: Formula, v: string): { rels: string[]; cols: string[] } {
  switch (f.op) {
    case '∧': case '∨': case '⇒': {
      const [a, b] = [about(f.a, v), about(f.b, v)]
      return { rels: [...a.rels, ...b.rels], cols: [...a.cols, ...b.cols] }
    }
    case '¬': return about(f.a, v)
    case '∃': case '∀': { const x = about(f.a, v); return f.v === v && f.over ? { ...x, rels: [f.over, ...x.rels] } : x }
    case '∈': return { rels: f.v === v ? [f.rel] : [], cols: [] }
    case '⟨⟩': return { rels: [], cols: [] }
    default: return { rels: [], cols: [f.x, f.y].flatMap((t) => ('col' in t && t.col.startsWith(`${v}.`) ? [t.col.slice(v.length + 1)] : [])) }
  }
}
/** Every variable with its own ∃ or ∀. */
export const variables = (f: Formula): Extract<Formula, { op: '∃' | '∀' }>[] => ('b' in f ? [...variables(f.a), ...variables(f.b)] : f.op === '∃' || f.op === '∀' ? [f, ...variables(f.a)] : f.op === '¬' ? variables(f.a) : [])

/** Says in a sentence what makes a query meaningless: a column that is not there, a variable without a quantifier. */
export function check(q: Query, db: Database) {
  const bound = variables(q.f).map((x) => x.v)
  const free = [...new Set(q.head.map((h) => h.split('.')[0]))]
  for (const v of [...free, ...bound]) {
    const { rels, cols } = about(q.f, v)
    if (q.lang === 'tuple') for (const r of rels) for (const c of [...cols, ...q.head.flatMap((h) => (h.startsWith(`${v}.`) ? [h.slice(v.length + 1)] : []))]) if (!table(db, r).cols.some((x) => x.name === c)) throw new Error(`${v} is a row of ${r}, and ${r} has no column ${c}.`)
  }
  for (const k of reads(q.f, db)) if (!free.includes(k.split('.')[0])) throw new Error(`${k.split('.')[0]} has no ∃ or ∀, and it does not stand in front of the bar.`)
  if (q.lang === 'domain') for (const h of q.head) if (!reads(q.f, db).includes(h)) throw new Error(`Nothing is said about ${h} behind the bar.`)
}

export interface Answer { cols: string[]; rows: Value[][] }
/** The answer, each row once. With values from outside (`world`), an answer that uses them shows that the query is not safe. */
export function answer(q: Query, w: World): Answer {
  check(q, w.db)
  const keys = q.head.flatMap((h) => {
    if (q.lang === 'domain' || h.includes('.')) return [h]
    const { rels, cols } = about(q.f, h)
    const mine = rels.length ? table(w.db, rels[0]).cols.map((c) => c.name) : [...new Set(cols)]
    if (!mine.length) throw new Error(`Nothing is said about ${h} behind the bar.`)
    return mine.map((c) => `${h}.${c}`)
  })
  const seen = new Map<string, Value[]>()
  const put = (env: Env, i: number) => {
    const k = keys.slice(i).findIndex((x) => !env.has(x))
    if (k >= 0) { for (const v of w.values) put(new Map(env).set(keys[i + k], v), i + k + 1); return }
    const cells = keys.map((x) => env.get(x)!)
    seen.set(JSON.stringify(cells), cells)
  }
  for (const env of solve([q.f], new Map(), w)) put(env, 0)
  return { cols: keys.map((k) => k.split('.').at(-1)!), rows: [...seen.values()] }
}
/** The answers that use a value which stands in no table and not in the query. */
export const wild = (a: Answer, w: World) => a.rows.filter((r) => r.some((v) => w.outside.includes(v)))

/** Rows of the tables that show why a formula is true or false: witnesses, counterexamples. */
export interface Proof { v: string; rel: string; row: string; role: 'witness' | 'counterexample' | 'checked' }
export function proof(f: Formula, env: Env, w: World): Proof[] {
  if (f.op === '∧' || f.op === '∨') {
    const yes = test(f, env, w)
    const parts = [f.a, f.b].filter((g) => test(g, env, w) === yes)
    return f.op === '∧' && yes ? parts.flatMap((g) => proof(g, env, w)) : proof(parts[0], env, w)
  }
  if (f.op === '⇒') return test(f.a, env, w) ? proof(f.b, env, w) : []
  if (f.op === '¬') return proof(f.a, env, w)
  if (f.op !== '∃' && f.op !== '∀') return []
  const rel = f.over ?? about(f.a, f.v).rels[0]
  if (!rel) return []
  const t = table(w.db, rel)
  const on = t.rows.map((r) => ({ r, e: new Map([...env, ...t.cols.map((c, i): [string, Value] => [`${f.v}.${c.name}`, r.cells[i]])]) }))
  const want = f.op === '∃'
  const hit = on.find(({ e }) => test(f.a, e, w) === want)
  if (hit) return [{ v: f.v, rel, row: hit.r.id, role: want ? 'witness' : 'counterexample' }, ...proof(f.a, hit.e, w)]
  return on.flatMap(({ r, e }) => [{ v: f.v, rel, row: r.id, role: 'checked' as const }, ...(want ? [] : proof(f.a, e, w))])
}
