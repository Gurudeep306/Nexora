/*
  The NexoraDB differential suite (ENGINES.md §3, RISKS.md R18): the same
  SQL runs on NexoraDB and on PGlite (real PostgreSQL in WebAssembly, in
  Node), statement by statement, and the answers must be the same:

  - a statement that fails must fail on both, with the same SQLSTATE code;
  - a query must give the same rows (in the same order when the query has
    an ORDER BY that fixes it, otherwise as a set), with numbers compared to
    12 significant digits (NexoraDB keeps numeric as a double; README).

  The scripts: every file in tests/fixtures/engineering/db/*.sql, and
  generated scripts from a seed (random tables, then random queries the
  subset supports).

  Plan shapes: for the lesson queries in plans.json, EXPLAIN's tree of node
  types must be the one PostgreSQL chooses after ANALYZE.

  Usage: node scripts/engineering/db-differential/run.mjs [--generated N] [--seed S]
*/
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
export const SCRIPTS = join(ROOT, 'tests', 'fixtures', 'engineering', 'db')
const core = (f) => import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/db/core', f)).href)

/** split a script into statements (no semicolons inside strings in our scripts' sense: quotes are respected) */
export function statements(sql) {
  const out = []
  let cur = ''
  let q = null
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i]
    if (!q && c === '-' && sql[i + 1] === '-') {
      while (i < sql.length && sql[i] !== '\n') i++
      continue
    }
    if (q) {
      if (c === q) q = null
    } else if (c === "'" || c === '"') q = c
    if (!q && c === ';') {
      if (cur.trim()) out.push(cur.trim())
      cur = ''
      continue
    }
    cur += c
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

/** one value, normalised so NexoraDB's and PostgreSQL's representations compare */
export function norm(v) {
  if (v === null || v === undefined) return null
  if (typeof v === 'bigint') return Number(v)
  if (typeof v === 'boolean') return v
  if (typeof v === 'number') return Number.isInteger(v) ? v : Number(v.toPrecision(12))
  if (typeof v === 'string') return v
  if (typeof v === 'object' && 'toString' in v) return String(v)
  return v
}

/** PGlite returns numeric as text: compare it as a number */
function normPg(v, typeId) {
  // 1700 numeric, 20 int8
  if (v !== null && (typeId === 1700 || typeId === 20) && typeof v === 'string') return norm(Number(v))
  return norm(v)
}

const ordered = (sql) => /\border\s+by\b/i.test(sql) && !/\border\s+by\b[^)]*\)\s*[a-z]*\s*$/i.test(sql)

export async function engines() {
  const { database } = await core('database.ts')
  const { PGlite } = await import('@electric-sql/pglite')
  return {
    nexora: () => {
      const db = database({ frames: 64 })
      return {
        async run(sql) {
          try {
            const r = db.query(sql).at(-1)
            return { ok: true, rows: (r?.rows ?? []).map((row) => row.map(norm)), cols: r?.columns.length ?? 0 }
          } catch (e) {
            if (!e.code) throw e
            return { ok: false, code: e.code, message: e.message }
          }
        },
        close() {},
      }
    },
    pg: async () => {
      const pg = new PGlite()
      return {
        async run(sql) {
          try {
            const r = await pg.query(sql, [], { rowMode: 'array' })
            return { ok: true, rows: r.rows.map((row) => row.map((v, i) => normPg(v, r.fields[i]?.dataTypeID))), cols: r.fields.length }
          } catch (e) {
            return { ok: false, code: e.code, message: e.message }
          }
        },
        raw: (sql) => pg.query(sql, [], { rowMode: 'array' }),
        close: () => pg.close(),
      }
    },
  }
}

const sortRows = (rows) => [...rows].sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : JSON.stringify(a) > JSON.stringify(b) ? 1 : 0))

