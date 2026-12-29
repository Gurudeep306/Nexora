#!/usr/bin/env node
/*
  The lesson runner (phase P10; LESSON-SPEC.md §8; VISUALS.md §6).

  Plays every lesson start to finish in a real browser, through the lesson
  studio's player (/engineering-studio/<source>/<lesson>), in four set-ups:

    light       1280 px, light
    dark        1280 px, dark
    phone       360 px, light
    reduced     360 px, dark, with reduced motion

  In each it answers every prediction, every AI check, the check and the
  drill (the lesson's own answers, read from lesson.json) and fails unless:
  the lesson marks itself done; no console error and no page error; axe
  finds no violation (at the start, at the end, and on a pinned step); and
  nothing scrolls sideways.

  Then, in light, dark and phone, it photographs the stage of every step
  that has a scene (?step=<id> pins the stage to it; animations off, fonts
  loaded) and compares each picture with the approved one in
  tests/engineering-shots/<source>/<lesson>/<set-up>/<step>.png. The
  comparison runs in the browser on a canvas, so no image package is
  needed. A picture with no approved copy is "new": it is written to the
  output folder for a person to approve (copy it in, in a pull request);
  with --require-baselines a new picture fails too. Pictures are only
  comparable from the same browser and fonts, so CI takes them in the pinned
  Playwright image (.github/workflows/engineering-browser.yml).

  Smoothness (VISUALS.md §6.5): on the mid-range phone profile (the CPU
  slowed to a mid-tier phone's speed, Lighthouse BenchmarkIndex 440, at most
  4×: benchmark-index.mjs, so a busy machine is not slowed twice), every scene is stepped through with the
  keyboard under the browser's performance timeline (a trace). The longest
  main-thread task of a step change is the longest frame it can cause; it
  must stay within 32 ms. Each scene runs five times in a fresh tab and each
  step change is judged by its median, so a stray garbage collection cannot
  fail a lesson but a slow step always does. A scene with a step over the
  limit runs five times more and is judged by the median of all ten, since
  the slowest of a hundred medians lands just over now and then on a busy
  CI machine. Frames that only wait on
  drawing are not counted: CI machines have no graphics chip (RISKS.md R6).

  Key events: each lesson's scenes are played in Node with the real engines
  and compared with its key-events.json (key-events.mjs, RISKS.md R22).

  The rig is tested on a lesson broken on purpose
  (tests/fixtures/engineering/broken: a scene that fails in a browser, a
  link with no name, no drill question, changed key events): with
  --expect-broken the run passes only when every kind of check failed on it.

    node scripts/engineering/e2e/lesson-run.mjs --serve                    start a server on a free port (fresh database, its own staff account)
    node scripts/engineering/e2e/lesson-run.mjs --base http://localhost:3100   use a running server (CRAWL_USER / CRAWL_PASS, default vowner / secret123)
      [--source fixture|course|broken|all]  which lessons (default all: the course and the fixture)
      [--lesson <id>]                one lesson
      [--shard <i>/<n>]              only every n-th lesson, starting at the i-th (CI runs the shards side by side; together they cover every lesson)
      [--out <dir>]                  pictures, diffs and report.json (default .cache/engineering-e2e)
      [--update-baselines]           write the pictures as the approved ones
      [--require-baselines]          a picture with no approved copy fails
      [--no-shots] [--no-smooth]     skip the pictures or the timing
      [--expect-broken]              play the broken lesson; pass only if every kind of check failed

  Exit code 0 only when every lesson passed every check. report.json lists
  each check, for the weekly health job and the studio.
*/
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { createServer } from 'node:net'
import { pathToFileURL } from 'node:url'
import { compareLesson, engineVersions, lessonDirs } from './key-events.mjs'
import { computeBenchmarkIndex, slowdownFor } from './benchmark-index.mjs'

