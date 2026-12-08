import { PGlite } from '@electric-sql/pglite'
window.__go = async () => {
  const t0 = performance.now()
  const db = new PGlite()
  await db.waitReady
  const ready = performance.now() - t0
  const r = await db.query('select 1 + 1 as two')
  const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null
  return { readyMs: Math.round(ready), two: r.rows[0].two, jsHeapMB: mem }
}
window.__ready = true
