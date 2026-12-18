#!/usr/bin/env node
// jsrun in real browsers (phase P03; ENGINES.md §5, RISKS.md R5 and R38).
// Builds a small page with Vite (tests/fixtures/engineering/jsrun-page), then
// in Chromium, Firefox and WebKit:
//   1. runs every event-order program through jsrun's real Web Worker: the
//      printed lines must equal Node's own output, and the whole event log
//      must be byte-identical to jsrun's log in Node;
//      the code design view's live programs (tests/fixtures/engineering/
//      design/live: objects, fields, calls and simulated threads, 1.2.0) have
//      no Node output to compare (nexora:threads exists only in jsrun), so
//      only their event logs are compared;
//   2. runs every Sandbox fixture app (tests/fixtures/engineering/apps)
//      through the Worker: every response must equal Node's, byte for byte;
//   3. in Chromium, on the mid-range phone profile (CPU 4× slower, as spike
//      S1 measured), records the S1 bubble sort (10,897 steps) and requires
//      10,000 steps in under 1 s.
//
//   node scripts/engineering/jsrun-browser.mjs                 the browsers installed here
//   node scripts/engineering/jsrun-browser.mjs --require-all   fail unless all three ran (CI)
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
const PAGE = join(ROOT, 'tests/fixtures/engineering/jsrun-page')
const ORDER = join(ROOT, 'tests/fixtures/engineering/event-order')
const DESIGN = join(ROOT, 'tests/fixtures/engineering/design/live')

// The S1 program: a bubble sort of 86 numbers (10,897 recorded steps).
export const BENCH = `var a = [];
for (var k = 0; k < 86; k++) a.push((k * 7919) % 101);
var swaps = 0;
for (var i = 0; i < a.length; i++) {
  for (var j = 0; j + 1 < a.length - i; j++) {
    if (a[j] > a[j + 1]) {
      var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
      swaps++;
    }
  }
}
`

async function loadPlaywright() {
  for (const t of [process.env.PLAYWRIGHT_MODULE, join(ROOT, 'node_modules/playwright')].filter(Boolean)) {
    try {
      const m = await import(pathToFileURL(join(t, 'index.js')).href)
      return m.default ?? m
    } catch {}
  }
  try {
    return createRequire(join(process.cwd(), 'x.js'))('playwright')
  } catch {}
  return null
}

const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.wasm': 'application/wasm' }

