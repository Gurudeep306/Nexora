/*
  The planner and executor: a SELECT becomes a tree of plan nodes (the ones
  PostgreSQL's EXPLAIN shows: Seq Scan, Index Scan, Nested Loop, Hash Join
  over Hash, Merge Join, Sort, Aggregate, HashAggregate, Unique, Limit,
  Subquery Scan, Result), each one a generator of rows.

  Choosing between plans uses a simple cost model with PostgreSQL's default
  constants (seq_page_cost 1, random_page_cost 4, cpu_tuple_cost 0.01,
  cpu_index_tuple_cost 0.005, cpu_operator_cost 0.0025) and the shapes of
  its formulas (costsize.c), and row estimates from exact statistics
  (catalog.ts). It is simpler than PostgreSQL's: joins are planned in FROM
  order (with both orders tried for two tables), and there is no
  Materialize, Bitmap Scan or parallel plan. README lists the differences.
*/
// verbatim-output: PostgreSQL (EXPLAIN node names, its lines and error messages)
import type { Expr, FromItem, Select } from './parser.ts'
import { compile, deparse, aggregateValues, type AggState, type Column, type Compiled, type Ctx, type Env, type SubPlan, commonType, typeName } from './expr.ts'
import type { Catalog, Index, Table, TableStats } from './catalog.ts'
import type { SqlType, Value } from './storage.ts'
import { compareForSort, compareNonNull, hashKey, SqlError } from './values.ts'
import { ln, LN_2 } from '../../core/math.ts'

export const COST = { seqPage: 1, randomPage: 4, cpuTuple: 0.01, cpuIndexTuple: 0.005, cpuOperator: 0.0025 }

export interface PlanNode {
  type: string
  /** 'on t1', 'using t1_pkey on t1 x', join type… as EXPLAIN prints after the node name */
  label: string
  startup: number
  total: number
  rows: number
  width: number
  /** extra lines: Filter, Index Cond, Hash Cond, Sort Key, Group Key… */
  props: [string, string][]
  children: PlanNode[]
  columns: Column[]
  run: (outer: Env | null) => Iterable<Value[]>
  /** how many rows it produced, for EXPLAIN ANALYZE (counted when run) */
  actual?: { rows: number; loops: number }
}

const err = (code: string, msg: string): never => {
  throw new SqlError(code, msg)
}

const clampRows = (r: number) => (r <= 1 ? 1 : Math.round(r))

export interface PlanContext {
  catalog: Catalog
  /** where errors and events go: page reads happen inside heap and index access */
  onIndexScan?: (index: string) => void
  /** a counter for SubPlan numbers in EXPLAIN */
  subplans: { n: number }
}

/** counts rows and loops as a node runs (EXPLAIN ANALYZE) */
function counted(node: PlanNode): PlanNode {
  const run = node.run
  node.actual = { rows: 0, loops: 0 }
  node.run = function* (outer) {
    node.actual!.loops++
    for (const r of run(outer)) {
      node.actual!.rows++
      yield r
    }
  }
  return node
}

// ---------------------------------------------------------------- selectivity

interface RelInfo {
  /** the alias the query uses */
  alias: string
  columns: Column[]
  table: Table | null
  stats: TableStats | null
  /** where this relation's columns start in a joined row */
  offset: number
  /** the columns the query reads from this relation (null: all of them); an index holding them all allows an index-only scan */
  needed?: Set<number> | null
}

const DEFAULT_EQ_SEL = 0.005
const DEFAULT_INEQ_SEL = 1 / 3
const DEFAULT_RANGE_INEQ_SEL = 0.005

function isConst(e: Expr): boolean {
  if (e.k === 'lit') return true
  if (e.k === 'un') return isConst(e.e)
  if (e.k === 'cast') return isConst(e.e)
  if (e.k === 'bin' && ['+', '-', '*', '/', '%', '||'].includes(e.op)) return isConst(e.l) && isConst(e.r)
  return false
}
function constValue(e: Expr): Value {
  try {
    const c = compile(e, { columns: [], outer: null, plan: () => err('0A000', 'no subqueries here'), agg: null })
    return c.eval({ row: [], outer: null })
  } catch {
    return null
  }
}

/** which relation a plain column reference belongs to, and its column number there */
function colOf(e: Expr, rels: RelInfo[]): { rel: RelInfo; col: number } | null {
  if (e.k !== 'col') return null
  let found: { rel: RelInfo; col: number } | null = null
  for (const r of rels) {
    if (e.table && e.table !== r.alias) continue
    const c = r.columns.findIndex((x) => x.name === e.name)
    if (c >= 0) {
      if (found) return null
      found = { rel: r, col: c }
    }
  }
  return found
}

/** the share of rows a condition keeps, from the statistics (PostgreSQL's clauselist_selectivity, simplified) */
function selectivity(e: Expr, rels: RelInfo[]): number {
  switch (e.k) {
    case 'bin': {
      if (e.op === 'and') return selectivity(e.l, rels) * selectivity(e.r, rels)
      if (e.op === 'or') {
        const a = selectivity(e.l, rels)
        const b = selectivity(e.r, rels)
        return a + b - a * b
      }
      if (!['=', '<>', '<', '>', '<=', '>='].includes(e.op)) return 0.5
      let l = e.l
      let r = e.r
      let op = e.op
      if (!colOf(l, rels) && colOf(r, rels)) {
        ;[l, r] = [r, l]
        op = ({ '<': '>', '>': '<', '<=': '>=', '>=': '<=' } as Record<string, string>)[op] ?? op
      }
      const a = colOf(l, rels)
      const b = colOf(r, rels)
      if (a && b) {
        if (op !== '=') return DEFAULT_INEQ_SEL
        const na = a.rel.stats?.cols[a.col].nDistinct || 1
        const nb = b.rel.stats?.cols[b.col].nDistinct || 1
        return 1 / Math.max(na, nb)
      }
      if (a && a.rel.stats) {
        const st = a.rel.stats.cols[a.col]
        const n = a.rel.stats.rows
        if (!n) return op === '=' ? DEFAULT_EQ_SEL : DEFAULT_INEQ_SEL
        if (isConst(r)) {
          const v = constValue(r)
          if (v === null) return 0
          let count = 0
          try {
            for (const x of st.sorted) {
              const c = compareNonNull(x, v)
              if ((op === '=' && c === 0) || (op === '<>' && c !== 0) || (op === '<' && c < 0) || (op === '>' && c > 0) || (op === '<=' && c <= 0) || (op === '>=' && c >= 0)) count++
            }
          } catch {
            return op === '=' ? DEFAULT_EQ_SEL : DEFAULT_INEQ_SEL
          }
          return count / n
        }
        // compared with a parameter or a subquery: an average value
        if (op === '=') return st.nDistinct ? (1 - st.nullFrac) / st.nDistinct : DEFAULT_EQ_SEL
        if (op === '<>') return 1 - (st.nDistinct ? 1 / st.nDistinct : DEFAULT_EQ_SEL)
        return DEFAULT_INEQ_SEL
      }
      return op === '=' ? DEFAULT_EQ_SEL : DEFAULT_INEQ_SEL
    }
    case 'un':
      return e.op === 'not' ? 1 - selectivity(e.e, rels) : 0.5
    case 'isnull': {
      const a = colOf(e.e, rels)
      const f = a?.rel.stats ? a.rel.stats.cols[a.col].nullFrac : 0.005
      return e.not ? 1 - f : f
    }
    case 'between': {
      if (colOf(e.e, rels) && isConst(e.lo) && isConst(e.hi)) {
        const s = selectivity({ k: 'bin', op: 'and', l: { k: 'bin', op: '>=', l: e.e, r: e.lo }, r: { k: 'bin', op: '<=', l: e.e, r: e.hi } }, rels)
        return e.not ? 1 - s : s
      }
      return e.not ? 1 - DEFAULT_RANGE_INEQ_SEL : DEFAULT_RANGE_INEQ_SEL
    }
    case 'in':
      if (e.list) return Math.min(1, e.list.reduce((s, x) => s + selectivity({ k: 'bin', op: '=', l: e.e, r: x }, rels), 0))
      return 0.5
    case 'like':
      return e.not ? 1 - DEFAULT_EQ_SEL : DEFAULT_EQ_SEL
    case 'exists':
      return 0.5
    default:
      return 0.5
  }
}