const ROOT = new URL('../../../', import.meta.url).pathname
const req = createRequire(join(ROOT, 'client/package.json'))
const pw = process.env.PLAYWRIGHT_MODULE ? createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE) : (() => {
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
const OUT = resolve(arg('out', join(ROOT, '.cache/engineering-e2e')))
const SHOTS_DIR = join(ROOT, 'tests/engineering-shots')
const EXPECT_BROKEN = flag('expect-broken')
const SOURCE = EXPECT_BROKEN ? 'broken' : arg('source', 'all')
const ONLY = arg('lesson', null)
const SHARD = (() => {
  const v = arg('shard', null)
  if (!v) return null
  const m = /^(\d+)\/(\d+)$/.exec(v)
  if (!m || +m[1] < 1 || +m[1] > +m[2]) throw new Error(`--shard takes i/n with 1 ≤ i ≤ n, not ${v}`)
  return { i: +m[1], n: +m[2] }
})()
const CONTENT = {
  course: join(ROOT, 'content/engineering'),
  fixture: join(ROOT, 'tests/fixtures/engineering/content'),
  broken: join(ROOT, 'tests/fixtures/engineering/broken'),
}
/** The broken lesson is compared with the fixture's approved pictures: it is a copy of that lesson. */
const shotsOf = (source) => (source === 'broken' ? 'fixture' : source)
/** The kinds of check; --expect-broken needs each to have failed. */
export const KINDS = ['key events', 'marked done', 'axe', 'errors', 'picture']

export const SETUPS = [
  { id: 'light', width: 1280, height: 900, mode: 'light', reduced: false, shots: true },
  { id: 'dark', width: 1280, height: 900, mode: 'dark', reduced: false, shots: true },
  { id: 'phone', width: 360, height: 780, mode: 'light', reduced: false, shots: true },
  { id: 'reduced', width: 360, height: 780, mode: 'dark', reduced: true, shots: false },
]
/** A picture differs when more than this share of its pixels moved more than TOLERANCE in any channel (allowing a one-pixel shift of an edge). */
export const MAX_CHANGED = 0.001
const TOLERANCE = 48
const FRAME_LIMIT_MS = 32
const SMOOTH_RUNS = 5
const MAX_SMOOTH_STEPS = 24
const STEP_WAIT_MS = 700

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

/** Starts the server on a free port. A port can be taken between asking for it
 *  and listening on it (an outgoing connection gets its number from the same
 *  range), so a clash asks for another port instead of failing the run. */
async function startServer(env) {
  for (let tries = 1; ; tries++) {
    const port = await freePort()
    const child = spawn(process.execPath, ['src/server.js'], { cwd: ROOT, env: { ...env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] })
    let log = ''
    // Its own word that it listens: a health answer alone may come from another server on that port.
    let listening = false
    child.stdout.on('data', (d) => (listening ||= /running on/.test(String(d))))
    child.stderr.on('data', (d) => (log = (log + d).slice(-4000)))
    const base = `http://127.0.0.1:${port}`
    const clash = () => /EADDRINUSE/.test(log)
    let up = false
    for (let i = 0; i <= 120 && child.exitCode === null && !clash(); i++) {
      try {
        if (listening && (await fetch(`${base}/api/health`)).ok) {
          up = true
          break
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 500))
    }
    if (up) return { child, base }
    child.kill()
    if (!clash() || tries >= 5) throw new Error(`the server did not start:\n${log}`)
    console.log(`Port ${port} was taken before the server could use it: trying another.`)
  }
}

async function serve() {
  if (!existsSync(join(ROOT, 'client/dist/index.html'))) throw new Error('build the client first: cd client && VITE_LABS=1 npx vite build')
  const dir = mkdtempSync(join(tmpdir(), 'eng-e2e-'))
  const user = 'rigowner'
  const password = `rig-${Math.random().toString(36).slice(2)}-${Date.now()}`
  const { child, base } = await startServer({ ...process.env, DB_PATH: join(dir, 'e2e.db'), OWNER_USERNAME: user, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', STATEMENT_BACKFILL: '0' })
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base }, body: JSON.stringify({ username: user, password }) })
  if (!r.ok) throw new Error(`could not make the runner's staff account: ${r.status} ${await r.text()}`)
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

// ---------------------------------------------------------------- one lesson in one set-up

const sectionOf = (page, id) => page.locator(`section.el-step:has([id="${id}"])`)

async function signedIn(browser, server, setup) {
  const ctx = await browser.newContext({ viewport: { width: setup.width, height: setup.height }, colorScheme: setup.mode, reducedMotion: setup.reduced ? 'reduce' : 'no-preference' })
  const r = await ctx.request.post(`${server.base}/api/user/login`, { data: { username: server.user, password: server.password } })
  if (!r.ok()) throw new Error(`sign-in failed: ${r.status()}`)
  await ctx.addInitScript((mode) => {
    try {
      localStorage.setItem('nexora:appearance', mode)
    } catch {}
    // live scenes (a visit, a lookup) play their Model here, so every picture is the same on every run
    window.__ENG_MODEL_ONLY__ = true
  }, setup.mode)
  return ctx
}

/** Open a studio address and wait until the lesson and its stage have settled. */
async function open(page, url, setup) {
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate((m) => document.documentElement.setAttribute('data-mode', m), setup.mode)
  await page.waitForSelector('section.el-step', { timeout: 20000 })
  await page.waitForFunction(() => !document.querySelector('.el-stage [aria-busy="true"]'), null, { timeout: 20000 }).catch(() => {})
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1200)
}

async function axe(page) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE })
  const r = await page.evaluate(() => window.axe.run(document, { resultTypes: ['violations'] }))
  return r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`)
}

const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)

/**
 * Answer every step the way a learner would, with the lesson's own answers.
 * A step that cannot be answered is noted and skipped, so the run goes on
 * and the "marked done" check says which step stopped the learner.
 */
async function playThrough(page, lesson) {
  const stuck = []
  const opt = { timeout: 5000 }
  for (const step of lesson.steps) {
    const sec = sectionOf(page, step.id)
    if (!(await sec.count())) continue
    try {
      await sec.first().scrollIntoViewIfNeeded(opt)
      if ((step.kind === 'predict' || step.kind === 'ai-check') && step.options) {
        const i = step.options.indexOf(String(step.answer))
        if (i < 0) throw new Error(`its answer "${step.answer}" is not one of its options`)
        await sec.locator('.el-options:not(.is-answered) .el-option').nth(i).click(opt)
      } else if (step.kind === 'predict') {
        const input = sec.locator('form.el-value input')
        await input.fill(String(step.answer), opt)
        await input.press('Enter', opt)
      } else if (step.kind === 'check') {
        const sets = sec.locator('fieldset.el-q')
        for (let q = 0; q < lesson.check.length; q++) {
          const { id, answer: key } = lesson.check[q]
          // a seeded question's answer differs per learner (VALUE.md V2): any option counts toward done
          const answer = key === 'variant' ? lesson.check[q].options[0] : key
          const radio = sets.nth(q).locator(`input[type=radio][value="${answer}"]`)
          if (!(await radio.count())) throw new Error(`question ${id}'s answer "${answer}" is not one of its options`)
          await radio.check(opt)
        }
        await sec.locator('form.el-questions button[type=submit]').click(opt)
      } else if (step.kind === 'drill') {
        await sec.locator('form.el-drill textarea').first().fill('The browser sends the same request again, so the server must make repeating it safe.', opt)
        await sec.locator('form.el-drill button[type=submit]').first().click(opt)
      } else continue
      await page.waitForTimeout(700)
    } catch (e) {
      stuck.push(`${step.id}: ${String(e?.message ?? e).split('\n')[0]}`)
    }
  }
  return stuck
}

