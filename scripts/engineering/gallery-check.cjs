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
const SECTIONS = ['stage', 'states', 'parts', 'diagrams']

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

;(async () => {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true })
  const browser = await chromium.launch()
  const problems = [...(await axeCheck(browser)), ...(await keyboardCheck(browser))]
  await browser.close()
  if (problems.length) {
    console.log(`\n${problems.length} problems:\n${problems.join('\n')}`)
    process.exit(1)
  }
  console.log('\nall gallery checks passed: axe 0 violations in light and dark at 1280 and 360 px, keyboard-only pass')
})()
