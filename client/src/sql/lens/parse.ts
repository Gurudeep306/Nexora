/*
  The shape of a SELECT: its clauses, joins, set operations and WITH queries,
  each as a place in the text. It does not understand expressions: PostgreSQL
  itself evaluates every piece (trace.ts), so nothing here can be wrong about a
  value. A statement it cannot cut up gives null, and the figure is not offered.
*/
import { tokens, type Token } from './tokens.ts'

/** A piece of the statement: `text` without the keyword, `at` with it. */
export interface Piece {
  text: string
  at: [from: number, to: number]
}
export interface Item extends Piece {
  /** The expression without its name. */
  expr: string
  /** The name after AS. */
  alias?: string
}
export type JoinKind = 'first' | 'comma' | 'cross' | 'inner' | 'left' | 'right' | 'full'
export interface Source extends Piece {
  join: JoinKind
  natural?: boolean
  lateral?: boolean
  /** ON …, or USING (…), as written. */
  on?: string
  /** A plain table name, or a query in brackets, or something else (a function, VALUES). */
  is: 'table' | 'query' | 'other'
  /** The table's name or the inner query, without alias. */
  body: string
  /** Where the inner query stands in the statement. */
  inner?: number
  /** The name its columns go by. */
  name: string
  /** Column names given in the alias: AS t(a, b). */
  cols?: string
}
export interface Select {
  t: 'select'
  at: [number, number]
  distinct?: 'all' | { on: string }
  list: Item[]
  listAt: [number, number]
  from?: Piece & { items: Source[] }
  where?: Piece & { parts: string[] }
  group?: Piece & { items: string[]; sets?: boolean }
  having?: Piece
  window?: Piece
}
export interface SetOp {
  t: 'set'
  op: 'union' | 'intersect' | 'except'
  all: boolean
  at: [number, number]
  l: Body
  r: Body
}
export type Body = Select | SetOp | { t: 'values'; at: [number, number] } | { t: 'query'; q: Query; at: [number, number] }
export interface Cte {
  name: string
  cols?: string
  text: string
  /** Where its query begins in the statement. */
  start: number
  at: [number, number]
}
export interface Query {
  text: string
  recursive?: boolean
  ctes: Cte[]
  body: Body
  order?: Piece & { items: string[] }
  limit?: Piece
  offset?: Piece
}

class No extends Error {}
const no = (why: string): never => {
  throw new No(why)
}

/** Words that end a table's name: what follows is not its alias. */
const NOT_ALIAS = new Set(['on', 'using', 'join', 'inner', 'left', 'right', 'full', 'cross', 'natural', 'where', 'group', 'having', 'window', 'order', 'limit', 'offset', 'fetch', 'union', 'intersect', 'except', 'for', 'tablesample'])

class Reader {
  private readonly sql: string
  constructor(sql: string) {
    this.sql = sql
  }
  text = (ts: Token[]) => (ts.length ? this.sql.slice(ts[0].from, ts.at(-1)!.to) : '')
  span = (ts: Token[]): [number, number] => [ts[0].from, ts.at(-1)!.to]
  piece = (ts: Token[], skip: number): Piece => ({ text: this.text(ts.slice(skip)), at: this.span(ts) })

  /** The tokens inside a bracket pair that opens at index i of `ts`, and the index after its end. */
  inside(ts: Token[], i: number): [Token[], number] {
    const end = ts.findIndex((t, j) => j > i && t.k === ')' && t.depth === ts[i].depth)
    if (ts[i]?.k !== '(' || end < 0) no('a bracket is not closed')
    return [ts.slice(i + 1, end), end + 1]
  }

  /** Cut at every token for which `at` holds, on the outermost level. */
  split(ts: Token[], at: (t: Token, i: number) => boolean): Token[][] {
    const out: Token[][] = [[]]
    const d = this.level(ts)
    ts.forEach((t, i) => (t.depth === d && at(t, i) ? out.push([]) : out.at(-1)!.push(t)))
    return out
  }
  level = (ts: Token[]) => Math.min(...ts.map((t) => t.depth))
  commas = (ts: Token[]) => this.split(ts, (t) => t.k === ',')