// ---------------------------------------------------------------- helpers

function conjuncts(e: Expr | null): Expr[] {
  if (!e) return []
  if (e.k === 'bin' && e.op === 'and') return [...conjuncts(e.l), ...conjuncts(e.r)]
  return [e]
}

/** does the expression contain an aggregate call (not counting ones inside subqueries)? */
export function hasAggregate(e: Expr | null): boolean {
  if (!e) return false
  switch (e.k) {
    case 'fn':
      return ['count', 'sum', 'avg', 'min', 'max'].includes(e.name) || e.args.some(hasAggregate)
    case 'un':
    case 'isnull':
    case 'isbool':
    case 'cast':
      return hasAggregate(e.e)
    case 'bin':
      return hasAggregate(e.l) || hasAggregate(e.r)
    case 'between':
      return hasAggregate(e.e) || hasAggregate(e.lo) || hasAggregate(e.hi)
    case 'in':
      return hasAggregate(e.e) || (e.list ?? []).some(hasAggregate)
    case 'like':
      return hasAggregate(e.e) || hasAggregate(e.pattern)
    case 'case':
      return hasAggregate(e.operand) || e.whens.some(([a, b]) => hasAggregate(a) || hasAggregate(b)) || hasAggregate(e.else)
    default:
      return false
  }
}

/** the relations (by alias) an expression's own-level columns come from */
function relsOf(e: Expr, rels: RelInfo[]): Set<string> | null {
  const out = new Set<string>()
  let ok = true
  const visit = (x: Expr | null) => {
    if (!x || !ok) return
    switch (x.k) {
      case 'col': {
        const matches = rels.filter((r) => (!x.table || x.table === r.alias) && r.columns.some((c) => c.name === x.name))
        if (matches.length === 1) out.add(matches[0].alias)
        else if (matches.length > 1) ok = false
        return
      }
      case 'un':
      case 'isnull':
      case 'isbool':
      case 'cast':
        return visit(x.e)
      case 'bin':
        visit(x.l)
        return visit(x.r)
      case 'between':
        visit(x.e)
        visit(x.lo)
        return visit(x.hi)
      case 'in':
        visit(x.e)
        x.list?.forEach(visit)
        if (x.sub) subqueryRefs(x.sub)
        return
      case 'like':
        visit(x.e)
        return visit(x.pattern)
      case 'case':
        visit(x.operand)
        x.whens.forEach(([a, b]) => (visit(a), visit(b)))
        return visit(x.else)
      case 'fn':
        return x.args.forEach(visit)
      case 'exists':
      case 'sub':
        return subqueryRefs(x.sub)
    }
  }
  // a correlated subquery's references to this level count too (by qualified name; unqualified ones are resolved later)
  const subqueryRefs = (s: Select) => {
    const walk = (x: Expr | null) => {
      if (!x) return
      if (x.k === 'col' && x.table && rels.some((r) => r.alias === x.table) && !s.from.some((f) => f.k === 'table' && (f.alias ?? f.name) === x.table)) out.add(x.table)
      if (x.k === 'col' && !x.table) ok = ok && true
      for (const v of Object.values(x)) {
        if (v && typeof v === 'object' && 'k' in (v as object)) walk(v as Expr)
        if (Array.isArray(v)) for (const y of v) if (y && typeof y === 'object') Array.isArray(y) ? y.forEach((z) => z && typeof z === 'object' && 'k' in z && walk(z as Expr)) : 'k' in y && walk(y as Expr)
      }
    }
    for (const it of s.items) walk(it.e)
    walk(s.where)
    walk(s.having)
    s.groupBy.forEach(walk)
    // unqualified names inside a subquery may refer to this level: be safe and treat as touching every relation
    const unqualified = (x: Expr | null): boolean => {
      if (!x) return false
      if (x.k === 'col' && !x.table) return !s.from.some((f) => f.k === 'table') ? true : false
      return false
    }
    if ([...s.items.map((i) => i.e), s.where].some(unqualified)) rels.forEach((r) => out.add(r.alias))
  }
  visit(e)
  return ok ? out : null
}

// ---------------------------------------------------------------- scans

function seqScan(rel: RelInfo, filters: Expr[], ctx: Ctx): PlanNode {
  const t = rel.table!
  const st = rel.stats!
  const scope: Ctx = { ...ctx, columns: rel.columns, agg: null }
  const conds = filters.map((f) => compile(f, scope))
  const sel = filters.reduce((s, f) => s * selectivity(f, [rel]), 1)
  const total = st.pages * COST.seqPage + st.rows * COST.cpuTuple + st.rows * filters.length * COST.cpuOperator
  const node: PlanNode = {
    type: 'Seq Scan',
    label: `on ${t.name}${rel.alias !== t.name ? ' ' + rel.alias : ''}`,
    startup: 0,
    total,
    rows: clampRows(st.rows * sel),
    width: st.width,
    props: conds.length ? [['Filter', andText(conds)]] : [],
    children: [],
    columns: rel.columns,
    run: function* (outer) {
      for (const { values } of t.heap.scan()) {
        const env = { row: values, outer }
        if (conds.every((c) => c.eval(env) === true)) yield values
      }
    },
  }
  return counted(node)
}

const andText = (cs: Compiled[]) => (cs.length === 1 ? cs[0].text : `(${cs.map((c) => c.text).join(' AND ')})`)

interface IndexBound {
  op: string
  value: Compiled
}

