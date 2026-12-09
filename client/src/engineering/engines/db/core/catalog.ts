/*
  The catalog: tables, their columns and indexes, and the statistics the
  planner reads. Statistics are exact (counted from the stored rows), as if
  ANALYZE had just run: the row count, pages, each column's number of
  distinct values, its share of NULLs, and how well its order follows the
  physical order of the rows (PostgreSQL's "correlation").
*/
import { btree, defaultMaxKeys, type Btree, type BtreeEvents } from './btree.ts'
import { heap, type BufferPool, type Heap, type HeapHooks, type SqlType, type Value } from './storage.ts'
import { compareForSort, hashKey } from './values.ts'
import type { Expr } from './parser.ts'

export interface TableColumn {
  name: string
  type: SqlType
  notNull: boolean
  default: Expr | null
}

export interface Index {
  name: string
  table: string
  /** positions of the indexed columns in the table */
  cols: number[]
  unique: boolean
  primary: boolean
  tree: Btree
}

export interface Table {
  name: string
  cols: TableColumn[]
  heap: Heap
  indexes: Index[]
  /** bumped on every change; statistics are recomputed when it moves */
  version: number
}

export interface ColumnStats {
  nDistinct: number
  nullFrac: number
  /** -1..1: how closely the column's sorted order follows the row order */
  correlation: number
  /** the column's non-null values, sorted (the model's stand-in for a histogram) */
  sorted: Value[]
}

export interface TableStats {
  rows: number
  pages: number
  /** average bytes of row data, for EXPLAIN's width */
  width: number
  cols: ColumnStats[]
}

export function catalog(pool: BufferPool, btreeEvents: BtreeEvents, options: { maxKeys?: number }, hooks: HeapHooks) {
  const tables = new Map<string, Table>()
  const indexes = new Map<string, Index>()
  const statsCache = new Map<string, { version: number; stats: TableStats }>()

  function createTable(name: string, cols: TableColumn[]): Table {
    const t: Table = { name, cols, heap: heap(name, cols.map((c) => c.type), pool, hooks), indexes: [], version: 0 }
    tables.set(name, t)
    return t
  }

  function createIndex(name: string, table: Table, cols: number[], unique: boolean, primary: boolean): Index {
    const types = cols.map((c) => table.cols[c].type)
    const tree = btree(name, { maxKeys: options.maxKeys ?? defaultMaxKeys(types), unique, pool, events: btreeEvents })
    const idx: Index = { name, table: table.name, cols, unique, primary, tree }
    // build from every version already there (each version has its own index entry, as in PostgreSQL)
    for (const { tid, tuple } of table.heap.all()) tree.insert(cols.map((c) => tuple.values[c]), tid)
    table.indexes.push(idx)
    indexes.set(name, idx)
    table.version++
    return idx
  }

  function dropTable(name: string) {
    const t = tables.get(name)
    if (!t) return
    for (const i of t.indexes) {
      indexes.delete(i.name)
      pool.drop(i.name)
    }
    tables.delete(name)
    pool.drop(name)
  }

  function dropIndex(name: string) {
    const i = indexes.get(name)
    if (!i) return
    const t = tables.get(i.table)!
    t.indexes = t.indexes.filter((x) => x !== i)
    indexes.delete(name)
    pool.drop(name)
    t.version++
  }

  /** exact statistics, read without touching the buffer pool (they stand for what ANALYZE stored) */
  function stats(t: Table): TableStats {
    const hit = statsCache.get(t.name)
    if (hit && hit.version === t.version) return hit.stats
    const pages = t.heap.pages()
    const rows: Value[][] = []
    let bytes = 0
    for (const p of pages) for (const r of p.rows) if (r.live) bytes += r.size
    for (const r of t.heap.rawRows()) rows.push(r)
    const n = rows.length
    const cols: ColumnStats[] = t.cols.map((_, ci) => {
      const vals = rows.map((r) => r[ci])
      const nonNull = vals.filter((v) => v !== null)
      const distinct = new Set(nonNull.map((v) => hashKey([v]))).size
      const sorted = [...nonNull].sort((a, b) => compareForSort(a, b))
      return { nDistinct: distinct, nullFrac: n ? (n - nonNull.length) / n : 0, correlation: correlation(nonNull), sorted }
    })
    const s: TableStats = { rows: n, pages: pages.length, width: n ? Math.max(1, Math.round(bytes / n) - 24) : 4 * t.cols.length, cols }
    statsCache.set(t.name, { version: t.version, stats: s })
    return s
  }

  return {
    tables,
    indexes,
    createTable,
    createIndex,
    dropTable,
    dropIndex,
    stats,
  }
}

/** Spearman-style correlation between physical position and value order, as PostgreSQL's ANALYZE computes it */
function correlation(vals: Value[]): number {
  const n = vals.length
  if (n < 2) return 1
  const order = vals.map((v, i) => ({ v, i })).sort((a, b) => compareForSort(a.v, b.v) || a.i - b.i)
  // rank by value against physical position
  let sx = 0
  let sy = 0
  let sxx = 0
  let syy = 0
  let sxy = 0
  order.forEach((o, rank) => {
    const x = o.i
    const y = rank
    sx += x
    sy += y
    sxx += x * x
    syy += y * y
    sxy += x * y
  })
  const cov = n * sxy - sx * sy
  const den = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy))
  return den === 0 ? 1 : cov / den
}

export type Catalog = ReturnType<typeof catalog>