/** The lesson's state in the studio's own store (this browser only). */
const stateOf = (page, source, id) =>
  page.evaluate(
    ([key, lessonId]) => {
      try {
        return JSON.parse(localStorage.getItem(key) || 'null')?.lessons?.[lessonId]?.state ?? null
      } catch {
        return null
      }
    },
    [`eng.studio.${source}`, id],
  )

/** Compare two PNGs on a canvas in the page: { changed (share), sameSize, diff (data URL of the differences) }. */
export async function compareInPage(page, a, b) {
  return page.evaluate(
    async ([a64, b64, tol]) => {
      const load = (src) =>
        new Promise((res, rej) => {
          const img = new Image()
          img.onload = () => res(img)
          img.onerror = rej
          img.src = `data:image/png;base64,${src}`
        })
      const [ia, ib] = await Promise.all([load(a64), load(b64)])
      // A stage that starts part way through a pixel is photographed up to one
      // pixel taller or shorter, so a one-pixel difference in size is rounding:
      // the shared area is compared. Anything larger is a real change of size.
      if (Math.abs(ia.width - ib.width) > 1 || Math.abs(ia.height - ib.height) > 1) return { sameSize: false, changed: 1, diff: null, size: [ia.width, ia.height, ib.width, ib.height] }
      const w = Math.min(ia.width, ib.width)
      const h = Math.min(ia.height, ib.height)
      const draw = (img) => {
        const c = document.createElement('canvas')
        c.width = w
        c.height = h
        const g = c.getContext('2d')
        g.drawImage(img, 0, 0)
        return g.getImageData(0, 0, w, h)
      }
      const da = draw(ia).data
      const db = draw(ib).data
      const out = document.createElement('canvas')
      out.width = w
      out.height = h
      const og = out.getContext('2d')
      const od = og.createImageData(w, h)
      // Text and line edges land up to a pixel apart between two runs of the
      // same page (sub-pixel layout, anti-aliasing). A pixel counts as changed
      // only when no pixel within one step of it in the other picture matches
      // it, checked both ways, as pixelmatch's anti-aliasing allowance does;
      // anything that really moved, changed colour or changed words still counts.
      const near = (p, q, x, y) => {
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy
          if (yy < 0 || yy >= h) continue
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx
            if (xx < 0 || xx >= w) continue
            const j = (yy * w + xx) * 4
            const i = (y * w + x) * 4
            if (Math.max(Math.abs(p[i] - q[j]), Math.abs(p[i + 1] - q[j + 1]), Math.abs(p[i + 2] - q[j + 2]), Math.abs(p[i + 3] - q[j + 3])) <= tol) return true
          }
        }
        return false
      }
      let n = 0
      for (let i = 0; i < da.length; i += 4) {
        const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]), Math.abs(da[i + 3] - db[i + 3]))
        const x = (i / 4) % w
        const y = Math.floor(i / 4 / w)
        if (d > tol && !(near(da, db, x, y) && near(db, da, x, y))) {
          n++
          od.data[i] = 230
          od.data[i + 1] = 40
          od.data[i + 2] = 60
          od.data[i + 3] = 255
        } else {
          const gray = (da[i] + da[i + 1] + da[i + 2]) / 3
          od.data[i] = od.data[i + 1] = od.data[i + 2] = 255 - (255 - gray) * 0.25
          od.data[i + 3] = 255
        }
      }
      og.putImageData(od, 0, 0)
      return { sameSize: true, changed: n / (w * h), diff: n ? out.toDataURL('image/png') : null }
    },
    [a.toString('base64'), b.toString('base64'), TOLERANCE],
  )
}