/** an index scan if one fits a condition on the index's first column; null otherwise */
function indexScans(rel: RelInfo, idx: Index, filters: Expr[], ctx: Ctx): PlanNode[] {
  const t = rel.table!
  const st = rel.stats!
  const scope: Ctx = { ...ctx, columns: rel.columns, agg: null }
  const first = idx.cols[0]
  const used: Expr[] = []
  const bounds: IndexBound[] = []
  for (const f of filters) {
    const parts: { col: Expr; op: string; other: Expr }[] = []
    if (f.k === 'bin' && ['=', '<', '>', '<=', '>='].includes(f.op)) {
      parts.push({ col: f.l, op: f.op, other: f.r })
      parts.push({ col: f.r, op: ({ '<': '>', '>': '<', '<=': '>=', '>=': '<=' } as Record<string, string>)[f.op] ?? f.op, other: f.l })
    } else if (f.k === 'between' && !f.not) {
      parts.push({ col: f.e, op: 'between', other: f.e })
    }
    for (const p of parts) {
      const c = colOf(p.col, [rel])
      if (!c || c.col !== first) continue
      if (p.op === 'between' && f.k === 'between') {
        const lo = compile(f.lo, scope)
        const hi = compile(f.hi, scope)
        if (lo.levels.has(0) || hi.levels.has(0) || lo.hasSubquery || hi.hasSubquery) continue
        bounds.push({ op: '>=', value: lo }, { op: '<=', value: hi })
        used.push(f)
        break
      }
      const other = compile(p.other, scope)
      // the other side must not read this row (a constant, or a column of an enclosing query)
      if (other.levels.has(0) || other.hasSubquery) continue
      try {
        commonType(rel.columns[first].type, other.type, 'index')
      } catch {
        continue
      }
      bounds.push({ op: p.op, value: other })
      used.push(f)
      break
    }
  }
  if (!bounds.length) return []
  const rest = filters.filter((f) => !used.includes(f))
  const restC = rest.map((f) => compile(f, scope))
  const condSel = used.reduce((s, f) => s * selectivity(f, [rel]), 1)
  const sel = condSel * rest.reduce((s, f) => s * selectivity(f, [rel]), 1)
  const n = st.rows
  const tuples = Math.max(1, condSel * n)
  // PostgreSQL's index cost, simplified: descend, read the leaf pages holding the matches, then the heap pages
  const leafPages = Math.max(1, idx.tree.pageCount())
  const indexPages = Math.max(1, Math.ceil(condSel * leafPages))
  const descent = Math.ceil(ln(Math.max(2, n)) / LN_2) * COST.cpuOperator + (idx.tree.height() + 1) * 50 * COST.cpuOperator
  // PostgreSQL's index_pages_fetched (Mackert and Lohman), rounded up to whole pages as costsize.c does
  const pagesFetched = Math.ceil(Math.min(st.pages, (2 * st.pages * tuples) / (2 * st.pages + tuples)))
  const maxIO = pagesFetched * COST.randomPage
  const minIO = COST.randomPage + (Math.ceil(condSel * st.pages) - 1) * COST.seqPage
  const corr = st.cols[first].correlation
  const heapIO = maxIO + corr * corr * (Math.max(minIO, 0) - maxIO)
  const indexCost = descent + indexPages * COST.randomPage + tuples * (COST.cpuIndexTuple + COST.cpuOperator)
  const restCost = tuples * rest.length * COST.cpuOperator
  const colName = rel.columns[first].name
  const condText = bounds.map((b) => `(${colName} ${b.op} ${b.value.text})`).join(' AND ')
  const cond = bounds.length === 1 ? condText : `(${condText})`
  const filterProps: [string, string][] = restC.length ? [['Filter', andText(restC)]] : []
  const on = `${t.name}${rel.alias !== t.name ? ' ' + rel.alias : ''}`
  const rows = clampRows(n * sel)

  /** the index entries the bounds select, in key order */
  const entries = (outer: Env | null) => {
    const env0 = { row: [] as Value[], outer }
    let lo: Value[] | undefined
    let hi: Value[] | undefined
    let loIn = true
    let hiIn = true
    for (const b of bounds) {
      const v = b.value.eval(env0)
      if (v === null) return []
      if (b.op === '=' || b.op === '>=' || b.op === '>') {
        if (!lo || compareNonNull(v, lo[0]) > 0 || (compareNonNull(v, lo[0]) === 0 && b.op === '>')) {
          lo = [v]
          loIn = b.op !== '>'
        }
      }
      if (b.op === '=' || b.op === '<=' || b.op === '<') {
        if (!hi || compareNonNull(v, hi[0]) < 0 || (compareNonNull(v, hi[0]) === 0 && b.op === '<')) {
          hi = [v]
          hiIn = b.op !== '<'
        }
      }
    }
    // NULLs sort last in the index: rows whose key is NULL never match a comparison
    return idx.tree.rangeEntries({ lo, loInclusive: loIn, hi, hiInclusive: hiIn }).filter((e) => e.key[0] !== null)
  }
  const keep = (values: Value[], outer: Env | null) => restC.every((c) => c.eval({ row: values, outer }) === true)

  const paths: PlanNode[] = []
  // 1. Index Scan: each match in key order, its heap page read for it (random reads unless the table is in key order)
  paths.push(counted({
    type: 'Index Scan',
    label: `using ${idx.name} on ${on}`,
    startup: descent,
    total: indexCost + heapIO + tuples * COST.cpuTuple + restCost,
    rows,
    width: st.width,
    props: [['Index Cond', cond], ...filterProps],
    children: [],
    columns: rel.columns,
    run: function* (outer) {
      for (const e of entries(outer)) {
        const values = t.heap.get(e.tid)
        if (values && keep(values, outer)) yield values
      }
    },
  }))

  // 2. Bitmap Heap Scan over a Bitmap Index Scan: the matches' TIDs first, then each heap page once, in page order
  //    (PostgreSQL's cost_bitmap_heap_scan: the cost per page falls from random_page_cost toward seq_page_cost as more of the table is read)
  const T = Math.max(1, st.pages)
  const costPerPage = pagesFetched >= 2 ? COST.randomPage - (COST.randomPage - COST.seqPage) * Math.sqrt(pagesFetched / T) : COST.randomPage
  const bitmapIndex: PlanNode = counted({
    type: 'Bitmap Index Scan',
    label: `on ${idx.name}`,
    startup: 0,
    total: indexCost,
    rows: clampRows(tuples),
    width: 0,
    props: [['Index Cond', cond]],
    children: [],
    columns: [],
    run: () => [],
  })
  paths.push(counted({
    type: 'Bitmap Heap Scan',
    label: `on ${on}`,
    startup: indexCost + 0.1 * COST.cpuOperator * tuples,
    total: indexCost + 0.1 * COST.cpuOperator * tuples + pagesFetched * costPerPage + tuples * (COST.cpuTuple + COST.cpuOperator) + restCost,
    rows,
    width: st.width,
    props: [['Recheck Cond', cond], ...filterProps],
    children: [bitmapIndex],
    columns: rel.columns,
    run: function* (outer) {
      bitmapIndex.actual!.loops++
      const tids = entries(outer).map((e) => e.tid)
      bitmapIndex.actual!.rows += tids.length
      tids.sort((a, b) => a.page - b.page || a.slot - b.slot)
      for (const tid of tids) {
        const values = t.heap.get(tid)
        if (values && keep(values, outer)) yield values
      }
    },
  }))

  // 3. Index Only Scan: when every column the query reads is in the index, the heap is never read
  //    (stage 1 has no row versions, so every row is visible and no heap check is needed)
  const needed = rel.needed
  if (needed && [...needed].every((c) => idx.cols.includes(c)) && rest.every((f) => [...(relCols(f, rel) ?? [-1])].every((c) => idx.cols.includes(c)))) {
    paths.push(counted({
      type: 'Index Only Scan',
      label: `using ${idx.name} on ${on}`,
      startup: descent,
      total: indexCost + tuples * COST.cpuTuple + restCost,
      rows,
      width: st.width,
      props: [['Index Cond', cond], ...filterProps],
      children: [],
      columns: rel.columns,
      run: function* (outer) {
        for (const e of entries(outer)) {
          const values: Value[] = rel.columns.map(() => null)
          idx.cols.forEach((c, k) => (values[c] = e.key[k]))
          if (keep(values, outer)) yield values
        }
      },
    }))
  }
  return paths
}

/** the columns of one relation an expression reads (null when it cannot tell) */
function relCols(e: Expr, rel: RelInfo): Set<number> | null {
  const out = new Set<number>()
  let ok = true
  walkExpr(e, (x) => {
    if (x.k === 'star') ok = false
    if (x.k !== 'col') return
    if (x.table && x.table !== rel.alias) return
    const c = rel.columns.findIndex((col) => col.name === x.name)
    if (c >= 0) out.add(c)
  })
  return ok ? out : null
}

/** every expression inside an expression, subqueries included */
function walkExpr(e: Expr | null, f: (x: Expr) => void) {
  if (!e) return
  f(e)
  switch (e.k) {
    case 'un':
    case 'isnull':
    case 'isbool':
    case 'cast':
      return walkExpr(e.e, f)
    case 'bin':
      walkExpr(e.l, f)
      return walkExpr(e.r, f)
    case 'between':
      walkExpr(e.e, f)
      walkExpr(e.lo, f)
      return walkExpr(e.hi, f)
    case 'in':
      walkExpr(e.e, f)
      e.list?.forEach((x) => walkExpr(x, f))
      if (e.sub) walkSelect(e.sub, f)
      return
    case 'like':
      walkExpr(e.e, f)
      return walkExpr(e.pattern, f)
    case 'case':
      walkExpr(e.operand, f)
      e.whens.forEach(([a, b]) => (walkExpr(a, f), walkExpr(b, f)))
      return walkExpr(e.else, f)
    case 'fn':
      return e.args.forEach((x) => walkExpr(x, f))
    case 'exists':
    case 'sub':
      return walkSelect(e.sub, f)
  }
}

function walkFrom(item: FromItem, f: (x: Expr) => void) {
  if (item.k === 'join') {
    walkFrom(item.l, f)
    walkFrom(item.r, f)
    walkExpr(item.on, f)
  } else if (item.k === 'subquery') walkSelect(item.sub, f)
}

