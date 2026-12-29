/*
  What a real PostgreSQL answers about the train bookings: plans, error messages, the bytes of a page, the pages in memory. The figures of the
  extra chapters (client/src/motion/database/postgres.data.ts) and the checks (content/gate-notes/_checks/dbms/postgres.json) read it, so no
  plan and no number of these chapters is typed by hand. Times are never written: they differ on every run.
    node scripts/gate-notes/postgres.mjs            writes both files
    node scripts/gate-notes/postgres.mjs --check    says whether they are up to date
*/
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const OUT = { ts: path.join(ROOT, 'client/src/motion/database/postgres.data.ts'), json: path.join(ROOT, 'content/gate-notes/_checks/dbms/postgres.json') }
const dist = path.dirname(createRequire(path.join(ROOT, 'client/package.json')).resolve('@electric-sql/pglite'))
const load = async (file) => import(pathToFileURL(path.join(dist, file)).href)
const { PGlite } = await load('index.js')
const { pageinspect } = await load('contrib/pageinspect.js')
const { pg_buffercache } = await load('contrib/pg_buffercache.js')

const pg = await PGlite.create({ extensions: { pageinspect, pg_buffercache } })
await pg.exec(fs.readFileSync(path.join(ROOT, 'client/src/sql/data/railway.sql'), 'utf8'))
/** VACUUM may not stand in one message with other statements. */
const say = async (sql) => { for (const s of sql.split(/;\s*(?=VACUUM|COMMIT|BEGIN)/)) await pg.exec(s) }
const all = async (sql) => (await pg.query(sql)).rows
const one = async (sql) => (await all(sql))[0]
await say('CREATE EXTENSION pageinspect; CREATE EXTENSION pg_buffercache; SET max_parallel_workers_per_gather = 0; VACUUM ANALYZE')

/** The parts of a plan that are the same on every run. */
const KEEP = { 'Node Type': 'node', 'Relation Name': 'table', 'Index Name': 'index', 'Startup Cost': 'first', 'Total Cost': 'cost', 'Plan Rows': 'guess', 'Actual Rows': 'rows', 'Actual Loops': 'loops', 'Rows Removed by Filter': 'removed', 'Heap Fetches': 'fetches', 'Sort Method': 'sort', 'Sort Space Type': 'space', 'Hash Batches': 'batches', 'Exact Heap Blocks': 'heap' }
const COND = ['Hash Cond', 'Merge Cond', 'Index Cond', 'Recheck Cond', 'Join Filter', 'Filter', 'Sort Key', 'Group Key']
const tidy = (p) => {
  const out = {}
  for (const [k, v] of Object.entries(KEEP)) if (p[k] !== undefined) out[v] = p[k]
  for (const k of COND) if (p[k] !== undefined) (out.conds ??= []).push([k, [p[k]].flat().join(', ').replaceAll('::text', '')])
  if (p['Shared Hit Blocks'] !== undefined) out.pages = p['Shared Hit Blocks'] + p['Shared Read Blocks']
  if (p.Plans) out.kids = p.Plans.map(tidy)
  return out
}
const plan = async (sql, run = true) => tidy((await one(`EXPLAIN (FORMAT JSON${run ? ', ANALYZE, BUFFERS, TIMING OFF' : ''}) ${sql}`))['QUERY PLAN'][0].Plan)

/* ------------------------------------------------ chapter 16: a query on its way */
const life = []
for (const [name, sql] of [
  ['who waits', "SELECT name FROM passenger JOIN booking USING (pid) WHERE status = 'WL'"],
  ['SELEC', 'SELEC name FROM passenger'],
  ['nme', 'SELECT nme FROM passenger'],
  ['÷ 0', 'SELECT amount / (pnr - 4103) FROM payment'],
]) {
  const q = { name, sql }
  try {
    q.plan = await plan(sql, false)
    const r = await pg.query(sql, [], { rowMode: 'array' })
    q.rows = r.rows
  } catch (e) {
    q.error = e.message
    q.code = e.code
  }
  life.push(q)
}
/** Three more broken queries, for the task. */
const broken = []
for (const sql of ['SELECT name FORM passenger', 'SELECT name FROM pasenger', 'SELECT 100 / seats_left FROM run']) {
  const e = await pg.query(sql).then(() => { throw new Error(`${sql} should fail`) }, (x) => x)
  broken.push({ sql, code: e.code, error: e.message })
}
/* The same text over a small and a large table. */
await say(`CREATE SCHEMA big; CREATE TABLE big.passenger (pid int PRIMARY KEY, name text, phone text, city text);
  INSERT INTO big.passenger SELECT i, 'Passenger ' || i, '98' || lpad(i::text, 8, '0'), (ARRAY['Delhi','Mumbai','Jaipur','Pune'])[1 + i % 4] FROM generate_series(1, 6000) i; VACUUM ANALYZE big.passenger`)
