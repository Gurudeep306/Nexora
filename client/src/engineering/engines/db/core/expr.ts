/*
  Expressions: names resolved, types worked out before anything runs (as
  PostgreSQL does), then compiled to small functions.

  Types follow PostgreSQL's rules for the types the model has:
  - integer op integer gives integer, checked for overflow ("integer out of
    range"); with bigint, bigint; with numeric, numeric; with double
    precision, double precision. Integer division truncates toward zero.
  - A quoted literal has no type until its context gives one ('12' = 12 reads
    '12' as an integer); alone it is text.
  - Comparisons and arithmetic between text and numbers are errors
    ("operator does not exist").
  - NULL makes most results NULL; AND, OR and NOT use three-valued logic.

  numeric is kept as a JavaScript double in the model (README: where the
  model is simpler than PostgreSQL).
*/
// verbatim-output: PostgreSQL (its error messages and how EXPLAIN prints expressions)
import type { OrderItem, Expr, Select } from './parser.ts'
import type { SqlType, Value } from './storage.ts'
import { compareNonNull, isInteger, isNumeric, SqlError, hashKey } from './values.ts'
import { powInt } from '../../core/math.ts'

export type ExprType = SqlType | 'unknown'

export interface Column {
  /** the table or alias this column belongs to ('' for computed columns) */
  table: string
  name: string
  type: SqlType
}

/** what a compiled expression reads: the current row, the row of each enclosing query, and aggregate results */
export interface Env {
  row: Value[]
  outer: Env | null
}

export interface Compiled {
  type: ExprType
  eval: (env: Env) => Value
  /** the expression as EXPLAIN prints it */
  text: string
  /** how many levels out each column comes from (0 = this query) */
  levels: Set<number>
  /** the current level's columns it reads, by row position */
  cols: Set<number>
  hasSubquery: boolean
  hasAggregate: boolean
}

/** a subquery, planned by the planner and run per use */
export interface SubPlan {
  columns: Column[]
  run: (outer: Env) => Iterable<Value[]>
  text: string
}

export interface AggState {
  /** grouping expressions, compiled against the input rows */
  groups: Compiled[]
  /** aggregate calls found while compiling outputs */
  aggs: { fn: string; args: Compiled[]; distinct: boolean; star: boolean; type: SqlType; text: string }[]
  /** the columns of the rows going into the aggregate */
  inputColumns: Column[]
}

export interface Ctx {
  columns: Column[]
  outer: Ctx | null
  plan: (sel: Select, ctx: Ctx) => SubPlan
  /** set while compiling the outputs of a grouped query: rows are [...group values, ...aggregate values] */
  agg: AggState | null
  /** compiling an aggregate's argument (no nested aggregates) */
  inAggregate?: boolean
  /** output columns usable by name in ORDER BY */
  outputs?: { name: string; c: Compiled }[]
}

const err = (code: string, msg: string): never => {
  throw new SqlError(code, msg)
}

export const typeName = (t: ExprType) => (t === 'double' ? 'double precision' : t === 'unknown' ? 'unknown' : t)

// ---------------------------------------------------------------- coercion

/** read a literal's text as a value of a type, as PostgreSQL's input functions do */
export function fromText(s: string, type: SqlType): Value {
  const t = s.trim()
  switch (type) {
    case 'integer':
    case 'bigint': {
      if (!/^[+-]?\d+$/.test(t)) err('22P02', `invalid input syntax for type ${type}: "${s}"`)
      return checkInt(Number(t), type)
    }
    case 'double':
    case 'numeric': {
      const low = t.toLowerCase()
      if (type === 'double' && ['infinity', '+infinity', 'inf'].includes(low)) return Infinity
      if (type === 'double' && ['-infinity', '-inf'].includes(low)) return -Infinity
      if (low === 'nan') return NaN
      if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) err('22P02', `invalid input syntax for type ${typeName(type)}: "${s}"`)
      return Number(t)
    }
    case 'boolean': {
      const low = t.toLowerCase()
      if (['t', 'true', 'y', 'yes', 'on', '1'].includes(low)) return true
      if (['f', 'false', 'n', 'no', 'off', '0'].includes(low)) return false
      return err('22P02', `invalid input syntax for type boolean: "${s}"`)
    }
    case 'text':
      return s
  }
}