  query(ts: Token[]): Query {
    if (!ts.length) no('nothing here')
    const q: Query = { text: this.text(ts), ctes: [], body: null as never }
    let i = 0
    const word = (k = i) => (ts[k]?.k === 'word' ? ts[k].v : '')
    if (word() === 'with') {
      i++
      if (word() === 'recursive') (q.recursive = true), i++
      for (;;) {
        const from = i
        const name = ts[i++]
        if (!name || !['word', 'quoted'].includes(name.k)) no('a WITH query needs a name')
        let cols: string | undefined
        if (ts[i]?.k === '(') {
          const [c, next] = this.inside(ts, i)
          cols = this.text(c)
          i = next
        }
        if (word() !== 'as') no('AS is missing')
        i++
        if (word() === 'not') i++
        if (word() === 'materialized') i++
        const [inner, next] = this.inside(ts, i)
        if (!['select', 'with', 'values'].includes(inner[0]?.v) && inner[0]?.k !== '(') no('this WITH query changes data')
        i = next
        if (word() === 'search' || word() === 'cycle') no('SEARCH and CYCLE are not shown')
        q.ctes.push({ name: this.text([name]), cols, text: this.text(inner), start: inner[0].from, at: this.span(ts.slice(from, i)) })
        if (ts[i]?.k !== ',') break
        i++
      }
    }
    // What belongs to the whole: ORDER BY, LIMIT, OFFSET, FETCH after the last SELECT.
    const rest = ts.slice(i)
    const d = this.level(rest)
    const tail = rest.findIndex((t, k) => t.depth === d && t.k === 'word' && ((t.v === 'order' && rest[k + 1]?.v === 'by') || t.v === 'limit' || t.v === 'offset' || t.v === 'fetch' || (t.v === 'for' && ['update', 'share', 'no', 'key'].includes(rest[k + 1]?.v))))
    q.body = this.body(tail < 0 ? rest : rest.slice(0, tail))
    if (tail >= 0) {
      const parts: Token[][] = []
      for (const [k, t] of rest.slice(tail).entries()) {
        const at = rest[tail + k + 1]?.v
        if (t.depth === d && t.k === 'word' && ((t.v === 'order' && at === 'by') || ['limit', 'offset', 'fetch', 'for'].includes(t.v))) parts.push([])
        parts.at(-1)!.push(t)
      }
      for (const p of parts) {
        if (p[0].v === 'order') q.order = { ...this.piece(p, 2), items: this.commas(p.slice(2)).map(this.text) }
        else if (p[0].v === 'limit' || p[0].v === 'fetch') q.limit = this.piece(p, 1)
        else if (p[0].v === 'offset') q.offset = this.piece(p, 1)
        else no('locking clauses are not shown')
      }
    }
    return q
  }

  body(ts: Token[]): Body {
    if (!ts.length) no('a SELECT is missing')
    const d = this.level(ts)
    const op = (names: string[]) => ts.findLastIndex((t, i) => t.depth === d && t.k === 'word' && names.includes(t.v) && i > 0)
    // UNION and EXCEPT bind weaker than INTERSECT, and all group from the left.
    let at = op(['union', 'except'])
    if (at < 0) at = op(['intersect'])
    if (at >= 0) {
      const next = ts[at + 1]?.v
      const skip = next === 'all' || next === 'distinct' ? 2 : 1
      return { t: 'set', op: ts[at].v as SetOp['op'], all: next === 'all', at: this.span(ts.slice(at, at + skip)), l: this.body(ts.slice(0, at)), r: this.body(ts.slice(at + skip)) }
    }
    if (ts[0].k === '(') {
      const [inner, next] = this.inside(ts, 0)
      if (next < ts.length) no('something follows the bracket')
      return { t: 'query', q: this.query(inner), at: this.span(ts) }
    }
    if (ts[0].v === 'values') return { t: 'values', at: this.span(ts) }
    if (ts[0].v !== 'select') no('only SELECT is shown step by step')
    return this.select(ts, d)
  }

