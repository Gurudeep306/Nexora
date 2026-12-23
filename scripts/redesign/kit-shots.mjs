#!/usr/bin/env node
/*
  The Nexora Ink kit pictures (docs/redesign/01 §14.4): photographs every
  section of the /kit gallery in a real browser and compares each picture with
  the approved one in tests/ink-shots/kit/<section>-<set-up>.png.

    node scripts/redesign/kit-shots.mjs --serve                      start a server on a free port (fresh database, its own staff account)
    node scripts/redesign/kit-shots.mjs --base http://localhost:3100  use a running server (CRAWL_USER / CRAWL_PASS, default vowner / secret123)
      [--section button,menu]   only these sections
      [--quick]                 dark and light at 1280 only
      [--update-baselines]      write the pictures as the approved ones
      [--require-baselines]     a picture with no approved copy fails
      [--out <dir>]             default out/ink-shots/kit

  Set-ups (01 §14.4): dark and light at 1280×800 and 360×780 at DPR 2, dark at
  1280 at DPR 1 (hairline crispness), and forced colours and "more contrast"
  for button, field, tabs, menu, dialog, table and progress. Every set-up runs
  with reduced motion and waits for the fonts, so pictures are stable. Before a
  light picture it checks the page really is light (data-mode and the body's
  colour), the fault that broke the research captures.

  Also, per section: axe (0 violations, both modes at 1280), page errors, and
  no sideways scroll at 360; and once per run, a lesson figure is given a shorter
  run from its last step and the automata figures are measured at 360 px (also with --section figure). Overlay sections are opened through their
  [data-kit-open] trigger and the whole window is photographed (overlays live
  in portals outside the section).

  Pictures are compared on a canvas in the page, with the same rule as the
  engineering lessons (scripts/engineering/e2e/lesson-run.mjs: a pixel counts
  as changed only when nothing within one pixel matches it); a picture fails
  when more than 0.2% of its pixels changed. A changed picture is approved by
  committing it from the CI run's "ink-pictures" artifact.
*/
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { compareInPage } from '../engineering/e2e/lesson-run.mjs'

const ROOT = new URL('../../', import.meta.url).pathname
const req = createRequire(join(ROOT, 'client/package.json'))
const pw = process.env.PLAYWRIGHT_MODULE
  ? createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE)
  : (() => {
      for (const base of [process.cwd(), join(ROOT, 'client'), ROOT]) {
        try {
          return createRequire(join(base, 'noop.js'))('playwright')
        } catch {}
      }
      return createRequire(import.meta.url)('playwright')
    })()
const AXE = readFileSync(req.resolve('axe-core/axe.min.js'), 'utf8')

const args = process.argv.slice(2)
const flag = (k) => args.includes(`--${k}`)
const arg = (k, d) => {
  const i = args.indexOf(`--${k}`)
  return i >= 0 ? args[i + 1] : d
}
const OUT = resolve(arg('out', join(ROOT, 'out/ink-shots/kit')))
const APPROVED = join(ROOT, 'tests/ink-shots/kit')
const ONLY = arg('section', null)?.split(',')
/** A picture fails when more than this share of its pixels changed (01 §14.4: 0.2%). */
const MAX_CHANGED = 0.002
/** Sections also pictured in forced colours and with more contrast (01 §14.4). */
const HC_SECTIONS = new Set(['button', 'field', 'tabs', 'menu', 'dialog', 'table', 'progress'])

const SETUPS = flag('quick')
  ? [
      { id: 'dark-1280', mode: 'dark', width: 1280, height: 800, dpr: 1, axe: true },
      { id: 'light-1280', mode: 'light', width: 1280, height: 800, dpr: 1, axe: true },
    ]
  : [
      { id: 'dark-1280', mode: 'dark', width: 1280, height: 800, dpr: 2, axe: true },
      { id: 'light-1280', mode: 'light', width: 1280, height: 800, dpr: 2, axe: true },
      { id: 'dark-360', mode: 'dark', width: 360, height: 780, dpr: 2, narrow: true },
      { id: 'light-360', mode: 'light', width: 360, height: 780, dpr: 2, narrow: true },
      { id: 'dark-1280-dpr1', mode: 'dark', width: 1280, height: 800, dpr: 1 },
      { id: 'dark-1280-hc', mode: 'dark', width: 1280, height: 800, dpr: 1, forcedColors: 'active', only: HC_SECTIONS },
      { id: 'light-1280-more', mode: 'light', width: 1280, height: 800, dpr: 1, contrast: 'more', only: HC_SECTIONS },
    ]

