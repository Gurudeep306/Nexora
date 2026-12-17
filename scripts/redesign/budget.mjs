#!/usr/bin/env node
/*
  The Nexora Ink performance budget (docs/redesign/07-build-order.md §4):
  INP ≤ 200 ms, LCP ≤ 2.0 s on the phone profile, CLS ≤ 0.05, and no new
  chunk over 150 kB gzip on first load.

    node scripts/redesign/budget.mjs chunks            first-load chunks vs the baseline (npm run ink:budget; CI)
    node scripts/redesign/budget.mjs chunks --update   record today's first-load chunks as the baseline
    node scripts/redesign/budget.mjs vitals --serve    LCP, CLS and INP in a real browser (npm run ink:vitals)

  1. chunks — reads client/dist/index.html (run `cd client && npx vite build`
     first) and takes every file the page loads before anything else: the
     entry script, its modulepreloads and the stylesheets. Each is gzipped
     (level 6, what the server's `compression` sends) and compared, by name
     without its hash, with scripts/redesign/budget-baseline.json. It fails when
       - a first-load chunk that is not in the baseline is over 150 kB gzip;
       - a chunk in the baseline grew by more than 15 kB gzip.
     A pull request that means to grow the first load says why and records it
     with --update. Lazy chunks (a page's own code) are not first load.

  2. vitals — opens key pages on the phone profile (360×780 at 2×, touch, CPU
     4× slower, Lighthouse's mobile network: 150 ms round trip, 1.6 Mbit/s
     down, 750 kbit/s up; `--net none` for no network throttling) with a cold
     cache, with the `ui_ink` site switch on and off (`--ink on|off|both`,
     default both: set through the admin API as the owner, so signed-out pages
     get it too). LCP, CLS and INP come from Google's web-vitals library
     (Apache-2.0, already in client/node_modules), reporting every change. INP
     is the slowest of a few real interactions: a tap on the heading, Tab, and
     opening and closing the ⌘K palette where there is one. Each page runs
     --runs times (default 3) and the median is kept. It also counts the font
     files and the JS/CSS bytes each page downloads.
       --serve                start a server on a free port (fresh database, its own owner account)
       --base <url>           or use a running one (CRAWL_USER / CRAWL_PASS, default vowner / secret123)
       --pages a,b            only these paths
       --json <file>          write every number
       --strict               exit 1 when a page is over the budget
       --detail               print what LCP, CLS and INP point at, and the fonts
     It changes the site switch while it runs and puts it back after.
     Read-only otherwise.
*/
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { gzipSync } from 'node:zlib'
import { createServer } from 'node:net'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(import.meta.url), '..', '..', '..')
const CLIENT = join(ROOT, 'client')
const DIST = join(CLIENT, 'dist')
const BASELINE = join(ROOT, 'scripts', 'redesign', 'budget-baseline.json')

export const BUDGET = { inpMs: 200, lcpMs: 2000, cls: 0.05, newChunkKb: 150, growKb: 15 }

const args = process.argv.slice(2)
const flag = (k) => args.includes(`--${k}`)
const arg = (k, d) => {
  const i = args.indexOf(`--${k}`)
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d
}
const kb = (n) => (n / 1024).toFixed(1)

// ---------------------------------------------------------------- 1. chunks

/** "assets/main-D_MZXQOA.js" → "main.js" (Vite's 8-character content hash dropped). */
export function chunkName(file) {
  const base = file.split('/').pop().split('?')[0]
  return base.replace(/-[\w-]{8}(\.[a-z0-9]+)$/i, '$1')
}

/** The files index.html loads first: the entry script, modulepreloads and stylesheets. */
export function firstLoadFiles(html) {
  const out = new Set()
  for (const m of html.matchAll(/<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+)"/g)) out.add(m[1])
  for (const m of html.matchAll(/<link\b[^>]*>/g)) {
    const tag = m[0]
    const rel = /\brel="([^"]+)"/.exec(tag)?.[1]
    const href = /\bhref="([^"]+)"/.exec(tag)?.[1]
    if (href && (rel === 'modulepreload' || rel === 'stylesheet') && href.startsWith('/assets/')) out.add(href)
  }
  return [...out]
}