  select(ts: Token[], d: number): Select {
    const starts = (t: Token, i: number) => {
      if (t.depth !== d || t.k !== 'word') return false
      if (t.v === 'from') return ts[i - 1]?.v !== 'distinct' || !['is', 'not'].includes(ts[i - 2]?.v)
      return ['where', 'having', 'window', 'into'].includes(t.v) || (t.v === 'group' && ts[i + 1]?.v === 'by')
    }
    const parts: Token[][] = [[]]
    ts.forEach((t, i) => (starts(t, i) ? parts.push([t]) : parts.at(-1)!.push(t)))
    const s: Select = { t: 'select', at: this.span(ts), list: [], listAt: this.span(parts[0]) }
    let list = parts[0].slice(1)
    if (list[0]?.v === 'all' && list[0].k === 'word') list = list.slice(1)
    if (list[0]?.v === 'distinct' && list[0].k === 'word') {
      s.distinct = 'all'
      list = list.slice(1)
      if (list[0]?.v === 'on') {
        const [on, next] = this.inside(list, 1)
        s.distinct = { on: this.text(on) }
        list = list.slice(next)
      }
    }
    if (list.length) s.list = this.commas(list).map((x) => this.item(x))
    for (const p of parts.slice(1)) {
      if (p.length < 2) no(`${p[0].v} is not finished`)
      if (p[0].v === 'from') s.from = { ...this.piece(p, 1), items: this.sources(p.slice(1)) }
      else if (p[0].v === 'where') s.where = { ...this.piece(p, 1), parts: this.ands(p.slice(1)) }
      else if (p[0].v === 'group') {
        const items = this.commas(p.slice(2))
        s.group = { ...this.piece(p, 2), items: items.map(this.text), sets: items.some((x) => x[1]?.k === '(' && ['rollup', 'cube'].includes(x[0].v)) || items.some((x) => x[0]?.v === 'grouping' && x[1]?.v === 'sets') || p[2]?.v === 'distinct' || undefined }
        if (p[2]?.v === 'all') no('GROUP BY ALL is not shown')
      } else if (p[0].v === 'having') s.having = this.piece(p, 1)
      else if (p[0].v === 'window') s.window = this.piece(p, 1)
      else no('SELECT INTO is not shown')
    }
    return s
  }

  /** One entry of the SELECT list: expression, and the name it is given. */
  item(ts: Token[]): Item {
    if (!ts.length) no('an entry of the SELECT list is empty')
    const base = this.piece(ts, 0)
    const last = ts.at(-1)!
    const before = ts.at(-2)
    if (ts.length > 2 && before!.k === 'word' && before!.v === 'as') return { ...base, expr: this.text(ts.slice(0, -2)), alias: this.text([last]) }
    // A name without AS: `count(*) n`. After an operator, a dot or a keyword the last word belongs to the expression.
    const named = ts.length > 1 && ['word', 'quoted'].includes(last.k) && last.v !== 'end' && last.v !== 'null' && last.v !== 'true' && last.v !== 'false' && before && ([')', ']', 'string', 'number', 'quoted'].includes(before.k) || (before.k === 'word' && !['and', 'or', 'not', 'is', 'in', 'like', 'ilike', 'between', 'from', 'over', 'collate', 'zone', 'time', 'at'].includes(before.v)))
    return named ? { ...base, expr: this.text(ts.slice(0, -1)), alias: this.text([last]) } : { ...base, expr: base.text }
  }

  /** The parts of a condition joined by AND: all must be true. One OR on the outer level, and it stays whole. */
  ands(ts: Token[]): string[] {
    const d = this.level(ts)
    if (ts.some((t) => t.depth === d && t.k === 'word' && t.v === 'or')) return [this.text(ts)]
    let between = false
    let cases = 0
    const parts = this.split(ts, (t) => {
      if (t.k !== 'word') return false
      if (t.v === 'case') cases++
      if (t.v === 'end') cases--
      if (t.v === 'between') between = true
      if (t.v !== 'and' || cases) return false
      if (between) return (between = false)
      return true
    })
    return parts.map(this.text)
  }