function walkSelect(s: Select, f: (x: Expr) => void) {
  s.items.forEach((i) => walkExpr(i.e, f))
  s.from.forEach((x) => walkFrom(x, f))
  walkExpr(s.where, f)
  s.groupBy.forEach((x) => walkExpr(x, f))
  walkExpr(s.having, f)
  s.orderBy.forEach((o) => walkExpr(o.e, f))
}

/** the columns a whole query reads from a relation: every reference by its alias, or by a name only it has; * means all */
function neededColumns(sel: Select, rel: RelInfo, rels: RelInfo[]): Set<number> | null {
  const out = new Set<number>()
  let all = false
  walkSelect(sel, (x) => {
    if (x.k === 'star' && (!x.table || x.table === rel.alias)) all = true
    if (x.k !== 'col') return
    if (x.table && x.table !== rel.alias) return
    const c = rel.columns.findIndex((col) => col.name === x.name)
    if (c < 0) return
    // an unqualified name another relation also has is counted here too (the query itself decides; this only keeps the scan safe)
    void rels
    out.add(c)
  })
  return all ? null : out
}

// ---------------------------------------------------------------- joins

type JoinType = 'inner' | 'left' | 'right' | 'full' | 'cross'

const JOIN_LABEL: Record<JoinType, string> = { inner: '', cross: '', left: 'Left', right: 'Right', full: 'Full' }

interface Side {
  node: PlanNode
  rels: RelInfo[]
}

function joinedColumns(l: Side, r: Side) {
  return [...l.node.columns, ...r.node.columns]
}

function nestedLoop(type: JoinType, l: Side, r: Side, conds: Expr[], ctx: Ctx, rels: RelInfo[]): PlanNode {
  const scope: Ctx = { ...ctx, columns: joinedColumns(l, r), agg: null }
  const cs = conds.map((c) => compile(c, scope))
  const sel = conds.reduce((s, c) => s * selectivity(c, rels), 1)
  const rows = joinRows(type, l.node.rows, r.node.rows, sel)
  const total = l.node.total + l.node.rows * r.node.total + l.node.rows * r.node.rows * (COST.cpuTuple + cs.length * COST.cpuOperator)
  const lw = l.node.columns.length
  const rw = r.node.columns.length
  const node: PlanNode = {
    type: 'Nested Loop',
    label: JOIN_LABEL[type] ? `${JOIN_LABEL[type]} Join` : '',
    startup: l.node.startup + r.node.startup,
    total,
    rows,
    width: l.node.width + r.node.width,
    props: cs.length ? [['Join Filter', andText(cs)]] : [],
    children: [l.node, r.node],
    columns: joinedColumns(l, r),
    run: function* (outer) {
      const rightRows = type === 'right' || type === 'full' ? [...r.node.run(outer)] : null
      const matchedRight = rightRows ? new Array(rightRows.length).fill(false) : null
      for (const lr of l.node.run(outer)) {
        let matched = false
        const rs = rightRows ?? r.node.run(outer)
        let i = 0
        for (const rr of rs) {
          const row = [...lr, ...rr]
          if (cs.every((c) => c.eval({ row, outer }) === true)) {
            matched = true
            if (matchedRight) matchedRight[i] = true
            yield row
          }
          i++
        }
        if (!matched && (type === 'left' || type === 'full')) yield [...lr, ...new Array(rw).fill(null)]
      }
      if (rightRows) for (let i = 0; i < rightRows.length; i++) if (!matchedRight![i]) yield [...new Array(lw).fill(null), ...rightRows[i]]
    },
  }
  return counted(node)
}

function joinRows(type: JoinType, lr: number, rr: number, sel: number) {
  const inner = lr * rr * sel
  if (type === 'left') return clampRows(Math.max(inner, lr))
  if (type === 'right') return clampRows(Math.max(inner, rr))
  if (type === 'full') return clampRows(Math.max(inner, lr + rr))
  return clampRows(inner)
}

/** an equality between one column of each side: a key for hash and merge joins */
function equiKeys(conds: Expr[], l: Side, r: Side) {
  const keys: { l: Expr; r: Expr; cond: Expr }[] = []
  for (const c of conds) {
    if (c.k !== 'bin' || c.op !== '=') continue
    const a = relsOf(c.l, [...l.rels, ...r.rels])
    const b = relsOf(c.r, [...l.rels, ...r.rels])
    if (!a || !b || !a.size || !b.size) continue
    const inL = (s: Set<string>) => [...s].every((x) => l.rels.some((q) => q.alias === x))
    const inR = (s: Set<string>) => [...s].every((x) => r.rels.some((q) => q.alias === x))
    if (inL(a) && inR(b)) keys.push({ l: c.l, r: c.r, cond: c })
    else if (inR(a) && inL(b)) keys.push({ l: c.r, r: c.l, cond: c })
  }
  return keys
}

function hashJoin(type: JoinType, l: Side, r: Side, conds: Expr[], ctx: Ctx, rels: RelInfo[]): PlanNode | null {
  const keys = equiKeys(conds, l, r)
  if (!keys.length || type === 'cross') return null
  const lk = keys.map((k) => compile(k.l, { ...ctx, columns: l.node.columns, agg: null }))
  const rk = keys.map((k) => compile(k.r, { ...ctx, columns: r.node.columns, agg: null }))
  for (let i = 0; i < keys.length; i++) {
    try {
      commonType(lk[i].type, rk[i].type, 'JOIN')
    } catch {
      return null
    }
  }
  const rest = conds.filter((c) => !keys.some((k) => k.cond === c))
  const scope: Ctx = { ...ctx, columns: joinedColumns(l, r), agg: null }
  const restC = rest.map((c) => compile(c, scope))
  const hashCond = keys.map((_k, i) => `(${lk[i].text} = ${rk[i].text})`)
  const sel = conds.reduce((s, c) => s * selectivity(c, rels), 1)
  const rows = joinRows(type, l.node.rows, r.node.rows, sel)
  const build = r.node.total + (COST.cpuOperator * keys.length + COST.cpuTuple) * r.node.rows
  const total = l.node.total + build + COST.cpuOperator * keys.length * l.node.rows + COST.cpuTuple * rows
  const hashNode: PlanNode = { type: 'Hash', label: '', startup: r.node.total, total: r.node.total, rows: r.node.rows, width: r.node.width, props: [], children: [r.node], columns: r.node.columns, run: (o) => r.node.run(o) }
  const lw = l.node.columns.length
  const rw = r.node.columns.length
  const node: PlanNode = {
    type: 'Hash Join',
    label: JOIN_LABEL[type] ? `${JOIN_LABEL[type]} Join` : '',
    startup: build,
    total,
    rows,
    width: l.node.width + r.node.width,
    props: [['Hash Cond', hashCond.length === 1 ? hashCond[0] : `(${hashCond.join(' AND ')})`], ...(restC.length ? ([['Join Filter', andText(restC)]] as [string, string][]) : [])],
    children: [l.node, counted(hashNode)],
    columns: joinedColumns(l, r),
    run: function* (outer) {
      // build: hash the inner side's rows by their key (rows with a NULL key never match)
      const table = new Map<string, number[]>()
      const inner = [...hashNode.run(outer)]
      inner.forEach((rr, i) => {
        const key = rk.map((k) => k.eval({ row: rr, outer }))
        if (key.some((v) => v === null)) return
        const h = hashKey(key)
        table.set(h, [...(table.get(h) ?? []), i])
      })
      const matchedRight = new Array(inner.length).fill(false)
      for (const lr of l.node.run(outer)) {
        const key = lk.map((k) => k.eval({ row: lr, outer }))
        let matched = false
        if (!key.some((v) => v === null)) {
          for (const i of table.get(hashKey(key)) ?? []) {
            const row = [...lr, ...inner[i]]
            if (restC.every((c) => c.eval({ row, outer }) === true)) {
              matched = true
              matchedRight[i] = true
              yield row
            }
          }
        }
        if (!matched && (type === 'left' || type === 'full')) yield [...lr, ...new Array(rw).fill(null)]
      }
      if (type === 'right' || type === 'full') for (let i = 0; i < inner.length; i++) if (!matchedRight[i]) yield [...new Array(lw).fill(null), ...inner[i]]
    },
  }
  return counted(node)
}

