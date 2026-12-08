import { PGlite } from '@electric-sql/pglite'
const t0 = performance.now()
const db = new PGlite()
await db.waitReady
const ready = performance.now() - t0
const t1 = performance.now()
await db.exec('create table t(id int primary key, v text); insert into t select g, md5(g::text) from generate_series(1,1000) g;')
const r = await db.query("explain select * from t where id = 42")
const q = performance.now() - t1
console.log(JSON.stringify({ node: process.version, startMs: +ready.toFixed(0), exec1000RowsAndExplainMs: +q.toFixed(0), explain: r.rows.map((x) => x['QUERY PLAN']) }))
await db.close()
