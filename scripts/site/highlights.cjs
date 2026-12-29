/*
  Highlighter check: on one page of each kind, selects a sentence, picks a
  colour, reloads, and expects the highlight to be painted again; then clicks
  it, writes a note, and removes it. Reports what failed, per page.

    node scripts/site/highlights.cjs [--base http://localhost:3100] [--phone] [--dark] [--shots <dir>] [path …]

  Run against a local server signed in as CRAWL_USER / CRAWL_PASS (default
  vowner / secret123). It removes only the highlights it made.
*/
const path = require('path')
const CLIENT = path.join(__dirname, '..', '..', 'client')
const { chromium, devices } = require(require.resolve('playwright', { paths: [process.cwd(), CLIENT] }))
const argv = process.argv.slice(2)
const opt = (k) => (argv.includes(`--${k}`) ? argv.splice(argv.indexOf(`--${k}`), 2)[1] : null)
const flag = (k) => argv.includes(`--${k}`) && !!argv.splice(argv.indexOf(`--${k}`), 1)
const BASE = opt('base') || 'http://localhost:3100'
const SHOTS = opt('shots')
const PHONE = flag('phone')
const DARK = flag('dark')
const PAGES = argv.length
  ? argv
  : ['/courses/os/process-states', '/courses/dsa/arrays', '/learn/languages/pl-loops', '/learn/ai-courses/foundations/f-functions', '/engineering/02-01-refresh-warning', '/gate/practice?ids=cse-2024-1-ga-4', '/courses/os', '/explore', '/gate/syllabus', '/settings/profile', '/social', '/solve/learn/arr-c-sum', '/profile']

/** Paragraph-like text on screen that a reader could select. */
const PICK = () => {
  const root = document.querySelector('.rf-prose, article.nr-prose') || document.getElementById('main-content')
  if (!root) return null
  const no = 'button, a, input, textarea, .nr-figure, .el-stage, .katex, .monaco-editor, svg, .sr-only, summary, label'
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.data.trim()
    const p = n.parentElement
    if (t.length < 25 || !p.checkVisibility() || p.closest(no)) continue
    p.scrollIntoView({ block: 'center' })
    window.__hl = n
    return t.slice(0, 50)
  }
  return null
}

;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ ...(PHONE ? { ...devices['Pixel 7'], viewport: { width: 360, height: 780 } } : { viewport: { width: 1280, height: 860 } }), reducedMotion: 'reduce' })
  await ctx.addInitScript((m) => localStorage.setItem('nexora:appearance', m), DARK ? 'dark' : 'light')
  await ctx.route('**/api/settings', async (r) => {
    if (r.request().method() !== 'GET') return r.continue()
    const res = await r.fetch()
    const body = await res.json().catch(() => null)
    if (body?.settings) delete body.settings.ui_look
    return r.fulfill({ response: res, json: body ?? {} })
  })
  const login = await ctx.request.post(`${BASE}/api/user/login`, { data: { username: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123' } })
  if (!login.ok()) throw new Error(`sign-in failed: ${login.status()}`)
  let bad = 0
  const painted = (p) => p.evaluate(() => [...CSS.highlights].filter(([k]) => /^nx-hl-(yellow|green|blue|pink)$/.test(k)).flatMap(([k, h]) => [...h].map((r) => `${k.slice(6)}:${r.toString()}`)))

  async function one(url) {
    const p = await ctx.newPage()
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    let made = null
    try {
      await p.goto(BASE + url)
      await p.waitForFunction(PICK, null, { timeout: 15000 })
      await p.waitForTimeout(1500) // the page-wide highlighter loads when the page is idle
      const bar = p.locator('.nr-hl-bar')
      let text = null
      let sel = ''
      // A page still filling in may replace the text just selected: select again.
      for (let go = 0; go < 4; go++) {
        text = await p.evaluate(PICK)
        await p.waitForTimeout(400) // scrolling closes the toolbar
        sel = await p.evaluate(() => {
          const n = window.__hl
          const at = n.data.search(/\S/)
          const r = document.createRange()
          r.setStart(n, at)
          r.setEnd(n, Math.min(n.length, at + 24))
          getSelection().removeAllRanges()
          getSelection().addRange(r)
          document.dispatchEvent(new Event('mouseup'))
          return r.toString()
        })
        if (await bar.waitFor({ timeout: 1500 }).then(() => true, () => false)) break
        if (go === 3) throw new Error(`no toolbar over "${text}"`)
      }
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${url.replace(/\W+/g, '_')}${DARK ? '-dark' : ''}${PHONE ? '-phone' : ''}-bar.png`) })
      const box = await bar.boundingBox()
      if (box.x < 0 || box.x + box.width > p.viewportSize().width) throw new Error(`the toolbar is cut off: ${Math.round(box.x)} to ${Math.round(box.x + box.width)}`)
      const saved = p.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/me/highlights/'))
      await bar.locator('[data-c="green"]').click()
      const res = await saved
      if (!res.ok()) throw new Error(`save answered ${res.status()} ${await res.text()}`)
      made = (await res.json()).highlight
      if (!made.quote.startsWith(sel.trim())) throw new Error(`saved "${made.quote}" for "${sel}"`)
      await p.reload()
      await p.waitForFunction((q) => [...(CSS.highlights.get('nx-hl-green') ?? [])].some((r) => r.toString().startsWith(q)), sel.slice(0, 15), { timeout: 15000 }).catch(async () => {
        throw new Error(`not painted after a reload; on the page: ${JSON.stringify(await painted(p))}`)
      })
      await p.waitForTimeout(800)
      // Click it: the editor opens, and a note is kept.
      const at = await p.evaluate(() => {
        const r = [...CSS.highlights.get('nx-hl-green')][0]
        r.startContainer.parentElement.scrollIntoView({ block: 'center' })
        const q = r.getClientRects()[0]
        return { x: q.left + Math.min(12, q.width / 2), y: q.top + q.height / 2 }
      })
      await p.waitForTimeout(400)
      await p.mouse.click(at.x, at.y)
      await p.locator('.nr-hl-editor textarea').fill('my note', { timeout: 3000 })
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${url.replace(/\W+/g, '_')}${DARK ? '-dark' : ''}${PHONE ? '-phone' : ''}-note.png`) })
      const patched = p.waitForResponse((r) => r.request().method() === 'PATCH')
      await p.locator('.nr-hl-save').click()
      if ((await (await patched).json()).highlight.note !== 'my note') throw new Error('the note was not kept')
      if (errors.length) throw new Error(`page errors: ${errors.join(' | ')}`)
      console.log(`ok   ${url}  "${text}"  ${made.href ?? ''}`)
    } catch (e) {
      bad++
      console.log(`FAIL ${url}  ${String(e.message).split('\n')[0]}`)
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${url.replace(/\W+/g, '_')}-fail.png`) }).catch(() => {})
    } finally {
      if (made) await ctx.request.delete(`${BASE}/api/gate/me/highlights/${made.id}`)
      await p.close()
    }
  }
  const todo = [...PAGES]
  await Promise.all([1, 2, 3].map(async () => { while (todo.length) await one(todo.shift()) }))
  await b.close()
  process.exit(bad ? 1 : 0)
})()
