/*
  The SQL subset of NexoraDB (ENGINES.md §3), parsed the way PostgreSQL reads
  it: unquoted names fold to lower case, "quoted" names keep their case,
  'strings' double a quote to include one, and operators bind in PostgreSQL's
  order (https://www.postgresql.org/docs/current/sql-syntax-lexical.html,
  "Operator Precedence"), from loosest to tightest:

    OR, AND, NOT, IS, comparison (< > = <= >= <>), BETWEEN IN LIKE,
    other operators (||), + -, * / %, unary minus, ::

  A syntax error reads as PostgreSQL's: syntax error at or near "…".
*/
import { SqlError } from './values.ts'
import type { SqlType, Value } from './storage.ts'

// ---------------------------------------------------------------- the tree

export type Expr =
  | { k: 'lit'; v: Value; type: SqlType | 'unknown' }
  | { k: 'col'; table: string | null; name: string }
  | { k: 'star'; table: string | null }
  | { k: 'un'; op: '-' | '+' | 'not'; e: Expr }
  | { k: 'bin'; op: string; l: Expr; r: Expr }
  | { k: 'isnull'; e: Expr; not: boolean }
  | { k: 'isbool'; e: Expr; value: boolean; not: boolean }
  | { k: 'between'; e: Expr; lo: Expr; hi: Expr; not: boolean }
  | { k: 'in'; e: Expr; list: Expr[] | null; sub: Select | null; not: boolean }
  | { k: 'exists'; sub: Select }
  | { k: 'sub'; sub: Select }
  | { k: 'case'; operand: Expr | null; whens: [Expr, Expr][]; else: Expr | null }
  | { k: 'fn'; name: string; args: Expr[]; distinct: boolean; star: boolean }
  | { k: 'cast'; e: Expr; type: SqlType }
  | { k: 'like'; e: Expr; pattern: Expr; not: boolean; ci: boolean }

export type FromItem =
  | { k: 'table'; name: string; alias: string | null }
  | { k: 'subquery'; sub: Select; alias: string }
  | { k: 'join'; type: 'inner' | 'left' | 'right' | 'full' | 'cross'; l: FromItem; r: FromItem; on: Expr | null }

export interface OrderItem {
  e: Expr
  desc: boolean
  nullsFirst: boolean | null
}

export interface Select {
  k: 'select'
  distinct: boolean
  items: { e: Expr; alias: string | null }[]
  from: FromItem[]
  where: Expr | null
  groupBy: Expr[]
  having: Expr | null
  orderBy: OrderItem[]
  limit: Expr | null
  offset: Expr | null
  /** FOR UPDATE: lock the rows given back; what to do with one that is locked already (only outside subqueries, on one table) */
  lock?: 'wait' | 'nowait' | 'skip locked'
}

export interface ColumnDef {
  name: string
  type: SqlType
  notNull: boolean
  primaryKey: boolean
  unique: boolean
  default: Expr | null
}

export type Statement =
  | Select
  | { k: 'create_table'; name: string; cols: ColumnDef[]; primaryKey: string[] | null; uniques: string[][]; ifNotExists: boolean }
  | { k: 'create_index'; name: string | null; table: string; cols: string[]; unique: boolean }
  | { k: 'drop_table'; names: string[]; ifExists: boolean }
  | { k: 'drop_index'; names: string[]; ifExists: boolean }
  | { k: 'insert'; table: string; cols: string[] | null; rows: Expr[][] | null; select: Select | null; returning: { e: Expr; alias: string | null }[] | null }
  | { k: 'update'; table: string; alias: string | null; sets: [string, Expr][]; where: Expr | null; returning: { e: Expr; alias: string | null }[] | null }
  | { k: 'delete'; table: string; alias: string | null; where: Expr | null; returning: { e: Expr; alias: string | null }[] | null }
  | { k: 'explain'; stmt: Statement; analyze: boolean }
  | { k: 'analyze'; table: string | null }
  | { k: 'txn'; what: 'begin' | 'commit' | 'rollback'; isolation: 'read committed' | 'repeatable read' | 'serializable' | null; readOnly: boolean | null }
  | { k: 'set_txn'; isolation: 'read committed' | 'repeatable read' | 'serializable' | null; readOnly: boolean | null }
  | { k: 'vacuum'; table: string | null }
  | { k: 'checkpoint' }