export function checkInt(n: number, type: SqlType): number {
  if (type === 'integer' && (n < -2147483648 || n > 2147483647)) err('22003', 'integer out of range')
  // bigint: the model holds whole numbers exactly up to 2^53 (README)
  if (type === 'bigint' && !Number.isSafeInteger(n)) err('22003', 'bigint out of range')
  return n
}

/** PostgreSQL's text output for a value */
export function toText(v: Value, type: ExprType): string | null {
  if (v === null) return null
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  if (typeof v === 'number') {
    if (Number.isNaN(v)) return 'NaN'
    if (v === Infinity) return 'Infinity'
    if (v === -Infinity) return '-Infinity'
    if (type === 'double') return String(v)
    return Object.is(v, -0) ? '0' : String(v)
  }
  return v
}

/** an explicit or assignment cast */
export function cast(v: Value, from: ExprType, to: SqlType): Value {
  if (v === null) return null
  if (from === to) return v
  if (from === 'unknown' || from === 'text') {
    if (typeof v === 'string') return fromText(v, to)
  }
  if (to === 'text') return toText(v, from)
  if (typeof v === 'number') {
    if (to === 'boolean') {
      if (!isInteger(from as SqlType)) err('42846', `cannot cast type ${typeName(from)} to boolean`)
      return v !== 0
    }
    if (isInteger(to)) {
      if (!Number.isFinite(v)) err('22003', `${to} out of range`)
      // numeric rounds half away from zero; double precision rounds half to even (rint)
      let r = v
      if (!Number.isInteger(v)) {
        if (from === 'double') {
          const f = Math.floor(v)
          const d = v - f
          r = d > 0.5 ? f + 1 : d < 0.5 ? f : f % 2 === 0 ? f : f + 1
        } else r = Math.sign(v) * Math.round(Math.abs(v))
      }
      return checkInt(r, to)
    }
    return v
  }
  if (typeof v === 'boolean') {
    if (to === 'integer' || to === 'bigint') return v ? 1 : 0
    return err('42846', `cannot cast type boolean to ${typeName(to)}`)
  }
  return err('42846', `cannot cast type ${typeName(from)} to ${typeName(to)}`)
}

const NUM_RANK: Record<string, number> = { integer: 1, bigint: 2, numeric: 3, double: 4 }

/** the type two values are compared or combined in */
export function commonType(a: ExprType, b: ExprType, what: string): ExprType {
  if (a === b) return a
  if (a === 'unknown') return b
  if (b === 'unknown') return a
  if (isNumeric(a as SqlType) && isNumeric(b as SqlType)) return NUM_RANK[a] > NUM_RANK[b] ? a : b
  return err('42804', `${what} types ${typeName(a)} and ${typeName(b)} cannot be matched`)
}

/** a value of type `from` as type `to`, for comparing and combining (implicit casts only) */
function widen(c: Compiled, to: ExprType): (env: Env) => Value {
  if (c.type === to || to === 'unknown') return c.eval
  if (c.type === 'unknown') return (env) => {
    const v = c.eval(env)
    return v === null ? null : fromText(String(v), to as SqlType)
  }
  // numbers widen without change in the model's representation
  return c.eval
}

// ---------------------------------------------------------------- compiling

const and3 = (a: Value, b: Value): Value => (a === false || b === false ? false : a === null || b === null ? null : true)
const or3 = (a: Value, b: Value): Value => (a === true || b === true ? true : a === null || b === null ? null : false)

const AGGREGATES = new Set(['count', 'sum', 'avg', 'min', 'max'])

function leaf(type: ExprType, evalFn: (env: Env) => Value, text: string): Compiled {
  return { type, eval: evalFn, text, levels: new Set(), cols: new Set(), hasSubquery: false, hasAggregate: false }
}
function combine(parts: Compiled[], type: ExprType, evalFn: (env: Env) => Value, text: string): Compiled {
  const c = leaf(type, evalFn, text)
  for (const p of parts) {
    p.levels.forEach((l) => c.levels.add(l))
    p.cols.forEach((x) => c.cols.add(x))
    c.hasSubquery ||= p.hasSubquery
    c.hasAggregate ||= p.hasAggregate
  }
  return c
}

