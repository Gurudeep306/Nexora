/*
  The answers of the figure on the SQL course's page: asks PostgreSQL every question of client/src/motion/sql/course.ts
  and writes course.gen.ts beside it. With --check it only says whether the file is right.
    node --experimental-strip-types scripts/gate-notes/sql-course-map.mjs [--check]
*/
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const CLIENT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'client')
const OUT = path.join(CLIENT, 'src/motion/sql/course.gen.ts')
const load = (f) => import(pathToFileURL(path.join(CLIENT, 'src', f)).href)
const { PGlite } = await import(pathToFileURL(createRequire(path.join(CLIENT, 'package.json')).resolve('@electric-sql/pglite')).href)
const [{ Lab }, { QUESTIONS }] = await Promise.all([load('sql/lab.ts'), load('motion/sql/course.ts')])
const pg = await PGlite.create()
const lab = new Lab(pg)
const answers = {}
for (const [id, q] of Object.entries(QUESTIONS)) {
  await lab.open(fs.readFileSync(path.join(CLIENT, 'src/sql/data/railway.sql'), 'utf8'))
  const r = await lab.run(q.sql, 30)
  const last = r.outcomes.findLast((o) => o.cols.length)
  // One question is there to be refused: its answer is what PostgreSQL says.
  if (r.error && id !== 'making-and-changing-tables') throw new Error(`${id}: ${r.error.message}`)
  answers[id] = r.error ? { cols: ['ERROR'], rows: [[r.error.message]] } : { cols: last.cols, rows: last.rows }
}
await pg.close()
const text = `/* Written by scripts/gate-notes/sql-course-map.mjs from course.ts. Do not edit. */
import type { Rows } from '../../sql/lens/trace.ts'

export const ANSWERS: Record<string, Rows> = {
${Object.entries(answers).map(([id, a]) => `  '${id}': ${JSON.stringify(a)},`).join('\n')}
}
`
if (process.argv.includes('--check')) {
  if (fs.readFileSync(OUT, 'utf8') !== text) {
    console.error('course.gen.ts is old: run node --experimental-strip-types scripts/gate-notes/sql-course-map.mjs')
    process.exit(1)
  }
} else fs.writeFileSync(OUT, text)