/** Compare measured first-load chunks ({name: gzipBytes}) with the baseline. */
export function compareChunks(now, base, budget = BUDGET) {
  const problems = []
  const notes = []
  for (const [name, size] of Object.entries(now)) {
    const was = base[name]
    if (was === undefined) {
      if (size > budget.newChunkKb * 1024) problems.push(`${name}: a new first-load chunk of ${kb(size)} kB gzip (budget ${budget.newChunkKb} kB)`)
      else notes.push(`${name}: new on first load, ${kb(size)} kB gzip`)
    } else if (size - was > budget.growKb * 1024) {
      problems.push(`${name}: grew from ${kb(was)} to ${kb(size)} kB gzip (+${kb(size - was)} kB; at most +${budget.growKb} kB without a new baseline)`)
    } else if (size !== was) {
      notes.push(`${name}: ${kb(was)} → ${kb(size)} kB gzip (${size > was ? '+' : ''}${kb(size - was)})`)
    }
  }
  for (const name of Object.keys(base)) if (!(name in now)) notes.push(`${name}: no longer on first load`)
  return { problems, notes }
}

function measureChunks() {
  const index = join(DIST, 'index.html')
  if (!existsSync(index)) throw new Error('build the client first: cd client && npx vite build')
  const files = firstLoadFiles(readFileSync(index, 'utf8'))
  const now = {}
  for (const f of files) {
    const buf = readFileSync(join(DIST, f.replace(/^\//, '')))
    const name = chunkName(f)
    now[name] = (now[name] ?? 0) + gzipSync(buf, { level: 6 }).length
  }
  return now
}

function chunks() {
  const now = measureChunks()
  if (flag('update')) {
    const sorted = Object.fromEntries(Object.entries(now).sort(([a], [b]) => a.localeCompare(b)))
    writeFileSync(BASELINE, JSON.stringify({ note: 'First-load chunks, gzip bytes (level 6). node scripts/redesign/budget.mjs chunks --update', chunks: sorted }, null, 2) + '\n')
    console.log(`baseline written: ${Object.keys(now).length} first-load files`)
    return
  }
  const base = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')).chunks : {}
  const { problems, notes } = compareChunks(now, base)
  const total = Object.values(now).reduce((a, b) => a + b, 0)
  for (const [n, s] of Object.entries(now)) console.log(`  ${n.padEnd(32)} ${kb(s).padStart(7)} kB gzip`)
  console.log(`  ${'first load'.padEnd(32)} ${kb(total).padStart(7)} kB gzip`)
  for (const n of notes) console.log(`note: ${n}`)
  for (const p of problems) console.log(`FAIL: ${p}`)
  if (problems.length) {
    console.log('\nIf the growth is intended, say why in the pull request and run: node scripts/redesign/budget.mjs chunks --update')
    process.exit(1)
  }
  console.log('first-load chunks within the budget')
}

// ---------------------------------------------------------------- 2. vitals

const PAGES_OUT = ['/', '/auth']
const PAGES_IN = ['/hub', '/courses', '/courses/dsa', '/courses/os', '/courses/os/process-states', '/gate', '/gate/pyqs']

const NET = {
  // Lighthouse's mobile throttling (lighthouse-core/config/constants.js, "mobileSlow4G").
  slow4g: { latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 },
  none: null,
}

const freePort = () =>
  new Promise((res, rej) => {
    const s = createServer()
    s.unref()
    s.on('error', rej)
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => res(port))
    })
  })

async function serve() {
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('build the client first: cd client && npx vite build')
  const port = await freePort()
  const dir = mkdtempSync(join(tmpdir(), 'ink-budget-'))
  const user = 'budgetowner'
  const password = `budget-${Math.random().toString(36).slice(2)}-${Date.now()}`
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), DB_PATH: join(dir, 'budget.db'), OWNER_USERNAME: user, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', STATEMENT_BACKFILL: '0' },
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  let log = ''
  child.stderr.on('data', (d) => (log = (log + d).slice(-4000)))
  const base = `http://127.0.0.1:${port}`
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break
    } catch {}
    if (i > 120) throw new Error(`the server did not start:\n${log}`)
    await new Promise((r) => setTimeout(r, 500))
  }
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base }, body: JSON.stringify({ username: user, password }) })
  if (!r.ok) throw new Error(`could not make the owner account: ${r.status} ${await r.text()}`)
  return { base, user, password, stop: () => (child.kill(), rmSync(dir, { recursive: true, force: true })) }
}

const median = (xs) => {
  const v = xs.filter((x) => typeof x === 'number').sort((a, b) => a - b)
  return v.length ? v[Math.floor((v.length - 1) / 2)] : null
}

