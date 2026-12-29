// What NexoraDB does with every two-session figure, for ch10_sessions.py: one line of JSON for each figure and level.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const { play, sent } = await import(pathToFileURL(path.join(ROOT, 'client/src/motion/sql/views/sessions.ts')).href)
const dir = path.join(ROOT, 'content/gate-notes/sql/machines')
const cell = (v) => (v === null || v === undefined ? '' : v === true || v === 'true' ? 't' : v === false || v === 'false' ? 'f' : String(v))
const said = (o) => ({ waits: o.status === 'waiting', error: o.error?.code ?? null, lines: o.status === 'waiting' ? [] : o.results.flatMap((r) => (r.columns.length ? r.rows.map((x) => x.map(cell).join('|')) : [r.command])) })
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
  const s = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
  if (s.view !== 'sessions/run') continue
  for (const level of s.data.levels ?? ['read committed']) {
    const run = play(s.data, level)
    console.log(JSON.stringify({ figure: f, level, setup: s.data.setup, watch: s.data.watch, steps: s.data.steps.map((t, i) => ({ by: t.by, sql: sent(t.sql, level), ...said(run[i].outcome), woke: run[i].woke.map((w) => ({ by: w.by, ...said(w.outcome) })), committed: run[i].committed.map((r) => r.map(cell).join('|')) })) }))
  }
}