  sources(ts: Token[]): Source[] {
    const d = this.level(ts)
    const out: Source[] = []
    let i = 0
    let join: JoinKind = 'first'
    let natural = false
    let from = 0
    while (i < ts.length) {
      const src = this.source(ts, i, d)
      i = src.next
      const s: Source = { ...src.s, join, natural: natural || undefined }
      if (ts[i]?.k === 'word' && ts[i].depth === d && (ts[i].v === 'on' || ts[i].v === 'using')) {
        const start = i++
        let cases = 0
        while (i < ts.length && !(ts[i].depth === d && !cases && (ts[i].k === ',' || (ts[i].k === 'word' && ['join', 'inner', 'left', 'right', 'full', 'cross', 'natural'].includes(ts[i].v) && ts[i + 1]?.k !== '(')))) {
          if (ts[i].v === 'case') cases++
          if (ts[i].v === 'end') cases--
          i++
        }
        s.on = this.text(ts.slice(start, i))
      } else if (['inner', 'left', 'right', 'full'].includes(join) && !natural) no('a join has no ON: nested joins are not shown')
      s.at = this.span(ts.slice(from, i))
      s.text = this.text(ts.slice(from, i))
      out.push(s)
      if (i >= ts.length) break
      from = i
      natural = false
      if (ts[i].k === ',') {
        join = 'comma'
        i++
        continue
      }
      join = 'inner'
      for (; i < ts.length && ts[i].v !== 'join'; i++) {
        const w = ts[i].v
        if (w === 'natural') natural = true
        else if (w === 'left' || w === 'right' || w === 'full' || w === 'cross') join = w
        else if (w !== 'inner' && w !== 'outer') no(`“${this.text([ts[i]])}” is not expected in FROM`)
      }
      if (ts[i]?.v !== 'join') no('JOIN is missing')
      i++
    }
    return out
  }

  source(ts: Token[], i: number, d: number): { s: Omit<Source, 'join'>; next: number } {
    let lateral = false
    const start = i
    if (ts[i]?.v === 'lateral') (lateral = true), i++
    if (ts[i]?.v === 'only') i++
    if (!ts[i]) no('a table is missing')
    let is: Source['is']
    let body: string
    let name = ''
    let inner: number | undefined
    if (ts[i].k === '(') {
      const [q, next] = this.inside(ts, i)
      if (!['select', 'with', 'values'].includes(q[0]?.v) && !(q[0]?.k === '(' && ['select', 'with', 'values'].includes(q.find((t) => t.k !== '(')?.v ?? ''))) no('joins in brackets are not shown')
      ;[is, body, inner, i] = ['query', this.text(q), q[0].from, next]
    } else {
      const first = i
      while (ts[i] && (['word', 'quoted'].includes(ts[i].k) || ts[i].k === '.')) {
        i++
        if (ts[i]?.k !== '.' && ts[i - 1].k !== '.') break
      }
      if (i === first) no('a table is missing')
      name = this.text([ts[i - 1]])
      is = 'table'
      if (ts[i]?.k === '(') {
        is = 'other'
        i = this.inside(ts, i)[1]
        if (ts[i]?.v === 'with' && ts[i + 1]?.v === 'ordinality') i += 2
      }
      body = this.text(ts.slice(first, i))
    }
    let cols: string | undefined
    if (ts[i]?.v === 'as') i++
    if (ts[i] && ts[i].depth === d && ['word', 'quoted'].includes(ts[i].k) && !(ts[i].k === 'word' && NOT_ALIAS.has(ts[i].v))) {
      name = this.text([ts[i++]])
      if (ts[i]?.k === '(') {
        const [c, next] = this.inside(ts, i)
        cols = this.text(c)
        i = next
      }
    }
    if (!name) name = 'subquery'
    return { s: { text: '', at: this.span(ts.slice(start, i)), is, body, inner, name, cols, lateral: lateral || undefined }, next: i }
  }
}

