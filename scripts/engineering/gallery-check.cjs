/*
  The engineering view gallery's browser checks (P06, VISUALS.md §6):

  1. axe on every section of /engineering-gallery in light and in dark, at
     1280 px and at 360 px: 0 violations inside the gallery, and no sideways
     scroll.
  2. A keyboard-only pass over the stage (WCAG 2.1.1, 2.1.4): Tab reaches it,
     ←/→/Home/End move the step only while it has focus, typing in the Code
     pane's editor never moves the step, the view tabs follow the arrow keys,
     the step list is reachable, showcase opens with the keyboard and Escape
     leaves it, and every step is announced in the polite live region.

  Run against a local server with the client built, signed in as a staff
  member (CRAWL_USER / CRAWL_PASS, default vowner / secret123):
    node scripts/engineering/gallery-check.cjs [--base http://localhost:3100] [--shots <dir>]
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
const SHOTS = arg('shots', '')
const SECTIONS = ['stage', 'states', 'parts', 'diagrams', 'why', 'time', 'worlds', 'knobs', 'message', 'machine']

async function signedIn(browser, opts) {
  const ctx = await browser.newContext(opts)
  const r = await ctx.request.post(`${BASE}/api/user/login`, { data: { username: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123' } })
  if (!r.ok()) throw new Error(`sign-in failed: ${r.status()}`)
  return ctx
}

async function open(page, url) {
  await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.eg')
  await page.waitForTimeout(1200)
}

async function axeCheck(browser) {
  const problems = []
  for (const mode of ['light', 'dark'])
    for (const width of [1280, 360]) {
      const ctx = await signedIn(browser, { viewport: { width, height: 900 }, colorScheme: mode })
      const page = await ctx.newPage()
      const errors = []
      page.on('pageerror', (e) => errors.push(String(e)))
      for (const s of SECTIONS) {
        await open(page, `/engineering-gallery?section=${s}&mode=${mode}`)
        await page.addScriptTag({ content: AXE })
        const res = await page.evaluate(async () => {
          // eslint-disable-next-line no-undef
          const r = await axe.run(document.querySelector('.eg'), { resultTypes: ['violations'] })
          return r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes[0]?.target?.join(' ')} — ${v.nodes[0]?.failureSummary?.split('\n')[1] ?? ''}`)
        })
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        for (const v of res) problems.push(`${s} ${mode} ${width}px: ${v}`)
        if (sideways > 0) problems.push(`${s} ${mode} ${width}px: scrolls sideways by ${sideways}px`)
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `gallery-${s}-${mode}-${width}.png`), fullPage: true })
        console.log(`axe ${s} ${mode} ${width}px: ${res.length} violations`)
      }
      for (const e of errors) problems.push(`page error (${mode} ${width}px): ${e}`)
      await ctx.close()
    }
  return problems
}

async function keyboardCheck(browser) {
  const problems = []
  const fail = (m) => problems.push(`keyboard: ${m}`)
  const ctx = await signedIn(browser, { viewport: { width: 1280, height: 900 }, colorScheme: 'light' })
  const page = await ctx.newPage()
  await open(page, '/engineering-gallery?section=stage&mode=light')
  const stage = page.locator('.ev-stage').first()
  const count = () => stage.locator('.ev-count').innerText()
  const live = () => stage.locator('[aria-live="polite"]').innerText()

  // Tab from the top of the page reaches the stage itself.
  await page.locator('.eg-bar a').first().focus()
  let reached = false
  for (let i = 0; i < 40 && !reached; i++) {
    await page.keyboard.press('Tab')
    reached = await stage.evaluate((el) => el === document.activeElement)
  }
  if (!reached) fail('Tab never reaches the stage')
  const before = await count()
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(200)
  const after = await count()
  if (after === before) fail('→ on the focused stage does not move the step')
  if (!(await live()).includes(after)) fail(`the live region does not announce the step (${await live()})`)
  await page.keyboard.press('End')
  if (!(await count()).startsWith('Step 9')) fail(`End does not go to the last step (${await count()})`)
  await page.keyboard.press('Home')
  if (!(await count()).startsWith('Step 1')) fail(`Home does not go to the first step (${await count()})`)
  await page.keyboard.press('ArrowLeft')
  if (!(await count()).startsWith('Step 1')) fail('← before the first step moves past it')

  // Keys do nothing while focus is elsewhere on the page.
  await page.locator('.eg-bar a').first().focus()
  await page.keyboard.press('ArrowRight')
  if (!(await count()).startsWith('Step 1')) fail('→ moves the step while the stage does not have focus (WCAG 2.1.4)')

  // The view tabs: arrow keys move between them, and the panel follows.
  const tab = stage.locator('[role="tab"]').first()
  await tab.focus()
  await page.keyboard.press('ArrowRight')
  const focusedTab = await page.evaluate(() => document.activeElement?.getAttribute('role') === 'tab' && document.activeElement.textContent)
  if (!focusedTab) fail('→ on a view tab does not move to the next tab')
  if (!(await count()).startsWith('Step 1')) fail('→ on the tabs moved the step')
  // Open the Code tab and type in the editor: the step never moves.
  await stage.locator('[role="tab"]', { hasText: 'Code' }).click()
  const editor = stage.locator('.cm-content').first()
  if (await editor.count()) {
    await editor.click()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('End')
    if (!(await count()).startsWith('Step 1')) fail('keys typed in the Code pane moved the step')
  } else fail('the Code pane has no editor')

  // The step list is reachable and its lines select with the keyboard.
  await stage.locator('.ev-steps-box summary').focus()
  await page.keyboard.press('Enter')
  const item = stage.locator('.ev-list button').first()
  if (!(await item.count())) fail('the step list has no lines')
  else {
    await item.focus()
    await page.keyboard.press('Enter')
    if ((await item.getAttribute('aria-pressed')) !== 'true') fail('Enter on a step-list line does not select it')
  }

  // Showcase: opened from the keyboard, Escape leaves it.
  await stage.focus()
  const show = stage.locator('.ev-bar button[aria-pressed]').last()
  await show.focus()
  await page.keyboard.press('Enter')
  if ((await stage.getAttribute('data-showcase')) !== 'true') fail('the showcase button does not open showcase')
  await page.keyboard.press('Escape')
  if ((await stage.getAttribute('data-showcase')) === 'true') fail('Escape does not leave showcase')

  // A diagram stage keeps the same keys.
  await open(page, '/engineering-gallery?section=diagrams&mode=light')
  const d = page.locator('.ev-stage').nth(1)
  await d.focus()
  await page.keyboard.press('Home')
  const c0 = await d.locator('.ev-count').innerText()
  await page.keyboard.press('ArrowRight')
  if ((await d.locator('.ev-count').innerText()) === c0) fail('→ does not move a diagram')
  await ctx.close()
  return problems
}

async function p07Check(browser) {
  const problems = []
  const fail = (m) => problems.push(`p07: ${m}`)
  const ctx = await signedIn(browser, { viewport: { width: 1280, height: 900 } })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => fail(`page error: ${e}`))

  // Why: the panel is open on the browser's question; it names the rule and its source.
  await open(page, '/engineering-gallery?section=why&mode=light')
  const stage = page.locator('.ev-stage').first()
  const panel = stage.locator('.ev-why')
  if (!(await panel.isVisible())) fail('the Why panel is not open on the question')
  if (!/safe method/i.test(await panel.innerText())) fail('the Why panel does not name the safe-methods rule')
  if (!(await panel.locator('a.ev-why-source').count())) fail('the rule has no source link')
  // Close and reopen it from the keyboard.
  const whyBtn = stage.locator('.ev-why-btn')
  await whyBtn.focus()
  await page.keyboard.press('Enter')
  if (await panel.count()) fail('Why? does not close the panel')
  await page.keyboard.press('Enter')
  if (!(await stage.locator('.ev-why').count())) fail('Why? does not open the panel from the keyboard')
  // On the error: Show the code goes to the Code view and its line.
  const err = page.locator('.ev-stage').nth(1)
  const before = await err.locator('.ev-count').innerText()
  const shows = err.locator('.ev-why .ev-why-show')
  if ((await shows.count()) < 2) fail('the error chain has fewer than two Show buttons')
  await shows.nth(1).focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  if ((await err.locator('.ev-count').innerText()) !== before) fail('Show of a cause in the same step moved the step')
  await shows.first().focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  if ((await err.locator('[role="tab"][aria-selected="true"]', { hasText: 'Code' }).count()) === 0) fail('Show the code does not bring the Code view forward')

  // Time: the scrubber moves the step with the arrow keys and every view follows.
  await open(page, '/engineering-gallery?section=time&mode=light')
  const t0 = page.locator('.ev-stage').first()
  const range = t0.locator('.ev-scrub input[type=range]')
  const c0 = await t0.locator('.ev-count').innerText()
  await range.focus()
  await page.keyboard.press('ArrowRight')
  if ((await t0.locator('.ev-count').innerText()) === c0) fail('→ on the scrubber does not move the step')
  await page.keyboard.press('Home')
  if (!/^Step 1 /.test(await t0.locator('.ev-count').innerText())) fail('Home on the scrubber does not go to step 1')
  if (!/ms/.test(await range.getAttribute('aria-valuetext'))) fail('the scrubber does not say the time')

  // Two worlds: go to the first difference: the learner's answer, marked as changed.
  await open(page, '/engineering-gallery?section=worlds&mode=light')
  const w = page.locator('.ev-worlds').first()
  await w.getByRole('button', { name: 'Go to the first difference' }).focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  const firstRow = w.locator('tr[data-first]')
  if (!(await firstRow.count())) fail('no row is marked as the first difference')
  else if (!/chose to send it again/.test(await firstRow.innerText()) || !/chose not to send/.test(await firstRow.innerText())) fail(`the first difference is not the answer: ${await firstRow.innerText()}`)
  if (!/^Step 4 /.test(await w.locator('.ev-count').innerText())) fail('the first difference is not on step 4')

  // Knobs: turn the network delay; the story runs again with the real engines, then compare.
  await open(page, '/engineering-gallery?section=knobs&mode=light')
  const lab = page.locator('.ev-knob-lab').first()
  await lab.getByRole('button', { name: '300 ms' }).focus()
  await page.keyboard.press('Enter')
  await lab.locator('.ev-knobs-status', { hasText: 'Ran again' }).waitFor({ timeout: 30000 }).catch(() => fail('turning a knob did not run the story again'))
  if (!/Network delay per round trip: 300 ms/.test(await lab.locator('.ev-knobs-status').innerText())) fail('the status does not name the knob')
  await lab.getByRole('button', { name: 'Compare with the first run' }).click()
  const cmp = lab.locator('.ev-worlds')
  if (!(await cmp.count())) fail('the comparison does not open')
  else if (!/0 events differ/.test(await cmp.locator('.ev-worlds-summary').innerText())) fail(`a latency knob changed events: ${await cmp.locator('.ev-worlds-summary').innerText()}`)
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'p07-knobs-compare.png'), fullPage: true })
  await ctx.close()
  for (const p of problems) console.log(p)
  console.log(`p07 checks: ${problems.length} problems`)
  return problems
}

;(async () => {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true })
  const browser = await chromium.launch()
  const problems = [...(await axeCheck(browser)), ...(await keyboardCheck(browser)), ...(await p07Check(browser))]
  await browser.close()
  if (problems.length) {
    console.log(`\n${problems.length} problems:\n${problems.join('\n')}`)
    process.exit(1)
  }
  console.log('\nall gallery checks passed: axe 0 violations in light and dark at 1280 and 360 px, keyboard-only pass, Why, time travel, two worlds and knobs')
})()
