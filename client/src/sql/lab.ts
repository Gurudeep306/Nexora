/*
  One PostgreSQL to try things on: load a set of tables, run a script, check an
  answer, take a query apart. The browser runs it in a worker (worker.ts), the
  notes build and the tests run it in Node, so both see the same database.
*/
import type { PGliteInterface, Results } from '@electric-sql/pglite'
import { judge, type Problem, type Verdict } from './judge.ts'
import { explainError, type SqlError } from './errors.ts'
import { trace, type Cell, type Db, type Rows, type Trace } from './lens/trace.ts'

/** What one statement of a script did. */
export interface Outcome extends Rows {
  /** SELECT, INSERT, CREATE TABLE … */
  command: string
  /** Rows changed, for statements that give no table. */
  changed?: number
  /** Kinds of the columns, to line up numbers. */
  types: ('number' | 'text' | 'bool' | 'date' | 'other')[]
  /** The answer was longer; only its first rows are here. */
  total?: number
}
export interface Ran {
  outcomes: Outcome[]
  notices: string[]
  error?: SqlError
  ms: number
  /** A transaction the script left open. */
  open?: boolean
}
export interface TableInfo {
  name: string
  kind: 'table' | 'view'
  rows: number
  columns: { name: string; type: string; key?: 'primary' | 'foreign' | 'both'; to?: string; required?: boolean }[]
}

const KIND: Record<number, Outcome['types'][number]> = { 16: 'bool', 20: 'number', 21: 'number', 23: 'number', 700: 'number', 701: 'number', 1700: 'number', 25: 'text', 1043: 'text', 1042: 'text', 1082: 'date', 1114: 'date', 1184: 'date', 1083: 'date', 1186: 'date' }
/** Types whose text PGlite would turn into something else; we want what psql prints. */
const RAW = [17, 20, 21, 23, 26, 114, 199, 700, 701, 1000, 1005, 1007, 1009, 1014, 1015, 1016, 1021, 1022, 1082, 1083, 1114, 1115, 1182, 1184, 1185, 1186, 1231, 3802, 3807]
const PARSERS = { ...Object.fromEntries(RAW.map((o) => [o, (v: string) => v])), 16: (v: string) => (v === 't' ? 'true' : 'false') }
const SHOWN = 200

const cells = (r: Results<unknown>): Rows => ({ cols: r.fields.map((f) => f.name), rows: r.rows as unknown as Cell[][] })

export class Lab implements Db {
  private readonly pg: PGliteInterface
  private data = ''
  constructor(pg: PGliteInterface) {
    this.pg = pg
  }

  rows = async (sql: string): Promise<Rows> => {
    const all = await this.pg.exec(sql, { rowMode: 'array', parsers: PARSERS })
    return cells(all.at(-1)!)
  }
  exec = async (sql: string): Promise<void> => void (await this.pg.exec(sql))

  /** An empty database with these tables in it. Nothing of an earlier script remains. */
  async open(data: string, quick = false): Promise<void> {
    await this.exec('ROLLBACK')
    await this.exec('DISCARD ALL')
    const extra = await this.rows("SELECT nspname FROM pg_namespace WHERE nspname !~ '^pg_' AND nspname NOT IN ('information_schema', 'public')")
    const roles = await this.rows("SELECT rolname FROM pg_roles WHERE rolname !~ '^pg_' AND rolname <> current_user")
    const quote = (n: Cell) => `"${n!.replace(/"/g, '""')}"`
    await this.exec(['DROP SCHEMA IF EXISTS public CASCADE', 'CREATE SCHEMA public', 'GRANT USAGE ON SCHEMA public TO PUBLIC', ...extra.rows.map((r) => `DROP SCHEMA ${quote(r[0])} CASCADE`), ...roles.rows.map((r) => `DROP OWNED BY ${quote(r[0])}; DROP ROLE ${quote(r[0])}`), 'SET client_min_messages = notice', "SET timezone = 'Asia/Kolkata'", data].join(';\n'))
    // Statistics, so that plans do not change from one run to the next.
    if (!quick) await this.exec('ANALYZE')
    this.data = data
  }
  reset = () => this.open(this.data)

  /** Runs a script to its end or to its first error. What it changed stays. */
  async run(sql: string, limit = SHOWN): Promise<Ran> {
    const notices: string[] = []
    const t = performance.now()
    const outcomes: Outcome[] = []
    let error: SqlError | undefined
    const onNotice = (n: { message?: string; severity?: string }) => void notices.push(`${n.severity ?? 'NOTICE'}: ${n.message ?? ''}`)
    try {
      // PGlite counts the changed rows of a script on and on; each statement says its own.
      let before = 0
      for (const r of await this.pg.exec(sql, { rowMode: 'array', parsers: PARSERS, onNotice: onNotice as never })) {
        const table = cells(r)
        const more = r as unknown as { command?: string }
        outcomes.push({ ...table, rows: table.rows.slice(0, limit), total: table.rows.length > limit ? table.rows.length : undefined, command: more.command ?? '', changed: (r.affectedRows ?? 0) - before, types: r.fields.map((f) => KIND[f.dataTypeID] ?? 'other') })
        before = r.affectedRows ?? 0
      }
    } catch (e) {
      error = await explainError(e, sql, this)
    }
    const ms = performance.now() - t
    // A savepoint is refused outside a transaction (25P01), and in one that has failed (25P02).
    const open = await this.exec('SAVEPOINT lab_open').then(() => this.exec('RELEASE lab_open').then(() => true), (e: { code?: string }) => e.code === '25P02')
    return { outcomes, notices, error, ms, open: open || undefined }
  }

  /** The tables there are now, with their keys and how many rows they hold. */
  async tables(): Promise<TableInfo[]> {
    const cols = await this.rows(`SELECT c.relname, c.relkind, a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull,
        EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype = 'p' AND a.attnum = ANY (k.conkey)),
        (SELECT string_agg(DISTINCT k.confrelid::regclass::text, ', ') FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype = 'f' AND a.attnum = ANY (k.conkey))
      FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid
      WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r', 'v', 'm', 'p') AND a.attnum > 0 AND NOT a.attisdropped
      ORDER BY c.oid, a.attnum`)
    const out = new Map<string, TableInfo>()
    for (const [name, kind, col, type, must, pk, fk] of cols.rows as string[][]) {
      if (!out.has(name)) out.set(name, { name, kind: kind === 'v' || kind === 'm' ? 'view' : 'table', rows: 0, columns: [] })
      out.get(name)!.columns.push({ name: col, type, key: pk === 'true' ? (fk ? 'both' : 'primary') : fk ? 'foreign' : undefined, to: fk ?? undefined, required: must === 'true' || undefined })
    }
    for (const t of out.values()) t.rows = Number((await this.rows(`SELECT count(*) FROM public."${t.name.replace(/"/g, '""')}"`).catch(() => ({ rows: [['0']] }))).rows[0][0])
    return [...out.values()]
  }

  /** The steps of the last SELECT in the tables as they are now. */
  trace = (sql: string): Promise<Trace | { no: string }> => trace(this, sql)
  /** Is this an answer to the problem? The tables are as before afterwards. */
  check = async (p: Problem, data: string, sql: string): Promise<Verdict> => {
    const before = this.data
    const v = await judge(this, p, data, sql)
    await this.open(before)
    return v
  }
}