// ---------------------------------------------------------------- tokens

type Tok =
  | { t: 'id'; v: string; quoted: boolean; pos: number; raw: string }
  | { t: 'num'; v: string; pos: number; raw: string }
  | { t: 'str'; v: string; pos: number; raw: string }
  | { t: 'op'; v: string; pos: number; raw: string }
  | { t: 'end'; pos: number; raw: string }

const OPS = ['<>', '!=', '<=', '>=', '||', '::', '(', ')', ',', ';', '.', '+', '-', '*', '/', '%', '<', '>', '=']

export function tokenize(sql: string): Tok[] {
  const out: Tok[] = []
  let i = 0
  while (i < sql.length) {
    const c = sql[i]
    if (/\s/.test(c)) {
      i++
      continue
    }
    if (sql.startsWith('--', i)) {
      while (i < sql.length && sql[i] !== '\n') i++
      continue
    }
    if (sql.startsWith('/*', i)) {
      const end = sql.indexOf('*/', i + 2)
      if (end < 0) throw new SqlError('42601', 'unterminated /* comment at or near "/*"')
      i = end + 2
      continue
    }
    const start = i
    if (c === "'") {
      let v = ''
      i++
      for (;;) {
        if (i >= sql.length) throw new SqlError('42601', `unterminated quoted string at or near "${sql.slice(start)}"`)
        if (sql[i] === "'") {
          if (sql[i + 1] === "'") {
            v += "'"
            i += 2
            continue
          }
          i++
          break
        }
        v += sql[i++]
      }
      out.push({ t: 'str', v, pos: start, raw: sql.slice(start, i) })
      continue
    }
    if (c === '"') {
      let v = ''
      i++
      for (;;) {
        if (i >= sql.length) throw new SqlError('42601', `unterminated quoted identifier at or near "${sql.slice(start)}"`)
        if (sql[i] === '"') {
          if (sql[i + 1] === '"') {
            v += '"'
            i += 2
            continue
          }
          i++
          break
        }
        v += sql[i++]
      }
      out.push({ t: 'id', v, quoted: true, pos: start, raw: sql.slice(start, i) })
      continue
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(sql[i + 1] ?? ''))) {
      const m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(sql.slice(i))!
      i += m[0].length
      out.push({ t: 'num', v: m[0], pos: start, raw: m[0] })
      continue
    }
    if (/[A-Za-z_\u0080-￿]/.test(c)) {
      const m = /^[A-Za-z_\u0080-￿][A-Za-z0-9_$\u0080-￿]*/.exec(sql.slice(i))!
      i += m[0].length
      out.push({ t: 'id', v: m[0].toLowerCase(), quoted: false, pos: start, raw: m[0] })
      continue
    }
    const op = OPS.find((o) => sql.startsWith(o, i))
    if (!op) throw new SqlError('42601', `syntax error at or near "${c}"`)
    i += op.length
    out.push({ t: 'op', v: op === '!=' ? '<>' : op, pos: start, raw: op })
  }
  out.push({ t: 'end', pos: sql.length, raw: '' })
  return out
}