function sortNode(child: PlanNode, keys: { c: Compiled; desc: boolean; nullsFirst: boolean }[], text: string[], outer: Ctx): PlanNode {
  void outer
  const n = Math.max(2, child.rows)
  const startup = child.total + 2 * COST.cpuOperator * n * (ln(n) / LN_2)
  const node: PlanNode = {
    type: 'Sort',
    label: '',
    startup,
    total: startup + COST.cpuOperator * child.rows,
    rows: child.rows,
    width: child.width,
    props: [['Sort Key', text.join(', ')]],
    children: [child],
    columns: child.columns,
    run: function* (o) {
      const rows = [...child.run(o)].map((row, i) => ({ row, i, keys: keys.map((k) => k.c.eval({ row, outer: o })) }))
      rows.sort((a, b) => {
        for (let j = 0; j < keys.length; j++) {
          const c = compareForSort(a.keys[j], b.keys[j], keys[j].desc, keys[j].nullsFirst)
          if (c) return c
        }
        return a.i - b.i
      })
      for (const r of rows) yield r.row
    },
  }
  return counted(node)
}

function mergeJoin(type: JoinType, l: Side, r: Side, conds: Expr[], ctx: Ctx, rels: RelInfo[]): PlanNode | null {
  const keys = equiKeys(conds, l, r)
  if (!keys.length || type === 'cross' || keys.length !== conds.length) return null
  const lk = keys.map((k) => compile(k.l, { ...ctx, columns: l.node.columns, agg: null }))
  const rk = keys.map((k) => compile(k.r, { ...ctx, columns: r.node.columns, agg: null }))
  for (let i = 0; i < keys.length; i++) {
    try {
      commonType(lk[i].type, rk[i].type, 'JOIN')
    } catch {
      return null
    }
  }
  const ls = sortNode(l.node, lk.map((c) => ({ c, desc: false, nullsFirst: false })), lk.map((c) => c.text), ctx)
  const rs = sortNode(r.node, rk.map((c) => ({ c, desc: false, nullsFirst: false })), rk.map((c) => c.text), ctx)
  const sel = conds.reduce((s, c) => s * selectivity(c, rels), 1)
  const rows = joinRows(type, l.node.rows, r.node.rows, sel)
  const total = ls.total + rs.total + COST.cpuOperator * (l.node.rows + r.node.rows) + COST.cpuTuple * rows
  const lw = l.node.columns.length
  const rw = r.node.columns.length
  const cond = keys.map((_k, i) => `(${lk[i].text} = ${rk[i].text})`)
  const node: PlanNode = {
    type: 'Merge Join',
    label: JOIN_LABEL[type] ? `${JOIN_LABEL[type]} Join` : '',
    startup: ls.startup + rs.startup,
    total,
    rows,
    width: l.node.width + r.node.width,
    props: [['Merge Cond', cond.length === 1 ? cond[0] : `(${cond.join(' AND ')})`]],
    children: [ls, rs],
    columns: joinedColumns(l, r),
    run: function* (outer) {
      const L = [...ls.run(outer)].map((row) => ({ row, key: lk.map((k) => k.eval({ row, outer })) }))
      const R = [...rs.run(outer)].map((row) => ({ row, key: rk.map((k) => k.eval({ row, outer })) }))
      const cmp = (a: Value[], b: Value[]) => {
        for (let j = 0; j < a.length; j++) {
          const c = compareForSort(a[j], b[j])
          if (c) return c
        }
        return 0
      }
      const matchedR = new Array(R.length).fill(false)
      let j = 0
      for (let i = 0; i < L.length; i++) {
        const lrow = L[i]
        const hasNull = lrow.key.some((v) => v === null)
        while (j < R.length && cmp(R[j].key, lrow.key) < 0) j++
        let matched = false
        if (!hasNull) {
          for (let k = j; k < R.length && cmp(R[k].key, lrow.key) === 0; k++) {
            if (R[k].key.some((v) => v === null)) break
            matched = true
            matchedR[k] = true
            yield [...lrow.row, ...R[k].row]
          }
        }
        if (!matched && (type === 'left' || type === 'full')) yield [...lrow.row, ...new Array(rw).fill(null)]
      }
      if (type === 'right' || type === 'full') for (let k = 0; k < R.length; k++) if (!matchedR[k]) yield [...new Array(lw).fill(null), ...R[k].row]
    },
  }
  return counted(node)
}

/** an index nested loop: for each outer row, look the inner table up by its index */
function indexNestedLoop(type: JoinType, l: Side, r: Side, conds: Expr[], ctx: Ctx, rels: RelInfo[], innerFilters: Expr[]): PlanNode | null {
  if (type !== 'inner' && type !== 'left') return null
  if (r.rels.length !== 1 || !r.rels[0].table) return null
  const rel = r.rels[0]
  const keys = equiKeys(conds, l, r)
  for (const k of keys) {
    const c = colOf(k.r, [rel])
    if (!c) continue
    const idx = rel.table!.indexes.find((i) => i.cols[0] === c.col)
    if (!idx) continue
    const lkey = compile(k.l, { ...ctx, columns: l.node.columns, agg: null })
    try {
      commonType(lkey.type, rel.columns[c.col].type, 'JOIN')
    } catch {
      continue
    }
    const st = rel.stats!
    const scope: Ctx = { ...ctx, columns: rel.columns, agg: null }
    const innerC = innerFilters.map((f) => compile(f, scope))
    const rest = conds.filter((x) => x !== k.cond)
    const joinScope: Ctx = { ...ctx, columns: joinedColumns(l, r), agg: null }
    const restC = rest.map((x) => compile(x, joinScope))
    const perLookup = Math.max(1, st.rows / Math.max(1, st.cols[c.col].nDistinct))
    // one lookup's cost, as indexScans() costs a scan: the index part, then the heap as an index scan or as a bitmap scan
    const T = Math.max(1, st.pages)
    const descent = Math.ceil(ln(Math.max(2, st.rows)) / LN_2) * COST.cpuOperator + (idx.tree.height() + 1) * 50 * COST.cpuOperator
    const indexCost = descent + COST.randomPage + perLookup * (COST.cpuIndexTuple + COST.cpuOperator)
    const pagesFetched = Math.ceil(Math.min(T, (2 * T * perLookup) / (2 * T + perLookup)))
    const corr = st.cols[c.col].correlation
    const maxIO = pagesFetched * COST.randomPage
    const minIO = COST.randomPage + (Math.ceil((perLookup / Math.max(1, st.rows)) * T) - 1) * COST.seqPage
    const plainCost = indexCost + maxIO + corr * corr * (Math.max(minIO, 0) - maxIO) + perLookup * COST.cpuTuple
    const perPage = pagesFetched >= 2 ? COST.randomPage - (COST.randomPage - COST.seqPage) * Math.sqrt(pagesFetched / T) : COST.randomPage
    const bitmapCost = indexCost + 0.1 * COST.cpuOperator * perLookup + pagesFetched * perPage + perLookup * (COST.cpuTuple + COST.cpuOperator)
    const bitmap = bitmapCost < plainCost
    const innerCost = Math.min(plainCost, bitmapCost)
    const innerRows = clampRows(perLookup * innerFilters.reduce((s, f) => s * selectivity(f, [rel]), 1))
    const condText = `(${rel.columns[c.col].name} = ${lkey.text})`
    const filterProps: [string, string][] = innerC.length ? [['Filter', andText(innerC)]] : []
    const on = `${rel.table!.name}${rel.alias !== rel.table!.name ? ' ' + rel.alias : ''}`
    const inner: PlanNode = bitmap
      ? counted({
          type: 'Bitmap Heap Scan',
          label: `on ${on}`,
          startup: indexCost,
          total: innerCost,
          rows: innerRows,
          width: st.width,
          props: [['Recheck Cond', condText], ...filterProps],
          children: [counted({ type: 'Bitmap Index Scan', label: `on ${idx.name}`, startup: 0, total: indexCost, rows: clampRows(perLookup), width: 0, props: [['Index Cond', condText]], children: [], columns: [], run: () => [] })],
          columns: rel.columns,
          run: () => [],
        })
      : counted({
          type: 'Index Scan',
          label: `using ${idx.name} on ${on}`,
          startup: 0,
          total: innerCost,
          rows: innerRows,
          width: st.width,
          props: [['Index Cond', condText], ...filterProps],
          children: [],
          columns: rel.columns,
          run: () => [],
        })
    const sel = conds.reduce((s, x) => s * selectivity(x, rels), 1)
    const rows = joinRows(type, l.node.rows, rel.stats!.rows * innerFilters.reduce((s, f) => s * selectivity(f, [rel]), 1), sel)
    const rw = rel.columns.length
    const node: PlanNode = {
      type: 'Nested Loop',
      label: JOIN_LABEL[type] ? `${JOIN_LABEL[type]} Join` : '',
      startup: l.node.startup,
      total: l.node.total + l.node.rows * innerCost + COST.cpuTuple * rows,
      rows,
      width: l.node.width + st.width,
      props: restC.length ? [['Join Filter', andText(restC)]] : [],
      children: [l.node, inner],
      columns: joinedColumns(l, r),
      run: function* (outer) {
        for (const lr of l.node.run(outer)) {
          const v = lkey.eval({ row: lr, outer })
          let matched = false
          if (v !== null) {
            inner.actual!.loops++
            const tids = idx.tree.lookup([v])
            // a bitmap scan reads the heap in page order
            if (bitmap) tids.sort((x, y) => x.page - y.page || x.slot - y.slot)
            for (const tid of tids) {
              const rv = rel.table!.heap.get(tid)
              if (!rv) continue
              if (!innerC.every((x) => x.eval({ row: rv, outer }) === true)) continue
              inner.actual!.rows++
              const row = [...lr, ...rv]
              if (restC.every((x) => x.eval({ row, outer }) === true)) {
                matched = true
                yield row
              }
            }
          }
          if (!matched && type === 'left') yield [...lr, ...new Array(rw).fill(null)]
        }
      },
    }
    return counted(node)
  }
  return null
}

