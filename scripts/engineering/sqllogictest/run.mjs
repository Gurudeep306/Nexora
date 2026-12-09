/*
  Runs sqllogictest files (https://www.sqlite.org/sqllogictest/doc/trunk/about.wiki)
  against NexoraDB, or against PGlite (real PostgreSQL) to check the runner.

  The format, as the reference runner reads it: records separated by blank
  lines; "statement ok" / "statement error"; "query <types> <sort> [label]"
  then the SQL, "----", and the expected values one per line, or
  "N values hashing to <md5>" (when there are more values than the
  hash-threshold). Values print as I (integer), R (%.3f) or T (text, with
  "(empty)" for an empty string), NULL as "NULL". Sort modes: nosort,
  rowsort, valuesort. "skipif <db>" and "onlyif <db>" pick records; we run as
  "postgresql".

  Usage: node scripts/engineering/sqllogictest/run.mjs [--pglite] [files…]
  (default: the files in tests/fixtures/engineering/sqllogictest)
*/
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname, basename } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
export const SLT_DIR = join(ROOT, 'tests', 'fixtures', 'engineering', 'sqllogictest')
const NAME = 'postgresql'

export function parseRecords(text) {
  const records = []
  let hashThreshold = 8
  for (const block of text.split(/\n[ \t]*\n/)) {
    const lines = block.split('\n').filter((l) => !l.startsWith('#') && l.trim() !== '')
    let skip = false
    while (lines.length && /^(skipif|onlyif)\s/.test(lines[0])) {
      const [kind, db] = lines.shift().split(/\s+/)
      if (kind === 'skipif' && db === NAME) skip = true
      if (kind === 'onlyif' && db !== NAME) skip = true
    }
    if (!lines.length) continue
    const head = lines[0].split(/\s+/)
    if (head[0] === 'hash-threshold') {
      hashThreshold = Number(head[1])
      continue
    }
    if (head[0] === 'halt') break
    if (head[0] === 'statement') {
      records.push({ kind: 'statement', expect: head[1], sql: lines.slice(1).join('\n'), skip })
    } else if (head[0] === 'query') {
      const sep = lines.indexOf('----')
      const sql = (sep < 0 ? lines.slice(1) : lines.slice(1, sep)).join('\n')
      const results = sep < 0 ? [] : lines.slice(sep + 1)
      records.push({ kind: 'query', types: head[1], sort: head[2] ?? 'nosort', label: head[3] ?? null, sql, results, skip, hashThreshold })
    }
  }
  return records
}

/** one value in sqllogictest's text form */
export function formatValue(v, t) {
  if (v === null || v === undefined) return 'NULL'
  if (t === 'I') {
    if (typeof v === 'number') return String(Math.trunc(v))
    if (typeof v === 'boolean') return v ? '1' : '0'
    if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v)) return String(Math.trunc(Number(v)))
    return '0'
  }
  if (t === 'R') {
    const n = typeof v === 'number' ? v : Number(v)
    return Number.isFinite(n) ? n.toFixed(3) : String(n)
  }
  const s = String(v)
  return s === '' ? '(empty)' : [...s].map((c) => (c < ' ' || c > '~' ? '@' : c)).join('')
}

/** the expected-result lines for a result set, as sqllogictest writes them */
export function resultLines(rows, types, sort, hashThreshold) {
  let cells = rows.map((r) => r.map((v, i) => formatValue(v, types[i] ?? 'T')))
  if (sort === 'rowsort') cells.sort((a, b) => cmpRows(a, b))
  let values = cells.flat()
  if (sort === 'valuesort') values = [...values].sort()
  if (hashThreshold > 0 && values.length > hashThreshold) {
    const h = createHash('md5')
    for (const v of values) h.update(v + '\n')
    return [`${values.length} values hashing to ${h.digest('hex')}`]
  }
  return values
}

function cmpRows(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] < b[i]) return -1
    if (a[i] > b[i]) return 1
  }
  return a.length - b.length
}

/** an engine: { exec(sql) → { rows } or throws } */
export async function nexoraEngine() {
  const { database } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/db/core/database.ts')).href)
  const db = database({ frames: 64 })
  return { name: 'nexoradb', exec: async (sql) => ({ rows: db.query(sql).at(-1)?.rows ?? [] }) }
}

export async function pgliteEngine() {
  const { PGlite } = await import('@electric-sql/pglite')
  const pg = new PGlite()
  return {
    name: 'pglite',
    exec: async (sql) => {
      const res = await pg.query(sql, [], { rowMode: 'array' })
      return { rows: res.rows }
    },
    close: () => pg.close(),
  }
}

export async function runFile(file, engine) {
  const records = parseRecords(readFileSync(file, 'utf8'))
  const failures = []
  let ran = 0
  let skipped = 0
  for (const r of records) {
    if (r.skip) {
      skipped++
      continue
    }
    ran++
    if (r.kind === 'statement') {
      let ok = true
      try {
        await engine.exec(r.sql)
      } catch (e) {
        ok = false
        if (r.expect === 'ok') failures.push({ sql: r.sql, expected: 'ok', got: `error: ${e.message}` })
      }
      if (ok && r.expect === 'error') failures.push({ sql: r.sql, expected: 'error', got: 'ok' })
      continue
    }
    let got
    try {
      const { rows } = await engine.exec(r.sql)
      got = resultLines(rows, [...r.types], r.sort, r.hashThreshold)
    } catch (e) {
      failures.push({ sql: r.sql, expected: r.results.join(' | '), got: `error: ${e.message}` })
      continue
    }
    if (got.join('\n') !== r.results.join('\n')) failures.push({ sql: r.sql, expected: r.results.slice(0, 6).join(' | '), got: got.slice(0, 6).join(' | ') })
  }
  return { file: basename(file), ran, skipped, failures }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const usePg = args.includes('--pglite')
  const files = args.filter((a) => !a.startsWith('--'))
  const list = files.length ? files : readdirSync(SLT_DIR).filter((f) => f.endsWith('.test')).sort().map((f) => join(SLT_DIR, f))
  let bad = 0
  for (const f of list) {
    const engine = usePg ? await pgliteEngine() : await nexoraEngine()
    const t0 = Date.now()
    const r = await runFile(f, engine)
    await engine.close?.()
    bad += r.failures.length
    for (const x of r.failures.slice(0, 10)) console.log(`✗ ${r.file}: ${x.sql.replace(/\s+/g, ' ').slice(0, 160)}\n    expected ${x.expected}\n    got      ${x.got}`)
    console.log(`${r.file} (${engine.name}): ${r.ran - r.failures.length}/${r.ran} pass, ${r.skipped} skipped, ${Date.now() - t0} ms`)
  }
  process.exit(bad ? 1 : 0)
}