/** words that cannot be a column alias without AS, or a table alias (PostgreSQL's reserved keywords used here) */
const RESERVED = new Set([
  'all', 'and', 'any', 'as', 'asc', 'between', 'by', 'case', 'cast', 'create', 'cross', 'delete', 'desc', 'distinct', 'drop', 'else', 'end',
  'except', 'exists', 'false', 'for', 'from', 'full', 'group', 'having', 'in', 'index', 'inner', 'insert', 'intersect', 'into', 'is', 'join', 'left',
  'like', 'ilike', 'limit', 'not', 'null', 'offset', 'on', 'or', 'order', 'outer', 'primary', 'references', 'returning', 'right', 'select',
  'set', 'table', 'then', 'true', 'union', 'unique', 'update', 'using', 'values', 'when', 'where', 'with',
])

const TYPES: Record<string, SqlType> = {
  integer: 'integer', int: 'integer', int4: 'integer', smallint: 'integer', int2: 'integer',
  bigint: 'bigint', int8: 'bigint',
  real: 'double', float: 'double', float8: 'double', float4: 'double', double: 'double',
  numeric: 'numeric', decimal: 'numeric',
  text: 'text', varchar: 'text', char: 'text', character: 'text',
  boolean: 'boolean', bool: 'boolean',
}

// ---------------------------------------------------------------- the parser

