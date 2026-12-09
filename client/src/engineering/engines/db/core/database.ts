/*
  NexoraDB's front door: runs SQL statements against the catalog, the heaps
  and the indexes, and reports what happened inside through `onEvent`
  (page reads and writes with hit or miss, B+tree visits, splits and merges,
  the plan). Results come back as PostgreSQL's would: columns with their
  types, rows, and the command tag ("INSERT 0 3", "SELECT 2").

  Stage 1 (P16): no transactions. Each statement applies at once; an error
  leaves nothing of that statement behind (rows already written by it are
  removed again). BEGIN, COMMIT and ROLLBACK come in stage 2 (P17).
*/
// verbatim-output: PostgreSQL (command tags, error messages and EXPLAIN as it prints them)
import { bufferPool, type SqlType, type Tid, type Value } from './storage.ts'
import { catalog, type Table, type TableColumn } from './catalog.ts'
import { parse, type Expr, type Statement } from './parser.ts'
import { cast, compile, typeName, type Column, type Ctx, type ExprType } from './expr.ts'
import { explainText, planSelect, planShape, type PlanContext, type PlanNode } from './planner.ts'
import { SqlError } from './values.ts'

export interface DbEvent {
  kind: 'db.parse' | 'db.plan' | 'db.page.read' | 'db.page.write' | 'db.btree.visit' | 'db.btree.split' | 'db.btree.merge' | 'db.btree.root' | 'db.result' | 'db.error'
  data: Record<string, unknown>
}

export interface Result {
  command: string
  columns: { name: string; type: SqlType }[]
  rows: Value[][]
  /** the plan that ran (SELECT, and the scans inside UPDATE and DELETE) */
  plan?: PlanNode
}

export interface DatabaseOptions {
  /** buffer pool frames (pages held in memory) */
  frames?: number
  /** keys per B+tree node; default: as many as fit in a page */
  btreeMaxKeys?: number
  onEvent?: (e: DbEvent) => void
}

const err = (code: string, msg: string): never => {
  throw new SqlError(code, msg)
}