// ---------------------------------------------------------------- FROM

interface Built {
  side: Side
  /** WHERE conditions not yet placed */
  pending: Expr[]
}

/** the cheapest scan of one base relation */
function accessPath(rel: RelInfo, filters: Expr[], ctx: Ctx): PlanNode {
  let best = seqScan(rel, filters, ctx)
  for (const idx of rel.table!.indexes) for (const p of indexScans(rel, idx, filters, ctx)) if (p.total < best.total) best = p
  return best
}

function relationsOf(item: FromItem, pc: PlanContext, ctx: Ctx): RelInfo[] {
  if (item.k === 'join') return [...relationsOf(item.l, pc, ctx), ...relationsOf(item.r, pc, ctx)]
  if (item.k === 'subquery') {
    const sub = planSelect(item.sub, ctx.outer, pc)
    return [{ alias: item.alias, columns: sub.columns.map((c) => ({ ...c, table: item.alias })), table: null, stats: null, offset: 0, sub } as RelInfo & { sub: Planned }]
  }
  const t = pc.catalog.tables.get(item.name) ?? err('42P01', `relation "${item.name}" does not exist`)
  const alias = item.alias ?? item.name
  return [{ alias, columns: t.cols.map((c) => ({ table: alias, name: c.name, type: c.type })), table: t, stats: pc.catalog.stats(t), offset: 0 }]
}

function buildItem(item: FromItem, where: Expr[], pc: PlanContext, ctx: Ctx, rels: RelInfo[]): Built {
  if (item.k === 'join') {
    const lb = buildItem(item.l, item.type === 'inner' || item.type === 'cross' ? where : where, pc, ctx, rels)
    const leftRels = lb.side.rels
    const rightRels = relationsIn(item.r, rels)
    // ON conditions: for an inner join, any of them can go down to one side; for an outer join, only ones on the nullable side
    const on = conjuncts(item.on)
    const toRight: Expr[] = []
    const joinConds: Expr[] = []
    for (const c of on) {
      const rs = relsOf(c, [...leftRels, ...rightRels])
      const onlyRight = rs && rs.size > 0 && [...rs].every((a) => rightRels.some((r) => r.alias === a))
      if (onlyRight && (item.type === 'inner' || item.type === 'left')) toRight.push(c)
      else joinConds.push(c)
    }
    // WHERE conditions go into an inner join's right side only when they touch it alone
    const pending = lb.pending
    const rightWhere = item.type === 'inner' || item.type === 'cross' ? pending.filter((c) => onlyIn(c, rightRels, [...leftRels, ...rightRels])) : []
    const rb = buildItem(item.r, [...rightWhere, ...toRight], pc, ctx, rels)
    let rest = pending.filter((c) => !rightWhere.includes(c))
    // WHERE conditions that span both sides join an inner join's conditions
    if (item.type === 'inner' || item.type === 'cross') {
      const both = rest.filter((c) => onlyIn(c, [...leftRels, ...rightRels], rels) && !onlyIn(c, leftRels, rels))
      joinConds.push(...both)
      rest = rest.filter((c) => !both.includes(c))
    }
    const type = item.type === 'cross' ? 'inner' : item.type
    return { side: joinSides(type, lb.side, rb.side, joinConds, ctx, rels, toRight), pending: [...rest, ...rb.pending] }
  }
  const rel = rels.find((r) => r.alias === (item.k === 'table' ? (item.alias ?? item.name) : item.alias))!
  const mine = where.filter((c) => onlyIn(c, [rel], rels))
  const other = where.filter((c) => !mine.includes(c))
  if (item.k === 'subquery') {
    const sub = (rel as RelInfo & { sub: Planned }).sub
    const scope: Ctx = { ...ctx, columns: rel.columns, agg: null }
    const cs = mine.map((c) => compile(c, scope))
    const node: PlanNode = counted({
      type: 'Subquery Scan',
      label: `on ${rel.alias}`,
      startup: sub.node.startup,
      total: sub.node.total + sub.node.rows * COST.cpuTuple,
      rows: clampRows(sub.node.rows * mine.reduce((s, c) => s * selectivity(c, [rel]), 1)),
      width: sub.node.width,
      props: cs.length ? [['Filter', andText(cs)]] : [],
      children: [sub.node],
      columns: rel.columns,
      run: function* (outer) {
        for (const row of sub.run(outer)) if (cs.every((c) => c.eval({ row, outer }) === true)) yield row
      },
    })
    return { side: { node, rels: [rel] }, pending: other }
  }
  return { side: { node: accessPath(rel, mine, ctx), rels: [rel] }, pending: other }
}

function relationsIn(item: FromItem, rels: RelInfo[]): RelInfo[] {
  if (item.k === 'join') return [...relationsIn(item.l, rels), ...relationsIn(item.r, rels)]
  return rels.filter((r) => r.alias === (item.k === 'table' ? (item.alias ?? item.name) : item.alias))
}

/** does a condition read only these relations (and at least one of them, or none at all)? */
function onlyIn(c: Expr, these: RelInfo[], all: RelInfo[]): boolean {
  const rs = relsOf(c, all)
  if (!rs) return false
  return [...rs].every((a) => these.some((r) => r.alias === a)) && (rs.size > 0 || these.length === all.length)
}

function joinSides(type: JoinType, l: Side, r: Side, conds: Expr[], ctx: Ctx, rels: RelInfo[], innerFilters: Expr[]): Side {
  const options: PlanNode[] = [nestedLoop(type, l, r, conds, ctx, rels)]
  const h = hashJoin(type, l, r, conds, ctx, rels)
  if (h) options.push(h)
  const m = mergeJoin(type, l, r, conds, ctx, rels)
  if (m) options.push(m)
  const inl = indexNestedLoop(type, l, { ...r }, conds, ctx, rels, innerFilters)
  if (inl) options.push(inl)
  options.sort((a, b) => a.total - b.total)
  return { node: options[0], rels: [...l.rels, ...r.rels] }
}