/** Photograph the stage of every step with a scene and compare with the approved pictures. */
async function photograph(page, ctx, { url, source, lesson, setup, checks }) {
  const scened = lesson.steps.filter((s) => s.scene)
  const dir = join(SHOTS_DIR, shotsOf(source), lesson.id, setup.id)
  const outDir = join(OUT, 'shots', source, lesson.id, setup.id)
  mkdirSync(outDir, { recursive: true })
  const cmp = await ctx.newPage()
  let pinnedAxe = null
  for (const step of scened) {
    await open(page, `${url}?step=${step.id}`, setup)
    if (pinnedAxe === null) pinnedAxe = await axe(page)
    const stage = page.locator('section.el-stage')
    await stage.scrollIntoViewIfNeeded()
    // The picture is of the stage alone: fixed or sticky page chrome (the top
    // bar, the lesson's search bar, a focused "Skip to content" link) would
    // otherwise sit over it, and differently on every run. The top bar may be
    // drawn again a moment later, so whatever arrives until the picture is
    // taken is hidden as well.
    await page.evaluate(() => {
      document.activeElement?.blur?.()
      const stage = document.querySelector('section.el-stage')
      const hide = () => {
        for (const el of document.querySelectorAll('body *')) {
          if (!(el instanceof HTMLElement) || el.contains(stage) || stage?.contains(el)) continue
          const pos = getComputedStyle(el).position
          if ((pos === 'fixed' || pos === 'sticky') && el.style.getPropertyPriority('visibility') !== 'important') el.style.setProperty('visibility', 'hidden', 'important')
        }
      }
      hide()
      new MutationObserver(hide).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] })
    })
    await page.waitForTimeout(300)
    const png = await stage.screenshot({ animations: 'disabled', caret: 'hide', scale: 'css' })
    const name = `${step.id}.png`
    writeFileSync(join(outDir, name), png)
    const approved = join(dir, name)
    if (flag('update-baselines') && source !== 'broken') {
      mkdirSync(dir, { recursive: true })
      copyFileSync(join(outDir, name), approved)
      checks.push({ kind: 'picture', name: `${source}/${lesson.id} ${setup.id}: picture of ${step.id}`, ok: true, detail: 'approved copy written' })
      continue
    }
    if (!existsSync(approved)) {
      checks.push({ kind: 'picture', name: `${source}/${lesson.id} ${setup.id}: picture of ${step.id}`, ok: !flag('require-baselines'), detail: `new: no approved copy yet (${relative(ROOT, approved)}); review ${relative(process.cwd(), join(outDir, name))}` })
      continue
    }
    const r = await compareInPage(cmp, readFileSync(approved), png)
    const ok = r.sameSize && r.changed <= MAX_CHANGED
    if (!ok && r.diff) writeFileSync(join(outDir, `${step.id}.diff.png`), Buffer.from(r.diff.split(',')[1], 'base64'))
    checks.push({
      kind: 'picture',
      name: `${source}/${lesson.id} ${setup.id}: picture of ${step.id}`,
      ok,
      ...(ok ? {} : { detail: r.sameSize ? `${(r.changed * 100).toFixed(2)}% of the pixels changed (limit ${(MAX_CHANGED * 100).toFixed(1)}%); see ${relative(process.cwd(), join(outDir, `${step.id}.diff.png`))}` : `the size changed (${r.size.join('×')})` }),
    })
  }
  await cmp.close()
  if (pinnedAxe) checks.push({ kind: 'axe', name: `${source}/${lesson.id} ${setup.id}: axe on a pinned step`, ok: !pinnedAxe.length, ...(pinnedAxe.length ? { detail: pinnedAxe.join('\n') } : {}) })
}

