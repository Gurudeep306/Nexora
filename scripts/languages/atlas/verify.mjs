/*
  Checks the syntax atlas (docs/languages/PARTS.md, parts 20 and 21): every
  program of every language in client/src/learn/content/languages/atlas/ is run
  by its real compiler or interpreter and must print exactly what the page says.

    node scripts/languages/atlas/verify.mjs               # every language
    node scripts/languages/atlas/verify.mjs ruby lua      # these
    node scripts/languages/atlas/verify.mjs --since=<ref> # the languages changed since a commit
    node scripts/languages/atlas/verify.mjs ruby --stop=pl-loops
    node scripts/languages/atlas/verify.mjs ruby --record # show what each stop really prints, change nothing

  To add a language: write atlas/<id>.ts (the shape is in
  pages/learn-ink/languages/atlas.ts) and langs/<id>.mjs here (how it is
  installed and run), then run this. The compiler is installed by itself
  (tools.mjs). What ran is recorded in tests/fixtures/languages-atlas/<id>.json,
  and `npm test` holds the page to it, so a page can't change without a new run.

  Each program runs twice, each time in a fresh folder, and must say the same.
  "…" in an expected output stands for a part that changes with every run (a
  time, an address); it matches within one line.
*/
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { matches, problems, stampOf, pathStops } from './shape.mjs'
import { envOf, run, runStop } from './run.mjs'
import { TOOLS, homeOf, install, runners, runsHere } from './tools.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const PAGES = 'client/src/learn/content/languages/atlas'
const FIXTURES = path.join(repo, 'tests/fixtures/languages-atlas')

const args = process.argv.slice(2)
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
const record = args.includes('--record')
const onlyStop = option('stop')
const since = option('since')
const named = args.filter((a) => !a.startsWith('--'))

const written = fs.existsSync(path.join(repo, PAGES)) ? fs.readdirSync(path.join(repo, PAGES)).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)) : []
const all = await runners()

function changed() {
  const d = spawnSync('git', ['diff', '--name-only', `${since}...HEAD`], { cwd: repo, encoding: 'utf8' })
  if (d.status !== 0) throw new Error(d.stderr)
  const files = d.stdout.split('\n')
  if (files.some((f) => /^scripts\/languages\/atlas\/[^/]+$/.test(f))) return written
  return written.filter((id) => files.includes(`${PAGES}/${id}.ts`) || files.includes(`scripts/languages/atlas/langs/${id}.mjs`))
}
const ids = named.length ? named : since ? changed() : written

const bad = []

async function check(id, runner, name, stop) {
  const where = `${id} ${name}`
  const results = await runStop(id, runner, stop, record ? 1 : 2)
  for (const [n, { code, out, err }] of results.entries()) {
    const time = n ? ' (second run)' : ''
    if (record) return console.log(`── ${where} · exit ${code}\n${out}${err ? `\n[stderr]\n${err}` : ''}`)
    const fails = stop.err !== undefined
    if (!matches(stop.out ?? '', out)) return bad.push(`${where}${time}: the page says\n${stop.out}\n  the program prints\n${out}${err ? `\n  and on stderr\n${err}` : ''}`)
    if (!matches(stop.err ?? '', err)) return bad.push(`${where}${time}: the page shows ${fails ? `the error\n${stop.err}` : 'no error'}\n  it really says\n${err}`)
    if (fails ? code === 0 : code !== 0) return bad.push(`${where}${time}: it ends with code ${code}`)
  }
}

const known = pathStops()
let programs = 0
const elsewhere = []
for (const id of ids) {
  const runner = all[id]
  if (!runner) {
    bad.push(`${id}: no scripts/languages/atlas/langs/${id}.mjs`)
    continue
  }
  if (!runsHere(runner)) {
    elsewhere.push(id)
    if (named.includes(id)) bad.push(`${id}: runs on ${runner.on} only (the workflow "Languages atlas" has one)`)
    continue
  }
  const began = Date.now()
  install(id, runner)
  const data = (await import(pathToFileURL(path.join(repo, PAGES, `${id}.ts`)).href)).default
  const env = envOf(id, runner)

  const [cmd, list, pattern, called] = runner.version
  const v = await run([cmd, list], { cwd: TOOLS, env, home: homeOf(id) })
  const number = (v.out + v.err).match(pattern)?.[1]
  const version = `${called} ${number}`
  if (!number) bad.push(`${id}: can't read its version from\n${v.out}${v.err}`)
  else if (version !== data.version) bad.push(`${id}: the page says ${data.version}, this is ${version}`)
  if (!record) bad.push(...problems(id, data, known))

  const before = bad.length
  const stops = Object.entries(data.stops).filter(([name, s]) => 'code' in s && (!onlyStop || name === onlyStop))
  const queue = [...stops]
  const next = async () => {
    for (let job; (job = queue.shift()); ) await check(id, runner, ...job)
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(runner.jobs ?? 8, os.availableParallelism())) }, next))
  programs += stops.length
  if (!record) console.log(`${version}: ${stops.length - (bad.length - before)} of ${stops.length} programs right, ${Math.round((Date.now() - began) / 1000)}s`)
  if (!record && !onlyStop && bad.length === before && version === data.version) {
    fs.mkdirSync(FIXTURES, { recursive: true })
    fs.writeFileSync(path.join(FIXTURES, `${id}.json`), JSON.stringify({ version, ran: Object.fromEntries(stops.map(([n, s]) => [n, stampOf(s)])) }, null, 1) + '\n')
  }
}

if (bad.length) {
  console.error(`\n${bad.join('\n\n')}\n\n${bad.length} to fix.`)
  process.exit(1)
}
if (elsewhere.length) console.log(`Not on this system: ${elsewhere.join(', ')}`)
if (!record) console.log(ids.length ? `${programs} programs, each run twice.` : 'No atlas language changed.')
