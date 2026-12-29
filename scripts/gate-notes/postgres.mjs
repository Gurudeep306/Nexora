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

/* ------------------------------------------------ chapter 17: slow queries, on 6000 passengers and 24,000 bookings */
await say(`CREATE TABLE big.booking (pnr int PRIMARY KEY, pid int NOT NULL REFERENCES big.passenger, train_no int NOT NULL, day date NOT NULL, seat_no text, status text NOT NULL);
  INSERT INTO big.booking SELECT 100000 + i, 1 + (i * 7919) % 6000, 29101 + (i / 30) % 20, date '2027-01-01' + i % 30, CASE WHEN w THEN NULL ELSE 'S' || (1 + i % 72) END, CASE WHEN w THEN 'WL' ELSE 'CNF' END
    FROM (SELECT i, i % 30 = 14 AND i % 7 < 5 AS w FROM generate_series(1, 24000) i) x; VACUUM ANALYZE big.booking`)
await pg.exec('SET search_path = big, public')
/** The plan as PostgreSQL prints it, without the lines about planning. */
const print = async (sql) => {
  const lines = (await all(`EXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF) ${sql}`)).map((r) => r['QUERY PLAN'])
  return lines.slice(0, lines.includes('Planning:') ? lines.indexOf('Planning:') : undefined).filter((l) => !l.includes('Index Searches')).map((l) => l.replace(/shared hit=(\d+)(?: read=(\d+))?/, (_, h, r) => `shared hit=${Number(h) + Number(r ?? 0)}`).replaceAll('::text', '').replaceAll('::date', ''))
}
/** The first run after a change also tidies its pages: it does not count. */
const both = async (name, sql) => { await all(sql); return { name, sql, plan: await plan(sql), text: await print(sql) } }
const size = async (t) => one(`SELECT relpages AS pages, reltuples::int AS rows FROM pg_class WHERE oid = '${t}'::regclass`)
const big = { passenger: await size('big.passenger'), booking: await size('big.booking'), explain: [], sorts: [], joins: [], lab: { queries: [], indexes: [] } }
big.first = await both('my bookings', 'SELECT pnr, day FROM booking WHERE pid = 4000')
/* Guesses: two columns that depend on each other, then rows that came after the last ANALYZE. */
const HOLIDAY = "SELECT name FROM booking JOIN passenger USING (pid) WHERE day = '2027-01-15' AND status = 'WL'"
big.explain.push(await both('holiday', HOLIDAY))
await pg.exec('CREATE STATISTICS big.holiday (mcv) ON day, status FROM big.booking; ANALYZE big.booking')
big.explain.push(await both('holiday, new statistics', HOLIDAY))
await pg.exec('DROP STATISTICS big.holiday; ANALYZE big.booking')
await pg.exec("INSERT INTO big.booking SELECT 200000 + i, 1 + (i * 7919) % 6000, 29101 + i % 20, date '2027-02-01', 'S1', 'CNF' FROM generate_series(1, 4000) i")
const FEB = "SELECT name FROM booking JOIN passenger USING (pid) WHERE day = '2027-02-01'"
big.explain.push(await both('february', FEB))
await pg.exec('ANALYZE big.booking')
big.explain.push(await both('february, new statistics', FEB))
for (const s of ['DELETE FROM big.booking WHERE pnr > 200000', 'VACUUM FULL big.booking', 'ANALYZE big.booking']) await pg.exec(s)
/* One sort with little and with enough memory. */
for (const mem of ['64kB', '1MB', '4MB']) {
  await pg.exec(`SET work_mem = '${mem}'`)
  const line = (await print('SELECT * FROM booking ORDER BY day, pid')).find((l) => l.includes('Sort Method'))
  const [, method, where, kb] = /Sort Method: (.+?)  (Disk|Memory): (\d+)kB/.exec(line)
  big.sorts.push({ mem, method, where, kb: Number(kb) })
}
/* One join, done in three ways. */
const PAIRS = 'SELECT name, day FROM passenger JOIN booking USING (pid)'
const WAYS = ['hashjoin', 'mergejoin', 'nestloop']
for (const way of WAYS) {
  for (const w of WAYS) await pg.exec(`SET enable_${w} = ${w === way ? 'on' : 'off'}`)
  await pg.exec('SET enable_memoize = off')
  big.joins.push(await both(way, PAIRS))
}
for (const w of [...WAYS, 'memoize']) await pg.exec(`RESET enable_${w}`)
/* The index lab: three queries, one index at a time, and what a new booking then costs. */
const ASKS = [
  ['my bookings', 'SELECT pnr, day FROM booking WHERE pid = 4000'],
  ['one day', "SELECT count(*) FROM booking WHERE day = '2027-01-11'"],
  ['one train, one day', "SELECT count(*) FROM booking WHERE train_no = 29105 AND day = '2027-01-11'"],
]
big.lab.queries = ASKS.map(([name, sql]) => ({ name, sql }))
for (const cols of ['', 'pid', 'day', 'train_no, day', 'day, train_no', 'status']) {
  if (cols) await pg.exec(`CREATE INDEX lab ON big.booking (${cols})`)
  await say('VACUUM ANALYZE big.booking')
  const plans = []
  for (const [, sql] of ASKS) plans.push(await plan(sql))
  await pg.exec('BEGIN')
  const add = await plan("INSERT INTO booking VALUES (300000, 5, 29101, '2027-01-02', 'S1', 'CNF')")
  await pg.exec('ROLLBACK')
  big.lab.indexes.push({ cols, pages: cols ? (await size('big.lab')).pages : 0, plans, insert: add.pages })
  if (cols) await pg.exec('DROP INDEX big.lab')
}