/**
 * The main thread's work in each stage step, from the browser's performance
 * timeline (a trace): the longest task between one key press and the next is
 * the longest frame that step can have. A frame that waits on drawing
 * alone is not counted: this machine has no graphics chip, so drawing time
 * here says nothing about a phone (RISKS.md R6, R51).
 */
async function traceSteps(page, cdp, presses) {
  const events = []
  const onData = (d) => events.push(...d.value)
  cdp.on('Tracing.dataCollected', onData)
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r))
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline', transferMode: 'ReportEvents' })
  const at = []
  for (const key of presses) {
    at.push(await page.evaluate(() => performance.timeOrigin + performance.now()))
    await page.keyboard.press(key)
    await page.waitForTimeout(STEP_WAIT_MS)
  }
  at.push(await page.evaluate(() => performance.timeOrigin + performance.now()))
  await cdp.send('Tracing.end')
  await done
  cdp.off('Tracing.dataCollected', onData)
  const main = events.find((e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain')
  if (!main) throw new Error('no main thread in the trace')
  const tasks = events.filter((e) => e.ph === 'X' && e.name === 'RunTask' && e.pid === main.pid && e.tid === main.tid)
  // Trace times are microseconds on the same clock as performance.timeOrigin + now() (ms), give or take the trace's own origin:
  // line them up by the first key press, whose keydown task starts the first step.
  const keydowns = events.filter((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown' && e.pid === main.pid).map((e) => e.ts)
  if (keydowns.length < presses.length) throw new Error(`the trace saw ${keydowns.length} of ${presses.length} key presses`)
  return presses.map((_, i) => {
    const from = keydowns[i] - 2000
    const to = i + 1 < presses.length ? keydowns[i + 1] - 2000 : Infinity
    return Math.max(0, ...tasks.filter((t) => t.ts >= from && t.ts < to).map((t) => t.dur / 1000))
  })
}

const range = (xs, d) => (xs.length ? `${Math.min(...xs).toFixed(d)}-${Math.max(...xs).toFixed(d)}` : 'n/a')

/** Step through every scene on the phone profile (a mid-tier phone's CPU: see benchmark-index.mjs), five times, and time each step. */
async function smoothness(browser, server, { url, source, lesson, checks }) {
  const setup = SETUPS[2]
  const ctx = await signedIn(browser, server, setup)
  let worst = 0
  let where = ''
  let measured = 0
  let spikes = 0
  let confirmed = 0
  const indexes = []
  const rates = []
  try {
    /** Time one scene `count` times, each in a fresh tab; one list of step-change times per run. */
    const measure = async (step, count) => {
      const runs = []
      for (let r = 0; r < count; r++) {
        // A fresh tab each time: garbage left by earlier pages is not this step's cost.
        const page = await ctx.newPage()
        const cdp = await ctx.newCDPSession(page)
        try {
          await open(page, `${url}?step=${step.id}`, setup)
          const stage = page.locator('section.el-stage .ev-stage[tabindex="0"]').first()
          if (!(await stage.count())) break
          await stage.scrollIntoViewIfNeeded()
          await stage.focus()
          // Warm up at full speed (first-use code paths), then back to the start.
          await page.keyboard.press('End')
          await page.waitForTimeout(400)
          await page.keyboard.press('Home')
          await page.waitForTimeout(600)
          const steps = await page.evaluate(() => Number(document.querySelector('section.el-stage .ev-stage')?.getAttribute('data-steps') ?? 0))
          const n = Math.min(MAX_SMOOTH_STEPS, Math.max(1, (steps || 2) - 1))
          // Same phone on every machine: measure this machine now (Lighthouse's
          // BenchmarkIndex) and slow it just enough (benchmark-index.mjs).
          const index = await page.evaluate(computeBenchmarkIndex)
          const rate = slowdownFor(index)
          indexes.push(index)
          rates.push(rate)
          await cdp.send('Emulation.setCPUThrottlingRate', { rate })
          await page.waitForTimeout(1000)
          runs.push(await traceSteps(page, cdp, [...Array(n).fill('ArrowRight'), ...Array(Math.min(n, 4)).fill('ArrowLeft')]))
        } finally {
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }).catch(() => {})
          await page.close()
        }
      }
      return runs
    }
    const medians = (runs) =>
      runs[0].map((_, i) => {
        const each = runs.map((r) => r[i] ?? 0).sort((x, y) => x - y)
        return each[Math.floor(each.length / 2)]
      })
    for (const step of lesson.steps.filter((s) => s.scene)) {
      const runs = await measure(step, SMOOTH_RUNS)
      if (!runs.length) continue
      // A lesson has a hundred or more step changes, so the slowest of their medians lands just over
      // the limit now and then on a shared CI machine. A step over the limit is timed again, as many
      // times more, and judged by the median of every run: a slow step stays over, a busy moment does not.
      if (medians(runs).some((m) => m > FRAME_LIMIT_MS)) {
        const again = await measure(step, SMOOTH_RUNS)
        runs.push(...again.filter((r) => r.length === runs[0].length))
        confirmed++
      }
      if (process.env.ENG_SMOOTH_DEBUG) console.log(step.id, JSON.stringify(runs.map((r) => r.map((x) => +x.toFixed(1)))))
      const mids = medians(runs)
      for (let i = 0; i < mids.length; i++) {
        measured++
        if (Math.max(...runs.map((r) => r[i] ?? 0)) > FRAME_LIMIT_MS) spikes++
        if (mids[i] > worst) {
          worst = mids[i]
          where = `${step.id}, key press ${i + 1}`
        }
      }
    }
  } finally {
    await ctx.close()
  }
  checks.push({
    kind: 'smoothness',
    name: `${source}/${lesson.id}: smoothness on the phone profile`,
    ok: worst <= FRAME_LIMIT_MS,
    detail: `${measured} step changes, ${SMOOTH_RUNS} runs each (${confirmed} scene(s) timed ${SMOOTH_RUNS} times more to confirm); the slowest (median) took ${worst.toFixed(1)} ms of main-thread work${where ? ` (${where})` : ''}; limit ${FRAME_LIMIT_MS} ms; ${spikes} single-run spike(s) over the limit; machine benchmark index ${range(indexes, 0)}, CPU slowdown ${range(rates, 1)}x`,
  })
}

async function runLesson(browser, server, { source, dir, checks }) {
  const lesson = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8'))
  const url = `${server.base}/engineering-studio/${source}/${lesson.id}-${lesson.slug}`
  const name = `${source}/${lesson.id}`

  const keyProblems = await compareLesson(dir, await engineVersions())
  checks.push({ kind: 'key events', name: `${name}: key events`, ok: !keyProblems.length, ...(keyProblems.length ? { detail: keyProblems.join('\n') } : {}) })

  for (const setup of SETUPS) {
    const ctx = await signedIn(browser, server, setup)
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(`page error: ${e.message}`))
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`))
    page.on('response', (r) => r.status() >= 500 && errors.push(`${r.status()} ${new URL(r.url()).pathname}`))
    // A step that failed on this device reports itself (rig/report.ts): that is an error too.
    page.on('request', (r) => new URL(r.url()).pathname === '/api/engineering/errors' && errors.push(`the page reported a device error: ${r.postData()?.slice(0, 300)}`))
    try {
      await page.addInitScript((key) => {
        try {
          if (!sessionStorage.getItem('eng.e2e.started')) {
            localStorage.removeItem(key)
            sessionStorage.setItem('eng.e2e.started', '1')
          }
        } catch {}
      }, `eng.studio.${source}`)
      await open(page, url, setup)
      const startAxe = await axe(page)
      const stuck = await playThrough(page, lesson)
      await page.waitForTimeout(800)
      const state = await stateOf(page, source, lesson.id)
      const endAxe = await axe(page)
      const wide = await sideways(page)
      checks.push({ kind: 'marked done', name: `${name} ${setup.id}: played to the end and marked done`, ok: state === 'done', ...(state === 'done' ? {} : { detail: [`the lesson's state is ${state ?? 'not started'}`, ...stuck.map((x) => `could not answer ${x}`)].join('\n') }) })
      const v = [...new Set([...startAxe, ...endAxe])]
      checks.push({ kind: 'axe', name: `${name} ${setup.id}: axe`, ok: !v.length, ...(v.length ? { detail: v.join('\n') } : {}) })
      checks.push({ kind: 'sideways', name: `${name} ${setup.id}: no sideways scroll`, ok: wide <= 0, ...(wide > 0 ? { detail: `${wide} px wider than the window` } : {}) })
      if (setup.shots && !flag('no-shots'))
        await photograph(page, ctx, { url, source, lesson, setup, checks }).catch((e) =>
          checks.push({ kind: 'run', name: `${name} ${setup.id}: the pictures`, ok: false, detail: String(e?.message ?? e).slice(0, 1500) }),
        )
      checks.push({ kind: 'errors', name: `${name} ${setup.id}: no console or page errors`, ok: !errors.length, ...(errors.length ? { detail: [...new Set(errors)].slice(0, 20).join('\n') } : {}) })
    } catch (e) {
      checks.push({ kind: 'run', name: `${name} ${setup.id}: the run`, ok: false, detail: String(e?.message ?? e).slice(0, 1500) })
    } finally {
      await ctx.close()
    }
  }
  if (!flag('no-smooth') && source !== 'broken') await smoothness(browser, server, { url, source, lesson, checks }).catch((e) => checks.push({ kind: 'smoothness', name: `${name}: smoothness on the phone profile`, ok: false, detail: String(e?.message ?? e) }))
}

