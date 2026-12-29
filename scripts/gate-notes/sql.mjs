/*
  The SQL of the notes, answered by PostgreSQL while they are built, so that
  nobody types a result: figures of kind "sql", :::sql queries and the problems
  of problems.json (docs/ui/sql-figures.md). The database is the one the reader
  gets in the browser (client/src/sql/lab.ts).

  loadSubject collects jobs; run() answers them, on up to four databases at once. Answers are kept in
  node_modules/.cache by the question and by the code that answers it.
*/
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { isMainThread, parentPort, threadId, Worker, workerData } from 'node:worker_threads'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const CLIENT = path.join(ROOT, 'client')
const SQL = path.join(CLIENT, 'src', 'sql')
const DATA = path.join(SQL, 'data')
const CACHE = path.join(ROOT, 'node_modules', '.cache', 'nexora-sql')

export const datasets = () => fs.readdirSync(DATA).filter((f) => f.endsWith('.sql')).map((f) => f.slice(0, -4))
const dataOf = (name) => {
  if (!datasets().includes(name)) throw new Error(`there are no tables "${name}"; there are ${datasets().join(', ')}`)
  return fs.readFileSync(path.join(DATA, `${name}.sql`), 'utf8')
}
const tables = (x) => `${x.db ? dataOf(x.db) : ''}\n;${x.setup ?? ''}`

/** Everything an answer depends on besides its question. */
function engine() {
  const h = createHash('sha256').update(fs.readFileSync(path.join(CLIENT, 'node_modules', '@electric-sql', 'pglite', 'package.json')))
  for (const dir of [SQL, path.join(SQL, 'lens'), DATA]) for (const f of fs.readdirSync(dir).sort()) if (/\.(ts|sql)$/.test(f)) h.update(f).update(fs.readFileSync(path.join(dir, f)))
  return h.update(fs.readFileSync(fileURLToPath(import.meta.url))).digest('hex')
}

/** One answer to each kind of question. What they throw is shown to the author. */
const KINDS = {
  /** The `data` of a figure. */
  figure: async (lab, { answer }, q) => answer(lab, q, dataOf),

  /** A :::sql query and what it prints. */
  async query(lab, _, q) {
    await lab.open(tables(q))
    const { ms, ...ran } = await lab.run(q.sql, 30)
    if (q.expect === 'error' && !ran.error) throw new Error('expect="error", but it runs')
    if (q.expect !== 'error' && ran.error) throw new Error(`${ran.error.message}${ran.error.line ? ` (line ${ran.error.line})` : ''}`)
    return ran
  },

  /** A problem: our solutions are right, the wrong answers are wrong, and the answer to show. */
  async problem(lab, { judge }, p) {
    const data = tables(p)
    const say = []
    for (const [i, s] of p.solutions.entries()) {
      const v = await judge(lab, p, data, s.sql)
      if (!v.ok) say.push(`solution ${i + 1} is not accepted${v.at ? ` (${v.at})` : ''}: ${v.diff.say}`)
    }
    for (const [i, w] of p.wrong.entries()) {
      const v = await judge(lab, p, data, w.sql)
      if (v.ok) say.push(`wrong[${i}] is accepted; add a case on which it fails`)
      else if (v.diff.kind === 'error') say.push(`wrong[${i}] does not run: ${v.diff.say}`)
      else if (v.diff.kind !== 'words' && v.known !== i) say.push(`wrong[${i}] gives the same rows as wrong[${v.known}], so its reason would never be shown`)
    }
    if (say.length) throw new Error(say.join('; '))
    await lab.open(data)
    const r = await lab.run(p.solutions[0].sql, 30)
    const last = p.probe ? (await lab.run(`${r.open ? 'COMMIT; ' : ''}${p.probe}`, 30)).outcomes.at(-1) : r.outcomes.findLast((o) => o.cols.length)
    return { cols: last.cols, rows: last.rows }
  },
}

/** One database answering jobs one after the other; an answer is kept in a file, or is { fail }. */
async function worker(port) {
  const load = (f) => import(pathToFileURL(path.join(SQL, f)).href)
  const { PGlite } = await import(pathToFileURL(createRequire(path.join(CLIENT, 'package.json')).resolve('@electric-sql/pglite')).href)
  const [{ Lab }, { answer }, { judge }] = await Promise.all([load('lab.ts'), load('fill.ts'), load('judge.ts')])
  const pg = await PGlite.create()
  const lab = new Lab(pg)
  const tools = { answer, judge }
  port.on('message', async (job) => {
    if (!job) {
      await pg.close()
      return port.close()
    }
    let fail
    try {
      // Twice: an answer that changes (now(), random(), an unordered plan) cannot be printed in a lesson.
      const a = JSON.stringify(await KINDS[job.kind](lab, tools, job.q))
      if (a !== JSON.stringify(await KINDS[job.kind](lab, tools, job.q))) throw new Error('it answers something else each time it runs')
      // Written beside and moved, so nobody reads half a file.
      fs.writeFileSync(`${job.file}.${threadId}`, a)
      fs.renameSync(`${job.file}.${threadId}`, job.file)
    } catch (e) {
      fail = e.message
    }
    port.postMessage({ file: job.file, fail })
  })
  port.postMessage({})
}

/** Runs the open jobs on several databases at once; gives what went wrong, by file. */
function answerAll(open) {
  const failed = new Map()
  const next = [...open]
  const one = () => new Promise((done, stop) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { sqlJobs: true } })
    w.on('message', ({ file, fail }) => {
      if (fail !== undefined) failed.set(file, fail)
      w.postMessage(next.shift() ?? null)
    })
    w.on('error', stop)
    w.on('exit', (code) => (code ? stop(new Error(`the SQL worker stopped with ${code}`)) : done()))
  })
  const many = Math.min(4, availableParallelism(), open.length)
  return Promise.all(Array.from({ length: many }, one)).then(() => failed)
}

/** Answers every job: { kind, q, put(answer), fail(message) }. */
export async function run(jobs) {
  if (!jobs.length) return
  const version = engine()
  fs.mkdirSync(CACHE, { recursive: true })
  const files = jobs.map((job) => path.join(CACHE, `${createHash('sha256').update(version).update(job.kind).update(JSON.stringify(job.q)).digest('hex')}.json`))
  const open = new Map()
  jobs.forEach(({ kind, q }, i) => { if (!fs.existsSync(files[i])) open.set(files[i], { kind, q, file: files[i] }) })
  const failed = open.size ? await answerAll([...open.values()]) : new Map()
  jobs.forEach((job, i) => {
    if (failed.has(files[i])) job.fail(failed.get(files[i]))
    else job.put(JSON.parse(fs.readFileSync(files[i], 'utf8')))
  })
}

if (!isMainThread && workerData?.sqlJobs) await worker(parentPort)