/** run one script on both and list every statement where they differ */
export async function compareScript(sql, e) {
  const nx = e.nexora()
  const pg = await e.pg()
  const problems = []
  let count = 0
  for (const s of statements(sql)) {
    count++
    const a = await nx.run(s)
    const b = await pg.run(s)
    if (a.ok !== b.ok) {
      problems.push({ sql: s, nexora: a.ok ? 'ok' : `${a.code} ${a.message}`, postgres: b.ok ? 'ok' : `${b.code} ${b.message}` })
      continue
    }
    if (!a.ok) {
      if (a.code !== b.code) problems.push({ sql: s, nexora: `${a.code} ${a.message}`, postgres: `${b.code} ${b.message}` })
      continue
    }
    const ra = ordered(s) ? a.rows : sortRows(a.rows)
    const rb = ordered(s) ? b.rows : sortRows(b.rows)
    if (JSON.stringify(ra) !== JSON.stringify(rb)) problems.push({ sql: s, nexora: JSON.stringify(ra).slice(0, 300), postgres: JSON.stringify(rb).slice(0, 300) })
  }
  await pg.close()
  return { count, problems }
}

// ---------------------------------------------------------------- generated scripts

/** random tables, rows and queries from a seed (the subset NexoraDB claims) */
export async function generate(seed, queries = 40) {
  const { rng } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/core/seed.ts')).href)
  const r = rng(seed)
  const lines = []
  const tables = ['ta', 'tb']
  const cols = ['x', 'y', 'z']
  for (const t of tables) {
    lines.push(`CREATE TABLE ${t} (id integer PRIMARY KEY, x integer, y integer, z text)`)
    const n = r.int(3, 25)
    const rows = []
    for (let i = 1; i <= n; i++) {
      const v = () => (r.int(0, 9) === 0 ? 'NULL' : String(r.int(-5, 15)))
      rows.push(`(${i}, ${v()}, ${v()}, ${r.int(0, 6) === 0 ? 'NULL' : `'${'abcde'[r.int(0, 4)]}${r.int(0, 3)}'`})`)
    }
    lines.push(`INSERT INTO ${t} VALUES ${rows.join(', ')}`)
    if (r.int(0, 1)) lines.push(`CREATE INDEX ${t}_x ON ${t} (x)`)
  }
  const num = () => (r.int(0, 3) === 0 ? String(r.int(-3, 12)) : `${r.pick(['a', 'b'])}.${r.pick(['x', 'y'])}`)
  const cond = () => {
    const k = r.int(0, 5)
    if (k === 0) return `${num()} ${r.pick(['=', '<>', '<', '>', '<=', '>='])} ${num()}`
    if (k === 1) return `${num()} IS ${r.pick(['', 'NOT '])}NULL`
    if (k === 2) return `${num()} BETWEEN ${r.int(-3, 5)} AND ${r.int(5, 12)}`
    if (k === 3) return `${num()} IN (${r.int(0, 5)}, ${r.int(5, 10)}, NULL)`
    if (k === 4) return `a.z LIKE '${'abcde'[r.int(0, 4)]}%'`
    return `(${num()} > ${r.int(0, 8)} ${r.pick(['AND', 'OR'])} ${num()} < ${r.int(0, 8)})`
  }
  for (let q = 0; q < queries; q++) {
    const kind = r.int(0, 4)
    const join = r.int(0, 2)
    const from = join === 0 ? 'ta a' : join === 1 ? `ta a ${r.pick(['JOIN', 'LEFT JOIN'])} tb b ON a.${r.pick(cols.slice(0, 2))} = b.${r.pick(cols.slice(0, 2))}` : 'ta a, tb b'
    const where = r.int(0, 2) ? ` WHERE ${cond()}${join === 2 ? ` AND a.id = b.id` : ''}` : join === 2 ? ' WHERE a.id = b.id' : ''
    const fix = (s) => (join === 0 ? s.replace(/\bb\.(x|y)/g, 'a.$1') : s)
    if (kind === 0) lines.push(fix(`SELECT a.id, a.x, a.z FROM ${from}${where} ORDER BY a.id, a.x, a.z`))
    else if (kind === 1) lines.push(fix(`SELECT a.y, count(*), sum(a.x), max(a.z) FROM ${from}${where} GROUP BY a.y ORDER BY a.y NULLS FIRST`))
    else if (kind === 2) lines.push(fix(`SELECT a.id, CASE WHEN a.x > ${r.int(0, 9)} THEN a.y ELSE -1 END, coalesce(a.z, '?') FROM ${from}${where} ORDER BY 1, 2, 3`))
    else if (kind === 3) lines.push(fix(`SELECT a.id FROM ta a WHERE ${r.pick(['', 'NOT '])}EXISTS (SELECT 1 FROM tb b WHERE b.x = a.x) ORDER BY 1`))
    else lines.push(fix(`SELECT DISTINCT a.x FROM ${from}${where} ORDER BY 1 NULLS LAST`))
  }
  lines.push(`UPDATE ta SET y = y + 1 WHERE x > ${r.int(0, 8)}`)
  lines.push(`DELETE FROM tb WHERE y < ${r.int(0, 8)}`)
  lines.push('SELECT * FROM ta ORDER BY id')
  lines.push('SELECT * FROM tb ORDER BY id')
  return lines.join(';\n') + ';\n'
}