/* A stored copy: the seats left, kept beside the run, against counting them. */
await say(`CREATE INDEX ON big.booking (day, train_no); CREATE TABLE big.run AS SELECT train_no, day, count(*)::int AS taken FROM big.booking GROUP BY 1, 2; ALTER TABLE big.run ADD PRIMARY KEY (train_no, day); VACUUM ANALYZE big.booking`)
await pg.exec('VACUUM ANALYZE big.run')
const RUN = "train_no = 29105 AND day = '2027-01-11'"
await pg.exec('CREATE TABLE big.sold AS SELECT count(*)::int AS taken FROM big.booking')
await pg.exec('VACUUM ANALYZE big.sold')
big.copy = []
for (const [name, count, table, where] of [['one train, one day', ASKS[2][1], 'run', `WHERE ${RUN}`], ['all tickets', 'SELECT count(*) FROM booking', 'sold', '']]) {
  const c = { name, count: (await plan(count)).pages, read: (await plan(`SELECT taken FROM ${table} ${where}`)).pages }
  await pg.exec('BEGIN')
  await plan(`UPDATE ${table} SET taken = taken + 1 ${where}`)
  c.write = (await plan(`UPDATE ${table} SET taken = taken + 1 ${where}`)).pages
  await pg.exec('ROLLBACK')
  big.copy.push(c)
}

/* ------------------------------------------------ chapter 20: documents, paths and a time limit, in tables */
const DOC = `SELECT b.pnr, jsonb_build_object('pnr', b.pnr, 'passenger', jsonb_build_object('name', p.name, 'phone', p.phone), 'train', t.name, 'day', b.day, 'seat', b.seat_no,
  'paid', (SELECT jsonb_agg(amount ORDER BY pay_id) FROM payment WHERE pnr = b.pnr)) AS doc FROM booking b JOIN passenger p USING (pid) JOIN train t USING (train_no)`
await pg.exec(`SET search_path = public; UPDATE booking SET status = 'CNF', seat_no = 'B2-17' WHERE pnr = 4102; CREATE SCHEMA more; CREATE TABLE more.ticket AS ${DOC}`)
const stores = { docs: await all('SELECT pnr, doc FROM more.ticket WHERE pnr IN (4101, 4102, 4103, 4111) ORDER BY pnr') }
/** Rows that a statement changed or gave, or the reason why it was refused. */
const tried = async (sql) => { try { const r = await pg.query(sql); return { sql, rows: r.affectedRows || r.rows.length } } catch (e) { return { sql, error: e.message } } }
await pg.exec('BEGIN')
stores.phone = [
  await tried(`UPDATE more.ticket SET doc = jsonb_set(doc, '{passenger,phone}', '"90000 11099"') WHERE doc->'passenger'->>'phone' = '90000 11001'`),
  await tried(`UPDATE passenger SET phone = '90000 11099' WHERE pid = 1`),
  await tried(`INSERT INTO more.ticket VALUES (4114, '{"pnr": 4114, "passenger": {"name": "Zoya Sheikh", "fone": "90000 11008"}}')`),
  await tried(`SELECT pnr FROM more.ticket WHERE doc->'passenger'->>'phone' = '90000 11008'`),
]
await pg.exec('ROLLBACK')
stores.phone.push(await tried(`INSERT INTO passenger (pid, name, fone, city) VALUES (9, 'Zoya Sheikh', '90000 11009', 'Bhopal')`))
stores.routes = {}
const TRIPS = `WITH RECURSIVE way(code, trains, path) AS (
  SELECT code, 0, ARRAY[code] FROM station WHERE code = $1
  UNION ALL
  SELECT t.to_code, trains + 1, path || t.to_code FROM way JOIN train t ON t.from_code = way.code WHERE t.to_code <> ALL (path)
) SELECT code, trains, path FROM way ORDER BY trains, path`
for (const { code } of await all('SELECT code FROM station')) stores.routes[code] = (await pg.query(TRIPS, [code])).rows
await pg.exec("CREATE TABLE more.hold (seat text PRIMARY KEY, pid int, until timestamptz)")
const HOLD = (pid, min) => `INSERT INTO more.hold VALUES ('A1-5', ${pid}, '2027-01-10 10:00+00'::timestamptz + interval '${min + 10} min') ON CONFLICT (seat) DO UPDATE SET pid = excluded.pid, until = excluded.until WHERE more.hold.until <= '2027-01-10 10:00+00'::timestamptz + interval '${min} min'`
stores.hold = []
for (const [pid, min] of [[1, 0], [2, 9], [2, 10]]) stores.hold.push({ pid, min, rows: (await pg.query(HOLD(pid, min))).affectedRows })

const facts = { version: (await one('SHOW server_version')).server_version, life, broken, sizes, pages, memory, big, stores }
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
