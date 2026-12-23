/*
  Screenshots of DSA lessons, for looking at a chapter while writing it
  (docs/dsa/LESSON-FORMAT.md §8). Starts its own server on a free port with a
  fresh database and an owner account, signs in, opens each lesson and saves
  it in light, dark and at 360 px.

    cd client && npx vite build && cd ..
    node scripts/learn/lesson-shots.cjs <out-dir> <topic>/<page> [<topic>/<page> …] [--open-deeper] [--play <ms>]

  --open-deeper opens every "Go deeper" fold; --play waits that long after
  scrolling each animation into view (with motion on), so a pause-and-predict
  question shows.
*/
const path = require('path')
const fs = require('fs')
const os = require('os')
const net = require('net')
const { spawn } = require('child_process')
const ROOT = path.join(__dirname, '..', '..')
const CLIENT = path.join(ROOT, 'client')
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), CLIENT] }))

const args = process.argv.slice(2)
const flag = (k) => args.includes(`--${k}`)
const val = (k, d) => (args.indexOf(`--${k}`) >= 0 ? args[args.indexOf(`--${k}`) + 1] : d)
const plain = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1] === '--play'))
const [out, ...lessons] = plain
if (!out || !lessons.length) throw new Error('usage: lesson-shots.cjs <out-dir> <topic>/<page> …')
fs.mkdirSync(out, { recursive: true })

const freePort = () =>
  new Promise((res) => {
    const s = net.createServer()
    s.listen(0, () => {
      const p = s.address().port
      s.close(() => res(p))
    })
  })

;(async () => {
  const port = await freePort()
  const dbDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lesson-shots-'))
  const user = 'shotsowner'
  const password = `shots-${Date.now()}-${Math.random().toString(36).slice(2)}`
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), DB_PATH: path.join(dbDir, 'shots.db'), OWNER_USERNAME: user, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', STATEMENT_BACKFILL: '0' },
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  let log = ''
  child.stderr.on('data', (d) => (log = (log + d).slice(-4000)))
  const base = `http://127.0.0.1:${port}`
  try {
    for (let i = 0; ; i++) {
      try {
        if ((await fetch(`${base}/api/health`)).ok) break
      } catch {}
      if (i > 120) throw new Error(`the server did not start:\n${log}`)
      await new Promise((r) => setTimeout(r, 500))
    }
    const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base }, body: JSON.stringify({ username: user, password }) })
    if (!r.ok) throw new Error(`could not make the owner account: ${r.status} ${await r.text()}`)
    const browser = await chromium.launch()
    const shots = [
      { name: 'light', viewport: { width: 1360, height: 900 }, scheme: 'light' },
      { name: 'dark', viewport: { width: 1360, height: 900 }, scheme: 'dark' },
      { name: '360', viewport: { width: 360, height: 780 }, scheme: 'dark' },
    ]
    for (const s of shots) {
      const ctx = await browser.newContext({ viewport: s.viewport, colorScheme: s.scheme, deviceScaleFactor: 1, reducedMotion: flag('play') ? 'no-preference' : 'reduce' })
      // The site's first paint reads the mode from the device; the account's saved look would
      // switch it back (LookSync), so hide that from the page, as the site crawl does.
      await ctx.addInitScript((m) => localStorage.setItem('nexora:appearance', m), s.scheme)
      await ctx.route('**/api/settings', async (route) => {
        if (route.request().method() !== 'GET') return route.continue()
        const res = await route.fetch()
        const body = await res.json().catch(() => null)
        if (body?.settings) delete body.settings.ui_look
        return route.fulfill({ response: res, json: body ?? {} })
      })
      await ctx.request.post(`${base}/api/user/login`, { data: { username: user, password } })
      const page = await ctx.newPage()
      const errors = []
      page.on('pageerror', (e) => errors.push(String(e)))
      for (const l of lessons) {
        await page.goto(`${base}/courses/dsa/${l}`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(800)
        if (flag('open-deeper')) await page.evaluate(() => document.querySelectorAll('details.nr-deeper').forEach((d) => (d.open = true)))
        if (flag('play')) {
          for (const fig of await page.$$('figure.nr-figure')) {
            await fig.scrollIntoViewIfNeeded()
            await page.waitForTimeout(Number(val('play', 4000)))
          }
        }
        const file = path.join(out, `${l.replace(/\//g, '__')}.${s.name}.png`)
        await page.screenshot({ path: file, fullPage: true })
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        console.log(`${file}${wide > 1 ? `  ! scrolls sideways by ${wide}px` : ''}`)
      }
      if (errors.length) console.log(`  page errors (${s.name}):\n   ${errors.join('\n   ')}`)
      await ctx.close()
    }
    await browser.close()
  } finally {
    child.kill()
    fs.rmSync(dbDir, { recursive: true, force: true })
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
