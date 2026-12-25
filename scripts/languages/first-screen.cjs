#!/usr/bin/env node
/**
 * Opens every page of a topic as a reader meets it, at 1280×800 and 390×844,
 * in every language, and checks what the second lesson format asks for:
 * the opening problem and its picture are on the first screen (on a phone the
 * problem and what goes wrong without the idea), and the animation,
 * its sentence and its buttons fit one screen (the first, on a page without
 * that opening), no
 * line of its code is cut off, the page never scrolls sideways, and the text
 * inside every picture of the page is large enough to read (11 px at least,
 * 12 px for a value or code in a box). At the last step the buttons still take
 * the same room, so the page does not jump while the animation plays.
 *
 * Needs the site running here (npm run dev, npm run client:dev) and an
 * account: LOOK_USER and LOOK_PASS.
 *
 *   LOOK_USER=me LOOK_PASS=… node scripts/languages/first-screen.cjs pl-loops [pl-if …] [--shots=/tmp/shots]
 *   … first-screen.cjs --all   # every topic in the lesson format
 *   … --steps                  # also reads the text at every step of the page's first animation
 *   … --lang=c                 # one language only
 */
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const BASE = process.env.LOOK_BASE || 'http://localhost:5173'
const root = path.join(__dirname, '../../client/src/learn/content/languages')
const shots = process.argv.find((a) => a.startsWith('--shots='))?.slice(8)
const only = process.argv.find((a) => a.startsWith('--lang='))?.slice(7)
const every = process.argv.includes('--steps')
const hasFormat = (t) => fs.existsSync(path.join(root, t, 'in'))
const topics = process.argv.includes('--all') ? fs.readdirSync(root).filter(hasFormat) : process.argv.slice(2).filter((a) => !a.startsWith('--'))
if (!topics.length || !topics.every(hasFormat)) {
  console.error('Name topics in the lesson format: node scripts/languages/first-screen.cjs pl-loops')
  process.exit(1)
}
if (shots) fs.mkdirSync(shots, { recursive: true })
// A page is the only object with a summary; its id is the line above. A long topic keeps its pages in several files.
const pagesOf = (topic) =>
  fs
    .readdirSync(path.join(root, topic))
    .filter((f) => /^pages\w*\.ts$/.test(f))
    .flatMap((f) => [...fs.readFileSync(path.join(root, topic, f), 'utf8').matchAll(/id: '([\w-]+)',\s*title: (?:'(?:[^'\\]|\\.)*'|"[^"]*"|`[^`]*`),\s*summary:/g)].map((m) => m[1]))
/** Text too small to read, picture by picture (runs in the page). */
const smallText = () => {
  const out = []
  document.querySelectorAll('.viz-player .nm-svg').forEach((svg, i) => {
    const scale = svg.getScreenCTM().a
    let worst = null
    for (const t of svg.querySelectorAll('text')) {
      if (!t.textContent.trim()) continue
      const px = parseFloat(getComputedStyle(t).fontSize) * scale
      const least = t.closest('[data-id]') && t.matches('.nm-value, .nm-value *') ? 12 : 11
      if (px < least - 0.05 && (!worst || px < worst.px)) worst = { px, text: t.textContent }
    }
    if (worst) out.push(`picture ${i + 1}: its text is ${worst.px.toFixed(1)} px ("${worst.text}"): make the drawing smaller, not its text (viewBox ${svg.getAttribute('viewBox').split(' ').slice(2).map(Math.round).join('×')})`)
  })
  return out
}
/** Plays the first animation step by step, answering its question, and reads the text of every picture. One line per page. */
const walk = async (page) => {
  const player = page.locator('.viz-player').first()
  await player.locator('.viz-scrub').press('Home')
  const next = player.locator('.viz-controls button[aria-label^="Next"]')
  for (let step = 1; step <= 80; step++) {
    await page.waitForTimeout(80)
    const [small] = await page.evaluate(smallText)
    if (small && step > 1) return [`step ${step}, ${small}`]
    const answer = player.locator('.vzi-ask:not([data-off]) .vzi-ask-options button').first()
    if (await answer.count()) await answer.click()
    else if (await next.isDisabled()) break
    else await next.click()
  }
  return []
}
const langsOf = (topic) => fs.readdirSync(path.join(root, topic, 'in')).map((f) => f.replace(/\.ts$/, ''))

;(async () => {
  const browser = await chromium.launch()
  let bad = 0
  // One sign-in for the whole run: the server allows ten sign-ins in fifteen minutes.
  const door = await browser.newContext()
  if (!process.env.LOOK_USER) console.log('LOOK_USER is not set: a private site shows its sign-in page instead of the lesson.')
  else {
    const answer = await door.request.post(`${BASE}/api/user/login`, { data: { username: process.env.LOOK_USER, password: process.env.LOOK_PASS } })
    if (!answer.ok()) {
      console.error(`Could not sign in (${answer.status()}): ${(await answer.text()).slice(0, 200)}`)
      process.exit(1)
    }
  }
  const storageState = await door.storageState()
  const jobs = topics.flatMap((topic) => pagesOf(topic).flatMap((p) => [[1280, 800], [390, 844]].map((size) => ({ topic, size, p }))))
  const count = jobs.length / 2
  const look = async ({ topic, size: [width, height], p }) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', storageState })
    const page = await context.newPage()
    await page.addInitScript(() => {
      const l = new URL(location.href).searchParams.get('look')
      if (l) localStorage.setItem('nexora:pl:lang', l)
    })
    for (const lang of langsOf(topic).filter((l) => !only || l === only)) {
      await page.goto(`${BASE}/learn/languages/${topic}/${p}?look=${lang}`, { waitUntil: 'domcontentloaded' })
      try {
        await page.locator('.viz-player .viz-controls').first().waitFor({ timeout: 30000 })
      } catch {
        bad++
        console.log(`  ✗ ${topic}/${p} [${lang}] ${width}×${height}: no animation opened. The page says: ${(await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160)}`)
        continue
      }
      // The opening is a file of its own: until it is there, the animation still moves down.
      await page.locator('.lbi-wait').first().waitFor({ state: 'detached', timeout: 30000 }).catch(() => {})
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(700)
      const said = await page.evaluate(() => {
        const out = []
        // A page opens on its problem, with the everyday picture beside it. On a phone the picture comes after the idea, so
        // there the first screen holds the problem, what one would do, and the trouble. The animation then has a screen of its own.
        // The first page of a stage says what the whole part is for; its problem then has a screen of its own.
        if (document.querySelector('.plb[data-beat="opening"]')) document.querySelector('.pls-start').scrollIntoView({ block: 'start', behavior: 'instant' })
        const phone = window.innerWidth < 640
        const [what, part] = phone ? ['problem and the trouble', [...document.querySelectorAll('.pls-told dd')].at(-2)] : ['picture', document.querySelector('.pls-like')]
        if (part) {
          const under = Math.round(part.getBoundingClientRect().bottom - (window.innerHeight - (phone ? 56 : 0)))
          if (under > 0) out.push(`the opening ${what} end${phone ? '' : 's'} ${under} px below the first screen`)
        }
        return out
      })
      // The story and the animation of the code each get a screen: the first two animations, or the only one.
      const players = await page.locator('.viz-player').count()
      for (let nth = 0; nth < Math.min(2, players); nth++) {
        // Parts above the animation may still be arriving: bring it to the top until it stays there.
        await page.evaluate(async (nth) => {
          if (!document.querySelector('.pls-like')) return
          const figure = document.querySelectorAll('.viz-player')[nth].closest('figure')
          for (let n = 0, was = NaN, still = 0; n < 40 && still < 5; n++) {
            figure.scrollIntoView({ block: 'start', behavior: 'instant' })
            await new Promise((r) => setTimeout(r, 100))
            const at = figure.getBoundingClientRect().top + window.scrollY
            still = at === was ? still + 1 : 0
            was = at
          }
        }, nth)
        said.push(...(await page.evaluate((nth) => {
          const out = []
          const player = document.querySelectorAll('.viz-player')[nth]
          if (document.querySelector('.pls-start')) player.closest('figure').scrollIntoView({ block: 'start', behavior: 'instant' })
          // The whole row of buttons counts: one that wraps to a second line is off the screen first.
          const end = Math.round(Math.max(...[...player.querySelector('.viz-controls').querySelectorAll('button, input')].map((e) => e.getBoundingClientRect().bottom)))
          // The phone's bar at the foot of the window covers what is under it.
          const foot = window.innerWidth < 640 ? 56 : 0
          const over = end - (window.innerHeight - foot)
          if (over > 0) out.push(`${nth ? 'animation 2: ' : ''}the buttons end ${over} px below the first screen`)
          const cut = Math.max(...[...document.querySelectorAll('.viz-player .viz-code')].map((c) => c.scrollWidth - c.clientWidth))
          if (cut > 1) out.push(`a line of an animation's code is ${cut} px too long`)
          const side = document.documentElement.scrollWidth - window.innerWidth
          if (side > 1) out.push(`the page scrolls sideways by ${side} px`)
          return out
        }, nth)))
      }
      said.push(...(await page.evaluate(smallText)))
      if (shots) await page.screenshot({ path: path.join(shots, `${topic}-${p}-${lang}-${width}.png`) })
      // The page must not jump while the animation plays: at the last step the buttons take as much room as at the first.
      for (let nth = 0; nth < Math.min(2, players); nth++) {
        const player = page.locator('.viz-player').nth(nth)
        const rows = () => player.locator('.viz-controls').first().evaluate((e) => Math.round(e.getBoundingClientRect().height))
        const first = await rows()
        await player.locator('.viz-scrub').first().press('End')
        await page.waitForTimeout(60)
        const last = await rows()
        if (last !== first) said.push(`animation ${nth + 1}: the buttons are ${first} px high at the first step and ${last} px at the last: the page jumps`)
      }
      if (every) said.push(...(await walk(page)))
      for (const s of said) {
        bad++
        console.log(`  ✗ ${topic}/${p} [${lang}] ${width}×${height}: ${s}`)
      }
    }
    await context.close()
  }
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (jobs.length) await look(jobs.shift())
    }),
  )
  await browser.close()
  console.log(bad ? `✗ ${bad} to fix` : `✓ ${count} pages fit at both sizes, ${only ? `in ${only}` : 'in every language'}`)
  process.exit(bad ? 1 : 0)
})()
