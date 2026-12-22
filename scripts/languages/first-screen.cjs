#!/usr/bin/env node
/**
 * Opens every page of a topic as a reader meets it, at 1280×800 and 390×844,
 * in every language, and checks what the second lesson format asks for:
 * the animation, its sentence and its buttons are on the first screen, no
 * line of its code is cut off, and the page never scrolls sideways.
 *
 * Needs the site running here (npm run dev, npm run client:dev) and an
 * account: LOOK_USER and LOOK_PASS.
 *
 *   LOOK_USER=me LOOK_PASS=… node scripts/languages/first-screen.cjs pl-loops [--shots=/tmp/shots]
 */
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const BASE = process.env.LOOK_BASE || 'http://localhost:5173'
const topic = process.argv[2]
const shots = process.argv.find((a) => a.startsWith('--shots='))?.slice(8)
const dir = path.join(__dirname, '../../client/src/learn/content/languages', topic || '')
if (!topic || !fs.existsSync(path.join(dir, 'in'))) {
  console.error('Name a topic in the lesson format: node scripts/languages/first-screen.cjs pl-loops')
  process.exit(1)
}
if (shots) fs.mkdirSync(shots, { recursive: true })
// A page is the only object with a summary; its id is the line above.
const pages = [...fs.readFileSync(path.join(dir, 'pages.ts'), 'utf8').matchAll(/id: '([\w-]+)',\s*title: (?:'(?:[^'\\]|\\.)*'|"[^"]*"|`[^`]*`),\s*summary:/g)].map((m) => m[1])
const langs = fs.readdirSync(path.join(dir, 'in')).map((f) => f.replace(/\.ts$/, ''))

;(async () => {
  const browser = await chromium.launch()
  let bad = 0
  const jobs = [
    [1280, 800],
    [390, 844],
  ].flatMap((size) => pages.map((p) => ({ size, p })))
  const look = async ({ size: [width, height], p }) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })
    if (process.env.LOOK_USER) await context.request.post(`${BASE}/api/user/login`, { data: { username: process.env.LOOK_USER, password: process.env.LOOK_PASS } })
    const page = await context.newPage()
    await page.addInitScript(() => {
      const l = new URL(location.href).searchParams.get('look')
      if (l) localStorage.setItem('nexora:pl:lang', l)
    })
    for (const lang of langs) {
      await page.goto(`${BASE}/learn/languages/${topic}/${p}?look=${lang}`, { waitUntil: 'domcontentloaded' })
      await page.locator('.viz-player .viz-controls').first().waitFor({ timeout: 60000 })
      await page.waitForTimeout(700)
      const said = await page.evaluate(() => {
        const out = []
        const end = Math.round(document.querySelector('.viz-player .viz-play').getBoundingClientRect().bottom)
        // The phone's bar at the foot of the window covers what is under it.
        const foot = window.innerWidth < 640 ? 56 : 0
        const over = end - (window.innerHeight - foot)
        if (over > 0) out.push(`the buttons end ${over} px below the first screen`)
        const cut = Math.max(...[...document.querySelectorAll('.viz-player .viz-code')].map((c) => c.scrollWidth - c.clientWidth))
        if (cut > 1) out.push(`a line of an animation's code is ${cut} px too long`)
        const side = document.documentElement.scrollWidth - window.innerWidth
        if (side > 1) out.push(`the page scrolls sideways by ${side} px`)
        return out
      })
      for (const s of said) {
        bad++
        console.log(`  ✗ ${p} [${lang}] ${width}×${height}: ${s}`)
      }
      if (shots) await page.screenshot({ path: path.join(shots, `${topic}-${p}-${lang}-${width}.png`) })
    }
    await context.close()
  }
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (jobs.length) await look(jobs.shift())
    }),
  )
  await browser.close()
  console.log(bad ? `✗ ${bad} to fix` : `✓ ${pages.length} pages in ${langs.length} languages fit at both sizes`)
  process.exit(bad ? 1 : 0)
})()
