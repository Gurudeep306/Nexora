/*
  Site crawl: opens every page reachable by links from the main sections
  (every subject, notes lesson, DSA lesson, GATE page …) in a real browser and
  reports, per page: page errors, console errors, failed API calls, "page not
  found", axe violations and sideways scroll. Then one page of each kind
  (route pattern) again in dark and at 360 px.

    node scripts/site/crawl.cjs [--base http://localhost:3100] [--max 900] [--out <dir>] [--workers 4] [--resume] [--urls <file>]

  It opens --workers pages at once (default 4) and saves its progress to
  <out>/crawl-state.json after every page, so a run that is stopped part way
  carries on with --resume instead of starting again. --urls checks only the
  pages listed in a file (one path per line) and follows no links.

  Run against a local server (see AGENTS.md) signed in as the owner:
  CRAWL_USER / CRAWL_PASS (default vowner / secret123). Read-only: it only
  follows links, never presses buttons.
*/
const path = require('path')
const fs = require('fs')
const CLIENT = path.join(__dirname, '..', '..', 'client')
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), CLIENT] }))
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js', { paths: [CLIENT] }), 'utf8')

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`)
  return i > 0 ? process.argv[i + 1] : d
}
const BASE = arg('base', 'http://localhost:3100')
const MAX = Number(arg('max', 900))
const OUT = arg('out', require('os').tmpdir())
const WORKERS = Math.max(1, Number(arg('workers', 4)))
const STATE = path.join(OUT, 'crawl-state.json')
const RESUME = process.argv.includes('--resume') && fs.existsSync(STATE)
const URLS = arg('urls', '') ? fs.readFileSync(arg('urls'), 'utf8').split('\n').map((l) => l.trim()).filter(Boolean) : null
const START = ['/hub', '/courses', '/courses?view=list', '/gate', '/gate/practice', '/gate/tests', '/gate/review', '/gate/daily', '/gate/syllabus', '/gate/planner', '/gate/notebook',
  '/gate/leaderboard', '/gate/analytics', '/gate/cbt', '/nexus', '/problems', '/problems/sets', '/contests', '/workshop', '/analytics', '/achievements', '/social', '/explore',
  '/live', '/submissions', '/bookmarks', '/profile', '/settings', '/theme', '/teacher', '/courses/dsa', '/courses/os', '/courses/os/process-states', '/learn/ai-courses', '/admin', '/welcome']
// Never follow: sign-out, the staff workspace (its own checks), raw files, device pages that need a token.
const SKIP = /^\/(hive|auth|logout|api|uploads|pad|snap|explain\/pad|live\/d)\b|\.(pdf|png|jpe?g|svg|zip|json)$/i

/** /learn/dsa/arrays/2 → /learn/dsa/:x/:x (one page per kind for the dark/phone pass). */
const pattern = (p) => p.replace(/\/\d+(?=\/|$)/g, '/:n').split('/').map((s, i) => (i > 2 && s && !s.startsWith(':') ? ':x' : s)).join('/')

;(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  async function ctxFor(scheme, width) {
    const ctx = await b.newContext({ viewport: { width, height: width < 500 ? 780 : 900 }, colorScheme: scheme, reducedMotion: 'reduce' })
    await ctx.addInitScript((m) => localStorage.setItem('nexora:appearance', m), scheme)
    // The account's saved look would switch the page back to its own mode (LookSync), so
    // each pass hides it from the page and really gets the mode it asks for. Read-only.
    await ctx.route('**/api/settings', async (route) => {
      if (route.request().method() !== 'GET') return route.continue()
      const res = await route.fetch()
      const body = await res.json().catch(() => null)
      if (body?.settings) delete body.settings.ui_look
      return route.fulfill({ response: res, json: body ?? {} })
    })
    await ctx.request.post(`${BASE}/api/user/login`, { data: { username: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123' } })
    return ctx
  }

  async function check(ctx, url, { links = false, axe = true } = {}) {
    const p = await ctx.newPage()
    const r = { url, errors: [], api: [], axe: [], sideways: 0, notFound: false, links: [] }
    p.on('pageerror', (e) => r.errors.push(String(e.message || e).slice(0, 200)))
    p.on('console', (m) => {
      if (m.type() === 'error' && !/Failed to load resource|favicon|net::ERR_|ResizeObserver/.test(m.text())) r.errors.push('console: ' + m.text().slice(0, 200))
    })
    p.on('response', (res) => {
      const u = res.url()
      if (u.startsWith(BASE + '/api/') && res.status() >= 400 && ![401, 403].includes(res.status())) r.api.push(`${res.status()} ${u.replace(BASE, '')}`)
    })
    try {
      await p.goto(BASE + url, { waitUntil: 'networkidle', timeout: 30000 })
    } catch (e) {
      r.errors.push('load: ' + e.message.split('\n')[0])
    }
    // A page drawn in a lazy chunk may still show the loader: wait for its heading.
    await p.waitForSelector('h1', { timeout: 10000 }).catch(() => {})
    await p.waitForTimeout(600)
    r.notFound = await p.evaluate(() => /page not found|this page doesn.t exist|\b404\b(?!\s+\w)/i.test(document.querySelector('main, [role=main], body')?.innerText?.slice(0, 600) || '')).catch(() => false)
    r.sideways = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth).catch(() => 0)
    if (axe) {
      await p.addScriptTag({ content: AXE }).catch(() => {})
      r.axe = await p
        .evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`))
        .catch((e) => [`axe failed: ${e.message.slice(0, 80)}`])
    }
    // Nexora Ink rules a script can only check in a browser (docs/redesign/01 §14.2,
    // README §3). Reported apart from the pass/fail above: old pages break them
    // until each is rebuilt, and each page phase holds its own pages to them.
    r.ink = await p.evaluate(() => {
      if (document.documentElement.dataset.ui !== 'ink') return null
      const vis = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < innerHeight && getComputedStyle(el).visibility !== 'hidden' }
      const out = { modeShown: document.documentElement.dataset.mode }
      const primaries = [...document.querySelectorAll("[data-slot='button'][data-variant='primary']")].filter(vis).length
      if (primaries > 1) out.primaries = primaries
      const FACES = /^(Inter Variable|Newsreader Variable|JetBrains Mono Variable|Tiro Devanagari Hindi|IBM Plex Sans Devanagari|KaTeX_.*)$/
      const fonts = [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')))].filter((f) => !FACES.test(f))
      if (fonts.length) out.fonts = fonts
      const mono = [...document.querySelectorAll("button, label, [role='tab']")].filter((el) => vis(el) && /Mono/.test(getComputedStyle(el).fontFamily)).length
      if (mono) out.monoLabels = mono
      out.icons = document.querySelectorAll('svg.lucide').length
      // A box must never be darker than the page in light mode (README §3).
      if (document.documentElement.dataset.mode === 'light') {
        // any CSS colour (oklch, color-mix…) to sRGB through a 1x1 canvas
        const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
        const lum = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const [r, g, b, a] = cv.getImageData(0, 0, 1, 1).data; return a < 255 ? 255 : 0.2126 * r + 0.7152 * g + 0.0722 * b }
        const page = lum(getComputedStyle(document.body).backgroundColor)
        const dark = [...document.querySelectorAll(".ui-solid, .surface, [data-slot='card']")].filter((el) => { const c = getComputedStyle(el).backgroundColor; return vis(el) && lum(c) < page - 2 }).length
        if (dark) out.darkerBoxes = dark
      }
      // Anything fixed over the main column other than the shell and overlays.
      const main = document.querySelector('main')?.getBoundingClientRect()
      if (main) {
        const floating = [...document.querySelectorAll('body *')].filter((el) => {
          const cs = getComputedStyle(el)
          if (cs.position !== 'fixed' || !vis(el)) return false
          // Visually hidden on purpose (Base UI's slider input is clipped to nothing): not floating over anything.
          if (/inset\(50%\)/.test(cs.clipPath) || cs.clip === 'rect(0px, 0px, 0px, 0px)') return false
          if (el.closest("[role='dialog'], [role='alertdialog'], [data-sonner-toaster], [data-shell], header, nav, [role='status']")) return false
          const b = el.getBoundingClientRect()
          return b.width < innerWidth && b.left < main.right && b.right > main.left && b.top < main.bottom && b.bottom > main.top
        }).length
        if (floating) out.floating = floating
      }
      return out
    }).catch(() => null)
    if (links) {
      r.links = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))).catch(() => [])
    }
    await p.close()
    return r
  }

  const saved = RESUME ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : null
  const results = saved ? saved.results : []
  const seen = new Set(saved ? saved.seen : [])
  const queue = saved ? saved.queue : [...(URLS ?? START)]
  // Pages that were open when a run stopped go back to the front of the queue.
  if (saved) for (const u of saved.open || []) if (!results.some((r) => r.url === u)) seen.delete(u), queue.unshift(u)
  const open = new Set()
  const save = () => fs.writeFileSync(STATE, JSON.stringify({ results, seen: [...seen], queue, open: [...open] }))
  const ctx = await ctxFor('light', 1280)
  async function worker() {
    while ((queue.length || open.size) && seen.size < MAX) {
      // Another page still loading may add links: wait for it.
      if (!queue.length) {
        await new Promise((r) => setTimeout(r, 200))
        continue
      }
      const url = queue.shift()
      if (seen.has(url)) continue
      seen.add(url)
      open.add(url)
      const r = await check(ctx, url, { links: true })
      if (r.errors.some((e) => /ERR_CONNECTION_REFUSED/.test(e))) {
        // The server is down: stop with this page still open, so --resume retries it.
        console.error(`The server at ${BASE} stopped answering. Start it again, then run with --resume.`)
        process.exit(2)
      }
      open.delete(url)
      for (const href of URLS ? [] : r.links) {
        if (!href || /^(https?:|mailto:|tel:|#|javascript:)/i.test(href)) continue
        const u = new URL(href, BASE + url)
        if (u.origin !== new URL(BASE).origin) continue
        const p = u.pathname.replace(/\/+$/, '') || '/'
        if (!SKIP.test(p) && !seen.has(p) && !queue.includes(p)) queue.push(p)
      }
      r.links = undefined
      results.push(r)
      save()
      const bad = r.errors.length + r.api.length + r.axe.length + (r.notFound ? 1 : 0) + (r.sideways > 0 ? 1 : 0)
      process.stdout.write(`${bad ? 'BAD ' : 'ok  '} ${results.length}/${results.length + queue.length} ${url}${bad ? '  ' + JSON.stringify({ e: r.errors.slice(0, 2), api: r.api.slice(0, 2), axe: r.axe.slice(0, 2), nf: r.notFound || undefined, sw: r.sideways || undefined }) : ''}\n`)
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker))
  await ctx.close()

  // One page of each kind again: dark at 1280, light and dark at 360.
  const kinds = new Map()
  for (const r of results) if (!kinds.has(pattern(r.url))) kinds.set(pattern(r.url), r.url)
  const extra = []
  for (const [scheme, width] of [['dark', 1280], ['light', 360], ['dark', 360]]) {
    const c = await ctxFor(scheme, width)
    for (const url of kinds.values()) {
      const r = await check(c, url)
      r.mode = `${scheme} ${width}`
      extra.push(r)
      const bad = r.errors.length + r.api.length + r.axe.length + (r.sideways > 0 ? 1 : 0)
      if (bad) process.stdout.write(`BAD  [${r.mode}] ${url}  ${JSON.stringify({ e: r.errors.slice(0, 2), api: r.api.slice(0, 2), axe: r.axe.slice(0, 2), sw: r.sideways || undefined })}\n`)
    }
    await c.close()
  }
  await b.close()

  const all = [...results.map((r) => ({ ...r, mode: 'light 1280' })), ...extra]
  const bad = all.filter((r) => r.errors.length || r.api.length || r.axe.length || r.notFound || r.sideways > 0)
  // Nexora Ink (only when the switch is on for the crawler): the browser-only rules, per page and mode.
  const ink = all.filter((r) => r.ink).map((r) => ({ url: r.url, mode: r.mode, ...r.ink }))
  const inkBad = ink.filter((r) => r.primaries || r.fonts || r.monoLabels || r.darkerBoxes || r.floating)
  fs.writeFileSync(path.join(OUT, 'crawl-report.json'), JSON.stringify({ pages: results.length, kinds: kinds.size, checks: all.length, bad, ink: { checked: ink.length, notYet: inkBad } }, null, 1))
  console.log(`\n${results.length} pages crawled, ${kinds.size} kinds, ${all.length} page checks; ${bad.length} with problems. Report: ${path.join(OUT, 'crawl-report.json')}`)
  if (ink.length) console.log(`Nexora Ink: ${ink.length} page checks; ${inkBad.length} not yet to the Ink rules (more than one primary, other fonts, mono labels, a box darker than the page, something floating over content). See "ink" in the report.`)
})()
