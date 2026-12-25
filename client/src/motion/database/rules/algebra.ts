/*
  Relational algebra, worked out: an expression is read, evaluated operator by operator, and every row of a result says which rows it
  comes out of. Every figure of chapter 4 asks here, so no result is typed by hand. The same text is read by the Python side,
  content/gate-notes/_checks/dbms/_lib_ra.py, which works from the definitions; tests/database-queries.test.js compares the two.

    σ[year = 2 ∧ cgpa > 8](student)        π[name, dept_id](student)        ρ[s](student)   ρ[s(a, b)](r)   ρ[roll → sid](student)
    r × s   r ⋈ s   r ⋈[r.a < s.b] s   r ⟕ s   r ⟖ s   r ⟗ s   r ⋉ s   r ▷ s   r ÷ s   r ∪ s   r ∩ s   r − s
    γ[dept_id; count(*) → n, avg(cgpa) → mean](student)        δ(r)   (bags)

  Words do as well as signs: select[…](…), project, rename, group, x, join, left join, right join, full join, divide, union, intersect, minus.
*/
export type Value = string | number | null
export interface Col { name: string; /** The relation it belongs to: s in s.roll. */ of?: string }
export interface Tuple {
  id: string
  cells: Value[]
  /** The rows it comes out of: 0 for the first input, 1 for the second. */
  from: [side: 0 | 1, id: string][]
}
export interface Rel { cols: Col[]; rows: Tuple[] }
export type Database = Record<string, Rel>

/* ------------------------------------------------------------- the text */

export type Operand = { col: string } | { value: Value }
export type Cond =
  | { op: 'and'; a: Cond; b: Cond }
  | { op: 'or'; a: Cond; b: Cond }
  | { op: 'not'; a: Cond }
  | { op: 'is null'; x: Operand }
  | { op: '='; x: Operand; y: Operand }
  | { op: Exclude<Compare, '='>; x: Operand; y: Operand }
export type Compare = '=' | '≠' | '<' | '≤' | '>' | '≥'
export type Binary = '×' | '⋈' | '⟕' | '⟖' | '⟗' | '⋉' | '▷' | '÷' | '∪' | '∩' | '−'
export interface Agg { fn: 'count' | 'sum' | 'avg' | 'min' | 'max'; col: string; as: string }
export type Expr =
  | { op: 'table'; name: string }
  | { op: 'σ'; cond: Cond; of: Expr }
  | { op: 'π'; cols: string[]; of: Expr }
  | { op: 'ρ'; name?: string; cols?: string[]; swaps?: [string, string][]; of: Expr }
  | { op: 'γ'; by: string[]; aggs: Agg[]; of: Expr }
  | { op: 'δ'; of: Expr }
  | { op: Binary; on?: Cond; a: Expr; b: Expr }
export const isUnary = (e: Expr): e is Extract<Expr, { of: Expr }> => 'of' in e
export const kids = (e: Expr): Expr[] => (e.op === 'table' ? [] : isUnary(e) ? [e.of] : [(e as { a: Expr }).a, (e as { b: Expr }).b])