export async function main() {
  const server = flag('serve')
    ? await serve()
    : { base: arg('base', 'http://localhost:3100'), user: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123', stop() {} }
  const browser = await pw.chromium.launch()
  const checks = []
  let lessons = 0
  let k = 0
  try {
    for (const source of ['fixture', 'course', 'broken']) {
      if (SOURCE === 'all' ? source === 'broken' : SOURCE !== source) continue
      for (const dir of lessonDirs(CONTENT[source])) {
        const id = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8')).id
        if (ONLY && ONLY !== id) continue
        // Shards take turns over one fixed order (fixture, then the course in folder order), so together they play every lesson once.
        if (SHARD && k++ % SHARD.n !== SHARD.i - 1) continue
        lessons++
        await runLesson(browser, server, { source, dir, checks })
      }
    }
  } finally {
    await browser.close()
    server.stop()
  }
  mkdirSync(OUT, { recursive: true })
  for (const c of checks) {
    const line = `${c.ok ? 'ok  ' : 'FAIL'} ${c.name}${c.detail && (!c.ok || c.detail.startsWith('new')) ? `\n       ${c.detail.replace(/\n/g, '\n       ')}` : ''}`
    if (c.ok) console.log(line)
    else console.error(line)
  }
  const failed = checks.filter((c) => !c.ok).length
  let ok = failed === 0
  let expected = null
  if (EXPECT_BROKEN) {
    // Every kind of check must have caught its fault; pictures only once approved ones exist to differ from.
    const pictures = checks.some((c) => c.kind === 'picture' && !c.detail?.startsWith('new'))
    expected = KINDS.filter((k) => k !== 'picture' || pictures || flag('require-baselines')).map((k) => ({ kind: k, caught: checks.some((c) => c.kind === k && !c.ok) }))
    ok = lessons > 0 && expected.every((e) => e.caught)
    console.log('\nThe broken lesson (every check must fail):')
    for (const e of expected) console.log(`${e.caught ? 'ok  ' : 'MISSED'} ${e.kind} ${e.caught ? 'caught its fault' : 'did NOT catch its fault'}`)
    if (!pictures && !flag('require-baselines')) console.log('     (pictures not tested: no approved pictures of the fixture lesson yet)')
  }
  writeFileSync(join(OUT, 'report.json'), JSON.stringify({ at: new Date().toISOString(), ok, lessons, checks, ...(expected ? { expected } : {}) }, null, 1) + '\n')
  console.log(`\n${lessons} lesson(s), ${checks.length} checks, ${failed} failed. Report: ${join(OUT, 'report.json')}`)
  return { ok, failed }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { ok } = await main()
  process.exit(ok ? 0 : 1)
}
