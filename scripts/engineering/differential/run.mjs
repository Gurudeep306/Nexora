/*
  The differential suite (ENGINES.md §2, RISKS.md R11): each pilot scenario
  runs in the Browser model and in real Chromium, Firefox and WebKit
  (Playwright), against the same server code on the lab server
  (src/engineering/lab.js serving content/engineering/lab-apps/shop).

  What is compared, per scenario: the requests the server received (method,
  path, body), where the browser ended up, and whether it asked before
  sending something again. The model's answers come from its own events; the
  real browsers' from the server's log and the page.

  Every difference between a browser and the model must be listed in
  content/engineering/browser-differences.json with the exact observation; a
  new difference, or a listed one that no longer happens, fails the run.

    node scripts/engineering/differential/run.mjs                 run what is installed
    node scripts/engineering/differential/run.mjs --require-all   fail unless all three browsers ran (CI)
    node scripts/engineering/differential/run.mjs --json out.json write every observation
    node scripts/engineering/differential/run.mjs --browsers chromium,firefox   only these
*/
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { SCENARIOS } from './scenarios.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const require = createRequire(join(ROOT, 'package.json'))
export const DIFFERENCES = join(ROOT, 'content', 'engineering', 'browser-differences.json')

function playwright() {
  for (const t of [process.env.PLAYWRIGHT_MODULE, join(ROOT, 'node_modules/playwright')].filter(Boolean)) {
    try {
      return createRequire(join(t, 'package.json'))(t)
    } catch {
      // try the next place
    }
  }
  try {
    return createRequire(join(process.cwd(), 'x.js'))('playwright')
  } catch {
    return null
  }
}

/** the lab on a free port, with a log of what the shop received */
async function startLab() {
  const express = require('express')
  const { createLab } = require(join(ROOT, 'src/engineering/lab.js'))
  const log = []
  const app = express()
  // generous limits: one machine runs every browser
  const lab = createLab({ rate: { windowMs: 60_000, max: 100_000 }, observe: (r) => log.push(r) })
  app.use('/lab', lab)
  await lab.ready
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
  return { base: `http://127.0.0.1:${server.address().port}`, log, close: () => new Promise((r) => server.close(r)) }
}

/** the model, talking to the same lab over HTTP */
async function modelRunner(base) {
  const { NexoraBrowser } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/browser/core/browser.ts')).href)
  return async (scenario) => {
    const site = async (req) => {
      const headers = req.headers.filter(([n]) => !['host', 'content-length', 'connection'].includes(n.toLowerCase()))
      const res = await fetch(req.url, { method: req.method, headers, body: req.body.length ? req.body : undefined, redirect: 'manual' })
      const out = []
      res.headers.forEach((v, n) => {
        if (n === 'set-cookie') for (const c of res.headers.getSetCookie()) out.push([n, c])
        else out.push([n, v])
      })
      return { status: res.status, headers: out, body: new Uint8Array(await res.arrayBuffer()) }
    }
    const b = NexoraBrowser.create({ sites: { '127.0.0.1': site }, seed: 1 })
    const asked = []
    const events = []
    const step = async (p) => {
      const ev = await p
      events.push(...ev)
      for (const e of ev) if (e.kind === 'reload.confirm') asked.push(e.data.method)
      return ev
    }
    const api = {
      goto: (path) => step(b.navigate(base + '/lab/shop' + path)),
      click: (selector) => step(b.click(selector)),
      submit: (selector) => step(b.submit(selector)),
      reload: async (answer) => {
        const ev = await step(b.reload())
        if (ev.some((e) => e.kind === 'reload.confirm')) await step(b.answer(answer === 'accept'))
      },
    }
    await scenario.run(api)
    const err = events.find((e) => e.kind === 'nav.error')
    const url = b.state().url
    return { asked: asked.length > 0, url: url ? url.slice((base + '/lab/shop').length) : null, error: err ? err.data.error : null }
  }
}

/** one real browser */
async function browserRunner(pw, name, base) {
  const browser = await pw[name].launch()
  const run = async (scenario) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    const asked = []
    page.on('dialog', async (d) => {
      asked.push(d.type())
      if (scenario.answer === 'accept') await d.accept()
      else await d.dismiss()
    })
    let error = null
    const nav = async (p) => {
      try {
        await p
        await page.waitForLoadState('load')
      } catch (e) {
        error = /ERR_TOO_MANY_REDIRECTS|Redirection limit|too many redirects|redirect/i.test(String(e.message)) ? 'too-many-redirects' : String(e.message).split('\n')[0]
      }
    }
    const api = {
      goto: (path) => nav(page.goto(base + '/lab/shop' + path)),
      click: (selector) => nav(Promise.all([page.waitForNavigation({ timeout: 10_000 }), page.click(selector)])),
      submit: (selector) => nav(Promise.all([page.waitForNavigation({ timeout: 10_000 }), page.click(`${selector} button`)])),
      reload: () => nav(page.reload({ timeout: 10_000 }).catch(async (e) => {
        // a dismissed prompt leaves the page where it was: not an error
        if (asked.length) return
        throw e
      })),
    }
    await scenario.run(api)
    const url = error ? null : page.url()
    await context.close()
    return { asked: asked.length > 0, url: url && url.startsWith(base) ? url.slice((base + '/lab/shop').length) : url, error }
  }
  return { run, version: browser.version(), close: () => browser.close() }
}