// ---------------------------------------------------------------- a server of our own (--serve)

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
  if (!existsSync(join(ROOT, 'client/dist/index.html'))) throw new Error('build the client first: cd client && VITE_LABS=1 npx vite build')
  const port = await freePort()
  const dir = mkdtempSync(join(tmpdir(), 'ink-kit-'))
  const user = 'kitowner'
  const password = `kit-${Math.random().toString(36).slice(2)}-${Date.now()}`
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), DB_PATH: join(dir, 'kit.db'), OWNER_USERNAME: user, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', STATEMENT_BACKFILL: '0' },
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
  if (!r.ok) throw new Error(`could not make the rig's staff account: ${r.status} ${await r.text()}`)
  return {
    base,
    user,
    password,
    stop() {
      child.kill()
      rmSync(dir, { recursive: true, force: true })
    },
  }
}

// ---------------------------------------------------------------- one set-up

async function context(browser, server, setup) {
  const ctx = await browser.newContext({
    viewport: { width: setup.width, height: setup.height },
    deviceScaleFactor: setup.dpr,
    colorScheme: setup.mode,
    reducedMotion: 'reduce',
    forcedColors: setup.forcedColors ?? 'none',
    contrast: setup.contrast ?? 'no-preference',
    hasTouch: !!setup.narrow,
  })
  const r = await ctx.request.post(`${server.base}/api/user/login`, { data: { username: server.user, password: server.password } })
  if (!r.ok()) throw new Error(`sign-in failed: ${r.status()}`)
  return ctx
}

async function open(page, server, section, setup) {
  await page.goto(`${server.base}/kit?section=${section}&mode=${setup.mode}&ink=1`, { waitUntil: 'networkidle' })
  await page.waitForSelector(`[data-kit-frame="${section}"]`, { timeout: 20000 })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
}

/** The research captures were all dark; refuse a light picture that is not light (01 §14.4 step 5). */
async function assertMode(page, mode) {
  const got = await page.evaluate(() => {
    // Read the body colour back as sRGB through a canvas: the browser may report it in oklch.
    const c = document.createElement('canvas').getContext('2d')
    c.fillStyle = getComputedStyle(document.body).backgroundColor
    c.fillRect(0, 0, 1, 1)
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data
    return { mode: document.documentElement.dataset.mode, ui: document.documentElement.dataset.ui, bg: `rgb(${r}, ${g}, ${b})` }
  })
  if (got.ui !== 'ink') throw new Error(`the page is not in Ink (data-ui=${got.ui})`)
  if (got.mode !== mode) throw new Error(`asked for ${mode}, the page is ${got.mode}`)
  if (mode === 'light' && got.bg !== 'rgb(249, 250, 251)') throw new Error(`light page but the body is ${got.bg}, not rgb(249, 250, 251)`)
}