export function database(options: DatabaseOptions = {}) {
  const emit = options.onEvent ?? (() => {})
  const pool = bufferPool(options.frames ?? 16, (e) =>
    emit({ kind: e.write ? 'db.page.write' : 'db.page.read', data: { rel: e.rel, page: e.page, hit: e.hit, evicted: e.evicted ? `${e.evicted.rel}:${e.evicted.page}` : null } }),
  )
  const cat = catalog(
    pool,
    {
      visit: (index, node, level, leaf) => emit({ kind: 'db.btree.visit', data: { index, node, level, leaf } }),
      split: (index, node, newNode, level, separator) => emit({ kind: 'db.btree.split', data: { index, node, newNode, level, separator } }),
      merge: (index, kept, removed, level) => emit({ kind: 'db.btree.merge', data: { index, kept, removed, level } }),
      newRoot: (index, root, level) => emit({ kind: 'db.btree.root', data: { index, root, level } }),
    },
    { maxKeys: options.btreeMaxKeys },
  )

  const pc = (): PlanContext => ({ catalog: cat, subplans: { n: 0 } })
  const table = (name: string) => cat.tables.get(name) ?? err('42P01', `relation "${name}" does not exist`)

  /** a value as a column stores it: assignment casts, range checks, NOT NULL */
  function store(t: Table, col: TableColumn, v: Value, from: ExprType): Value {
    if (v === null) {
      if (col.notNull) err('23502', `null value in column "${col.name}" of relation "${t.name}" violates not-null constraint`)
      return null
    }
    if (from !== col.type && from !== 'unknown') {
      // assignment casts PostgreSQL allows: between number types, and anything to text
      const numeric = ['integer', 'bigint', 'double', 'numeric']
      if (!(numeric.includes(from) && numeric.includes(col.type)) && col.type !== 'text')
        err('42804', `column "${col.name}" is of type ${typeName(col.type)} but expression is of type ${typeName(from)}`)
    }
    return cast(v, from, col.type)
  }

  function insertRow(t: Table, values: Value[]): Tid {
    const tid = t.heap.insert(values)
    const done: { idx: (typeof t.indexes)[number] }[] = []
    try {
      for (const idx of t.indexes) {
        idx.tree.insert(idx.cols.map((c) => values[c]), tid)
        done.push({ idx })
      }
    } catch (e) {
      for (const d of done) d.idx.tree.remove(d.idx.cols.map((c) => values[c]), tid)
      t.heap.remove(tid)
      throw e
    }
    t.version++
    return tid
  }

  function deleteRow(t: Table, tid: Tid, values: Value[]) {
    for (const idx of t.indexes) idx.tree.remove(idx.cols.map((c) => values[c]), tid)
    t.heap.remove(tid)
    t.version++
  }

  /** rows of a table that match a WHERE, with their TIDs, through a planned scan */
  function matching(t: Table, alias: string | null, where: Expr | null): { tid: Tid; values: Value[] }[] {
    const name = alias ?? t.name
    const out: { tid: Tid; values: Value[] }[] = []
    // plan as SELECT * so the scan (and its index choice) is the planner's; TIDs come from the heap afterwards
    const planned = planSelect({ k: 'select', distinct: false, items: [{ e: { k: 'star', table: null }, alias: null }], from: [{ k: 'table', name: t.name, alias: alias }], where, groupBy: [], having: null, orderBy: [], limit: null, offset: null }, null, pc())
    // the planned scan runs for real (its page reads and index visits are the statement's), then each matching row is taken with its TID
    for (const _ of planned.run(null));
    for (const { tid, values } of scanQuiet(t)) if (rowMatches(t, name, where, values)) out.push({ tid, values })
    return out
  }

  function* scanQuiet(t: Table) {
    const pages = t.heap.pages()
    let i = 0
    const all = t.heap.rawRows()
    for (const p of pages)
      for (const r of p.rows) {
        if (!r.live) continue
        yield { tid: { page: p.no, slot: r.slot }, values: all[i++] }
      }
  }

  function rowMatches(t: Table, alias: string, where: Expr | null, values: Value[]): boolean {
    if (!where) return true
    const ctx: Ctx = { columns: t.cols.map((c) => ({ table: alias, name: c.name, type: c.type })), outer: null, plan: (s, c) => {
      const p = planSelect(s, c, pc())
      return { columns: p.columns, run: (env) => p.run(env), text: 'SubPlan' }
    }, agg: null }
    return compile(where, ctx).eval({ row: values, outer: null }) === true
  }

  function returning(t: Table, alias: string | null, items: { e: Expr; alias: string | null }[] | null, rows: Value[][]): { columns: Result['columns']; rows: Value[][] } {
    if (!items) return { columns: [], rows: [] }
    const name = alias ?? t.name
    const cols: Column[] = t.cols.map((c) => ({ table: name, name: c.name, type: c.type }))
    const ctx: Ctx = { columns: cols, outer: null, plan: (s, c) => {
      const p = planSelect(s, c, pc())
      return { columns: p.columns, run: (env) => p.run(env), text: 'SubPlan' }
    }, agg: null }
    const expanded = items.flatMap((it) => (it.e.k === 'star' ? cols.map((c) => ({ e: { k: 'col', table: null, name: c.name } as Expr, alias: null })) : [it]))
    const compiled = expanded.map((it) => ({ name: it.alias ?? (it.e.k === 'col' ? it.e.name : '?column?'), c: compile(it.e, ctx) }))
    return {
      columns: compiled.map((x) => ({ name: x.name, type: (x.c.type === 'unknown' ? 'text' : x.c.type) as SqlType })),
      rows: rows.map((r) => compiled.map((x) => x.c.eval({ row: r, outer: null }))),
    }
  }

  function exec(s: Statement): Result {
    switch (s.k) {
      case 'select': {
        const p = planSelect(s, null, pc())
        emit({ kind: 'db.plan', data: { shape: planShape(p.node), text: explainText(p.node) } })
        const rows = [...p.run(null)]
        return { command: `SELECT ${rows.length}`, columns: p.columns.map((c) => ({ name: c.name, type: c.type })), rows, plan: p.node }
      }
      case 'explain': {
        if (s.stmt.k !== 'select') err('0A000', 'EXPLAIN is supported for SELECT in this model')
        const p = planSelect(s.stmt as Extract<Statement, { k: 'select' }>, null, pc())
        if (s.analyze) for (const _ of p.run(null));
        const lines = explainText(p.node, s.analyze)
        emit({ kind: 'db.plan', data: { shape: planShape(p.node), text: lines } })
        return { command: 'EXPLAIN', columns: [{ name: 'QUERY PLAN', type: 'text' }], rows: lines.map((l) => [l]), plan: p.node }
      }
      case 'create_table': {
        if (cat.tables.has(s.name)) {
          if (s.ifNotExists) return { command: 'CREATE TABLE', columns: [], rows: [] }
          err('42P07', `relation "${s.name}" already exists`)
        }
        const names = new Set<string>()
        for (const c of s.cols) {
          if (names.has(c.name)) err('42701', `column "${c.name}" specified more than once`)
          names.add(c.name)
        }
        const pk = s.primaryKey ?? s.cols.filter((c) => c.primaryKey).map((c) => c.name)
        if (s.cols.filter((c) => c.primaryKey).length > 1 || (s.primaryKey && s.cols.some((c) => c.primaryKey))) err('42P16', `multiple primary keys for table "${s.name}" are not allowed`)
        const cols: TableColumn[] = s.cols.map((c) => ({ name: c.name, type: c.type, notNull: c.notNull || pk.includes(c.name), default: c.default }))
        const t = cat.createTable(s.name, cols)
        const colIndex = (n: string) => {
          const i = cols.findIndex((c) => c.name === n)
          if (i < 0) err('42703', `column "${n}" named in key does not exist`)
          return i
        }
        if (pk.length) cat.createIndex(`${s.name}_pkey`, t, pk.map(colIndex), true, true)
        for (const c of s.cols) if (c.unique && !c.primaryKey) cat.createIndex(`${s.name}_${c.name}_key`, t, [colIndex(c.name)], true, false)
        for (const u of s.uniques) cat.createIndex(`${s.name}_${u.join('_')}_key`, t, u.map(colIndex), true, false)
        return { command: 'CREATE TABLE', columns: [], rows: [] }
      }
      case 'create_index': {
        const t = table(s.table)
        const name = s.name ?? `${s.table}_${s.cols.join('_')}_idx`
        if (cat.indexes.has(name) || cat.tables.has(name)) err('42P07', `relation "${name}" already exists`)
        const cols = s.cols.map((n) => {
          const i = t.cols.findIndex((c) => c.name === n)
          if (i < 0) err('42703', `column "${n}" does not exist`)
          return i
        })
        cat.createIndex(name, t, cols, s.unique, false)
        return { command: 'CREATE INDEX', columns: [], rows: [] }
      }
      case 'drop_table': {
        for (const n of s.names) {
          if (!cat.tables.has(n)) {
            if (s.ifExists) continue
            err('42P01', `table "${n}" does not exist`)
          }
          cat.dropTable(n)
        }
        return { command: 'DROP TABLE', columns: [], rows: [] }
      }
      case 'drop_index': {
        for (const n of s.names) {
          const i = cat.indexes.get(n)
          if (!i) {
            if (s.ifExists) continue
            err('42704', `index "${n}" does not exist`)
          }
          if (i!.primary) err('2BP01', `cannot drop index ${n} because constraint ${n} on table ${i!.table} requires it`)
          cat.dropIndex(n)
        }
        return { command: 'DROP INDEX', columns: [], rows: [] }
      }
      case 'insert': {
        const t = table(s.table)
        const target = s.cols ?? t.cols.map((c) => c.name)
        const positions = target.map((n) => {
          const i = t.cols.findIndex((c) => c.name === n)
          if (i < 0) err('42703', `column "${n}" of relation "${t.name}" does not exist`)
          return i
        })
        if (new Set(positions).size !== positions.length) err('42701', 'column specified more than once')
        const base: Ctx = { columns: [], outer: null, plan: (sel, c) => {
          const p = planSelect(sel, c, pc())
          return { columns: p.columns, run: (env) => p.run(env), text: 'SubPlan' }
        }, agg: null }
        // the rows to insert, each as values with their types
        let source: { v: Value; type: ExprType }[][]
        if (s.rows) {
          source = s.rows.map((row) => {
            if (row.length > positions.length) err('42601', 'INSERT has more expressions than target columns')
            return row.map((e) => {
              if (e.k === 'fn' && e.name === '__default') return { v: undefined as unknown as Value, type: 'unknown' as ExprType }
              const c = compile(e, base)
              return { v: c.eval({ row: [], outer: null }), type: c.type }
            })
          })
        } else {
          const p = planSelect(s.select!, null, pc())
          if (p.columns.length > positions.length) err('42601', 'INSERT has more expressions than target columns')
          source = [...p.run(null)].map((r) => r.map((v, i) => ({ v, type: p.columns[i].type as ExprType })))
        }
        const written: { tid: Tid; values: Value[] }[] = []
        try {
          for (const src of source) {
            const values: Value[] = t.cols.map((c) => {
              if (c.default) {
                const d = compile(c.default, base)
                return store(t, c, d.eval({ row: [], outer: null }), d.type)
              }
              return c.notNull ? undefined as unknown as Value : null
            })
            const given = new Set<number>()
            src.forEach((x, i) => {
              const at = positions[i]
              given.add(at)
              if (x.v === undefined) {
                const c = t.cols[at]
                values[at] = c.default ? store(t, c, compile(c.default, base).eval({ row: [], outer: null }), compile(c.default, base).type) : store(t, c, null, 'unknown')
              } else values[at] = store(t, t.cols[at], x.v, x.type)
            })
            t.cols.forEach((c, i) => {
              if (values[i] === undefined) values[i] = store(t, c, null, 'unknown')
            })
            const tid = insertRow(t, values)
            written.push({ tid, values })
          }
        } catch (e) {
          for (const w of written.reverse()) deleteRow(t, w.tid, w.values)
          throw e
        }
        const ret = returning(t, null, s.returning, written.map((w) => w.values))
        return { command: `INSERT 0 ${written.length}`, ...ret }
      }
      case 'update': {
        const t = table(s.table)
        const alias = s.alias ?? t.name
        const cols: Column[] = t.cols.map((c) => ({ table: alias, name: c.name, type: c.type }))
        const ctx: Ctx = { columns: cols, outer: null, plan: (sel, c) => {
          const p = planSelect(sel, c, pc())
          return { columns: p.columns, run: (env) => p.run(env), text: 'SubPlan' }
        }, agg: null }
        const sets = s.sets.map(([name, e]) => {
          const i = t.cols.findIndex((c) => c.name === name)
          if (i < 0) err('42703', `column "${name}" of relation "${t.name}" does not exist`)
          return { i, e, c: e.k === 'fn' && e.name === '__default' ? null : compile(e, ctx) }
        })
        // find every matching row first, then change them (so a row is never updated twice)
        const targets = matching(t, s.alias, s.where)
        const done: { old: { tid: Tid; values: Value[] }; tid: Tid; values: Value[] }[] = []
        try {
          for (const r of targets) {
            const next = [...r.values]
            for (const x of sets) {
              const col = t.cols[x.i]
              if (!x.c) next[x.i] = col.default ? store(t, col, compile(col.default, ctx).eval({ row: [], outer: null }), compile(col.default, ctx).type) : store(t, col, null, 'unknown')
              else next[x.i] = store(t, col, x.c.eval({ row: r.values, outer: null }), x.c.type)
            }
            // as in PostgreSQL, the new version of the row is a new tuple; the old one is removed (stage 1 has no row versions)
            deleteRow(t, r.tid, r.values)
            const tid = insertRow(t, next)
            done.push({ old: r, tid, values: next })
          }
        } catch (e) {
          for (const d of done.reverse()) {
            deleteRow(t, d.tid, d.values)
            insertRow(t, d.old.values)
          }
          throw e
        }
        const ret = returning(t, s.alias, s.returning, done.map((d) => d.values))
        return { command: `UPDATE ${done.length}`, ...ret }
      }
      case 'delete': {
        const t = table(s.table)
        const targets = matching(t, s.alias, s.where)
        for (const r of targets) deleteRow(t, r.tid, r.values)
        const ret = returning(t, s.alias, s.returning, targets.map((r) => r.values))
        return { command: `DELETE ${targets.length}`, ...ret }
      }
      case 'analyze':
        // statistics are always exact in the model
        if (s.table) table(s.table)
        return { command: 'ANALYZE', columns: [], rows: [] }
      case 'txn':
        return err('0A000', 'transactions arrive in NexoraDB stage 2 (phase P17)')
    }
  }

  /** run a script: every statement in order; the first error stops it and is thrown */
  function query(sql: string): Result[] {
    const stmts = parse(sql)
    emit({ kind: 'db.parse', data: { statements: stmts.length, kinds: stmts.map((x) => x.k) } })
    const out: Result[] = []
    for (const s of stmts) {
      try {
        const r = exec(s)
        emit({ kind: 'db.result', data: { command: r.command, columns: r.columns.map((c) => c.name), rows: r.rows } })
        out.push(r)
      } catch (e) {
        if (e instanceof SqlError) emit({ kind: 'db.error', data: { code: e.code, message: e.message } })
        throw e
      }
    }
    return out
  }

  return { query, catalog: cat, pool, explain: (sql: string) => query(`EXPLAIN ${sql}`)[0].rows.map((r) => r[0] as string) }
}

export type Database = ReturnType<typeof database>