const sizes = []
for (const schema of ['public', 'big']) {
  const t = await one(`SELECT reltuples::int AS rows, relpages AS pages FROM pg_class WHERE oid = '${schema}.passenger'::regclass`)
  sizes.push({ ...t, plan: await plan(`SELECT name FROM ${schema}.passenger WHERE pid = 4`) })
}

/* ------------------------------------------------ chapter 16: the bytes of a page */
const page = async () => {
  const h = await one("SELECT lower, upper, pagesize AS size FROM page_header(get_raw_page('booking', 0))")
  const slots = await all("SELECT lp AS slot, lp_flags AS flags, lp_off AS at, lp_len AS bytes, t_ctid::text AS next FROM heap_page_items(get_raw_page('booking', 0)) ORDER BY lp")
  const live = Object.fromEntries((await all('SELECT ctid::text AS place, pnr, status FROM booking')).map((r) => [r.place, r]))
  return { ...h, slots: slots.map((s) => ({ slot: s.slot, state: ['unused', 'used', 'redirect', 'dead'][s.flags], at: s.at, bytes: s.bytes, ...(live[`(0,${s.slot})`] ? { pnr: live[`(0,${s.slot})`].pnr, status: live[`(0,${s.slot})`].status } : s.next ? { next: Number(s.next.slice(3, -1)) } : {}) })) }
}
const pages = { start: await page() }
await say("BEGIN; UPDATE booking SET status = 'CAN', seat_no = NULL WHERE pnr = 4102")
pages.change = await page()
await say('COMMIT; VACUUM booking')
pages.clean = await page()

/* ------------------------------------------------ chapter 16: the pages in memory */
await say(`CREATE TABLE archive AS SELECT i AS pnr, repeat('x', 1000) AS note FROM generate_series(1, 42000) i; VACUUM ANALYZE archive`)
const held = async (t) => Number((await one(`SELECT count(*) AS n FROM pg_buffercache WHERE relfilenode = pg_relation_filenode('${t}')`)).n)
const evict = (t) => all(`SELECT * FROM pg_buffercache_evict_relation('${t}'::regclass)`)
const memory = { shared: (await one('SHOW shared_buffers')).shared_buffers, frames: Number((await one('SELECT count(*) AS n FROM pg_buffercache')).n), scans: [] }
for (const [t, name] of [['big.passenger', 'passenger'], ['archive', 'archive']]) {
  const n = (await one(`SELECT relpages AS n FROM pg_class WHERE oid = '${t}'::regclass`)).n
  await evict(t)
  const runs = []
  for (let k = 0; k < 2; k++) {
    const p = (await one(`EXPLAIN (FORMAT JSON, ANALYZE, BUFFERS, TIMING OFF) SELECT count(*) FROM ${t}`))['QUERY PLAN'][0].Plan
    runs.push({ hit: p['Shared Hit Blocks'], read: p['Shared Read Blocks'], held: await held(t) })
  }
  memory.scans.push({ name, pages: n, runs })
}

const facts = { version: (await one('SHOW server_version')).server_version, life, broken, sizes, pages, memory }
const files = {
  [OUT.ts]: `/* Written by scripts/gate-notes/postgres.mjs: what PostgreSQL ${facts.version} answered. Do not edit by hand. */\nexport const POSTGRES = ${JSON.stringify(facts, null, 1)}\n`,
  [OUT.json]: `${JSON.stringify(facts)}\n`,
}
let stale = false
for (const [f, s] of Object.entries(files)) {
  if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === s) continue
  stale = true
  if (!process.argv.includes('--check')) fs.writeFileSync(f, s)
}
if (stale && process.argv.includes('--check')) {
  console.error('What PostgreSQL answers has changed: run node scripts/gate-notes/postgres.mjs')
  process.exit(1)
}
console.log(`PostgreSQL ${facts.version}: ${life.length} queries, ${pages.start.slots.length} rows on a page, ${memory.scans.length} scans`)
process.exit(0)
