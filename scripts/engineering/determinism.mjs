#!/usr/bin/env node
// The cross-browser determinism test (RISKS.md R38, CONTRACTS.md C1): fixed
// seeds of the fixture engine (tests/fixtures/engineering/fixture-engine.ts)
// run in Node and in Chromium, Firefox and WebKit through Playwright, and
// every run's canonical event log (RFC 8785) must be byte-identical to Node's.
// Each engine's phase adds its own records here as it is built. Real engines
// run a record's actions in start(), so they are run with engine.replay(record);
// runRecord (start, then act each action) is for the fixture engine only.
//
//   node scripts/engineering/determinism.mjs                   the browsers installed here
//   node scripts/engineering/determinism.mjs --require-all     fail unless all three ran (CI)
//
// Playwright is found next to this repository, through PLAYWRIGHT_MODULE (CI
// installs a pinned copy there), or globally.
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
const ts = createRequire(join(ROOT, 'client/package.json'))('typescript')

/** The files the fixture engine needs, as browser-ready JavaScript (types stripped, `.ts` imports renamed `.js`). */
function buildBundle(outDir) {
  const files = [
    'tests/fixtures/engineering/fixture-engine.ts',
    'client/src/engineering/contracts.ts',
    'client/src/engineering/engines/kinds.ts',
    ...readdirSync(join(ROOT, 'client/src/engineering/engines/core')).map((f) => `client/src/engineering/engines/core/${f}`),
    // the simulator (P19): same seed, same report in every browser
    'tests/fixtures/engineering/sim-records.ts',
    ...readdirSync(join(ROOT, 'client/src/engineering/engines/sim/core')).map((f) => `client/src/engineering/engines/sim/core/${f}`),
    // the Design Studio (P43): its designs run through sim, curve load, emptied cache, health checks
    'tests/fixtures/engineering/studio-records.ts',
    // the Git model (P22): same commands, same object ids in every browser
    'tests/fixtures/engineering/git-records.ts',
    ...readdirSync(join(ROOT, 'client/src/engineering/engines/git/core')).map((f) => `client/src/engineering/engines/git/core/${f}`),
    // the toy machine (P42): same program, same steps in every browser
    'tests/fixtures/engineering/machine-records.ts',
    ...readdirSync(join(ROOT, 'client/src/engineering/engines/machine/core')).map((f) => `client/src/engineering/engines/machine/core/${f}`),
  ]
  for (const f of files) {
    const src = readFileSync(join(ROOT, f), 'utf8')
    const out = ts.transpileModule(src, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: true, rewriteRelativeImportExtensions: true },
      fileName: f,
    }).outputText
    const file = join(outDir, f.replace(/\.ts$/, '.js'))
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, out)
  }
}

const PAGE = `<!doctype html><meta charset="utf-8"><script type="module">
import { fixtureEngine, FIXTURE_RECORDS } from './tests/fixtures/engineering/fixture-engine.js'
import { runRecord } from './client/src/engineering/engines/core/replay.js'
import { canonical } from './client/src/engineering/engines/core/canonical.js'
import { simEngine } from './client/src/engineering/engines/sim/core/engine.js'
import { SIM_RECORDS } from './tests/fixtures/engineering/sim-records.js'
import { gitEngine } from './client/src/engineering/engines/git/core/engine.js'
import { GIT_RECORDS } from './tests/fixtures/engineering/git-records.js'
import { STUDIO_RECORDS } from './tests/fixtures/engineering/studio-records.js'
import { machineEngine } from './client/src/engineering/engines/machine/core/engine.js'
import { MACHINE_RECORDS } from './tests/fixtures/engineering/machine-records.js'
const out = []
for (const record of FIXTURE_RECORDS) out.push(canonical(await runRecord(fixtureEngine(), record)))
for (const record of SIM_RECORDS) out.push(canonical(await simEngine().replay(record)))
for (const record of GIT_RECORDS) out.push(canonical(await gitEngine().replay(record)))
for (const record of STUDIO_RECORDS) out.push(canonical(await simEngine().replay(record)))
for (const record of MACHINE_RECORDS) out.push(canonical(await machineEngine().replay(record)))
window.__result = out
</script>`

