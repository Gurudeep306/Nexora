/*
  The train booking database of the DBMS course. PostgreSQL runs client/src/sql/data/railway.sql, checks every constraint, and its rows are
  written for the figures (client/src/motion/database/railway.data.ts) and for the checks (content/gate-notes/_checks/dbms/railway.json).
    node scripts/gate-notes/railway.mjs            writes both files
    node scripts/gate-notes/railway.mjs --check    says whether they are up to date
*/
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SQL = path.join(ROOT, 'client/src/sql/data/railway.sql')
const OUT = { ts: path.join(ROOT, 'client/src/motion/database/railway.data.ts'), json: path.join(ROOT, 'content/gate-notes/_checks/dbms/railway.json') }
const { PGlite } = await import(pathToFileURL(createRequire(path.join(ROOT, 'client/package.json')).resolve('@electric-sql/pglite')).href)

const pg = await PGlite.create()
const text = fs.readFileSync(SQL, 'utf8')
await pg.exec(text)
const names = [...text.matchAll(/^CREATE TABLE (\w+)/gm)].map((m) => m[1])
const db = {}
for (const name of names) {
  const q = async (sql) => (await pg.query(sql, [name])).rows
  const cols = await q(`SELECT column_name AS name, data_type AS type FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position`)
  const keys = await q(`SELECT a.attname AS name, c.contype AS kind FROM pg_constraint c JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey) WHERE c.conrelid = $1::regclass AND c.contype IN ('p', 'f')`)
  const has = (col, kind) => keys.some((k) => k.name === col && k.kind === kind)
  const key = cols.filter((c) => has(c.name, 'p')).map((c) => c.name)
  const list = cols.map((c) => (c.type === 'integer' ? c.name : `${c.name}::text AS ${c.name}`)).join(', ')
  // A row that was updated moves to the end of the heap: ask in the order of the key's first appearance.
  const order = name === 'station' ? `array_position(ARRAY['NDLS','JP','ADI','MMCT','BPL'], code)` : name === 'fare' ? 'train_no, class' : key.join(', ')
  const { rows } = await pg.query(`SELECT ${list} FROM ${name} ORDER BY ${order}`)
  db[name] = {
    cols: cols.map((c) => ({ name: c.name, type: { integer: 'int', 'time without time zone': 'time' }[c.type] ?? c.type, ...(has(c.name, 'p') ? { key: true } : {}), ...(has(c.name, 'f') ? { foreign: true } : {}) })),
    rows: rows.map((r) => cols.map((c) => (c.type.startsWith('time') ? r[c.name].slice(0, 5) : r[c.name]))),
  }
}
// What the seats left say must be what the bookings say.
const wrong = await pg.query(`SELECT * FROM run r WHERE seats_left <> (SELECT count(*) FROM seat s WHERE s.train_no = r.train_no) - (SELECT count(*) FROM booking b WHERE b.train_no = r.train_no AND b.day = r.day AND b.status = 'CNF')`)
if (wrong.rows.length) throw new Error(`seats_left is wrong: ${JSON.stringify(wrong.rows)}`)
const pay = await pg.query(`SELECT p.* FROM payment p JOIN booking b USING (pnr) WHERE abs(p.amount) NOT IN (SELECT f.amount FROM fare f WHERE f.train_no = b.train_no)`)
if (pay.rows.length) throw new Error(`a payment is not a fare of its train: ${JSON.stringify(pay.rows)}`)

const table = ([n, t]) => `  ${n}: {\n    cols: ${JSON.stringify(t.cols)},\n    rows: [\n${t.rows.map((r) => `      ${JSON.stringify(r)},`).join('\n')}\n    ],\n  },`
const files = {
  [OUT.ts]: `/* Written by scripts/gate-notes/railway.mjs from client/src/sql/data/railway.sql. Do not edit by hand. */\nexport const RAILWAY = {\n${Object.entries(db).map(table).join('\n')}\n}\n`,
  [OUT.json]: `${JSON.stringify(db)}\n`,
}
let stale = false
for (const [f, s] of Object.entries(files)) {
  if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === s) continue
  stale = true
  if (!process.argv.includes('--check')) fs.writeFileSync(f, s)
}
if (stale && process.argv.includes('--check')) {
  console.error('The train booking rows are out of date: run node scripts/gate-notes/railway.mjs')
  process.exit(1)
}
console.log(`${names.length} tables, ${Object.values(db).reduce((n, t) => n + t.rows.length, 0)} rows`)
process.exit(0)