async function vitals() {
  const require = createRequire(join(CLIENT, 'package.json'))
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
  const WV = readFileSync(join(dirname(require.resolve('web-vitals')), 'web-vitals.attribution.iife.js'), 'utf8')
  const server = flag('serve')
    ? await serve()
    : { base: arg('base', 'http://localhost:3100'), user: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123', stop() {} }
  const runs = Math.max(1, Number(arg('runs', 3)))
  const net = NET[arg('net', 'slow4g')]
  const inks = arg('ink', 'both') === 'both' ? ['off', 'on'] : [arg('ink')]
  const only = arg('pages', '') ? arg('pages').split(',') : null
  const pages = [...PAGES_OUT.map((p) => ({ path: p, signedIn: false })), ...PAGES_IN.map((p) => ({ path: p, signedIn: true }))].filter((p) => !only || only.includes(p.path))

  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  // The owner's own context sets the site switch through the admin API.
  const admin = await browser.newContext()
  const login = await admin.request.post(`${server.base}/api/user/login`, { data: { username: server.user, password: server.password } })
  if (!login.ok()) throw new Error(`could not sign in as ${server.user}: ${login.status()}`)
  const setInk = async (mode) => {
    const r = await admin.request.put(`${server.base}/api/admin/site/ui-ink`, { data: { mode }, headers: { Origin: server.base } })
    if (r.status() === 404 && mode === 'off') return // a build from before the switch (for comparisons)
    if (!r.ok()) throw new Error(`could not set ui_ink to ${mode}: ${r.status()} ${await r.text()}`)
  }
  const before = (await (await admin.request.get(`${server.base}/api/site/status`)).json().catch(() => ({})))?.ink ?? 'off'

  async function once(page, ink) {
    const ctx = await browser.newContext({
      viewport: { width: 360, height: 780 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      colorScheme: 'dark',
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36',
    })
    if (page.signedIn) await ctx.request.post(`${server.base}/api/user/login`, { data: { username: server.user, password: server.password } })
    // The first-paint script reads the cached site value; a first visit has none, so give it what SiteContext would.
    await ctx.addInitScript((mode) => localStorage.setItem('nexora:ink-site', mode), ink)
    await ctx.addInitScript({ content: `${WV};(function(){var v=window.__vitals={lcp:null,cls:0,inp:null,lcpEl:'',lcpParts:null,clsEl:'',inpEl:''};` +
      `webVitals.onLCP(function(m){var a=m.attribution||{};v.lcp=m.value;v.lcpEl=a.target||a.url||'';v.lcpParts=[a.timeToFirstByte,a.resourceLoadDelay,a.resourceLoadDuration,a.elementRenderDelay].map(Math.round)},{reportAllChanges:true});` +
      `webVitals.onCLS(function(m){v.cls=m.value;v.clsEl=(m.attribution&&m.attribution.largestShiftTarget)||'';v.clsAt=m.entries.map(function(e){return Math.round(e.startTime)+'ms:'+e.value.toFixed(3)}).join(' ')},{reportAllChanges:true});` +
      `webVitals.onINP(function(m){v.inp=m.value;v.inpEl=(m.attribution&&m.attribution.interactionTarget)||''},{reportAllChanges:true,durationThreshold:0});})();` })
    const p = await ctx.newPage()
    const cdp = await ctx.newCDPSession(p)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    if (net) await cdp.send('Network.emulateNetworkConditions', { offline: false, ...net })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    // Bytes on the wire (gzip as the server sends them), from the DevTools protocol.
    const bytes = { js: 0, css: 0, font: 0, fonts: [] }
    const kinds = new Map()
    cdp.on('Network.responseReceived', (e) => kinds.set(e.requestId, { type: e.type, url: e.response.url }))
    cdp.on('Network.loadingFinished', (e) => {
      const k = kinds.get(e.requestId)
      if (!k) return
      if (k.type === 'Script') bytes.js += e.encodedDataLength
      else if (k.type === 'Stylesheet') bytes.css += e.encodedDataLength
      else if (k.type === 'Font') {
        bytes.font += e.encodedDataLength
        bytes.fonts.push(k.url.split('/').pop().replace(/-[\w-]{8}(\.woff2?)$/, '$1'))
      }
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 160)))
    await p.goto(server.base + page.path, { waitUntil: 'networkidle', timeout: 90000 }).catch((e) => errors.push('load: ' + e.message.split('\n')[0]))
    await p.waitForSelector('h1', { timeout: 15000 }).catch(() => {})
    await p.waitForTimeout(1500)
    const ui = await p.evaluate(() => document.documentElement.dataset.ui || '')
    // Interactions (each a real input event): tap the heading, Tab, open and close the palette.
    const h1 = p.locator('h1').first()
    if (await h1.isVisible().catch(() => false)) await h1.tap({ timeout: 3000 }).catch(() => {})
    await p.waitForTimeout(400)
    await p.keyboard.press('Tab')
    await p.waitForTimeout(400)
    if (page.signedIn) {
      await p.keyboard.press('Control+k')
      await p.waitForTimeout(1500)
      await p.keyboard.press('Escape')
      await p.waitForTimeout(600)
    }
    // web-vitals reports the final values when the page is hidden.
    await p.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await p.waitForTimeout(200)
    const v = await p.evaluate(() => window.__vitals)
    await ctx.close()
    return { ...v, ui, ...bytes, errors }
  }

  const results = []
  try {
    for (const ink of inks) {
      await setInk(ink)
      for (const page of pages) {
        const all = []
        for (let i = 0; i < runs; i++) all.push(await once(page, ink))
        const r = {
          ink,
          path: page.path,
          lcp: median(all.map((x) => x.lcp)),
          cls: median(all.map((x) => x.cls)),
          inp: median(all.map((x) => x.inp)),
          lcpEl: all[0].lcpEl,
          lcpParts: all[0].lcpParts,
          clsEl: all.map((x) => x.clsEl).find(Boolean) || '',
          clsAt: all.map((x) => x.clsAt || '-').join(' | '),
          inpEl: all[0].inpEl,
          inkApplied: all.every((x) => (x.ui === 'ink') === (ink === 'on')),
          js: median(all.map((x) => x.js)),
          css: median(all.map((x) => x.css)),
          font: median(all.map((x) => x.font)),
          fonts: [...new Set(all.flatMap((x) => x.fonts))].sort(),
          errors: [...new Set(all.flatMap((x) => x.errors))],
        }
        r.over = [r.lcp > BUDGET.lcpMs && `LCP ${Math.round(r.lcp)} ms`, r.cls > BUDGET.cls && `CLS ${r.cls.toFixed(3)}`, r.inp > BUDGET.inpMs && `INP ${Math.round(r.inp)} ms`].filter(Boolean)
        results.push(r)
        console.log(
          `ink ${ink.padEnd(3)} ${page.path.padEnd(28)} LCP ${String(Math.round(r.lcp ?? NaN)).padStart(5)} ms  CLS ${(r.cls ?? NaN).toFixed(3)}  INP ${String(Math.round(r.inp ?? NaN)).padStart(4)} ms  ` +
            `js ${kb(r.js)} kB  css ${kb(r.css)} kB  fonts ${r.fonts.length} (${kb(r.font)} kB)${r.inkApplied ? '' : '  [switch not applied]'}${r.over.length ? '  OVER: ' + r.over.join(', ') : ''}`,
        )
        for (const e of r.errors) console.log(`    error: ${e}`)
        if (flag('detail')) {
          console.log(`    LCP ${r.lcpEl} (ttfb, load delay, load, render delay: ${r.lcpParts?.join(', ')} ms)  CLS ${r.clsEl} (shifts per run: ${r.clsAt})  INP ${r.inpEl}`)
          console.log(`    fonts: ${r.fonts.join(' ')}`)
        }
      }
    }
  } finally {
    await setInk(before).catch(() => {})
    await browser.close()
    server.stop()
  }
  if (arg('json')) writeFileSync(arg('json'), JSON.stringify({ profile: { viewport: '360x780@2x', cpu: 4, net: arg('net', 'slow4g'), runs }, budget: BUDGET, results }, null, 2) + '\n')
  const over = results.filter((r) => r.over.length || !r.inkApplied)
  if (over.length) console.log(`\n${over.length} of ${results.length} page runs over the budget or without the switch applied`)
  if (flag('strict') && over.length) process.exit(1)
}

// ---------------------------------------------------------------- main

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cmd = args[0] || 'chunks'
  const run = cmd === 'chunks' ? async () => chunks() : cmd === 'vitals' ? vitals : null
  if (!run) {
    console.error('usage: node scripts/redesign/budget.mjs chunks [--update] | vitals [--serve] [--base url] [--ink on|off|both] [--runs n] [--net slow4g|none] [--pages a,b] [--json file] [--strict] [--detail]')
    process.exit(2)
  }
  run().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