export function parseQuery(sql: string): Query | { no: string } {
  const ts = tokens(sql).filter((t) => t.k !== ';')
  try {
    const q = new Reader(sql).query(ts)
    return q
  } catch (e) {
    if (e instanceof No) return { no: e.message }
    throw e
  }
}

/** Queries in brackets inside an expression, outermost only, with their place in `text`. */
export function subqueries(text: string): { text: string; from: number; to: number }[] {
  const ts = tokens(text)
  const out: { text: string; from: number; to: number }[] = []
  for (let i = 0; i < ts.length; i++) {
    if (ts[i].k !== '(' || !['select', 'with'].includes(ts[i + 1]?.v)) continue
    const end = ts.findIndex((t, j) => j > i && t.k === ')' && t.depth === ts[i].depth)
    if (end < 0) break
    out.push({ text: text.slice(ts[i + 1].from, ts[end - 1].to), from: ts[i].from, to: ts[end].to })
    i = end
  }
  return out
}

export interface Call {
  /** The whole call, with FILTER and OVER. */
  text: string
  name: string
  from: number
  to: number
  /** What stands in the brackets of OVER, or the name of a window. */
  over?: { spec?: string; name?: string }
}
/** Function calls whose name is in `names` or that have OVER; not those inside a subquery. */
export function calls(text: string, names: ReadonlySet<string>): Call[] {
  const ts = tokens(text)
  const subs = subqueries(text)
  const out: Call[] = []
  const close = (i: number) => ts.findIndex((t, j) => j > i && t.k === ')' && t.depth === ts[i].depth)
  for (let i = 0; i < ts.length - 1; i++) {
    if (ts[i].k !== 'word' || ts[i + 1].k !== '(' || subs.some((s) => ts[i].from >= s.from && ts[i].from < s.to)) continue
    let end = close(i + 1)
    if (end < 0) continue
    if (ts[end + 1]?.v === 'within' && ts[end + 2]?.v === 'group' && ts[end + 3]?.k === '(') end = close(end + 3)
    if (ts[end + 1]?.v === 'filter' && ts[end + 2]?.k === '(') end = close(end + 2)
    let over: Call['over']
    if (ts[end + 1]?.v === 'over') {
      if (ts[end + 2]?.k === '(') {
        const last = close(end + 2)
        over = { spec: last > end + 3 ? text.slice(ts[end + 3].from, ts[last - 1].to) : '' }
        end = last
      } else if (ts[end + 2]) (over = { name: ts[end + 2].v }), (end += 2)
    }
    if (over || names.has(ts[i].v)) {
      out.push({ text: text.slice(ts[i].from, ts[end].to), name: ts[i].v, from: ts[i].from, to: ts[end].to, over })
      i = end
    }
  }
  return out
}

/** The parts of OVER (…). */
export function windowSpec(spec: string): { partition: string[]; order: string[]; frame?: string; base?: string } {
  const ts = tokens(spec)
  const d = ts.length ? Math.min(...ts.map((t) => t.depth)) : 0
  const text = (a: Token[]) => (a.length ? spec.slice(a[0].from, a.at(-1)!.to) : '')
  const list = (a: Token[]) => {
    const out: Token[][] = [[]]
    for (const t of a) if (t.k === ',' && t.depth === d) out.push([])
      else out.at(-1)!.push(t)
    return out.filter((x) => x.length).map(text)
  }
  const at = (w: string[]) => ts.findIndex((t) => t.depth === d && t.k === 'word' && w.includes(t.v))
  const [p, o, f] = [at(['partition']), at(['order']), at(['rows', 'range', 'groups'])]
  const stop = (from: number, ...ends: number[]) => Math.min(ts.length, ...ends.filter((e) => e > from))
  const first = Math.min(ts.length, ...[p, o, f].filter((x) => x >= 0))
  return {
    base: first > 0 ? ts[0].v : undefined,
    partition: p < 0 ? [] : list(ts.slice(p + 2, stop(p, o, f))),
    order: o < 0 ? [] : list(ts.slice(o + 2, stop(o, f))),
    frame: f < 0 ? undefined : text(ts.slice(f)),
  }
}