/** an expression with no subquery and no aggregate inside (safe to compile twice) */
function plainExpr(e: Expr): boolean {
  switch (e.k) {
    case 'sub':
    case 'exists':
      return false
    case 'in':
      return !e.sub && plainExpr(e.e) && (e.list ?? []).every(plainExpr)
    case 'fn':
      return !AGGREGATES.has(e.name) && e.args.every(plainExpr)
    case 'un':
    case 'isnull':
    case 'isbool':
    case 'cast':
      return plainExpr(e.e)
    case 'bin':
      return plainExpr(e.l) && plainExpr(e.r)
    case 'between':
      return plainExpr(e.e) && plainExpr(e.lo) && plainExpr(e.hi)
    case 'like':
      return plainExpr(e.e) && plainExpr(e.pattern)
    case 'case':
      return (!e.operand || plainExpr(e.operand)) && e.whens.every(([a, b]) => plainExpr(a) && plainExpr(b)) && (!e.else || plainExpr(e.else))
    default:
      return true
  }
}

/** the text EXPLAIN shows for an expression before compiling (used to match GROUP BY expressions) */
export function deparse(e: Expr): string {
  switch (e.k) {
    case 'lit':
      return e.v === null ? 'NULL' : typeof e.v === 'string' ? `'${e.v.replace(/'/g, "''")}'` : String(e.v)
    case 'col':
      return e.table ? `${e.table}.${e.name}` : e.name
    case 'star':
      return e.table ? `${e.table}.*` : '*'
    case 'un':
      return e.op === 'not' ? `(NOT ${deparse(e.e)})` : `(${e.op}${deparse(e.e)})`
    case 'bin':
      return `(${deparse(e.l)} ${e.op.toUpperCase() === e.op ? e.op : e.op.toUpperCase()} ${deparse(e.r)})`
    case 'isnull':
      return `(${deparse(e.e)} IS ${e.not ? 'NOT ' : ''}NULL)`
    case 'isbool':
      return `(${deparse(e.e)} IS ${e.not ? 'NOT ' : ''}${e.value ? 'TRUE' : 'FALSE'})`
    case 'between':
      return `(${deparse(e.e)} ${e.not ? 'NOT ' : ''}BETWEEN ${deparse(e.lo)} AND ${deparse(e.hi)})`
    case 'in':
      return `(${deparse(e.e)} ${e.not ? 'NOT ' : ''}IN (${e.list ? e.list.map(deparse).join(', ') : 'SubPlan'}))`
    case 'exists':
      return '(EXISTS(SubPlan))'
    case 'sub':
      return '(SubPlan)'
    case 'case':
      return `CASE${e.operand ? ' ' + deparse(e.operand) : ''}${e.whens.map(([w, t]) => ` WHEN ${deparse(w)} THEN ${deparse(t)}`).join('')}${e.else ? ' ELSE ' + deparse(e.else) : ''} END`
    case 'fn':
      return `${e.name}(${e.star ? '*' : (e.distinct ? 'DISTINCT ' : '') + e.args.map(deparse).join(', ')})`
    case 'cast':
      return `(${deparse(e.e)})::${typeName(e.type)}`
    case 'like':
      return `(${deparse(e.e)} ${e.not ? 'NOT ' : ''}${e.ci ? 'ILIKE' : 'LIKE'} ${deparse(e.pattern)})`
  }
}