/** the requests one visitor sent, as the comparison sees them */
function requestsOf(log, from) {
  const mine = log.slice(from)
  const visitor = mine.find((r) => r.visitor)?.visitor ?? null
  return mine.filter((r) => r.visitor === visitor || r.visitor === null).map((r) => `${r.method} ${r.path}${r.body ? ` ${r.body}` : ''}`)
}

export async function runDifferential({ requireAll = false, only = null } = {}) {
  const lab = await startLab()
  const results = []
  const versions = {}
  try {
    const model = await modelRunner(lab.base)
    const runners = { model: { run: model } }
    const pw = playwright()
    if (!pw && requireAll) throw new Error('Playwright is not installed: set PLAYWRIGHT_MODULE')
    for (const name of pw ? ['chromium', 'firefox', 'webkit'].filter((n) => !only || only.includes(n)) : []) {
      try {
        runners[name] = await browserRunner(pw, name, lab.base)
        versions[name] = runners[name].version
      } catch (e) {
        if (requireAll) throw new Error(`${name} did not start: ${e.message}`)
      }
    }
    for (const scenario of SCENARIOS) {
      for (const [name, r] of Object.entries(runners)) {
        const from = lab.log.length
        const seen = await r.run(scenario)
        results.push({ scenario: scenario.id, runner: name, observed: { ...seen, requests: requestsOf(lab.log, from) } })
      }
    }
    for (const r of Object.values(runners)) if (r.close) await r.close()
  } finally {
    await lab.close()
  }
  return { results, versions }
}

/** compare every browser with the model; each difference must be listed exactly */
export function compare(results, differences) {
  const problems = []
  const listed = new Map(differences.differences.map((d) => [`${d.scenario}|${d.browser}`, d]))
  const used = new Set()
  for (const r of results.filter((x) => x.runner !== 'model')) {
    const m = results.find((x) => x.runner === 'model' && x.scenario === r.scenario)
    const same = JSON.stringify(r.observed) === JSON.stringify(m.observed)
    const key = `${r.scenario}|${r.runner}`
    const entry = listed.get(key)
    if (same && entry) problems.push(`${key}: listed as a difference, but the browser now does what the model does; remove it from browser-differences.json`)
    if (!same && !entry) problems.push(`${key}: a new difference.\n  model:   ${JSON.stringify(m.observed)}\n  ${r.runner}: ${JSON.stringify(r.observed)}`)
    if (!same && entry) {
      used.add(key)
      if (JSON.stringify(entry.browserObserved) !== JSON.stringify(r.observed)) problems.push(`${key}: the browser's behaviour changed from what is listed.\n  listed: ${JSON.stringify(entry.browserObserved)}\n  now:    ${JSON.stringify(r.observed)}`)
      if (JSON.stringify(entry.modelObserved) !== JSON.stringify(m.observed)) problems.push(`${key}: the model's behaviour changed from what is listed.\n  listed: ${JSON.stringify(entry.modelObserved)}\n  now:    ${JSON.stringify(m.observed)}`)
    }
  }
  return problems
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const requireAll = process.argv.includes('--require-all')
  const bi = process.argv.indexOf('--browsers')
  const { results, versions } = await runDifferential({ requireAll, only: bi > 0 ? process.argv[bi + 1].split(',') : null })
  const ji = process.argv.indexOf('--json')
  if (ji > 0) writeFileSync(process.argv[ji + 1], JSON.stringify({ versions, results }, null, 2) + '\n')
  const differences = existsSync(DIFFERENCES) ? JSON.parse(readFileSync(DIFFERENCES, 'utf8')) : { differences: [] }
  const ran = [...new Set(results.map((r) => r.runner))]
  // a browser that did not run cannot be compared: only check the listed differences for the browsers that ran
  differences.differences = differences.differences.filter((d) => ran.includes(d.browser))
  const problems = compare(results, differences)
  for (const p of problems) console.log(`✗ ${p}`)
  console.log(`differential: ${SCENARIOS.length} scenarios × ${ran.join(', ')} (${Object.entries(versions).map(([n, v]) => `${n} ${v}`).join(', ') || 'no real browser installed'}); ${problems.length} problem(s)`)
  process.exit(problems.length ? 1 : 0)
}
