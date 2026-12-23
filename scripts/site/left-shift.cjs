/*
  Left-shift check (owner, 2026-12-20: "many pages shift to one side"). Opens
  pages in a real browser at several widths and reports any block that is
  narrower than its column, starts at the column's left edge and leaves a wide
  empty band on its right: the mark of a page column with a max width but no
  auto side margins. Also reports grids whose fixed tracks are packed to the
  left of a much wider grid.

    node scripts/site/left-shift.cjs [--base http://localhost:3100] [--widths 1440,1920] [--urls <file>] [--sidebar rail]

  Run against a local server signed in as the owner (CRAWL_USER / CRAWL_PASS,
  default vowner / secret123), like scripts/site/crawl.cjs. Exits 1 when a
  page is flagged. Text that is left-aligned inside a card (an empty state's
  paragraph, a form field) is fine; check a flagged page by eye before
  "fixing" it, and add it to ALLOW below with the reason if it is right.

  The shell centres every block a page puts straight in the frame
  (styles/ink-shell.css, `.ink-page-root > *`); a page body that sits under a
  full-width bar (GATE, Community) fills that bar's width instead.
*/
const path = require('path')
const fs = require('fs')
const CLIENT = path.join(__dirname, '..', '..', 'client')
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), CLIENT] }))

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`)
  return i > 0 ? process.argv[i + 1] : d
}
const BASE = arg('base', 'http://localhost:3100')
const WIDTHS = arg('widths', '1440,1920').split(',').map(Number)
const RAIL = arg('sidebar', '') === 'rail'
const PAGES = arg('urls', '')
  ? fs.readFileSync(arg('urls'), 'utf8').split('\n').map((l) => l.trim()).filter(Boolean)
  : ['/hub', '/courses', '/courses?view=ranks', '/courses/os', '/courses/os/process-states', '/courses/dsa', '/gate', '/gate/pyqs', '/gate/practice', '/gate/tests', '/gate/review',
     '/gate/report', '/gate/syllabus', '/gate/planner', '/gate/notebook', '/gate/lessons', '/gate/leaderboard', '/gate/daily', '/problems', '/problems/sets', '/contests',
     '/workshop', '/analytics', '/achievements', '/social', '/social?tab=inbox', '/social?tab=messages', '/social?tab=friends', '/social?tab=rooms', '/social?tab=leaderboard',
     '/explore', '/live', '/submissions', '/bookmarks', '/profile', '/settings', '/settings/security', '/settings/notifications', '/settings/appearance', '/settings/learning',
     '/settings/editor', '/settings/voice', '/settings/data', '/learn/languages', '/learn/ai-courses', '/engineering', '/engineering/daily', '/admin', '/welcome', '/download']

/** Flagged blocks that are right as they are: [path pattern, class] and why. */
const ALLOW = [
  [/.*/, '.react-activity-calendar'], // the activity grid sits in its card at its own size
  [/^\/(contests|submissions)/, 'P'], // an empty state's paragraph, left-aligned inside a full-width card
  [/^\/(courses|learn)\//, '.qc-field'], // a check question's answer field
  [/^\/motion-lab/, 'svg'], // gallery figures at their own size
  [/^\/(courses|learn)\//, '.lk-end'], // a lesson's end card keeps the reading measure of the text above it
  [/.*/, '.qc-text'], // a question's text keeps its reading measure inside a full-width body
]

;(async () => {
  const b = await chromium.launch()
  let flagged = 0
  for (const width of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    if (RAIL) await ctx.addInitScript(() => localStorage.setItem('nexora:shell', JSON.stringify({ sidebar: 'rail' })))
    await ctx.request.post(`${BASE}/api/user/login`, { data: { username: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123' } })
    const p = await ctx.newPage()
    for (const u of PAGES) {
      await p.goto(BASE + u, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {})
      await p.waitForSelector('h1', { timeout: 8000 }).catch(() => {})
      await p.waitForTimeout(300)
      const found = await p.evaluate(() => {
        const out = []
        const root = document.querySelector('.ink-page-root') || document.querySelector('main')
        if (!root) return out
        const name = (el) => (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : el.tagName)
        for (const el of root.querySelectorAll('*')) {
          const cs = getComputedStyle(el)
          if (cs.display === 'none' || cs.display === 'inline' || cs.position === 'absolute' || cs.position === 'fixed') continue
          const box = el.getBoundingClientRect()
          // a grid whose fixed tracks are packed to the start of a much wider grid
          if (cs.display.includes('grid') && !/center|space|end/.test(cs.justifyContent) && box.width > 600) {
            const cols = cs.gridTemplateColumns.split(' ').map(parseFloat).filter((n) => !isNaN(n))
            const used = cols.reduce((a, c) => a + c, 0) + (parseFloat(cs.columnGap) || 0) * Math.max(0, cols.length - 1)
            const inner = box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
            if (cols.length > 1 && inner - used > 160) out.push({ cls: name(el), what: `grid tracks use ${Math.round(used)} of ${Math.round(inner)}px` })
          }
          if (cs.maxWidth === 'none') continue
          const parent = el.parentElement
          if (!parent) continue
          const pcs = getComputedStyle(parent)
          if (pcs.display.includes('flex') && pcs.flexDirection.startsWith('row')) continue
          // in a grid, only a one-column grid's items can hug the left of their column
          if (pcs.display.includes('grid') && (pcs.gridTemplateColumns.trim().split(/\s+/).length > 1 || /center|end/.test(cs.justifySelf) || /center|end/.test(pcs.justifyItems))) continue
          if (box.width < 200 || box.height < 40 || cs.textAlign === 'center') continue
          const pb = parent.getBoundingClientRect()
          const left = box.left - (pb.left + parseFloat(pcs.paddingLeft))
          const right = pb.right - parseFloat(pcs.paddingRight) - box.right
          if (left < 8 && right > 120) out.push({ cls: name(el), what: `${Math.round(box.width)}px wide, ${Math.round(right)}px empty on its right` })
        }
        return out
      })
      const bad = found.filter((f) => !ALLOW.some(([re, cls]) => re.test(u) && cls === f.cls))
      const seen = new Set()
      for (const f of bad) {
        if (seen.has(f.cls)) continue
        seen.add(f.cls)
        flagged++
        console.log(`${width}px ${u}  ${f.cls}: ${f.what}`)
      }
    }
    await ctx.close()
  }
  await b.close()
  console.log(flagged ? `\n${flagged} block(s) sit to the left.` : 'No page sits to the left.')
  process.exit(flagged ? 1 : 0)
})()