export function parse(sql: string): Statement[] {
  const toks = tokenize(sql)
  let i = 0
  const peek = (o = 0) => toks[Math.min(i + o, toks.length - 1)]
  const near = (t: Tok) => (t.t === 'end' ? 'syntax error at end of input' : `syntax error at or near "${t.raw}"`)
  const fail = (t: Tok = peek()): never => {
    throw new SqlError('42601', near(t))
  }
  const isWord = (w: string, o = 0) => {
    const t = peek(o)
    return t.t === 'id' && !t.quoted && t.v === w
  }
  const isOp = (v: string, o = 0) => {
    const t = peek(o)
    return t.t === 'op' && t.v === v
  }
  const word = (w: string) => (isWord(w) ? (i++, true) : false)
  const op = (v: string) => (isOp(v) ? (i++, true) : false)
  const needWord = (w: string) => {
    if (!word(w)) fail()
  }
  const needOp = (v: string) => {
    if (!op(v)) fail()
  }
  const ident = (allowReserved = false): string => {
    const t = peek()
    if (t.t !== 'id' || (!t.quoted && !allowReserved && RESERVED.has(t.v))) fail()
    i++
    return (t as { v: string }).v
  }

  function type(): SqlType {
    const t = peek()
    if (t.t !== 'id') fail()
    const name = (t as { v: string }).v
    i++
    if (name === 'double') needWord('precision')
    if (name === 'character' && isWord('varying')) i++
    const ty = TYPES[name]
    if (!ty) throw new SqlError('42704', `type "${name}" does not exist`)
    // (n) or (p, s) is accepted and ignored: lengths and scales are not enforced in the model
    if (op('(')) {
      while (!isOp(')')) i++
      i++
    }
    return ty
  }

  // expressions, loosest first
  const expr = (): Expr => or()
  function or(): Expr {
    let l = and()
    while (word('or')) l = { k: 'bin', op: 'or', l, r: and() }
    return l
  }
  function and(): Expr {
    let l = not()
    while (word('and')) l = { k: 'bin', op: 'and', l, r: not() }
    return l
  }
  function not(): Expr {
    if (word('not')) return { k: 'un', op: 'not', e: not() }
    return is()
  }
  function is(): Expr {
    let l = comparison()
    while (isWord('is')) {
      i++
      const neg = word('not')
      if (word('null')) l = { k: 'isnull', e: l, not: neg }
      else if (word('true')) l = { k: 'isbool', e: l, value: true, not: neg }
      else if (word('false')) l = { k: 'isbool', e: l, value: false, not: neg }
      else if (word('distinct')) {
        needWord('from')
        const r = comparison()
        l = { k: 'bin', op: neg ? 'is not distinct from' : 'is distinct from', l, r }
      } else fail()
    }
    return l
  }
  function comparison(): Expr {
    const l = between()
    const t = peek()
    if (t.t === 'op' && ['<', '>', '=', '<=', '>=', '<>'].includes(t.v)) {
      i++
      const r = between()
      // comparison operators do not chain in PostgreSQL (a < b < c is an error)
      const t2 = peek()
      if (t2.t === 'op' && ['<', '>', '=', '<=', '>=', '<>'].includes(t2.v)) fail(t2)
      return { k: 'bin', op: t.v, l, r }
    }
    return l
  }
  function between(): Expr {
    let l = other()
    for (;;) {
      const neg = isWord('not') && (isWord('between', 1) || isWord('in', 1) || isWord('like', 1) || isWord('ilike', 1))
      if (neg) i++
      if (word('between')) {
        const lo = other()
        needWord('and')
        const hi = other()
        l = { k: 'between', e: l, lo, hi, not: neg }
      } else if (word('in')) {
        needOp('(')
        if (isWord('select')) {
          const sub = select()
          needOp(')')
          l = { k: 'in', e: l, list: null, sub, not: neg }
        } else {
          const list = [expr()]
          while (op(',')) list.push(expr())
          needOp(')')
          l = { k: 'in', e: l, list, sub: null, not: neg }
        }
      } else if (isWord('like') || isWord('ilike')) {
        const ci = isWord('ilike')
        i++
        l = { k: 'like', e: l, pattern: other(), not: neg, ci }
      } else {
        if (neg) fail()
        return l
      }
    }
  }
  function other(): Expr {
    let l = additive()
    while (isOp('||')) {
      i++
      l = { k: 'bin', op: '||', l, r: additive() }
    }
    return l
  }
  function additive(): Expr {
    let l = multiplicative()
    for (;;) {
      if (op('+')) l = { k: 'bin', op: '+', l, r: multiplicative() }
      else if (op('-')) l = { k: 'bin', op: '-', l, r: multiplicative() }
      else return l
    }
  }
  function multiplicative(): Expr {
    let l = unary()
    for (;;) {
      if (op('*')) l = { k: 'bin', op: '*', l, r: unary() }
      else if (op('/')) l = { k: 'bin', op: '/', l, r: unary() }
      else if (op('%')) l = { k: 'bin', op: '%', l, r: unary() }
      else return l
    }
  }
  function unary(): Expr {
    if (op('-')) {
      // a minus before a number literal makes a negative literal (so -2147483648 is an integer)
      const t = peek()
      if (t.t === 'num') return postfix(number('-' + t.v, (i++, t)))
      return { k: 'un', op: '-', e: unary() }
    }
    if (op('+')) return { k: 'un', op: '+', e: unary() }
    return postfix(primary())
  }
  function postfix(e: Expr): Expr {
    while (op('::')) e = { k: 'cast', e, type: type() }
    return e
  }
  function number(text: string, t: Tok): Expr {
    if (/^-?\d+$/.test(text)) {
      const n = Number(text)
      if (n >= -2147483648 && n <= 2147483647) return { k: 'lit', v: n, type: 'integer' }
      if (Number.isSafeInteger(n)) return { k: 'lit', v: n, type: 'bigint' }
      return { k: 'lit', v: n, type: 'numeric' }
    }
    const n = Number(text)
    if (!Number.isFinite(n)) fail(t)
    return { k: 'lit', v: n, type: 'numeric' }
  }
  function primary(): Expr {
    const t = peek()
    if (t.t === 'num') {
      i++
      return number(t.v, t)
    }
    if (t.t === 'str') {
      i++
      return { k: 'lit', v: t.v, type: 'unknown' }
    }
    if (t.t === 'op' && t.v === '(') {
      i++
      if (isWord('select')) {
        const sub = select()
        needOp(')')
        return { k: 'sub', sub }
      }
      const e = expr()
      needOp(')')
      return e
    }
    if (t.t === 'op' && t.v === '*') {
      i++
      return { k: 'star', table: null }
    }
    if (t.t !== 'id') fail()
    const w = t as Extract<Tok, { t: 'id' }>
    if (!w.quoted) {
      if (w.v === 'null') return (i++, { k: 'lit', v: null, type: 'unknown' })
      if (w.v === 'true') return (i++, { k: 'lit', v: true, type: 'boolean' })
      if (w.v === 'false') return (i++, { k: 'lit', v: false, type: 'boolean' })
      if (w.v === 'case') return caseExpr()
      if (w.v === 'exists') {
        i++
        needOp('(')
        const sub = select()
        needOp(')')
        return { k: 'exists', sub }
      }
      if (w.v === 'cast') {
        i++
        needOp('(')
        const e = expr()
        needWord('as')
        const ty = type()
        needOp(')')
        return { k: 'cast', e, type: ty }
      }
      if (RESERVED.has(w.v)) fail()
    }
    i++
    if (isOp('(')) {
      // a function call
      i++
      if (op('*')) {
        needOp(')')
        return { k: 'fn', name: w.v, args: [], distinct: false, star: true }
      }
      const distinct = word('distinct')
      if (!distinct) word('all')
      const args: Expr[] = []
      if (!isOp(')')) {
        args.push(expr())
        while (op(',')) args.push(expr())
      }
      needOp(')')
      return { k: 'fn', name: w.v, args, distinct, star: false }
    }
    if (op('.')) {
      if (op('*')) return { k: 'star', table: w.v }
      return { k: 'col', table: w.v, name: ident(true) }
    }
    return { k: 'col', table: null, name: w.v }
  }
  function caseExpr(): Expr {
    needWord('case')
    const operand = isWord('when') ? null : expr()
    const whens: [Expr, Expr][] = []
    while (word('when')) {
      const c = expr()
      needWord('then')
      whens.push([c, expr()])
    }
    if (!whens.length) fail()
    const els = word('else') ? expr() : null
    needWord('end')
    return { k: 'case', operand, whens, else: els }
  }

  function selectItems(): { e: Expr; alias: string | null }[] {
    const items: { e: Expr; alias: string | null }[] = []
    do {
      const e = expr()
      let alias: string | null = null
      if (word('as')) alias = ident(true)
      else if (peek().t === 'id' && !RESERVED.has((peek() as { v: string }).v)) alias = ident()
      items.push({ e, alias })
    } while (op(','))
    return items
  }

  function fromItem(): FromItem {
    let item: FromItem
    if (op('(')) {
      if (isWord('select')) {
        const sub = select()
        needOp(')')
        word('as')
        item = { k: 'subquery', sub, alias: ident() }
      } else {
        item = joined()
        needOp(')')
      }
    } else {
      const name = ident()
      let alias: string | null = null
      if (word('as')) alias = ident()
      else if (peek().t === 'id' && !RESERVED.has((peek() as { v: string }).v)) alias = ident()
      item = { k: 'table', name, alias }
    }
    return item
  }
  function joined(): FromItem {
    let l = fromItem()
    for (;;) {
      let type: 'inner' | 'left' | 'right' | 'full' | 'cross' | null = null
      if (word('cross')) {
        needWord('join')
        l = { k: 'join', type: 'cross', l, r: fromItem(), on: null }
        continue
      }
      if (word('join')) type = 'inner'
      else if (word('inner')) {
        needWord('join')
        type = 'inner'
      } else if (isWord('left') || isWord('right') || isWord('full')) {
        type = (peek() as { v: string }).v as 'left' | 'right' | 'full'
        i++
        word('outer')
        needWord('join')
      }
      if (!type) return l
      const r = fromItem()
      needWord('on')
      l = { k: 'join', type, l, r, on: expr() }
    }
  }

  function select(): Select {
    needWord('select')
    const distinct = word('distinct')
    if (!distinct) word('all')
    const items = selectItems()
    const from: FromItem[] = []
    if (word('from')) {
      from.push(joined())
      while (op(',')) from.push(joined())
    }
    const where = word('where') ? expr() : null
    const groupBy: Expr[] = []
    if (word('group')) {
      needWord('by')
      do groupBy.push(expr())
      while (op(','))
    }
    const having = word('having') ? expr() : null
    const orderBy: OrderItem[] = []
    if (word('order')) {
      needWord('by')
      do {
        const e = expr()
        const desc = word('desc') ? true : (word('asc'), false)
        let nullsFirst: boolean | null = null
        if (word('nulls')) {
          if (word('first')) nullsFirst = true
          else if (word('last')) nullsFirst = false
          else fail()
        }
        orderBy.push({ e, desc, nullsFirst })
      } while (op(','))
    }
    let limit: Expr | null = null
    let offset: Expr | null = null
    for (let n = 0; n < 2; n++) {
      if (word('limit')) limit = word('all') ? null : expr()
      else if (word('offset')) {
        offset = expr()
        word('rows') || word('row')
      }
    }
    return { k: 'select', distinct, items, from, where, groupBy, having, orderBy, limit, offset }
  }

  function returning() {
    return word('returning') ? selectItems() : null
  }

  function statement(): Statement {
    if (isWord('select')) {
      const s = select()
      if (!word('for')) return s
      needWord('update')
      if (word('nowait')) return { ...s, lock: 'nowait' }
      if (word('skip')) return (needWord('locked'), { ...s, lock: 'skip locked' })
      return { ...s, lock: 'wait' }
    }
    if (word('explain')) {
      const analyze = word('analyze')
      return { k: 'explain', stmt: statement(), analyze }
    }
    if (word('analyze')) return { k: 'analyze', table: peek().t === 'id' ? ident() : null }
    // transaction modes (BEGIN and SET TRANSACTION): ISOLATION LEVEL …, READ ONLY | READ WRITE, [NOT] DEFERRABLE; commas optional
    const modes = () => {
      let isolation: 'read committed' | 'repeatable read' | 'serializable' | null = null
      let readOnly: boolean | null = null
      for (;;) {
        if (word('isolation')) {
          needWord('level')
          if (word('serializable')) isolation = 'serializable'
          else if (word('repeatable')) {
            needWord('read')
            isolation = 'repeatable read'
          } else if (word('read')) {
            // READ UNCOMMITTED is treated as READ COMMITTED (PostgreSQL docs, SET TRANSACTION)
            if (word('committed') || word('uncommitted')) isolation = 'read committed'
            else fail()
          } else fail()
        } else if (isWord('read') && (isWord('only', 1) || isWord('write', 1))) {
          i++
          readOnly = word('only') ? true : (needWord('write'), false)
        } else if (word('not')) needWord('deferrable')
        else if (word('deferrable')) {
          // DEFERRABLE only matters to SERIALIZABLE READ ONLY transactions, which the model does not delay
        }
        else break
        op(',')
      }
      return { isolation, readOnly }
    }
    if (word('begin') || (isWord('start') && (i++, needWord('transaction'), true))) {
      if (!word('transaction')) word('work')
      return { k: 'txn', what: 'begin', ...modes() }
    }
    if (word('commit') || word('end')) {
      if (!word('transaction')) word('work')
      return { k: 'txn', what: 'commit', isolation: null, readOnly: null }
    }
    if (word('rollback') || word('abort')) {
      if (!word('transaction')) word('work')
      return { k: 'txn', what: 'rollback', isolation: null, readOnly: null }
    }
    if (isWord('set') && isWord('transaction', 1)) {
      i += 2
      const m = modes()
      if (m.isolation === null && m.readOnly === null) fail()
      return { k: 'set_txn', ...m }
    }
    if (word('vacuum')) return { k: 'vacuum', table: peek().t === 'id' ? ident() : null }
    if (word('checkpoint')) return { k: 'checkpoint' }
    if (word('create')) {
      const unique = word('unique')
      if (word('index')) {
        const name = isWord('on') ? null : ident()
        needWord('on')
        const table = ident()
        needOp('(')
        const cols = [ident()]
        while (op(',')) cols.push(ident())
        needOp(')')
        return { k: 'create_index', name, table, cols, unique }
      }
      if (unique) fail()
      needWord('table')
      let ifNotExists = false
      if (word('if')) {
        needWord('not')
        needWord('exists')
        ifNotExists = true
      }
      const name = ident()
      needOp('(')
      const cols: ColumnDef[] = []
      let primaryKey: string[] | null = null
      const uniques: string[][] = []
      do {
        if (word('primary')) {
          needWord('key')
          needOp('(')
          primaryKey = [ident()]
          while (op(',')) primaryKey.push(ident())
          needOp(')')
          continue
        }
        if (word('unique')) {
          needOp('(')
          const u = [ident()]
          while (op(',')) u.push(ident())
          needOp(')')
          uniques.push(u)
          continue
        }
        const col: ColumnDef = { name: ident(), type: type(), notNull: false, primaryKey: false, unique: false, default: null }
        for (;;) {
          if (word('not')) {
            needWord('null')
            col.notNull = true
          } else if (word('null')) col.notNull = false
          else if (word('primary')) {
            needWord('key')
            col.primaryKey = true
          } else if (word('unique')) col.unique = true
          else if (word('default')) col.default = other()
          else break
        }
        cols.push(col)
      } while (op(','))
      needOp(')')
      return { k: 'create_table', name, cols, primaryKey, uniques, ifNotExists }
    }
    if (word('drop')) {
      const what = word('table') ? 'drop_table' : word('index') ? 'drop_index' : fail()
      let ifExists = false
      if (word('if')) {
        needWord('exists')
        ifExists = true
      }
      const names = [ident()]
      while (op(',')) names.push(ident())
      return { k: what as 'drop_table' | 'drop_index', names, ifExists }
    }
    if (word('insert')) {
      needWord('into')
      const table = ident()
      let cols: string[] | null = null
      if (isOp('(') && !isWord('select', 1)) {
        i++
        cols = [ident()]
        while (op(',')) cols.push(ident())
        needOp(')')
      }
      if (word('values')) {
        const rows: Expr[][] = []
        do {
          needOp('(')
          const row = [isWord('default') ? (i++, { k: 'fn', name: '__default', args: [], distinct: false, star: false } as Expr) : expr()]
          while (op(',')) row.push(isWord('default') ? (i++, { k: 'fn', name: '__default', args: [], distinct: false, star: false } as Expr) : expr())
          needOp(')')
          rows.push(row)
        } while (op(','))
        return { k: 'insert', table, cols, rows, select: null, returning: returning() }
      }
      if (isWord('select')) return { k: 'insert', table, cols, rows: null, select: select(), returning: returning() }
      fail()
    }
    if (word('update')) {
      const table = ident()
      let alias: string | null = null
      if (word('as')) alias = ident()
      else if (!isWord('set')) alias = ident()
      needWord('set')
      const sets: [string, Expr][] = []
      do {
        const c = ident(true)
        needOp('=')
        sets.push([c, isWord('default') ? (i++, { k: 'fn', name: '__default', args: [], distinct: false, star: false }) : expr()])
      } while (op(','))
      const where = word('where') ? expr() : null
      return { k: 'update', table, alias, sets, where, returning: returning() }
    }
    if (word('delete')) {
      needWord('from')
      const table = ident()
      let alias: string | null = null
      if (word('as')) alias = ident()
      else if (peek().t === 'id' && !RESERVED.has((peek() as { v: string }).v)) alias = ident()
      const where = word('where') ? expr() : null
      return { k: 'delete', table, alias, where, returning: returning() }
    }
    return fail()
  }

  const out: Statement[] = []
  for (;;) {
    while (op(';'));
    if (peek().t === 'end') break
    out.push(statement())
    if (!isOp(';') && peek().t !== 'end') fail()
  }
  return out
}