async function axe(page) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE })
  // Let entry animations end first: axe judges contrast on what is painted, and a fade-in is half there.
  await page.evaluate(() =>
    Promise.race([
      Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => undefined))),
      new Promise((r) => setTimeout(r, 3000)),
    ]),
  )
  // Popups are portalled to <body>, outside every landmark, as in every Base UI app; the "region"
  // rule is run on the page without them (the popup's own role names it), every other rule on all.
  const r = await page.evaluate(async () => {
    const portals = [...document.body.children].filter((el) => el.id !== 'root' && el.tagName !== 'SCRIPT')
    const all = await window.axe.run(document, { resultTypes: ['violations'], rules: { region: { enabled: false } } })
    const region = await window.axe.run({ include: [document.getElementById('root')], exclude: portals }, { resultTypes: ['violations'], runOnly: ['region'] })
    return { violations: [...all.violations, ...region.violations] }
  })
  return r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`)
}

async function sections(browser, server) {
  const ctx = await context(browser, server, SETUPS[0])
  const page = await ctx.newPage()
  await open(page, server, 'tokens', SETUPS[0])
  const ids = await page.$$eval('[data-kit-link]', (els) => els.map((e) => e.getAttribute('data-kit-link')))
  await ctx.close()
  if (!ids.length) throw new Error('the /kit page listed no sections (is this account staff?)')
  return ONLY ? ids.filter((id) => ONLY.includes(id)) : ids
}

async function runSetup(browser, server, setup, ids, checks) {
  const ctx = await context(browser, server, setup)
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)))
  const cmp = await ctx.newPage()
  for (const id of ids) {
    if (setup.only && !setup.only.has(id)) continue
    const name = `${id}-${setup.id}`
    errors.length = 0
    try {
      await open(page, server, id, setup)
      await assertMode(page, setup.mode)
      const opener = page.locator('[data-kit-frame] [data-kit-open]').first()
      const overlay = (await opener.count()) > 0
      if (setup.axe && !setup.forcedColors) {
        const v = await axe(page)
        checks.push({ kind: 'axe', name: `${name}: axe`, ok: v.length === 0, detail: v.join('\n') })
      }
      if (setup.narrow) {
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        checks.push({ kind: 'scroll', name: `${name}: no sideways scroll`, ok: wide <= 0, detail: `${wide}px too wide` })
      }
      let png
      if (overlay) {
        const tag = await opener.evaluate((el) => el.getAttribute('data-kit-open'))
        if (tag === 'context-menu') await opener.click({ button: 'right' })
        else if (tag === 'hover-card' || tag === 'tooltip') {
          if (setup.narrow) await opener.focus()
          else await opener.hover()
        } else await opener.click()
        await page.waitForTimeout(tag === 'hover-card' ? 900 : 600)
        if (setup.axe && !setup.forcedColors) {
          const v = await axe(page)
          checks.push({ kind: 'axe', name: `${name}: axe with the overlay open`, ok: v.length === 0, detail: v.join('\n') })
        }
        png = await page.screenshot({ animations: 'disabled', caret: 'hide' })
        await page.keyboard.press('Escape')
      } else {
        // The sticky toolbar would sit over the frame's top in a scrolled element picture.
        await page.addStyleTag({ content: '.kit-header { position: static !important; }' })
        png = await page.locator('[data-kit-frame]').screenshot({ animations: 'disabled', caret: 'hide' })
      }
      checks.push({ kind: 'errors', name: `${name}: no page errors`, ok: errors.length === 0, detail: errors.join('\n') })
      mkdirSync(OUT, { recursive: true })
      writeFileSync(join(OUT, `${name}.png`), png)
      const approved = join(APPROVED, `${name}.png`)
      if (flag('update-baselines')) {
        mkdirSync(APPROVED, { recursive: true })
        writeFileSync(approved, png)
        checks.push({ kind: 'picture', name: `${name}: picture`, ok: true, detail: 'approved' })
      } else if (!existsSync(approved)) {
        checks.push({ kind: 'picture', name: `${name}: picture`, ok: !flag('require-baselines'), detail: `new: no approved copy yet; review ${relative(process.cwd(), join(OUT, `${name}.png`))}` })
      } else {
        const r = await compareInPage(cmp, readFileSync(approved), png)
        const ok = r.sameSize && r.changed <= MAX_CHANGED
        if (!ok && r.diff) writeFileSync(join(OUT, `${name}.diff.png`), Buffer.from(r.diff.split(',')[1], 'base64'))
        checks.push({ kind: 'picture', name: `${name}: picture`, ok, detail: ok ? '' : r.sameSize ? `${(r.changed * 100).toFixed(2)}% of the pixels changed (limit ${MAX_CHANGED * 100}%)` : `the size changed (${r.size.join('×')})` })
      }
    } catch (e) {
      checks.push({ kind: 'run', name: `${name}: ran`, ok: false, detail: String(e?.message ?? e) })
    }
  }
  await ctx.close()
}

/**
 * A figure given a shorter run while it stands on its last step: the DFA lesson's
 * Compare figure reads 1101, goes to the last step, then reads 110. It must draw
 * the new run, not read a step that is gone (that took the whole page down).
 */
async function shrinkingFigure(browser, server, checks) {
  const name = 'figure: a shorter run from the last step'
  const ctx = await context(browser, server, SETUPS[0])
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)))
  try {
    await page.goto(`${server.base}/courses/toc/dfa`, { waitUntil: 'load' })
    const fig = page.locator('[data-block-id="fig-compare"]')
    await fig.scrollIntoViewIfNeeded({ timeout: 30000 })
    const steps = async () => (await fig.locator('.fig-count').innerText({ timeout: 10000 })).split('/').map(Number)
    await fig.getByRole('button', { name: '1101', exact: true }).click()
    await fig.getByRole('button', { name: 'Last step' }).click()
    const [at, long] = await steps()
    await fig.getByRole('button', { name: '110', exact: true }).click()
    await page.waitForTimeout(300)
    const [now, short] = await steps()
    const ok = at === long && short < long && now <= short && errors.length === 0
    checks.push({ kind: 'figure', name, ok, detail: ok ? '' : [`step ${at} of ${long}, then ${now} of ${short}`, ...errors].join('\n') })
  } catch (e) {
    checks.push({ kind: 'figure', name, ok: false, detail: [...errors, String(e?.message ?? e)].join('\n') })
  }
  await ctx.close()
}

/** At 360 px nothing inside a DFA lesson's automata figure is wider than the figure: the frame clips it, so the page itself never scrolls and hides the fault. */
async function figuresFitPhone(browser, server, checks) {
  const ctx = await context(browser, server, SETUPS.find((s) => s.narrow) ?? { ...SETUPS[0], width: 360, height: 780, narrow: true })
  const page = await ctx.newPage()
  for (const lesson of ['dfa', 'dfa-design']) {
    const name = `figure: ${lesson} fits a phone`
    try {
      await page.goto(`${server.base}/courses/toc/${lesson}`, { waitUntil: 'load' })
      await page.locator('.am-table').first().waitFor({ timeout: 30000 })
      // The Compare figure shows its table of tried strings only after a run.
      const compare = page.locator('[data-block-id="fig-compare"]')
      if (await compare.count()) await compare.getByRole('button', { name: '1101', exact: true }).click()
      const wide = await page.$$eval('.am', (els) =>
        els.flatMap((el) => [...el.querySelectorAll('table, button, input, p')].filter((x) => x.getBoundingClientRect().right > el.getBoundingClientRect().right + 1).map((x) => `${x.className || x.tagName}: ${Math.round(x.getBoundingClientRect().right - el.getBoundingClientRect().right)}px too wide`)),
      )
      checks.push({ kind: 'figure', name, ok: wide.length === 0, detail: wide.join('\n') })
    } catch (e) {
      checks.push({ kind: 'figure', name, ok: false, detail: String(e?.message ?? e) })
    }
  }
  await ctx.close()
}

async function main() {
  const server = flag('serve') ? await serve() : { base: arg('base', 'http://localhost:3100'), user: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123', stop() {} }
  const browser = await pw.chromium.launch()
  const checks = []
  try {
    const ids = await sections(browser, server)
    console.log(`${ids.length} section(s) × ${SETUPS.length} set-up(s)`)
    for (const setup of SETUPS) {
      await runSetup(browser, server, setup, ids, checks)
      process.stdout.write(`${setup.id} done\n`)
    }
    if (!ONLY || ONLY.includes('figure')) {
      await shrinkingFigure(browser, server, checks)
      await figuresFitPhone(browser, server, checks)
    }
  } finally {
    await browser.close()
    server.stop()
  }
  for (const c of checks) {
    if (!c.ok) console.error(`FAIL ${c.name}${c.detail ? `\n       ${c.detail.replace(/\n/g, '\n       ')}` : ''}`)
  }
  const fresh = checks.filter((c) => c.kind === 'picture' && c.detail?.startsWith('new')).length
  const failed = checks.filter((c) => !c.ok).length
  mkdirSync(OUT, { recursive: true })
  writeFileSync(join(OUT, 'report.json'), JSON.stringify({ at: new Date().toISOString(), ok: failed === 0, checks }, null, 1) + '\n')
  console.log(`\n${checks.length} checks, ${failed} failed${fresh ? `, ${fresh} new picture(s) without an approved copy` : ''}. Pictures and report: ${relative(process.cwd(), OUT)}`)
  return failed === 0
}

process.exit((await main()) ? 0 : 1)