// ---------------------------------------------------------------- SELECT

export interface Planned {
  node: PlanNode
  columns: Column[]
  run: (outer: Env | null) => Iterable<Value[]>
}

/** PostgreSQL's name for an output column */
function outputName(e: Expr): string {
  if (e.k === 'col') return e.name
  if (e.k === 'fn') return e.name === '__default' ? '?column?' : e.name
  if (e.k === 'cast') return e.e.k === 'col' ? e.e.name : typeName(e.type)
  if (e.k === 'case') return 'case'
  if (e.k === 'exists') return 'exists'
  if (e.k === 'sub' && e.sub.items.length === 1) return outputName(e.sub.items[0].e)
  return '?column?'
}

export function planSelect(sel: Select, outerCtx: Ctx | null, pc: PlanContext): Planned {
  const subplan = (s: Select, c: Ctx): SubPlan => {
    const p = planSelect(s, c, pc)
    const no = ++pc.subplans.n
    return { columns: p.columns, run: (env) => p.run(env), text: `SubPlan ${no}` }
  }
  const base: Ctx = { columns: [], outer: outerCtx, plan: subplan, agg: null }
  // FROM: every relation, then the joins
  const rels: RelInfo[] = sel.from.flatMap((f) => relationsOf(f, pc, base))
  for (const r of rels) r.needed = r.table ? neededColumns(sel, r, rels) : null
  const seen = new Set<string>()
  for (const r of rels) {
    if (seen.has(r.alias)) err('42712', `table name "${r.alias}" specified more than once`)
    seen.add(r.alias)
  }
  let node: PlanNode
  let pending = conjuncts(sel.where)
  if (!rels.length) {
    node = counted({ type: 'Result', label: '', startup: 0, total: 0.01, rows: 1, width: 0, props: [], children: [], columns: [], run: function* () {
      yield []
    } })
  } else {
    // each FROM item, then the comma-separated items as inner joins in FROM order (both orders tried for two items)
    const built = sel.from.map((f) => buildItem(f, pending.filter((c) => onlyIn(c, relationsIn(f, rels), rels)), pc, base, rels))
    pending = pending.filter((c) => !sel.from.some((f) => onlyIn(c, relationsIn(f, rels), rels)))
    for (const b of built) pending.push(...b.pending)
    let side = built[0].side
    const tryJoin = (a: Side, b: Side) => {
      const these = [...a.rels, ...b.rels]
      const conds = pending.filter((c) => onlyIn(c, these, rels))
      return { side: joinSides('inner', a, b, conds, base, rels, []), conds }
    }
    for (let i = 1; i < built.length; i++) {
      let pick = tryJoin(side, built[i].side)
      if (built.length === 2) {
        const swapped = tryJoin(built[i].side, side)
        if (swapped.side.node.total < pick.side.node.total) pick = swapped
      }
      pending = pending.filter((c) => !pick.conds.includes(c))
      side = pick.side
    }
    node = side.node
    // the columns of a swapped join come in the other order: the row layout follows the plan
  }
  const fromCols = node.columns
  const fromCtx: Ctx = { ...base, columns: fromCols }
  if (pending.length) {
    const cs = pending.map((c) => compile(c, fromCtx))
    for (const c of cs) if (c.type !== 'boolean' && c.type !== 'unknown') err('42804', `argument of WHERE must be type boolean, not type ${typeName(c.type)}`)
    const child = node
    const sel0 = pending.reduce((s, c) => s * selectivity(c, rels), 1)
    if (child.type === 'Result' || child.props.some(([k]) => k === 'Filter')) {
      // add to the node's own Filter line, as PostgreSQL shows it
    }
    node = counted({
      ...child,
      rows: clampRows(child.rows * sel0),
      props: [...child.props.filter(([k]) => k !== 'Filter' && k !== 'Join Filter'), [child.type.includes('Join') || child.type === 'Nested Loop' ? 'Join Filter' : 'Filter', andText([...child.props.filter(([k]) => k === 'Filter' || k === 'Join Filter').map(([, t]) => ({ text: t }) as Compiled), ...cs])]],
      run: function* (outer) {
        for (const row of child.run(outer)) if (cs.every((c) => c.eval({ row, outer }) === true)) yield row
      },
    })
    // keep the child's children so EXPLAIN shows one node, as PostgreSQL does
  }
  for (const c of conjuncts(sel.where)) if (hasAggregate(c)) err('42803', 'aggregate functions are not allowed in WHERE')

  // the select list, with * expanded
  const items: { e: Expr; alias: string | null }[] = []
  for (const it of sel.items) {
    if (it.e.k === 'star') {
      const t = it.e.table
      if (t && !fromCols.some((c) => c.table === t)) err('42P01', `missing FROM-clause entry for table "${t}"`)
      if (!fromCols.length) err('42601', 'SELECT * with no tables specified is not valid')
      for (const c of fromCols) if (!t || c.table === t) items.push({ e: { k: 'col', table: c.table, name: c.name }, alias: null })
    } else items.push(it)
  }

  // grouping
  const grouped = sel.groupBy.length > 0 || items.some((i) => hasAggregate(i.e)) || hasAggregate(sel.having)
  let outCtx: Ctx = fromCtx
  if (grouped) {
    // GROUP BY may name an output column by position or alias (as PostgreSQL allows)
    const groupExprs = sel.groupBy.map((g) => {
      if (g.k === 'lit' && typeof g.v === 'number' && Number.isInteger(g.v)) {
        const it = items[g.v - 1] ?? err('42P10', `GROUP BY position ${g.v} is not in select list`)
        return it.e
      }
      if (g.k === 'col' && !g.table && !fromCols.some((c) => c.name === g.name)) {
        const it = items.find((x) => x.alias === g.name)
        if (it) return it.e
      }
      return g
    })
    const groups = groupExprs.map((g) => {
      if (hasAggregate(g)) err('42803', 'aggregate functions are not allowed in GROUP BY')
      return compile(g, fromCtx)
    })
    const state: AggState = { groups, aggs: [], inputColumns: fromCols }
    outCtx = { ...base, columns: fromCols, agg: state }
    // the aggregates are found while compiling the outputs and HAVING (below), so the node reads `state` when it runs
    const child = node
    const hashed = groups.length > 0
    node = counted({
      type: hashed ? 'HashAggregate' : 'Aggregate',
      label: '',
      startup: child.total,
      total: child.total + child.rows * COST.cpuOperator * Math.max(1, groups.length) + COST.cpuTuple,
      rows: hashed ? clampRows(Math.min(child.rows, groupEstimate(groupExprs, rels, child.rows))) : 1,
      width: 0,
      props: hashed ? [['Group Key', groups.map((g) => g.text).join(', ')]] : [],
      children: [child],
      columns: [],
      run: function* (outer) {
        const map = new Map<string, { key: Value[]; rows: Env[] }>()
        for (const row of child.run(outer)) {
          const env = { row, outer }
          const key = state.groups.map((g) => g.eval(env))
          const h = hashKey(key)
          let g = map.get(h)
          if (!g) map.set(h, (g = { key, rows: [] }))
          g.rows.push(env)
        }
        if (!map.size && !state.groups.length) map.set('', { key: [], rows: [] })
        for (const g of map.values()) yield [...g.key, ...aggregateValues(state, g.rows)]
      },
    })
  }

  // outputs
  const outputs = items.map((it) => ({ name: it.alias ?? outputName(it.e), c: compile(it.e, outCtx) }))
  const columns: Column[] = outputs.map((o) => ({ table: '', name: o.name, type: (o.c.type === 'unknown' ? 'text' : o.c.type) as SqlType }))
  if (grouped && sel.having) {
    const h = compile(sel.having, outCtx)
    if (h.type !== 'boolean' && h.type !== 'unknown') err('42804', `argument of HAVING must be type boolean, not type ${typeName(h.type)}`)
    const child = node
    node = counted({ ...child, props: [...child.props, ['Filter', h.text]], run: function* (outer) {
      for (const row of child.run(outer)) if (h.eval({ row, outer }) === true) yield row
    } })
  }

  // ORDER BY: an output column by position or name, or any expression of the input
  const extra: Compiled[] = []
  const orderKeys: { at: number; desc: boolean; nullsFirst: boolean; text: string }[] = []
  for (const o of sel.orderBy) {
    let at = -1
    if (o.e.k === 'lit' && typeof o.e.v === 'number' && Number.isInteger(o.e.v)) {
      at = o.e.v - 1
      if (at < 0 || at >= outputs.length) err('42P10', `ORDER BY position ${o.e.v} is not in select list`)
    } else if (o.e.k === 'col' && !o.e.table) {
      const want = o.e.name
      const named = outputs.map((x, i) => (x.name === want ? i : -1)).filter((i) => i >= 0)
      const explicit = items.map((x, i) => (x.alias === want ? i : -1)).filter((i) => i >= 0)
      if (explicit.length > 1) err('42702', `ORDER BY "${want}" is ambiguous`)
      if (explicit.length === 1) at = explicit[0]
      else if (named.length >= 1 && !fromCols.some((c) => c.name === want)) at = named[0]
    }
    if (at < 0) {
      const c = compile(o.e, outCtx)
      const same = outputs.findIndex((x) => x.c.text === c.text)
      if (same >= 0) at = same
      else {
        if (sel.distinct) err('42P10', 'for SELECT DISTINCT, ORDER BY expressions must appear in select list')
        extra.push(c)
        at = outputs.length + extra.length - 1
      }
    }
    orderKeys.push({ at, desc: o.desc, nullsFirst: o.nullsFirst ?? o.desc, text: (at < outputs.length ? outputs[at].c.text : extra[at - outputs.length].text) + (o.desc ? ' DESC' : '') })
  }

  // projection (not a node of its own in EXPLAIN): the outputs, then any extra sort keys
  const projected = node
  const width = outputs.length
  let top: PlanNode = { ...projected, run: function* (outer) {
    for (const row of projected.run(outer)) {
      const env = { row, outer }
      yield [...outputs.map((o) => o.c.eval(env)), ...extra.map((x) => x.eval(env))]
    }
  } }
  // keep EXPLAIN's view of the projected node
  Object.defineProperty(top, 'actual', { get: () => projected.actual })

  if (sel.distinct) {
    const child = top
    if (orderKeys.length) {
      const sorted = sortNode(child, orderKeys.map((k) => ({ c: rowAt(k.at), desc: k.desc, nullsFirst: k.nullsFirst })), orderKeys.map((k) => k.text), base)
      top = counted({ type: 'Unique', label: '', startup: sorted.startup, total: sorted.total + sorted.rows * COST.cpuOperator, rows: sorted.rows, width: sorted.width, props: [], children: [sorted], columns, run: function* (outer) {
        const seen = new Set<string>()
        for (const row of sorted.run(outer)) {
          const h = hashKey(row.slice(0, width))
          if (seen.has(h)) continue
          seen.add(h)
          yield row
        }
      } })
      orderKeys.length = 0
    } else {
      top = counted({ type: 'HashAggregate', label: '', startup: child.total, total: child.total + child.rows * COST.cpuOperator * width, rows: child.rows, width: child.width, props: [['Group Key', outputs.map((o) => o.c.text).join(', ')]], children: [child], columns, run: function* (outer) {
        const seen = new Set<string>()
        for (const row of child.run(outer)) {
          const h = hashKey(row.slice(0, width))
          if (seen.has(h)) continue
          seen.add(h)
          yield row
        }
      } })
    }
  }
  if (orderKeys.length) top = sortNode(top, orderKeys.map((k) => ({ c: rowAt(k.at), desc: k.desc, nullsFirst: k.nullsFirst })), orderKeys.map((k) => k.text), base)
  if (sel.limit || sel.offset) {
    const lim = sel.limit ? compile(sel.limit, base) : null
    const off = sel.offset ? compile(sel.offset, base) : null
    for (const x of [lim, off]) if (x && x.levels.has(0)) err('42P10', 'argument of LIMIT must not contain variables')
    const child = top
    const limitConst = sel.limit && isConst(sel.limit) ? Number(constValue(sel.limit)) : null
    const rows = limitConst !== null ? Math.min(child.rows, Math.max(1, limitConst)) : child.rows
    top = counted({ type: 'Limit', label: '', startup: child.startup, total: child.startup + (child.total - child.startup) * (rows / Math.max(1, child.rows)), rows: clampRows(rows), width: child.width, props: [], children: [child], columns, run: function* (outer) {
      const env = { row: [], outer }
      const n = lim ? lim.eval(env) : null
      const skip = off ? off.eval(env) : 0
      if ((n !== null && (n as number) < 0) || (skip as number) < 0) err('2201W', 'LIMIT must not be negative')
      let i = 0
      let out = 0
      for (const row of child.run(outer)) {
        if (i++ < ((skip as number) ?? 0)) continue
        if (n !== null && out >= (n as number)) return
        out++
        yield row
      }
    } })
  }
  const final = top
  const run = function* (outer: Env | null) {
    for (const row of final.run(outer)) yield row.length > width ? row.slice(0, width) : row
  }
  return { node: final, columns, run }
}