/** a LIKE pattern as a regular expression: % any run, _ any one character, backslash escapes */
function likeRegex(p: string, ci: boolean): RegExp {
  let re = '^'
  for (let i = 0; i < p.length; i++) {
    const ch = p[i]
    if (ch === '\\' && i + 1 < p.length) re += p[++i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    else if (ch === '%') re += '[\\s\\S]*'
    else if (ch === '_') re += '[\\s\\S]'
    else re += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }
  return new RegExp(re + '$', ci ? 'siu' : 'su')
}

export function compile(e: Expr, ctx: Ctx): Compiled {
  // in a grouped query, an expression that is a GROUP BY expression reads the group's value
  if (ctx.agg && !ctx.inAggregate && e.k !== 'lit' && plainExpr(e)) {
    // compare as compiled against the input rows, so "a" and "t1.a" are the same expression
    let text: string | null = null
    try {
      text = compile(e, { ...ctx, agg: null, columns: ctx.agg.inputColumns }).text
    } catch {
      text = null
    }
    const at = text === null ? -1 : ctx.agg.groups.findIndex((g) => g.text === text)
    if (at >= 0) {
      const g = ctx.agg.groups[at]
      const c = leaf(g.type, (env) => env.row[at], g.text)
      c.cols.add(at)
      c.levels.add(0)
      return c
    }
  }
  switch (e.k) {
    case 'lit': {
      const v = e.v
      return leaf(e.type, () => v, deparse(e))
    }
    case 'col':
      return column(e, ctx)
    case 'star':
      return err('42601', 'syntax error at or near "*"')
    case 'un': {
      const a = compile(e.e, ctx)
      if (e.op === 'not') {
        expectBool(a, 'NOT')
        const f = a.eval
        return combine([a], 'boolean', (env) => {
          const v = f(env)
          return v === null ? null : !v
        }, `(NOT ${a.text})`)
      }
      if (a.type !== 'unknown' && !isNumeric(a.type)) err('42883', `operator does not exist: ${e.op} ${typeName(a.type)}`)
      const t = a.type === 'unknown' ? 'numeric' : a.type
      const f = widen(a, t)
      if (e.op === '+') return combine([a], t, f, a.text)
      return combine([a], t, (env) => {
        const v = f(env)
        return v === null ? null : isInteger(t as SqlType) ? checkInt(-(v as number) || 0, t as SqlType) : -(v as number)
      }, `(- ${a.text})`)
    }
    case 'bin':
      return binary(e.op, compile(e.l, ctx), compile(e.r, ctx))
    case 'isnull': {
      const a = compile(e.e, ctx)
      const f = a.eval
      return combine([a], 'boolean', (env) => (f(env) === null) !== e.not, `(${a.text} IS ${e.not ? 'NOT ' : ''}NULL)`)
    }
    case 'isbool': {
      const a = compile(e.e, ctx)
      expectBool(a, 'IS')
      const f = a.eval
      return combine([a], 'boolean', (env) => (f(env) === e.value) !== e.not, `(${a.text} IS ${e.not ? 'NOT ' : ''}${e.value ? 'TRUE' : 'FALSE'})`)
    }
    case 'between': {
      // a BETWEEN x AND y is a >= x AND a <= y (NOT BETWEEN: a < x OR a > y)
      const a = compile(e.e, ctx)
      const lo = compile(e.lo, ctx)
      const hi = compile(e.hi, ctx)
      const ge = binary('>=', a, lo)
      const le = binary('<=', a, hi)
      const fg = ge.eval
      const fl = le.eval
      const text = e.not ? `((${a.text} < ${lo.text}) OR (${a.text} > ${hi.text}))` : `((${a.text} >= ${lo.text}) AND (${a.text} <= ${hi.text}))`
      return combine([ge, le], 'boolean', (env) => {
        const v = and3(fg(env), fl(env))
        return e.not ? (v === null ? null : !v) : v
      }, text)
    }
    case 'in': {
      const a = compile(e.e, ctx)
      if (e.list) {
        const items = e.list.map((x) => binary('=', a, compile(x, ctx)))
        const fs = items.map((x) => x.eval)
        const c = combine(items, 'boolean', (env) => {
          let r: Value = false
          for (const f of fs) {
            r = or3(r, f(env))
            if (r === true) break
          }
          return e.not ? (r === null ? null : !r) : r
        }, `(${a.text} ${e.not ? '<> ALL' : '= ANY'} ('{${e.list.map(deparse).join(',')}}'))`)
        return c
      }
      const sub = ctx.plan(e.sub!, ctx)
      if (sub.columns.length !== 1) err('42601', 'subquery has too many columns')
      const t = commonType(a.type, sub.columns[0].type, 'IN')
      const fa = widen(a, t)
      const c = combine([a], 'boolean', (env) => {
        const v = fa(env)
        let r: Value = false
        for (const row of sub.run(env)) {
          const w = row[0]
          const eq: Value = v === null || w === null ? null : compareNonNull(v, w) === 0
          r = or3(r, eq)
          if (r === true) break
        }
        return e.not ? (r === null ? null : !r) : r
      }, `(${e.not ? 'NOT ' : ''}(${a.text} = ANY (${sub.text})))`)
      c.hasSubquery = true
      return c
    }
    case 'exists': {
      const sub = ctx.plan(e.sub, ctx)
      const c = leaf('boolean', (env) => {
        for (const _ of sub.run(env)) return true
        return false
      }, `(EXISTS(${sub.text}))`)
      c.hasSubquery = true
      c.levels.add(0)
      return c
    }
    case 'sub': {
      const sub = ctx.plan(e.sub, ctx)
      if (sub.columns.length !== 1) err('42601', 'subquery must return only one column')
      const c = leaf(sub.columns[0].type, (env) => {
        let out: Value = null
        let n = 0
        for (const row of sub.run(env)) {
          if (++n > 1) err('21000', 'more than one row returned by a subquery used as an expression')
          out = row[0]
        }
        return out
      }, `(${sub.text})`)
      c.hasSubquery = true
      c.levels.add(0)
      return c
    }
    case 'case': {
      const operand = e.operand ? compile(e.operand, ctx) : null
      const conds = e.whens.map(([w]) => (operand ? binary('=', operand, compile(w, ctx)) : compile(w, ctx)))
      conds.forEach((c) => expectBool(c, 'CASE/WHEN'))
      const results = e.whens.map(([, t]) => compile(t, ctx))
      const els = e.else ? compile(e.else, ctx) : null
      let type: ExprType = 'unknown'
      for (const r of [...results, ...(els ? [els] : [])]) type = commonType(type, r.type, 'CASE')
      if (type === 'unknown') type = 'text'
      const rf = results.map((r) => widen(r, type))
      const ef = els ? widen(els, type) : null
      const cf = conds.map((c) => c.eval)
      return combine([...(operand ? [operand] : []), ...conds, ...results, ...(els ? [els] : [])], type, (env) => {
        for (let i = 0; i < cf.length; i++) if (cf[i](env) === true) return rf[i](env)
        return ef ? ef(env) : null
      }, `CASE${results.map((r, i) => ` WHEN ${conds[i].text} THEN ${r.text}`).join('')}${els ? ' ELSE ' + els.text : ''} END`)
    }
    case 'cast': {
      const a = compile(e.e, ctx)
      const f = a.eval
      return combine([a], e.type, (env) => cast(f(env), a.type, e.type), `(${a.text})::${typeName(e.type)}`)
    }
    case 'like': {
      const a = compile(e.e, ctx)
      const p = compile(e.pattern, ctx)
      for (const x of [a, p]) if (x.type !== 'text' && x.type !== 'unknown') err('42883', `operator does not exist: ${typeName(a.type)} ${e.ci ? '~~*' : '~~'} ${typeName(p.type)}`)
      const fa = a.eval
      const fp = p.eval
      return combine([a, p], 'boolean', (env) => {
        const v = fa(env)
        const pat = fp(env)
        if (v === null || pat === null) return null
        return likeRegex(String(pat), e.ci).test(String(v)) !== e.not
      }, `(${a.text} ${e.not ? '!' : ''}${e.ci ? '~~*' : '~~'} ${p.text})`)
    }
    case 'fn':
      return call(e, ctx)
  }
}

function expectBool(c: Compiled, where: string) {
  if (c.type !== 'boolean' && c.type !== 'unknown') err('42804', `argument of ${where} must be type boolean, not type ${typeName(c.type)}`)
}

function column(e: Extract<Expr, { k: 'col' }>, ctx: Ctx): Compiled {
  // in a grouped query's outputs, a column of the input that is not grouped (and not in an aggregate) is an error
  if (ctx.agg && !ctx.inAggregate) {
    const at = findColumn(e, ctx.agg.inputColumns)
    if (at >= 0) {
      const col = ctx.agg.inputColumns[at]
      err('42803', `column "${col.table ? col.table + '.' : ''}${col.name}" must appear in the GROUP BY clause or be used in an aggregate function`)
    }
  }
  let level = 0
  for (let c: Ctx | null = ctx; c; c = c.outer, level++) {
    // a grouped query's own rows are group rows: its columns are only reachable through GROUP BY (above)
    if (c.agg && !c.inAggregate) continue
    const at = findColumn(e, c.columns)
    if (at >= 0) {
      const col = c.columns[at]
      const lv = level
      const evalFn =
        lv === 0
          ? (env: Env) => env.row[at]
          : (env: Env) => {
              let x: Env = env
              for (let i = 0; i < lv; i++) x = x.outer!
              return x.row[at]
            }
      const out = leaf(col.type, evalFn, col.table ? `${col.table}.${col.name}` : col.name)
      out.levels.add(lv)
      if (lv === 0) out.cols.add(at)
      return out
    }
  }
  if (e.table && !ctxHasTable(ctx, e.table)) err('42P01', `missing FROM-clause entry for table "${e.table}"`)
  return err('42703', e.table ? `column ${e.table}.${e.name} does not exist` : `column "${e.name}" does not exist`)
}

function ctxHasTable(ctx: Ctx, t: string): boolean {
  for (let c: Ctx | null = ctx; c; c = c.outer) if (c.columns.some((x) => x.table === t)) return true
  return false
}

function findColumn(e: { table: string | null; name: string }, cols: Column[]): number {
  let found = -1
  for (let i = 0; i < cols.length; i++) {
    if (cols[i].name !== e.name) continue
    if (e.table && cols[i].table !== e.table) continue
    if (found >= 0) err('42702', `column reference "${e.table ? e.table + '.' : ''}${e.name}" is ambiguous`)
    found = i
  }
  return found
}

const ARITH = new Set(['+', '-', '*', '/', '%'])
const COMPARE = new Set(['=', '<>', '<', '>', '<=', '>='])

function binary(op: string, a: Compiled, b: Compiled): Compiled {
  const text = `(${a.text} ${op === 'and' ? 'AND' : op === 'or' ? 'OR' : op === 'is distinct from' ? 'IS DISTINCT FROM' : op === 'is not distinct from' ? 'IS NOT DISTINCT FROM' : op} ${b.text})`
  if (op === 'and' || op === 'or') {
    expectBool(a, op.toUpperCase())
    expectBool(b, op.toUpperCase())
    const fa = a.eval
    const fb = b.eval
    return combine([a, b], 'boolean', op === 'and' ? (env) => {
      const x = fa(env)
      if (x === false) return false
      return and3(x, fb(env))
    } : (env) => {
      const x = fa(env)
      if (x === true) return true
      return or3(x, fb(env))
    }, text)
  }
  if (op === '||') {
    const fa = a.eval
    const fb = b.eval
    return combine([a, b], 'text', (env) => {
      const x = fa(env)
      const y = fb(env)
      return x === null || y === null ? null : (toText(x, a.type) ?? '') + (toText(y, b.type) ?? '')
    }, text)
  }
  const t = a.type === 'unknown' && b.type === 'unknown' ? 'text' : commonOrFail(a.type, b.type, op)
  const fa = widen(a, t)
  const fb = widen(b, t)
  if (COMPARE.has(op) || op === 'is distinct from' || op === 'is not distinct from') {
    const test = { '=': (c: number) => c === 0, '<>': (c: number) => c !== 0, '<': (c: number) => c < 0, '>': (c: number) => c > 0, '<=': (c: number) => c <= 0, '>=': (c: number) => c >= 0 }[op as '=']
    if (op === 'is distinct from' || op === 'is not distinct from') {
      const want = op === 'is distinct from'
      return combine([a, b], 'boolean', (env) => {
        const x = fa(env)
        const y = fb(env)
        const same = x === null || y === null ? x === y : compareNonNull(x, y) === 0
        return same !== want
      }, text)
    }
    return combine([a, b], 'boolean', (env) => {
      const x = fa(env)
      if (x === null) return null
      const y = fb(env)
      if (y === null) return null
      return test(compareNonNull(x, y))
    }, text)
  }
  if (ARITH.has(op)) {
    if (!isNumeric(t as SqlType)) err('42883', `operator does not exist: ${typeName(a.type)} ${op} ${typeName(b.type)}`)
    const integer = isInteger(t as SqlType)
    const fn: (x: number, y: number) => number = {
      '+': (x: number, y: number) => x + y,
      '-': (x: number, y: number) => x - y,
      '*': (x: number, y: number) => x * y,
      '/': (x: number, y: number) => {
        if (y === 0 && t !== 'double') err('22012', 'division by zero')
        if (y === 0) err('22012', 'division by zero')
        return integer ? Math.trunc(x / y) : x / y
      },
      '%': (x: number, y: number) => {
        if (y === 0) err('22012', 'division by zero')
        return x % y
      },
    }[op as '+']
    return combine([a, b], t, (env) => {
      const x = fa(env)
      if (x === null) return null
      const y = fb(env)
      if (y === null) return null
      const r = fn(x as number, y as number)
      return integer ? checkInt(r || 0, t as SqlType) : r
    }, text)
  }
  return err('42883', `operator does not exist: ${op}`)
}

function commonOrFail(a: ExprType, b: ExprType, op: string): ExprType {
  try {
    return commonType(a, b, op)
  } catch {
    return err('42883', `operator does not exist: ${typeName(a)} ${op} ${typeName(b)}`)
  }
}

function call(e: Extract<Expr, { k: 'fn' }>, ctx: Ctx): Compiled {
  const name = e.name
  if (AGGREGATES.has(name)) return aggregate(e, ctx)
  const args = e.args.map((a) => compile(a, ctx))
  const need = (n: number) => {
    if (args.length !== n) err('42883', `function ${name}(${args.map((a) => typeName(a.type)).join(', ')}) does not exist`)
  }
  const fs = args.map((a) => a.eval)
  const text = `${name}(${args.map((a) => a.text).join(', ')})`
  const numericArg = (i: number) => {
    const t = args[i].type
    if (t !== 'unknown' && !isNumeric(t)) err('42883', `function ${name}(${args.map((a) => typeName(a.type)).join(', ')}) does not exist`)
    return t === 'unknown' ? 'numeric' : t
  }
  switch (name) {
    case 'abs': {
      need(1)
      const t = numericArg(0)
      const f = widen(args[0], t)
      return combine(args, t, (env) => {
        const v = f(env)
        return v === null ? null : isInteger(t) ? checkInt(Math.abs(v as number), t) : Math.abs(v as number)
      }, text)
    }
    case 'coalesce':
    case 'greatest':
    case 'least': {
      if (!args.length) err('42601', `syntax error at or near ")"`)
      let t: ExprType = 'unknown'
      for (const a of args) t = commonType(t, a.type, name.toUpperCase())
      if (t === 'unknown') t = 'text'
      const ws = args.map((a) => widen(a, t))
      if (name === 'coalesce')
        return combine(args, t, (env) => {
          for (const f of ws) {
            const v = f(env)
            if (v !== null) return v
          }
          return null
        }, `COALESCE(${args.map((a) => a.text).join(', ')})`)
      const sign = name === 'greatest' ? 1 : -1
      return combine(args, t, (env) => {
        let best: Value = null
        for (const f of ws) {
          const v = f(env)
          if (v !== null && (best === null || compareNonNull(v, best) * sign > 0)) best = v
        }
        return best
      }, `${name.toUpperCase()}(${args.map((a) => a.text).join(', ')})`)
    }
    case 'nullif': {
      need(2)
      const eq = binary('=', args[0], args[1])
      return combine(args, args[0].type, (env) => (eq.eval(env) === true ? null : fs[0](env)), `NULLIF(${args[0].text}, ${args[1].text})`)
    }
    case 'lower':
    case 'upper':
    case 'length': {
      need(1)
      if (args[0].type !== 'text' && args[0].type !== 'unknown') err('42883', `function ${name}(${typeName(args[0].type)}) does not exist`)
      const f = fs[0]
      if (name === 'length') return combine(args, 'integer', (env) => {
        const v = f(env)
        return v === null ? null : [...String(v)].length
      }, text)
      return combine(args, 'text', (env) => {
        const v = f(env)
        return v === null ? null : name === 'lower' ? String(v).toLowerCase() : String(v).toUpperCase()
      }, text)
    }
    case 'round':
    case 'floor':
    case 'ceil':
    case 'ceiling':
    case 'trunc': {
      if (args.length < 1 || args.length > (name === 'round' || name === 'trunc' ? 2 : 1)) need(1)
      const t = numericArg(0)
      const f = widen(args[0], t)
      const digits = args[1] ? args[1].eval : () => 0
      // round(numeric) rounds half away from zero; round(double precision) rounds half to even
      return combine(args, isInteger(t) && name !== 'round' ? t : t === 'double' ? 'double' : isInteger(t) ? t : 'numeric', (env) => {
        const v = f(env) as number | null
        if (v === null) return null
        const d = Number(digits(env) ?? 0)
        const k = powInt(10, d)
        const x = v * k
        let r: number
        if (name === 'floor') r = Math.floor(v)
        else if (name === 'ceil' || name === 'ceiling') r = Math.ceil(v)
        else if (name === 'trunc') r = Math.trunc(x) / k
        else if (t === 'double') {
          const fl = Math.floor(x)
          const diff = x - fl
          r = (diff > 0.5 ? fl + 1 : diff < 0.5 ? fl : fl % 2 === 0 ? fl : fl + 1) / k
        } else r = (Math.sign(x) * Math.round(Math.abs(x))) / k
        return r
      }, text)
    }
    case 'mod': {
      need(2)
      return binary('%', args[0], args[1])
    }
    case '__default':
      return leaf('unknown', () => null, 'DEFAULT')
  }
  return err('42883', `function ${name}(${args.map((a) => typeName(a.type)).join(', ')}) does not exist`)
}

/** an aggregate call: compiled once against the input rows, read back from the group's aggregate slots */
function aggregate(e: Extract<Expr, { k: 'fn' }>, ctx: Ctx): Compiled {
  if (!ctx.agg) err('42803', `aggregate functions are not allowed in ${ctx.inAggregate ? 'an aggregate' : 'WHERE'}`)
  if (ctx.inAggregate) err('42803', 'aggregate function calls cannot be nested')
  const agg = ctx.agg!
  const inner: Ctx = { ...ctx, columns: agg.inputColumns, agg: null, inAggregate: true }
  const args = e.args.map((a) => compile(a, inner))
  if (e.star && e.name !== 'count') err('42601', `syntax error at or near "*"`)
  if (!e.star && args.length !== 1) err('42883', `function ${e.name}(${args.map((a) => typeName(a.type)).join(', ')}) does not exist`)
  const argType = args[0]?.type === 'unknown' ? 'text' : args[0]?.type
  let type: SqlType
  if (e.name === 'count') type = 'bigint'
  else if (e.name === 'min' || e.name === 'max') type = argType as SqlType
  else {
    if (!isNumeric(argType as SqlType)) err('42883', `function ${e.name}(${typeName(argType as SqlType)}) does not exist`)
    if (e.name === 'sum') type = argType === 'integer' ? 'bigint' : argType === 'double' ? 'double' : 'numeric'
    else type = argType === 'double' ? 'double' : 'numeric'
  }
  const text = `${e.name}(${e.star ? '*' : (e.distinct ? 'DISTINCT ' : '') + args.map((a) => a.text).join(', ')})`
  agg.aggs.push({ fn: e.name, args, distinct: e.distinct, star: e.star, type, text })
  const slot = agg.groups.length + agg.aggs.length - 1
  const c = leaf(type, (env) => env.row[slot], text)
  c.hasAggregate = true
  c.cols.add(slot)
  c.levels.add(0)
  for (const a of args) for (const l of a.levels) if (l > 0) c.levels.add(l)
  return c
}

/** run aggregates over one group's rows */
export function aggregateValues(state: AggState, rows: Env[]): Value[] {
  return state.aggs.map((a) => {
    if (a.star) return rows.length
    const f = a.args[0].eval
    let vals = rows.map((r) => f(r)).filter((v) => v !== null)
    if (a.distinct) {
      const seen = new Set<string>()
      vals = vals.filter((v) => {
        const k = hashKey([v])
        if (seen.has(k)) return false
        seen.add(k)
        return true
      })
    }
    switch (a.fn) {
      case 'count':
        return vals.length
      case 'sum':
        return vals.length ? checkSum(vals.reduce((s: number, v) => s + (v as number), 0), a.type) : null
      case 'avg':
        return vals.length ? (vals.reduce((s: number, v) => s + (v as number), 0) as number) / vals.length : null
      case 'min':
        return vals.length ? vals.reduce((m, v) => (compareNonNull(v, m) < 0 ? v : m)) : null
      case 'max':
        return vals.length ? vals.reduce((m, v) => (compareNonNull(v, m) > 0 ? v : m)) : null
    }
    return null
  })
}

function checkSum(n: number, type: SqlType): number {
  return isInteger(type) ? checkInt(n, type) : n
}

export type { OrderItem }