// ---------------------------------------------------------------- plan shapes

/** PostgreSQL's plan tree as node types (EXPLAIN (FORMAT JSON)), in the shape NexoraDB's planShape gives */
export function pgShape(plan) {
  let label = plan['Node Type']
  if (label === 'Hash Join' || label === 'Merge Join' || label === 'Nested Loop') {
    const jt = plan['Join Type']
    if (jt && jt !== 'Inner') label += ` (${jt})`
  }
  if (label === 'Aggregate') label = plan.Strategy === 'Hashed' ? 'HashAggregate' : plan.Strategy === 'Sorted' ? 'GroupAggregate' : 'Aggregate'
  const kids = (plan.Plans ?? []).filter((p) => p['Parent Relationship'] !== 'SubPlan' && p['Parent Relationship'] !== 'InitPlan')
  return kids.length ? [label, ...kids.map(pgShape)] : label
}

export async function comparePlans(e) {
  const file = JSON.parse(readFileSync(join(SCRIPTS, 'plans.json'), 'utf8'))
  const { database } = await core('database.ts')
  const { planShape } = await core('planner.ts')
  const nx = database({ frames: 64 })
  const pg = await e.pg()
  for (const s of statements(file.setup)) {
    nx.query(s)
    const r = await pg.run(s)
    if (!r.ok) throw new Error(`plans setup failed on PostgreSQL: ${s}: ${r.message}`)
  }
  await pg.run('ANALYZE')
  const results = []
  for (const q of file.queries) {
    const mine = planShape(nx.query(q.sql)[0].plan)
    const r = await pg.raw(`EXPLAIN (FORMAT JSON) ${q.sql}`)
    const cell = r.rows[0][0]
    const theirs = pgShape((typeof cell === 'string' ? JSON.parse(cell) : cell)[0].Plan)
    results.push({ name: q.name, sql: q.sql, nexora: mine, postgres: theirs, same: JSON.stringify(mine) === JSON.stringify(theirs) })
  }
  await pg.close()
  return results
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (n, d) => (process.argv.includes(n) ? Number(process.argv[process.argv.indexOf(n) + 1]) : d)
  const e = await engines()
  let bad = 0
  let total = 0
  for (const f of readdirSync(SCRIPTS).filter((x) => x.endsWith('.sql')).sort()) {
    const { count, problems } = await compareScript(readFileSync(join(SCRIPTS, f), 'utf8'), e)
    total += count
    bad += problems.length
    for (const p of problems) console.log(`✗ ${f}: ${p.sql.replace(/\s+/g, ' ').slice(0, 150)}\n    nexora:   ${p.nexora}\n    postgres: ${p.postgres}`)
    console.log(`${f}: ${count - problems.length}/${count} statements agree`)
  }
  const n = arg('--generated', 20)
  const seed0 = arg('--seed', 1)
  let gbad = 0
  let gtotal = 0
  for (let s = seed0; s < seed0 + n; s++) {
    const { count, problems } = await compareScript(await generate(s), e)
    gtotal += count
    gbad += problems.length
    for (const p of problems.slice(0, 3)) console.log(`✗ generated seed ${s}: ${p.sql.replace(/\s+/g, ' ').slice(0, 200)}\n    nexora:   ${p.nexora}\n    postgres: ${p.postgres}`)
  }
  console.log(`generated: ${gtotal - gbad}/${gtotal} statements agree over ${n} seeds`)
  const plans = await comparePlans(e)
  for (const p of plans.filter((x) => !x.same)) console.log(`✗ plan ${p.name}: ${p.sql}\n    nexora:   ${JSON.stringify(p.nexora)}\n    postgres: ${JSON.stringify(p.postgres)}`)
  console.log(`plans: ${plans.filter((x) => x.same).length}/${plans.length} shapes match`)
  process.exit(bad || gbad || plans.some((x) => !x.same) ? 1 : 0)
}