export async function runBrowserCheck({ requireAll = false, log = console.log } = {}) {
  const programs = Object.fromEntries(readdirSync(ORDER).filter((f) => f.endsWith('.mjs')).sort().map((f) => [f, readFileSync(join(ORDER, f), 'utf8')]))
  const designs = readdirSync(DESIGN).filter((f) => f.endsWith('.js')).sort()
  for (const f of designs) programs[`design/${f}`] = readFileSync(join(DESIGN, f), 'utf8')
  // Node's own output, and jsrun's log in Node: the references.
  const { jsrun } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/jsrun/host.ts')).href)
  const { canonical } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/core/canonical.ts')).href)
  const ref = {}
  for (const [name, src] of Object.entries(programs)) {
    const node = name.startsWith('design/') ? null : spawnSync(process.execPath, [join(ORDER, name)], { encoding: 'utf8' }).stdout.trimEnd().split('\n')
    const e = jsrun()
    await e.start({ engine: 'jsrun', engineVersion: '1.0.0', seed: 1, knobs: {}, actions: [], inputs: { files: { 'main.js': src }, entry: 'main.js' } })
    ref[name] = { node, log: canonical(e.events()) }
    e.stop()
  }

  // The Sandbox's fixture apps, answered by the framework in plain Node: the reference.
  const APPS = join(ROOT, 'tests/fixtures/engineering/apps')
  const serverSource = readFileSync(join(ROOT, 'client/src/engineering/engines/sandbox/server.js'), 'utf8')
  const apps = {}
  const appRef = {}
  for (const name of readdirSync(APPS).filter((d) => existsSync(join(APPS, d, 'requests.json')))) {
    const files = Object.fromEntries(readdirSync(join(APPS, name)).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(join(APPS, name, f), 'utf8')]))
    const reqs = JSON.parse(readFileSync(join(APPS, name, 'requests.json'), 'utf8'))
    apps[name] = { files, requests: reqs }
    const dir = mkdtempSync(join(tmpdir(), 'nexora-node-app-'))
    writeFileSync(join(dir, 'package.json'), '{ "type": "module" }')
    writeFileSync(join(dir, 'nexora-server.js'), serverSource)
    for (const [f, src] of Object.entries(files)) writeFileSync(join(dir, f), src.replace(/(['"])nexora:server\1/g, "'./nexora-server.js'"))
    await import(pathToFileURL(join(dir, 'server.js')).href)
    const fw = await import(pathToFileURL(join(dir, 'nexora-server.js')).href)
    appRef[name] = []
    for (const r of reqs) {
      const o = await fw.__dispatch({ method: r.method, url: r.url, headers: r.headers, body: Buffer.from(r.body).toString('base64') })
      appRef[name].push({ status: o.status, headers: o.headers, body: [...Buffer.from(o.body, 'base64')] })
    }
    rmSync(dir, { recursive: true, force: true })
  }

  const pw = await loadPlaywright()
  if (!pw) {
    if (requireAll) throw new Error('Playwright is not installed: set PLAYWRIGHT_MODULE')
    log('Playwright not found: nothing ran in a browser')
    return { problems: [], ran: [] }
  }
  const out = mkdtempSync(join(tmpdir(), 'jsrun-page-'))
  const { build } = await import(pathToFileURL(createRequire(join(ROOT, 'client/package.json')).resolve('vite')).href)
  await build({ root: PAGE, configFile: false, logLevel: 'error', build: { outDir: out, emptyOutDir: true, target: 'es2022' }, worker: { format: 'es' } })
  const server = createServer((req, res) => {
    const p = new URL(req.url, 'http://x').pathname.replace(/\/$/, '/index.html')
    try {
      const body = readFileSync(join(out, p))
      res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const url = `http://127.0.0.1:${server.address().port}/`
  const problems = []
  const ran = []
  const missing = []
  try {
    for (const name of ['chromium', 'firefox', 'webkit']) {
      let browser
      try {
        browser = await pw[name].launch()
      } catch {
        missing.push(name)
        log(`${name.padEnd(9)} not installed`)
        continue
      }
      try {
        const page = await browser.newPage()
        const errors = []
        page.on('pageerror', (e) => errors.push(String(e)))
        await page.goto(url)
        await page.waitForFunction(() => window.__ready, null, { timeout: 30000 })
        const got = await page.evaluate((p) => window.__run(p), programs)
        let same = 0
        for (const [prog, r] of Object.entries(got)) {
          if (ref[prog].node && JSON.stringify(r.printed) !== JSON.stringify(ref[prog].node)) problems.push(`${name} ${prog}: printed ${JSON.stringify(r.printed)}, Node printed ${JSON.stringify(ref[prog].node)}`)
          else if (r.log !== ref[prog].log) problems.push(`${name} ${prog}: the event log differs from jsrun's in Node`)
          else same++
        }
        const browserName = name
        const answers = await page.evaluate((a) => window.__sandbox(a), apps)
        let sameApps = 0
        for (const [name, list] of Object.entries(answers)) {
          if (JSON.stringify(list) === JSON.stringify(appRef[name])) sameApps++
          else problems.push(`${browserName}: the ${name} app's Sandbox responses differ from Node's`)
        }
        let bench = ''
        if (name === 'chromium') {
          const cdp = await page.context().newCDPSession(page)
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
          const b = await page.evaluate((src) => window.__bench(src), BENCH)
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
          const per10k = (b.ms / b.steps) * 10000
          bench = `; phone profile: ${b.steps} steps in ${b.ms.toFixed(0)} ms (${per10k.toFixed(0)} ms per 10,000)`
          if (per10k >= 1000) problems.push(`chromium: 10,000 steps took ${per10k.toFixed(0)} ms on the phone profile (limit 1,000)`)
        }
        if (errors.length) problems.push(`${name}: page errors: ${errors.join('; ')}`)
        log(`${name.padEnd(9)} ${same}/${Object.keys(programs).length} programs and ${sameApps}/${Object.keys(apps).length} Sandbox apps identical to Node${bench}`)
        ran.push(name)
      } finally {
        await browser.close()
      }
    }
  } finally {
    server.close()
    rmSync(out, { recursive: true, force: true })
  }
  if (requireAll && missing.length) problems.push(`browsers not installed: ${missing.join(', ')}`)
  return { problems, ran }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { problems, ran } = await runBrowserCheck({ requireAll: process.argv.includes('--require-all') })
  for (const p of problems) console.error(p)
  if (problems.length) process.exit(1)
  console.log(`jsrun in ${ran.join(', ') || 'no browser'}: every program matches Node, byte for byte.`)
}