const WORDS: Record<string, string> = {
  select: 'σ', project: 'π', rename: 'ρ', group: 'γ', distinct: 'δ', join: '⋈', x: '×', times: '×', divide: '÷', union: '∪', intersect: '∩', minus: '−',
  semijoin: '⋉', antijoin: '▷', and: '∧', or: '∨', not: '¬',
}
const SAME: Record<string, string> = { '-': '−', '/': '÷', '<>': '≠', '!=': '≠', '<=': '≤', '>=': '≥', '->': '→', '*': '*' }
const SIGN = /\s*(?:('[^']*')|(\d+(?:\.\d+)?)|([A-Za-z_][\w#]*(?:\.[A-Za-z_][\w#]*)?)|(->|<>|!=|<=|>=|[σπργδ×⋈⟕⟖⟗⋉▷÷∪∩−\-/=≠<≤>≥∧∨¬→()[\],;*]))/y

interface Token { t: 'text' | 'number' | 'name' | 'sign'; v: string }
function tokens(s: string): Token[] {
  const out: Token[] = []
  SIGN.lastIndex = 0
  while (SIGN.lastIndex < s.length) {
    if (!s.slice(SIGN.lastIndex).trim()) break
    const at = SIGN.lastIndex
    const m = SIGN.exec(s)
    if (!m) throw new Error(`I cannot read “${s.slice(at, at + 12).trim()}”.`)
    if (m[1] !== undefined) out.push({ t: 'text', v: m[1].slice(1, -1) })
    else if (m[2] !== undefined) out.push({ t: 'number', v: m[2] })
    else if (m[3] !== undefined) {
      const w = m[3].toLowerCase()
      const wide = { left: '⟕', right: '⟖', full: '⟗' }[w]
      const next = /^\s*join\b/i.exec(s.slice(SIGN.lastIndex))
      if (wide && next) {
        SIGN.lastIndex += next[0].length
        out.push({ t: 'sign', v: wide })
      } else out.push(Object.hasOwn(WORDS, w) ? { t: 'sign', v: WORDS[w] } : { t: 'name', v: m[3] })
    } else out.push({ t: 'sign', v: SAME[m[4]] ?? m[4] })
  }
  return out
}

/** Reads an expression; an Error says in a plain sentence what is wrong. */
export function parse(text: string): Expr {
  const ts = tokens(text)
  let i = 0
  const is = (v: string) => ts[i]?.t === 'sign' && ts[i].v === v
  const take = (v: string) => (is(v) ? (i++, true) : false)
  const need = (v: string, where: string) => { if (!take(v)) throw new Error(`A “${v}” is missing ${where}${ts[i] ? `, before “${ts[i].v}”` : ''}.`) }
  const name = (what: string) => {
    if (ts[i]?.t !== 'name') throw new Error(`${what} is missing${ts[i] ? ` before “${ts[i].v}”` : ' at the end'}.`)
    return ts[i++].v
  }
  const names = (what: string) => {
    const out = [name(what)]
    while (take(',')) out.push(name(what))
    return out
  }
  const operand = (): Operand => {
    const t = ts[i]
    if (t?.t === 'text') { i++; return { value: t.v } }
    if (t?.t === 'number') { i++; return { value: Number(t.v) } }
    return { col: name('A column or a value') }
  }
  const cond = (): Cond => {
    let a = both()
    while (take('∨')) a = { op: 'or', a, b: both() }
    return a
  }
  const both = (): Cond => {
    let a = one()
    while (take('∧')) a = { op: 'and', a, b: one() }
    return a
  }
  const one = (): Cond => {
    if (take('¬')) return { op: 'not', a: one() }
    if (take('(')) {
      const c = cond()
      need(')', 'in the condition')
      return c
    }
    const x = operand()
    if (ts[i]?.t === 'name' && ts[i].v.toLowerCase() === 'is' && ts[i + 1]?.v.toLowerCase() === 'null') {
      i += 2
      return { op: 'is null', x }
    }
    const t = ts[i]
    if (t?.t !== 'sign' || !'=≠<≤>≥'.includes(t.v)) throw new Error('A condition compares two things, for example year = 2.')
    i++
    return { op: t.v as Compare, x, y: operand() }
  }
  const agg = (): Agg => {
    const fn = name('A function such as count').toLowerCase()
    if (!['count', 'sum', 'avg', 'min', 'max'].includes(fn)) throw new Error(`${fn} is not one of count, sum, avg, min, max.`)
    need('(', `after ${fn}`)
    const col = take('*') ? '*' : name('A column')
    need(')', `after ${fn}`)
    return { fn: fn as Agg['fn'], col, as: take('→') ? name('A name') : `${fn}_${col === '*' ? 'all' : col}` }
  }
  const inner = (): Expr => {
    need('(', 'around the table of the operator')
    const e = expr()
    need(')', 'after the table of the operator')
    return e
  }
  const primary = (): Expr => {
    if (take('(')) {
      const e = expr()
      need(')', 'at the end')
      return e
    }
    if (take('σ')) {
      need('[', 'after σ')
      const c = cond()
      need(']', 'after the condition')
      return { op: 'σ', cond: c, of: inner() }
    }
    if (take('π')) {
      need('[', 'after π')
      const cols = names('A column')
      need(']', 'after the columns')
      return { op: 'π', cols, of: inner() }
    }
    if (take('ρ')) {
      need('[', 'after ρ')
      const first = name('A new name')
      if (take('→')) {
        const swaps: [string, string][] = [[first, name('A new name')]]
        while (take(',')) {
          const old = name('A column')
          need('→', `after ${old}`)
          swaps.push([old, name('A new name')])
        }
        need(']', 'after the names')
        return { op: 'ρ', swaps, of: inner() }
      }
      let cols: string[] | undefined
      if (take('(')) {
        cols = names('A column')
        need(')', 'after the names')
      }
      need(']', 'after the name')
      return { op: 'ρ', name: first, cols, of: inner() }
    }
    if (take('γ')) {
      need('[', 'after γ')
      const by = is(';') ? [] : names('A column')
      need(';', 'after the columns of the groups')
      const aggs = [agg()]
      while (take(',')) aggs.push(agg())
      need(']', 'after the functions')
      return { op: 'γ', by, aggs, of: inner() }
    }
    if (take('δ')) return { op: 'δ', of: inner() }
    return { op: 'table', name: name('A table') }
  }
  const level = (signs: string, next: () => Expr) => (): Expr => {
    let a = next()
    while (ts[i]?.t === 'sign' && signs.includes(ts[i].v)) {
      const op = ts[i++].v as Binary
      let on: Cond | undefined
      if ('⋈⟕⟖⟗⋉▷'.includes(op) && take('[')) {
        on = cond()
        need(']', 'after the join condition')
      }
      a = { op, on, a, b: next() }
    }
    return a
  }
  const expr: () => Expr = level('∪−', level('∩', level('×⋈⟕⟖⟗⋉▷÷', primary)))
  if (!ts.length) throw new Error('Write an expression, for example π[name](student).')
  const e = expr()
  if (i < ts.length) throw new Error(`I did not expect “${ts[i].v}”.`)
  return e
}

/* ------------------------------------------------------------- the words */

const operandText = (o: Operand) => ('col' in o ? o.col : o.value === null ? 'NULL' : typeof o.value === 'string' ? `'${o.value}'` : String(o.value))
export function condText(c: Cond, inside = false): string {
  if (c.op === 'and') return `${condText(c.a, c.a.op === 'or')} ∧ ${condText(c.b, c.b.op === 'or')}`
  if (c.op === 'or') return inside ? `(${condText(c)})` : `${condText(c.a)} ∨ ${condText(c.b)}`
  if (c.op === 'not') return `¬(${condText(c.a)})`
  if (c.op === 'is null') return `${operandText(c.x)} is null`
  return `${operandText(c.x)} ${c.op} ${operandText(c.y)}`
}
/** What stands in one box of the operator tree. */
export function label(e: Expr): string {
  switch (e.op) {
    case 'table': return e.name
    case 'σ': return `σ ${condText(e.cond)}`
    case 'π': return `π ${e.cols.join(', ')}`
    case 'ρ': return `ρ ${e.swaps ? e.swaps.map(([a, b]) => `${a} → ${b}`).join(', ') : e.name + (e.cols ? `(${e.cols.join(', ')})` : '')}`
    case 'γ': return `γ ${[...e.by, ...e.aggs.map((a) => `${a.fn}(${a.col})`)].join(', ')}`
    case 'δ': return 'δ'
    default: return e.on ? `${e.op} ${condText(e.on)}` : e.op
  }
}
/** The expression as text again, short: `inner` puts brackets round a part with two inputs. */
export function show(e: Expr, inner = false): string {
  if (e.op === 'table') return e.name
  if (isUnary(e)) return `${label(e)} (${show(e.of)})`
  const s = `${show(e.a, true)} ${label(e)} ${show(e.b, true)}`
  return inner ? `(${s})` : s
}

/* ----------------------------------------------------------- evaluation */

export const colName = (c: Col, all: Col[]) => (c.of && all.filter((x) => x.name === c.name).length > 1 ? `${c.of}.${c.name}` : c.name)
/** The place of a column that is named "roll" or "s.roll". */
export function find(cols: Col[], ref: string): number {
  const [of, name] = ref.includes('.') ? ref.split('.') : [undefined, ref]
  const at = cols.flatMap((c, i) => (c.name === name && (!of || c.of === of) ? [i] : []))
  if (at.length === 1) return at[0]
  if (at.length) throw new Error(`Two columns are called ${name}. Say which one: ${at.map((i) => `${cols[i].of}.${name}`).join(' or ')}.`)
  throw new Error(`There is no column ${ref} here. The columns are ${cols.map((c) => colName(c, cols)).join(', ')}.`)
}
const equal = (a: Value, b: Value) => a === b
const same = (a: Value[], b: Value[]) => a.every((v, i) => equal(v, b[i]))
/** The columns that a condition reads. */
export function reads(c: Cond): string[] {
  if (c.op === 'and' || c.op === 'or') return [...new Set([...reads(c.a), ...reads(c.b)])]
  if (c.op === 'not') return reads(c.a)
  return [c.x, ...('y' in c ? [c.y] : [])].flatMap((o) => ('col' in o ? [o.col] : []))
}
/** true, false, or null for unknown (NULL was compared). */
export function holds(c: Cond, cols: Col[], cells: Value[]): boolean | null {
  const val = (o: Operand) => ('col' in o ? cells[find(cols, o.col)] : o.value)
  switch (c.op) {
    case 'and': {
      const [a, b] = [holds(c.a, cols, cells), holds(c.b, cols, cells)]
      return a === false || b === false ? false : a === null || b === null ? null : true
    }
    case 'or': {
      const [a, b] = [holds(c.a, cols, cells), holds(c.b, cols, cells)]
      return a || b ? true : a === null || b === null ? null : false
    }
    case 'not': {
      const a = holds(c.a, cols, cells)
      return a === null ? null : !a
    }
    case 'is null': return val(c.x) === null
    default: {
      const [x, y] = [val(c.x), val(c.y)]
      if (x === null || y === null) return null
      if (c.op === '=') return x === y
      if (c.op === '≠') return x !== y
      if (typeof x !== typeof y) throw new Error(`${x} and ${y} cannot be put in order.`)
      return c.op === '<' ? x < y : c.op === '≤' ? x <= y : c.op === '>' ? x > y : x >= y
    }
  }
}

/** One operator with its result, and the runs of its inputs. */
export interface Run { e: Expr; out: Rel; kids: Run[] }

/** The names that both sides have: the columns that a natural join compares. */
export const common = (a: Rel, b: Rel) => a.cols.filter((c) => b.cols.some((d) => d.name === c.name)).map((c) => c.name)

function fresh(rows: Tuple[]): Tuple[] {
  const seen = new Map<string, number>()
  return rows.map((r) => {
    const n = seen.get(r.id) ?? 0
    seen.set(r.id, n + 1)
    return n ? { ...r, id: `${r.id}~${n}` } : r
  })
}
/** Equal rows become one, which comes out of all of them. */
function distinct(rows: Tuple[]): Tuple[] {
  const out: Tuple[] = []
  for (const r of rows) {
    const twin = out.find((o) => same(o.cells, r.cells))
    if (twin) twin.from = [...twin.from, ...r.from]
    else out.push({ ...r, from: [...r.from] })
  }
  return out
}

/** Works an expression out. `bag`: equal rows are kept, as SQL does without DISTINCT. */
export function run(e: Expr, db: Database, bag = false): Run {
  const ks = kids(e).map((k) => run(k, db, bag))
  const made = (cols: Col[], rows: Tuple[]): Run => ({ e, kids: ks, out: { cols, rows: fresh(bag ? rows : distinct(rows)) } })
  const [a, b] = ks.map((k) => k.out)
  switch (e.op) {
    case 'table': {
      const t = Object.hasOwn(db, e.name) ? db[e.name] : undefined
      if (!t) throw new Error(`There is no table ${e.name}. The tables are ${Object.keys(db).join(', ')}.`)
      return { e, kids: [], out: { cols: t.cols.map((c) => ({ name: c.name, of: e.name })), rows: t.rows.map((r) => ({ ...r, from: [] })) } }
    }
    case 'σ':
      reads(e.cond).forEach((c) => find(a.cols, c))
      return made(a.cols, a.rows.filter((r) => holds(e.cond, a.cols, r.cells) === true).map((r) => ({ ...r, from: [[0, r.id]] })))
    case 'π': {
      const at = e.cols.map((c) => find(a.cols, c))
      if (new Set(at).size < at.length) throw new Error('A column stands twice in π.')
      return made(at.map((i) => a.cols[i]), a.rows.map((r) => ({ id: r.id, cells: at.map((i) => r.cells[i]), from: [[0, r.id]] })))
    }
    case 'ρ': {
      let cols = a.cols
      if (e.swaps) {
        const names = new Map(e.swaps.map(([old, now]) => [find(a.cols, old), now]))
        cols = a.cols.map((c, i) => (names.has(i) ? { ...c, name: names.get(i)! } : c))
      } else {
        if (e.cols && e.cols.length !== a.cols.length) throw new Error(`ρ gives ${e.cols.length} names to ${a.cols.length} columns.`)
        cols = a.cols.map((c, i) => ({ name: e.cols?.[i] ?? c.name, of: e.name }))
      }
      return made(cols, a.rows.map((r) => ({ ...r, from: [[0, r.id]] })))
    }
    case 'δ': return { e, kids: ks, out: { cols: a.cols, rows: distinct(a.rows.map((r) => ({ ...r, from: [[0, r.id]] }))) } }
    case 'γ': {
      const by = e.by.map((c) => find(a.cols, c))
      const piles: Tuple[][] = []
      for (const r of a.rows) {
        const p = piles.find((x) => by.every((i) => equal(x[0].cells[i], r.cells[i])))
        if (p) p.push(r)
        else piles.push([r])
      }
      if (!by.length && !piles.length) piles.push([])
      const work = (g: Agg, p: Tuple[]): Value => {
        const vs = g.col === '*' ? p.map(() => 1) : p.map((r) => r.cells[find(a.cols, g.col)]).filter((v) => v !== null)
        if (g.fn === 'count') return vs.length
        if (!vs.length) return null
        if (g.fn === 'min' || g.fn === 'max') return vs.reduce((x, y) => ((g.fn === 'min' ? y! < x! : y! > x!) ? y : x))
        if (vs.some((v) => typeof v !== 'number')) throw new Error(`${g.fn} needs numbers.`)
        const sum = (vs as number[]).reduce((x, y) => x + y, 0)
        return Math.round((g.fn === 'sum' ? sum : sum / vs.length) * 100) / 100
      }
      return { e, kids: ks, out: { cols: [...by.map((i) => a.cols[i]), ...e.aggs.map((g) => ({ name: g.as }))], rows: piles.map((p, i) => ({ id: p[0]?.id ?? `g${i}`, cells: [...by.map((c) => p[0].cells[c]), ...e.aggs.map((g) => work(g, p))], from: p.map((r) => [0, r.id] as [0, string]) })) } }
    }
    case '∪': case '∩': case '−': {
      if (a.cols.length !== b.cols.length) throw new Error(`${e.op} needs the same columns on both sides: ${a.cols.length} here and ${b.cols.length} there.`)
      const left = a.rows.map((r) => ({ ...r, from: [[0, r.id]] as Tuple['from'] }))
      if (e.op === '∪') return made(a.cols, [...left, ...b.rows.map((r) => ({ ...r, id: `${r.id}'`, from: [[1, r.id]] as Tuple['from'] }))])
      const used = new Set<string>()
      const twin = (r: Tuple) => {
        const t = b.rows.find((x) => same(x.cells, r.cells) && !(bag && used.has(x.id)))
        if (t) used.add(t.id)
        return t
      }
      return made(a.cols, left.flatMap((r) => {
        const t = twin(r)
        return e.op === '−' ? (t ? [] : [r]) : t ? [{ ...r, from: [...r.from, [1, t.id]] as Tuple['from'] }] : []
      }))
    }
    case '÷': {
      const names = b.cols.map((c) => c.name)
      const by = names.map((n) => find(a.cols, n))
      const keep = a.cols.map((_, i) => i).filter((i) => !by.includes(i))
      if (!keep.length) throw new Error('The divisor has all columns of the first table, so nothing is left to answer with.')
      const cand = distinct(a.rows.map((r) => ({ id: r.id, cells: keep.map((i) => r.cells[i]), from: [[0, r.id]] })))
      const has = (c: Tuple, s: Tuple) => a.rows.some((r) => same(keep.map((i) => r.cells[i]), c.cells) && same(by.map((i) => r.cells[i]), s.cells))
      return made(keep.map((i) => a.cols[i]), cand.filter((c) => b.rows.every((s) => has(c, s))))
    }
    default: {
      const names = e.op !== '×' && !e.on ? common(a, b) : []
      const pairs = names.map((n) => [find(a.cols, n), find(b.cols, n)])
      const rest = b.cols.map((_, i) => i).filter((i) => !pairs.some((p) => p[1] === i))
      const cols = [...a.cols, ...rest.map((i) => b.cols[i])]
      const twice = cols.find((c, i) => cols.some((d, j) => j < i && d.name === c.name && d.of === c.of))
      if (twice && e.op !== '⋉' && e.op !== '▷') throw new Error(`Both sides have a column ${twice.of ? `${twice.of}.` : ''}${twice.name}. Give one side another name first, with ρ.`)
      const fits = (r: Tuple, s: Tuple) => (e.on ? holds(e.on, [...a.cols, ...b.cols], [...r.cells, ...s.cells]) === true : pairs.every(([i, j]) => r.cells[i] !== null && r.cells[i] === s.cells[j]))
      if (e.op === '⋉' || e.op === '▷') return made(a.cols, a.rows.filter((r) => b.rows.some((s) => fits(r, s)) === (e.op === '⋉')).map((r) => ({ ...r, from: [[0, r.id], ...b.rows.filter((s) => fits(r, s)).map((s) => [1, s.id])] as Tuple['from'] })))
      if (e.on) reads(e.on).forEach((c) => find([...a.cols, ...b.cols], c))
      const out: Tuple[] = []
      const met = new Set<string>()
      for (const r of a.rows) {
        const mates = b.rows.filter((s) => fits(r, s))
        for (const s of mates) {
          met.add(s.id)
          out.push({ id: `${r.id}+${s.id}`, cells: [...r.cells, ...rest.map((i) => s.cells[i])], from: [[0, r.id], [1, s.id]] })
        }
        if (!mates.length && (e.op === '⟕' || e.op === '⟗')) out.push({ id: `${r.id}+`, cells: [...r.cells, ...rest.map(() => null)], from: [[0, r.id]] })
      }
      if (e.op === '⟖' || e.op === '⟗')
        for (const s of b.rows) if (!met.has(s.id)) out.push({ id: `+${s.id}`, cells: [...a.cols.map((_, i) => { const p = pairs.find((x) => x[0] === i); return p ? s.cells[p[1]] : null }), ...rest.map((i) => s.cells[i])], from: [[1, s.id]] })
      return made(cols, out)
    }
  }
}

/** Every operator, inputs before the operator that uses them. */
export const inOrder = (r: Run): Run[] => [...r.kids.flatMap(inOrder), r]
/** The rows of a result as text, in order: to compare two results. */
export const answer = (r: Rel) => r.rows.map((t) => JSON.stringify(t.cells)).sort()
export const sameAnswer = (a: Rel, b: Rel) => JSON.stringify(answer(a)) === JSON.stringify(answer(b))