function rowAt(i: number): Compiled {
  return { type: 'unknown', eval: (env) => env.row[i], text: '', levels: new Set([0]), cols: new Set([i]), hasSubquery: false, hasAggregate: false }
}

function groupEstimate(groups: Expr[], rels: RelInfo[], rows: number): number {
  let n = 1
  for (const g of groups) {
    const c = colOf(g, rels)
    n *= c?.rel.stats ? Math.max(1, c.rel.stats.cols[c.col].nDistinct + (c.rel.stats.cols[c.col].nullFrac > 0 ? 1 : 0)) : 200
  }
  return Math.min(n, rows)
}

// ---------------------------------------------------------------- EXPLAIN

/** EXPLAIN's text, in PostgreSQL's layout */
export function explainText(node: PlanNode, analyze = false): string[] {
  const out: string[] = []
  const walk = (n: PlanNode, depth: number) => {
    const head = `${n.type}${n.label ? (n.type === 'Hash Join' || n.type === 'Nested Loop' || n.type === 'Merge Join' ? ' ' + n.label : ' ' + n.label) : ''}`
    const name = (n.type === 'Hash Join' || n.type === 'Merge Join' || n.type === 'Nested Loop') && n.label ? `${n.type.replace(' Join', '')} ${n.label}`.replace('Nested Loop ', 'Nested Loop ') : head
    const costs = `(cost=${n.startup.toFixed(2)}..${n.total.toFixed(2)} rows=${n.rows} width=${n.width})`
    const act = analyze && n.actual ? ` (actual rows=${n.actual.loops ? Math.round(n.actual.rows / n.actual.loops) : 0} loops=${n.actual.loops})` : ''
    const pad = depth === 0 ? '' : ' '.repeat(depth * 6 - 6) + '  ->  '
    out.push(`${pad}${name}  ${costs}${act}`)
    const propPad = depth === 0 ? '  ' : ' '.repeat(depth * 6 + 2)
    for (const [k, v] of n.props) out.push(`${propPad}${k}: ${v}`)
    for (const c of n.children) walk(c, depth + 1)
  }
  walk(node, 0)
  return out
}

/** a plan's shape: node types only, as the differential tests compare them */
export function planShape(node: PlanNode): unknown {
  const label = node.type === 'Nested Loop' || node.type.endsWith('Join') ? `${node.type}${node.label && node.label !== 'Join' ? ' (' + node.label.replace(' Join', '') + ')' : ''}` : node.type
  return node.children.length ? [label, ...node.children.map(planShape)] : label
}

export type { SqlType }
void deparse