async function nodeRuns() {
  const { fixtureEngine, FIXTURE_RECORDS } = await import(pathToFileURL(join(ROOT, 'tests/fixtures/engineering/fixture-engine.ts')).href)
  const { runRecord } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/core/replay.ts')).href)
  const { canonical } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/core/canonical.ts')).href)
  const { simEngine } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/sim/core/engine.ts')).href)
  const { SIM_RECORDS } = await import(pathToFileURL(join(ROOT, 'tests/fixtures/engineering/sim-records.ts')).href)
  const { gitEngine } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/git/core/engine.ts')).href)
  const { GIT_RECORDS } = await import(pathToFileURL(join(ROOT, 'tests/fixtures/engineering/git-records.ts')).href)
  const { STUDIO_RECORDS } = await import(pathToFileURL(join(ROOT, 'tests/fixtures/engineering/studio-records.ts')).href)
  const { machineEngine } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/machine/core/engine.ts')).href)
  const { MACHINE_RECORDS } = await import(pathToFileURL(join(ROOT, 'tests/fixtures/engineering/machine-records.ts')).href)
  const out = []
  for (const record of FIXTURE_RECORDS) out.push(canonical(await runRecord(fixtureEngine(), record)))
  for (const record of SIM_RECORDS) out.push(canonical(await simEngine().replay(record)))
  for (const record of GIT_RECORDS) out.push(canonical(await gitEngine().replay(record)))
  for (const record of STUDIO_RECORDS) out.push(canonical(await simEngine().replay(record)))
  for (const record of MACHINE_RECORDS) out.push(canonical(await machineEngine().replay(record)))
  return out
}

async function loadPlaywright() {
  const tries = [process.env.PLAYWRIGHT_MODULE, join(ROOT, 'node_modules/playwright'), 'playwright'].filter(Boolean)
  for (const t of tries) {
    try {
      const m = await import(t.startsWith('/') ? pathToFileURL(join(t, 'index.js')).href : t)
      return m.default ?? m
    } catch {}
  }
  try {
    return createRequire(join(process.cwd(), 'x.js'))('playwright')
  } catch {}
  return null
}

const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)

export async function runDeterminism({ requireAll = false, log = console.log } = {}) {
  const reference = await nodeRuns()
  log(`node      ${reference.map(sha).join(' ')}`)
  const pw = await loadPlaywright()
  if (!pw) {
    if (requireAll) throw new Error('Playwright is not installed: set PLAYWRIGHT_MODULE or install it')
    log('Playwright not found: only Node ran')
    return { ran: ['node'], mismatches: [] }
  }
  const dir = mkdtempSync(join(tmpdir(), 'eng-determinism-'))
  buildBundle(dir)
  writeFileSync(join(dir, 'index.html'), PAGE)
  const server = createServer((req, res) => {
    const path = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname))
    if (!path.startsWith(dir)) return res.writeHead(403).end()
    try {
      const body = readFileSync(path.endsWith('/') ? join(path, 'index.html') : path)
      res.writeHead(200, { 'content-type': path.endsWith('.js') ? 'text/javascript' : 'text/html' }).end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const url = `http://127.0.0.1:${server.address().port}/index.html`
  const ran = ['node']
  const mismatches = []
  const missing = []
  try {
    for (const name of ['chromium', 'firefox', 'webkit']) {
      let browser
      try {
        browser = await pw[name].launch()
      } catch (e) {
        missing.push(name)
        log(`${name.padEnd(9)} not installed (${String(e.message).split('\n')[0].slice(0, 80)})`)
        continue
      }
      try {
        const page = await browser.newPage()
        const errors = []
        page.on('pageerror', (e) => errors.push(String(e)))
        await page.goto(url)
        await page.waitForFunction(() => window.__result, null, { timeout: 30000 }).catch(() => {})
        const got = await page.evaluate(() => window.__result)
        if (!got) throw new Error(`${name}: the page did not finish: ${errors.join('; ')}`)
        log(`${name.padEnd(9)} ${got.map(sha).join(' ')}`)
        got.forEach((g, i) => {
          if (g !== reference[i]) mismatches.push({ browser: name, record: i, at: firstDiff(g, reference[i]) })
        })
        ran.push(name)
      } finally {
        await browser.close()
      }
    }
  } finally {
    server.close()
    rmSync(dir, { recursive: true, force: true })
  }
  if (requireAll && missing.length) throw new Error(`browsers not installed: ${missing.join(', ')}`)
  return { ran, mismatches }
}

function firstDiff(a, b) {
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  return `byte ${i}: …${a.slice(Math.max(0, i - 40), i + 40)}… vs …${b.slice(Math.max(0, i - 40), i + 40)}…`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { ran, mismatches } = await runDeterminism({ requireAll: process.argv.includes('--require-all') })
    for (const m of mismatches) console.error(`DIFFERENT in ${m.browser}, record ${m.record}: ${m.at}`)
    if (mismatches.length) process.exit(1)
    console.log(`Identical canonical event logs in ${ran.join(', ')}.`)
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}
